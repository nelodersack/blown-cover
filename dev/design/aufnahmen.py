"""Zusätzliche Aufnahmen für den Kontaktbogen (Design-Durchsicht 18.12.), mit echten Kartenkacheln (MAP=1).
Ergänzt die Screenshots der Tests (dev/out) um Zustände, die kein Test fotografiert: Start, Lobby-Unterseiten,
Nicht-Host-Lobby, Spielbildschirm mit Karte und Meldungsstapel, Legende, Marker-Menü.
Aufruf: MAP=1 python3 dev/design/aufnahmen.py   → dev/out/kb_*.png
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.environ.setdefault('MAP', '1')
from harness import app, OUT

S = "{r0:500,rMin:200,shrink:5,step:50,head:2,dur:60,ping:180,pen:2,mode:'survive',taskR:0,imm:240,shOn:true,shT:10,evT:5,ddN:1,ddT:4,mtN:1,mtT:8,bon:true,hbOn:true,hbN:2,hbC:90,hbL:60,hbT:30,gw:20,gd:60,ot:5,hk:true,hkZ:75,hkT:270,hkR:90,hkS:17,hkN:3,ozR:115,rp:true,fs:true}"


def game(ev, me, status='running', el=140):
    ev("""(()=>{__T['.info']={connected:true};notify();const T=Date.now();
      __T.games={K7QF:{host:'u1',status:'%s',rn:0,startAt:T-120000-%d*1000,c:{lat:47.0717,lng:15.4429},s:%s,
      tasks:{d1:{t0:T-60000,a:'u2',b:'u4',loc:{lat:47.0729,lng:15.4415}},m1:{t0:T-60000,a:'u2',b:'u3',loc:{lat:47.072,lng:15.4445}},
        sh:{t0:T-60000,loc:{lat:47.0700,lng:15.4410}},hk:{t0:T-60000,loc:{lat:47.0706,lng:15.4452},rr:0}},
      players:{u1:{name:'Anna',role:'hunter',state:'alive',j:1,col:0,lat:47.0735,lng:15.4405,ts:T},u5:{name:'Ben',role:'hunter',state:'alive',j:5,col:4,lat:47.0695,lng:15.4395,ts:T},
        u2:{name:'Lena',role:'hider',state:'alive',j:2,col:1,lat:47.0718,lng:15.4422,ts:T},u3:{name:'Max',role:'hider',state:'alive',j:3,col:2,lat:47.0726,lng:15.4448,ts:T},
        u4:{name:'Tom',role:'hider',state:'alive',j:4,col:3,lat:47.0702,lng:15.4402,ts:T},u6:{name:'Jana',role:'hider',state:'caught',sT:T-100000,j:6,col:5,lat:47.0708,lng:15.4415,ts:T}},
      catches:{u6:{hunter:'u1',t:T-100000,status:'done'}}}};
      uid='%s';pos={lat:__T.games.K7QF.players['%s'].lat,lng:__T.games.K7QF.players['%s'].lng};lastFix=Date.now()})()""" % (status, el, S, me, me, me))


def go(ev, pg, w=2500):
    ev("join('K7QF')"); pg.wait_for_timeout(1300); ev("typeof bfClose==='function'&&bfClose()")
    ev("window.__k=setInterval(()=>{const p=(__T.games.K7QF||{}).players||{};for(const u in p)p[u].ts=Date.now();lastFix=Date.now()},700)")
    pg.wait_for_timeout(w)


def shot(pg, n):
    pg.evaluate("document.querySelectorAll('body>div').forEach(d=>{if((d.textContent||'').startsWith('TESTMODUS'))d.remove()})")
    pg.screenshot(path=OUT + '/kb_' + n + '.png')


W, H = 390, 844
# Start
with app(W, H) as (pg, ev, errs):
    ev("__T['.info']={connected:true};notify();panel()"); pg.wait_for_timeout(3500); shot(pg, 'start')
# Lobby (Host): Spieler, Einstellungen, Unterseiten
with app(W, H) as (pg, ev, errs):
    game(ev, 'u1', 'lobby'); go(ev, pg)
    shot(pg, 'lobby_mitte')
    ev("$('panel').classList.remove('m','c')"); pg.wait_for_timeout(400); shot(pg, 'lobby_spieler')
    ev("tabGo('lt','set')"); ev("$('panel').classList.remove('m','c')"); pg.wait_for_timeout(400); shot(pg, 'lobby_einst')
    ev("$('ps').scrollTop=600"); pg.wait_for_timeout(300); shot(pg, 'lobby_einst_unten')
    for k in ('zone', 'game', 'tasks', 'tech'):
        ev("subGo('%s')" % k); pg.wait_for_timeout(500); shot(pg, 'sub_' + k)
    ev("subGo(null)")
# Lobby (Mitspieler)
with app(W, H) as (pg, ev, errs):
    game(ev, 'u3', 'lobby'); go(ev, pg); ev("tabGo('lt','set')"); ev("$('panel').classList.remove('m','c')"); pg.wait_for_timeout(400); shot(pg, 'lobby_gast')
# Spiel: Hider mit Meldungen, Legende, Marker-Menü
with app(W, H) as (pg, ev, errs):
    game(ev, 'u2'); go(ev, pg, 3500)
    shot(pg, 'hider_karte')
    ev("toast('Ping! Die Hunter sehen dich jetzt');toast('Neue Aufgabe: Meeting mit Max');toast('Zone wird in 1:00 kleiner')"); pg.wait_for_timeout(600); shot(pg, 'hider_meldungen')
    ev("$('panel').classList.remove('m','c')"); pg.wait_for_timeout(400); shot(pg, 'hider_panel')
    ev("$('panel').classList.add('c')"); ev("lgToggle()"); pg.wait_for_timeout(500); shot(pg, 'legende'); ev("lgToggle()")
    ev("mmTog()"); pg.wait_for_timeout(500); shot(pg, 'marker'); ev("mmTog()")
# Spiel: Hunter
with app(W, H) as (pg, ev, errs):
    game(ev, 'u1'); go(ev, pg, 3500); shot(pg, 'hunter_karte')
    ev("$('panel').classList.remove('m','c')"); pg.wait_for_timeout(400); shot(pg, 'hunter_panel')
print('fertig')
