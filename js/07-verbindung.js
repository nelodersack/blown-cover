// §GPS startGPS, write
let gpsErr=null,gpsWid=null,gpsTt=0,fixEma=0; // fixEma: typischer Abstand der Standort-Meldungen (ms)
function startGPS(){if(startGPS.on)return;startGPS.on=1;
  if(TEST){const put=(la,ln)=>{pos={lat:la,lng:ln};lastFix=Date.now();write(1)};
    navigator.geolocation.getCurrentPosition(q=>put(q.coords.latitude,q.coords.longitude),()=>{const c=map.getCenter();put(c.lat,c.lng)},{timeout:4000});
    setInterval(()=>{if(pos)lastFix=Date.now()},5000);return}
  try{navigator.permissions&&navigator.permissions.query({name:'geolocation'}).then(r=>{r.onchange=()=>{if(r.state==='denied')gpsErr={code:1,message:'verweigert'}}})}catch(x){}
  // Sprungfilter: Eine Messung, die mehr als 10 m/s Tempo (mind. 50 m) zum letzten gültigen Standort bedeuten würde, gilt erst,
  // wenn die nächste Messung sie bestätigt (< 40 m daneben). Nach 15 s ohne gültige Messung wird wieder alles übernommen.
  const jf={a:null,p:null},onFix0=p=>{const q={lat:p.coords.latitude,lng:p.coords.longitude},t=Date.now(),a=jf.a;
    if(a&&t-a.t<15000){const d=D(a,q),dt=Math.max(1,(t-a.t)/1000);
      if(d>Math.max(50,10*dt)){const c=jf.p&&D(jf.p,q)<40;
        if(!c){jf.p={lat:q.lat,lng:q.lng};stCnt('j');lg('gj',[Math.round(d),Math.round(p.coords.accuracy||0),Math.round(dt)]);return}}}
    jf.a={lat:q.lat,lng:q.lng,t};jf.p=null;onFix(p)};
  const onFix=p=>{if(gpsErr)lg('gps','ok');gpsErr=null;gAcc=p.coords.accuracy;AL.fx++;const pg=lastFix?Date.now()-lastFix:0;if(pg>0&&pg<60000)fixEma=fixEma?fixEma*.7+pg*.3:pg;pos={lat:p.coords.latitude,lng:p.coords.longitude};lastFix=Date.now();if(Date.now()-(onFix0.ls||0)>60000){onFix0.ls=Date.now();try{LS.lpos=JSON.stringify({lat:+pos.lat.toFixed(5),lng:+pos.lng.toFixed(5)})}catch(e){}}
    if(G&&G.status==='running'&&pg>gwE(G)){const mm=P()[uid];rcn()}
    const g=$('gs');if(g)g.textContent='GPS bereit ✓';if(!G&&!fitted)map.setView([pos.lat,pos.lng],16);write()};
  if(NB){ // App-Modus: Standort kommt vom Hintergrunddienst der Android-App
    window.bcNativePos=(la,ln,ac)=>onFix0({coords:{latitude:la,longitude:ln,accuracy:ac}});
    window.bcNativeErr=(code,msg)=>{gpsErr={code:code===1?1:2,message:msg};lg('gps',[code,String(msg||'').slice(0,60)])};
    try{const q=NB.lastPos();if(q){const o=JSON.parse(q);if(o&&o.lat)onFix0({coords:{latitude:o.lat,longitude:o.lng,accuracy:o.acc}})}}catch(x){}
    try{NB.log('Seite: App-Modus aktiv')}catch(x){}
    return}
  gpsWid=navigator.geolocation.watchPosition(onFix0,
    e=>{gpsErr=e;lg('gps',[e.code,String(e.message||'').slice(0,60)]);const t=Date.now();if(t-gpsTt>15000){gpsTt=t;msg('fehler','GPS: '+e.message,'f')}
      if(e.code===1){try{navigator.geolocation.clearWatch(gpsWid)}catch(x){}startGPS.on=0;setTimeout(startGPS,3000)}},{enableHighAccuracy:true,maximumAge:0,timeout:20000})}
function write(f){crs();rpOwn();fmCenter(true);if(!code||!pos||!G||((G.players||{})[uid]||{}).role==='spec')return;const t=Date.now();if(!f&&t-lastW<4000)return;lastW=t;
  if(!wrOld)wrOld=Date.now();
  db.ref(`games/${code}/players/${uid}`).update(G.status==='over'?{ts:now()}:{lat:pos.lat,lng:pos.lng,ts:now()}).then(()=>{wrOld=0;lastAck=Date.now()},()=>{wrOld=0})}

// §JOIN Erstellen/Beitreten (mk, join, appReady)
// App: Standort/Berechtigungen erst hier abfragen. Fehlt etwas, zeigt die App „Bereit machen“ und ruft danach bcReady().
let bcPass=false;function appReady(go){if(bcPass){bcPass=false;return true}try{if(!NB||!NB.ready||NB.ready())return true}catch(e){return true}window.bcReadyGo=go;return false}
window.bcReady=()=>{const f=window.bcReadyGo;window.bcReadyGo=null;if(f){bcPass=true;f()}};window.bcReadyCancel=()=>{window.bcReadyGo=null};
async function mk(){if(!appReady(mk))return;me.name=($('nm').value.trim()||'Agent').slice(0,16);LS.n=me.name;startGPS();
  if(!pos){const b=$('mkb');b.textContent='GPS wird gesucht…';b.disabled=true;
    gpsErr=null;for(let i=0;i<100&&!pos;i++){await new Promise(r=>setTimeout(r,200));if(gpsErr&&((gpsErr.code===1&&i>4)||i>50))break}
    if(!pos){const b2=$('mkb')||b;b2.textContent='Spiel erstellen';b2.disabled=false;return msg('fehler','Kein GPS – bitte Standort einschalten','f')}}
  let c='';for(let k=0;k<8;k++){c=Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b&31]).join('');
    try{if(!(await Promise.race([db.ref('games/'+c+'/status').get(),new Promise((_,j)=>setTimeout(j,6000))])).exists())break}catch(e){break}}
  const tmo=new Promise((_,j)=>setTimeout(()=>j(new Error('timeout')),12000));
  try{await Promise.race([tmo,db.ref('games/'+c).set({host:uid,status:'lobby',c:pos,s:Object.assign({mode:'survive',taskR:0,shOn:true,bon:true,hbOn:true,hbN:2,gw:20,gd:60},aoOn()?{tsol:true}:{},preOf(60))})]);const b=$('mkb');if(b)b.textContent='Spiel erstellen'}catch(e){const b=$('mkb');if(b){b.textContent='Spiel erstellen';b.disabled=false}return msg('fehler','Keine Verbindung zur Datenbank','f')}
  join(c)}
function jn(){if(!appReady(jn))return;me.name=($('nm').value.trim()||'Agent').slice(0,16);LS.n=me.name;startGPS();const c=$('cd').value.trim().toUpperCase();LINKC='';join(c).then(()=>{if(!G)panel()})}
async function join(c){
  if(!/^[A-Z2-9]{4,6}$/.test(c))return msg('fehler','Code unbekannt','f');
  let st,had;
  try{const [a,b]=await Promise.race([Promise.all([db.ref('games/'+c+'/status').get(),db.ref(`games/${c}/players/${uid}`).get()]),new Promise((_,j)=>setTimeout(()=>j(new Error('timeout')),8000))]);st=a.val();had=b.val()}
  catch(e){// Wiedereinstieg (gespeicherter Code) ohne Netz: alle 5 s neu versuchen statt auf dem Startbildschirm zu bleiben
    if(LS.c===c&&!code){lg('rejoin',String(e&&e.message||e).slice(0,40));msg('info','Keine Verbindung – neuer Versuch …',join.rt?'p':'h');clearTimeout(join.rt);join.rt=setTimeout(()=>{if(!code&&LS.c===c)join(c)},5000);return}
    return msg('fehler','Beitritt nicht möglich','f')}
  clearTimeout(join.rt);join.rt=0;
  if(st==null){LS.removeItem('c');return msg('fehler','Lobby nicht gefunden','f')}
  if(st==='over'&&!had){LS.removeItem('c');return msg('info','Lobby ist bereits geschlossen','f')}
  const spec=st!=='lobby'&&!had;
  if(had&&had.lf){LS.removeItem('c');return msg('info','Du hast dieses Spiel verlassen','f')}
  code=c;LS.c=c;
  if(spec){try{await db.ref(`games/${c}/players/${uid}`).set({name:me.name||'Agent',role:'spec',state:'spec',j:now()});msg('info','Das Spiel läuft schon – du schaust zu','f')}catch(e){code=null;LS.removeItem('c');return msg('fehler','Beitritt nicht möglich','f')}}
  else if(!had){const pl0={name:me.name||'Agent',role:'hider',state:'alive',j:now()};   // Farbe vergibt danach autoCol (Schichtregel)
    try{await db.ref(`games/${c}/players/${uid}`).set(pl0)}catch(e){code=null;LS.removeItem('c');return msg('fehler','Beitritt nicht möglich','f')}}
  const lost=()=>{if(leaving)return;LS.removeItem('c');msg('info','Du bist nicht mehr in diesem Spiel','f');setTimeout(()=>location.reload(),1200)};
  evSince=now()-1000;db.ref(`games/${c}/ev`).limitToLast(20).on('child_added',sn=>{const e=sn.val();if(e&&e.t>=evSince&&e.u!==uid&&typeof e.x==='string'){const a=evArt(sn.key);note(a[0],e.x,a[1])}},()=>{});
  db.ref('games/'+c).on('value',s=>{if(!s.exists()){LS.removeItem('c');location.reload();return}G=s.val();onData()},lost)}

// §DIALOG dlg()
// Rückfragen und Fehler als kleines Blatt derselben Art (KONZEPT_Design.md „Fenstersprache“): Titel, Text, ggf. Eingabe, Hauptknopf (rot) + Textknopf.
// Zusatzknöpfe btns:[{l,v,bad,ic}] als Zweitknöpfe; Ergebnis v. Schließen ohne Wahl = false (mit Eingabe null).
function dlg(o){return new Promise(res=>{if($('dlg'))shClose('dlg');const prev=document.activeElement;let fin=false;
  const done=v=>{if(fin)return;fin=true;shClose(e,v)},
    body=(o.x?`<p>${o.x}</p>`:'')+(o.inp?`<input id=dli maxlength=${o.max||40} placeholder="${esc(o.ph||'')}" autocomplete=off>`:''),
    foot=(o.btns?o.btns.map((b,i)=>`<button class="btn ${b.bad?'':'sec'}" data-bi="${i}">${b.ic?ic(b.ic):''}${esc(b.l)}</button>`).join(''):'')
      +(o.ok===null?'':`<button id=dlo class="btn">${esc(o.ok||'OK')}</button>`)+`<button class="btn txt" id=dlc>${esc(o.no||'Abbrechen')}</button>`,
    e=shOpen({id:'dlg',t:esc(o.t),h:body,f:foot,cls:'sm',close:v=>{fin=true;try{prev&&prev.focus&&prev.focus()}catch(x){}res(v===undefined?(o.inp?null:false):v)}}),
    inp=e.querySelector('#dli'),ok=()=>{if(inp){const v=inp.value.trim();if(!v){inp.focus();return}done(v)}else done(true)};
  e.querySelectorAll('[data-bi]').forEach(b=>b.onclick=()=>done(o.btns[+b.dataset.bi].v));
  const dlo=e.querySelector('#dlo');if(dlo)dlo.onclick=ok;e.querySelector('#dlc').onclick=()=>done(o.inp?null:false);
  if(inp)inp.onkeydown=v=>{if(v.key==='Enter'){v.preventDefault();ok()}};
  setTimeout(()=>{if(inp)inp.focus();else{const b=e.querySelector('#dlo')||e.querySelector('#dlc');if(b)b.focus({focusVisible:false})}},30)})}   // kein Fokusrahmen beim Öffnen (Feinschliff 4)

