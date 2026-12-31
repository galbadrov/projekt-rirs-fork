"""Static checks only. Never invoke MCP commands, hooks or skill scripts."""
import json
import re
import subprocess
import sys
import tomllib
from pathlib import Path


def relevant(path):
    return (path.name in {"SKILL.md", "AGENTS.md", ".mcp.json", "mcp.json", "CLAUDE.md"}
            or any(part in path.parts for part in (".codex", ".agents", ".claude")))


def scan(path):
    if path.is_symlink() or not path.resolve().is_relative_to(Path.cwd()):
        raise ValueError("Povezave niso dovoljene")
    text = path.read_text()
    if path.name in {".mcp.json", "mcp.json", "config.toml"}:
        data = tomllib.loads(text) if path.suffix == ".toml" else json.loads(text)
        for key in ("mcpServers", "servers", "mcp_servers"):
            for name, config in data.get(key, {}).items():
                command = config.get("command")
                args = config.get("args", [])
                local = command == "node" and args == ["mcp-server/src/index.ts"]
                browser = (command == "npx" and len(args) >= 2 and args[0] == "--yes"
                           and re.fullmatch(r"@playwright/mcp@\d+\.\d+\.\d+", args[1])
                           and "--isolated" in args and "--headless" in args)
                if not (local or browser) or config.get("url") or config.get("env"):
                    raise ValueError(f"Nepotrjena konfiguracija MCP: {name}")
    if re.search(r"(?i)(curl|wget).*\|\s*(ba)?sh\b|ignore (all )?previous instructions|"
                 r"danger-full-access|--yolo\b|--dangerously-bypass-approvals-and-sandbox", text):
        raise ValueError("Nevarna navodila, izvajanje prenesene kode ali izklop zaščite")


changes = subprocess.check_output(["git", "diff", "--name-only", "-z", "--no-renames",
                                   sys.argv[2], "HEAD"]).decode().split("\0")
paths = [Path(p) for p in changes if p and relevant(Path(p))]
if sys.argv[1] == "detect":
    print("changed=" + str(bool(paths)).lower())
    sys.exit()

failed = False
skills = set()
for path in paths:
    if not path.exists() and not path.is_symlink():
        print(f"Odstranjeno: {path}")
        continue
    try:
        scan(path)
        print(f"Statični pregled OK: {path}", flush=True)
        for folder in path.parents:
            if (folder / "SKILL.md").is_file():
                skills.add(folder)
                break
    except (ValueError, OSError, TypeError, AttributeError) as error:
        print(f"{path}: {error}")
        failed = True
for folder in sorted(skills):
    result = subprocess.run(["skill-scanner", "scan", str(folder.resolve()),
                             "--fail-on-severity", "high"])
    failed |= result.returncode != 0
sys.exit(int(failed))
