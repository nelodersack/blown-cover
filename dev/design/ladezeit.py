"""Ladezeit messen: neue Seite (index.html) gegen die alte (alt/index.html), Handy-Größe, CPU 4× gebremst.
Aufruf: python3 -m http.server 8765 & ; python3 dev/design/ladezeit.py [läufe] [url_neu url_alt]
Misst: DOMContentLoaded, load, Zeit bis der Startbildschirm steht, Skript-/Layout-/Stil-Zeit beim Laden und
die CPU-Last im Leerlauf (10 s Startbildschirm). Netz nach außen ist gesperrt (Karte/Firebase fehlen bei beiden gleich)."""
import sys, json, statistics as S
from playwright.sync_api import sync_playwright
N = int(sys.argv[1]) if len(sys.argv) > 1 else 3
URL = {'neu': 'http://localhost:8765/index.html', 'alt': 'http://localhost:8765/alt/index.html'}
if len(sys.argv) > 3: URL = {'neu': sys.argv[2], 'alt': sys.argv[3]}   # eigene Adressen: läufe url_neu url_alt
def run(pg, cdp, url):
    cdp.send('Performance.enable')
    pg.goto(url, wait_until='load')
    t = pg.evaluate("""()=>{const n=performance.getEntriesByType('navigation')[0];return{dcl:n.domContentLoadedEventEnd,load:n.loadEventEnd}}""")
    pg.wait_for_function("document.querySelector('#dock')&&document.querySelector('#dock').innerText.length>0||document.querySelector('#pb')&&document.querySelector('#pb').innerText.length>0", timeout=20000)
    t['ui'] = pg.evaluate("performance.now()")
    m0 = {x['name']: x['value'] for x in cdp.send('Performance.getMetrics')['metrics']}
    pg.wait_for_timeout(10000)
    m1 = {x['name']: x['value'] for x in cdp.send('Performance.getMetrics')['metrics']}
    for k in ['ScriptDuration', 'LayoutDuration', 'RecalcStyleDuration', 'TaskDuration']:
        t['load_' + k] = m0[k] * 1000; t['idle_' + k] = (m1[k] - m0[k]) * 1000 / 10
    t['heapMB'] = m1['JSHeapUsedSize'] / 1e6; t['nodes'] = m1['Nodes']
    return t
R = {}
with sync_playwright() as p:
    b = p.chromium.launch()
    for name, url in URL.items():
        R[name] = []
        for i in range(N):
            ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
            pg = ctx.new_page()
            pg.route('**/*', lambda r: r.continue_() if r.request.url.startswith('http://localhost') else r.abort())
            cdp = ctx.new_cdp_session(pg); cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
            R[name].append(run(pg, cdp, url)); ctx.close()
print('Werte in ms (Median aus %d Läufen), CPU 4× gebremst; idle_* = ms Rechenzeit pro Sekunde Leerlauf' % N)
for k in R['neu'][0]:
    a, n = S.median(x[k] for x in R['alt']), S.median(x[k] for x in R['neu'])
    print(f'{k:24s} alt {a:9.1f}   neu {n:9.1f}   {"+" if n>=a else ""}{(n-a)/a*100 if a else 0:6.0f} %')
