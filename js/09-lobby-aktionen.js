// §LOBBY-AKTIONEN setRole, setS, setMode, giveUp, leaveGame, newRound, Spielstart (st)
const setRole=r=>db.ref(`games/${code}/players/${uid}/role`).set(r);
const setS=(k,v,mn=1,mx=100000)=>{const q=FD[k]&&FD[k][3]<1?FD[k][3]:1;db.ref(`games/${code}/s/${k}`).set(Math.min(mx,Math.max(mn,+(Math.round(+v/q)*q).toFixed(2)||mn)));manMark(k)};
const setB=(k,v)=>{db.ref(`games/${code}/s/${k}`).set(v==='1');manMark(k)};
// Zone passend zum Modus: Zombie rMin = 0,6 · r0, sonst 0,4 · r0; Schritte so, dass rMin nach 60 % der Zeit erreicht ist
const zoneFit=(s,f)=>{const r50=v=>Math.round(v/50)*50,rMin=Math.max(50,r50(f*s.r0)),step=Math.max(5,Math.round((s.r0-rMin)/(.6*s.dur/Math.max(1,s.shrink))/5)*5);return{rMin,step}};
const setMode=m=>{const s=G.s,u={mode:m,shOn:m!=='mission'};if(m==='bounty'&&!s.tN)u.tN=2;if(m==='zombie'||s.mode==='zombie')Object.assign(u,zoneFit(s,m==='zombie'?.6:.45));if(m==='zombie'&&s.rnd)u.rH=1;db.ref(`games/${code}/s`).update(u)};
// Spielarten (nur mit saOn, KONZEPT_Spielarten): Schalter statt Modus. Neues bzw. umgestelltes Spiel bekommt s.sa=1 und die vier Schalter aus dem alten Modus.
const saInit=s=>{const m=s.mode||'survive';return{sa:1,tm:m==='bounty',cv:m==='zombie',mu:m==='mission',ev:m==='mission',sb:0}};
function saSet(k,v){const s=G.s,u=s.sa?{}:saInit(s);u[k]=v;
  if(k==='tm'&&v&&!s.tN)u.tN=2;
  if(k==='cv')Object.assign(u,zoneFit(s,v?.6:.45));if(k==='cv'&&v&&s.rnd&&!(s.sa?s.tm:s.mode==='bounty'))u.rH=1;
  db.ref(`games/${code}/s`).update(u);manMark(k)}
// Teams auslosen: Host stellt nur die Zahl der Hunter ein, die Rollen lost st() beim Start aus
const rndOn=g=>!!(g&&g.s&&g.s.rnd),rndN=()=>Object.values(P()).filter(p=>!p.lf&&!p.w).length,rndH=g=>{const n=rndN();if(bty(g))return Math.max(tmN(g),Math.min(n-2,tmN(g)*(g.s.tS||2)));return Math.max(1,Math.min(Math.max(1,n-1),g.s.rH||1))};
const setRnd=on=>{const u={rnd:!!on};if(on)u.rH=zmb(G)?1:Math.max(1,Object.values(P()).filter(p=>p.role==='hunter'&&!p.lf&&!p.w).length);db.ref(`games/${code}/s`).update(u)};
function ctr(){if(pos)db.ref(`games/${code}/c`).set(pos)}
function zSet(d){if(!G||G.host!==uid||G.status!=='lobby')return;const s=G.s,r0=Math.max(100,Math.min(20000,Math.round(d/50)*50));if(r0===s.r0){draw();return}
  const f=r0/s.r0,rMin=Math.max(50,Math.min(r0-50,Math.round(s.rMin*f/50)*50)),step=Math.max(5,Math.round((r0-rMin)/(.6*s.dur/Math.max(1,s.shrink))/5)*5);
  db.ref(`games/${code}/s`).update({r0,rMin,step,'man/r0':true,'man/rMin':true,'man/step':true}).then(()=>msg('ok','Zone '+r0+' → '+rMin+' m','f')).catch(()=>{})}
const byJ=(a,b)=>(a[1].j||0)-(b[1].j||0)||(a[0]<b[0]?-1:1);
// Host tippt in der Lobby auf einen Mitspieler: Host abgeben oder aus der Lobby entfernen
async function plMenu(u){const p=P()[u];if(!p||!G||G.host!==uid||G.status!=='lobby')return;
  const v=await dlg({t:p.name,btns:[{l:'Zum Host machen',v:'host',ic:'crown'},{l:'Aus der Lobby entfernen',v:'kick',bad:1}],no:'Abbrechen',ok:null});
  if(v==='host')return toHost(u);if(v==='kick')return kick(u)}
async function kick(u){const p=P()[u];if(!p||G.host!==uid||G.status!=='lobby')return;
  if(!(await dlg({t:'Spieler entfernen?',x:'<b>'+esc(p.name)+'</b> wird aus der Lobby entfernt. Mit dem Spiel-Code kann er wieder beitreten.',ok:'Entfernen',no:'Abbrechen',bad:1})))return;
  if(!G||G.status!=='lobby'||!P()[u])return;const up={['players/'+u]:null};Object.entries(G.cols||{}).forEach(([i,v])=>{if(v===u)up['cols/'+i]=null});
  db.ref('games/'+code).update(up).then(()=>msg('ok',p.name+' wurde entfernt','f')).catch(()=>msg('fehler','Entfernen nicht möglich','f'))}
async function toHost(u){const p=P()[u];if(!p||G.host!==uid||!(await dlg({t:'Host abgeben',x:'<b>'+esc(p.name)+'</b> zum Host machen? Du wirst normaler Spieler.',ok:'Host abgeben',no:'Abbrechen'})))return;db.ref(`games/${code}/host`).set(u).then(()=>msg('ok',p.name+' ist jetzt Host','f'))}
async function giveUp(){const m=P()[uid];if(!m||m.state!=='alive'||!(await dlg({t:'Aufgeben?',x:'Du scheidest aus und kannst nur noch zuschauen.',ok:'Aufgeben',no:'Weiterspielen',bad:1})))return;
  db.ref(`games/${code}/players/${uid}`).update({state:'quit',sT:now()});evW(uid+'_q',m.name+' hat aufgegeben')}
async function leaveGame(){const g=G,m=P()[uid]||{};
  if(g.status==='running'&&m.state==='alive'&&!(await dlg({t:'Spiel verlassen?',x:'Das Spiel läuft noch.',ok:'Verlassen',no:'Bleiben',bad:1})))return;
  leaving=true;if(AL.upP)try{await Promise.race([AL.upP,new Promise(r=>setTimeout(r,4000))])}catch(e){}
  const others=Object.entries(P()).filter(([k,p])=>k!==uid&&!p.lf).sort(byJ),u={};
  try{
    if(g.host===uid&&!others.length){try{await db.ref('chats/'+code).remove()}catch(e){}try{await db.ref('marks/'+code).remove()}catch(e){}try{await db.ref('tmarks/'+code).remove()}catch(e){}try{await db.ref('inf/'+code).remove()}catch(e){}try{await db.ref('analysis/'+code).remove()}catch(e){}try{await db.ref('rp/'+code).remove()}catch(e){}await db.ref('games/'+code).remove();return leave()}
    if(g.host===uid)u.host=others[0][0];
    if(g.status==='lobby'){u['players/'+uid]=null;   // alte Farb-Sperre nur löschen, wenn sie wirklich uns gehört – sonst lehnt die Regel das ganze Update ab (Fehler seit der Farbregel 101)
      Object.entries(g.cols||{}).forEach(([i,v])=>{if(v===uid)u['cols/'+i]=null})}
    else{u['players/'+uid+'/lf']=true;u['players/'+uid+'/lat']=null;u['players/'+uid+'/lng']=null;const k=uid+'_l';evSeen.add(k);u['ev/'+k]={t:now(),x:m.name+' hat das Spiel verlassen',u:uid}}
    await db.ref('games/'+code).update(u)}
  catch(e){leaving=false;msg('fehler','Verlassen nicht möglich: '+String(e.message||e).slice(0,50),'f');return}
  leave()}
function newRound(){const g=G;if(!g)return;const me_=P()[uid]||{};
  if(g.status==='lobby'&&me_.w)return db.ref(`games/${code}/players/${uid}/w`).remove().catch(()=>{});
  if(g.status!=='over')return;
  const u={status:'lobby',startAt:null,winner:null,tasks:null,catches:null,hb:null,live:null,xp:null,ev:null,fz:null,rn:(g.rn||0)+1,prev:{j:JSON.stringify(buildRes(g))}};
  Object.entries(P()).forEach(([k,p])=>{const r0_=p.zt||p.role==='spec'?'hider':p.role;u['players/'+k]=p.lf?null:(k===uid?{name:p.name,role:r0_,state:'alive',j:p.j||0}:{name:p.name,role:r0_,state:'alive',j:p.j||0,w:true});if(!p.lf&&Number.isInteger(p.col))u['players/'+k].col=p.col;if(!p.lf&&bty(g)&&!rndOn(g)&&r0_==='hunter'&&p.tm){u['players/'+k].tm=p.tm;u['players/'+k].tj=p.tj||p.j||0}});if(bty(g)&&rndOn(g))u.teams=null;
  const ho=P()[g.host];if(!ho||ho.lf){const c=Object.entries(P()).filter(([k,p])=>!p.lf).sort(byJ)[0];if(c)u.host=c[0]}
  db.ref('games/'+code).update(u).then(()=>{db.ref('chats/'+code).remove().catch(()=>{});db.ref('marks/'+code).remove().catch(()=>{});db.ref('tmarks/'+code).remove().catch(()=>{});db.ref('inf/'+code).remove().catch(()=>{});db.ref('rp/'+code).remove().catch(()=>{})}).catch(()=>{})}
let stP=0,stTm=0;
let stChk=false,lastChk=0,stAb=false,stSp=false;
function stEnd(){clearInterval(stTm);stBusy=false;stChk=false;if(stSp){stSp=false;if(G&&G.status==='lobby'&&G.sp)db.ref(`games/${code}/sp`).remove().catch(()=>{})}}
// Spielstart für alle (Manuel 19.12.): der Host schreibt die Phase nach games/<code>/sp, alle sehen dasselbe Vollbild (startSync); „Abbrechen“ nur beim Host
const spSet=p=>{stSp=true;return db.ref(`games/${code}/sp`).set({t:now(),p}).catch(()=>{})};
function stAbort(){if(!stBusy)return;stAb=true;stEnd();panel(1);msg('info','Start abgebrochen','f')}
function fixNow(){if(TEST){if(pos){lastFix=Date.now();write(1)}return}
  if(NB){try{const q=NB.lastPos();if(q){const o=JSON.parse(q);if(o&&o.lat){pos={lat:o.lat,lng:o.lng};gAcc=o.acc;lastFix=Date.now();gpsErr=null;write(1)}}}catch(x){}return}
  navigator.geolocation.getCurrentPosition(p=>{gpsErr=null;pos={lat:p.coords.latitude,lng:p.coords.longitude};lastFix=Date.now();write(1)},()=>{},{enableHighAccuracy:true,maximumAge:0,timeout:6000})}
async function chkGps(){
  const t0=now();let live=true;
  try{await db.ref(`games/${code}/chk`).set(t0)}catch(e){live=false}
  lastChk=t0;fixNow();
  const need=Object.entries(P()).filter(([k,p])=>!p.w&&!p.lf);
  const bad=()=>need.filter(([k])=>{const q=P()[k]||{};return !(q.lat&&(live?q.ts>=t0-1500:now()-(q.ts||0)<45000))});
  for(let i=0;i<28&&bad().length;i++)await new Promise(r=>setTimeout(r,250));
  return bad().map(([k,p])=>p.name||'?')}
async function st(){if(stBusy)return;stBusy=true;stChk=true;stP=0;stAb=false;panel(1);const pend=Object.entries(P()).filter(([k,p])=>p.w),v=Object.values(P()).filter(p=>!p.w);
  if(rndOn(G)?v.filter(p=>!p.lf).length<2:(!v.some(p=>p.role==='hunter')||!v.some(p=>p.role==='hider'))){stEnd();panel(1);return msg('info',rndOn(G)?'Zum Auslosen braucht es mindestens 2 Spieler':'Mindestens 1 '+HN(G)+' und 1 Hider nötig','f')}
  if(bty(G)){const nx=v.filter(p=>!p.lf&&p.role==='hider').length,leer=[];if(!rndOn(G))for(let n=1;n<=tmN(G);n++)if(!tmMem(n).length)leer.push(tmName(G,n));
    const bad=rndOn(G)?(v.filter(p=>!p.lf).length<tmN(G)+2?'Zum Auslosen braucht es mindestens '+(tmN(G)+2)+' Spieler':''):leer.length?'Jedes Team braucht mindestens einen Hunter: '+leer.join(', '):nx<2?'Mindestens 2 Hider nötig':'';
    if(bad){stEnd();panel(1);return msg('info',bad,'f')}}
  spSet('g');
  if(pend.length&&!(await dlg({t:'Noch nicht in der Lobby',x:'Diese Spieler fliegen aus dem Spiel, wenn du jetzt startest:<br><b>'+pend.map(x=>esc(x[1].name)).join(', ')+'</b>',ok:'Trotzdem starten',no:'Abbruch'}))){stEnd();panel(1);return}
  if(stAb)return;let nog=[];try{nog=await chkGps()}catch(e){}if(stAb)return;
  if(nog.length&&!(await dlg({t:'Standort nicht abrufbar',x:'Bei diesen Spielern lässt sich der Standort nicht abrufen:<br><b>'+nog.map(esc).join(', ')+'</b>',ok:'Trotzdem starten',no:'Abbruch'}))){stEnd();panel(1);return}
  if(stAb)return;spSet('o');stChk=false;stBusy=true;stP=3;clearInterval(stTm);stTm=setInterval(()=>{stP+=(92-stP)*.035;const x=$('stb');if(x)x.style.setProperty('--p',stP.toFixed(1)+'%')},100);const g=G,s=g.s,b=$('stb'),base=sa(g)?(s.ev?['ev']:[]).concat(s.shOn?['sh']:[]):md(g)==='mission'?['ev']:(s.shOn?['sh']:[]);
  // Teams auslosen: Rollen gleichverteilt (Fisher-Yates), im selben Update wie status:'running'
  const rl={},rtm={},rtj={};if(rndOn(g)){const ids=Object.entries(P()).filter(([k,p])=>!p.w&&!p.lf).map(e=>e[0]);for(let i=ids.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[ids[i],ids[j]]=[ids[j],ids[i]]}
    const H=rndH(g);if(!bty(g)&&(s.rH||1)>H)msg('info','Nur '+ids.length+' Spieler: '+H+' '+HN(g)+(H>1&&zth(g)?'s':'')+' statt '+s.rH,'f');ids.forEach((k,i)=>{rl[k]=i<H?'hunter':'hider'})
    if(bty(g)){const N=tmN(g),t0=now();ids.forEach((k,i)=>{if(i<H){rtm[k]=i%N+1;rtj[k]=t0+i}})}}
  const roleOf=k=>rl[k]||(P()[k]||{}).role;
  const hs=Object.entries(P()).filter(([k,p])=>roleOf(k)==='hider'&&p.state==='alive'&&!p.w&&!p.lf).map(e=>e[0]);
  for(let i=hs.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[hs[i],hs[j]]=[hs[j],hs[i]]}
  const nd=Math.min(s.ddN||0,Math.floor(hs.length/2)),nm=Math.min(s.mtN||0,Math.floor((hs.length-2*nd)/2)),notes=[];
  if((s.ddN||0)>nd||(s.mtN||0)>nm)notes.push('Zu wenige Hider: nur '+nd+' Dead Drop(s) und '+nm+' Meeting(s)');
  const dd=Array.from({length:nd},(_,i)=>'d'+(i+1)),need=base.concat(dd);
  try{const rest=need.filter(i=>i!=='ev'),hasEv=need.includes('ev'),nO=4*rest.length+nm+(s.hk?1:0);let r=null,re=null;const ao=aoOn()&&nd+nm>0,ap=ao?aoPool({s,c:g.c,startAt:1},1+(s.head+Math.min(nd?s.ddT||0:1e3,nm?s.mtT||0:1e3))*6e4).then(aoSave).catch(()=>{}):0;
    if(hasEv||nO||ao)[re,r]=await Promise.all([hasEv?mkPts(g.c,Math.max(40,(s.taskR>0?s.taskR:s.rMin)-15),4):null,nO?mkPts(g.c,Math.max(40,taskRad(s)-15),nO):null,ap]);
    const startAt=now()+5000,R0=startAt+s.head*6e4,tasks={};
    need.forEach(id=>{const i=rest.indexOf(id),a=id==='ev'?re.pts.slice(0,4):r.pts.slice(i*4,i*4+4),d=isDd(id);
      tasks[id]={t0:id==='ev'?R0+Math.max(0,s.dur-s.evT)*6e4:R0+Math.min(d?(s.ddT||0):s.shT,s.dur-1)*6e4,loc:a[0],alt:a.slice(1),rr:0};
      if(d&&!ao){const n=+id.slice(1)-1;tasks[id].a=hs[2*n];tasks[id].b=hs[2*n+1]}});
    for(let j=0;j<nm;j++)tasks['m'+(j+1)]={t0:R0+Math.min(s.mtT||0,s.dur-1)*6e4,loc:r.pts[4*rest.length+j],rr:0,...(ao?{}:{a:hs[2*nd+2*j],b:hs[2*nd+2*j+1]})};
    if(s.hk){const hd=hkDef(s);tasks.hk={t0:R0+Math.max(1,Math.min(s.hkS||hd.hkS,s.dur-1))*6e4,loc:r.pts[4*rest.length+nm],rr:0}}
    const fr=[r,re].find(x=>x&&x.fb);if(fr)notes.unshift(fr.net?'Kartendienst nicht erreichbar ('+(fr.err||'?')+'): Zufallsorte':'Nur '+fr.real+' von '+fr.n+' Orten aus Kartendaten, Rest zufällig');
    if(notes.length)msg('info',notes.join(' · '),'f');
    if(stAb)return;db.ref('analysis/'+code).remove().catch(()=>{});const u={status:'running',startAt,sp:null};stSp=false;Object.entries(rl).forEach(([k,r])=>{u['players/'+k+'/role']=r;if(bty(g)){u['players/'+k+'/tm']=rtm[k]||null;u['players/'+k+'/tj']=rtj[k]||null}});pend.forEach(([k])=>{u['players/'+k]=null});if(Object.keys(tasks).length)u.tasks=tasks;
    await db.ref('games/'+code).update(u);if(bty(g)&&g.s.inf!==false)infPlan(g,startAt).catch(()=>{});stP=100;stEnd()}
  catch(e){stSp=true;stEnd();if(!G||G.status!=='running')msg('fehler','Start fehlgeschlagen: '+String(e.message||e).slice(0,60),'f');panel(1)}}
