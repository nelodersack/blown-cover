"""Prüft nach einer Generalprobe, ob Dead Drops und Meetings richtig verteilt wurden (Regeln vom 31.12., §AUFGABEN-NAEHE).
Liest das Schreibprotokoll dev/out/probe_<szenario>_writes.jsonl. Aufruf: python3 dev/pruefung/aufgaben_pruefen.py <szenario>
Je Zuteilung: wer, wie weit auseinander, wie weit zum Ort, wie lange der Ort in der Zone bleibt; meldet Verstöße."""
import json, sys, os, math, copy
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'out'); SZ = sys.argv[1]
D = lambda a, b: math.hypot((a['lat'] - b['lat']) * 111320, (a['lng'] - b['lng']) * 111320 * math.cos(math.radians(a['lat'])))
db, bad, n = {}, [], 0
def setp(p, v):
    ks = [k for k in p.split('/') if k]; o = db
    for k in ks[:-1]:
        if not isinstance(o.get(k), dict): o[k] = {}
        o = o[k]
    if v is None: o.pop(ks[-1], None)
    else: o[ks[-1]] = copy.deepcopy(v)
def spiel(): return next(iter((db.get('games') or {}).values()), {})
def rad(g, t):
    s = g['s']; r0, i = s['r0'], (t - g['startAt'] - s['head'] * 6e4) // (s['shrink'] * 6e4)
    return max(s['rMin'], r0 - s['step'] * max(0, i))
first = {}
for l in open(os.path.join(OUT, f'probe_{SZ}_writes.jsonl'), encoding='utf-8'):
    u, op, p, v, t = json.loads(l)[:5]
    g0 = copy.deepcopy(spiel().get('tasks') or {}) if '/tasks' in p else None
    if op == 'update': [setp(p + '/' + k, x) for k, x in (v or {}).items()]
    else: setp(p, None if op == 'remove' else v)
    if g0 is None: continue
    g = spiel(); pl = g.get('players') or {}
    if g.get('status') != 'running' or not g.get('startAt'): continue
    for i, k in (g.get('tasks') or {}).items():
        if i[0] not in 'dm' or not i[1:].isdigit(): continue
        o = g0.get(i) or {}; w = (k.get('a'), k.get('b'), k.get('sol'), k.get('ex'))
        if w == (o.get('a'), o.get('b'), o.get('sol'), o.get('ex')): continue
        n += 1; m = (t - g['startAt']) / 6e4 - g['s']['head']; nm = lambda x: (pl.get(x) or {}).get('name', x)
        hid = [x for x, q in pl.items() if q.get('role') == 'hider' and q.get('state') == 'alive' and q.get('lat')]
        nh = sum(1 for q in pl.values() if q.get('role') == 'hider' or q.get('zt')); neu = not (o.get('a') or o.get('b'))
        art = 'neu' if neu else 'Ersatz'; x = f"  Min {m:4.1f} {i} {art}: "
        if k.get('ex'): print(x + 'verfallen'); continue
        ab = [y for y in (k.get('a'), k.get('b')) if y]
        if k.get('sol'):
            print(x + f"allein {nm(k['sol'])}" + (', Ort verraten' if k.get('cmp') else '') + f" (Hider frei: {len(hid)})")
            if k.get('cmp') and all(y in hid for y in ab): bad.append(i + ': Ort verraten, obwohl beide frei')
            continue
        if len(ab) < 2: print(x + 'halb zugeteilt ' + str(w)); continue
        if ab[0] == ab[1]: bad.append(f'{i}: {nm(ab[0])} ist sein eigener Partner')
        A, B = pl[ab[0]], pl[ab[1]]; d = D(A, B); e = g['startAt'] + (g['s']['head'] + g['s']['dur']) * 6e4
        x += f"{nm(ab[0])} + {nm(ab[1])}, {d:.0f} m auseinander"
        for y in ab:
            if y not in hid: bad.append(f'{i}: {nm(y)} ist nicht frei')
            for j, q in (g.get('tasks') or {}).items():
                if j != i and j[0] in 'dm' and j[1:].isdigit() and not q.get('fin') and not q.get('ex') and not q.get('pick') and ((q.get('a') == y and not q.get('dep')) or q.get('b') == y) and not q.get('sol'): bad.append(f'{i}: {nm(y)} hat schon {j}')
        if i[0] == 'd' and k.get('loc') and not o.get('dep'):
            c, L = g['c'], k['loc']; w1, w2 = D(A, L), D(B, L); tt = t
            while tt < e and D(c, L) <= rad(g, tt): tt += 15e3
            x += f" · Ort {w1:.0f}/{w2:.0f} m · " + ('bis Spielende in der Zone' if tt >= e else f'noch {(tt - t) / 6e4:.0f} Min in der Zone')
            if max(w1, w2) > 430 and d < 700: bad.append(f'{i}: Ort {max(w1, w2):.0f} m weg, Hider nur {d:.0f} m auseinander')
            if min(w1, w2) < 85: bad.append(f'{i}: Ort nur {min(w1, w2):.0f} m weg')
            if D(c, L) > rad(g, t): bad.append(f'{i}: Ort außerhalb der Zone')
        if i[0] == 'm' and nh > 2 and d < 140: bad.append(f'{i}: Meeting-Partner nur {d:.0f} m auseinander')
        print(x + f" (von {nm(u)})")
g = spiel(); print('  Ende:', {i: ('erledigt' if k.get('fin') or k.get('pick') else 'verfallen' if k.get('ex') else 'offen' if k.get('a') else 'nie zugeteilt') for i, k in sorted((g.get('tasks') or {}).items()) if i[0] in 'dm' and i[1:].isdigit()})
print('  Verstöße:', bad or 'keine'); sys.exit(1 if bad or not n else 0)
