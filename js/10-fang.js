// §FANG cc, rq, ok, no; fin, leave, endNow
function cc(){const t=now();if((P()[uid]||{}).state!=='alive')return;if(zLock(G,uid)){msg('zombie','Noch in Verwandlung!','f');return}
  fsCand=null;cand=Object.entries(P()).filter(([k,p])=>p.role==='hider'&&p.state==='alive').sort((a,b)=>String(a[1].name).localeCompare(String(b[1].name)));
  if(!cand.length)msg('info','Keine Hider mehr übrig','f');panel(1)}
function rq(h){cand=[];const q=P()[h]||{},o=(G.catches||{})[h],c={hunter:uid,t:now(),status:'pending'};if(q.lat){c.lat=q.lat;c.lng=q.lng}
  if(o&&o.status==='pending'){msg('fang',o.hunter===uid?'Fangmeldung an '+(q.name||'?')+' läuft schon':'Fangmeldung an '+(q.name||'?')+' läuft schon ('+((P()[o.hunter]||{}).name||HN(G))+')','f');panel(1);return}
  db.ref(`games/${code}/catches/${h}`).set(c).then(()=>msg('fang','Fangmeldung an '+(q.name||'?')+' gesendet','f')).catch(()=>msg('fehler','Fangmeldung ging nicht durch (läuft schon oder keine Verbindung)','f'));panel(1)}
function ok(){const c=G.catches&&G.catches[uid];if(!c||c.status!=='pending')return;const hq=P()[c.hunter];
  if(!hq||hq.state!=='alive')return db.ref(`games/${code}/catches/${uid}`).remove().catch(()=>{});
  const why=catchWhy(hq,now());
  if(why){msg('fang',CW[why],'f');return db.ref(`games/${code}/catches/${uid}`).update({status:'denied',why})}
  if(zmb(G)){const t=now(),me_=P()[uid]||{},q=pos||(me_.lat?{lat:me_.lat,lng:me_.lng}:null);evSeen.add(uid+'_c');
    return db.ref(`games/${code}`).update(zInf(uid,c.hunter,t,q,{[`catches/${uid}/status`]:'done'}))}
  evSeen.add(uid+'_c');db.ref(`games/${code}`).update({[`players/${uid}/state`]:'caught',[`players/${uid}/sT`]:now(),[`catches/${uid}/status`]:'done',[`ev/${uid}_c`]:{t:now(),x:(((P()[uid]||{}).name||'')+' wurde von '+(hq.name||'einem Hunter')+' gefangen').slice(0,100),u:uid}})}
// Infektion: Rollenwechsel hider → hunter (state bleibt 'alive'), zt Verwandlungszeit, zl Fangort, zb Fänger, zs Start des Countdowns
function zInf(h,hu,t,q,u){const p=P()[h]||{},o=Object.assign({},u);o[`players/${h}/role`]='hunter';o[`players/${h}/zt`]=t;o[`players/${h}/zs`]=t;o[`players/${h}/zb`]=hu;o[`players/${h}/sT`]=t;
  o[`players/${h}/immUntil`]=null;o[`players/${h}/revealUntil`]=null;o[`players/${h}/out`]=null;if(q&&q.lat)o[`players/${h}/zl`]={lat:q.lat,lng:q.lng};
  o[`ev/${h}_c`]={t,x:((p.name||'?')+' wurde von '+((P()[hu]||{}).name||'einem Zombie')+' infiziert').slice(0,100),u:h};return o}
// Letzter Überlebender (nur Zombie): Meldung an alle, sobald genau ein Hider frei ist
function zLast(g,t){if(!zmb(g)||g.status!=='running')return;const a=Object.entries(P()).filter(([k,p])=>p.role==='hider'&&p.state==='alive');
  if(a.length===1&&Object.values(P()).some(p=>p.zt)){const k='ls_'+a[0][0];if(a[0][0]===uid&&!evSeen.has(k))note('zombie','Du bist der letzte Überlebende. Halte durch!');evW(k,'Letzter Überlebender: '+a[0][1].name,a[0][0])}}
// Verwandlung: neuer Zombie bleibt „Wartezeit nach Fang“ (hbC) lang im 30-m-Kreis um den Fangort (Hysterese: raus ab 45 m);
// Verlassen setzt zurück, ohne Signal pausiert der Countdown. Fortschritt lokal in LS (zKey), fertig = players/zd.
const ZRH=15,zRad=g=>(g&&g.s&&g.s.zR)||30,zPg=g=>!(g&&g.s&&g.s.zP===false),zCap=g=>(g&&g.s&&g.s.zC)||3,zEarly=g=>!(g&&g.s&&g.s.zB===false),zKey=()=>'zv_'+code+'_'+((G&&G.rn)||0)+'_'+uid,zDur=g=>Math.max(10,(g.s.zT||g.s.hbC||60))*1000;
let ZV=null,zPiv=0;
const zLock=(g,u)=>{const p=P()[u||uid]||{};return zmb(g)&&!!p.zt&&!p.zd};
function zTick(g,m,t){if(!zLock(g,uid)||g.status!=='running'){ZV=null;return}
  if(!ZV){let o=null;try{o=JSON.parse(LS[zKey()]||'null')}catch(e){}ZV=o&&o.zt===m.zt?o:{zt:m.zt,st:m.zs||m.zt,in:true,lt:t}}
  const dt=Math.max(0,t-(ZV.lt||t));ZV.lt=t;const zl=m.zl,fresh=pos&&(TEST||Date.now()-lastFix<15000);
  if(!zl||!fresh){ZV.st+=dt;ZV.ph='pause'}
  else{const d=D(pos,zl),was=ZV.in;ZV.in=ZV.in?d<=zRad(g)+ZRH:d<=zRad(g);
    if(!ZV.in){ZV.ph='out';if(was){lg('zr',[Math.round(d)]);msg('zombie','Verwandlung abgebrochen: Kehre zum Fangort zurück!');navigator.vibrate&&navigator.vibrate([200,100,200])}ZV.st=t}
    else{if(!was)msg('zombie','Verwandlung neu gestartet');ZV.ph='in'}}
  const rem=Math.max(0,zDur(g)-(t-ZV.st));ZV.rem=rem;
  try{LS[zKey()]=JSON.stringify(ZV)}catch(e){}
  const e=$('zcd');if(e)e.textContent=ZV.ph==='out'?fmt(zDur(g)):fmt(rem);
  if(ZV.ph==='in'&&rem<=0&&!ZV.done){ZV.done=1;db.ref(`games/${code}/players/${uid}/zd`).set(now()).then(()=>{msg('zombie','Verwandlung abgeschlossen');navigator.vibrate&&navigator.vibrate(400)}).catch(()=>{ZV.done=0})}}
function no(){db.ref(`games/${code}/catches/${uid}/status`).set('denied')}
// Fang-Alarm (Variante 7A): Vollbild beim Hider, solange eine Fangmeldung offen ist; nach 30 s gilt der Fang
let faK=null;
function faSync(g,m,t){let e=$('fa');const c=(g&&g.status==='running'&&m&&m.role==='hider'&&m.state==='alive'&&(g.catches||{})[uid])||null,hq=c&&P()[c.hunter],on=!!(c&&c.status==='pending'&&hq&&hq.state==='alive');
  if(!on){if(e)e.classList.remove('on');faK=null;return}
  if(!e){e=document.createElement('div');e.id='fa';e.setAttribute('role','alertdialog');e.setAttribute('aria-modal','true');document.body.appendChild(e)}
  const rem=Math.max(0,Math.ceil((30000-(t-c.t))/1000)),k=c.hunter+'_'+c.t;
  if(faK!==k){faK=k;navigator.vibrate&&navigator.vibrate([400,150,400,150,400]);
    e.innerHTML=`<div class=fb><div class=fe>FANGMELDUNG</div><div class=fr><div></div></div><div class=ft>${esc(hq.name||'Ein '+HN(g))} meldet,<br>dich gefangen zu haben</div><div class=fs>Antworte ehrlich. Gilt automatisch nach 30 s.</div><div class=row><button class=fy onclick="ok()">Ja, erwischt</button><button class=g onclick="no()">Nein</button></div></div>`}
  e.querySelector('.fr').style.setProperty('--p',(rem/30*100).toFixed(1)+'%');e.querySelector('.fr>div').textContent=rem;e.classList.add('on')}
async function fin(){if(!(await dlg({t:'Spiel auflösen?',x:'Das Spiel wird beendet und alle Daten werden gelöscht.',ok:'Auflösen',no:'Abbrechen',bad:1})))return;try{await db.ref('chats/'+code).remove()}catch(e){}try{await db.ref('analysis/'+code).remove()}catch(e){}try{await db.ref('rp/'+code).remove()}catch(e){}db.ref('games/'+code).remove()}
function psave(){try{LS['bp_'+code+'_'+(G.rn||0)]=JSON.stringify({ping,xping,lk})}catch(e){}}
function pclean(all){try{const cur='bp_'+code+'_'+((G&&G.rn)||0);Object.keys(LS).forEach(k=>{if(k.indexOf('bp_')===0&&(all||k!==cur))LS.removeItem(k)})}catch(e){}}
function leave(){rotMode(false);pclean(1);LS.removeItem('c');location.reload()}
const endNow=async()=>{if(await dlg({t:'Runde beenden?',x:'Die Runde endet für alle sofort.',ok:'Runde beenden',no:'Weiterspielen',bad:1}))db.ref('games/'+code).update({status:'over',winner:'host'})};

// §FANG-STARTEN „Festsetzen“ (früher „Fang starten“, Konzept KONZEPT_Fang_starten.md): Hunter zwingt einen Hider in fsR zum Stehenbleiben.
// Der Hunter erfährt nie, ob es ankam: Ergebnis (ok/a) liegt nur beim Hider (LS + fzp/<code>/<uid>, nur für ihn lesbar).
const fsOn=g=>!!(g&&g.s&&g.s.fs),fsRv=g=>(g&&g.s&&g.s.fsR)||40,fsTv=g=>((g&&g.s&&g.s.fsT)||40)*1000;
let fsCand=null,FSH=null,FSX=null,fsAud=null,fsAK=0;
const fsKey=p=>p+'_'+code+'_'+((G&&G.rn)||0)+'_'+uid;
function fsMine(){try{return JSON.parse(LS[fsKey('fs')]||'null')||{l:0,p:{}}}catch(e){return{l:0,p:{}}}}
// Wartezeit des Hunters: nach jeder Auslösung hbC, auf denselben Hider 2·hbC
function fsWait(g,h,t){const m=fsMine(),w=Math.max(10,g.s.hbC||60)*1000;let e=m.l?m.l+w:0;if(h&&m.p[h])e=Math.max(e,m.p[h]+2*w);return e>t?e:0}
function fsBtn(){const g=G,t=now();if(!fsOn(g)||(P()[uid]||{}).state!=='alive')return;if(zLock(g,uid)){msg('zombie','Noch in Verwandlung!','f');return}
  const w=fsWait(g,null,t);if(w){msg('info','Noch '+fmt(w-t),'f');return}
  cand=[];fsCand=Object.entries(P()).filter(([k,p])=>p.role==='hider'&&p.state==='alive').map(([k])=>k).sort((a,b)=>String(P()[a].name).localeCompare(String(P()[b].name)));
  if(!fsCand.length){fsCand=null;msg('info','Keine Hider mehr übrig','f')}panel(1)}
function fsGo(h){const g=G,t=now(),q=P()[h];fsCand=null;if(!q){panel(1);return}
  const w=fsWait(g,h,t);if(w){msg('info','Noch '+fmt(w-t),'f');panel(1);return}
  const m=fsMine();m.l=t;m.p[h]=t;m.h=h;m.t=t;try{LS[fsKey('fs')]=JSON.stringify(m)}catch(e){}
  const f=(g.fz||{})[h];if(!f||f.t+fsTv(g)<t)db.ref(`games/${code}/fz/${h}`).set({h:uid,t}).catch(()=>{});
  lg('fs',{h,d:pos&&q.lat?Math.round(D(pos,q)):null});panel(1)}
// Hunter: laufender eigener Countdown (immer gleich, egal ob angekommen)
const fsHunt=(g,t)=>{const m=fsMine(),q=P()[m.h]||{};return m.h&&m.t&&t<m.t+fsTv(g)&&m.t>=(g.startAt||0)&&q.role==='hider'&&q.state==='alive'?m:null};
// Hider: Auslösung prüfen, Alarm, „Ich bleibe stehen“, Ablauf
function fsLoad(){try{return JSON.parse(LS[fsKey('fsh')]||'null')}catch(e){return null}}
function fsSave(){try{LS[fsKey('fsh')]=JSON.stringify({h:FSH,x:FSX})}catch(e){}}
function fsTick(g,m,t){
  if(FSH===null){const o=fsLoad();FSH=(o&&o.h)||0;FSX=(o&&o.x)||null}
  if(!fsOn(g)||g.status!=='running'||!m||m.role!=='hider'){fsAlarm(0);fsOv(null);return}
  const f=(g.fz||{})[uid];
  if(f&&f.t>=(g.startAt||0)&&(!FSH||FSH.k!==f.h+'_'+f.t)&&t<f.t+fsTv(g)){const hq=P()[f.h]||{},fresh=!!pos&&(TEST||Date.now()-lastFix<30000),hf=!!hq.lat&&(TEST||t-(hq.ts||0)<30000);
    const d=fresh&&hf?Math.round(D(pos,hq)):null,why=m.state!=='alive'?'frei? nein':hq.role!=='hunter'||hq.state!=='alive'?'hunter':!fresh?'eigenes GPS':!hf?'GPS Hunter':d>fsRv(g)?'zu weit':hkAct(g,uid)?'hackt':null;
    FSH={k:f.h+'_'+f.t,h:f.h,t0:f.t,ok:!why,a:0,done:0};fsSave();lg('fsh',{h:f.h,d,ok:!why,why});
    db.ref(`fzp/${code}/${uid}`).set({t:f.t,ok:!why}).catch(()=>{});lastSig=''}
  const H=FSH,end=H?H.t0+fsTv(g):0,run=H&&H.ok&&!H.done&&t<end&&m.state==='alive';
  if(H&&!H.done&&t>=end){H.done=1;
    if(H.ok&&H.a&&m.state==='alive'&&m.role==='hider'){const iu=end+Math.round((g.s.imm||120)*500),ps=pgK(g,iu).next;
      FSX={h:H.h,until:iu};db.ref(`games/${code}/players/${uid}`).update({immUntil:Math.max(iu,m.immUntil||0),pS:ps}).catch(()=>{});
      msg('bonus','Entkommen! Du bist '+fmt(iu-t)+' geschützt und siehst '+((P()[H.h]||{}).name||'den Hunter')+' live.');lg('fsx',{h:H.h,iu,ps})}
    else lg('fse',{ok:H.ok,a:!!H.a,st:m.state});
    fsSave();lastSig=''}
  fsAlarm(run&&!H.a);fsOv(run&&!H.a?H:null,end,t);
  if(run){const e=$('fscd');if(e)e.textContent=fmt(end-t)}
  if(FSX&&t>=FSX.until){FSX=null;fsSave();draw()}}
function fsStand(){if(!FSH||FSH.a)return;FSH.a=now();fsSave();db.ref(`fzp/${code}/${uid}/a`).set(FSH.a).catch(()=>{});lg('fsa',{dt:FSH.a-FSH.t0});fsAlarm(0);fsOv(null);lastSig='';panel(1)}
function fsOv(H,end,t){let e=$('fz');if(!H){if(e)e.remove();return}
  const q=P()[H.h]||{},rem=Math.max(0,Math.ceil((end-t)/1000)),T=fsTv(G)/1000;
  if(!e){e=document.createElement('div');e.id='fz';e.setAttribute('role','alertdialog');e.setAttribute('aria-modal','true');
    e.innerHTML=`<div class=fb><div class=fe>FESTGESETZT</div><div class=fr><div></div></div><div class=ft>Enttarnt!<br>Bleib stehen</div><div class=who><span class=av style="background:${colOf(H.h)};color:${inkOf(H.h)}">${esc(String(q.name||'?')[0].toUpperCase())}</span><b>${esc(q.name||'Ein '+HN(G))} hat dich im Visier</b></div><button class=fy onclick="fsStand()">Ich bleibe stehen</button></div>`;document.body.appendChild(e)}
  e.querySelector('.fr').style.setProperty('--p',(rem/T*100).toFixed(1)+'%');e.querySelector('.fr>div').textContent=rem}
// Alarm: Vibration (Android) bzw. Ton (iPhone), jede Sekunde neu bis „Ich bleibe stehen“
function fsAudio(){try{if(!fsAud){const C=window.AudioContext||window.webkitAudioContext;if(C)fsAud=new C()}if(fsAud&&fsAud.state==='suspended')fsAud.resume()}catch(e){}}
document.addEventListener('pointerdown',()=>{if(fsOn(G))fsAudio()},{passive:true});
function fsAlarm(on){if(!on){if(fsAK){fsAK=0;try{navigator.vibrate&&navigator.vibrate(0)}catch(e){}}return}
  const n=Date.now();if(n-fsAK<950)return;const first=!fsAK;fsAK=n;
  if(first&&(document.hidden||window.bcHidden))msg('fang','Festgesetzt! Bleib stehen','a');
  let v=false;try{v=!!(navigator.vibrate&&navigator.vibrate([600,400]))}catch(e){}
  if(!v){fsAudio();try{if(fsAud){const o=fsAud.createOscillator(),gn=fsAud.createGain(),c=fsAud.currentTime;o.type='square';o.frequency.value=880;gn.gain.setValueAtTime(.0001,c);gn.gain.exponentialRampToValueAtTime(.25,c+.02);gn.gain.setValueAtTime(.25,c+.25);gn.gain.exponentialRampToValueAtTime(.0001,c+.45);o.connect(gn).connect(fsAud.destination);o.start(c);o.stop(c+.5)}}catch(e){}}}
// Ping-Ausfall nach missglücktem Fang: der erste Ping nach Ende der Immunität (pS = dessen Zeitpunkt)
const fsSkip=(p,at)=>!!(p&&p.pS)&&Math.abs(p.pS-at)<3000;
// Panel-Teile
function fsHunterH(g,t){const m=fsHunt(g,t),w=fsWait(g,null,t);let h='';
  if(m){const q=P()[m.h]||{};h+=`<div class="card fzh"><div style="display:flex;align-items:center;gap:10px"><span class=av style="background:${colOf(m.h)};color:${inkOf(m.h)}">${esc(String(q.name||'?')[0].toUpperCase())}</span><div style="flex:1;min-width:0"><b>${esc(q.name||'?')} festgesetzt (noch ${cdT(m.t+fsTv(g),'')})</b></div></div></div>`}
  return [h,w?`<button class=fsb disabled>${cdT(w,'Wieder in ')}</button>`:`<button class=fsb onclick="fsBtn()">Festsetzen</button>`]}
function fsCandH(g){return `<div class=card style="display:grid;gap:10px"><div class=hd>Wen hast du im Visier?</div><div class=cgr>`+fsCand.filter(k=>P()[k]).map(k=>{const p=P()[k];return `<button class=cgt onclick="fsGo('${k}')"><span class=av style="background:${colOf(k)};color:${inkOf(k)}">${letOf(k)}</span><b>${esc(p.name)}</b></button>`}).join('')+`</div><button class=ghost style="margin:0" onclick="fsCand=null;panel(1)">Abbrechen</button></div>`}
function fsHiderH(g,t){const H=FSH;if(!fsOn(g)||!H||!H.ok||!H.a||H.done)return '';const end=H.t0+fsTv(g);if(t>=end)return '';const q=P()[H.h]||{};
  return `<div class="card fzh"><div style="display:flex;align-items:center;gap:10px"><span class=av style="background:${colOf(H.h)};color:${inkOf(H.h)}">${esc(String(q.name||'?')[0].toUpperCase())}</span><div style="flex:1;min-width:0"><b>Bleib stehen</b><small style="display:block">${esc(q.name||'Ein '+HN(g))} hat dich im Visier (noch <span id=fscd>${fmt(end-t)}</span>)</small></div></div></div>`}
const fsSig=(g,t)=>{if(!fsOn(g))return 0;const m=fsHunt(g,t);return[fsCand,m&&m.t,!!fsWait(g,null,t),FSH&&[FSH.k,FSH.ok,!!FSH.a,FSH.done,t<FSH.t0+fsTv(g)],FSX&&FSX.until]};

