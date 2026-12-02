# -*- coding: utf-8 -*-
"""Render the Open Graph card (1200x630) in the new design."""
import os
from pathlib import Path

os.environ.setdefault(
    "LD_LIBRARY_PATH",
    "/workspace/tmp-chromelibs/usr/lib/x86_64-linux-gnu"
    ":/workspace/tmp-chromelibs/lib/x86_64-linux-gnu",
)
from playwright.sync_api import sync_playwright  # noqa: E402

HTML = """<!doctype html><html><head><meta charset="utf-8">
<style>
  @font-face { font-family: Inter; src: url('public/fonts/inter-var.woff2') format('woff2'); font-weight: 300 700; }
  * { box-sizing: border-box; margin: 0; }
  body { width: 1200px; height: 630px; font-family: Inter, Helvetica, Arial, sans-serif;
         background: #080b12; color: #fff; padding: 56px 64px; display: flex; flex-direction: column; }
  .k { font-size: 15px; letter-spacing: .16em; text-transform: uppercase; color: #7f9bff; font-weight: 600; }
  h1 { font-size: 66px; line-height: 1.02; letter-spacing: -.04em; font-weight: 650; margin: 22px 0 0; }
  h1 em { font-style: normal; color: #6f8dff; }
  p { font-size: 21px; color: #a9b6cc; margin-top: 18px; max-width: 720px; line-height: 1.45; }
  .row { margin-top: auto; display: flex; align-items: flex-end; justify-content: space-between; }
  .stats { display: flex; gap: 54px; }
  .stat b { display: block; font-size: 34px; letter-spacing: -.03em; font-weight: 650; }
  .stat span { font-size: 13px; letter-spacing: .08em; text-transform: uppercase; color: #7c8aa3; }
  .card { background: #fff; color: #080b12; border-radius: 14px; padding: 18px 22px; width: 300px; }
  .card .t { font-size: 11px; letter-spacing: .1em; text-transform: uppercase; color: #5d6878; }
  .card .n { font-size: 40px; font-weight: 700; letter-spacing: -.04em; font-variant-numeric: tabular-nums; }
  .card .s { display: flex; justify-content: space-between; font-size: 13px; color: #283140; margin-top: 8px; }
  .bar { height: 8px; border-radius: 4px; background: #e3e8f0; margin-top: 12px; position: relative; overflow: hidden; }
  .bar i { position: absolute; inset: 0 auto 0 0; width: 58%; background: linear-gradient(90deg,#9fb4ff,#2c58ff); }
</style></head>
<body>
  <div style="display:flex;justify-content:space-between;align-items:baseline">
    <div class="k">Studio Yeodan · Rate desk</div>
    <div style="font-size:15px;color:#7c8aa3">creator-calc-hub.vercel.app</div>
  </div>
  <h1>Price the deal.<br><em>Send the media kit.</em></h1>
  <p>Median views in; floor, target and stretch out — plus a one-page media kit, the quote and the pitch email.</p>
  <div style="margin-top:52px;display:flex;gap:12px">
    <span style="font-size:15px;color:#c3cfe2;border:1px solid #2a3446;border-radius:999px;padding:8px 16px">Rate calculator</span>
    <span style="font-size:15px;color:#c3cfe2;border:1px solid #2a3446;border-radius:999px;padding:8px 16px">Media kit card</span>
    <span style="font-size:15px;color:#c3cfe2;border:1px solid #2a3446;border-radius:999px;padding:8px 16px">Quote &amp; pitch email</span>
    <span style="font-size:15px;color:#c3cfe2;border:1px solid #2a3446;border-radius:999px;padding:8px 16px">Contract · invoice · tax</span>
  </div>
  <div class="row">
    <div class="stats">
      <div class="stat"><b>9</b><span>placements</span></div>
      <div class="stat"><b>1 page</b><span>media kit</span></div>
      <div class="stat"><b>0</b><span>sign-ups</span></div>
    </div>
    <div class="card">
      <div class="t">Rate · 60s integration</div>
      <div class="n">$1,320</div>
      <div class="s"><span>floor $1,050</span><span>stretch $1,650</span></div>
      <div class="bar"><i></i></div>
    </div>
  </div>
</body></html>"""


def main() -> None:
    root = Path("/workspace/projects/cch")
    tmp = root / ".og-render.html"
    tmp.write_text(HTML, encoding="utf-8")
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--no-sandbox"])
        pg = b.new_page(viewport={"width": 1200, "height": 630})
        pg.goto(tmp.resolve().as_uri())
        pg.wait_for_timeout(500)
        pg.screenshot(path=str(root / "public" / "og.png"))
        b.close()
    tmp.unlink()
    print("og.png written")


if __name__ == "__main__":
    main()
