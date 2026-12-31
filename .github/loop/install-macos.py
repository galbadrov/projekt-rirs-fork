"""Install a fixed copy of the audited worker, never run it from a changing checkout."""
import os
from pathlib import Path
import plistlib
import shutil
import subprocess
import sys

home = Path.home()
root = home / "Library/Application Support/FixDeskLoop"
label = "io.fixdesk.codex-loop"
plist = home / f"Library/LaunchAgents/{label}.plist"
domain = f"gui/{os.getuid()}"
if sys.argv[1:] == ["stop"]:
    subprocess.run(["launchctl", "bootout", f"{domain}/{label}"], check=True)
    plist.unlink()
    sys.exit()

if plist.exists():
    sys.exit("Najprej ustavi obstoječi proces z argumentom stop.")
root.mkdir(parents=True, exist_ok=True, mode=0o700)
plist.parent.mkdir(parents=True, exist_ok=True)
for name in ("worker.py", "policy.py"):
    shutil.copyfile(Path(__file__).with_name(name), root / name)
subprocess.run(["npm", "install", "--prefix", str(root), "--no-audit",
                "--no-fund", "--save-exact", "@openai/codex@0.180.0"], check=True)
path = ":".join([str(root / "node_modules/.bin"), str(Path(shutil.which("node")).parent),
                 str(Path(shutil.which("gh")).parent), "/opt/homebrew/bin", "/usr/local/bin",
                 "/usr/bin", "/bin", "/usr/sbin", "/sbin"])
with plist.open("wb") as stream:
    plistlib.dump({"Label": label, "StartInterval": 90, "RunAtLoad": True,
                   "ProgramArguments": [sys.executable, "-B", str(root / "worker.py")],
                   "WorkingDirectory": str(root), "EnvironmentVariables": {"PATH": path},
                   "StandardOutPath": str(root / "worker.log"),
                   "StandardErrorPath": str(root / "error.log")}, stream)
subprocess.run(["launchctl", "bootstrap", domain, str(plist)], check=True)
