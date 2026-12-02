# -*- coding: utf-8 -*-
"""Screenshot the built site locally (same container, same renderer as the PDFs)."""
import functools
import http.server
import os
import socketserver
import sys
import threading
from pathlib import Path

os.environ.setdefault(
    "LD_LIBRARY_PATH",
    "/workspace/tmp-chromelibs/usr/lib/x86_64-linux-gnu"
    ":/workspace/tmp-chromelibs/lib/x86_64-linux-gnu",
)
from playwright.sync_api import sync_playwright  # noqa: E402

ROOT = Path("/workspace/projects/cch/dist")
OUT = Path("/workspace/projects/cch/shots")
PORT = 8137


def serve():
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", PORT), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def main():
    OUT.mkdir(exist_ok=True)
    httpd = serve()
    targets = sys.argv[1:] or ["/"]
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--no-sandbox"])
        for path in targets:
            for label, w, h in (("1440", 1440, 900), ("390", 390, 844)):
                pg = b.new_page(viewport={"width": w, "height": h}, device_scale_factor=2 if w < 500 else 1)
                url = f"http://127.0.0.1:{PORT}{path}"
                if path != "/" and (ROOT / (path.lstrip("/") + ".html")).exists():
                    url += ".html"  # Vercel's cleanUrls: /guides -> guides.html
                pg.goto(url, wait_until="networkidle")
                pg.wait_for_timeout(500)
                name = (path.strip("/") or "home").replace("/", "-")
                pg.screenshot(path=str(OUT / f"{name}-{label}-fold.png"))
                pg.screenshot(path=str(OUT / f"{name}-{label}-full.png"), full_page=True)
                print("shot", name, label)
                pg.close()
        b.close()
    httpd.shutdown()


if __name__ == "__main__":
    main()
