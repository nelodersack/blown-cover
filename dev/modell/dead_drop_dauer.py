# Wie lange soll ein Dead Drop in der Zone bleiben? Vergleicht feste Minuten, Prozent der Spielzeit und „so lange wie möglich“ (gestaffelt: längste Zeit, für die es noch einen Ort ≤ Grenze gibt).
# Zonen und Startzeiten aus dem Balancing der App, künstliches Straßennetz, Hider zufällig in der Zone. Aufruf: python3 dev/modell/dead_drop_dauer.py
import sys,os,json;D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path[:0]=[D]
from harness import app
JS="""JSON.stringify((()=>{LS.ms='1';const c={lat:47.07,lng:15.44},N=1e12,P=(x,y)=>({lat:c.lat+y/111320,lng:c.lng+x/75900}),out=[];
 for(const [H,X,dur] of [[1,2,30],[2,4,30],[4,7,30],[2,4,60],[4,9,60]]){const b=balCalc(Object.assign({},G.s,{dur,mode:'survive',sa:null}),H,X,2),o=b.o,ddT=Math.round(dur*.13),s={dur,head:o.head,r0:o.r0,rMin:o.rMin,step:o.step,shrink:o.shrink},g={c,s,startAt:N-(o.head+ddT)*6e4},rest=dur-ddT,R=Rad(g,N);
  const RR=m=>aoR(g,N,m),bleibt=p=>{const d=D(c,p);let m=0;while(m<rest&&d<=Rad(g,N+(m+.5)*6e4))m+=.5;return m};
  const fest=m=>(a,b,st)=>aoLoc(a,b,st,c,RR(Math.min(m,rest)),[]);
  const st_=(lim)=>(a,b,st)=>{const w=l=>Math.max(D(a,l),D(b,l));let best=null;for(let m=rest;m>=5;m--){const l=aoLoc(a,b,st,c,RR(m),[]);if(!l)continue;if(w(l[0])<=lim)return l;if(!best||w(l[0])<w(best[0]))best=l}return best};
  const V={'5 Min':fest(5),'8 Min':fest(8),'10 Min':fest(10),'15 Min':fest(15),'25 %':fest(dur*.25),'50 %':fest(dur*.5),'bis Ende':fest(rest),'gestaffelt 250':st_(250),'gestaffelt 300':st_(300),'gestaffelt 400':st_(400),'App (aoOrt)':(a,b,st)=>aoOrt(g,a,b,N,st,[])},A={};for(const k in V)A[k]={w:[],m:[]};
  for(let z=0;z<12;z++){const v=[];for(let i=-R;i<=R;i+=70){const q=(Math.random()-.5)*30;for(let j=-R;j<=R;j+=25)v.push(P(i+q,j),P(j,i+q))}const st=pickSpaced(v.filter(p=>D(c,p)<=R-20),400,35);
   for(let q=0;q<25;q++){const us=randPts(c,R,X,30).map((p,i)=>({...p,u:i})),[a,b]=aoPairs(us,1).pairs[0];for(const k in V){const l=V[k](a,b,st)[0];A[k].w.push(Math.max(D(a,l),D(b,l)));A[k].m.push(bleibt(l))}}}
  const pc=(l,f)=>Math.round(100*l.filter(f).length/l.length),av=l=>l.reduce((x,y)=>x+y,0)/l.length;
  out.push([`${H} Hunter/${X} Hider, ${dur} Min, Zone ${s.r0}→${s.rMin} m, Dead Drop Min ${ddT}, Rest ${rest} Min`,Object.keys(V).map(k=>[k,pc(A[k].w,x=>x>400),Math.round(av(A[k].w)),+av(A[k].m).toFixed(1),+Math.min(...A[k].m).toFixed(1),pc(A[k].m,x=>x>=rest)])])}
 return out})())"""
with app(390,844,page='probe/index.html',init="sessionStorage.pa='0'") as (pg,ev,errs):
    pg.wait_for_timeout(2500)
    for t,z in json.loads(ev(JS)):
        print('\n'+t);print('%-15s %7s %9s %12s %9s %9s'%('Regel','>400 m','Weg Ø','in Zone Ø','kürzeste','bis Ende'))
        for k,a,w,m,mn,e in z:print('%-15s %6d%% %7d m %8.1f Min %5.1f Min %7d%%'%(k,a,w,m,mn,e))
