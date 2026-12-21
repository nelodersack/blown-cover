#!/bin/sh
# Schnellprüfung: JS-Syntax von js/*.js (einzeln und zusammen), Versions-Hashes in index.html + alle Tests in dev/tests.
# Aufruf aus dem Repo: sh dev/check.sh            (alle Tests)
#                     sh dev/check.sh syntax     (nur Syntax)
#                     sh dev/check.sh replay     (nur Tests, deren Name "replay" enthält)
cd "$(dirname "$0")/.." || exit 1
python3 - <<'P' || exit 1
import sys,subprocess,tempfile;sys.path.insert(0,'dev/umbau')
from quelle import dateien,js
from versionen import einbinden
# jede Datei für sich und alles zusammen (gleiche globale Namen in einer Datei würden sonst nicht auffallen)
for f in dateien('js'):
    r=subprocess.run(['node','--check',f],capture_output=True,text=True)
    if r.returncode:print(r.stderr);raise SystemExit(1)
t=tempfile.NamedTemporaryFile('w',suffix='.js',delete=False);t.write(js());t.close()
r=subprocess.run(['node','--check',t.name],capture_output=True,text=True)
if r.returncode:print(r.stderr);raise SystemExit(1)
if not einbinden(True):print('Versionen veraltet: python3 dev/umbau/versionen.py ausführen');raise SystemExit(1)
print('Syntax OK, Versionen aktuell')
P
[ "$1" = syntax ] && exit 0
fail=0
for t in dev/tests/*${1}*.py; do
  echo "== $(basename "$t" .py)"
  out=$(timeout 180 python3 "$t" 2>&1); rc=$?; echo "$out" | tail -n 12
  # Fehler, wenn der Test abbricht (Assertion, Timeout) oder die Schlusszeile "errors: []" fehlt
  { [ $rc -eq 0 ] && echo "$out" | grep -q "^errors: \[\]"; } || { echo "!! FEHLER in $t (Exit $rc)"; fail=1; }
done
[ $fail -eq 0 ] && echo "ALLE TESTS OK" || echo "ES GIBT FEHLER"
exit $fail
