import subprocess, sys, time, socket
from playwright.sync_api import sync_playwright

PORT = 4321
TOOLS = ["sponsorship-rate", "newsletter-rate", "campaign-roi", "break-even", "payout-fees"]
PAGES = TOOLS + ["", "guides"] + [f"guides/{s}" for s in [
    "how-much-do-youtubers-make", "brand-deal-contract-terms", "good-engagement-rate",
    "newsletter-sponsorship-pricing", "ai-api-cost-guide", "utm-parameters-guide"]]

srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "--directory", "dist"],
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1.2)
fails = []
try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--no-sandbox"])
        for path in PAGES:
            local = "index.html" if path == "" else f"{path}.html"
            url = f"http://127.0.0.1:{PORT}/{local}"
            ctx = b.new_context(viewport={"width": 390, "height": 844})
            pg = ctx.new_page()
            errors = []
            pg.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
            pg.on("pageerror", lambda e: errors.append(str(e)))
            resp = pg.goto(url, wait_until="load")
            pg.wait_for_timeout(700)
            h1 = pg.locator("h1").first.inner_text()
            overflow = pg.evaluate("document.documentElement.scrollWidth > window.innerWidth + 1")
            body = pg.inner_text("body")
            status = resp.status if resp else 0
            ok = status == 200 and not errors and not overflow
            if not ok:
                fails.append((path, status, errors, overflow))
            print(f"{'OK ' if ok else 'BAD'} {path or '/'} · {status} · h1={h1[:42]!r} · overflow={overflow} · err={errors[:2]}")
            if path in TOOLS:
                res = pg.inner_text(f"#{path}-result")
                print("     result:", res.replace("\n", " | ")[:150])
            ctx.close()
        b.close()
finally:
    srv.terminate()

print("\nFAILS:", len(fails))
for f in fails:
    print(f)
