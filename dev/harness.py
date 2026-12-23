"""Testumgebung für index.html: Chromium (Playwright) + Firebase-Stub (memdb.js).

Benutzung in einem Test (dev/tests/*.py):
    from harness import app, OUT
    with app() as (pg, ev, errs):
        ev("...JS im Seitenkontext...")      # __T = In-Memory-Datenbank, notify() löst Listener aus
        pg.wait_for_timeout(500)
        print('errors:', errs)

Die Seite läuft mit #test (Positionen per Kartenklick, sessionStorage). Vendor-Dateien
kommen aus dem Repo (vendor/), Firebase wird durch memdb.js ersetzt, MapLibre und
Kacheln werden nicht geladen (Leaflet-Rasterfallback ohne Netz).
"""
import os, contextlib
from playwright.sync_api import sync_playwright

DEV = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(DEV)
OUT = os.path.join(DEV, 'out')          # Screenshots (in .gitignore)
STUB = open(os.path.join(DEV, 'memdb.js'), encoding='utf-8').read()
os.makedirs(OUT, exist_ok=True)


@contextlib.contextmanager
def app(width=400, height=800, page='index.html', hash='#test', init=None):
    with sync_playwright() as p:
        b = p.chromium.launch()
        vid = os.environ.get('VIDEO')          # Ordner: nimmt die Sitzung als Video auf (webm), Pfad in app.last_video
        ctx = b.new_context(viewport={'width': width, 'height': height}, device_scale_factor=float(os.environ.get('DSF', '1')),
                            **({'has_touch': True, 'is_mobile': True} if os.environ.get('TOUCH') else {}),
                            **({'record_video_dir': vid, 'record_video_size': {'width': width, 'height': height}} if vid else {}))
        pg = ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append('PE:' + str(e)))
        pg.on('console', lambda m: errs.append('C:' + m.text)
              if m.type == 'error' and 'Failed to load' not in m.text else None)

        def route(r):
            u = r.request.url
            if 'vendor/firebase-' in u:
                return r.fulfill(body=STUB if 'app-compat' in u else '', content_type='application/javascript')
            if os.environ.get('MAP') and ('openfreemap' in u or 'maplibre' in u):
                return r.continue_()
            if 'maplibre' in u and u.endswith('.js'):
                return r.fulfill(body='', content_type='application/javascript')
            if u.startswith('file:'):
                return r.continue_()
            return r.abort()
        pg.route('**/*', route)
        if os.environ.get('DOKU'):   # Screens für die Spielregeln: Testmodus-Schild ausblenden
            pg.add_init_script("addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='#tmb{display:none!important}';document.head.appendChild(s)})")
        pg.add_init_script("addEventListener('DOMContentLoaded',()=>{try{new MutationObserver(()=>{document.querySelectorAll('body>div').forEach(d=>{if((d.textContent||'').startsWith('TESTMODUS'))d.remove()})}).observe(document.body,{childList:true})}catch(e){}})")
        if init:
            pg.add_init_script(init)
        wlog = os.environ.get('WLOG')            # Schreibprotokoll für die Regelprüfung (dev/rules/)
        if wlog:
            pg.add_init_script('window.__WLOG=1')
        pg.goto('file://' + os.path.join(ROOT, page) + hash)
        pg.wait_for_timeout(500)
        try:
            yield pg, (lambda s: pg.evaluate(s)), errs
        finally:
            if wlog:
                try:
                    import json, sys, time
                    w = pg.evaluate('JSON.stringify(window.__W||[])')
                    os.makedirs(wlog, exist_ok=True)
                    name = os.path.splitext(os.path.basename(sys.argv[0]))[0]
                    open(os.path.join(wlog, '%s_%d.json' % (name, time.time() * 1000)), 'w').write(w)
                except Exception:
                    pass
            if vid:
                try:
                    app.last_video = pg.video.path()
                except Exception:
                    pass
                ctx.close()
            b.close()


def shot(pg, name):
    pg.screenshot(path=os.path.join(OUT, name))


def hold(pg, x, y, ms=700, up=True):
    """Langes Drücken mit echtem Touch (TOUCH=1): Finger bei (x,y) ms lang halten, optional loslassen."""
    c = pg.context.new_cdp_session(pg)
    c.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x, 'y': y}]})
    pg.wait_for_timeout(ms)
    if up:
        c.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
    return c
