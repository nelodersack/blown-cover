"""Auswertung der Runden-Statistik (blowncover.app/?statistik → blowncover_statistik_JJJJMMTT.json).

Vergleicht echte Runden mit dem Rechenmodell (sim.py / kopfgeld.py) – mit den Einstellungen, die wirklich gespielt wurden –
und eicht die eine freie Modellgröße (Sichtweite/Deckung, EICH) so, dass das Modell im Mittel zu den echten Runden passt.
Danach lassen sich Balancing-Änderungen mit dem geeichten Modell prüfen (sim.py/kopfgeld.py mit --eich).

Gezählt werden nur „gültige“ Runden: kein Testmodus, nicht vom Host abgebrochen, mindestens 60 % der geplanten Dauer gespielt
(oder vorher regulär beendet, weil alle gefangen waren). Zombie und Mission werden nur gezählt, nicht modelliert.

Aufruf: python3 dev/modell/runden.py <statistik.json> [läufe]
"""
import sys, os, json, math
from collections import defaultdict
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sim, kopfgeld

MN = {'survive': 'Untertauchen', 'mission': 'Mission', 'zombie': 'Zombie', 'bounty': 'Kopfgeld'}


def runden(pfad):
    d = json.load(open(pfad, encoding='utf-8'))
    out = []
    for code, rs in (d.get('stats') or d).items():
        for k, x in (rs or {}).items():
            r = (x or {}).get('r')
            if not r: continue
            r = dict(r); r['_p'] = list(((x or {}).get('p') or {}).values()); r['_id'] = code + '/' + k
            out.append(r)
    return out


def gueltig(r):
    if r.get('test') or r.get('ab'): return False
    fertig = r.get('w') == 'hunter' and r.get('fr', 1) == 0
    return fertig or r.get('pl', 0) >= 0.6 * r.get('dur', 0)


def stoerung(r):
    """Technisch gestörte Runde? (viel ohne GPS, viele verworfene Sprünge, Schreibfehler) → in der Tabelle markiert;
    bei Verdacht die nächste Runde mit Analyse-Protokoll spielen."""
    s = r.get('pl', 0) * 60; a = []
    for p in r.get('_p', []):
        if s and p.get('g', 0) > 0.25 * s: a.append('GPS')
        if p.get('j', 0) > 10: a.append('Sprünge')
        if p.get('wf', 0) > 5: a.append('Schreibfehler')
    return ','.join(sorted(set(a)))


def o_aus(r):
    s = r.get('s') or {}
    return {'r0': s.get('r0', 500), 'rMin': s.get('rMin', 200), 'shrink': s.get('shrink', 5), 'step': s.get('step', 50),
            'head': s.get('head', 3), 'ping': s.get('ping', 180)}


def modell(r, eich, n, seed):
    """Vorhersage für eine Runde: Untertauchen = P(mind. ein Hider frei), Kopfgeld = Anteil freier Hider."""
    o, T = o_aus(r), r.get('dur', 30)
    if r['mode'] == 'survive':
        return sim.quote(o, r['H'], r['X'], T, n, seed=seed, eich=eich)
    if r['mode'] == 'bounty':
        ts = r.get('ts') or [max(1, r['H'] // 2)] * 2
        team = [i for i, t in enumerate(ts) for _ in range(t)] or [0]
        rng = np.random.default_rng(seed)
        return float(np.mean([kopfgeld.runde(o, team, r['X'], T, rng, eich) for _ in range(n)]))
    return None


def echt(r):
    if r['mode'] == 'survive': return 1.0 if r.get('fr', 0) > 0 or r.get('w') == 'hider' else 0.0
    if r['mode'] == 'bounty': return r.get('fr', 0) / max(1, r['X'])
    return None


if __name__ == '__main__':
    pfad = sys.argv[1]; n = int(sys.argv[2]) if len(sys.argv) > 2 else 80
    alle = runden(pfad); ok = [r for r in alle if gueltig(r)]
    print('%d Runden gespeichert, %d gültig' % (len(alle), len(ok)))
    nach = defaultdict(list)
    for r in ok: nach[r['mode']].append(r)
    for m, rs in nach.items():
        print('  %-13s %3d Runden · Besetzungen: %s' % (MN.get(m, m), len(rs), ', '.join(sorted({'%d/%d' % (r['H'], r['X']) for r in rs}))))
    mod = [r for r in ok if r['mode'] in ('survive', 'bounty')]
    if len(mod) < 3:
        print('\nZu wenige Runden für eine Eichung (mindestens 3 Untertauchen/Kopfgeld).'); sys.exit(0)
    e0 = sim.eichen(150); print('\nBisherige Eichung (2/4 · 30 Min ≈ 50 %%): Sichtweite %.0f m' % (sim.SICHT * e0))
    ist = np.array([echt(r) for r in mod])

    def abw(e):
        vor = np.array([modell(r, e, n, i + 1) for i, r in enumerate(mod)])
        return float(np.mean(vor - ist)), vor
    # Eichung: Modellmittel = echtes Mittel (größere Sichtweite → mehr Fänge → weniger Hider-Erfolg)
    lo, hi = e0 / 4, e0 * 4
    for _ in range(8):
        m_ = math.sqrt(lo * hi); a, _v = abw(m_)
        lo, hi = (m_, hi) if a > 0 else (lo, m_)
    e1 = math.sqrt(lo * hi); a0, v0 = abw(e0); a1, v1 = abw(e1)
    print('Echt: %.0f %% Hider-Erfolg im Mittel · Modell bisher %.0f %% · neu geeicht %.0f %%' % (ist.mean() * 100, v0.mean() * 100, v1.mean() * 100))
    print('Neue Sichtweite: %.0f m (Faktor %.2f gegenüber bisher)' % (sim.SICHT * e1, e1 / e0))
    print('\nRunde                     Modus         Besetzung  Dauer  echt   Modell bisher  neu   Technik')
    for r, b, c, i in zip(mod, v0, v1, ist):
        print('%-25s %-13s %2d/%-2d      %3d    %3.0f %%  %5.0f %%       %3.0f %%   %s' % (r['_id'][:25], MN[r['mode']], r['H'], r['X'], r.get('dur', 0), i * 100, b * 100, c * 100, stoerung(r) or '–'))
    print('\nLesart: Liegt „echt“ deutlich unter dem Ziel (Untertauchen 50 %, Kopfgeld 30 %), sind die Hider zu schwach → Zone größer / Ping länger;')
    print('erst ab etwa 10–20 gültigen Runden je Modus ernst nehmen. Mit dem neuen Faktor rechnen sim.py/kopfgeld.py dann die Balancing-Werte nach.')
