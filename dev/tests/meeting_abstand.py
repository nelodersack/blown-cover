# Test: Meeting-Abstand + Host-Vertretung (30.12., msOn): Partner ≥ 150 m, warten statt fester Ort, zwei Hider ohne Regel, Ersatzpartner, Balancing, genau eine Vertretung samt Ort
import sys,os,json;D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path[:0]=[D]
from harness import app
errors=[]
ok=lambda c,t:None if c else errors.append(t)
def view(i,neu='1'):return app(390,844,page='probe/index.html',init=f"sessionStorage.pa='{i}';sessionStorage.ms='{neu}';sessionStorage.ao='1';window.__MS=[]")
def done(n,errs):errors.extend(n+': '+e for e in errs if 'vibrate' not in e)
def warte(pg,js,ms=30000):
    for _ in range(ms//250):
        if pg.evaluate('()=>!!('+js+')'):return True
        pg.wait_for_timeout(250)
    errors.append('Zeit abgelaufen: '+js[:90])
R="""JSON.stringify((()=>{const c={lat:47.07,lng:15.44},N=1e12,X=(x,y,st,o)=>Object.assign({role:'hider',state:st||'alive',lat:c.lat+y/111320,lng:c.lng+x/75900,ts:N},o),pts=randPts(c,600,60,60),o={};
  const g=(k,s,dur)=>({c,startAt:N-9e5,s:Object.assign({head:0,dur:dur||60,r0:800,rMin:350,step:50,shrink:2,tsol:true,mode:'survive'},s),tasks:k||{m1:{t0:N-1,loc:c,rr:0}}}),A=(pl,...a)=>{const G_=g(...a);return aoPlan(G_,pl,N,pts)},W=u=>u&&[u.a||'',u.b||'',u.sol||'',!!u.ex];
  const duo={a:X(0,0),b:X(20,0)},T=X(0,300),z=X(0,0,'caught');
  o.dritter=Array.from({length:20},()=>W(A({...duo,t:T}).m1).slice(0,2).sort().join('')).filter((x,i,l)=>l.indexOf(x)===i);
  o.wartet=A({...duo,z});o.zwei=W(A(duo).m1);o.allein=W(A({a:duo.a,z,y:z}).m1);o.ende=W(A({...duo,z},undefined,{},16).m1);
  o.beschaeftigt=A({a:X(0,0),b:X(300,0),t:T},{d1:{t0:0,a:'b',b:'t',loc:c},m1:{t0:N-1,loc:c}});
  const b=A({a:X(0,0),b:X(20,0),t:X(0,300),v:X(20,300)},{d1:{t0:N-1,loc:c},m1:{t0:N-1,loc:c}});o.beide=[W(b.d1),b.m1||null];
  o.alt=X(0,300,'alive',{ts:N-3e5});o.ohneSignal=A({...duo,t:o.alt});
  // Ersatz: nächster ab 150 m; gibt es nur den nahen → allein, Ort verraten (Partner gefangen)
  const Tk={m1:{t0:0,a:'a',b:'z',loc:c}};o.ersatz=ddPlan(Tk,{a:duo.a,b:duo.b,t:T,z},false,N,true,true).m1;o.nurNah=ddPlan(Tk,{a:duo.a,b:duo.b,z},false,N,true,true).m1;
  const dp=X(0,0),Td={d1:{t0:0,a:'a',b:'z',dep:5,loc:c}};o.selbst=[ddPlan(Td,{a:dp,b:T,z},false,N,true,true).d1,ddPlan(Td,{a:dp,z},false,N,true,true).d1];
  o.dd=ddPlan({d1:{t0:0,a:'a',b:'z',loc:c}},{a:duo.a,b:duo.b,z},false,N,true,true).d1;
  const F=(x,ago,zwei)=>Object.values(A(Object.assign({a:X(0,-x/2),b:X(0,x/2)},zwei?{}:{y:X(0,0,'alive',{ts:N-3e5})}),{d1:{t0:N-(ago||1),loc:c}})).map(u=>[Math.round(Math.max(D(u.loc,X(0,-x/2)),D(u.loc,X(0,x/2)))),!!u.b]);o.max=[F(1100),F(1100,3e5+1),F(400),F(1100,0,1)];
  o.vt=[aoVt({h:X(0,0),c:X(0,0),b:X(0,0,'alive',{ts:N-6e4}),d:X(0,0)},'h',N),aoVt({h:X(0,0),a:X(0,0,'alive',{role:'spec'})},'h',N)||null];
  o.bal=[2,3,4,7].map(x=>{ui.balRoll=null;const r=balCalc(G.s,1,x,2);return[x,r.dd,r.mt]});return o})())"""
with view(0) as (pg,ev,errs):
    warte(pg,'!!window.__GENM');r=json.loads(ev(R))
    ok(set(r['dritter'])<={'at','bt'},'Duo getrennt: '+str(r['dritter']));ok(r['wartet']=={},'warten: '+str(r['wartet']));ok(sorted(r['zwei'][:2])==['a','b'],'zwei Hider wie gehabt: '+str(r['zwei']))
    ok(r['allein']==['a','','a',False],'letzter allein: '+str(r['allein']));ok(r['ende']==['','','',True],'verfällt 4 Min vor Schluss: '+str(r['ende']));ok(r['beschaeftigt']=={},'nie fester Ort, solange andere frei laufen: '+str(r['beschaeftigt']))
    ok(r['beide'][0][0] and r['beide'][0][1] and r['beide'][1] is None,'Dead Drop nah, Meeting wartet: '+str(r['beide']));ok(r['ohneSignal']=={},'ohne Signal: '+str(r['ohneSignal']))
    ok(r['ersatz']=={'b':'t','p':None},'Ersatz: '+str(r['ersatz']));ok(r['nurNah']=={'sol':'a','cmp':True},'Ersatz nur nah: '+str(r['nurNah']));ok(r['dd']=={'b':'b'},'Dead Drop unverändert: '+str(r['dd']))
    ok(all(x and x[0][1] for x in r['max']),'Dead Drop wartet nie: '+str(r['max']));ok(r['max'][0][0][0]<700 and r['max'][2][0][0]<=400,'Dead Drop Abstand: '+str(r['max']))
    o=json.loads(ev("""JSON.stringify((()=>{const c={lat:47.07,lng:15.44},N=1e12,g={c,startAt:N-24e4,s:{head:0,dur:30,r0:700,rMin:300,step:50,shrink:2}},pts=randPts(c,680,400,30),P=(x,y)=>({lat:c.lat+y/111320,lng:c.lng+x/75900}),q=[];
      for(let i=0;i<60;i++){const w=Math.random()*6.28,r=Math.random()*550,a=P(r*Math.cos(w),r*Math.sin(w)),b=P(r*Math.cos(w)+80,r*Math.sin(w)+60),l=aoOrt(g,a,b,N,pts,[])[0];q.push([Math.max(D(a,l),D(b,l)),Math.min(D(a,l),D(b,l)),D(c,l)])}return[Math.max(...q.map(x=>x[0])),Math.min(...q.map(x=>x[1])),q.filter(x=>x[2]<=300).length]})())"""))
    ok(o[0]<=400 and o[1]>=100 and o[2]>=55,'Ort bleibt lange in der Zone: '+str(o))
    ok(r['selbst'][0]=={'b':'b'} and r['selbst'][1].get('fin') and 'b' not in r['selbst'][1],'Ableger wird nie sein eigener Abholer: '+str(r['selbst']))
    ok(r['vt']==['c',None],'Vertretung: '+str(r['vt']));ok(r['bal'][0]==[2,1,0] and r['bal'][1][1]+r['bal'][1][2]==1 and all(x[1] and x[2] for x in r['bal'][2:]),'Balancing: '+str(r['bal']))
    for _ in range(40):pg.click('#pgb [data-g=pos]')
    ok(ev('__GENM.duo')==0,'Generator gibt dem Duo das Meeting');done('Generator',errs)
with view(0,'0') as (pg,ev,errs):
    warte(pg,'!!window.__GENM');[pg.click('#pgb [data-g=pos]') for _ in range(10)];ok(ev('__GENM.duo')>8,'Heute: Duo bekommt das Meeting');done('Generator heute',errs)
with view(1) as (pg,ev,errs):
    warte(pg,"G&&G.s.rMin===350&&G.tasks&&G.tasks.m1&&!!G.tasks.m1.a");k=json.loads(ev("JSON.stringify(G.tasks.m1)"));ok({k['a'],k['b']}!={'u2','u3'} and not k.get('sol'),'Ablauf: '+str(k));done('Ablauf',errs)
with view(2) as (pg,ev,errs):
    warte(pg,"G&&G.s.rMin===350&&G.tasks&&G.tasks.m1&&now()>G.tasks.m1.t0+3000");ok(not ev("!!(G.tasks.m1.a||G.tasks.m1.sol||G.tasks.m1.ex)"),'Duo bekommt es sofort');warte(pg,"!!G.tasks.m1.b");ok(ev("[G.tasks.m1.a,G.tasks.m1.b].sort().join()")=='u2,u3','nach dem Trennen');done('Warten',errs)
with view(3) as (pg,ev,errs):
    warte(pg,"G&&G.s.rMin===350&&G.tasks&&G.tasks.d1&&!!G.tasks.d1.b");ok(ev("G.host==='u1'&&uid==='u2'&&G.tasks.d1.alt&&G.tasks.d1.alt.length===3"),'Vertretung setzt den Ort: '+ev("JSON.stringify(G.tasks.d1)"))
    n=json.loads(ev("""JSON.stringify((()=>{const p=P(),k=[lastAck,wrOld],ts={};for(const u in p)ts[u]=p[u].ts;const o=[];wrOld=0;lastAck=Date.now();o.push(aoNetz());lastAck=0;for(const u in p)p[u].ts=now()-20000;p[uid].ts=now();o.push(aoNetz());
      p.u3.ts=now();o.push(aoNetz());wrOld=Date.now()-9000;lastAck=Date.now();o.push(aoNetz());[lastAck,wrOld]=k;for(const u in p)p[u].ts=ts[u];return o})())"""));ok(n==[True,False,True,False],'nur mit frischer Verbindung verteilen: '+str(n))
    # DB lehnt Orte ab (alte Regeln) → nur das Paar
    ev("""(()=>{const o=db.ref.bind(db);db.ref=p=>{const r=o(p);if(/tasks\\/d1$/.test(p)){const u=r.update.bind(r);r.update=x=>x.loc?Promise.reject(new Error('permission_denied')):u(x)}return r};const k=__T.games.K7QF.tasks.d1;window.__l=JSON.stringify(k.loc);['a','b','alt'].forEach(x=>delete k[x]);notify()})()""")
    warte(pg,"!!__T.games.K7QF.tasks.d1.b");ok(ev("JSON.stringify(__T.games.K7QF.tasks.d1.loc)===__l"),'Rückfall ohne Ort');done('Vertretung',errs)
with view(4) as (pg,ev,errs):
    W=lambda:json.loads(ev("JSON.stringify([G.s.ddN||0,G.s.mtN||0])"))
    pg.wait_for_timeout(5000);ok(W()==[1,0],'Lobby zwei Hider: '+str(W()));ev("setS('mtN',1,0,9)");pg.wait_for_timeout(2500);ok(W()==[0,1],'Meeting von Hand: '+str(W()))
    ev("setS('mtN',0,0,9)");pg.wait_for_timeout(6000);ok(W()==[1,0] and not ev("(G.s.man||{}).mtN"),'Meeting wieder aus: '+str(W()));done('Lobby',errs)
print('errors:',errors);sys.exit(1 if errors else 0)
