"""Shared policy for the trusted Actions workflow and the local Codex bridge."""
import json
import re
import subprocess

REPO = "galbadrov/projekt-rirs-fork"
OWNER = REPO.split("/")[0]
CHECKS = {"lint", "build", "test", "e2e", "agent-scan", "megalinter"}
MAX_FIXES = 2


def api(path, method="GET", **body):
    cmd = ["gh", "api", "--method", method, f"repos/{REPO}/{path}"]
    if body:
        cmd.extend(["--input", "-"])
    result = subprocess.run(cmd, input=json.dumps(body) if body else None,
                            capture_output=True, text=True, timeout=60)
    if result.returncode:
        raise RuntimeError(f"{path}: {result.stderr[:300]}")
    return json.loads(result.stdout or "null")


def pages(path):
    sep = "&" if "?" in path else "?"
    for i in range(1, 21):
        data = api(f"{path}{sep}per_page=100&page={i}")
        yield from data
        if len(data) < 100:
            return
    raise ValueError("Too many results to verify safely")


def labels(item):
    return {entry["name"] for entry in item["labels"]}


def classify(issue):
    kind = (issue.get("type") or {}).get("name")
    sizes = [label for label in labels(issue) if label.startswith("size:")]
    if kind not in {"Bug", "Task", "Feature"} or len(sizes) != 1 or sizes[0] not in {
            "size:small", "size:large"}:
        raise ValueError("Potrebna sta Issue Type in ena oznaka velikosti.")
    return kind, sizes[0]


def safe(path):
    # Unknown paths, tests, auth, dependencies, CI and configuration fail closed.
    return bool(re.fullmatch(
        r"frontend/(index\.html|src/components/[A-Za-z][A-Za-z0-9-]*\.(tsx?|css))", path
    )) and not re.search(r"auth|login|permission|secret|token|password|admin", path, re.I)


def automatic(issue, pr, files):
    kind, size = classify(issue)
    return (kind in {"Bug", "Task"} and size == "size:small"
            and "needs-human" not in labels(pr) | labels(issue)
            and bool(files) and all(safe(path) for path in files))


def linked(pr):
    match = re.fullmatch(r"loop/([1-9][0-9]*)", pr["head"]["ref"])
    if match and pr["head"]["repo"]["full_name"] == REPO and pr["user"]["login"] == OWNER:
        return int(match[1])
    return None


def comment(number, body):
    return api(f"issues/{number}/comments", "POST", body=body)


def decision(pr):
    """Only explicit owner approvals or the independent bridge review count."""
    number, sha = pr["number"], pr["head"]["sha"]
    source = linked(pr)
    issue = api(f"issues/{source}") if source else None
    files = [f[k] for f in pages(f"pulls/{number}/files")
             for k in ("filename", "previous_filename") if k in f]
    if issue and issue["state"] != "open":
        return False, "Issue je zaprt"
    auto = bool(issue and automatic(issue, pr, files))
    approved = False
    review = None
    for c in pages(f"issues/{number}/comments"):
        if c["user"]["login"] != OWNER or c["updated_at"] != c["created_at"]:
            continue
        line = c["body"].split("\n")[0].strip()
        if line == f"@pullfrog approve {sha}":
            approved = True
        elif line == f"@pullfrog stop {sha}":
            approved = False
            review = "stop"
        elif line in {f"Codex APPROVE {sha}", f"Codex CHANGES {sha}"}:
            review = line.split()[1]
    latest = {}
    for r in pages(f"pulls/{number}/reviews"):
        if r["state"] in {"APPROVED", "CHANGES_REQUESTED", "DISMISSED"}:
            latest[r["user"]["login"]] = r
    for login, r in latest.items():
        if r["state"] == "CHANGES_REQUESTED":
            return False, "Zahtevani popravki"
        if r["state"] == "APPROVED" and r["commit_id"] == sha and r["user"]["type"] == "User":
            if api(f"collaborators/{login}/permission")["permission"] in {"write", "admin", "maintain"}:
                approved = True
    if approved:
        return True, "Človeška potrditev aktualnega SHA"
    if auto and review == "APPROVE" and not pr["draft"]:
        return True, "Neodvisen pregled brez pripomb"
    return False, "Potrebna je potrditev zadnjega SHA"


def status(pr):
    sha = pr["head"]["sha"]
    try:
        ok, reason = decision(pr)
    except Exception:
        api(f"statuses/{sha}", "POST", context="loop-policy", state="error",
            description="Preverjanje ni uspelo")
        raise
    api(f"statuses/{sha}", "POST", context="loop-policy",
        state="success" if ok else "pending", description=reason)


def event(payload):
    issue = payload.get("issue")
    c = payload.get("comment")
    if issue and "pull_request" not in issue:
        if c and payload["action"] == "created" and c["user"]["login"] == OWNER and (
                c["body"].strip() == "@pullfrog" and issue["state"] == "open"):
            classify(issue)
            api(f"issues/{issue['number']}/labels", "POST", labels=["loop:queued"])
        for pr in pages("pulls?state=open&base=main"):
            if linked(pr) == issue["number"]:
                status(pr)
        return
    number = payload.get("number") or (issue or payload.get("pull_request"))["number"]
    pr = api(f"pulls/{number}")
    if pr["state"] == "open" and pr["base"]["ref"] == "main":
        status(pr)


if __name__ == "__main__":
    import os
    from pathlib import Path
    if os.environ["GITHUB_REPOSITORY"] != REPO:
        raise SystemExit("Unexpected repository")
    event(json.loads(Path(os.environ["GITHUB_EVENT_PATH"]).read_text()))
