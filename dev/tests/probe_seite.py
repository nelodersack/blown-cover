# Test: Testseite probe/ (dev/probe/): aktuell gebaut, lädt ohne Fehler, jeder Moment löst die erwartete Meldung bzw. den Zustand aus.
import sys,os,subprocess,filecmp,shutil,tempfile;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from harness import app,ROOT
# 1) probe/ passt zur aktuellen index.html und dev/probe/
alt=tempfile.mkdtemp();shutil.copytree(os.path.join(ROOT,'probe'),alt,dirs_exist_ok=True)
subprocess.run([sys.executable,os.path.join(ROOT,'dev','probe','bauen.py')],check=True,capture_output=True)
diff=[f for f in os.listdir(alt) if not filecmp.cmp(os.path.join(alt,f),os.path.join(ROOT,'probe',f),shallow=False)]
errors=['probe/ war nicht aktuell (python3 dev/probe/bauen.py): '+', '.join(diff)] if diff else []
# 2) Laufender Test (Start-Intro „Scheinwerfer“, 24.12.): beide Ansichten in „Heute“ und „Neu“
for f in ('0','1'):
    for i in range(2):
        with app(390,844,page='probe/index.html',init="sessionStorage.pa='%d';sessionStorage.si='%s'"%(i,f)) as (pg,ev,errs):
            pg.wait_for_timeout(2500);name=ev("__PROBE.ANS[%d][0]"%i);lauf=ev("!!$('si')")
            if f=='1' and not lauf:errors.append(name+': Intro läuft nicht')
            if f=='0' and lauf:errors.append(name+': Intro läuft in „Heute“')
            pg.wait_for_timeout(10500 if f=='1' else 300)
            if ev("!!$('si')"):errors.append(name+': Intro endet nicht')
            w=ev("!!$('wel')")
            if (i==0)!=w:errors.append(name+': Willkommen %s'%('fehlt' if i==0 else 'erscheint'))
            if i==0 and w and ev("getComputedStyle(document.querySelector('#wel p')).opacity")!='1':errors.append(name+': Willkommenstext unsichtbar')
            if i==1 and f=='1' and ev("getComputedStyle($('dock')).transform")!='none':errors.append(name+': Dock nicht an seinem Platz')
            print('Neu' if f=='1' else 'Heute',name,'ok')
            errors+=[name+': '+e for e in errs if 'Blocked call to navigator.vibrate' not in e]
# Überspringen per Antippen
with app(390,844,page='probe/index.html',init="sessionStorage.pa='1';sessionStorage.si='1'") as (pg,ev,errs):
    pg.wait_for_timeout(2500);pg.mouse.click(200,400);pg.wait_for_timeout(700)
    if ev("!!$('si')"):errors.append('Antippen überspringt das Intro nicht')
print('errors:',errors);sys.exit(1 if errors else 0)
