# Test: Feedback 1 zum Design (19.12.): zweite Runde lässt sich starten (stEnd-Namensgleichheit), Markierung „von Hand“ fällt weg,
# sobald der Wert wieder dem Balancing entspricht, Zonengriff bleibt am Winkel und zeigt den Radius, Radare getrennt, roter Chat-Punkt,
# Kopfgeld ohne Teams-/Informanten-Chip (Informanten im Aufgaben-Blatt, Abhören/Störsender bei den Hunter-Boni), Statistik statt Ehrungen.
import sys,os;sys.path.insert(0,os.path.join(os.path.dirname(__file__),'..'));sys.argv=sys.argv[:1]
exec(open(os.path.join(os.path.dirname(__file__),'..','design','ansicht.py'),encoding='utf-8').read().split("names=sys.argv")[0])
with app(390,844) as (pg,ev,errs):
    game(ev,'u1','lobby');go(ev,pg)
    ev("window.mkPts=async(c,R,n)=>({pts:randPts(c,R,n,30,[])});window.chkGps=async()=>[]")
    # 5: Hand-Markierung verschwindet beim Balancing-Wert
    pg.wait_for_timeout(600);b=ev("balCalc(G.s,...Object.values(balRoster()),balK(G)).o.ping")
    ev("setS('ping',%d,10,900)"%(b+60));pg.wait_for_timeout(900);assert ev("!!(G.s.man||{}).ping"),'nicht markiert'
    ev("setS('ping',%d,10,900)"%b);pg.wait_for_timeout(900);assert not ev("!!(G.s.man||{}).ping") and 'Angepasst' not in ev("$('dock').innerText"),ev("JSON.stringify(G.s.man)")
    # 5b: zweimal hin und zurück innerhalb von 4 s (Entprellung darf das zweite Zurück nicht verschlucken)
    for i in range(2):
        ev("stp('imm',1)");pg.wait_for_timeout(400);ev("stp('imm',-1)");pg.wait_for_timeout(700)
    pg.wait_for_timeout(600);assert not ev("!!(G.s.man||{}).imm"),ev("JSON.stringify(G.s.man)")
    # 3: Zonengriff: Winkel bleibt, Radius in der Blase
    ev("const c=cm.getLatLng(),r=700;rm.fire('dragstart');rm.setLatLng(L.latLng(c.lat+r/111320,c.lng));rm.fire('drag')")
    assert ev("rm.getTooltip().getContent()")=='700 m',ev("rm.getTooltip().getContent()")
    ev("rm.fire('dragend')");pg.wait_for_timeout(900);assert ev("G.s.r0")==700
    a=ev("(()=>{const c=cm.getLatLng(),p=rm.getLatLng();return Math.round(Math.atan2(p.lat-c.lat,p.lng-c.lng)*180/Math.PI)})()");print('Winkel',a);assert 80<=a<=100
    # 6: Radare getrennt
    ev("__T.games.K7QF.s.ddN=0;__T.games.K7QF.s.mtN=0;__T.games.K7QF.s.man={ddN:true,mtN:true};__T.games.K7QF.s.hbT=20;notify();lobOpen('bon',1)");pg.wait_for_timeout(500)
    st=ev("[...document.querySelectorAll('#lob .mzi')].map(b=>b.querySelector('b').textContent+':'+(b.classList.contains('off')?'aus':'an'))");print(st)
    assert 'Hunter-Radar:aus' in st and 'Hider-Radar:an' in st
    # 7: roter Punkt
    ev("subGo(null);chUnread=2;chBadge&&chBadge()");pg.wait_for_timeout(200);assert ev("getComputedStyle($('cbn')).display")!='none' and ev("getComputedStyle($('cbn')).backgroundColor")!='rgba(0, 0, 0, 0)'
    # 9: zweite Runde startet
    ev("void st()");pg.wait_for_timeout(2500);assert ev("G.status")=='running' and not ev("stBusy")
    ev("__T.games.K7QF.status='over';__T.games.K7QF.winner='hider';notify()");pg.wait_for_timeout(800)
    assert 'Statistik' in ev("$('resb').innerText") or not ev("RP&&RP.snap")
    ev("newRound()");pg.wait_for_timeout(800);ev("Object.keys(__T.games.K7QF.players).forEach(k=>{delete __T.games.K7QF.players[k].w});notify()");pg.wait_for_timeout(600)
    ev("void st()");pg.wait_for_timeout(2500);assert ev("G.status")=='running','zweite Runde startet nicht'
    print('errors:',errs[:5]);assert not [e for e in errs if 'PE:' in e]
with app(390,844) as (pg,ev,errs):
    game(ev,'u1','lobby',mode='bounty',extra="__T.games.K7QF.teams={1:{name:'Schattenkartell',col:0},2:{name:'Die Füchse',col:4}};");go(ev,pg)
    t=ev("$('dock').innerText");assert ' Teams' not in t and 'Informant' not in t,t
    ev("ui.tks='hu';lobOpen('tasks',1)");pg.wait_for_timeout(300);assert 'Informanten' in ev("$('lob').innerText")
    ev("lobOpen('bon',1)");pg.wait_for_timeout(300);t=ev("$('lob').innerText");assert 'Abhören' in t and 'Störsender' in t
    print('errors:',errs[:5]);assert not [e for e in errs if 'PE:' in e]
