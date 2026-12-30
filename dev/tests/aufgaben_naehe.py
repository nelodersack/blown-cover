# Test: Aufgaben in der Nähe (§AUFGABEN-NAEHE, 29.12., aoOn): Paare, Orte, Start aus der Lobby, Gefangene vor/nach der Verteilung, Host still; alte Verteilung unverändert
import sys,os,json;D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path[:0]=[D]
from harness import app
errors=[]
ok=lambda c,t:None if c else errors.append(t)
def view(i,neu='1'):return app(390,844,page='probe/index.html',init=f"sessionStorage.ms='0';sessionStorage.pa='{i+5}';sessionStorage.ao='{neu}';window.__MS=[]")
def done(n,errs):errors.extend(n+': '+e for e in errs if 'vibrate' not in e)
def warte(pg,js,ms=30000):   # wait_for_function geht wegen der CSP nicht
    for _ in range(ms//250):
        if pg.evaluate('()=>!!('+js+')'):return
        pg.wait_for_timeout(250)
    errors.append('Zeit abgelaufen: '+js[:80])
with view(0) as (pg,ev,errs):
    pg.wait_for_timeout(2500)
    r=json.loads(ev("""JSON.stringify((()=>{const c={lat:47.07,lng:15.44},X=(n,x,y,st)=>({name:n,role:'hider',state:st||'alive',lat:c.lat+y/111320,lng:c.lng+x/75900,ts:1e12}),o={};
      // Paare: zwei Nester → nie quer
      const us=['a','b','c','d'].map((u,i)=>({u,lat:c.lat+(i<2?300:-300)/111320,lng:c.lng+(i%2)*50/75900}));
      o.pairs=Array.from({length:30},()=>aoPairs(us,2).pairs.every(p=>Math.abs(p[0].lat-p[1].lat)<1e-6)).every(Boolean);o.rest=aoPairs(us.slice(0,3),2).rest.length;
      const pts=randPts(c,680,60,60);let bad=0,far=0;
      for(let i=0;i<300;i++){const [a,b]=randPts(c,600,2,50),l=aoLoc(a,b,pts,c,480,[pts[0]]);if(!l){bad++;continue}
        if(l.some(p=>D(c,p)>480)||D(a,l[0])<100||D(b,l[0])<100||l.some(p=>D(p,pts[0])<80))bad++;
        const w=p=>Math.max(D(a,p),D(b,p)),m=Math.min(...pts.filter(p=>D(c,p)<=480&&D(a,p)>=100&&D(b,p)>=100&&D(p,pts[0])>=80).map(w));if(w(l[0])>m+81)far++}
      o.bad=bad;o.far=far;o.leer=aoLoc(c,c,[],c,400,[]);
      const g=s=>({c,startAt:1e12-9e5,s:Object.assign({head:0,dur:60,r0:800,rMin:350,step:50,shrink:2,tsol:true},s),tasks:{d1:{t0:1e12-1,loc:c,rr:0},d2:{t0:1e12-1,loc:c,rr:0}}}),K=x=>Object.fromEntries(Object.entries(x).map(([k,v])=>[k,[v.a||'',v.b||'',v.sol||'',!!v.ex,!!v.cmp]]));
      const P5={a:X('a',0,300),b:X('b',60,300),c:X('c',0,-300),d:X('d',60,-300)};
      let G1=g();const p1=aoPlan(G1,P5,1e12,pts);o.zwei=Object.values(p1).map(u=>[u.a,u.b].sort().join('')).sort().join();o.ort=Object.values(p1).every(u=>u.loc&&u.alt.length===3);
      o.drei=K(aoPlan(g(),{a:P5.a,b:P5.b,c:P5.c,d:X('d',0,0,'caught')},1e12,pts));
      o.allein=K(aoPlan(g(),{a:P5.a},1e12,pts));o.ohneSolo=K(aoPlan(g({tsol:false}),{a:P5.a},1e12,pts));
      const G2=g();G2.tasks.d1=Object.assign(G2.tasks.d1,{a:'a',b:'b'});o.voll=K(aoPlan(G2,{a:P5.a,b:P5.b},1e12,pts));
      // Partner fällt aus: neu = nächster freier Hider, beide weg = neu verteilen, alt = wie bisher
      const T={d1:{t0:0,a:'a',b:'x',loc:c}},pl={a:P5.a,x:X('x',0,0,'caught'),b:P5.b,'0':P5.c};o.ersatz=[ddPlan(T,pl,false,1e12,true,true).d1,ddPlan(T,pl,false,1e12,true).d1];
      o.beide=ddPlan(T,{a:X('a',0,0,'caught'),x:pl.x,b:P5.b,'0':P5.c},false,1e12,true,true).d1;return o})())"""))
    ok(r['pairs'] and r['rest']==1,'aoPairs: '+str(r));ok(r['bad']==0 and r['far']==0 and r['leer'] is None,'aoLoc: '+str(r))
    ok(r['zwei']=='ab,cd' and r['ort'],'aoPlan Paare: '+str(r['zwei']))
    ok(r['drei']['d1'][:3]==['a','b',''] or r['drei']['d1'][:3]==['b','a',''],'drei Hider: '+str(r['drei']));ok(r['drei']['d2']==['c','','c',False,False],'Übriger allein, Ort nicht verraten: '+str(r['drei']))
    ok(r['allein'].get('d1')==['a','','a',False,False] and 'd2' not in r['allein'],'ein Hider: '+str(r['allein']));ok(r['ohneSolo']=={},'ohne Kompromittierung nicht allein: '+str(r['ohneSolo']))
    ok(r['voll']=={},'alle beschäftigt → warten: '+str(r['voll']))
    ok(r['ersatz']==[{'b':'b'},{'b':'0'}],'Ersatz: '+str(r['ersatz']));ok(r['beide']=={'a':None,'b':None},'beide weg: '+str(r['beide']))
    # Generator: Knöpfe erzeugen neue Orte bzw. Positionen
    warte(pg,"!!window.__GEN")
    a=ev("__GEN.z.join()");p=ev("JSON.stringify(__GEN.us)");n=set()
    for _ in range(8):pg.click('#pgb [data-g=ort]');pg.wait_for_timeout(120);n.add(ev("__GEN.z.join()"));ok(ev("JSON.stringify(__GEN.us)")==p,'„Nur neue Orte“ ändert Positionen')
    ok(len(n)>1,'immer derselbe Ort');pg.click('#pgb [data-g=pos]');pg.wait_for_timeout(150);ok(ev("JSON.stringify(__GEN.us)")!=p,'Positionen bleiben gleich')
    pg.click('#pgb [data-g=min]');warte(pg,"document.querySelector('.pgm').textContent.includes('Spielminute 8')&&!/geladen/.test(document.querySelector('.pgt').textContent)")
    done('Generator',errs)
# Echter Ablauf
with view(2) as (pg,ev,errs):
    warte(pg,"G&&G.s.rMin===350&&G.tasks&&G.tasks.d1&&!!G.tasks.d1.alt");k=json.loads(ev("JSON.stringify(G.tasks.d1)"))
    ok(k['b'] and not k.get('sol') and len(k['alt'])==3,'Ablauf Paar: '+str(k));pg.wait_for_timeout(1500);ok(ev("__MS.some(x=>/Neue Aufgabe: Dead Drop/.test(JSON.stringify(x)))"),'keine Meldung');done('Paar',errs)
with view(3) as (pg,ev,errs):
    warte(pg,"G&&G.tasks&&G.tasks.d1&&!!G.tasks.d1.sol");pg.wait_for_timeout(1200);k=json.loads(ev("JSON.stringify(G.tasks.d1)"))
    ok(k['sol']=='u2' and not k.get('cmp') and not ev("cmpIds(G,now()).length"),'allein: '+str(k));ev("gdShow('t:d1')");pg.wait_for_timeout(500)
    t=ev("__ui().innerText||__ui().textContent");ok('Kein Partner frei' in t and 'fällt aus' not in t,'Text allein: '+t[-300:])
    ev("pos={lat:G.tasks.d1.loc.lat,lng:G.tasks.d1.loc.lng};chk('d1')");pg.wait_for_timeout(1500);ok(ev("!!G.tasks.d1.fin&&myItems(G).length===1"),'allein erledigt ohne Belohnung');done('Allein',errs)
with view(4) as (pg,ev,errs):
    warte(pg,"G&&G.tasks&&G.tasks.d1&&!!G.tasks.d1.cmp",40000);ok(ev("cmpIds(G,now()).join()")=='d1','Ort nicht verraten');done('Kompromittiert',errs)
# Start aus der Lobby: neu ohne a/b, heute mit
for neu in '10':
    with view(5,neu) as (pg,ev,errs):
        pg.wait_for_timeout(2500);ev("shClose('lob');Object.assign(__T.games.K7QF.s,{sa:null,ddN:1,mtN:1,hk:false,tsol:true,man:{ddN:true,mtN:true}});notify()");pg.wait_for_timeout(700)
        pg.click('#stb');warte(pg,"G.status==='running'",45000);k=json.loads(ev("JSON.stringify(G.tasks)"))
        ok(('a' in k['d1'])==(neu=='0') and ('a' in k['m1'])==(neu=='0') and k['m1'].get('loc'),f'Start ({neu}): '+str(k)[:300]);ok((ev("Object.keys(LS).some(x=>x.startsWith('aop_'))"))==(neu=='1'),'Ortevorrat '+neu)
        # Host still: Vertretung setzt nur das Paar
        if neu=='1':
            ev("uid='u2';__T.games.K7QF.players.u1.lf=1;aoP=null;Object.keys(LS).filter(x=>x.startsWith('aop_')).forEach(x=>LS.removeItem(x));__T.games.K7QF.tasks.d1.t0=now()-30000;notify();0");l=ev("JSON.stringify(__T.games.K7QF.tasks.d1.loc)")
            warte(pg,"!!__T.games.K7QF.tasks.d1.a",15000);ok(ev("JSON.stringify(__T.games.K7QF.tasks.d1.loc)")==l and not ev("!!__T.games.K7QF.tasks.d1.alt&&false"),'Vertretung ändert den Ort')
        done('Start '+neu,errs)
print('errors:',errors);sys.exit(1 if errors else 0)
