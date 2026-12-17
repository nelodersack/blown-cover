"""Analyse-Dateien (blowncover_analyse_*.json) → Runden-Statistik im Format von stats/<code>/<startAt> (§STATISTIK, v1).

Für Runden, die vor der Statistik (17.12.) gespielt wurden. Der Spielzustand bei Spielende wird aus den 'g'-Einträgen
der Timeline nachgebaut (Pfad, alt, neu); Meter/Sekunden je Spieler kommen aus players[].stats.
Ausgabe: {code: {startAt: {r, p:{a0:…}}}} – passt direkt in /stats (Firebase-Konsole: Import bei /stats/<code>).

Aufruf: python3 dev/demo/analyse_zu_statistik.py ausgabe.json datei1.json [datei2.json …] [--test CODE,CODE]
"""
import sys, json, datetime

SK = ['r0','rMin','shrink','step','head','ping','imm','ot','pen','ddN','mtN','shOn','hk','fs','fsR','fsT','hbOn','hbN','hbC','hbL','hbT','bon','tsol','dq','hp','inf','infN','zT','zR','zP','zC','tN','tS','rnd','rH','bmR','bmT','sbT','taskR','evT']


def zustand(f):
    """Spielzustand zum Zeitpunkt status → over aus der Timeline (letzte Runde in der Datei)."""
    st = {}; end = None; start = None
    for e in f.get('timeline') or []:
        t, _, _, art, x = (e + [None] * 5)[:5]
        if art != 'g' or not isinstance(x, list) or len(x) < 3: continue
        pfad, neu = x[0], x[2]
        if pfad == 'status' and neu == 'running': end = None
        if pfad == 'startAt' and neu: start = neu
        st[pfad] = neu
        if pfad == 'status' and neu == 'over': end = t; snap = dict(st)
        elif end and t is not None and t <= end + 3000 and pfad in ('winner',) : snap[pfad] = neu   # Gewinner kommt im selben Schreibvorgang
    return (snap if end else st), start or f['game'].get('startAt'), end


def runde(f, test):
    g = f['game']; s = g.get('settings') or {}; st, startAt, end = zustand(f)
    if not startAt or not end: return None
    head = (s.get('head') or 0) * 60000; R0 = startAt + head
    ids = [p['id'] for p in f['players']]
    rolle = {i: st.get('players/%s/role' % i) or next(p['role'] for p in f['players'] if p['id'] == i) for i in ids}
    zust = {i: st.get('players/%s/state' % i) or next(p['state'] for p in f['players'] if p['id'] == i) for i in ids}
    zt = {i: st.get('players/%s/zt' % i) for i in ids}
    sT = {i: st.get('players/%s/sT' % i) or next((p.get('stateTime') for p in f['players'] if p['id'] == i), None) for i in ids}
    pl_ = [i for i in ids if rolle[i] in ('hunter', 'hider')]
    hu = [i for i in pl_ if rolle[i] == 'hunter' and not zt[i]]; hi = [i for i in pl_ if rolle[i] == 'hider' or zt[i]]
    mi = lambda v: round(v / 6000) / 10
    c = sorted(mi((zt[i] or sT[i]) - R0) for i in hi if zt[i] or (zust[i] == 'caught' and sT[i]))
    d = datetime.datetime.fromtimestamp(startAt / 1000)
    w = st.get('winner') or g.get('winner') or 'host'
    r = {'v': 1, 'd': d.strftime('%Y-%m-%d'), 'hr': d.hour, 'mode': s.get('mode', 'survive'), 'dur': s.get('dur', 0), 'pl': mi(end - R0),
         'H': len(hu), 'X': len(hi), 's': {k: s[k] for k in SK if s.get(k) is not None}, 'bal': -1, 'w': w,
         'fr': sum(1 for i in hi if zust[i] in ('alive', 'safe') and not zt[i]), 'c': c, 'ab': 1 if w == 'host' else 0, 'test': 1 if test else 0,
         'src': 'analyse'}
    p = {}
    for n, i in enumerate(pl_):
        q = next(x for x in f['players'] if x['id'] == i); sx = q.get('stats') or {}; ua = ((q.get('device') or {}).get('ua') or '')
        e = {'r': 'x' if i in hi else 'h', 'm': int(sx.get('distM') or 0), 'o': int(sx.get('secOutsideZone') or 0), 'g': int(sx.get('secNoFix10s') or 0),
             'j': int(sx.get('gpsJumpsFiltered') or 0), 'wf': int(sx.get('writeFails') or 0), 'a': 1 if ('wv' in ua or 'BlownCover' in ua) else 0,
             'i': 1 if ('iPhone' in ua or 'iPad' in ua) else 0}
        if zt[i]: e['z'] = 1
        ct = zt[i] or (sT[i] if zust[i] == 'caught' else None)
        if ct: e['c'] = mi(ct - R0)
        p['a%d' % n] = e
    return str(startAt), {'r': r, 'p': p}


if __name__ == '__main__':
    a = sys.argv[1:]; test = set()
    if '--test' in a: i = a.index('--test'); test = set(a[i + 1].split(',')); del a[i:i + 2]
    aus, dateien = a[0], a[1:]; out = {}
    for fn in dateien:
        f = json.load(open(fn, encoding='utf-8')); x = runde(f, f['code'] in test)
        if not x: print('übersprungen (kein Spielende):', fn); continue
        k, v = x; out.setdefault(f['code'], {})[k] = v
        r = v['r']; print('%s %s  %s %2d/%-2d %s Min · gespielt %.1f · Gewinner %s · frei %d · Fänge %s%s' % (f['code'], r['d'], r['mode'], r['H'], r['X'], r['dur'], r['pl'], r['w'], r['fr'], r['c'], ' · TEST' if r['test'] else ''))
    json.dump(out, open(aus, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
