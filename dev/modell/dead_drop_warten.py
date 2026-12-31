# Wie oft findet ein Dead Drop keinen Ort ≤ AOMAX (wartet)? Vorher (40 Orte) gegen nachher (400 Orte, Rand-Regel), gerechnet mit den Funktionen der App.
# Künstliches Straßennetz (alle ~70 m eine Straße), Hider zufällig in der Zone. Aufruf: python3 dev/modell/dead_drop_warten.py
import sys,os,json;D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path[:0]=[D]
from harness import app
JS="""JSON.stringify((()=>{const c={lat:47.07,lng:15.44},N=1e12,P=(x,y)=>({lat:c.lat+y/111320,lng:c.lng+x/75900}),out=[];
 for(const [r0,rMin,step] of [[800,350,50],[600,250,40],[1200,550,70]])for(const n of [2,4,7]){const g={c,startAt:N-4*6e4,s:{head:0,dur:30,r0,rMin,step,shrink:2}},R=Rad(g,N);let alt=0,neu=0,weit=0,sa=0,sn=0,k=0,nah=0;
  for(let z=0;z<12;z++){const v=[];for(let i=-r0;i<=r0;i+=70){const o=(Math.random()-.5)*30;for(let j=-r0;j<=r0;j+=25){v.push(P(i+o,j),P(j,i+o))}}const st=v.filter(p=>D(c,p)<=R-20),p40=pickSpaced(st,40,70),p400=pickSpaced(st,400,35);
   for(let q=0;q<25;q++){const us=randPts(c,R,n,30).map((p,i)=>({...p,u:i})),[a,b]=aoPairs(us,1).pairs[0],w=l=>Math.max(D(a,l),D(b,l));k++;
    LS.ms='0';const x=w(aoLoc(a,b,p40,c,aoR(g,N),[])[0]);LS.ms='1';const y=w(aoOrt(g,a,b,N,p400,[],true)[0]);alt+=x>400;neu+=y>400;sa+=x;sn+=y;if(D(a,b)>800)weit++;else if(y>400)nah++}}
  out.push([r0,n,Math.round(100*alt/k),Math.round(100*neu/k),Math.round(100*weit/k),Math.round(100*nah/k),Math.round(sa/k),Math.round(sn/k)])}
 return out})())"""
with app(390,844,page='probe/index.html',init="sessionStorage.pa='0'") as (pg,ev,errs):
    pg.wait_for_timeout(2500);print('Zone Hider | wartet vorher % · nachher % | Paar > 800 m % · Paar ≤ 800 m und wartet % | weitester Weg vorher · nachher')
    for z in json.loads(ev(JS)):print('%5d %3d | %3d · %3d | %3d · %3d | %d · %d m'%tuple(z))
