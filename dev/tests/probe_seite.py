# Test: Testseite probe/ (dev/probe/): aktuell gebaut, lädt ohne Fehler, jeder Moment löst die erwartete Meldung bzw. den Zustand aus.
import sys,os,subprocess,filecmp,shutil,tempfile;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from harness import app,ROOT
# 1) probe/ passt zur aktuellen index.html und dev/probe/
alt=tempfile.mkdtemp();shutil.copytree(os.path.join(ROOT,'probe'),alt,dirs_exist_ok=True)
subprocess.run([sys.executable,os.path.join(ROOT,'dev','probe','bauen.py')],check=True,capture_output=True)
diff=[f for f in os.listdir(alt) if not filecmp.cmp(os.path.join(alt,f),os.path.join(ROOT,'probe',f),shallow=False)]
errors=['probe/ war nicht aktuell (python3 dev/probe/bauen.py): '+', '.join(diff)] if diff else []
# 2) Laufender Test (Durchsicht „klobig“, 24.12.): jede Ansicht in „Heute“ und „Neu“; Prüfung als JS-Ausdruck
NEU={0:"$('chat').offsetHeight<innerHeight*.75",3:"!!document.querySelector('#gd .gfar')&&!document.querySelector('#gd button[disabled]')&&!!document.querySelector('#gd .rrl')",
     5:"!!document.querySelector('#gd .hdb')&&!/einloggen/i.test($('gd').textContent)",6:"$('dock').offsetHeight<innerHeight*.33",7:"!!document.querySelector('#dock .lwait')",
     8:"document.querySelectorAll('#lob .pre button').length===5",9:"!!document.querySelector('#lob .mz3')",11:"!!document.querySelector('#lob.kurz')",
     14:"!!document.querySelector('#resb .kl3')",15:"/2/.test((document.querySelector('#dock .bn i.cnt')||{}).textContent||'')",
     16:"!!document.querySelector('#blg .ft .blft')&&!document.querySelector('#blg .bfrow')",19:"(window.__RW||[]).includes('Handschellen')"}
HEUTE={16:"!!document.querySelector('#blg .bfrow')",0:"$('chat').offsetHeight>innerHeight*.8",3:"!!document.querySelector('#gd button[disabled]')",7:"!document.querySelector('#dock .lwait')",8:"document.querySelectorAll('#lob .pre button').length===4"}
n=20
for f,chk in (('0',HEUTE),('1',NEU)):
    for i in range(n):
        with app(390,844,page='probe/index.html',init="sessionStorage.pa='%d';sessionStorage.kl='%s'"%(i,f)) as (pg,ev,errs):
            pg.wait_for_timeout(3600)
            name=ev("__PROBE.ANS[%d][0]"%i)
            if not ev("!!(G&&G.players)"):errors.append(name+': Runde nicht gestartet '+str(errs[:3]));continue
            ok=ev(chk[i]) if i in chk else True
            print('Neu' if f=='1' else 'Heute',name,'ok' if ok else 'FEHLT')
            if not ok:errors.append('%s %s: %s'%(f,name,chk[i]))
            errors+=[name+': '+e for e in errs if 'Blocked call to navigator.vibrate' not in e]
print('errors:',errors);sys.exit(1 if errors else 0)
