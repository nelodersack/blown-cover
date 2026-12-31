"""Was brächten Live-Satellitenbild und Live-Radar? Rechnet auf echten Wegen (Analyse-Dateien, nie ins Repo).
Aufruf: python3 -I dev/modell/boni_radar.py <analyse.json …>
Für jede Spielminute ab Headstart-Ende setzt jeder freie Hider (bzw. jeder Hunter) gedacht einmal ein Radar ein."""
import json, sys, math, bisect
D = lambda a, b: math.hypot((a[0] - b[0]) * 111320, (a[1] - b[1]) * 75900)
class Weg:
    def __init__(s, w): s.w = sorted(w); s.t = [x[0] for x in s.w]
    def at(s, t):
        i = bisect.bisect(s.t, t)
        if not 0 < i < len(s.t): return None
        a, b = s.w[i - 1], s.w[i]
        if b[0] - a[0] > 45000: return None
        f = (t - a[0]) / max(1, b[0] - a[0]); return (a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f)
Z = {}; schon = set(); mv = {30: [], 60: []}
for f in sys.argv[1:]:
    j = json.load(open(f)); g = j['game']; s = g['settings']; H = g.get('headstartEnd')
    if not H or (j['code'], H) in schon: continue
    schon.add((j['code'], H))
    P = {p['id']: p for p in j['players']}; W = {u: Weg(w) for u, w in j['tracks'].items() if len(w) > 20}
    hu = [u for u in W if P[u]['role'] == 'hunter']; hi = [u for u in W if P[u]['role'] == 'hider']
    if len(hu) + len(hi) < 3: continue
    r0, ping = s['r0'], s['ping']; E = lambda u: P[u].get('stateTime') or 9e15; ende = max(w.t[-1] for w in W.values())
    print(f"{j['code']} r{j['round']}: {len(hu)} Hunter / {len(hi)} Hider mit Weg, Zone {r0} m, Ping {ping} s")
    t = H
    while t < min(ende, H + s['dur'] * 6e4):
        for u in hu:
            a = W[u].at(t)
            for d in mv:
                b = W[u].at(t + d * 1000)
                if a and b: mv[d].append(D(a, b))
        for name, ich, geg in (('Hunter-Radar (Hider)', hi, hu), ('Hider-Radar (Hunter)', hu, hi)):
            for u in ich:
                if name[4] == 'e' and E(u) < t and u in hi: continue
                if u in hi and E(u) < t: continue
                for lab, R, T in (('heute 0,2/Ping', .2 * r0, ping), ('0,15/Ping', .15 * r0, ping), ('0,15/½ Ping', .15 * r0, ping / 2)):
                    hit = None; k = 0; any_ = False
                    while k <= T:
                        x = W[u].at(t + k * 1000)
                        if x:
                            any_ = True
                            if any((y := W[v].at(t + k * 1000)) and D(x, y) <= R and (v not in hi or E(v) > t + k * 1000) for v in geg): hit = k; break
                        k += 5
                    if any_: q = Z.setdefault((name, lab), [0, 0, 0]); q[0] += 1; q[1] += hit is not None; q[2] += hit == 0
        t += 60000
print(); [print(f"{n:22} {l:16} Treffer {100*b/a:3.0f} % (sofort {100*c/a:.0f} %), n={a}") for (n, l), (a, b, c) in sorted(Z.items())]
for d, l in mv.items(): l.sort(); print(f'Hunter nach {d} s: im Mittel {sum(l)/len(l):.0f} m weiter, Median {l[len(l)//2]:.0f} m, 90 % unter {l[int(.9*len(l))]:.0f} m')
