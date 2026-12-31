// §ONDATA onData() bei jeder DB-Änderung
function onData(){
  if(RV&&G&&G.status!=='over')rvClose();
  lgData();rpData();rotMode(!!G);document.body.classList.toggle('zm',zth(G));document.body.classList.toggle('sa',sa(G));document.body.classList.toggle('zmh',zth(G)&&(P()[uid]||{}).role==='hunter');
  if(G&&G.status==='lobby'&&G.chk&&G.chk!==lastChk&&!(G.host===uid)){lastChk=G.chk;if(now()-G.chk<15000)fixNow()}
  if(!leaving&&code&&!P()[uid]){leaving=true;msg('info','Du wurdest aus der Runde entfernt');setTimeout(leave,1200);return}
  if(G.status==='over')try{statEnd()}catch(e){}
  if(G.status==='over'&&G.players&&!onData.pc){onData.pc=1;pclean(1);if(FSH)db.ref(`fzp/${code}/${uid}`).remove().catch(()=>{});db.ref(`games/${code}/players/${uid}`).update({lat:null,lng:null}).catch(()=>{})}else if(G.status!=='over')onData.pc=0;
  if((G.rn||0)!==lastRn||!rstD){rstD=true;lastRn=G.rn||0;FSH=null;FSX=null;fsCand=null;ping=radar=xping=null;sping=null;lk={};lastK=0;sbSeen=new Set();zsK=null;lastTV='';lastHT=null;lastCT=null;netW=0;cand=[];hbPick=hbLive=null;wasOut=false;lastLv=0;lastXp=null;oaL=null;oaWarn=false;oaLast=-1;ddLock=0;endLock=0;evSeen=new Set();lastCm=null;cmWas=false;ozPrev=undefined;ozIn=false;hkOutMs=0;hkLT=0;hkLock=0;hkSP=undefined;onData.l=0;lastSig='';MK={};mkSeen=null;if(mkL){mkL.off();mkL=null}hidM=new Set();pclean();try{const sv=JSON.parse(LS['bp_'+code+'_'+lastRn]||'null');if(sv){ping=sv.ping||null;xping=sv.xping||null;lk=sv.lk||{}}}catch(e){}}
  if(G.status==='running'&&!onData.l){onData.l=1;lock()}
  if(G.status==='lobby'&&P()[uid]&&!Number.isInteger(P()[uid].col)&&!P()[uid].w)autoCol();tmCheck();infSync();
  panel();draw();chatSync();mkSync();faSync(G,P()[uid],now());
  if(G.status==='running')bfAuto();else{const b=$('bfd');if(b)b.remove()}}

// §TICK Sekundentakt: HUD, GPS/Netz-Warnung, Zone, Pings, Fänge, Spielende
setInterval(()=>{if(blOpen&&blTab==='l')blStats()},1000);
setInterval(()=>{if(!G){if(BM.ov)bmOv(null);BM.id=null;return}const g=G,t=now(),m=P()[uid]||{};let h='';infTick(g,t);
  try{stTick(g,t,m)}catch(e){}const nw=Date.now();if(nw-lastTick>3000)skipUntil=nw+10000;lastTick=nw;
  if(pos&&nw-lastW>=8000&&nw-lastFix<15000)write(1);
  if(m.role&&t>=hostLock){const ho=P()[g.host];
    if(!ho||ho.lf||(g.status!=='running'&&ho.ts&&t-ho.ts>180000)){
      const c=Object.entries(P()).filter(([k,p])=>!p.lf&&(k===uid||(p.ts&&t-p.ts<30000))).sort(byJ)[0];
      if(c&&c[0]===uid&&g.host!==uid){hostLock=t+5000;db.ref(`games/${code}/host`).set(uid).catch(()=>{})}}}
  if(g.status==='lobby'){TS={c:'',st:[],x:''};hintPerm(gpsBad()?'Kein GPS – Standort einschalten und für diese Seite erlauben':null);topSync();startSync();return}
  if(g.status==='over'){TS={c:'',st:[],x:''};hintPerm(null);topSync();panel();return}
  TS={c:'',st:[],x:''};let perm=null;
  const R0=rs(g);
  {const ng0=netGap();if(ng0>=5000)netOkSince=0;else if(!netOkSince)netOkSince=nw}
  const selfOk=netOkSince&&nw-netOkSince>15000&&lastAck&&nw-lastAck<15000;
  if(!TEST&&m.role&&conn&&selfOk&&nw>connSince+8000&&nw>skipUntil&&t>=g.startAt+15000){
    Object.entries(P()).forEach(([k,p])=>{if(k===uid||p.state!=='alive'||!p.ts)return;const age=t-p.ts;
      if(age>gwv(g)*1000)evW(k+'_w_'+p.ts,p.name+' hat das Signal verloren',k);
      if(dqOn(g)&&age>gdv(g)*1000&&!evSeen.has(k+'_d')){db.ref(`games/${code}/players/${k}`).update({state:'dq',sT:now()}).catch(()=>{});evW(k+'_d',p.name+' wurde disqualifiziert (Signal verloren)',k)}})}
  TS.hs=t<R0;   // Vorsprung: eine Kachel mittig, Zone/Ping eingefahren (cz); beim Start gleitet sie nach links und wird zur Restzeit
  if(t<g.startAt)TS.c=tcl('Start in',fmt(g.startAt-t),'','r')+tcl('Zone',Math.round(g.s.r0)+' m','cz','z')+tcl('Ping','','cz','p');
  else if(t<R0)TS.c=tcl(m.role==='hunter'?HNP(g)+' starten in':'Vorsprung',fmt(R0-t),'','r')+tcl('Zone',Math.round(g.s.r0)+' m','cz','z')+tcl('Ping','','cz','p');
  else{const el=t-R0,nextS=g.s.shrink*6e4-el%(g.s.shrink*6e4),pk=pgK(g,t,null,m.role==='hunter'?m.tm:0),nextP=infNextP(g,t,pk,m);
    if(zmb(g)&&pk.iv!==zPiv){if(zPiv&&t-R0>2000)msg('ping','Ping jetzt alle '+fmt(pk.iv));zPiv=pk.iv}
    const rz=Rad(g,t),dz=Math.round(rz-Rad(g,t+nextS+500)),hot=m.role==='hider'&&m.state==='alive'&&nextP<=pk.iv/4,sh=rz>g.s.rMin&&dz>0;
    TS.np=t+nextP;TS.c=tcl('Restzeit',fmt(g.s.dur*6e4-el),'','r')+tcl('Zone',Math.round(rz)+' m'+(sh?`<i>${fmt(nextS)}</i>`:''),'','z',sh?1-nextS/(g.s.shrink*6e4):null)+tcl('Ping',fmt(nextP),hot?'hot':'','p',null,hot?'--ph:'+(1-nextP/(pk.iv/4)).toFixed(3):'')}   // im letzten Viertel immer orangener (Anteil, nicht Sekunden)
  // GPS-Verlust (alle Rollen) & Zone (Hider)
  if(m.role&&m.state==='alive'&&t>=g.startAt){
    const gap=Date.now()-Math.max(lastFix,BOOT),GW=gwv(g),GD=gdv(g); // ab Seitenstart zählen: Neuladen ≠ „seit Ewigkeit kein GPS“
    if(gap>gwE(g))perm='GPS-Signal weg'+(dqOn(g)?' · Ausschluss in '+Math.max(0,GD-Math.floor(gap/1000))+' s':'');
    const ng=netGap();
    if(ng>GW*1000){perm='Keine Internetverbindung'+(dqOn(g)?' · Ausschluss in '+Math.max(0,GD-Math.floor(ng/1000))+' s':'');if(!netW){netW=1;lg('netwarn',1);msg('info','Keine Internetverbindung','p');vib([200,100,200])}}
    else if(netW&&ng<5000){netW=0;lg('netwarn',0);msg('ok','Internetverbindung wieder da');rcn()}
    if(dqOn(g)&&gap>GD*1000){db.ref(`games/${code}/players/${uid}`).update({state:'dq',sT:now()});evW(uid+'_d',m.name+' wurde disqualifiziert (Signal verloren)')}
    if(m.role==='hider'&&pos){const out=!hkAct(g,uid)&&D(pos,g.c)>Rad(g,t);
      if(out&&!wasOut){wasOut=true;db.ref(`games/${code}/players/${uid}`).update({out:true,revealUntil:0});write(1)}
      if(!out&&wasOut){wasOut=false;db.ref(`games/${code}/players/${uid}`).update({out:false,revealUntil:t+g.s.pen*6e4})}
      if(out)TS.st.push({k:'out',l:'Außerhalb',v:'Standort sichtbar',c:'var(--ping)'});
      else if(m.revealUntil>t)TS.st.push({k:'pen',l:'Sichtbar',e:m.revealUntil,c:'var(--ping)',x:'Strafzeit nach der Zone'});
      const lim=(g.s.ot||0)*6e4;
      if(lim>0){const nw=Date.now(),dt=oaT?Math.min(3000,nw-oaT):0;oaT=nw;if(oaL===null)oaL=m.oa||0;
        if(out&&gap<=GW*1000)oaL+=dt;
        if(oaL!==oaLast&&t>=oaW){oaW=t+5000;oaLast=oaL;db.ref(`games/${code}/players/${uid}`).update({oa:Math.round(oaL)}).catch(()=>{})}
        const rem=lim-oaL;
        if(out)TS.st.push({k:'ot',l:'Außerhalb',v:'zurück in '+fmt(Math.max(0,rem)),c:'var(--ping)'});else if(oaL>0)TS.oa=fmt(Math.max(0,rem));
        if(rem<=60000&&rem>0&&!oaWarn){oaWarn=true;msg('sicht','Weniger als 1 Minute außerhalb der Zone übrig!');vib([200,100,200])}
        if(rem>60000)oaWarn=false;
        if(rem<=0){db.ref(`games/${code}/players/${uid}`).update({oa:Math.round(oaL),state:'dq',sT:now()}).catch(()=>{});evW(uid+'_o',m.name+' wurde disqualifiziert (zu lange außerhalb der Zone)')}}}}
  // Zonenzeit: alle prüfen mit (falls der Hider selbst nicht mehr schreibt)
  if(m.role&&t>=g.startAt&&(g.s.ot||0)>0&&t>=dqLock){const lm=g.s.ot*6e4+5000;
    Object.entries(P()).forEach(([id,p])=>{if(id===uid||p.role!=='hider'||p.state!=='alive'||(p.oa||0)<=lm)return;dqLock=t+4000;
      db.ref(`games/${code}/players/${id}`).update({state:'dq',sT:now()}).catch(()=>{});evW(id+'_o',p.name+' wurde disqualifiziert (zu lange außerhalb der Zone)',id)})}
  if(isSpec(m)&&(ping||radar||xping)){ping=radar=xping=null;draw()}
  // Zuschauer: letzten Ping als blasse Punkte festhalten (so sieht man, woran sich die Hunter orientieren)
  if(isSpec(m)&&t>=R0){const pk=pgK(g,t);if(pk.k>=1&&(!sping||sping.k!==pk.k)&&t-pk.at<5000){const pts={};Object.entries(P()).forEach(([id,p])=>{if(p.role!=='hider'||p.state!=='alive'||!p.lat||(p.immUntil||0)>t||hkAct(g,id)||fsSkip(p,pk.at))return;pts[id]={lat:p.lat,lng:p.lng}});sping={k:pk.k,t:now(),pts};draw()}}
  bnEnd(g,m,t);faSync(g,m,t);chQSync();cdTick(t);zTick(g,m,t);zLast(g,t);fsTick(g,m,t);
  if(m.role==='hider'&&m.state==='alive'&&(m.immUntil||0)>t)TS.st.push({k:'imm',l:'Geschützt',e:m.immUntil,c:'#f2c94c'});
  if(m.role==='hider'&&m.state==='alive'){const vis=myTk(g,t).join();
    if(vis!==lastTV){const was=lastTV.split(',');lastTV=vis;
      vis.split(',').filter(x=>x&&!was.includes(x)).forEach(x=>{msg('aufgabe',tkMsg(x));vib([200,100,200])});
      draw();panel(1)}}
  if(m.role==='hunter'&&m.state==='alive'){const T=g.tasks||{},ids=Object.keys(T).filter(i=>(i==='sh'||i==='ev'||isDd(i)||isMt(i))&&T[i]&&t>=T[i].t0&&!T[i].ex).sort().join();
    if(ids!==lastHT){const was=lastHT===null?[]:lastHT.split(','),ms=new Set();lastHT=ids;
      ids.split(',').filter(x=>x&&!was.includes(x)&&t-T[x].t0<20000).forEach(x=>ms.add(x==='sh'?'Safehouse':x==='ev'?'Evakuierung':x[0]==='m'?'Meeting':'Dead Drop'));
      ms.forEach(n=>note('aufgabe',n+' gestartet'))}}
  if(m.role==='hunter'&&m.state==='alive'){const cs=cmpIds(g,t).join();if(cs!==lastCT){const was=lastCT===null?cs.split(','):lastCT.split(',');lastCT=cs;
      cs.split(',').filter(x=>x&&!was.includes(x)).forEach(x=>{note('kmp',(x[0]==='m'?'Meeting':'Dead Drop')+' kompromittiert');vib(200)});draw()}}
  if(radar&&t-radar.t>=sbV(g.s)*1000){radar=null;draw();msg('bonus','Satellitenbild beendet')}
  if(m.role==='hunter'&&m.state==='alive'){let act=0;Object.entries(g.live||{}).forEach(([hid,o])=>{const un=o&&o[uid];if(un>t&&(P()[hid]||{}).role==='hider'){act=1;TS.st.push({k:'lv_'+hid,l:'Live: '+esc((P()[hid]||{}).name||'?'),e:un,c:'var(--ping)',two:1})}});if(act)draw()}
  if(m.role==='hider'&&m.state==='alive'){
    const lv=Math.max(0,...Object.values((g.live||{})[uid]||{}));
    if(lv>t){TS.st.push({k:'live',l:'Live geortet',e:lv,c:'var(--live)'});if(lv>lastLv&&lv-t>1500){msg('sicht','Du wirst live geortet!');vib([300,100,300])}}
    lastLv=Math.max(lastLv,lv);
    const xs=Object.values(g.xp||{}).map(e=>e.t),mx=xs.length?Math.max(...xs):0;
    if(lastXp===null)lastXp=mx;else if(mx>lastXp){lastXp=mx;msg('ping','📡 Extra-Ping!');vib(300)}}
  if(m.role&&t>=R0){const zk=zsStep(g.s,t-R0);if(zsK===null)zsK=zk;else if(zk>zsK){const r0_=RadS(g.s,(zk-1)*g.s.shrink*6e4),r1_=RadS(g.s,zk*g.s.shrink*6e4);zsK=zk;
    if(r1_<r0_&&t-(R0+zk*g.s.shrink*6e4)<10000){note('zone','Zone schrumpft auf '+Math.round(r1_)+' m'+(r1_<=g.s.rMin?' (Endgröße)':''));draw()}}}
  TS.x+=hkTick(g,m,t)+bmTick(g,t);
  // Aufgaben neu verteilen: nur einer rechnet (Host; ist er > 30 s still, alle), sonst könnten verzögerte Handys einen freien Hider doppelt vergeben
  const hoP=P()[g.host],ddLead=(g.host===uid||((!hoP||hoP.lf||t-(hoP.ts||0)>30000)&&(!msOn()||aoVt(P(),g.host,t)===uid)))&&aoNetz();
  if(m.role&&ddLead&&t>=g.startAt&&t>=ddLock){const ao=aoOn(),h_=g.host===uid||msOn();let up=ddPlan(g.tasks,P(),mu(g),t,!!g.s.tsol,ao);
    // §AUFGABEN-NAEHE: neuer Partner vor dem Ablegen → Ort passend zum neuen Paar; fällige Aufgaben ohne Paar verteilen. Orte darf nur der Host schreiben (Regeln), sonst gilt der Reserveort
    if(ao&&msOn()&&g.host!==uid&&Object.values(g.tasks||{}).some(k=>!k.a&&!k.sol&&!k.ex))aoPts(g,t);   // Vertretung lädt die Orte schon vor
    if(ao){const T=g.tasks||{},q=u=>P()[u]&&P()[u].lat?P()[u]:null;if(h_)Object.keys(up).forEach(i=>{const k=T[i],u=up[i];if(k.dep||!(u.a||u.b))return;const a=q(u.a||k.a),b=q(u.b||k.b),ps=aoPts(g,t);if(a&&b&&ps)Object.assign(u,aoLocs(g,T,a,b,t,ps,i))});
      if(!Object.keys(up).length&&Object.keys(T).some(i=>(isDd(i)||isMt(i))&&t>=T[i].t0&&!T[i].a&&!T[i].b&&!T[i].sol&&!T[i].ex&&!T[i].fin)){const ps=h_?aoPts(g,t):[],w=Math.min(...Object.keys(T).filter(i=>(isDd(i)||isMt(i))&&!T[i].a&&!T[i].sol).map(i=>T[i].t0));
        if(ps||t-w>2e4){up=aoPlan(g,P(),t,ps||[]);if(!h_)Object.values(up).forEach(u=>{delete u.loc;delete u.alt;delete u.rr})}}}
    const ks=Object.keys(up);
    if(ks.length){ddLock=t+2500;ks.forEach(i=>{const r=db.ref(`games/${code}/tasks/${i}`);r.update(up[i]).catch(()=>{const n=((G&&G.tasks)||{})[i]||{};if(g.host===uid||!msOn()||(!(g.tasks[i]||{}).a&&n.a))return;   /* inzwischen schon verteilt */const {loc,alt,rr,p,...o}=up[i];if(Object.keys(o).length)r.update(o).catch(()=>{})})})}}
  if(m.role==='hider'&&m.state==='alive'){mtTick(g);const sk=g.tasks&&g.tasks.sh;
    if(sk&&sk.rv&&!Object.keys(sk.in||{}).length&&t>=rvLock){const el=rvEl();if(el.length&&el.every(u=>sk.rv[u])){rvLock=t+4000;rvApply(sk)}}}
  // Hider: eigener letzter Ping
  if(m.role==='hider'&&m.state==='alive'&&t>=R0){let pk=pgK(g,t),k=pk.k;
    // Schneeball-Bremse: jedes Team pingt nach eigenem Takt; der Hider merkt jeden Team-Ping (ausgefallene nicht), Schlüssel n:k
    if(sbOf(g)>=1){let nw=null;for(let n=1;n<=tmN(g);n++){const q=pgK(g,t,null,n),kk=n+':'+q.k;if(q.k>=1&&!q.drop&&!sbSeen.has(kk)&&t-q.at<5000){sbSeen.add(kk);nw=q}}pk=nw||{k:lastK,at:0};k=nw?(lastK||0)+1:lastK}
    if(k>=1&&k!==lastK){const fr=t-pk.at<5000;lastK=k;if(fr){const q=P()[uid];
      const pts={};
      if(q&&((q.immUntil||0)>t||hkAct(g,uid)||fsSkip(q,pk.at)))msg('ping','Ping ausgesetzt: '+(hkAct(g,uid)?'Du hackst gerade':fsSkip(q,pk.at)?'Du bist entkommen':'Du bist geschützt'));
      else if(q&&q.lat&&!liveNow(g,uid,t)){pts[uid]={lat:q.lat,lng:q.lng,name:q.name};vib(150);msg('ping','📡 Ping!')}
      // Mitspieler genau so, wie die Hunter sie beim Ping sehen (ohne Geschützte und nicht aktuelle)
      if(hpOn(g))Object.entries(P()).forEach(([id,p])=>{if(id===uid||p.role!=='hider'||p.state!=='alive'||!p.lat||(p.immUntil||0)>t||hkAct(g,id)||fsSkip(p,pk.at)||liveNow(g,id,t)||(!TEST&&t-(p.ts||0)>30000))return;pts[id]={lat:p.lat,lng:p.lng,name:p.name}});
      if(Object.keys(pts).length){ping={k,t:now(),pts};psave();draw()}}}}
  // Hunter: Ping-Snapshot
  if(m.role==='hunter'&&m.state==='alive'&&t>=R0){const pk=pgK(g,t,null,m.tm),k=pk.k,jd=infOn(g)?infJam(g,pk.at,m.tm):0;
    if(pk.drop&&k>=1&&k!==lastK){lastK=k;if(t-pk.at<5000)msg('ping','Ping fällt aus: euer Team hat gerade gefangen')}
    if(k>=1&&k!==lastK&&jd&&t<pk.at+jd){if(infJK!==k){infJK=k;msg('ping','Funk gestört - Ping in '+fmt(pk.at+jd-t))}}
    else if(k>=1&&k!==lastK){const fr=t-(pk.at+jd)<5000;lastK=k;if(fr){ping={k,t:now(),pts:{},grey:{}};xping=null;const nm=[],old=[],offl=!TEST&&netGap()>gwv(g)*1000;
      Object.entries(P()).forEach(([id,p])=>{if(p.role!=='hider'||p.state!=='alive')return;
        if(fsSkip(p,pk.at)){if(lk[id])ping.grey[id]=lk[id];return}
        if(!((p.immUntil||0)>t||hkAct(g,id))&&liveNow(g,id,t,uid))return;
        if((p.immUntil||0)>t||hkAct(g,id)){nm.push(p.name);if(lk[id])ping.grey[id]=lk[id]}
        else if(p.lat){if(!TEST&&(offl||t-(p.ts||0)>30000)){old.push(p.name);ping.grey[id]={lat:p.lat,lng:p.lng,name:p.name,old:1,ts:p.ts||0}}
          else{ping.pts[id]={lat:p.lat,lng:p.lng,name:p.name};lk[id]=ping.pts[id]}}});
      blRef={p:Object.entries(ping.pts).map(([k,v])=>[k,+(+v.lat).toFixed(5),+(+v.lng).toFixed(5)])};vib(300);msg('ping','📡 Ping!'+(nm.length?' Geschützt: '+nm.join(', '):'')+(old.length?(offl?' Du bist offline – Standorte veraltet':' Kein Signal: '+old.join(', ')):''));psave();draw()}}}
  // Fang-Anfragen
  {const c=(g.catches||{})[uid];if(c&&c.status==='pending'){const hq=P()[c.hunter];if(!hq||hq.state!=='alive')db.ref(`games/${code}/catches/${uid}`).remove().catch(()=>{})}}
  Object.entries(g.catches||{}).forEach(([k,c])=>{if(c.hunter!==uid||m.state!=='alive')return;
    if(c.status==='denied'){msg('fang',CW[c.why]||((P()[k]||{}).name+' hat den Fang abgelehnt'));db.ref(`games/${code}/catches/${k}`).remove()}
    else if(c.status==='pending'&&t-c.t>30000){const p=P()[k],why=catchWhy(p,t);
      if(!why){if(zmb(g))db.ref(`games/${code}`).update(zInf(k,uid,now(),c.lat?{lat:c.lat,lng:c.lng}:(p.lat?{lat:p.lat,lng:p.lng}:null),{[`catches/${k}/status`]:'done'})).catch(()=>{});
        else{db.ref(`games/${code}/players/${k}`).update({state:'caught',sT:now()});db.ref(`games/${code}/catches/${k}/status`).set('done')}}
      else db.ref(`games/${code}/catches`).child(k).update({status:'denied',why})}});
  // Spielende: jeder Mitspieler prüft, das erste gültige Schreiben gewinnt
  if(m.role&&t>=R0&&t>=endLock){const hs=Object.values(P()).filter(p=>p.role==='hider'),alive=hs.filter(p=>p.state==='alive').length,safe=hs.filter(p=>p.state==='safe').length,hu=Object.values(P()).filter(p=>p.role==='hunter'),huA=hu.filter(p=>p.state==='alive').length;
    const w=!alive?(safe&&missionOk(g)?'hider':'hunter'):(hu.length&&!huA?'hider':(t-R0>=g.s.dur*6e4?(missionOk(g)?'hider':'hunter'):null));
    if(w){endLock=t+4000;db.ref('games/'+code).update({status:'over',winner:w}).catch(()=>{})}}
  hintPerm(perm);topSync();panel()},1000);

