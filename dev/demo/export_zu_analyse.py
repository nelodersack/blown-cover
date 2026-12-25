"""Firebase-Export (Realtime DB → „JSON exportieren“ an der Wurzel) → Analyse-Datei wie „Analyse“ im Ergebnis, mit der App-eigenen anBuild.
Aufruf: python3 dev/demo/export_zu_analyse.py <export.json> <CODE> <ausgabeordner>
Danach Replay: python3 dev/demo/analyse_zu_replay.py <ausgabeordner> <analyse.json>"""
import os,sys,json,datetime
sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from harness import app
ex,code,out=sys.argv[1],sys.argv[2],sys.argv[3];os.makedirs(out,exist_ok=True)
d=json.load(open(ex,encoding='utf-8'));g=d['games'][code];an=d['analysis'][code]
with app() as (pg,ev,errs):
    pg.evaluate("""a=>{__T['.info']={connected:true};__T.games={};__T.games[a.c]=a.g;__T.rp={};__T.rp[a.c]=a.rp;notify();uid=a.g.host;pos={lat:a.g.c.lat,lng:a.g.c.lng};lastFix=Date.now()}""",
                {'c':code,'g':g,'rp':(d.get('rp') or {}).get(code) or {}})
    ev("join(%s)"%json.dumps(code));pg.wait_for_timeout(1500)
    txt=pg.evaluate("v=>anBuild(v)",an)
    st=datetime.datetime.fromtimestamp(g['startAt']/1000,datetime.timezone(datetime.timedelta(hours=1)))
    name='blowncover_analyse_%s_%s_r%d.json'%(st.strftime('%Y%m%d-%H%M'),code,g.get('rn') or 0)
    open(os.path.join(out,name),'w',encoding='utf-8').write(txt)
    o=json.loads(txt);print(name,'Protokolle',o['game']['receivedLogs'],'/',o['game']['expectedLogs'],'Spieler',len(o['players']),'Anomalien',len(o.get('anomalies') or []))
    print('errors:',errs)
