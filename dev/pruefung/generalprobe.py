"""Generalprobe: komplette Runden mit vielen Spielern, jeder in einem eigenen Browser, gemeinsame Datenbank (memdb_netz.js),
Spieler-Bots (bot.js) spielen mit den echten App-Funktionen. Spielzeit läuft beschleunigt (Date.now × FAKTOR).
Aufruf: python3 dev/pruefung/generalprobe.py <szenario> [spieler] [hunter]
  Szenarien: klassisch, zombie, kopfgeld, mission   (Standard 13 Spieler, 3 Hunter)
Ablauf: Host erstellt (mk), alle treten bei (join), Rollen/Modus über setRole/setMode/setS, Start über st(); unterwegs zwei Neuladen,
ein Spieler 40 s offline; nach Spielende Ergebnis, Ehrungen, Replay-Upload; dann Replay öffnen.
Spielarten (KONZEPT_Spielarten): SA=tm,cv,mu,ev setzt die Schalter statt des Modus (Szenario beliebig, z. B. „sa“), SB=0|1|2 die Schneeball-Bremse.
AO=1: Aufgaben in der Nähe (§AUFGABEN-NAEHE). MS=1: Meeting-Abstand + Host-Vertretung.
Ausgabe: Bericht mit Fehlern je Spieler, Ablauf (Fänge, Aufgaben, Boni) und Prüfungen; Screenshots in dev/out/probe_<szenario>_*.png,
Bericht in dev/out/probe_<szenario>.json. Exit-Code 1, wenn eine Prüfung scheitert oder JS-Fehler auftreten."""
import os, sys, json, time, random
from playwright.sync_api import sync_playwright
D = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(D)); OUT = os.path.join(ROOT, 'dev', 'out')
os.makedirs(OUT, exist_ok=True)
SZ = sys.argv[1] if len(sys.argv) > 1 else 'klassisch'
N = int(sys.argv[2]) if len(sys.argv) > 2 else 13
NH = int(sys.argv[3]) if len(sys.argv) > 3 else 3
AO = ("LS.ao='1';" if os.environ.get('AO') else '') + ("LS.ms='1';" if os.environ.get('MS') else '')   # Aufgaben in der Nähe; MS=1: Meeting-Abstand + Host-Vertretung
SA = [x for x in os.environ.get('SA', '').split(',') if x]
TM = SZ == 'kopfgeld' or 'tm' in SA   # Teams (alter Modus oder Schalter)
TEAMS = int(os.environ.get('TEAMS', str(NH if TM else 2)))   # Kopfgeld: Anzahl Teams (Hunter werden reihum verteilt)
EXTRA = os.environ.get('EXTRA', '1' if TM else '0') == '1'   # Bots nutzen Informanten, Marker, Chat
F = float(os.environ.get('FAKTOR', '8'))          # Spielzeit-Beschleunigung
DUR = int(os.environ.get('DAUER', '30'))           # Spieldauer in Minuten (Spielzeit)
STUB = open(os.path.join(D, 'memdb_netz.js'), encoding='utf-8').read()
BOT = open(os.path.join(D, 'bot.js'), encoding='utf-8').read()
NAMES = ['Anna', 'Ben', 'Clara', 'David', 'Lena', 'Max', 'Tom', 'Jana', 'Emil', 'Sara', 'Paul', 'Mia', 'Noah', 'Lea', 'Finn', 'Ida', 'Jonas', 'Ella', 'Ben2', 'Zoe']
C0 = (47.0712, 15.4425)
random.seed(7)
master = {}
def setp(p, v):
    ks = [k for k in p.split('/') if k]
    if not ks: master.clear(); master.update(v or {}); return
    o = master
    for k in ks[:-1]:
        if not isinstance(o.get(k), dict): o[k] = {}
        o = o[k]
    if v is None: o.pop(ks[-1], None)
    else: o[ks[-1]] = json.loads(json.dumps(v))
    for n in range(len(ks) - 1, 0, -1):          # leere Knoten entfernen wie Firebase
        par = master
        for k in ks[:n]: par = par.get(k) if isinstance(par, dict) else None
        if isinstance(par, dict) and not par:
            q = master
            for k in ks[:n - 1]: q = q[k]
            q.pop(ks[n - 1], None)
        else: break
def apply(op, p, v):
    if op == 'update':
        for k, x in (v or {}).items(): setp(p + '/' + k, x)
    else: setp(p, None if op == 'remove' else v)
def get(p):
    o = master
    for k in [k for k in p.split('/') if k]:
        if not isinstance(o, dict) or k not in o: return None
        o = o[k]
    return o

B0 = int(time.time() * 1000)
INIT = ("window.__UID='%s';window.__F=%s;(()=>{const rn=Date.now.bind(Date),B=%d,F=%s;Date.now=()=>Math.round(B+(rn()-B)*F)})();"
        "window.__BOT={an:true,tempo:%s,extra:" + ('true' if EXTRA else 'false') + "};")
P = []          # [(name, uid, page, errs)]
WL = []         # Schreibprotokoll [uid, op, pfad, wert, zeit] für die Regelprüfung (regeln_probe.js)
def bericht(t): print(t, flush=True)

with sync_playwright() as pw:
    br = pw.chromium.launch(args=['--disable-gpu'])
    def neu(i):
        uid = 'u%02d' % (i + 1); name = NAMES[i]
        ctx = br.new_context(viewport={'width': 390, 'height': 844})
        pg = ctx.new_page(); errs = []
        pg.on('pageerror', lambda e, n=name: errs.append('PE: ' + str(e)[:300]))
        pg.on('console', lambda m, n=name: errs.append('C: ' + m.text[:300]) if m.type == 'error' and 'Failed to load' not in m.text and 'ERR_' not in m.text else None)
        def route(r):
            u = r.request.url
            if 'vendor/firebase-' in u: return r.fulfill(body=STUB if 'app-compat' in u else '', content_type='application/javascript')
            if 'maplibre' in u and u.endswith('.js'): return r.fulfill(body='', content_type='application/javascript')
            if u.startswith('file:'): return r.continue_()
            return r.abort()
        pg.route('**/*', route)
        pg.expose_binding('__dbHole', lambda src: json.dumps(master))
        pg.add_init_script(INIT % (uid, F, B0, F, 2.0 + random.random()))
        pg.add_init_script(BOT)
        pg.goto('file://' + os.path.join(ROOT, 'index.html') + '#test')
        return [name, uid, pg, errs]
    t0 = time.time()
    for i in range(N): P.append(neu(i))
    bericht(f'{N} Browser offen ({time.time()-t0:.0f} s)')

    def sync():
        ops = []
        for x in P:
            try: o = json.loads(x[2].evaluate('window.__drain?__drain():"[]"'))
            except Exception as e: o = []
            for w in o: WL.append([x[1]] + w)
            ops += [w[:3] for w in o]
        for op, p, v in ops: apply(op, p, v)
        if ops:
            s = json.dumps(ops)
            for x in P:
                try: x[2].evaluate('s=>window.__apply&&__apply(s)', s)
                except Exception: pass
        return len(ops)
    def warte(sek, bis=None):
        e = time.time() + sek
        while time.time() < e:
            sync()
            if bis and bis(): return True
            time.sleep(0.25)
        return False
    def ev(i, js):
        try: return P[i][2].evaluate(js)
        except Exception as e: P[i][3].append('EVAL: ' + str(e)[:200]); return None
    def tu(i, js):     # auslösen ohne auf Promises (Dialoge) zu warten
        return ev(i, "(()=>{setTimeout(()=>{try{" + js + "}catch(e){console.error('tu '+e.message)}},0);return 0})()")
    warte(3)
    # --- Lobby: Host erstellt
    lat, lng = C0
    for i in range(N):
        a = random.random() * 6.283; r = random.random() * 120
        ev(i, f"document.getElementById('nm')&&(document.getElementById('nm').value={json.dumps(NAMES[i])});me.name={json.dumps(NAMES[i])};LS.n=me.name;{AO}"
              f"pos={{lat:{lat + r * __import__('math').sin(a) / 111320},lng:{lng + r * __import__('math').cos(a) / 75900}}};lastFix=Date.now()")
    tu(0, 'mk()')
    warte(8, lambda: ev(0, 'code') is not None)
    code = ev(0, 'code'); bericht(f'Lobby {code}')
    assert code, 'Host konnte kein Spiel erstellen'
    for i in range(1, N):
        tu(i, f"join({json.dumps(code)})"); warte(0.6)
    warte(4)
    # Rollen und Modus
    if SZ == 'zombie': tu(0, "setMode('zombie')")
    if SZ == 'mission': tu(0, "setMode('mission')")
    if SZ == 'kopfgeld': tu(0, "setMode('bounty')"); warte(2)
    for k in SA: tu(0, f"saSet('{k}',true)"); warte(1.5)
    if SA and os.environ.get('SB'): tu(0, f"saSet('sb',{int(os.environ['SB'])})"); warte(1)
    if TM: tu(0, f"setS('tN',{TEAMS},2,4)"); warte(1); tu(0, f"setS('infN',{os.environ.get('INFN','3')},1,5)")
    warte(2)
    for i in range(NH):
        tu(i, "setRole('hunter')"); warte(0.5)
        if TM: tu(i, f"tmJoin({i % TEAMS + 1})"); warte(0.5)
    tu(0, f"setS('dur',{DUR},5,180)"); warte(1)
    for k, v in [('fs', True), ('hk', True), ('an', True), ('rp', True), ('st', True)] + ([('inf', True)] if TM else []):
        ev(0, f"void db.ref('games/'+code+'/s/{k}').set({json.dumps(v)})")   # void: sonst wartet Playwright auf die Bestätigung, die erst sync() liefert
    warte(6)
    s = get(f'games/{code}/s') or {}
    pl = get(f'games/{code}/players') or {}
    bericht(f"Einstellungen: Modus {s.get('mode')}, Dauer {s.get('dur')}, Ping {s.get('ping')} s, Zone {s.get('r0')}→{s.get('rMin')} m, "
            f"Vorsprung {s.get('head')} min, Aufgaben DD {s.get('ddN')}/MT {s.get('mtN')}, Hunter {sum(1 for p in pl.values() if p.get('role')=='hunter')}, Hider {sum(1 for p in pl.values() if p.get('role')=='hider')}")
    P[0][2].screenshot(path=os.path.join(OUT, f'probe_{SZ}_lobby.png'))
    # --- Start
    tu(0, 'st()')
    warte(40, lambda: get(f'games/{code}/status') == 'running')
    # Rückfragen (dlg) beim Start bestätigen, falls offen
    for _ in range(3):
        if get(f'games/{code}/status') == 'running': break
        bericht('  Rückfrage beim Start: ' + str(ev(0, "(()=>{const d=document.getElementById('dlg');return d?d.innerText.replace(/\\s+/g,' ').slice(0,200):null})()")))
        ev(0, "(()=>{const b=document.getElementById('dlo');if(b)b.click()})()"); warte(8)
    st_ = get(f'games/{code}/status'); bericht(f'Status nach Start: {st_}')
    if st_ != 'running':
        P[0][2].screenshot(path=os.path.join(OUT, f'probe_{SZ}_start_fehler.png'))
        bericht('Host-Oberfläche: ' + str(ev(0, "__ui().innerText.slice(0,400)")))
    start_real = time.time(); spiel_real = DUR * 60 / F + 40
    ereig = {'neu': [], 'offline': []}
    # Neuladen und Offline unterwegs
    plan = [(0.15, 'reload', 5), (0.22, 'reload', 1), (0.28, 'offline', 7), (0.40, 'reload', 9)]
    if os.environ.get('HOST'): plan = [(0.2, 'reload', 0), (0.5, 'offline', 0), (0.6, 'reload', 4)]   # Host lädt neu und ist später lange weg
    done = set()
    while time.time() - start_real < spiel_real:
        el = (time.time() - start_real) / spiel_real
        for j, (f_, was, i) in enumerate(plan):
            if el >= f_ and j not in done and i < N:
                done.add(j)
                if was == 'reload':
                    bericht(f'  {P[i][0]} lädt neu'); ereig['neu'].append(P[i][0])
                    try: P[i][2].reload()
                    except Exception as e: P[i][3].append('RELOAD ' + str(e)[:100])
                elif was == 'offline':
                    bericht(f'  {P[i][0]} 40 s offline'); ereig['offline'].append(P[i][0]); ev(i, '__setOffline(true)')
                    plan.append((el + float(os.environ.get('OFFLINE', '40')) / spiel_real, 'online', i))
                if was == 'online':
                    ev(i, '__setOffline(false)'); ev(i, f"__full({json.dumps(json.dumps(master))})"); bericht(f'  {P[i][0]} wieder online')
        sync(); time.sleep(0.25)
        if get(f'games/{code}/status') == 'over': break
    warte(60, lambda: get(f'games/{code}/status') == 'over')
    for n_ in ereig['offline']:      # wer noch offline ist, kommt nach dem Ende zurück (Handy wieder im Netz)
        i = NAMES.index(n_)
        if ev(i, 'window.__OFFLINE'):
            sync(); ev(i, '__setOffline(false)'); ev(i, f"__full({json.dumps(json.dumps(master))})"); bericht(f'  {n_} nach Spielende wieder online')
    bericht(f"Spielende: Status {get(f'games/{code}/status')}, Sieger {get(f'games/{code}/winner')}")
    warte(45)   # Ergebnis, Ehrungen, Replay-Upload, Statistik
    # --- Auswertung
    g = get(f'games/{code}') or {}
    cat = g.get('catches') or {}; pl = g.get('players') or {}
    tasks = g.get('tasks') or {}
    rp = get(f'rp/{code}') or {}; stats = get(f'stats/{code}') or {}
    res = {'szenario': SZ, 'code': code, 'spieler': N, 'hunter': NH, 'faktor': F, 'status': g.get('status'), 'sieger': g.get('winner'),
           'faenge': {pl.get(h, {}).get('name', h): c.get('status') for h, c in cat.items()},
           'zustaende': {p.get('name'): (p.get('role'), p.get('state')) for p in pl.values()},
           'aufgaben': {k: {x: v[x] for x in ('fin', 'ex', 'dep', 'pick', 'sol', 'res') if isinstance(v, dict) and x in v} for k, v in tasks.items()},
           'replay_wege': len(rp), 'statistik': list(stats.keys()), 'neu_geladen': ereig['neu'], 'offline': ereig['offline']}
    pruef = []
    pruef.append(('Spiel beendet', g.get('status') == 'over'))
    pruef.append(('Sieger gesetzt', bool(g.get('winner'))))
    pruef.append(('Replay-Wege aller Spieler hochgeladen', len(rp) >= N - 1))
    pruef.append(('Statistik geschrieben', bool(stats)))
    ui = {}
    for i, x in enumerate(P):
        t = ev(i, "(()=>{try{const r=document.getElementById('res');return ((r&&r.style.display!=='none'?'[RES] '+r.innerText:'')+' | '+__ui().innerText).replace(/\\s+/g,' ').slice(0,400)}catch(e){return 'UI-FEHLER '+e.message}})()") or ''
        ui[x[0]] = t
    res['oberflaeche_ende'] = ui
    pruef.append(('Ergebnis bei allen sichtbar', all('[RES]' in (t or '') for t in ui.values())))
    # eigener Weg nach Neuladen im Replay vorhanden?
    for n_ in ereig['neu']:
        i = NAMES.index(n_); u = P[i][1]; w = rp.get(u) or {}
        res.setdefault('weg_nach_neuladen', {})[n_] = len(json.dumps(w))
    for i in sorted({0, min(4, N - 1)}): P[i][2].screenshot(path=os.path.join(OUT, f'probe_{SZ}_ende_{P[i][0]}.png'))
    # Replay öffnen (Host)
    ev(0, "(()=>{const b=[...document.querySelectorAll('button')].find(x=>/Replay/.test(x.textContent));if(b)b.click()})()")
    warte(8)
    ev(0, "(()=>{try{if(RV){RV.play=1}}catch(e){}})()"); warte(6)
    P[0][2].screenshot(path=os.path.join(OUT, f'probe_{SZ}_replay.png'))
    res['replay_offen'] = ev(0, "typeof RV!=='undefined'&&!!RV")
    pruef.append(('Replay lässt sich öffnen', bool(res['replay_offen'])))
    fehler = {x[0]: [e for e in x[3] if 'net::' not in e][:12] for x in P if [e for e in x[3] if 'net::' not in e]}
    botlog = {x[0]: [l[1] for l in (ev(i, 'window.__BL') or [])][-25:] for i, x in enumerate(P)}
    res['fehler'] = fehler; res['pruefungen'] = pruef; res['bot'] = botlog
    json.dump(res, open(os.path.join(OUT, f'probe_{SZ}.json'), 'w'), ensure_ascii=False, indent=1)
    json.dump(master, open(os.path.join(OUT, f'probe_{SZ}_db.json'), 'w'), ensure_ascii=False)
    with open(os.path.join(OUT, f'probe_{SZ}_writes.jsonl'), 'w') as fw:
        for w in WL: fw.write(json.dumps(w, ensure_ascii=False) + '\n')
    res['ev'] = [v.get('x') for v in sorted((g.get('ev') or {}).values(), key=lambda v: v.get('t', 0))]
    if SA:
        res['spielart'] = {k: s.get(k) for k in ('sa', 'tm', 'cv', 'mu', 'ev', 'sb')}; bericht(f"Spielart: {res['spielart']}, Sieger {g.get('winner')}")
        um = {p.get('name'): p.get('tm') for p in (g.get('players') or {}).values() if p.get('zt')}
        if 'cv' in SA: bericht(f'Umgedreht (Team): {um}'); pruef.append(('Umgedrehte im Team des Fängers' if TM else 'Umgedreht', bool(um) and (not TM or all(um.values()))))
    if TM:
        inf = get(f'inf/{code}') or {}; tmk = get(f'tmarks/{code}') or {}; chs = get(f'chats/{code}') or {}
        res['informanten'] = {n: {k: x.get(k) for k in ('t', 'by', 'tm', 'b', 'u', 'tg') if k in x} | {'ort': x.get('lat') is not None} for n, x in (inf.items() if isinstance(inf, dict) else enumerate(inf)) if x}
        res['marker'] = {tn: len(v or {}) for tn, v in (tmk.items() if isinstance(tmk, dict) else enumerate(tmk)) if v}
        res['chat'] = {ch: len(v or {}) for ch, v in chs.items() if isinstance(v, dict)}
        res['teams'] = {p.get('name'): p.get('tm') for p in pl.values() if p.get('role') == 'hunter'}
        bericht(f"Teams: {res['teams']}")
        bericht(f"Informanten: {res['informanten']}")
        bericht(f"Marker je Team (Ende): {res['marker']} · Chat: {res['chat']}")
        pruef.append(('Informant geholt und eingesetzt', any(x.get('by') and x.get('u') for x in res['informanten'].values())))
    bericht('Meldungen an alle: ' + ' / '.join(str(x)[:80] for x in res['ev']))
    bericht(f"Fänge: {res['faenge']}")
    bericht(f"Aufgaben: {json.dumps(res['aufgaben'], ensure_ascii=False)[:600]}")
    bericht(f"Replay-Wege {len(rp)}/{N}, Statistik {bool(stats)}, nach Neuladen: {res.get('weg_nach_neuladen')}")
    for n, ok in pruef: bericht(('  OK   ' if ok else '  FEHLT ') + n)
    for n, es in fehler.items(): bericht(f'  JS-Fehler {n}: {es}')
    bericht(f'Dauer {time.time()-t0:.0f} s')
    br.close()
    sys.exit(0 if all(ok for _, ok in pruef) and not fehler else 1)
