# Test: Feedback 2 zum Design (19.12.): Startknopf ohne Spielerzahl, Aufgabenknopf ohne Entfernung, Rolle bleibt bei Schutz im Dock,
# Kopfgeld: Aufgaben Hider|Hunter (Informant), Boni-Zähler mit Abhören/Störsender, ausgegraut ohne Informanten, Informant schon vor
# dem Hingehen im Dock, abgehörte Hunter pulsieren dreieckig; Ergebnis: alle dürfen sofort zur Lobby; „Alle Spieler“ als Liste.
import sys,os;sys.path.insert(0,os.path.join(os.path.dirname(__file__),'..'));sys.argv=sys.argv[:1]
exec(open(os.path.join(os.path.dirname(__file__),'..','design','ansicht.py'),encoding='utf-8').read().split("names=sys.argv")[0])
with app(390,844) as (pg,ev,errs):
    game(ev,'u1','lobby');go(ev,pg)
    t=ev("$('stb').innerText");assert 'Spieler' not in t,t
    print('errors:',errs);assert not [e for e in errs if 'PE:' in e]
with app(390,844) as (pg,ev,errs):
    # Hider am Safehouse: Knopf ohne Entfernung; geschützt: Rolle bleibt
    game(ev,'u2',extra="__T.games.K7QF.players.u2.lat=47.0690;__T.games.K7QF.players.u2.lng=15.4390;");go(ev,pg)
    d=ev("$('dock').innerText");print(d.replace('\n',' | '));assert 'Safehouse' in d and ' m' not in d.split('Safehouse')[1][:12]
    ev("__T.games.K7QF.players.u2.immUntil=Date.now()+90000;notify()");pg.wait_for_timeout(1300)
    d=ev("document.querySelector('#dock .st b').innerText");print(d);assert d.startswith('Hider ·'),d
    print('errors:',errs);assert not [e for e in errs if 'PE:' in e]
with app(390,844) as (pg,ev,errs):
    game(ev,'u1','lobby',mode='bounty',extra="__T.games.K7QF.teams={1:{name:'Schattenkartell',col:0},2:{name:'Die Füchse',col:4}};");go(ev,pg)
    n1=int(ev("[...document.querySelectorAll('#dock .chip')].map(b=>b.innerText).find(x=>/Boni/.test(x))").split()[0])
    ev("lobOpen('tasks',1)");pg.wait_for_timeout(300);assert ev("!!document.querySelector('#lob .tabs2.tks')")
    ev("ui.tks='hu';panel(1)");pg.wait_for_timeout(300);t=ev("$('lob').innerText");assert 'Informant' in t and ev("!!document.querySelector('#lob .infh svg')"),t
    ev("__T.games.K7QF.s.inf=false;notify()");pg.wait_for_timeout(600)
    n2=int(ev("[...document.querySelectorAll('#dock .chip')].map(b=>b.innerText).find(x=>/Boni/.test(x))").split()[0]);print('Boni',n1,n2);assert n1-n2==2
    ev("lobOpen('bon',1)");pg.wait_for_timeout(300)
    st=ev("[...document.querySelectorAll('#lob .mzi')].map(b=>b.querySelector('b').textContent+':'+(b.classList.contains('off')?'aus':'an'))");print(st)
    assert 'Abhören:aus' in st and 'Störsender:aus' in st
    print('errors:',errs);assert not [e for e in errs if 'PE:' in e]
with app(390,844) as (pg,ev,errs):
    game(ev,'u1',mode='bounty',extra="__T.games.K7QF.teams={1:{name:'Schattenkartell',col:0},2:{name:'Die Füchse',col:4}};__T.games.K7QF.s.inf=true;__T.inf={K7QF:{1:{t:T-5000,lat:47.0760,lng:15.4460}}};");go(ev,pg)
    assert ev("!!document.querySelector('#dock .bn[aria-label=Informant]')"),ev("$('dock').innerHTML.slice(0,400)")
    ev("gdShow('if:1')");pg.wait_for_timeout(300);t=ev("__ui().innerText");assert 'noch' in t and 'Auf der Karte zeigen' in t,t[-300:]
    ev("gdClose()");ev("__T.inf.K7QF[1]=Object.assign(__T.inf.K7QF[1],{by:'u1',tm:1,b:'ab',u:now()});notify()");pg.wait_for_timeout(1300)
    assert ev("!!document.querySelector('.mkw.huab')"),'abgehörter Hunter pulsiert nicht'
    print('errors:',errs);assert not [e for e in errs if 'PE:' in e]
with app(390,844) as (pg,ev,errs):
    game(ev,'u2','over',extra="__T.games.K7QF.winner='hider';__T.games.K7QF.end=T;");go(ev,pg)
    assert 'Zur Lobby' in ev("$('resb').innerText")
    ev("resAll()");pg.wait_for_timeout(400);assert ev("document.querySelectorAll('#resall2 .rpn').length")>=6
    ev("newRound()");pg.wait_for_timeout(900);assert ev("G.status")=='lobby' and not ev("!!P().u2.w") and ev("!!P().u1.w")
    print('errors:',errs);assert not [e for e in errs if 'PE:' in e]
