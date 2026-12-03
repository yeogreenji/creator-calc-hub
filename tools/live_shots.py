# -*- coding: utf-8 -*-
"""Screenshots of the live site at 390 and 1440: fold, middle, bottom."""
import os
from pathlib import Path

os.environ.setdefault(
    "LD_LIBRARY_PATH",
    "/workspace/tmp-chromelibs/usr/lib/x86_64-linux-gnu"
    ":/workspace/tmp-chromelibs/lib/x86_64-linux-gnu",
)
from playwright.sync_api import sync_playwright  # noqa: E402

OUT = Path("/workspace/reports/creator-calc-hub-editorial-2026-12-03")
LIVE = "https://creator-calc-hub.vercel.app"
PAGES = [("home", "/"), ("sponsorship-rate", "/sponsorship-rate"), ("guides", "/guides")]


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--no-sandbox"])
        for name, path in PAGES:
            for label, w, h in (("390", 390, 844), ("1440", 1440, 900)):
                pg = b.new_page(viewport={"width": w, "height": h}, device_scale_factor=2 if w < 500 else 1)
                pg.goto(LIVE + path, wait_until="networkidle")
                pg.wait_for_timeout(900)
                total = pg.evaluate("document.documentElement.scrollHeight")
                pg.screenshot(path=str(OUT / f"{name}-{label}-fold.png"))
                pg.evaluate(f"window.scrollTo(0, {(total - h) / 2:.0f})")
                pg.wait_for_timeout(500)
                pg.screenshot(path=str(OUT / f"{name}-{label}-mid.png"))
                pg.evaluate("window.scrollTo(0, document.documentElement.scrollHeight)")
                pg.wait_for_timeout(500)
                pg.screenshot(path=str(OUT / f"{name}-{label}-bottom.png"))
                pg.screenshot(path=str(OUT / f"{name}-{label}-full.png"), full_page=True)
                print("shot", name, label, "height", total)
                pg.close()
        b.close()


if __name__ == "__main__":
    main()
