# Test: Testseite probe/ (dev/probe/): aktuell gebaut, lädt ohne Fehler, jeder Moment löst die erwartete Meldung bzw. den Zustand aus.
import sys,os,subprocess,filecmp,shutil,tempfile;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from harness import app,ROOT
# 1) probe/ passt zur aktuellen index.html und dev/probe/
alt=tempfile.mkdtemp();shutil.copytree(os.path.join(ROOT,'probe'),alt,dirs_exist_ok=True)
subprocess.run([sys.executable,os.path.join(ROOT,'dev','probe','bauen.py')],check=True,capture_output=True)
diff=[f for f in os.listdir(alt) if not filecmp.cmp(os.path.join(alt,f),os.path.join(ROOT,'probe',f),shallow=False)]
errors=['probe/ war nicht aktuell (python3 dev/probe/bauen.py): '+', '.join(diff)] if diff else []
# 2) Momente: (Rolle, Nr., Prüfung als JS-Ausdruck nach dem Auslösen)
ERW={('u2',0):"__MS.some(m=>/Ping/.test(m))&&!document.querySelector('.rwsw')",('u2',1):"__MS.some(m=>/Zone/.test(m))",('u2',2):"__MS.some(m=>/Dossier abgelegt/.test(m))",
     ('u2',3):"__MS.some(m=>/Eingecheckt/.test(m))",('u2',4):"!!document.querySelector('#fa.on,#fa:not([hidden])')||(G.catches.u2||{}).status==='pending'",
     ('u2',5):"!!(G.fz&&G.fz.u2)",('u2',6):"G.status==='over'&&document.body.classList.contains('resv')&&/Mission erfüllt/.test(document.querySelector('.rwend').textContent)",('u2',7):"G.status==='over'",
     ('u1',0):"__MS.some(m=>/Ping/.test(m))",('u1',1):"__MS.some(m=>/Zone/.test(m))",('u1',2):"P().u2.state==='caught'&&!!window.__RW",
     ('u1',3):"hbTokens(G,now()).some(x=>x.id==='time')&&(window.__RW||[]).includes('Halbzeit')",('u1',4):"G.status==='over'",('u1',5):"G.status==='over'",
     ('u2',8):"G.status==='over'&&!!document.querySelector('.rwend b')",('u2',9):"G.status==='over'&&!!document.querySelector('.rwend b')",
     ('u1',6):"G.status==='over'&&!!document.querySelector('.rwend b')",('u1',7):"G.status==='over'&&!!document.querySelector('.rwend b')"}
for (r,i),chkjs in ERW.items():
    with app(390,844,page='probe/index.html',init="sessionStorage.pr='%s';window.__MS=[]"%r) as (pg,ev,errs):
        pg.wait_for_timeout(2600)
        if not ev("!!(G&&G.players)"):errors.append(r+": Runde nicht gestartet "+str(errs[:3]));continue
        name=ev("__PROBE.M['%s'][%d][0]"%(r,i));ev("__PROBE.M['%s'][%d][1]()"%(r,i));pg.wait_for_timeout(4200)
        ok=ev(chkjs);print(r,name,'ok' if ok else 'FEHLT', ('| '+' / '.join(ev("__MS.slice(-3)"))) if not ok else '')
        if not ok:errors.append('%s %s: %s'%(r,name,chkjs))
        errors+=[r+' '+name+': '+e for e in errs if 'Blocked call to navigator.vibrate' not in e]
print('errors:',errors);sys.exit(1 if errors else 0)
