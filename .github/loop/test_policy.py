import unittest
from unittest.mock import patch
import policy
import worker


def issue(kind="Task", size="small"):
    return {"number": 7, "state": "open", "type": {"name": kind},
            "labels": [{"name": "size:" + size}]}


def pull():
    return {"head": {"sha": "abc", "ref": "loop/7", "repo": {"full_name": policy.REPO}},
            "number": 11, "user": {"login": policy.OWNER}, "labels": [],
            "draft": False, "mergeable_state": "clean"}


def note(text, actor=policy.OWNER):
    return {"body": text, "user": {"login": actor}, "created_at": 1, "updated_at": 1}


class Rules(unittest.TestCase):
    def test_latest_policy_status(self):
        success = {"context": "loop-policy", "state": "success",
                   "creator": {"login": "github-actions[bot]"}}
        for statuses, expected in [
            ([], False),
            ([{"context": "other"}, success], True),
            ([dict(success, state="pending"), success], False),
            ([dict(success, creator=None)], False),
            ([dict(success, creator={"login": "unknown"})], False),
        ]:
            with patch.object(worker, "pages", return_value=statuses) as fetch:
                self.assertEqual(worker.policy_passed("abc"), expected)
                fetch.assert_called_once_with("commits/abc/statuses")

    def test_sizes(self):
        for kind in ("Task", "Bug", "Feature"):
            for size in ("small", "large"):
                self.assertEqual(policy.automatic(issue(kind, size), pull(), ["frontend/index.html"]),
                                 size == "small" and kind != "Feature")

    def test_invalid_classification(self):
        i = issue()
        i["labels"].append({"name": "size:large"})
        for value in (i, issue("Other"), issue(size="tiny")):
            with self.assertRaises(ValueError):
                policy.classify(value)

    def test_sensitive(self):
        for path in [".mcp.json", "AGENTS.md", ".github/workflows/test.yml", ".env",
                     "backend/src/index.ts", "frontend/src/components/Auth.tsx",
                     "frontend/package-lock.json", "frontend/src/components/../Login.tsx"]:
            self.assertFalse(policy.automatic(issue(), pull(), ["frontend/index.html", path]))

    def test_handoff(self):
        pr = pull()
        pr["labels"].append({"name": "needs-human"})
        self.assertFalse(policy.automatic(issue(), pr, ["frontend/index.html"]))

    def test_approval(self):
        for kind, body, actor, ok in [
            ("Task", "Codex APPROVE abc", policy.OWNER, True),
            ("Task", "Codex CHANGES abc", policy.OWNER, False),
            ("Feature", "Codex APPROVE abc", policy.OWNER, False),
            ("Feature", "@pullfrog approve old", policy.OWNER, False),
            ("Feature", "@pullfrog approve abc", "unknown", False),
            ("Feature", "@pullfrog approve abc", policy.OWNER, True),
        ]:
            with patch.object(policy, "api", return_value=issue(kind)), patch.object(
                    policy, "pages", side_effect=[[{"filename": "frontend/index.html"}],
                                                  [note(body, actor)], []]):
                self.assertEqual(policy.decision(pull())[0], ok, body)

    def test_budget(self):
        runs = [{"name": name, "app": {"slug": "github-actions"}, "conclusion": "success"}
                for name in policy.CHECKS]
        commits = [{"commit": {"message": f"Loop fix {i}"}} for i in [1, 2]]
        with patch.object(worker, "pages", side_effect=[[note("Codex CHANGES abc\nerror")], commits]), \
                patch.object(worker, "api", return_value={"check_runs": runs}), \
                patch.object(worker, "handoff") as stop, patch.object(worker, "ask") as model:
            worker.advance(issue(), pull())
            stop.assert_called_once()
            model.assert_not_called()
