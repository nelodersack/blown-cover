# Aufnahmen der Übergänge (§ANIMATION) als kurze Videos aus der echten App, zum Ansehen und Auswählen.
# Aufruf: MAP=1 python3 dev/design/animationen.py [name …]  → dev/out/anim/<nr>_<name>.mp4 (braucht ffmpeg)
import sys, os, shutil, subprocess
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import harness
from harness import app, OUT
import ansicht as A

D = os.path.join(OUT, 'anim'); os.makedirs(D, exist_ok=True)
W = lambda pg, ms: pg.wait_for_timeout(ms)

def vorsprung(ev, pg):
    A.game(ev, 'u2', extra='__T.games.K7QF.startAt=Date.now()-120000+5200;'); A.go(ev, pg); W(pg, 4500)

def intro(ev, pg):
    W(pg, 800); ev("inOpen()"); W(pg, 2500)
    for _ in range(4):
        ev("inNext()"); W(pg, 2600)

def regler(ev, pg):
    A.game(ev, 'u1', 'lobby'); A.go(ev, pg); ev("lobOpen('dur',1)"); W(pg, 900)
    for i in (3, 1, 4, 2):
        pg.click(f'.blatt.on .pre>button:nth-child({i})'); W(pg, 900)
    ev("lobOpen('mode',1)"); W(pg, 900)
    for i in (3, 1):
        pg.click(f'.blatt.on .tiles>*:nth-child({i})'); W(pg, 1000)

def reiter(ev, pg):
    A.game(ev, 'u2'); A.go(ev, pg); ev("msg('ping','Ping!');blToggle()"); W(pg, 900)
    for i in (2, 3, 1):
        pg.click(f'.blatt.on .tabs button:nth-child({i})'); W(pg, 1000)

def dock(ev, pg):
    A.game(ev, 'u1'); A.go(ev, pg); W(pg, 700)
    ev("__T.games.K7QF.catches.u3={hunter:'u1',t:Date.now(),status:'pending'};notify()"); W(pg, 1300)
    ev("delete __T.games.K7QF.catches.u3;notify()"); W(pg, 1300)

def symbol(ev, pg):
    A.game(ev, 'u1'); A.go(ev, pg); W(pg, 800)
    ev("delete __T.games.K7QF.catches.u6;__T.games.K7QF.players.u6.state='alive';notify()"); W(pg, 1200)

def zone(ev, pg):
    A.game(ev, 'u2', extra="__T.games.K7QF.s.step=150;"); A.go(ev, pg); W(pg, 1200)
    ev("const g=__T.games.K7QF;g.startAt-=g.s.shrink*60000;notify()"); W(pg, 2600)

def ping(ev, pg):
    A.game(ev, 'u1'); A.go(ev, pg); W(pg, 700)
    ev("__T.games.K7QF.startAt-=Math.max(0,TS.np-now()-900);notify()"); W(pg, 2800)

def aufgabe(ev, pg):
    A.game(ev, 'u2'); A.go(ev, pg); W(pg, 1500)
    W(pg, 2000)   # Karte fertig laden lassen (Ansicht bleibt weit, Manuel: muss auch so sichtbar sein)
    ev("__T.games.K7QF.tasks.d2={t0:Date.now()-500,a:'u2',b:'u4',loc:{lat:47.0698,lng:15.4440}};notify()"); W(pg, 1800)

def aufgabe_nah(ev, pg):
    A.game(ev, 'u2'); A.go(ev, pg); W(pg, 1000)
    ev("FM=0;map.setView([47.0698,15.4440],17,{animate:false})"); W(pg, 2500)   # nah dran: Symbol ploppt, danach fährt der 40-m-Kreis aus
    ev("__T.games.K7QF.tasks.d2={t0:Date.now()-500,a:'u2',b:'u4',loc:{lat:47.0698,lng:15.4440}};notify()"); W(pg, 2200)

def lobby(ev, pg):
    A.game(ev, 'u1', 'lobby'); A.go(ev, pg); W(pg, 800)
    ev("__T.games.K7QF.players.u8={name:'Nina',role:'hider',state:'alive',j:8,col:7};notify()"); W(pg, 1300)
    ev("delete __T.games.K7QF.players.u8;notify()"); W(pg, 1200)

def wert(ev, pg):
    A.game(ev, 'u2', 'lobby'); A.go(ev, pg); W(pg, 800)
    ev("__T.games.K7QF.s.dur=90;notify()"); W(pg, 1800)

def start(ev, pg):
    A.game(ev, 'u2', 'lobby', extra="__T.games.K7QF.sp={t:T,p:'g'};"); A.go(ev, pg); W(pg, 1500)
    ev("const g=__T.games.K7QF;g.status='running';g.startAt=Date.now();delete g.sp;notify()"); W(pg, 2600)

def ergebnis(ev, pg):
    A.game(ev, 'u2'); A.go(ev, pg); W(pg, 600)
    ev("const g=__T.games.K7QF;g.status='over';g.winner='hider';g.end=Date.now();notify()"); W(pg, 2600)

def pingverlauf(ev, pg):
    A.game(ev, 'u2', extra="__T.games.K7QF.s.ping=20;__T.games.K7QF.startAt=Date.now()-120000-3000;"); A.go(ev, pg); W(pg, 44000)

def briefing(ev, pg):
    A.game(ev, 'u2', 'lobby', extra="__T.games.K7QF.sp={t:T,p:'g'};"); A.go(ev, pg); ev("try{delete LS[bfKey()]}catch(e){}"); W(pg, 1500)
    ev("const g=__T.games.K7QF;g.status='running';g.startAt=Date.now();delete g.sp;notify();setTimeout(()=>{try{delete LS[bfKey()]}catch(e){};bfAuto()},10)"); W(pg, 3500)
    ev("bfClose()"); W(pg, 2500)

def pingfeld(ev, pg):
    A.game(ev, 'u2'); A.go(ev, pg); W(pg, 600)
    ev("const iv=pgK(G,now()).iv;__T.games.K7QF.startAt-=Math.max(0,TS.np-now()-iv/4-1500);notify()"); W(pg, 3200)

def chat(ev, pg):
    A.game(ev, 'u2'); A.go(ev, pg); ev("chToggle(true)"); W(pg, 900)
    for x in ('Bin beim Dead Drop', 'Hunter kommt von Norden', 'Treffen am Brunnen?'):
        ev("db.ref(chPath(chCur)).push({u:'u3',n:'Max',x:%r,t:now()})" % x); W(pg, 900)

L = [('0', 'vorsprung', vorsprung), ('0b', 'intro_vorsprung', intro), ('1', 'regler', regler), ('2_3', 'reiter_und_blatthoehe', reiter),
     ('4', 'dock', dock), ('5', 'symbol_geht', symbol), ('6', 'zone', zone), ('7', 'ping', ping), ('8', 'aufgabe', aufgabe), ('8b', 'aufgabe_nah', aufgabe_nah),
     ('9', 'mitspieler', lobby), ('10', 'wert_leuchtet', wert), ('11', 'spielstart', start), ('12', 'ergebnis', ergebnis),
     ('13', 'pingfeld', pingfeld), ('13b', 'pingverlauf_20s', pingverlauf), ('11b', 'spielstart_mit_briefing', briefing), ('14', 'chat', chat)]
want = sys.argv[1:]
os.environ['VIDEO'] = os.path.join(D, 'raw')
for nr, name, fn in L:
    if want and name not in want and nr not in want:
        continue
    with app(390, 844) as (pg, ev, errs):
        fn(ev, pg)
        if errs: print(name, errs)
    src = harness.app.last_video if hasattr(harness.app, 'last_video') else None
    dst = os.path.join(D, f'{nr}_{name}.mp4')
    if src:
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-vf', 'fps=30', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p', dst])
        os.remove(src); print('ok', dst)
shutil.rmtree(os.path.join(D, 'raw'), ignore_errors=True)
