# Doppelte Schlüssel in database.rules.json finden: Firebase lehnt sie beim Speichern ab, JSON.parse (und damit targaryen) übergeht sie still.
import json, sys
bad = []
def paare(p):
    s = set()
    for k, _ in p:
        if k in s: bad.append(k + ' (neben ' + ', '.join(x for x, _ in p if x != k)[:80] + ')')
        s.add(k)
    return dict(p)
json.load(open(sys.argv[1], encoding='utf-8'), object_pairs_hook=paare)
if bad: print('DOPPELTE SCHLÜSSEL:', bad); sys.exit(1)
