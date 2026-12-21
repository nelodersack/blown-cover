# Test: Lobby – beim Ziehen der Zonenmitte fährt die ganze Zone (Kreis, Mindestzone, Maske) mit, der Radius-Griff ist solange
# ausgeblendet und sitzt danach wieder am Rand; der Radius bleibt gleich (Manuel 21.12.: Griff wurde mitgezogen, Zone blieb stehen).
import sys,os;sys.path.insert(0,os.path.join(os.path.dirname(__file__),'..'));sys.argv=sys.argv[:1]
exec(open(os.path.join(os.path.dirname(__file__),'..','design','ansicht.py'),encoding='utf-8').read().split("names=sys.argv")[0])
with app(390,844) as (pg,ev,errs):
    game(ev,'u1','lobby');go(ev,pg);pg.wait_for_timeout(800)
    r0=ev("G.s.r0");c=ev("[G.c.lat,G.c.lng]")
    ev("cm.fire('dragstart');cm.setLatLng(L.latLng(%f,%f));cm.fire('drag')"%(c[0]+0.002,c[1]+0.002))
    zc=ev("[ZA.ref.z.getLatLng().lat,ZA.ref.z.getLatLng().lng]");mn=ev("ZA.mn?[ZA.mn.getLatLng().lat,ZA.mn.getLatLng().lng]:null")
    assert abs(zc[0]-c[0]-0.002)<1e-9 and abs(zc[1]-c[1]-0.002)<1e-9,('Zone fährt nicht mit',zc,c)
    assert mn and abs(mn[0]-zc[0])<1e-9,('Mindestzone fährt nicht mit',mn)
    assert ev("rm.options.opacity")==0,'Griff während des Ziehens sichtbar'
    ev("cm.fire('dragend')");pg.wait_for_timeout(900)
    assert abs(ev("G.c.lat")-c[0]-0.002)<1e-9 and ev("G.s.r0")==r0,('Mitte/Radius',ev("G.c.lat"),ev("G.s.r0"),r0)
    d=ev("map.distance(cm.getLatLng(),rm.getLatLng())");assert abs(d-r0)<2 and ev("rm.options.opacity")==1,('Griff nicht am Rand',d,r0)
    assert ev("cm.options.zIndexOffset")>ev("rm.options.zIndexOffset"),'Mitte muss über dem Griff liegen'
    print('errors:',errs[:5]);assert not [e for e in errs if 'PE:' in e]
