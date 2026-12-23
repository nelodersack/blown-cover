# Durchsicht „klobig/umständlich“ (Manuel 24.12.): rendert alle Ansichten aus ansicht.py (+ einige Extra-Ansichten)
# in Handygröße und misst je Bildschirm: wie viel Höhe Blätter/Fenster/Dock bedecken, Knöpfe ab 52 px Höhe,
# breite Knöpfe mit kurzem Text, große Leerräume. Ausgabe: dev/out/sperrig/<name>.png + messung.json.
# Aufruf: MAP=1 python3 dev/design/sperrig.py [name …]
import sys,os,json;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from harness import app,OUT
import importlib.util
sp=importlib.util.spec_from_file_location('ans',os.path.join(os.path.dirname(__file__),'ansicht.py'));A=importlib.util.module_from_spec(sp);sys.argv_=sys.argv;sys.argv=[sys.argv[0],'__keine__'];
try:sp.loader.exec_module(A)
except KeyError:pass
sys.argv=sys.argv_
V=dict(A.V);g,go=A.game,A.go
def w(pg,ms=600):pg.wait_for_timeout(ms)
V.update({
 'einladen':lambda ev,pg:(g(ev,'u1','lobby'),go(ev,pg),ev("invOpen()"),w(pg)),
 'intro':lambda ev,pg:(ev("inOpen()"),w(pg,1500)),
 'meeting':lambda ev,pg:(g(ev,'u2'),go(ev,pg),ev("gdShow('t:m1')"),w(pg)),
 'deaddrop':lambda ev,pg:(g(ev,'u2'),go(ev,pg),ev("gdShow('t:d1')"),w(pg)),
 'neuerbonus':lambda ev,pg:(g(ev,'u1',extra="__T.games.K7QF.hb={u1:{c1:{t:T-5000,base:1}}};"),go(ev,pg),ev("gdShow('hk:c1')"),w(pg)),
 'hunterterminal':lambda ev,pg:(g(ev,'u1'),go(ev,pg),ev("gdShow('hh')"),w(pg)),
 'markermenue':lambda ev,pg:(g(ev,'u1'),go(ev,pg),ev("(()=>{const p=L.point(200,430);mkHold({latlng:map.containerPointToLatLng(p),containerPoint:p})})()"),w(pg)),
 'kompassmenue':lambda ev,pg:(g(ev,'u2'),go(ev,pg),ev("nbMenu()"),w(pg)),
 'lobbywert':lambda ev,pg:(g(ev,'u1','lobby'),go(ev,pg),ev("lobOpen('dur',1)"),w(pg,300),ev("const b=document.querySelector('.blatt.on button.mzc,.blatt.on button.mzi');b&&b.click()"),w(pg)),
 'chatleer':lambda ev,pg:(g(ev,'u2'),go(ev,pg),ev("chToggle(true)"),w(pg)),
 'aufgeben':lambda ev,pg:(g(ev,'u2'),go(ev,pg),ev("void giveUp()"),w(pg)),
 'replayliste':lambda ev,pg:(ev("rlOpen&&rlOpen()"),w(pg,800)),
})
MEAS=r"""(()=>{const H=innerHeight,W=innerWidth,o={cover:[],big:[],wide:[],gap:[]};
 const vis=e=>{const s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden'||+s.opacity===0)return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>0&&r.top<H};
 const nm=e=>(e.id?'#'+e.id:'')+(typeof e.className==='string'&&e.className?'.'+e.className.trim().split(/\s+/).join('.'):'')||e.tagName;
 const R=e=>{const r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)]};
 ['.blatt.on','#dock','#top','#full.on','#res','#bfd','#intro','#inbx','#wel','#dlg','.dlg','#fgm','#fa','#fz','#rvside'].forEach(s=>document.querySelectorAll(s).forEach(e=>{if(!vis(e))return;const r=e.getBoundingClientRect();const h=Math.min(H,r.bottom)-Math.max(0,r.top);if(h/H>.04)o.cover.push([nm(e),Math.round(h/H*100),R(e)])}));
 document.querySelectorAll('button,[role=button],.btn,a.btn').forEach(e=>{if(!vis(e)||e.closest('#pbw'))return;const r=e.getBoundingClientRect(),t=(e.textContent||e.getAttribute('aria-label')||'').trim().replace(/\s+/g,' ');
   if(r.height>=52)o.big.push([nm(e),t.slice(0,40),R(e)]);
   if(r.width>W*.7&&t.length<=14&&r.height>=40)o.wide.push([nm(e),t,R(e)])});
 return o})()"""
os.makedirs(OUT+'/sperrig',exist_ok=True)
names=sys.argv[1:] or [n for n in V if n not in('replaypc',)]
res={}
for n in names:
    try:
        with app(390,844) as (pg,ev,errs):
            V[n](ev,pg);w(pg,400);pg.screenshot(path=OUT+'/sperrig/'+n+'.png')
            res[n]=ev(MEAS);res[n]['err']=[e for e in errs if 'PE:' in e]
            print(n,'Abdeckung',[(c[0],c[1]) for c in res[n]['cover']],'große Knöpfe',len(res[n]['big']),res[n]['err'])
    except Exception as e:print(n,'FEHLER',str(e)[:200])
json.dump(res,open(OUT+'/sperrig/messung.json','w'),ensure_ascii=False,indent=1)
