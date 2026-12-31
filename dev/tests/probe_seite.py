# Test: Testseite probe/ (dev/probe/): aktuell gebaut, lädt ohne Fehler, jeder Moment löst die erwartete Meldung bzw. den Zustand aus.
import sys,os,subprocess,filecmp,shutil,tempfile;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from harness import app,ROOT
# 1) probe/ passt zur aktuellen index.html und dev/probe/
alt=tempfile.mkdtemp();shutil.copytree(os.path.join(ROOT,'probe'),alt,dirs_exist_ok=True)
subprocess.run([sys.executable,os.path.join(ROOT,'dev','probe','bauen.py')],check=True,capture_output=True)
diff=[f for f in os.listdir(alt) if not filecmp.cmp(os.path.join(alt,f),os.path.join(ROOT,'probe',f),shallow=False)]
errors=['probe/ war nicht aktuell (python3 dev/probe/bauen.py): '+', '.join(diff)] if diff else []
# 2) Laufender Test (Aufgaben in der Nähe, 29.12.) + geparkte Spielarten: jede Ansicht lädt in „Heute“ und „Neu“ ohne Fehler; die Abläufe prüft dev/tests/spielarten.py
n=None
for neu in ['1','0']:
    with app(390,844,page='probe/index.html',init=f"sessionStorage.pa='10';sessionStorage.sa='{neu}';sessionStorage.ao='{neu}';sessionStorage.ms='{neu}'") as (pg,ev,errs):
        pg.wait_for_timeout(3000);n=ev("window.__PROBE.ANS.length")
        if ev("!!sa(G)||!!(document.querySelector('#lob'))")is not True and neu=='1':errors.append('Ansicht 11 (Neu): Spielart-Blatt nicht offen')
        errors+=[f'Ansicht 11 ({neu}): '+e for e in errs if 'Blocked call to navigator.vibrate' not in e]
    for i in [x for x in range(n) if x!=10]:
        with app(390,844,page='probe/index.html',init=f"sessionStorage.pa='{i}';sessionStorage.sa='{neu}';sessionStorage.ao='{neu}';sessionStorage.ms='{neu}'") as (pg,ev,errs):
            pg.wait_for_timeout(3200)
            if neu=='1' and 10<i<18 and not ev("sa(G)"):errors.append(f'Ansicht {i+1} (Neu): Spiel ohne Schalter')
            errors+=[f'Ansicht {i+1} ({neu}): '+e for e in errs if 'Blocked call to navigator.vibrate' not in e]
print('errors:',errors);sys.exit(1 if errors else 0)
