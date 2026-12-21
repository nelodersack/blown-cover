# Test: die laufende Replay-Aufnahme wird lokal gesichert und nach einem Neuladen wiederhergestellt (rpKeep/rpInit).
# Bis 21.12. hieß die Sicherung wie das Speichern der Replay-Datei (rpSave) und wurde von ihr überschrieben – es wurde nie gesichert.
import sys,os;sys.path.insert(0,os.path.join(os.path.dirname(__file__),'..'));sys.argv=sys.argv[:1]
exec(open(os.path.join(os.path.dirname(__file__),'..','design','ansicht.py'),encoding='utf-8').read().split("names=sys.argv")[0])
with app(390,844) as (pg,ev,errs):
    game(ev,'u1','running');go(ev,pg);pg.wait_for_timeout(800)
    ev("rpInit();RP.own.push([now(),47.07,15.44,5]);rpKeep()")
    k=ev("RP.k");assert ev("!!LS[%r]"%k),'nicht gesichert'
    n=ev("RP.own.length");ev("RP=null;rpInit()")
    assert ev("RP.own.length")==n and n>=1,('nicht wiederhergestellt',n,ev("RP.own.length"))
    assert ev("typeof rpSave")=='function' and ev("rpSave.length")==2,'Datei-Speichern fehlt'
    print('errors:',errs[:5]);assert not [e for e in errs if 'PE:' in e]
