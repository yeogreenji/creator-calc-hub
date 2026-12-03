import functools, http.server, os, socketserver, threading
os.environ.setdefault("LD_LIBRARY_PATH","/workspace/tmp-chromelibs/usr/lib/x86_64-linux-gnu:/workspace/tmp-chromelibs/lib/x86_64-linux-gnu")
from playwright.sync_api import sync_playwright
from pathlib import Path
ROOT=Path('/workspace/projects/cch/dist'); OUT=Path('/workspace/projects/cch/shots'); PORT=8169
h=functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
socketserver.TCPServer.allow_reuse_address=True
httpd=socketserver.TCPServer(('127.0.0.1',PORT),h); threading.Thread(target=httpd.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox']); pg=b.new_page(viewport={'width':1440,'height':1000})
    pg.goto('http://127.0.0.1:%d/' % PORT, wait_until='networkidle')
    pg.click('#open-kitcard'); pg.wait_for_timeout(400)
    pg.screenshot(path=str(OUT/'w-modal2.png'))
    b.close()
httpd.shutdown()
