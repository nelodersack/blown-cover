# Test: Spielarten als Schalter (KONZEPT_Spielarten, 26.12., nur mit saOn bzw. Spielen mit s.sa)
# 1) alte Modi rechnen unverändert (md/zmb/bty/mu/evOn ohne s.sa)
# 2) Lobby: Schalter setzen s.sa + Schalter, Start legt Evakuierung und Safehouse an, Teams bleiben
# 3) Teams + Umdrehen: Umgedrehter jagt für das Team des Fängers, Meldung ohne „Zombie“
# 4) Schneeball-Bremse: Ping-Takt je Team, Ping-Ausfall nach Fang; Standard aus = alle Teams gleich
# 5) Teams + verpflichtend: Ergebnis „Hider gewinnen“ mit Rangliste; Spielende rechnet richtig
# 6) Umdrehen ohne Teams: kein Grün, kein „Zombie“; Evakuierung im Grundspiel rettet einzeln
import sys,os;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from harness import app
errors=[]
ok=lambda c,t:None if c else errors.append(t)
def view(i,neu='1',w=4500):return app(390,844,page='probe/index.html',init=f"sessionStorage.pa='{i+10}';sessionStorage.sa='{neu}';sessionStorage.ms='0';window.__MS=[]")
clean=lambda errs:[e for e in errs if 'vibrate' not in e]

# 1) Alte Modi
with view(0) as (pg,ev,errs):
    pg.wait_for_timeout(3000)
    r=ev("""(()=>{const o={};for(const m of ['survive','mission','zombie','bounty']){const g={s:{mode:m}};o[m]=[md(g),zmb(g),bty(g),mu(g),evOn(g),zth(g),sa(g)]}return o})()""")
    ok(r['survive']==['survive',False,False,False,False,False,False],'alt survive: '+str(r['survive']))
    ok(r['mission']==['mission',False,False,True,True,False,False],'alt mission: '+str(r['mission']))
    ok(r['zombie']==['zombie',True,False,False,False,True,False],'alt zombie: '+str(r['zombie']))
    ok(r['bounty']==['bounty',False,True,False,False,False,False],'alt bounty: '+str(r['bounty']))
    r=ev("(()=>{const g={s:{sa:1,mode:'zombie',tm:true,cv:true,mu:true,ev:false}};return [md(g),zmb(g),bty(g),mu(g),evOn(g),zth(g),HN(g),saName(g)]})()")
    ok(r==['bounty',True,True,True,False,False,'Hunter','Teams · Umdrehen · Aufgaben verpflichtend'],'Schalter-Abfragen: '+str(r))
    ok(ev("zw('Zombies gewinnen · Lena wurde von Ben infiziert · Horde')")=='Hunter gewinnen · Lena wurde von Ben umgedreht · Hunter','zw ersetzt nicht richtig')
    # 2) Lobby: Schalter
    for k in ['tm','cv','mu','ev']:
        pg.click(f'#lob [data-sa="{k}"]');pg.wait_for_timeout(450)
    s=ev("JSON.stringify(G.s,['sa','tm','cv','mu','ev','sb'])")
    ok(s=='{"sa":1,"tm":true,"cv":true,"mu":true,"ev":true,"sb":0}','Lobby-Schalter: '+s)
    ok(ev("!!document.querySelector('#lob .seg')"),'Schneeball-Bremse fehlt bei Teams + Umdrehen')
    ok('Zombie' not in ev("document.querySelector('#lob').innerText"),'„Zombie“ im Spielart-Blatt')
    ok(ev("document.querySelector('#dock .chip[data-k=mode]').innerText").strip().endswith('Teams +2'),'Rundenkarte zeigt nicht „Teams +2“')
    for k,want in [('pl','tm'),('more','cv'),('tasks','mu')]:
        ev(f"lobOpen('{k}')");pg.wait_for_timeout(400);ok(ev(f"!!document.querySelector('#lob [data-sa={want}]')"),f'Schalter {want} fehlt im Blatt {k}')
    ev("shClose('lob')");pg.wait_for_timeout(600);pg.click('#stb');pg.wait_for_timeout(3000)
    r=ev("[G.status,Object.keys(G.tasks||{}).sort().join(','),P().u1.tm,P().u5.tm]")
    ok(r[0]=='running' and 'ev' in r[1] and 'sh' in r[1],'Start mit Evakuierung + Safehouse: '+str(r))
    ok(r[2]==1 and r[3]==2,'Teams nach dem Start: '+str(r))
    errors+=['Lobby: '+e for e in clean(errs)]

# 3) Teams + Umdrehen
with view(1) as (pg,ev,errs):
    pg.wait_for_timeout(9000)
    r=ev("[P().u2.role,P().u2.tm,!!P().u2.zt,Object.values(G.ev||{}).map(e=>e.x).join('|'),tmRank(G).find(x=>x.n===1).f]")
    ok(r[0]=='hunter' and r[1]==1 and r[2],'Lena nicht ins Team 1 umgedreht: '+str(r))
    ok('umgedreht und jagt jetzt für Agentur 1' in r[3],'Meldung an alle: '+r[3])
    ok(r[4]==1,'Umdrehen zählt nicht als Fang für das Team: '+str(r[4]))
    ok('Zombie' not in ev("document.body.innerText"),'„Zombie“ sichtbar')
    errors+=['Teams+Umdrehen: '+e for e in clean(errs)]

# 4) Schneeball-Bremse
with view(2) as (pg,ev,errs):
    pg.wait_for_timeout(13000)
    r=ev("[pgK(G,now(),null,1),pgK(G,now(),null,2)]")
    ok(r[0]['drop'] and not r[1]['drop'],'Ping-Ausfall: '+str(r))
    ok(r[0]['iv']>r[1]['iv'],'großes Team pingt nicht seltener: '+str(r))
    ok('Ping fällt aus: euer Team hat gerade gefangen' in ev("window.__MS"),'keine Meldung „Ping fällt aus“')
    # Standard aus: beide Teams gleicher Takt (pgK ohne Team = wie bisher), Bremse 1: kein Ausfall
    ev("G.s.sb=0");r=ev("[pgK(G,now(),null,1).iv,pgK(G,now(),null,2).iv,pgK(G,now()).iv,sbOf(G)]");ok(r[0]==r[1]==r[2] and r[3]==0,'Bremse aus: '+str(r))
    ev("G.s.sb=1");r=ev("[pgK(G,now(),null,1).drop,pgK(G,now(),null,1).iv>pgK(G,now(),null,2).iv]");ok(r==[False,True],'Bremse Ping-Takt: '+str(r))
    # Hider-Seite: Max merkt nur die Pings der Teams, die nicht ausfallen
    ev("G.s.sb=2;uid='u3';lastK=0;sbSeen=new Set();ping=null");pg.wait_for_timeout(1500)
    ok(ev("sbSeen.has('2:'+pgK(G,now(),null,2).k)&&!sbSeen.has('1:'+pgK(G,now(),null,1).k)") or ev("pgK(G,now(),null,2).k===0"),'Hider zählt ausgefallenen Ping: '+str(ev("[...sbSeen]")))
    errors+=['Bremse: '+e for e in clean(errs)]

# 5) Teams + verpflichtend: Ergebnis
for i,who in [(3,'Max'),(4,'Anna')]:
    with view(i) as (pg,ev,errs):
        pg.wait_for_timeout(5500);t=ev("(document.querySelector('#res')||{}).innerText||''")
        ok(t.strip().startswith('Hider gewinnen'),f'Ergebnis {who}: '+t[:80])
        ok('Agentur 1' in t and 'Agentur 2' in t,f'Rangliste fehlt ({who})')
        ok('2 / 2' in t,f'Aufgabenbilanz zählt nicht nur Pflichtaufgaben ({who}): '+t[t.find('Aufgaben'):][:30])
        errors+=[f'Ergebnis {who}: '+e for e in clean(errs)]
# Spielende-Regel mit Schaltern (Logik wie §TICK)
with view(1) as (pg,ev,errs):
    pg.wait_for_timeout(3000)
    r=ev("""(()=>{const g=JSON.parse(JSON.stringify(G));g.s.mu=true;const a=missionOk(g);g.tasks.d1.fin=1;g.tasks.m1.fin=1;return [a,missionOk(g)]})()""")
    ok(r==[False,True],'missionOk mit Schalter: '+str(r))

# 6) Umdrehen ohne Teams + Evakuierung im Grundspiel
with view(5) as (pg,ev,errs):
    pg.wait_for_timeout(5000)
    ok(not ev("document.body.classList.contains('zm')"),'grüner Zombie-Look aktiv')
    t=ev("document.querySelector('#dock').innerText");ok('Umgedreht' in t and 'Zombie' not in t,'Dock: '+t)
    errors+=['Umdrehen: '+e for e in clean(errs)]
with view(6) as (pg,ev,errs):
    pg.wait_for_timeout(5000);pg.click("#dock [onclick=\"chk('ev')\"]");pg.wait_for_timeout(1500)
    ok(ev("P().u4.state")=='safe','Evakuierung rettet nicht: '+str(ev("P().u4.state")))
    ok('Evakuiert: Du bist in Sicherheit' in ev("window.__MS"),'keine Meldung „Evakuiert“')
    errors+=['Evakuierung: '+e for e in clean(errs)]
with view(6,'0') as (pg,ev,errs):
    pg.wait_for_timeout(4500);ok(not ev("sa(G)") and ev("md(G)")=='survive','„Heute“ schaltet Spielarten nicht ab')
    errors+=['Heute: '+e for e in clean(errs)]
print('errors:',errors);sys.exit(1 if errors else 0)
