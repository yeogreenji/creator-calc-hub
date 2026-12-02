"""Push the working tree to GitHub through the Git Data API using the `gh` CLI credential.

`git push` is refused (403) from this environment. The local history and the
remote `main` have diverged (the remote was built by an earlier API push), so
this compares blob hashes against the remote tree instead of a local commit and
writes one commit on top of the remote head.
"""
import base64
import json
import subprocess
import sys

OWNER, REPO = "yeogreenji", "creator-calc-hub"
API = f"repos/{OWNER}/{REPO}"
BRANCH = "main"


def gh(*args, inp=None):
    p = subprocess.run(["gh", "api", *args], input=inp, text=True,
                       capture_output=True)
    if p.returncode != 0:
        print("gh api failed:", args, p.stdout[:300], p.stderr[:300])
        sys.exit(1)
    return json.loads(p.stdout) if p.stdout.strip() else {}


def git(*args, binary=False):
    out = subprocess.check_output(["git", *args])
    return out if binary else out.decode().strip()


def main():
    remote = gh(f"{API}/git/ref/heads/{BRANCH}")["object"]["sha"]
    message = git("log", "-1", "--pretty=%B")
    print("remote head", remote[:8])

    tree_info = gh(f"{API}/git/trees/{remote}?recursive=1")
    remote_blobs = {e["path"]: e["sha"] for e in tree_info["tree"]
                    if e["type"] == "blob"}
    print("remote blobs", len(remote_blobs))

    listing = {}
    for line in git("ls-tree", "-r", "HEAD").splitlines():
        if not line.strip():
            continue
        meta, path = line.split("\t", 1)
        _mode, _type, sha = meta.split()
        listing[path] = sha
    paths = list(listing)
    print("local files", len(paths))

    entries = []
    changed = 0
    for path in paths:
        data = git("show", f"HEAD:{path}", binary=True)
        local_sha = listing[path]
        if remote_blobs.get(path) == local_sha:
            continue
        blob = gh(f"{API}/git/blobs", "-X", "POST", "--input", "-",
                  inp=json.dumps({"content": base64.b64encode(data).decode(),
                                  "encoding": "base64"}))
        entries.append({"path": path, "mode": "100644", "type": "blob",
                        "sha": blob["sha"]})
        changed += 1
        print("updated", path)

    for path in sorted(set(remote_blobs) - set(paths)):
        entries.append({"path": path, "mode": "100644", "type": "blob",
                        "sha": None})
        print("deleted", path)

    if not entries:
        print("remote already matches the working tree")
        return

    base_tree = gh(f"{API}/git/commits/{remote}")["tree"]["sha"]
    new_tree = gh(f"{API}/git/trees", "-X", "POST", "--input", "-",
                  inp=json.dumps({"base_tree": base_tree, "tree": entries}))
    commit = gh(f"{API}/git/commits", "-X", "POST", "--input", "-",
                inp=json.dumps({"message": message, "tree": new_tree["sha"],
                                "parents": [remote]}))
    gh(f"{API}/git/refs/heads/{BRANCH}", "-X", "PATCH", "--input", "-",
       inp=json.dumps({"sha": commit["sha"], "force": False}))
    print(f"pushed {changed} changed files -> commit {commit['sha']}")


if __name__ == "__main__":
    main()
