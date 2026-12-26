"""Rechenmodell Teams + „Hider werden zu Huntern“ (KONZEPT_Spielarten.md): Schneeball-Effekt und Bremsen im Vergleich.

Wie dev/modell/kopfgeld.py (gleiche Konstanten und Eichung aus sim.py), aber jeder gefangene Hider wird nach der
Verwandlungszeit (zT, Standard 60 s) Hunter im Team, das ihn gefangen hat. Pings gibt es je Team.
Vergleich: ohne = heutiges Kopfgeld ohne Verwandlung.
Bremsen:
  kein    – alle Teams pingen im festen Takt
  gesamt  – wie der heutige Zombie-Modus: Ping-Abstand für alle = p0·√((H/X)/(H0/X0)), höchstens zC·p0
  team    – dieselbe Formel je Team mit der eigenen Teamgröße (große Teams pingen seltener)
  pingaus – nach jedem Fang fällt der nächste Ping des fangenden Teams aus
  team+aus – „team“ und „pingaus“ zusammen
  zeigen  – nach jedem Fang sehen die Hider das fangende Team 60 s lang (fliehen früher, Merkweite ×2,5)
Gemessen: Sieger = Team mit den meisten Fängen; „Erster gewinnt“ = Team mit dem ersten Fang gewinnt;
„Aufholer“ = Team, das zur Halbzeit nicht vorne lag, gewinnt; Größenabstand größtes–kleinstes Team am Ende; freie Hider.
Aufruf: python3 dev/modell/teams_zombie.py [läufe] [n×t/X …]   z. B. 3x1/9 2x2/9 3x2/7
"""
import sys, os
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sim
from sim import radius, DT, V_H, V_H_JAGD, V_X, V_X_FLUCHT, SICHT, P_SEH, P_FANG, MERK, UMZ
from kopfgeld import werte

ZT, ZC = 60, 3.0


def runde(o, n, t, X, T, rng, eich, bremse):
    team = [k // t for k in range(n * t)]; r0 = o['r0']; p0 = o['ping']; dauer = T * 60 - o['head'] * 60
    a = rng.uniform(0, 2 * np.pi, X); d = r0 * 0.85 * np.sqrt(rng.uniform(0, 1, X))
    xs = np.c_[d * np.cos(a), d * np.sin(a)]; frei = np.ones(X, bool); xziel = xs.copy()
    hs = [np.zeros(2) for _ in team]; ziel = [np.zeros(2) for _ in team]; hz = [-1 for _ in team]; ab = [0.0 for _ in team]
    SI = SICHT * eich; tt = 0.0; nextp = [0.0] * n; skip = [False] * n; zeig = [-1.0] * n
    fang = [0] * n; erster = None; halb = None; size0 = [t] * n

    def abstand(k):
        H = len(team); Xr = max(1, frei.sum())
        if bremse == 'gesamt': r = (H / Xr) / (n * t / X)
        elif bremse in ('team', 'team+aus'): r = (team.count(k) / Xr) / (size0[k] / X)
        else: return p0
        return p0 * min(ZC, max(1.0, np.sqrt(r)))

    while tt < dauer:
        rr = radius(o, tt + o['head'] * 60)
        if halb is None and tt >= dauer / 2: halb = list(fang)
        for k in range(n):
            if tt >= nextp[k]:
                nextp[k] = tt + abstand(k)
                if skip[k]: skip[k] = False; continue
                idx = np.flatnonzero(frei)
                if idx.size:
                    g = set()
                    for h in [h for h in range(len(team)) if team[h] == k]:
                        dist = np.linalg.norm(xs[idx] - hs[h], axis=1); order = np.argsort(dist)
                        w = next((i for i in order if idx[i] not in g), order[0]); g.add(idx[w]); hz[h] = idx[w]; ziel[h] = xs[idx[w]].copy()
        if rng.uniform() < UMZ * DT / max(60, p0):
            for i in np.flatnonzero(frei):
                p = xs[i] + rng.uniform(-200, 200, 2)
                if np.linalg.norm(p) < 0.9 * rr: xziel[i] = p
        HS = np.array(hs); akt = np.array([tt >= a_ for a_ in ab])
        D = np.linalg.norm(HS[:, None, :] - xs[None, :, :], axis=2); D[:, ~frei] = 1e9; D[~akt, :] = 1e9
        seen = (D < SI) & (rng.uniform(0, 1, D.shape) < P_SEH)
        for h in rng.permutation(len(team)):
            js_ = np.flatnonzero(seen[h] & frei)
            if js_.size:
                j = js_[np.argmin(D[h, js_])]; ziel[h] = xs[j].copy(); hz[h] = j
                if rng.uniform() < P_FANG:
                    frei[j] = False; k = team[h]; fang[k] += 1
                    if erster is None: erster = k
                    if bremse != 'ohne': team.append(k); hs.append(xs[j].copy()); ziel.append(xs[j].copy()); hz.append(-1); ab.append(tt + ZT)
                    if bremse in ('pingaus', 'team+aus'): skip[k] = True
                    if bremse == 'zeigen': zeig[k] = tt + 60
        if not frei.any(): break
        for h in range(len(team)):
            if tt < ab[h]: continue
            dv = ziel[h] - hs[h]; dn = np.linalg.norm(dv)
            jagd = hz[h] >= 0 and frei[hz[h]] and np.linalg.norm(xs[hz[h]] - hs[h]) < SI * 2
            v = (V_H_JAGD if jagd else V_H) * DT
            if dn < 15: ziel[h] = hs[h] + rng.uniform(-100, 100, 2)
            else: hs[h] += dv / dn * min(v, dn)
        HS = np.array(hs)
        for i in np.flatnonzero(frei):
            dh = np.linalg.norm(HS - xs[i], axis=1)
            for h in range(len(team)):
                if zeig[team[h]] > tt: dh[h] /= 2.5      # sichtbares Team wird früher bemerkt
            m = np.argmin(dh)
            if dh[m] < MERK and rng.uniform() < 0.5:
                dv = xs[i] - hs[m]; dv /= (np.linalg.norm(dv) + 1e-9); xs[i] += dv * V_X_FLUCHT * DT; xziel[i] = xs[i].copy()
            else:
                dv = xziel[i] - xs[i]; dn = np.linalg.norm(dv)
                if dn > 1: xs[i] += dv / dn * min(V_X * DT, dn)
            nn = np.linalg.norm(xs[i])
            if nn > rr: xs[i] *= (rr * 0.95) / nn; xziel[i] = xs[i].copy()
        tt += DT
    if halb is None: halb = list(fang)
    best = max(fang); sieger = [k for k in range(n) if fang[k] == best] if best else []
    vorn = max(halb); halbvorn = [k for k in range(n) if halb[k] == vorn] if vorn else []
    gr = [team.count(k) for k in range(n)]
    return dict(erster=(erster in sieger and len(sieger) == 1) if erster is not None else None,
                aufholer=(len(sieger) == 1 and sieger[0] not in halbvorn) if halbvorn else None,
                abstand=max(gr) - min(gr), frei=frei.mean(), allein=len(sieger) == 1 and best > 0)


def auswertung(o, n, t, X, T, runs, eich, bremse, seed=1):
    rng = np.random.default_rng(seed); R = [runde(o, n, t, X, T, rng, eich, bremse) for _ in range(runs)]
    m = lambda k: np.mean([r[k] for r in R if r[k] is not None]) if any(r[k] is not None for r in R) else float('nan')
    return m('erster'), m('aufholer'), m('abstand'), m('frei')


if __name__ == '__main__':
    runs = int(sys.argv[1]) if len(sys.argv) > 1 else 150
    bes = []
    for a in sys.argv[2:] or ['3x1/9', '2x2/9', '3x2/7']:
        nt, X = a.split('/'); n, t = nt.split('x'); bes.append((int(n), int(t), int(X)))
    e = sim.eichen(); print('Eichung: Sichtweite %.0f m' % (SICHT * e))
    T = 30; ws = werte([('bounty', n, t, X, T) for n, t, X in bes])
    print('Besetzung  Bremse   Erster gewinnt  Aufholer  Größenabstand  freie Hider')
    for (n, t, X), o in zip(bes, ws):
        for b in ('ohne', 'kein', 'gesamt', 'team', 'pingaus', 'team+aus', 'zeigen'):
            er, au, gab, fr = auswertung(o, n, t, X, T, runs, e, b)
            print('%d×%d/%-2d     %-7s  %5.0f %%         %4.0f %%    %5.1f          %4.0f %%' % (n, t, X, b, er * 100, au * 100, gab, fr * 100))
        print()
