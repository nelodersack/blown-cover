# Ansichten der echten App für die Design-Umsetzung (Phase 4): rendert Bildschirme in Handygröße mit einer Beispielrunde
# und speichert Screenshots nach dev/out/ansicht_<name>.png; gibt JS-Fehler aus.
# Aufruf: python3 dev/design/ansicht.py [name …]   (ohne Namen alle; MAP=1 lädt Kartenkacheln)
# Namen: start, einladung, lobby, lobbygast, lobbyzone, lobbyspieler, lobbybal, lobbykopfgeld, spielstart, hider, hunter, zuschauer, kopfgeld, zombie,
#        blatt, lagebericht, chat, rueckfrage, ende, replay, replaypc (Replay braucht dev/out/blowncover_replay_DEMO-KOPFGELD.json aus dev/demo/sim_replay.py)
import sys,os;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from harness import app,OUT
S="{r0:500,rMin:200,shrink:5,step:50,head:2,dur:60,ping:180,pen:2,mode:'%s',taskR:0,imm:240,shOn:true,shT:10,evT:5,ddN:1,ddT:4,mtN:1,mtT:8,bon:true,hbOn:true,hbN:2,hbC:90,hbL:60,hbT:30,gw:20,gd:60,ot:5,hk:true,hkZ:75,hkT:270,hkR:90,hkS:17,hkN:3,ozR:115,rp:true,tN:2}"
def game(ev,me,status='running',el=140,mode='survive',extra=''):
    ev("""(()=>{__T['.info']={connected:true};notify();const T=Date.now();
      __T.games={K7QF:{host:'u1',status:'%s',rn:0,startAt:T-120000-%d*1000,c:{lat:47.07,lng:15.44},s:%s,
      tasks:{d1:{t0:T-60000,a:'u2',b:'u4',loc:{lat:47.0712,lng:15.4415}},m1:{t0:T-60000,a:'u2',b:'u3',loc:{lat:47.072,lng:15.442}},
        sh:{t0:T-60000,loc:{lat:47.0690,lng:15.4390}},hk:{t0:T-60000,loc:{lat:47.0695,lng:15.4425},rr:0}},
      players:{u1:{name:'Anna',role:'hunter',state:'alive',j:1,col:0,lat:47.0725,lng:15.4385,ts:T,tm:1,tj:1},u5:{name:'Ben',role:'hunter',state:'alive',j:5,col:4,lat:47.0675,lng:15.4370,ts:T,tm:2,tj:5},
        u2:{name:'Lena',role:'hider',state:'alive',j:2,col:1,lat:47.0705,lng:15.4405,ts:T},u3:{name:'Max',role:'hider',state:'alive',j:3,col:2,lat:47.0716,lng:15.4430,ts:T},
        u4:{name:'Tom',role:'hider',state:'alive',j:4,col:3,lat:47.0680,lng:15.4380,ts:T},u6:{name:'Jana',role:'hider',state:'caught',sT:T-100000,j:6,col:5,lat:47.0685,lng:15.4390,ts:T},
        u7:{name:'Sara',role:'spec',state:'spec',j:7,col:6}},
      catches:{u6:{hunter:'u1',t:T-100000,status:'done'}}}};%s
      uid='%s';pos={lat:__T.games.K7QF.players['%s'].lat||47.07,lng:__T.games.K7QF.players['%s'].lng||15.44};lastFix=Date.now()})()"""%(status,el,S%mode,extra,me,me,me))
def go(ev,pg):
    ev("for(let i=0;i<9;i++)LS['bf_K7QF_'+i]='1'")   # Briefing gilt als gesehen (sonst schließt es animiert über die Aufnahme)
    ev("join('K7QF')");pg.wait_for_timeout(1300);ev("typeof bfClose==='function'&&bfClose()")
    ev("window.__k=setInterval(()=>{const p=(__T.games.K7QF||{}).players||{};for(const u in p)p[u].ts=Date.now();lastFix=Date.now()},700)")
    pg.wait_for_timeout(1200)
V={
 'start':lambda ev,pg:pg.wait_for_timeout(800),
 'lobby':lambda ev,pg:(game(ev,'u1','lobby'),go(ev,pg)),
 'lobbygast':lambda ev,pg:(game(ev,'u2','lobby'),go(ev,pg)),
 'hider':lambda ev,pg:(game(ev,'u2'),go(ev,pg)),
 'hunter':lambda ev,pg:(game(ev,'u1'),go(ev,pg)),
 'zuschauer':lambda ev,pg:(game(ev,'u7'),go(ev,pg)),
 'kopfgeld':lambda ev,pg:(game(ev,'u1',mode='bounty',extra="__T.games.K7QF.teams={1:{name:'Schattenkartell',col:0},2:{name:'Die Füchse',col:4}};"),go(ev,pg)),
 'zombie':lambda ev,pg:(game(ev,'u1',mode='zombie'),go(ev,pg)),
 'blatt':lambda ev,pg:(game(ev,'u2'),go(ev,pg),ev("gdShow('t:sh')"),pg.wait_for_timeout(500)),
 'lagebericht':lambda ev,pg:(game(ev,'u2'),go(ev,pg),ev("msg('ping','Ping!');blToggle()"),pg.wait_for_timeout(500)),
 'chat':lambda ev,pg:(game(ev,'u2'),go(ev,pg),ev("chToggle(true)"),pg.wait_for_timeout(500)),
 'rueckfrage':lambda ev,pg:(game(ev,'u2'),go(ev,pg),ev("void giveUp()"),pg.wait_for_timeout(500)),
 'einladung':lambda ev,pg:(ev("LINKC='K7QF';panel()"),pg.wait_for_timeout(500)),
 'lobbyzone':lambda ev,pg:(game(ev,'u1','lobby'),go(ev,pg),ev("lobOpen('zone',1)"),pg.wait_for_timeout(500)),
 'lobbyspieler':lambda ev,pg:(game(ev,'u1','lobby'),go(ev,pg),ev("lobOpen('pl',1)"),pg.wait_for_timeout(500)),
 'lobbyping':lambda ev,pg:(game(ev,'u1','lobby'),go(ev,pg),ev("lobOpen('ping',1)"),pg.wait_for_timeout(500)),
 'lobbyboni':lambda ev,pg:(game(ev,'u1','lobby',extra="__T.games.K7QF.s.ddN=0;__T.games.K7QF.s.mtN=0;__T.games.K7QF.s.man={ddN:true,mtN:true};"),go(ev,pg),ev("lobOpen('bon',1)"),pg.wait_for_timeout(500)),
 'lobbybal':lambda ev,pg:(game(ev,'u1','lobby'),go(ev,pg),ev("__T.games.K7QF.s.man={ping:true};notify();lobOpen('bal',1)"),pg.wait_for_timeout(600)),
 'lobbykopfgeld':lambda ev,pg:(game(ev,'u1','lobby',mode='bounty',extra="__T.games.K7QF.teams={1:{name:'Schattenkartell',col:0},2:{name:'Die Füchse',col:4}};"),go(ev,pg)),
 'spielstart':lambda ev,pg:(game(ev,'u2','lobby',extra="__T.games.K7QF.sp={t:T,p:'o'};"),go(ev,pg)),
 'replay':lambda ev,pg:(ev("rvLoad(%s)"%open(OUT+'/blowncover_replay_DEMO-KOPFGELD.json').read()),pg.wait_for_timeout(1500),ev("RV.t=RV.T0+(RV.T1-RV.T0)*.55;rvDraw()"),pg.wait_for_timeout(500)),
 'replaypc':lambda ev,pg:(V['replay'](ev,pg),pg.wait_for_timeout(4000)),
 'replayehrungen':lambda ev,pg:(V['replay'](ev,pg),ev("rvSheet('aw')"),pg.wait_for_timeout(500)),
 'endespieler':lambda ev,pg:(V['ende'](ev,pg),ev("resAll()"),pg.wait_for_timeout(500)),
 'kopfgeldaufgaben':lambda ev,pg:(game(ev,'u1','lobby',mode='bounty',extra="__T.games.K7QF.teams={1:{name:'Schattenkartell',col:0},2:{name:'Die Füchse',col:4}};"),go(ev,pg),ev("ui.tks='hu';lobOpen('tasks',1)"),pg.wait_for_timeout(500)),
 'kopfgeldinformant':lambda ev,pg:(game(ev,'u1',mode='bounty',extra="__T.games.K7QF.teams={1:{name:'Schattenkartell',col:0},2:{name:'Die Füchse',col:4}};__T.games.K7QF.s.inf=true;__T.inf={K7QF:{1:{t:T-5000,lat:47.0700,lng:15.4440,by:'u1',tm:1,b:'ab',u:T-2000},2:{t:T-5000,lat:47.0735,lng:15.4400}}};"),go(ev,pg)),
 'geschuetzt':lambda ev,pg:(game(ev,'u2',extra="__T.games.K7QF.players.u2.immUntil=T+90000;"),go(ev,pg)),
 'lobbymodus':lambda ev,pg:(game(ev,'u1','lobby'),go(ev,pg),ev("lobOpen('mode',1)"),pg.wait_for_timeout(500)),
 'lobbydauer':lambda ev,pg:(game(ev,'u1','lobby'),go(ev,pg),ev("lobOpen('dur',1)"),pg.wait_for_timeout(500)),
 'lobbyaufgaben':lambda ev,pg:(game(ev,'u1','lobby'),go(ev,pg),ev("lobOpen('tasks',1)"),pg.wait_for_timeout(500)),
 'lobbymehr':lambda ev,pg:(game(ev,'u1','lobby'),go(ev,pg),ev("lobOpen('more',1)"),pg.wait_for_timeout(500)),
 'lobbyregeln':lambda ev,pg:(game(ev,'u2','lobby'),go(ev,pg),ev("lobOpen('rules',1)"),pg.wait_for_timeout(500)),
 'fangraster':lambda ev,pg:(game(ev,'u1'),go(ev,pg),ev("cc()"),pg.wait_for_timeout(600)),
 'fangalarm':lambda ev,pg:(game(ev,'u2',extra="__T.games.K7QF.catches.u2={hunter:'u1',t:T-4000,status:'pending'};"),go(ev,pg)),
 'aufgabenliste':lambda ev,pg:(game(ev,'u2'),go(ev,pg),ev("gdShow('tl')"),pg.wait_for_timeout(500)),
 'terminal':lambda ev,pg:(game(ev,'u2'),go(ev,pg),ev("gdShow('t:hk')"),pg.wait_for_timeout(500)),
 'hilfe':lambda ev,pg:(game(ev,'u2'),go(ev,pg),ev("gdShow('t:hk');hlpT()"),pg.wait_for_timeout(500)),
 'bonusblatt':lambda ev,pg:(game(ev,'u1'),go(ev,pg),ev("const b=document.querySelector('#dock .bn');b&&b.click()"),pg.wait_for_timeout(500)),
 'replayereignisse':lambda ev,pg:(V['replay'](ev,pg),ev("rvSheet('ev')"),pg.wait_for_timeout(500)),
 'replayfunk':lambda ev,pg:(V['replay'](ev,pg),ev("rvSheet('fk')"),pg.wait_for_timeout(500)),
 'replayansicht':lambda ev,pg:(V['replay'](ev,pg),ev("rvSheet('an')"),pg.wait_for_timeout(500)),
 'endekopfgeld':lambda ev,pg:(game(ev,'u1','over',mode='bounty',extra="__T.games.K7QF.teams={1:{name:'Schattenkartell',col:0},2:{name:'Die Füchse',col:4}};__T.games.K7QF.winner='hunter';__T.games.K7QF.end=T;"),go(ev,pg)),
 'replayliste':lambda ev,pg:(ev("rlOpen&&rlOpen()"),pg.wait_for_timeout(800)),
 'briefing':lambda ev,pg:(game(ev,'u2'),go(ev,pg),ev("bfShow(true)"),pg.wait_for_timeout(600)),
 'festsetzenhunter':lambda ev,pg:(game(ev,'u1',extra="__T.games.K7QF.s.fs=true;"),go(ev,pg),ev("fsBtn()"),pg.wait_for_timeout(600)),
 'festgesetzt':lambda ev,pg:(game(ev,'u2',extra="__T.games.K7QF.s.fs=true;__T.games.K7QF.players.u1.lat=47.0702;__T.games.K7QF.players.u1.lng=15.4437;__T.games.K7QF.fz={u2:{h:'u1',t:T-9000}};"),go(ev,pg),ev("pos={lat:47.0703,lng:15.4438};lastFix=Date.now();window.fsAlarm=()=>{}"),pg.wait_for_timeout(1500)),
 'endezombie':lambda ev,pg:(game(ev,'u1','over',mode='zombie',extra="__T.games.K7QF.winner='hunter';__T.games.K7QF.end=T;"),go(ev,pg)),
 'zuschauerblatt':lambda ev,pg:(V['zuschauer'](ev,pg),ev("spOpen()"),pg.wait_for_timeout(600)),
 'ende':lambda ev,pg:(game(ev,'u2','over',extra="__T.games.K7QF.winner='hider';__T.games.K7QF.end=T;"),go(ev,pg)),
}
names=sys.argv[1:] or list(V)
for n in (names if __name__=='__main__' else []):
    with app(*((1280,720) if n=='replaypc' else (390,844))) as (pg,ev,errs):
        V[n](ev,pg);pg.wait_for_timeout(400);pg.screenshot(path=OUT+'/ansicht_'+n+'.png')
        print(n,'errors:',errs)
