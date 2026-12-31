import json
import os
import re
from pathlib import Path
from policy import api, decision

group = json.loads(Path(os.environ["GITHUB_EVENT_PATH"]).read_text())["merge_group"]
match = re.search(r"/pr-(\d+)-([0-9a-f]{40})$", group["head_ref"])
if not match:
    raise SystemExit("Unrecognized merge group")
pr = api("pulls/" + match[1])
if pr["head"]["sha"] != match[2] or not decision(pr)[0]:
    raise SystemExit("Missing approval for queued head")
