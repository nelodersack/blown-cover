// Spieler-Bot für die Generalprobe: läuft in jeder Seite, spielt mit den echten App-Funktionen (wie Knöpfe es täten).
// Steuerung von außen: window.__BOT = {an:true, tempo:m/s} ; Protokoll in window.__BL (Aktionen), Fehler über die Seite.
(()=>{
const BL=window.__BL=[];const log=(...a)=>{BL.push([Date.now(),a.join(' ')]);if(BL.length>400)BL.shift()};
const M=111320,ll=(p,dx,dy)=>({lat:p.lat+dy/M,lng:p.lng+dx/(M*Math.cos(p.lat*Math.PI/180))});
const dist=(a,b)=>{const dy=(a.lat-b.lat)*M,dx=(a.lng-b.lng)*M*Math.cos(a.lat*Math.PI/180);return Math.hypot(dx,dy)};
let ziel=null,zielT=0,stehBis=0,lastT=0,okBis=null,boniT=0,hkT=0,fsT=0;
window.__BOT=window.__BOT||{an:false,tempo:2.2};
const rnd=(a,b)=>a+Math.random()*(b-a);
function step(){const B=window.__BOT;if(!B.an||typeof G==='undefined'||!G||!code||typeof uid==='undefined')return;
  const t=now(),me=(G.players||{})[uid];if(!me||me.role==='spec')return;
  const dt=lastT?Math.min(60,(Date.now()-lastT)/1000):0;lastT=Date.now();
  if(G.status!=='running'){if(pos&&G.status==='lobby'&&Date.now()>(window.__lw||0)){window.__lw=Date.now()+3000;lastFix=Date.now();try{write(1)}catch(e){}}return}
  if(!pos)pos={lat:me.lat||G.c.lat,lng:me.lng||G.c.lng};
  const R=Rad(G,t),c=G.c,P_=P(),hunter=me.role==='hunter';
  if(window.__rolle!==me.role){if(window.__rolle)log('Rolle',me.role);window.__rolle=me.role}
  // --- Hider: Fangmeldung beantworten (90 % ehrlich „ja“)
  const cq=(G.catches||{})[uid];
  if(!hunter&&cq&&cq.status==='pending'){if(okBis==null)okBis=Date.now()+rnd(3000,15000);if(Date.now()>okBis){okBis=null;if(Math.random()<.9){log('ok');ok()}else{log('nein');no()}}}
  // --- Festgesetzt: stehen bleiben
  try{if(!hunter&&typeof FSH!=='undefined'&&FSH&&FSH.t&&t-FSH.t<60000&&stehBis<Date.now()){log('fsStand');try{fsStand()}catch(e){}stehBis=Date.now()+15000}}catch(e){}
  if(me.state!=='alive'){if(!(hunter&&me.zt))return}
  if(hunter&&t<rs(G)){lastFix=Date.now();if(Date.now()>(window.__lw||0)){window.__lw=Date.now()+5000;try{write(1)}catch(e){}}return}   // Vorsprung: Hunter warten (die App zeigt vorher keinen Fang-Knopf)
  // --- Ziel wählen
  if(hunter&&!(typeof zLock==='function'&&zLock(G,uid))){let best=null,bd=1e9;
    // Hunter wissen nur, was die App zeigt: letzter Ping (lk), Extra-Ping, Live-Ortung; echte Position nur in Sichtweite (40 m)
    const kn=Object.assign({},typeof lk==='object'?lk:{},(xping&&xping.pts)||{});
    for(const [k,p] of Object.entries(P_))if(p.role==='hider'&&p.state==='alive'&&p.lat){const sicht=dist(pos,p)<30||((G.live||{})[k]||{})[uid];
      const q=sicht?p:kn[k];if(!q||q.lat==null)continue;const d=dist(pos,q);if(d<bd){bd=d;best=[k,sicht?p:{lat:q.lat,lng:q.lng,name:p.name,alt:1}]}}
    if(best&&best[1].alt&&bd<15){delete lk[best[0]];best=null}   // am letzten Ping angekommen, niemand da
    if(!best&&(!ziel||Date.now()>zielT||dist(pos,ziel)<10)){const a=rnd(0,6.283),r=Math.sqrt(Math.random())*R*.7;ziel=ll(c,Math.cos(a)*r,Math.sin(a)*r);zielT=Date.now()+rnd(20000,60000)}
    if(best&&best[1].alt)ziel={lat:best[1].lat,lng:best[1].lng};
    else if(best){ziel={lat:best[1].lat,lng:best[1].lng};
      if(bd<9&&!((G.catches||{})[best[0]]&&G.catches[best[0]].status==='pending')&&Date.now()>(window.__rqT||0)){window.__rqT=Date.now()+4000;log('rq',best[1].name);cc();rq(best[0])}
      else if(G.s.fs&&bd<25&&bd>=9&&Date.now()>fsT&&Math.random()<.02){fsT=Date.now()+60000;log('fsGo',best[1].name);try{fsGo(best[0])}catch(e){log('fsGo-Fehler',e.message)}}}}
  else if(!hunter){const mt=(typeof myTk==='function'?myTk(G,t):[]);let tz=null;
    for(const x of mt){const id=x.replace(/[abxs]$/,''),k=(G.tasks||{})[id];if(!k||k.fin||k.ex||id==='ev'&&false)continue;
      if(/^d/.test(id)&&(k.sol?k.sol!==uid:(k.a===uid?k.dep:k.pick)))continue;          // Dead Drop: eigener Teil schon erledigt
      if(/^m/.test(id)&&k.sol&&k.sol!==uid)continue;
      if(id==='sh'&&((me.used||{}).sh||(k.in||{})[uid]||Object.keys(k.in||{}).length>=2||uid.charCodeAt(uid.length-1)%3!==1))continue;   // Safehouse: nur jeder dritte Hider, nur einmal
      const l=k.loc||(k.lat!=null?k:null);if(l&&l.lat!=null){tz=[id,l];break}}
    if(!tz&&G.tasks&&G.tasks.hk&&G.tasks.hk.loc&&t>=G.tasks.hk.t0&&!G.tasks.hk.res&&(uid.charCodeAt(uid.length-1)%3===0))tz=['hk',G.tasks.hk.loc];
    let fl=null;for(const p of Object.values(P_))if(p.role==='hunter'&&p.lat&&dist(pos,p)<60)fl=p;
    if(fl&&Math.random()<.85){const dx=(pos.lng-fl.lng)*M*Math.cos(pos.lat*Math.PI/180),dy=(pos.lat-fl.lat)*M,n=Math.hypot(dx,dy)||1;let z=ll(pos,dx/n*60,dy/n*60);
      if(dist(c,z)>R*.9){const a=Math.atan2(dy,dx)+(Math.random()<.5?1.4:-1.4);z=ll(pos,Math.cos(a)*60,Math.sin(a)*60)}ziel=z;zielT=Date.now()+8000;tz=null}
    else if(tz){ziel=tz[1];if(dist(pos,tz[1])<25){if(tz[0]==='hk'){if(Date.now()>hkT){hkT=Date.now()+8000;log('hkJoin');try{hkJoin()}catch(e){log('hk-Fehler',e.message)}}}
        else if(Date.now()>(window.__chkT||0)){window.__chkT=Date.now()+5000;const id=tz[0],k=G.tasks[id];
          try{if(/^m/.test(id)&&!k.sol){const my=(k.p||{})[uid]||{};if(!my.c&&bonOn(G)){log('mtChoice',id);mtChoice(id,k.a===uid?'bm':'rad')}else if(!my.ok){log('mtConfirm',id);mtConfirm(id)}}
            else{log('chk',id);chk(id)}}catch(e){log('chk-Fehler',e.message)}}}}
    else if(!ziel||Date.now()>zielT||dist(c,ziel)>R*.85){const a=rnd(0,6.283),r=Math.sqrt(Math.random())*R*.7;ziel=ll(c,Math.cos(a)*r,Math.sin(a)*r);zielT=Date.now()+rnd(20000,60000)}}
  // --- Kopfgeld-Extras: Informanten holen/einsetzen, Marker setzen, Teamchat (window.__BOT.extra)
  if(B.extra&&hunter&&typeof INF==='object'&&bty(G)){
    for(const [n,x] of Object.entries(INF)){if(!x)continue;
      if(x.by===uid&&!x.b&&Date.now()>(window.__ip||0)){window.__ip=Date.now()+5000;const b=(+n)%2?'st':'ab';/* abwechselnd, damit beide Arten vorkommen */log('infPick',n,b);infPick(n,b).then(()=>{try{gdClose()}catch(e){}})}
      else if(x.by===uid&&x.b&&!x.u&&Date.now()>(window.__iu||0)){window.__iu=Date.now()+8000;const N=tmN(G),tg=x.b==='st'?((me.tm%N)+1):undefined;log('infUse',n,x.b,tg||'');infUse(n,tg)}}
    let bi=null,bd=1e9;for(const [n,x] of Object.entries(INF)){if(x&&x.lat!=null&&!x.by){const d=dist(pos,x);if(d<bd){bd=d;bi=[n,x]}}}
    if(bi&&bd<350&&!(ziel&&ziel.hz)){ziel={lat:bi[1].lat,lng:bi[1].lng,inf:1};if(bd<22&&Date.now()>(window.__ic||0)){window.__ic=Date.now()+6000;log('infClaim',bi[0]);infClaim(bi[0]).then(()=>{try{gdClose()}catch(e){}})}}
    if(Date.now()>(window.__mk||0)&&typeof mkAt==='function'){window.__mk=Date.now()+rnd(60000,150000);
      const hs=Object.entries(P_).filter(([k,p])=>p.role==='hider'&&p.state==='alive'&&p.lat);if(hs.length){const [hid,hp]=hs[Math.floor(Math.random()*hs.length)],q=ll(hp,rnd(-40,40),rnd(-40,40));
        MKLL={lat:q.lat,lng:q.lng};const k=Math.random()<.5?'arrow':'excl';log('marker',k);try{mkAt(k);if(k==='excl')setTimeout(()=>{try{mkExcl(Math.random()<.7?hid:'')}catch(e){}},300)}catch(e){log('marker-Fehler',e.message)}}}}
  if(B.extra&&Date.now()>(window.__ch||0)&&typeof chSend==='function'){window.__ch=Date.now()+rnd(90000,240000);
    try{const c=chChans()[0];if(c){chCur=c;const T=['Bin Richtung Norden','Hab einen gesehen!','Wo seid ihr?','Ich warte am Platz','Achtung, Hunter in der Nähe'];log('chat',c);chSend(T[Math.floor(Math.random()*T.length)])}}catch(e){log('chat-Fehler',e.message)}}
  // --- Boni gelegentlich einsetzen
  if(Date.now()>boniT){boniT=Date.now()+rnd(25000,60000);
    try{if(!hunter){const it=gItems(G,me,t).filter(x=>x.can&&x.go);if(it.length&&Math.random()<.5){const x=it[0];log('bonus',x.n||x.id||'?');const s=document.createElement('script');s.textContent='try{'+x.go+'}catch(e){console.error("BONUS "+e.message)}';document.head.appendChild(s);s.remove()}}
      else{const h=hbMine(G)||{};const ids=Object.keys(h).filter(k=>{const i=h[k];return i&&!i.u&&!i.d&&now()>=i.av});if(ids.length&&Math.random()<.5){log('hbUse',ids[0]);hbUse(ids[0]);
        const f=document.querySelector('#fang .cgt button, .cgt button');if(f)f.click()}}}catch(e){log('bonus-Fehler',e.message)}}
  // --- Bewegen (alle Zeiten hier sind Spielzeit: Date.now ist in der Generalprobe beschleunigt)
  if(Date.now()<stehBis||!ziel){lastFix=Date.now();return}
  const v=B.tempo*dt,d=dist(pos,ziel);
  if(d>1){const f=Math.min(1,v/d);pos={lat:pos.lat+(ziel.lat-pos.lat)*f,lng:pos.lng+(ziel.lng-pos.lng)*f}}
  lastFix=Date.now();try{write(1)}catch(e){}}
setInterval(()=>{try{step()}catch(e){BL.push([Date.now(),'BOT-FEHLER '+e.message]);console.error('BOT '+e.message)}},700);
})();
