#!/bin/sh
# Schnellprüfung: JS-Syntax von js/*.js (einzeln) und build/app.js, Bündel aktuell + alle Tests in dev/tests.
# Aufruf aus dem Repo: sh dev/check.sh            (alle Tests)
#                     sh dev/check.sh syntax     (nur Syntax)
#                     sh dev/check.sh replay     (nur Tests, deren Name "replay" enthält)
cd "$(dirname "$0")/.." || exit 1
python3 - <<'P' || exit 1
import sys,subprocess;sys.path.insert(0,'dev/umbau')
from quelle import dateien
from buendeln import bauen
# jede Quelldatei für sich und das Bündel build/app.js (alles zusammen) – und das Bündel muss zu den Quellen passen
for f in dateien('js')+['build/app.js']:
    r=subprocess.run(['node','--check',f],capture_output=True,text=True)
    if r.returncode:print(r.stderr);raise SystemExit(1)
if not bauen(True):print('build/ veraltet: python3 dev/umbau/buendeln.py ausführen');raise SystemExit(1)
print('Syntax OK, build/ aktuell')
P
[ "$1" = syntax ] && exit 0
fail=0
for t in dev/tests/*${1}*.py; do
  echo "== $(basename "$t" .py)"
  to=180; case "$t" in *probe_seite*) to=1200;; esac   # Probe: 20 Ansichten × Heute/Neu
  out=$(timeout $to python3 "$t" 2>&1); rc=$?; echo "$out" | tail -n 12
  # Fehler, wenn der Test abbricht (Assertion, Timeout) oder die Schlusszeile "errors: []" fehlt
  { [ $rc -eq 0 ] && echo "$out" | grep -q "^errors: \[\]"; } || { echo "!! FEHLER in $t (Exit $rc)"; fail=1; }
done
[ $fail -eq 0 ] && echo "ALLE TESTS OK" || echo "ES GIBT FEHLER"
exit $fail
