# -*- coding: utf-8 -*-
"""Render the Open Graph card (1200x630) in the editorial design."""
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
  @font-face { font-family: 'Instrument Serif'; src: url('public/fonts/instrument-serif-400.woff2') format('woff2'); }
  @font-face { font-family: 'Instrument Serif'; src: url('public/fonts/instrument-serif-400-italic.woff2') format('woff2'); font-style: italic; }
  * { box-sizing: border-box; margin: 0; }
  body { width: 1200px; height: 630px; font-family: Inter, Helvetica, Arial, sans-serif;
         background: #faf9f6; color: #141413; padding: 48px 64px 44px;
         display: flex; flex-direction: column; }
  .top { display: flex; justify-content: space-between; align-items: baseline;
         font-size: 13px; letter-spacing: .18em; text-transform: uppercase;
         color: #6d675c; font-weight: 600; padding-bottom: 14px; border-bottom: 1px solid #cec6b3; }
  .top b { color: #141413; font-weight: 600; }
  .top i { display: inline-block; width: 7px; height: 7px; background: #e8451e; margin-right: 10px; }
  h1 { font-family: 'Instrument Serif', Georgia, serif; font-weight: 400;
       font-size: 84px; line-height: .92; letter-spacing: -.015em; margin: 34px 0 0; }
  h1 em { font-style: italic; color: #e8451e; }
  p { font-size: 19px; color: #6d675c; margin-top: 18px; max-width: 760px; line-height: 1.45; }
  .row { margin-top: auto; display: flex; align-items: flex-end; justify-content: space-between;
         border-top: 2px solid #141413; padding-top: 22px; }
  .stats { display: flex; gap: 56px; }
  .stat b { display: block; font-size: 30px; letter-spacing: -.03em; font-weight: 600; font-variant-numeric: tabular-nums; }
  .stat span { font-size: 11px; letter-spacing: .14em; text-transform: uppercase; color: #9a9387; }
  .card { background: #f1ece0; padding: 18px 24px 20px; width: 330px; border-top: 2px solid #e8451e; }
  .card .t { font-size: 10px; letter-spacing: .16em; text-transform: uppercase; color: #6d675c; font-weight: 600; }
  .card .n { font-size: 52px; font-weight: 600; letter-spacing: -.05em; font-variant-numeric: tabular-nums; line-height: 1; margin-top: 6px; }
  .card .s { display: flex; justify-content: space-between; font-size: 12px; color: #3b3833; margin-top: 12px; font-variant-numeric: tabular-nums; }
</style></head>
<body>
  <div class="top">
    <b><i></i>Studio Yeodan · Rate desk</b>
    <span>creator-calc-hub.vercel.app</span>
  </div>
  <h1>Price the deal.<br><em>Send the media kit.</em></h1>
  <p>Median views in; floor, target and stretch out — plus a one-page media kit, the quote and the pitch email.</p>
  <div class="row">
    <div class="stats">
      <div class="stat"><b>10</b><span>calculators</span></div>
      <div class="stat"><b>1 page</b><span>media kit</span></div>
      <div class="stat"><b>0</b><span>sign-ups</span></div>
    </div>
    <div class="card">
      <div class="t">Rate · 60s integration</div>
      <div class="n">$1,320</div>
      <div class="s"><span>floor $1,050</span><span>stretch $1,650</span></div>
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
        pg.wait_for_timeout(700)
        pg.screenshot(path=str(root / "public" / "og.png"))
        b.close()
    tmp.unlink()
    print("og.png written")


if __name__ == "__main__":
    main()
