# Test: Testseite probe/ (dev/probe/): aktuell gebaut, lädt ohne Fehler, jeder Moment löst die erwartete Meldung bzw. den Zustand aus.
import sys,os,subprocess,filecmp,shutil,tempfile;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from harness import app,ROOT
# 1) probe/ passt zur aktuellen index.html und dev/probe/
alt=tempfile.mkdtemp();shutil.copytree(os.path.join(ROOT,'probe'),alt,dirs_exist_ok=True)
subprocess.run([sys.executable,os.path.join(ROOT,'dev','probe','bauen.py')],check=True,capture_output=True)
diff=[f for f in os.listdir(alt) if not filecmp.cmp(os.path.join(alt,f),os.path.join(ROOT,'probe',f),shallow=False)]
errors=['probe/ war nicht aktuell (python3 dev/probe/bauen.py): '+', '.join(diff)] if diff else []
# 2) Laufender Test (Entrümpeln, 23.12.): jede Ansicht in „Heute“ und „Neu“; Prüfung als JS-Ausdruck
T=lambda: "[...document.querySelectorAll('.blatt.on,#bfd')].map(b=>b.textContent).join(' ')"
NEU={15:"!/Terminal-Zone/.test($('gd').textContent)",1:"/Dead Drop deponieren/.test($('dock').textContent)&&/\\+\\d/.test($('dock').textContent)",4:"!!document.querySelector('#fgm button.on')",6:"!!document.querySelector('#fgm button')",
     7:"!/Belohnung/.test(%s)&&!!document.querySelector('#gd .gpn')"%T(),8:"!/Betrete die Terminal-Zone/.test(%s)&&/Möglich noch/.test(%s)"%(T(),T()),
     9:"/Alle Hider sofort einmal orten/.test(%s)"%T(),10:"/Sekunden stehen bleiben/.test(%s)"%T(),11:"!document.querySelector('.blatt .blf')&&!!document.querySelector('.blatt.on')",
     12:"!document.querySelector('#lob .mzlead')&&/Zone \\d+ m/.test($('lob').textContent)",13:"!!document.querySelector('#bfd .bfzr')&&/Hunter auf euch/.test($('bfd').textContent)&&!/Jäger/.test($('bfd').textContent)"}
HEUTE={7:"/Belohnung/.test(%s)"%T(),11:"!!document.querySelector('.blatt .blf')",12:"!!document.querySelector('#lob .mzlead')",13:"/Jäger/.test($('bfd').textContent)",
       11.5:""}
HEUTE.pop(11.5)
n=16
for f,chk in (('0',HEUTE),('1',NEU)):
    for i in range(n):
        with app(390,844,page='probe/index.html',init="sessionStorage.pa='%d';sessionStorage.ent='%s'"%(i,f)) as (pg,ev,errs):
            pg.wait_for_timeout(3600)
            name=ev("__PROBE.ANS[%d][0]"%i)
            if not ev("!!(G&&G.players)"):errors.append(name+': Runde nicht gestartet '+str(errs[:3]));continue
            ok=ev(chk[i]) if i in chk else True
            print('Neu' if f=='1' else 'Heute',name,'ok' if ok else 'FEHLT')
            if not ok:errors.append('%s %s: %s'%(f,name,chk[i]))
            errors+=[name+': '+e for e in errs if 'Blocked call to navigator.vibrate' not in e]
with app(360,640,page='probe/index.html',init="sessionStorage.pa='11';sessionStorage.ent='0'") as (pg,ev,errs):
    pg.wait_for_timeout(3600);ev("blTab='g';blRender()");pg.wait_for_timeout(300)
    if ev("getComputedStyle(document.querySelector('.blatt #lg')).maxHeight")!='none':errors.append('Legende im Lagebericht noch begrenzt')
print('errors:',errors);sys.exit(1 if errors else 0)
