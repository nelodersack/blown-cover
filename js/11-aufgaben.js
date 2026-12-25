// §AUFGABEN Hunter-Boni (hb*), Meeting (mt*), Aufgaben prüfen (chk), Evakuierung (rv*), Immunität, Hider-Aufgabenkarten (hTasks), Zuschauer, Radar, Inventar (hInv)
const hbRef=id=>db.ref(`games/${code}/hb/${uid}/${id}`);
function hbChoose(id,k,base){const g=G;if(hbItems(g).length>=(g.s.hbN||2)){hbPick={id,k,base};return panel(1)}hbCommit(id,k,base,null)}
function hbCommit(id,k,base,drop){const g=G,av=base+(g.s.hbC||0)*1000,u={[id]:{k,av}};if(drop)u[drop+'/d']=now();
  db.ref(`games/${code}/hb/${uid}`).update(u).then(()=>{hbPick=null;msg('bonus',HBK[k]+' erhalten');panel(1)}).catch(()=>msg('fehler','Fehler','f'))}
function hbSwap(drop){if(hbPick)hbCommit(hbPick.id,hbPick.k,hbPick.base,drop)}
function hbForfeit(id){const nm=id==='time'?HBK.bm:'Bonus';hbRef(id).set({k:'x'}).then(()=>{hbPick=null;msg('bonus',nm+' verfällt');panel(1)})}
function hbUse(id){const i=hbMine(G)[id];if(!i||i.u||i.d||now()<i.av)return;if(hbBlk(G,now()))return msg('bonus','Erst den neuen Bonus tauschen oder verfallen lassen','f');
  if(i.k==='live'){hbLive=id;return panel(1)}
  if(i.k==='bm'){if(bmMine(G,now()))return msg('bonus','Radar läuft noch','f');return hbRef(id+'/u').set(now()).then(()=>panel(1))}
  const t=now(),pts={},grey={},nm=[],ol=[];
  Object.entries(P()).forEach(([u,p])=>{if(p.role!=='hider'||p.state!=='alive')return;
    if(locatable(p,t,u)){pts[u]={lat:p.lat,lng:p.lng,name:p.name};lk[u]=pts[u]}else{(locWhy(p,t,u)==='old'?ol:nm).push(p.name);if(lk[u])grey[u]=lk[u]}});
  hbRef(id+'/u').set(t).then(()=>{xping={t,pts,grey};psave();db.ref(`games/${code}/xp`).push({t});
    blRef={p:Object.entries(pts).map(([k,v])=>[k,+(+v.lat).toFixed(5),+(+v.lng).toFixed(5)])};msg('ping','Extra-Ping!'+(nm.length?' Geschützt: '+nm.join(', '):'')+(ol.length?' Kein Signal: '+ol.join(', '):''));vib(300);draw();panel(1)})}
function hbLiveGo(h){const g=G,t=now(),id=hbLive,i=id&&hbMine(g)[id];if(!i||i.u||i.d)return;if(hbBlk(g,t)){hbLive=null;return msg('bonus','Erst den neuen Bonus tauschen oder verfallen lassen','f')}
  if(t<hbLock)return msg('info','Noch '+Math.ceil((hbLock-t)/1000)+' s','f');
  if(!locatable(P()[h],t,h)){hbLock=t+10000;return msg('info',locMsg(P()[h],t,h),'f')}
  const until=t+(g.s.hbL||60)*1000;
  hbRef(id+'/u').set(t).then(()=>{db.ref(`games/${code}/live/${h}/${uid}`).set(until);hbLive=null;msg('info','Live-Ortung läuft','f');draw();panel(1)})}
const mtRef=id=>db.ref(`games/${code}/tasks/${id}/p/${uid}`);
function mtD(k){const q=P()[k.a===uid?k.b:k.a];if(!q||!q.lat||!pos||now()-q.ts>30000)return null;return Math.round(D(pos,q))}
function mtChoice(id,c){const k=G.tasks&&G.tasks[id];if(!k||k.fin||k.ex)return;mtRef(id).set({c,ok:false})}
function mtUndo(id){const k=G.tasks&&G.tasks[id];if(!k||k.fin)return;const my=(k.p||{})[uid]||{},o={ok:false};if(my.c)o.c=my.c;mtRef(id).set(o)}
function mtConfirm(id){const k=G.tasks&&G.tasks[id];if(!k||k.fin||k.ex||k.sol)return;const my=(k.p||{})[uid]||{},ot=(k.p||{})[k.a===uid?k.b:k.a]||{},d=mtD(k),bon=bonOn(G);
  if(d===null||d>40)return msg('aufgabe','Dein Partner ist nicht nah genug','f');
  if(bon&&(!my.c||my.c===ot.c))return msg('aufgabe','Belohnungen müssen sich unterscheiden','f');
  const o={ok:true};if(my.c)o.c=my.c;mtRef(id).set(o).then(()=>{if(!mbOn())msg('aufgabe','Bestätigt, warte auf deinen Partner','f')})}   // Manuel 25.12.: Blatt bleibt offen („Warte auf Partner …“); sobald beide bestätigt haben, schließt mtDone es und es folgen Stempel und Bonus-Karte
// Meeting erfüllt (beide bestätigt): einmal je Gerät die Meldung „Meeting erfolgreich“ → Stempel wie beim Dead Drop (§BELOHNUNG), danach fliegt der Bonus ins Dock
function mtDone(g){if(!mbOn())return;Object.entries(g.tasks||{}).forEach(([id,k])=>{if(!isMt(id)||!k.fin||k.sol||(k.a!==uid&&k.b!==uid)||now()-k.fin>60000)return;const key='mtf_'+code+'_'+(g.rn||0)+'_'+id;
  if(LS[key])return;LS[key]='1';if(gdK==='t:'+id)gdClose();const c=((k.p||{})[uid]||{}).c;msg('aufgabe','Meeting erfolgreich'+(bonOn(g)&&c?': '+({bm:'Hunter-Radar',rad:'Satellitenbild'}[c]||''):''))})}
function mtTick(g){mtDone(g);Object.entries(g.tasks||{}).forEach(([id,k])=>{if(!isMt(id)||k.fin||k.ex||k.sol||(k.a!==uid&&k.b!==uid))return;
  const pa=(k.p||{})[k.a],pb=(k.p||{})[k.b];
  if(pa&&pb&&pa.ok&&pb.ok&&(!bonOn(g)||(pa.c&&pb.c&&pa.c!==pb.c)))db.ref(`games/${code}/tasks/${id}/fin`).set(now()).catch(()=>{})})}
function chk(id){const k=G.tasks&&G.tasks[id],m=P()[uid]||{};if(!k||!pos||m.state!=='alive')return;
  if(D(pos,k.loc)>40)return msg('aufgabe','Noch nicht vor Ort','f');
  if(isMt(id)){if(k.fin||k.ex||k.sol!==uid||now()<k.t0)return;return db.ref(`games/${code}/tasks/${id}/fin`).set(now()).then(()=>msg('aufgabe','Aufgabe erledigt'+(solRw(G)?': '+(ddBm(G,id)?'Hunter-Radar':'Satellitenbild'):'')))}
  if(isDd(id)){if(k.fin||k.pick||k.ex||now()<k.t0)return;const ref=db.ref(`games/${code}/tasks/${id}`);
    if(k.sol===uid)return ref.child('fin').set(now()).then(()=>msg('aufgabe','Aufgabe erledigt'+(solRw(G)?': '+((k.a===uid)===ddBm(G,id)?'Hunter-Radar':'Satellitenbild'):'')));
    const bo=bonOn(G),aBm=ddBm(G,id),bn=x=>x?'Hunter-Radar':'Satellitenbild';
    if(k.a===uid&&!k.dep&&!k.sol)return ref.child('dep').set({u:uid,t:now()}).then(()=>msg('aufgabe',bo?'Dossier abgelegt: '+bn(aBm):'Datenträger deponiert'));
    if(k.b===uid&&k.dep&&!k.sol)return ref.child('pick').set({u:uid,t:now()}).then(()=>msg('aufgabe',bo?'Dossier geöffnet: '+bn(!aBm):'Datenträger abgeholt'));
    return}
  if(id==='sh'){if(Object.keys(k.in||{}).length>=2)return msg('aufgabe','Safehouse bereits belegt','f');
    db.ref(`games/${code}/tasks/sh/in/${uid}`).set({t:now()}).then(()=>msg('aufgabe','Eingecheckt'))}
  else db.ref(`games/${code}/players/${uid}/state`).set('safe').then(()=>msg('aufgabe','Evakuiert: Du bist in Sicherheit'))}
const rvEl=()=>Object.entries(P()).filter(([u,p])=>p.role==='hider'&&p.state==='alive'&&!p.w).map(e=>e[0]);
function rvApply(k){const n=(k.rr||0)+1,alt=Object.values(k.alt||{});
  if(n>alt.length){msg('info','Keine weiteren Orte verfügbar','f');return db.ref(`games/${code}/tasks/sh/rv`).remove().catch(()=>{})}
  db.ref(`games/${code}/tasks/sh`).update({rr:n,loc:alt[n-1],rv:null}).catch(()=>{})}
function rvTog(){const k=G.tasks&&G.tasks.sh;if(!k||Object.keys(k.in||{}).length||(P()[uid]||{}).state!=='alive')return;
  const ref=db.ref(`games/${code}/tasks/sh/rv/${uid}`);
  if((k.rv||{})[uid])return ref.remove().catch(()=>{});
  const rv=Object.assign({},k.rv||{},{[uid]:true});
  if(rvEl().every(u=>rv[u]))return rvApply(k);
  ref.set(true).catch(()=>{})}
function rr(id){const k=G.tasks&&G.tasks[id];if(!k||isMt(id))return;if(id==='sh')return rvTog();
  if(isDd(id)){if(k.a!==uid||k.dep||k.sol||k.fin||k.ex)return}else if(Object.keys(k.in||{}).length)return;
  const n=(k.rr||0)+1,alt=Object.values(k.alt||{});if(n>alt.length)return msg('info','Keine weiteren Orte verfügbar','f');
  db.ref(`games/${code}/tasks/${id}`).update({rr:n,loc:alt[n-1]})}
function useImm(id,sec){const m=P()[uid]||{};if((m.immUntil||0)>now())return msg('bonus','Immunität läuft bereits','f');
  db.ref(`games/${code}/players/${uid}`).update({immUntil:now()+sec*1000,['used/'+id]:true}).then(()=>msg('bonus','Immunität aktiv'))}
// F1 (Impeccable-Kritik 19.12.): Werte in Blättern als Zeilen „Bezeichnung … Wert“ statt im Fließtext
const KV=rows=>'<div class=gkv>'+rows.filter(Boolean).map(([l,v])=>`<div><span>${l}</span><b>${v}</b></div>`).join('')+'</div>';
const RRB=(id,k)=>{const v=(k.rv||{}),el=rvEl(),n=el.filter(u=>v[u]).length;return `<button class="s g" onclick="rr('${id}')">${v[uid]?'Stimme zurücknehmen':'Ort nicht erreichbar?'} (${n} von ${el.length})</button>`};
function hTasks(g,t){let h='';const T=g.tasks||{},im=g.s.imm||120;
  ['sh','ev'].forEach(id=>{const k=T[id];if(!k||t<k.t0)return;
    const d=pos?Math.round(D(pos,k.loc)):null,near=d!==null&&d<=40,ins=Object.keys(k.in||{}),
      btn=(txt,fn)=>`<button ${near?'':'class=g disabled'} onclick="${fn}">${txt}${near?'':(d===null?' (warte auf GPS)':' (noch '+d+' m)')}</button>`;
    if(id==='sh'){const r=rankOf(k.in,uid);
      if(r)h+=`<div class=tk>${TH('home','Safehouse')}<small>Eingecheckt, Platz ${r}${r>2?': leider ohne Belohnung':''}.</small></div>`;
      else if(ins.length>=2)h+=`<div class=tk>${TH('home','Safehouse')}<small>Beide Plätze sind vergeben.</small></div>`;
      else h+=`<div class=tk>${TH('home','Safehouse')}<small>Erreiche den markierten Ort vor den anderen.</small>${KV([['Freie Plätze',(2-ins.length)+' von 2'],['Platz 1','Immunität '+fmt(im*1000)],['Platz 2','Immunität '+fmt(im*500)]])}${btn('Einchecken',"chk('sh')")} ${RRB('sh',k)}<small class=sub>Stimmen alle Hider zu, wird ein neuer Ort gewählt.</small></div>`}
    else h+=`<div class=tk>${TH('exit','Evakuierung')}<small>Erreiche den markierten Ort und bestätige, dann bist du in Sicherheit.</small><br>${btn('Evakuierung bestätigen',"chk('ev')")} ${RRB('ev',k)}</div>`});
  Object.keys(T).filter(isDd).sort().forEach(id=>{const k=T[id];if(t<k.t0)return;
    const mA=k.a===uid,mB=k.b===uid;if(!mA&&!mB)return;
    const d=pos?Math.round(D(pos,k.loc)):null,near=d!==null&&d<=40,
      btn=(txt,fn)=>`<button ${near?'':'class=g disabled'} onclick="${fn}">${txt}${near?'':(d===null?' (warte auf GPS)':' (noch '+d+' m)')}</button>`,
      bo=bonOn(g)&&!k.sol,mine=bonOn(g)?(myItems(g).find(i=>i.id===id+(mA?'a':'b'))||null):null,
      rw=bo?KV([['Belohnung',mA?'Hunter-Radar oder Satellitenbild':'der andere Bonus'],mA?['','dein Partner bekommt den anderen']:null]):'',H=x=>`<div class=tk>${TH('box','Dead Drop')}<small>${x[0]}</small>${x[1]?x[1]:''}</div>`;
    if(k.ex)h+=H(['Verfallen: Dein Partner wurde gefangen und es gibt keinen Ersatz. Du hast keine Aufgabe mehr.']);
    else if(k.fin||k.pick||(mA&&k.dep))h+=H([(mA&&k.dep?'Dossier abgelegt. Aufgabe erledigt.':mB&&k.pick?'Dossier geöffnet. Aufgabe erledigt.':'Aufgabe erledigt.')+(mine?' Deine Belohnung: '+ITN(mine)+'.':'')]);
    else if(k.sol===uid)h+=H([solTx(g,k),btn('Bestätigen',`chk('${id}')`)]);
    else if(mA)h+=H(['Deponiere den Datenträger am markierten Ort.',rw+btn('Deponieren',`chk('${id}')`)+` ${RRB(id,k)}`]);
    else if(!k.dep)h+=H(['Warte, bis dein Informant den Datenträger deponiert hat.']);
    else h+=H([(k.cmp?cmpTx(g)+' ':'')+'Der Datenträger liegt bereit. Hole ihn am markierten Ort ab.',rw+btn('Abholen',`chk('${id}')`)])});
  Object.keys(T).filter(isMt).sort().forEach(id=>{const k=T[id];if(t<k.t0)return;const mA=k.a===uid,mB=k.b===uid;if(!mA&&!mB)return;
    const o=mA?k.b:k.a,on=esc((P()[o]||{}).name||'Partner'),H=x=>`<div class=tk>${TH('meet','Meeting')}<small>${x[0]}</small>${x[1]?'<br>'+x[1]:''}</div>`,
      bon=bonOn(g)&&!k.sol,CH={bm:'Hunter-Radar',rad:'Satellitenbild',imm:'Immunität '+fmt((g.s.imm||120)*1000)};
    if(k.ex){h+=H(['Verfallen: Dein Partner wurde gefangen und es gibt keinen Ersatz. Du hast keine Aufgabe mehr.']);return}
    if(k.fin){const c=k.p&&k.p[uid]&&k.p[uid].c;h+=H(['Treffen erfolgreich. Aufgabe erledigt.'+(bon&&c?' Du erhältst: '+CH[c]+'.':'')]);return}
    if(k.sol===uid){const d=pos?Math.round(D(pos,k.loc)):null,near=d!==null&&d<=40;
      h+=H([solTx(g,k),`<button ${near?'':'class=g disabled'} onclick="chk('${id}')">Bestätigen${near?'':(d===null?' (warte auf GPS)':' (noch '+d+' m)')}</button>`]);return}
    const my=(k.p||{})[uid]||{},ot=(k.p||{})[o]||{},d=mtD(k),near=d!==null&&d<=40,same=bon&&my.c&&my.c===ot.c,can=near&&(!bon||(my.c&&my.c!==ot.c));
    let y='';
    if(bon)y+=['bm','rad'].map(c=>`<button class="s ${my.c===c?'':'g'}" ${my.ok?'disabled':''} onclick="mtChoice('${id}','${c}')">${CH[c]}</button>`).join(' ')+`<br><small>${on} wählt: ${ot.c?CH[ot.c]:'noch nichts'}${same?' (gleiche Wahl: bitte abstimmen)':''}</small><br>`;
    y+=`<small>${on} hat ${ot.ok?'bestätigt ✓':'noch nicht bestätigt'}.</small><br>`;
    y+=my.ok?`<small>Du hast bestätigt.</small> <button class="s g" onclick="mtUndo('${id}')">Zurücknehmen</button>`
      :`<button ${can?'':'class=g disabled'} onclick="mtConfirm('${id}')">Treffen bestätigen${can?'':(d===null?' (Standort des Partners unbekannt)':d>40?' (noch '+d+' m)':!my.c?' (erst wählen)':' (Wahl muss sich unterscheiden)')}</button>`;
    y+=` <button class="s g" onclick="chOpenDm('${o}')">Nachricht an ${on}</button>`;
    h+=H([`Triff dich mit <b>${on}</b>. Einigt euch im privaten Chat auf einen Ort.${bon?' Jeder wählt seine Belohnung, ihr müsst unterschiedlich wählen.':''}`,y])});
  return h}
const isSpec=m=>!!m&&!!m.role&&!!m.state&&m.state!=='alive';
function specView(g,t){const T=g.tasks||{},ex=ui.specX||(ui.specX={}),sq=(i,c,l)=>`<span class="zs ${c}" title="${l}">${ic(i)}</span>`,ci=(i,c,l)=>`<span class="zc ${c}" title="${l}">${ic(i)}</span>`;
  const row=(u,p,st,sc,icons,det)=>`<button class="zr${ex[u]?' on':''}" onclick="ui.specX['${u}']=!ui.specX['${u}'];panel(1)" aria-expanded="${!!ex[u]}"><span class=av style="background:${colOf(u)};color:${inkOf(u)}">${esc(String(p.name||'?')[0].toUpperCase())}</span><span class=zn><b>${esc(p.name)}</b><span class=zi>${icons||'<small>keine Aufgabe</small>'}</span></span><span class="zst ${sc}">${st}</span></button>${ex[u]&&det?`<div class=zd>${det}</div>`:''}`;
  const hs=Object.entries(P()).filter(([k,p])=>p.role==='hider'),hu=Object.entries(P()).filter(([k,p])=>p.role==='hunter').sort((a,b)=>(a[1].zt||0)-(b[1].zt||0)),fr=hs.filter(([k,p])=>p.state==='alive').length;
  let h=`<small class=mut style="margin-top:-6px">Tippe auf eine Person für Details. Gefüllte Symbole sind erledigt bzw. eingesetzt.</small>`;
  h+=`<div class=gh><span>Hider · ${fr} frei</span></div><div class=grp>`+hs.map(([u,p])=>{
    const st=p.state==='alive'?'frei':p.state==='caught'?'gefangen':p.state==='safe'?'in Sicherheit':p.state==='quit'?'aufgegeben':'Signal weg',tk=[];let ic_='';
    Object.entries(T).forEach(([id,k])=>{
      if(isDd(id)&&(k.a===u||k.b===u)){const A=k.a===u,done=k.fin||k.pick||(A&&k.dep),c=k.ex||t<k.t0?'off':done?'done':'',x='Dead Drop ('+(A?'deponieren':'abholen')+'): '+(k.ex?'verfallen':done?'erledigt':t<k.t0?'noch nicht gestartet':'offen');tk.push(x);ic_+=sq('box',c,x)}
      if(isMt(id)&&(k.a===u||k.b===u)){const q=P()[k.a===u?k.b:k.a]||{},c=k.ex||t<k.t0?'off':k.fin?'done':'',x='Meeting mit '+esc(q.name||'?')+': '+(k.ex?'verfallen':k.fin?'erledigt':t<k.t0?'noch nicht gestartet':'offen');tk.push(x);ic_+=sq('meet',c,x)}
      if(id==='sh'){const r=rankOf(k.in,u),full=Object.keys(k.in||{}).length>=2,x='Safehouse: '+(r?'Platz '+r:t<k.t0?'noch nicht gestartet':full?'nicht erreicht':'offen');tk.push(x);ic_+=sq('home',r?'done':t<k.t0||full?'off':'',x)}
      if(id==='hk'){const a=Object.values(k.at||{}).find(x=>x.p&&x.p[u]);let x=null,c='';if(a){x='Terminal: '+(a.e?(a.e.k==='ok'?'erfolgreich':'beendet'):'hackt gerade');c=a.e?(a.e.k==='ok'?'done':'off'):'run'}else if(t>=k.t0&&!k.res)x='Terminal: möglich';if(x){tk.push(x);ic_+=sq('hack',c,x)}}
      if(id==='ev'){const x='Evakuierung: '+(p.state==='safe'?'erreicht':t<k.t0?'noch nicht gestartet':'offen');tk.push(x);ic_+=sq('exit',p.state==='safe'?'done':t<k.t0?'off':'',x)}});
    const its=myItems(g,u),im=(p.immUntil||0)>t;
    its.forEach(i=>{const us=p.used&&p.used[i.id];ic_+=ci(i.type==='radar'?'sat':i.type==='bm'?'radar':'shield','bon'+(us?' done':''),ITN(i)+(us?' (eingesetzt)':''))});
    const det=(tk.length?tk.join('<br>'):'Keine Aufgabe')+(its.length?'<br>Boni: '+its.map(i=>ITN(i)+(p.used&&p.used[i.id]?' (eingesetzt)':'')).join(', '):'')+(im?'<br>Schutz noch '+fmt(p.immUntil-t):'');
    return row(u,p,st+(im?' · Schutz':''),p.state==='alive'?'ok':p.state==='safe'?'safe':'bad',ic_,det)}).join('')+`</div>`;
  h+=`<div class=gh><span>${HNP(g)} · ${hu.length}</span></div><div class=grp>`+hu.map(([u,p])=>{
    const SL={alive:'jagt',dq:'Signal weg',quit:'aufgegeben'},it=p.state==='alive'&&hbOn(g)?hbItems(g,u):[],HI={live:'live',ping:'extra',bm:'radar'};
    const ic_=it.map(([id,i])=>ci(HI[i.k]||'gift','bon'+(t<i.av?' off':''),HBK[i.k]+(t<i.av?' (Cooldown)':''))).join('');
    const det=hbOn(g)&&p.state==='alive'?'Boni: '+(it.length?it.map(([id,i])=>HBK[i.k]+(t<i.av?' (Cooldown)':'')).join(', '):'keine'):'';
    const zs=p.zt&&p.state==='alive'?(p.zd?'infiziert':'Verwandlung'):'';
    return row(u,p,zs||SL[p.state]||p.state,p.state==='alive'?'hu':'bad',ic_||'<small>keine Boni</small>',(p.zt?'Infiziert nach '+fmt(Math.max(0,p.zt-rs(g)))+(p.zb&&P()[p.zb]?' von '+esc(P()[p.zb].name):'')+(det?'<br>':''):'')+det)}).join('')+`</div>`;
  return h}
function useRadar(id){const pts=Object.values(P()).filter(p=>p.role==='hunter'&&p.lat).map(p=>({lat:p.lat,lng:p.lng,name:p.name}));
  db.ref(`games/${code}/players/${uid}/used/${id}`).set(true).then(()=>{radar={t:now(),pts};msg('bonus','Satellitenbild aktiv ('+sbV(G.s)+' s)');draw();panel(1)})}
// Ende eines eigenen Bonus melden (nur wenn er in dieser Sitzung lief): Schutz (Safehouse/Terminal), Live-Standort der Hunter
const BE={imm:false,live:{}};
function bnEnd(g,m,t){const al=m.state==='alive';
  const on=al&&m.role==='hider'&&(m.immUntil||0)>t;if(BE.imm&&!on&&al)msg('bonus','Immunität abgelaufen');BE.imm=on;
  const L_={};if(al&&m.role==='hunter')Object.entries(g.live||{}).forEach(([h,o])=>{if(o&&o[uid]>t&&(P()[h]||{}).role==='hider')L_[h]=1});
  Object.keys(BE.live).forEach(h=>{const p=P()[h];if(!L_[h]&&p&&p.state==='alive'&&p.role==='hider')msg('bonus','Live-Standort von '+p.name+' beendet')});BE.live=L_}
// §RADAR Bonus Radar: Hunter-Radar (Hider, zählt Hunter) / Hider-Radar (Hunter, zählt Hider) im Umkreis; HUD-Zahl, Meldung bei jeder Änderung, Sonar-Kreis (bmOv)
const bmKey=id=>'bm_'+code+'_'+((G&&G.rn)||0)+'_'+id;
// eigenes laufendes Radar: Hunter über hb/<uid>/<id>/u, Hider über den Startzeitpunkt im LS (nach Neuladen ohne Eintrag = abgelaufen)
function bmMine(g,t){const m=P()[uid]||{};if(m.state!=='alive'||!g.s)return null;const T=bmTv(g.s)*1000;
  if(m.role==='hunter'){for(const [id,i] of Object.entries(hbMine(g)))if(i.k==='bm'&&i.u&&t-i.u<T)return{id,t0:i.u,end:i.u+T,h:1};return null}
  if(m.role==='hider')for(const i of myItems(g))if(i.type==='bm'&&m.used&&m.used[i.id]){let t0=0;try{t0=+LS[bmKey(i.id)]||0}catch(e){}if(t0&&t-t0<T)return{id:i.id,t0,end:t0+T,h:0}}
  return null}
const BM={id:null,end:0,in:new Set(),n:-1,ov:null};
function useBm(id){if(bmMine(G,now()))return msg('bonus','Radar läuft noch','f');try{LS[bmKey(id)]=String(now())}catch(e){}
  db.ref(`games/${code}/players/${uid}/used/${id}`).set(true).then(()=>panel(1)).catch(()=>msg('fehler','Fehler','f'))}
// Gegner im Umkreis; Hysterese: drin ab ≤ R, wieder draußen erst ab > R + 15 m
function bmCount(g,t,a){if(!pos)return null;const R=bmRv(g.s),o=new Set();
  Object.entries(P()).forEach(([u,p])=>{if(u===uid)return;
    if(!(a.h?p.role==='hider'&&locatable(p,t,u):p.role==='hunter'&&p.state==='alive'&&!!p.lat&&t-(p.ts||0)<30000))return;
    const d=D(pos,p);if(d<=R||(BM.in.has(u)&&d<=R+15))o.add(u)});
  return o}
function bmTick(g,t){const a=g.status==='running'?bmMine(g,t):null;
  if(!a){if(BM.id){const exp=t>=BM.end-1500;BM.id=null;BM.in=new Set();BM.n=-1;bmOv(null);if(exp)msg('bonus',(BM.h?'Hider':'Hunter')+'-Radar beendet');lg('bm',{off:1});panel(1)}return ''}
  const nm=a.h?'Hider-Radar':'Hunter-Radar',gg=a.h?'Hider':'Hunter',first=BM.id!==a.id;
  if(first){BM.id=a.id;BM.h=a.h;BM.end=a.end;BM.in=new Set();BM.n=-1;lg('bm',{on:a.id,h:a.h,R:bmRv(g.s),T:bmTv(g.s)});}
  BM.end=a.end;const s=bmCount(g,t,a);
  if(!s){bmOv(null);if(BM.n!==-2){BM.n=-2;msg('bonus',nm+': kein GPS-Signal')}TS.st.push({k:'bm',l:'Radar: kein Signal',e:a.end,c:'var(--ok)',two:1});return''}
  BM.in=s;const n=s.size;
  if(n!==BM.n){const was=BM.n;BM.n=n;lg('bm',n);
    msg('bonus',n?`${nm}: ${n} ${gg} in der Nähe`:first?`${nm} aktiv: niemand in der Nähe`:`${nm}: niemand mehr in der Nähe`);
    if(n>Math.max(0,was))vib([150,80,150])}
  bmOv(pos,bmRv(g.s),n>0);
  TS.st.push({k:'bm',l:`Radar · ${n} Gegner`,e:klOn()?0:a.end,c:'var(--ok)',two:1});return''}
// Sonar-Kreis als SVG-Overlay (skaliert mit der Karte); Drehung und Puls nur per CSS, kein Neuzeichnen pro Bild
const BMSVG=(()=>{let w='';const R=49,P=a=>(R*Math.sin(a*Math.PI/180)).toFixed(2)+' '+(-R*Math.cos(a*Math.PI/180)).toFixed(2);
  for(let i=0;i<6;i++)w+=`<path d="M0 0L${P(-6*i)}A${R} ${R} 0 0 0 ${P(-6*(i+1))}Z" fill-opacity="${(.25*(1-i/6)).toFixed(3)}"/>`;
  return `<circle class=bf r=49 vector-effect=non-scaling-stroke /><circle class=bi r=16.3 vector-effect=non-scaling-stroke /><circle class=bi r=32.7 vector-effect=non-scaling-stroke /><g class=bs>${w}<line x2=0 y2=-49 class=bn vector-effect=non-scaling-stroke /></g><circle class=bp r=49 vector-effect=non-scaling-stroke />`})();
function bmOv(p,R,hit){if(!p){if(BM.ov){map.removeLayer(BM.ov);BM.ov=null}return}
  const dy=R/111320,dx=R/(111320*Math.cos(p.lat*Math.PI/180)),b=L.latLngBounds([p.lat-dy,p.lng-dx],[p.lat+dy,p.lng+dx]);
  if(!BM.ov){const e=document.createElementNS('http://www.w3.org/2000/svg','svg');e.setAttribute('viewBox','-50 -50 100 100');e.innerHTML=BMSVG;
    BM.ov=L.svgOverlay(e,b,{interactive:false,className:'bmr'}).addTo(map)}else BM.ov.setBounds(b);
  BM.ov.getElement().classList.toggle('hit',!!hit)}
