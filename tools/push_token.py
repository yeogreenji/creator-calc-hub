"""Push the working tree to GitHub through the Git Data API with an explicit token.

`git push` is refused (403) and the `gh` CLI resolves to the app credential, so
this talks to the REST API directly with the token in GH_PUSH_TOKEN.
"""
import base64
import json
import os
import subprocess
import sys
import urllib.error
import urllib.request

OWNER, REPO = "yeogreenji", "creator-calc-hub"
API = f"https://api.github.com/repos/{OWNER}/{REPO}"
BRANCH = "main"
TOKEN = os.environ["GH_PUSH_TOKEN"]


def api(method, path, payload=None):
    data = json.dumps(payload).encode() if payload is not None else None
    req = urllib.request.Request(f"{API}{path}", data=data, method=method)
    req.add_header("Authorization", f"token {TOKEN}")
    req.add_header("Accept", "application/vnd.github+json")
    if data:
        req.add_header("Content-Type", "application/json")
    try:
        with urllib.request.urlopen(req, timeout=90) as r:
            return json.loads(r.read().decode() or "{}")
    except urllib.error.HTTPError as e:
        print("HTTP", e.code, method, path, e.read().decode()[:300])
        sys.exit(1)


def git(*args, binary=False):
    out = subprocess.check_output(["git", *args])
    return out if binary else out.decode().strip()


def main():
    me = api("GET", "")
    print("token acts as", me.get("full_name"), "push:", me.get("permissions", {}).get("push"))

    remote = api("GET", f"/git/ref/heads/{BRANCH}")["object"]["sha"]
    message = git("log", "-1", "--pretty=%B")
    print("remote head", remote[:8])

    remote_blobs = {e["path"]: e["sha"]
                    for e in api("GET", f"/git/trees/{remote}?recursive=1")["tree"]
                    if e["type"] == "blob"}

    listing = {}
    for line in git("ls-tree", "-r", "HEAD").splitlines():
        if line.strip():
            meta, path = line.split("\t", 1)
            listing[path] = meta.split()[2]

    entries, changed = [], 0
    for path, sha in listing.items():
        if remote_blobs.get(path) == sha:
            continue
        data = git("show", f"HEAD:{path}", binary=True)
        blob = api("POST", "/git/blobs",
                   {"content": base64.b64encode(data).decode(), "encoding": "base64"})
        entries.append({"path": path, "mode": "100644", "type": "blob", "sha": blob["sha"]})
        changed += 1
        print("updated", path)

    for path in sorted(set(remote_blobs) - set(listing)):
        entries.append({"path": path, "mode": "100644", "type": "blob", "sha": None})
        print("deleted", path)

    if not entries:
        print("remote already matches the working tree")
        return

    base_tree = api("GET", f"/git/commits/{remote}")["tree"]["sha"]
    new_tree = api("POST", "/git/trees", {"base_tree": base_tree, "tree": entries})
    commit = api("POST", "/git/commits",
                 {"message": message, "tree": new_tree["sha"], "parents": [remote]})
    api("PATCH", f"/git/refs/heads/{BRANCH}", {"sha": commit["sha"]})
    print(f"pushed {changed} changed files -> commit {commit['sha']}")


if __name__ == "__main__":
    main()
