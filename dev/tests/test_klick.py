# Test (19.12.): Im Testmodus setzt ein Klick auf die Karte den eigenen Standort – in der Lobby und im Spiel.
# Nach dem Entfernen des Ziehpanels warf der Klick-Handler einen Fehler ($('panel') gab es nicht mehr), der Standort blieb stehen.
import sys,os;sys.path.insert(0,os.path.join(os.path.dirname(__file__),'..'));sys.argv=sys.argv[:1]
exec(open(os.path.join(os.path.dirname(__file__),'..','design','ansicht.py'),encoding='utf-8').read().split("names=sys.argv")[0])
for st in ['lobby','running']:
    with app(390,844) as (pg,ev,errs):
        assert ev("TEST")
        game(ev,'u1',st);go(ev,pg);pg.wait_for_timeout(1200)
        for i in range(2):
            p0=ev("JSON.stringify(pos)");pg.mouse.click(120+i*60,330);pg.wait_for_timeout(400);p1=ev("JSON.stringify(pos)")
            assert p0!=p1,(st,i,p0,p1)
        me=ev("JSON.stringify([__T.games.K7QF.players.u1.lat,pos.lat])");print(st,me)
        print('errors:',errs);assert not [e for e in errs if 'PE:' in e]
