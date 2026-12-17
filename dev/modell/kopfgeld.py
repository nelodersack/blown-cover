"""Rechenmodell Kopfgeld: wie viele Hider bleiben frei, wenn n Teams unabhängig jagen? (nur zum Vergleichen)

Wie dev/modell/sim.py (gleiche Konstanten, gleiche Eichung auf 2/4 · 30 Min ≈ 50 % im Untertauchen), aber:
- Hunter sind in Teams; Ziele werden nur INNERHALB eines Teams verteilt (Teams sprechen sich nicht ab,
  mehrere Teams laufen oft zum selben Hider).
- Gemessen wird der Anteil freier Hider bei Spielende (im Kopfgeld gewinnt jeder freie Hider einzeln),
  dazu zum Vergleich „mindestens einer frei“ (das Ziel im Untertauchen).

Aufruf: python3 dev/modell/kopfgeld.py [läufe] [n×t/X …]   z. B. 3x1/9 3x2/7 2x3/7
"""
import sys, os, json
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sim
from sim import radius, DT, V_H, V_H_JAGD, V_X, V_X_FLUCHT, SICHT, P_SEH, P_FANG, MERK, UMZ


def werte(cfgs, k=2):
    """cfgs = [(mode, n, t, X, T)] → balCalc aus der App (Kopfgeld mit s.tN = n)."""
    js = json.dumps(cfgs)
    with sim.app() as (pg, ev, errs):
        pg.wait_for_timeout(300)
        return ev("""(()=>%s.map(([mode,n,t,X,T])=>{const s=Object.assign({},DEF,PRE[T]||PRE[30],{dur:T,mode,tN:n});return balCalc(s,n*t,X,%d,1).o}))()""" % (js, k))


def runde(o, team, X, T, rng, eich):
    H = len(team); r0 = o['r0']; ping = o['ping']; dauer = T * 60 - o['head'] * 60
    a = rng.uniform(0, 2 * np.pi, X); d = r0 * 0.85 * np.sqrt(rng.uniform(0, 1, X))
    xs = np.c_[d * np.cos(a), d * np.sin(a)]; frei = np.ones(X, bool)
    hs = np.zeros((H, 2)); ziel = np.zeros((H, 2)); hz = -np.ones(H, int)
    xziel = xs.copy(); SI = SICHT * eich; t = 0.0; nextp = 0.0
    while t < dauer:
        r = radius(o, t + o['head'] * 60)
        if t >= nextp:
            nextp += ping; idx = np.flatnonzero(frei)
            if idx.size:
                gen = {}
                for h in range(H):
                    g = gen.setdefault(team[h], set())
                    dist = np.linalg.norm(xs[idx] - hs[h], axis=1); order = np.argsort(dist)
                    w = next((i for i in order if idx[i] not in g), order[0]); g.add(idx[w]); hz[h] = idx[w]; ziel[h] = xs[idx[w]]
                um = frei & (rng.uniform(0, 1, X) < UMZ)
                for i in np.flatnonzero(um):
                    for _ in range(5):
                        p = xs[i] + rng.uniform(-200, 200, 2)
                        if np.linalg.norm(p) < 0.9 * r: xziel[i] = p; break
        D = np.linalg.norm(hs[:, None, :] - xs[None, :, :], axis=2); D[:, ~frei] = 1e9
        seen = (D < SI) & (rng.uniform(0, 1, D.shape) < P_SEH)
        for h in range(H):
            js_ = np.flatnonzero(seen[h])
            if js_.size:
                j = js_[np.argmin(D[h, js_])]; ziel[h] = xs[j]; hz[h] = j
                if rng.uniform() < P_FANG: frei[j] = False
        if not frei.any(): return 0.0
        for h in range(H):
            dv = ziel[h] - hs[h]; dn = np.linalg.norm(dv)
            jagd = hz[h] >= 0 and frei[hz[h]] and np.linalg.norm(xs[hz[h]] - hs[h]) < SI * 2
            v = (V_H_JAGD if jagd else V_H) * DT
            if dn < 15: ziel[h] = hs[h] + rng.uniform(-100, 100, 2)
            else: hs[h] += dv / dn * min(v, dn)
        for i in np.flatnonzero(frei):
            dh = np.linalg.norm(hs - xs[i], axis=1); m = np.argmin(dh)
            if dh[m] < MERK and rng.uniform() < 0.5:
                dv = xs[i] - hs[m]; dv /= (np.linalg.norm(dv) + 1e-9); xs[i] += dv * V_X_FLUCHT * DT; xziel[i] = xs[i].copy()
            else:
                dv = xziel[i] - xs[i]; dn = np.linalg.norm(dv)
                if dn > 1: xs[i] += dv / dn * min(V_X * DT, dn)
            nn = np.linalg.norm(xs[i])
            if nn > r: xs[i] *= (r * 0.95) / nn; xziel[i] = xs[i].copy()
        t += DT
    return frei.mean()


def auswertung(o, n, t, X, T, runs, eich, seed=1):
    rng = np.random.default_rng(seed); team = [k // t for k in range(n * t)]
    f = np.array([runde(o, team, X, T, rng, eich) for _ in range(runs)])
    return f.mean(), (f > 0).mean()


if __name__ == '__main__':
    runs = int(sys.argv[1]) if len(sys.argv) > 1 else 200
    bes = []
    for a in sys.argv[2:] or ['3x1/9', '3x2/7', '2x2/9', '2x3/7', '4x1/9']:
        nt, X = a.split('/'); n, t = nt.split('x'); bes.append((int(n), int(t), int(X)))
    e = sim.eichen(); print('Eichung: Sichtweite %.0f m' % (SICHT * e))
    cfg = [('bounty', n, t, X, T) for n, t, X in bes for T in (30, 60)]
    ws = werte(cfg)
    print('Teams×Hunter/Hider  Dauer  Zone        Ping   freie Hider  ≥1 frei')
    for (m, n, t, X, T), o in zip(cfg, ws):
        fr, one = auswertung(o, n, t, X, T, runs, e)
        print('%d×%d/%-2d             %3d    %4d→%-4d %4ds   %5.0f %%     %4.0f %%' % (n, t, X, T, o['r0'], o['rMin'], o['ping'], fr * 100, one * 100))
