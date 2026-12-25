# Test (25.12.): Das ⋯-Menü im Ergebnis (Als Datei · Analyse · Verlassen) liegt über dem Ergebnis-Vollbild.
# Vorher hatte #fgm z-index 1300, #res 2000 → Menü unsichtbar hinter dem Ergebnis, „die drei Punkte tun nichts“.
import sys,os;sys.path.insert(0,os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from harness import app
with app() as (pg,ev,errs):
    ev("""(()=>{__T['.info']={connected:true};notify();const T=Date.now();
      __T.games={EM5Q:{host:'u1',status:'lobby',rn:0,c:{lat:47.07,lng:15.44},s:Object.assign(preOf(30),{mode:'survive',dur:30,ddN:0,mtN:0,shOn:false,hk:false,an:true}),
      players:{u1:{name:'Anna',role:'hunter',state:'alive',j:1,col:0,lat:47.0700,lng:15.4400,ts:T},u2:{name:'Lena',role:'hider',state:'alive',j:2,col:1,lat:47.0705,lng:15.4405,ts:T}}}};
      uid='u1';pos={lat:47.0700,lng:15.4400};lastFix=Date.now()})()""")
    ev("join('EM5Q')");pg.wait_for_timeout(800)
    ev("window.mkPts=async(c,R,n)=>({pts:randPts(c,R,n,30,[])});window.chkGps=async()=>[]")
    ev("void st()");pg.wait_for_timeout(2500);assert ev("G.status")=='running'
    ev("__T.games.EM5Q.status='over';__T.games.EM5Q.winner='hider';notify()");pg.wait_for_timeout(1500)
    assert ev("getComputedStyle(document.getElementById('res')).display")!='none','Ergebnis nicht offen'
    b=ev("(()=>{const b=document.querySelector('#res [aria-label=\"Weitere Aktionen\"]');if(!b)return null;b.click();return 1})()")
    if b is None: print('(kein ⋯-Knopf: klOn aus)')
    else:
        pg.wait_for_timeout(600)
        r=ev("""(()=>{const m=document.getElementById('fgm');if(!m)return 'kein Menü';const bs=[...m.querySelectorAll('button')];
          const a=bs.find(x=>/Analyse/.test(x.textContent));if(!a)return 'kein Analyse-Eintrag: '+bs.map(x=>x.textContent).join('|');
          const q=a.getBoundingClientRect(),e=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);return m.contains(e)?'ok':'verdeckt von '+(e&&(e.id||e.className))})()""")
        print('Menü:',r);assert r=='ok',r
        pg.screenshot(path='dev/out/ergebnis_menue.png')
    print('errors:',errs)
    assert not errs
