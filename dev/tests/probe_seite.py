# Test: Testseite probe/ (dev/probe/): aktuell gebaut, lädt ohne Fehler, jeder Moment löst die erwartete Meldung bzw. den Zustand aus.
import sys,os,subprocess,filecmp,shutil,tempfile;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from harness import app,ROOT
# 1) probe/ passt zur aktuellen index.html und dev/probe/
alt=tempfile.mkdtemp();shutil.copytree(os.path.join(ROOT,'probe'),alt,dirs_exist_ok=True)
subprocess.run([sys.executable,os.path.join(ROOT,'dev','probe','bauen.py')],check=True,capture_output=True)
diff=[f for f in os.listdir(alt) if not filecmp.cmp(os.path.join(alt,f),os.path.join(ROOT,'probe',f),shallow=False)]
errors=['probe/ war nicht aktuell (python3 dev/probe/bauen.py): '+', '.join(diff)] if diff else []
# 2) Laufender Test (Satellitenbild bekommen und einsetzen, 25.12.): echter Ablauf über die Knöpfe
K=lambda s:'[onclick="%s"]'%s
with app(390,844,page='probe/index.html',init="sessionStorage.pa='0';sessionStorage.mb='1'") as (pg,ev,errs):
    pg.wait_for_timeout(3500)
    try:
        pg.click('#dock '+K("gdShow('t:m1')"));pg.wait_for_timeout(600)
        pg.click("#gd [onclick*=\"mtChoice('m1','rad')\"]");pg.wait_for_timeout(600)
        pg.click('#gd '+K("mtConfirm('m1')"));pg.wait_for_timeout(2500)
        if not ev("!!(G.tasks.m1.fin)"):errors.append('Ansicht 1: Meeting nicht erledigt')
        if ev("!!document.querySelector('#gd.on')"):errors.append('Ansicht 1: Meeting-Blatt bleibt nach „Treffen bestätigen“ offen')
        if 'Erledigt' not in (ev("window.__RW||[]") or []):errors.append('Ansicht 1: kein Stempel „Meeting erfolgreich“')
        pg.wait_for_timeout(2500)
        k=ev("(gItems(G,P()[uid],now()).find(x=>x.n==='Satellitenbild')||{}).dk")
        if not k:errors.append('Ansicht 1: kein Satellitenbild im Vorrat')
        else:
            pg.click('#dock '+K("gdShow('%s')"%k));pg.wait_for_timeout(700);pg.click('#gd .guse');pg.wait_for_timeout(1500)
            if not ev("!!radar&&radar.pts.length===2"):errors.append('Ansicht 1: Satellitenbild zeigt die Hunter nicht')
    except Exception as e:errors.append('Ansicht 1: '+str(e)[:200])
    errors+=['Ansicht 1: '+e for e in errs if 'Blocked call to navigator.vibrate' not in e]
with app(390,844,page='probe/index.html',init="sessionStorage.pa='2'") as (pg,ev,errs):
    pg.wait_for_timeout(3500)
    if not ev("gItems(G,P()[uid],now()).some(x=>x.n==='Satellitenbild'&&x.can)"):errors.append('Ansicht 3: Satellitenbild nicht einsetzbar')
    errors+=['Ansicht 3: '+e for e in errs if 'Blocked call to navigator.vibrate' not in e]
# Ansicht 2: Partner bestätigt erst später → Blatt bleibt offen mit „Warte auf Partner …“, schließt dann, Stempel
with app(390,844,page='probe/index.html',init="sessionStorage.pa='1'") as (pg,ev,errs):
    pg.wait_for_timeout(3500)
    try:
        pg.click('#dock '+K("gdShow('t:m1')"));pg.wait_for_timeout(600)
        pg.click("#gd [onclick*=\"mtChoice('m1','rad')\"]");pg.wait_for_timeout(600)
        pg.click('#gd '+K("mtConfirm('m1')"));pg.wait_for_timeout(1200)
        s=ev("(document.querySelector('#gd.on')||{}).innerText||''")
        if 'Warte auf Partner' not in s:errors.append('Ansicht 2: Blatt zeigt nicht „Warte auf Partner …“: '+s[-120:])
        pg.wait_for_timeout(5000)
        if ev("!!document.querySelector('#gd.on')"):errors.append('Ansicht 2: Blatt schließt nach der Bestätigung des Partners nicht')
        if 'Erledigt' not in (ev("window.__RW||[]") or []):errors.append('Ansicht 2: kein Stempel')
    except Exception as e:errors.append('Ansicht 2: '+str(e)[:200])
    errors+=['Ansicht 2: '+e for e in errs if 'Blocked call to navigator.vibrate' not in e]
print('errors:',errors);sys.exit(1 if errors else 0)
