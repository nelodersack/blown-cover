// ===== js/01-grundlagen.js =====
// §INIT Firebase-Konfiguration, NB (App-Bridge), TEST (#test), LS
['cb','lgk','nb'].forEach(i=>{const b=document.getElementById(i);if(b)document.getElementById('rail').append(b)});   // Kartenleiste: Chat, Lagebericht, Kompass
firebase.initializeApp({
  apiKey:"AIzaSyD0T2moi4bFBaOpJyiRWRD7iBinnuyh9N0",
  authDomain:"blown-cover.firebaseapp.com",
  databaseURL:"https://blown-cover-default-rtdb.europe-west1.firebasedatabase.app",
  projectId:"blown-cover",
  storageBucket:"blown-cover.firebasestorage.app",
  messagingSenderId:"438869180715",
  appId:"1:438869180715:web:23b80fe08b035bc56d456e"
});
const db=firebase.database();
const NB=window.BlownNative||null,TEST=/test/.test(location.hash),LS=TEST?sessionStorage:localStorage;
// §ANALYSE Analyse-Protokoll während der Runde (lg*, AL)
// ===== Analyse-Modus (Host schaltet in der Lobby ein; Protokoll nur für den Host, erst nach Rundenende) =====
let gAcc=null;
const AL={pend:{},pto:0,on:0,key:'',ev:[],sm:[],prev:null,fx:0,up:0,upP:null,tries:0,dev:null,l1:Date.now(),sid:Math.random().toString(36).slice(2,8)};
function lg(k,d){if(!AL.on)return;if(AL.ev.length<40000)AL.ev.push([Date.now()+off,k,d===undefined?null:d])}
function lgSave(){if(!AL.on||!AL.key)return;try{LS.setItem(AL.key,JSON.stringify({ev:AL.ev,sm:AL.sm,dev:AL.dev}))}catch(e){}}
function lgFlat(o,p,out,d){for(const k in o){if(k==='ts'||k==='prev')continue;const v=o[k];if(v&&typeof v==='object'&&d<5)lgFlat(v,p+k+'/',out,d+1);else out[p+k]=typeof v==='string'?v.slice(0,120):v}}
function lgStart(){if(AL.on||!G||!code)return;AL.on=1;AL.key='bcl_'+code+'_'+(G.rn||0);AL.ev=[];AL.sm=[];AL.prev=null;AL.up=0;AL.tries=0;AL.dev=null;let rest=0;
  try{const o=JSON.parse(LS.getItem(AL.key)||'null');if(o&&o.ev){AL.ev=o.ev;AL.sm=o.sm||[];AL.dev=o.dev||null;rest=1}}catch(e){}
  let nav='';try{nav=performance.getEntriesByType('navigation')[0].type}catch(e){}
  lg('boot',{sid:AL.sid,nav,restored:rest,vis:document.visibilityState,rn:G.rn||0});
  if(!AL.dev){const c=navigator.connection||{};AL.dev={ua:navigator.userAgent,platform:navigator.platform||'',lang:navigator.language,tz:(Intl.DateTimeFormat().resolvedOptions()||{}).timeZone,scr:[screen.width,screen.height,window.devicePixelRatio||1],win:[innerWidth,innerHeight],mem:navigator.deviceMemory||null,cpu:navigator.hardwareConcurrency||null,standalone:!!(window.matchMedia&&matchMedia('(display-mode: standalone)').matches),conn:{t:c.effectiveType||null,dl:c.downlink||null,rtt:c.rtt||null,sd:!!c.saveData},wakeLock:!!navigator.wakeLock,test:!!TEST,app:!!NB}}
  try{navigator.permissions&&navigator.permissions.query({name:'geolocation'}).then(r=>{lg('perm',r.state);r.addEventListener('change',()=>lg('perm',r.state))})}catch(e){}
  try{navigator.getBattery&&navigator.getBattery().then(b=>{const f=()=>lg('bat',[Math.round(b.level*100),b.charging?1:0]);f();b.addEventListener('levelchange',f);b.addEventListener('chargingchange',f)})}catch(e){}}
function lgFlush(){const p=AL.pend;AL.pend={};for(const k in p)if(p[k][0]!==p[k][1])lg('g',[k,p[k][0],p[k][1]])}
function lgOff(){try{LS.removeItem(AL.key)}catch(e){}AL.on=0;AL.key='';AL.ev=[];AL.sm=[];AL.prev=null;AL.up=0}
function lgData(){try{if(!G||!code)return;const want=!!(G.s&&G.s.an);
  if(AL.on&&(!want||AL.key!=='bcl_'+code+'_'+(G.rn||0)))lgOff();
  if(!AL.on&&want)lgStart();if(!AL.on)return;
  const f={};lgFlat(G,'',f,0);const pv=AL.prev;
  if(pv){for(const k in f)if(pv[k]!==f[k]){const o=pv[k]===undefined?null:pv[k];if(G.status==='lobby'&&k.indexOf('s/')===0&&pv[k]!==undefined){const q=AL.pend[k];AL.pend[k]=q?[q[0],f[k]]:[o,f[k]];clearTimeout(AL.pto);AL.pto=setTimeout(lgFlush,1500)}else lg('g',[k,o,f[k]])}for(const k in pv)if(!(k in f))lg('g',[k,pv[k],null])}
  else for(const k in f)lg('g',[k,null,f[k]]);
  AL.prev=f;
  if(G.status==='over'&&!AL.up&&P()[uid]&&AL.tries<6)lgUp()}catch(e){}}
function lgSample(){if(!AL.on||!G)return;let dc=null,r=null;try{if(pos&&G.c)dc=Math.round(D(pos,G.c));r=Math.round(Rad(G,now()))}catch(e){}
  AL.sm.push([Date.now()+off,pos?+pos.lat.toFixed(6):null,pos?+pos.lng.toFixed(6):null,gAcc==null?null:Math.round(gAcc),lastFix?Math.round((Date.now()-lastFix)/1000):null,dc,r,(document.hidden||window.bcHidden)?1:0,AL.fx,Math.round(netGap()/1000)]);AL.fx=0;if(AL.sm.length>20000)AL.sm.shift()}
function lgUp(){if(AL.up||!AL.on||!code)return AL.upP;AL.up=1;AL.tries++;lgFlush();lgSample();
  const doc={v:1,uid,rn:G.rn||0,end:now(),dev:AL.dev,name:(P()[uid]||{}).name||'',ev:AL.ev,sm:AL.sm};let s=JSON.stringify(doc);
  if(s.length>2800000){doc.ev=doc.ev.filter(e=>e[1]!=='g'||/\/(state|role|lat|lng|out)$/.test(e[2][0])).slice(-15000);s=JSON.stringify(doc)}
  if(s.length>2800000){doc.sm=doc.sm.filter((e,i)=>i%2===0);s=JSON.stringify(doc)}
  AL.upP=db.ref('analysis/'+code+'/'+uid).set(s).then(()=>{AL.upOk=1},e=>{AL.up=0;setTimeout(()=>{if(G)lgData()},4000)});return AL.upP}
setInterval(lgSample,5000);setInterval(lgSave,20000);
setInterval(()=>{const t=Date.now();if(AL.on&&t-AL.l1>3500)lg('lag',t-AL.l1);AL.l1=t},1000);
document.addEventListener('visibilitychange',()=>{lg('vis',document.hidden?0:1);if(document.hidden)lgSave()});
// §APP Sichtbarkeit/Fehler-Hooks, App-Modus (bcSetHidden)
// App-Modus: Die App hält die Seite für den Browser immer „sichtbar“ (gegen Einfrieren) und meldet Display/Hintergrund selbst
window.bcSetHidden=h=>{h=!!h;if(window.bcHidden===h)return;window.bcHidden=h;lg('vis',h?0:1);if(h)lgSave();else if(G&&G.status==='running')lock()};
window.addEventListener('pagehide',()=>{lg('pagehide');lgSave()});
window.addEventListener('pageshow',e=>lg('pageshow',e.persisted?1:0));
document.addEventListener('freeze',()=>{lg('freeze');lgSave();if(NB)try{NB.log('Seite eingefroren')}catch(e){}});document.addEventListener('resume',()=>{lg('resume');if(NB)try{NB.log('Seite aufgetaut')}catch(e){}});
window.addEventListener('online',()=>lg('net',1));window.addEventListener('offline',()=>lg('net',0));
window.addEventListener('error',e=>lg('err',[String(e.message||'').slice(0,160),String(e.filename||'').split('/').pop(),e.lineno||0]));
window.addEventListener('unhandledrejection',e=>lg('rej',String((e.reason&&(e.reason.message||e.reason))||'').slice(0,160)));
try{const R_=firebase.database.Reference.prototype;['set','update','remove'].forEach(m=>{const o=R_[m];R_[m]=function(...a){const p=o.apply(this,a);try{p&&p.catch&&p.catch(e=>(stCnt('wf'),lg('wf',[m,String(this).replace(/^https?:\/\/[^/]+/,'').slice(0,90),String((e&&(e.code||e.message))||'').slice(0,60)])))}catch(x){}return p}})}catch(e){}
// §ANALYSE-DATEI Analyse-JSON bauen/herunterladen (anBuild, anDl, wfHarmless)
let anB=0;
const wfHarmless=z=>Array.isArray(z)&&/\/ev\/[^/]+$/.test(String(z[1]))&&/PERMISSION_DENIED/.test(String(z[2]));
function anBuild(v){const g=G,pl=g.players||{},ids=Object.keys(pl).sort((a,b)=>(pl[a].j||0)-(pl[b].j||0)),al={};
  ids.forEach((k,i)=>al[k]='S'+(i+1));Object.keys(v).forEach(k=>{if(!al[k])al[k]='S?'+k.slice(0,4)});
  const L={};Object.entries(v).forEach(([k,s])=>{try{L[k]=JSON.parse(s)}catch(e){}});
  const R0=g.startAt?rs(g):null,rel=t=>R0==null?null:Math.round((t-R0)/100)/10,tl=[],seen={};
  Object.entries(L).forEach(([k,d])=>(d.ev||[]).forEach(e=>{const t=e[0],kd=e[1],dt=e[2];
    if(kd==='g'&&/^players\/[^/]+\/(lat|lng|ts)$/.test(dt[0]))return;
    if(kd==='chat'&&Array.isArray(dt)){const key='chat|'+(String(dt[0]).startsWith('dm:')?'dm':dt[0])+'|'+dt[3]+'|'+dt[4],o=seen[key],c=dt.slice();if(c[1]==='me')c[1]=String((pl[k]||{}).name||'?');
      if(o){if(!o.by.includes(al[k]))o.by.push(al[k]);return}const x={t,k:'chat',d:c,by:[al[k]]};seen[key]=x;tl.push(x);return}
    if(kd==='g'){const key=dt[0]+'|'+JSON.stringify(dt[2]),o=seen[key];if(o&&Math.abs(o.t-t)<6000){o.by.push(al[k]);return}const x={t,k:'g',d:dt,by:[al[k]]};seen[key]=x;tl.push(x);return}
    tl.push({t,k:kd,d:dt,by:[al[k]]})}));
  tl.sort((a,b)=>a.t-b.t);
  const testMode=Object.values(L).some(d=>d.dev&&d.dev.test),st={},an=[],cnt=(d,k,f)=>(d.ev||[]).filter(e=>e[1]===k&&(!f||f(e[2]))).length;
  Object.entries(L).forEach(([k,d])=>{const sm=d.sm||[];let dist=0,out=0,mg=0,hid=0,jp=0,aS=0,aN=0,nf=0,nn=0;
    for(let i=0;i<sm.length;i++){const a=sm[i];if(a[3]!=null){aS+=a[3];aN++}if(a[4]!=null&&a[4]>10)nf++;
      if(R0!=null&&a[0]>=R0&&a[5]!=null&&a[6]!=null&&a[5]>a[6])out++;if(a[7])hid++;if(a[9]>20)nn++;
      if(i){const p=sm[i-1];mg=Math.max(mg,a[0]-p[0]);if(a[1]!=null&&p[1]!=null){const m=D({lat:p[1],lng:p[2]},{lat:a[1],lng:a[2]});if(m>120)jp++;else dist+=m}}}
    const x={samples:sm.length,distM:Math.round(dist),secOutsideZone:out*5,secPageHidden:hid*5,secNoFix10s:nf*5,secNoNet20s:nn*5,maxSampleGapS:Math.round(mg/1000),gpsJumps120m:jp,gpsJumpsFiltered:cnt(d,'gj'),avgAccM:aN?Math.round(aS/aN):null,
      hiddenPeriods:cnt(d,'vis',z=>z===0),freezes:cnt(d,'freeze'),dbDisconnects:cnt(d,'db',z=>z===0),netOffline:cnt(d,'net',z=>z===0),gpsErrors:cnt(d,'gps',z=>Array.isArray(z)),writeFails:cnt(d,'wf',z=>!wfHarmless(z)),jsErrors:cnt(d,'err')+cnt(d,'rej'),lagEvents:cnt(d,'lag'),boots:cnt(d,'boot')};
    st[al[k]]=x;const n=al[k];
    if(x.hiddenPeriods)an.push(n+': Seite '+x.hiddenPeriods+'× unsichtbar (zusammen ca. '+x.secPageHidden+' s, '+(testMode?'Testmodus: vermutlich Tab-Wechsel':'Display aus oder andere App')+')');
    if(x.secNoFix10s&&!testMode)an.push(n+': ca. '+x.secNoFix10s+' s ohne frischen GPS-Fix (>10 s alt)');
    if(x.secNoNet20s)an.push(n+': ca. '+x.secNoNet20s+' s ohne bestätigte Internetverbindung (>20 s, Warnung wurde angezeigt)');
    if(x.gpsJumps120m&&!testMode)an.push(n+': '+x.gpsJumps120m+' GPS-Sprünge über 120 m zwischen zwei Messungen');
    if(x.gpsJumpsFiltered&&!testMode)an.push(n+': '+x.gpsJumpsFiltered+' GPS-Ausreißer vom Sprungfilter verworfen');
    if(x.dbDisconnects)an.push(n+': '+x.dbDisconnects+' Datenbank-Verbindungsabbrüche');
    if(x.netOffline)an.push(n+': '+x.netOffline+'× Gerät offline');
    if(x.writeFails)an.push(n+': '+x.writeFails+' fehlgeschlagene Datenbank-Schreibzugriffe');
    if(x.jsErrors)an.push(n+': '+x.jsErrors+' JavaScript-Fehler');
    if(x.freezes)an.push(n+': '+x.freezes+'× Seite eingefroren');
    if(x.boots>1)an.push(n+': Seite '+x.boots+'× neu geladen/gestartet');
    if(x.lagEvents)an.push(n+': '+x.lagEvents+'× Timer-Verzögerung >3,5 s (Browser gedrosselt)')});
  if(testMode)an.unshift('Hinweis: Testmodus (#test) – Positionen werden per Kartenklick gesetzt, GPS-Genauigkeit/-Sprünge sind nicht aussagekräftig; „Seite unsichtbar“ entsteht meist durch Tab-Wechsel.');
  ids.filter(k=>!pl[k].lf||true).forEach(k=>{if(!L[k])an.push(al[k]+': kein Protokoll empfangen'+(pl[k].lf?' (hat das Spiel vorher verlassen)':''))});
  const hl=[],H=(t,x)=>hl.push([t,rel(t),x]),nm=u=>al[u]||u;let tEnd=tl.length?tl[tl.length-1].t:0;
  tl.forEach(x=>{if(x.k==='g'){const [pa,o,n]=x.d,q=pa.split('/');
      if(pa==='status')H(x.t,'Status: '+(o||'–')+' → '+n);
      else if(pa==='startAt'&&n)H(x.t,'Spielstart (startAt gesetzt)');
      else if(pa==='winner'&&n)H(x.t,'Spielende, Gewinner: '+n);
      else if(q[0]==='players'&&q[2]==='role'&&o)H(x.t,q[1]+': Rolle '+o+' → '+n);
      else if(q[0]==='players'&&q[2]==='state'&&o)H(x.t,q[1]+': Status '+o+' → '+n);
      else if(q[0]==='players'&&q[2]==='lf'&&n)H(x.t,q[1]+' hat das Spiel verlassen');
      else if(q[0]==='players'&&q[2]==='out')H(x.t,q[1]+(n?' außerhalb der Zone':' wieder in der Zone'));
      else if(q[0]==='players'&&q[2]==='used')H(x.t,q[1]+': Bonus genutzt ('+q[3]+')');
      else if(q[0]==='tasks'&&q[1]==='hk'){
        if(q[2]==='at'&&q[4]==='s'&&n)H(x.t,'Terminal: Versuch '+q[3]+' gestartet');
        else if(q[2]==='at'&&q[4]==='u'&&n)H(x.t,'Terminal: Versuch '+q[3]+' von '+nm(n));
        else if(q[2]==='at'&&q[4]==='p'&&q[6]==='t'&&n)H(x.t,'Terminal: '+nm(q[5])+' steigt in Versuch '+q[3]+' ein');
        else if(q[2]==='at'&&q[4]==='x'&&n)H(x.t,'Terminal: '+nm(q[5])+' scheidet aus Versuch '+q[3]+' aus (Zone verlassen)');
        else if(q[2]==='at'&&q[4]==='e'&&q[5]==='k'&&n)H(x.t,'Terminal: Versuch '+q[3]+' beendet ('+n+')');
        else if(q[2]==='res'&&q[3]==='k'&&n)H(x.t,'Terminal: Ergebnis '+n);
        else if(q[2]==='res'&&q[3]==='h'&&n)H(x.t,'Terminal: Sperrgebiet an '+nm(n));
        else if(q[2]==='cm'&&q[3]==='u'&&n)H(x.t,'Gegenüberwachung eingesetzt von '+nm(n));
        else if(q[2]==='oz'&&q[3]==='u'&&n)H(x.t,'Sperrgebiet gesetzt von '+nm(n));
        else if(q[2]==='t0'&&n)H(n,'Terminal wird aktiv (geplant)')}
      else if(q[0]==='tasks'&&q[2]==='t0'&&n)H(n,'Aufgabe '+q[1]+' startet (geplant)');
      else if(q[0]==='tasks'&&(q[2]==='dep'||q[2]==='pick')&&q[3]==='u')H(x.t,'Aufgabe '+q[1]+': '+(q[2]==='dep'?'deponiert':'abgeholt')+' von '+nm(n));
      else if(q[0]==='tasks'&&q[2]==='in'&&q[4]==='t')H(x.t,'Safehouse: '+q[3]+' eingecheckt');
      else if(q[0]==='tasks'&&(q[2]==='fin'||q[2]==='ex')&&n)H(x.t,'Aufgabe '+q[1]+(q[2]==='fin'?' erledigt':' verfallen'));
      else if(q[0]==='tasks'&&q[2]==='rr')H(x.t,'Aufgabe '+q[1]+': neuer Ort (Nr. '+n+')');
      else if(q[0]==='ev'&&q[2]==='x'&&n)H(x.t,'Meldung: '+n);
      else if(q[0]==='catches'&&n!==null)H(x.t,'Fang: '+pa+' = '+JSON.stringify(n));
      else if(q[0]==='hb'||q[0]==='live'||q[0]==='xp')H(x.t,'Bonus '+q[0]+': '+pa+' = '+JSON.stringify(n))}
    else if(x.k==='toast'&&x.d!=='Code kopiert')H(x.t,'Anzeige bei '+x.by.join(',')+': '+x.d);
    else if(x.k==='chat')H(x.t,'Chat ['+x.d[0]+'] '+x.d[1]+': '+x.d[3]);
    else if(x.k==='mk+')H(x.t,'Marker gesetzt: '+x.d[2]+' von '+x.d[1]);
    else if(x.k==='mk-')H(x.t,'Marker entfernt');
    else if(x.k==='wf'&&wfHarmless(x.d))return;
    else if(x.k==='err'||x.k==='rej'||x.k==='wf')H(x.t,'FEHLER bei '+x.by.join(',')+': '+JSON.stringify(x.d))});
  if(R0!=null&&g.s){const sh=(g.s.shrink||1)*6e4,pg=(g.s.ping||1)*1000;let r=g.s.r0;
    for(let k=1;R0+k*sh<=tEnd&&k<200;k++){const r2=Rad(g,R0+k*sh);if(r2!==r){H(R0+k*sh,'Zone schrumpft auf '+r2+' m (planmäßig)');r=r2}}
    if(zmb(g)){let T=R0,k=0;for(let i=0;i<400;i++){const iv=zIv(g,pl,T);if(T+iv>tEnd)break;T+=iv;k++;H(T,'Ping #'+k+' fällig (planmäßig, Abstand '+Math.round(iv/1000)+' s)')}}
    else for(let k=1;R0+k*pg<=tEnd&&k<400;k++)H(R0+k*pg,'Ping #'+k+' fällig (planmäßig)')}
  hl.sort((a,b)=>a[0]-b[0]);
  const players=ids.map(k=>{const p=pl[k];return{id:al[k],name:p.name,role:p.role,state:p.state,color:Number.isInteger(p.col)?PALN[p.col%12]:null,joined:p.j||null,stateTime:p.sT||null,left:!!p.lf,zt:p.zt||null,zb:p.zb?al[p.zb]||null:null,zd:p.zd||null,team:bty(g)&&p.role==='hunter'&&p.tm?p.tm:null,teamName:bty(g)&&p.role==='hunter'&&p.tm?tmName(g,p.tm):null,hasLog:!!L[k],device:(L[k]||{}).dev||null,stats:st[al[k]]||null}});
  const tracks={};Object.entries(L).forEach(([k,d])=>tracks[al[k]]=d.sm||[]);
  const gg=JSON.parse(JSON.stringify(g));delete gg.prev;
  const out={format:'blown-cover-analyse',v:1,generated:new Date().toISOString(),code,round:g.rn||0,
    legend:{highlights:'Lesbare Zusammenfassung [sek_seit_Spielstart, Text] – Spielereignisse, Aufgaben, Meldungen, Chat, Marker, Fehler; Zone/Ping nur planmäßig berechnet.',timeline:'Einträge [t_ms_Serverzeit, sek_seit_Spielstart(Headstart-Ende), von, art, daten]. art g=Spielzustand geändert [pfad,alt,neu] (von=Geräte, die es sahen); gj=GPS-Ausreißer verworfen [sprung_m,genauigkeit_m,sek_seit_letzter_gültiger]; vis=Seite sichtbar (1)/unsichtbar (0); freeze/resume/pagehide/pageshow=Browser-Lebenszyklus; net=online(1)/offline(0); db=Datenbankverbindung(1/0); gps=GPS-Fehler [code,text] oder "ok"; perm=Standortberechtigung; wl=Wake Lock; bat=[Prozent,lädt]; lag=Timer-Verzögerung ms; err/rej=JS-Fehler; wf=fehlgeschlagener Schreibzugriff [methode,pfad,fehler]; toast=angezeigte Meldung; chat=[kanal,absender,rolle,text,t]; mk+/mk-=Hunter-Marker gesehen/entfernt; boot=Seitenstart',
      tracks:'Pro Spieler: [t_ms, lat, lng, genauigkeit_m, alter_letzter_fix_s, abstand_zonenmitte_m, zonenradius_m, seite_unsichtbar(1/0), fixes_seit_letzter_messung, sek_ohne_bestaetigte_verbindung]',
      note:'Spieler-IDs sind anonymisiert (S1…, nach Beitrittsreihenfolge). Positionen sind echte GPS-Werte des jeweiligen Geräts. Positionsänderungen (lat/lng/ts) stehen nur in tracks, nicht in timeline. Chat ist geräteübergreifend zusammengeführt (von = alle Geräte, die die Nachricht sahen). Abgelehnte Doppel-Meldungen (ev, PERMISSION_DENIED) sind harmlos und nicht als Fehler gezählt.'},
    game:{settings:g.s,center:g.c,startAt:g.startAt||null,headstartEnd:R0,winner:g.winner||null,status:g.status,host:al[g.host]||null,teams:bty(g)?Array.from({length:tmN(g)},(_,i)=>{const n=i+1,tc=tmCols(g);return{n,name:tmName(g,n),color:tc[n]!=null?PALN[tc[n]%12]:null,members:ids.filter(k=>pl[k].role==='hunter'&&pl[k].tm===n).map(k=>al[k]),chef:al[tmChef(n)]||null}}):null,receivedLogs:Object.keys(L).length,expectedLogs:ids.filter(k=>!pl[k].lf).length},
    anomalies:an,highlights:hl.map(x=>[x[1],x[2]]),players,timeline:tl.map(x=>[x.t,rel(x.t),x.by.join(','),x.k,x.d]),tracks,finalState:gg};
  let s=JSON.stringify(out);Object.entries(al).forEach(([k,a])=>{s=s.split(k).join(a)});return s}
async function anDl(){if(anB||!G||G.host!==uid)return;anB=1;msg('info','Analysedaten werden gesammelt…','f');
  try{const need=Object.entries(P()).filter(([k,p])=>!p.lf&&isPl(p)).map(e=>e[0]);let v={};
    for(let i=0;i<10;i++){const sn=await db.ref('analysis/'+code).once('value');v=sn.val()||{};if(need.every(k=>v[k]))break;await new Promise(r=>setTimeout(r,1000))}
    if(!Object.keys(v).length){msg('info','Noch keine Protokolle empfangen – warte kurz','f');return}
    const txt=anBuild(v),d=new Date(G.startAt||Date.now()),z=n=>String(n).padStart(2,'0'),a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([txt],{type:'application/json'}));a.download=`blowncover_analyse_${d.getFullYear()}${z(d.getMonth()+1)}${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}_${code}_r${G.rn||0}.json`;   // Manuel 25.12.: erst Datum (Rundenstart), dann Code – sortiert im Explorer nach Zeit
    document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);
    const miss=need.filter(k=>!v[k]).length;msg('ok',miss?`Heruntergeladen (${miss} Protokoll${miss>1?'e':''} fehlt)`:'Analysedaten heruntergeladen','f')}
  catch(e){msg('fehler','Analyse nicht möglich: '+String((e&&e.message)||e).slice(0,50),'f')}finally{anB=0}}
// §STATE Globale Variablen, Verbindung (lastAck, netGap, rcn), Grundhelfer (now, $, esc, D, P, lbl, gwE, dqOn, hpOn), Meldungen (evW, note)
let rm=null,zDrag=null,off=0,uid,code,G=null,pos=null,lastFix=0,lastW=0,wasOut=false,lastK=0,zsK=null,ping=null,cand=[],lastSig='',fitted=false,wl,cm=null,drag=0,lastKey='';
let sping=null,wrOld=0,connLost=0,netW=0,lastRcn=0,lk={},lastTV='',lastHT=null,radar=null,ddLock=0,endLock=0,xping=null,hbPick=null,hbLive=null,hbLock=0,lastXp=null,lastLv=0;
let oaL=null,oaT=0,oaW=0,oaLast=-1,oaWarn=false,dqLock=0,stBusy=false,rvLock=0,rstD=false,lastRn=0,evSince=0,evSeen=new Set(),conn=false,connSince=0,lastTick=Date.now(),skipUntil=0,hostLock=0,resMode=null,tt=0,leaving=false,lgOpen=false,popKey=null,redrawing=false,reop=null;
let me={name:LS.n||''};
// Einladungslink blowncover.app/CODE (404.html leitet auf ?c=CODE um): Code merken, Adresse aufräumen
let LINKC=(()=>{try{const q=new URLSearchParams(location.search).get('c');if(q!=null){history.replaceState(null,'',location.pathname+location.hash);if(/^[A-Za-z2-9]{4,6}$/.test(q))return q.toUpperCase()}}catch(e){}return''})();
let UPD=null,updAsked=false;// §UPDATE (neueste App-Version)
const isPl=p=>!!p&&(p.role==='hider'||p.role==='hunter'),LINK=c=>'https://blowncover.app/'+c;
db.ref('.info/serverTimeOffset').on('value',s=>off=s.val()||0);
db.ref('.info/connected').on('value',s=>{conn=!!s.val();if(conn){connSince=Date.now();connLost=0}else if(!connLost)connLost=Date.now();lg('db',conn?1:0)});
let lastAck=0,netOkSince=0; // Eigene Verbindung nachweislich ok? (Schutz gegen Fehl-Disqualifikationen aus dem Funkloch)
const BOOT=Date.now(); // Seitenstart (GPS-Lücke nach Neuladen erst ab hier zählen)
const netGap=()=>{const n=Date.now();return Math.max(connLost?n-connLost:0,wrOld?n-wrOld:0)};
function rcn(){const mm=P()[uid],n=Date.now();if(!mm||mm.state!=='alive'||!G||G.status!=='running'||now()<G.startAt||n-lastRcn<8000)return;lastRcn=n;
  // Nur melden, wenn der Abbruch auch allen gemeldet war (sonst siebenmal „wieder verbunden“ ohne Abbruch, Runde 28.12.); 3 s warten, bis G nach dem Funkloch nachgezogen ist
  setTimeout(()=>{if(!G||G.status!=='running')return;let w=0,r=0;Object.entries(G.ev||{}).forEach(([k,e])=>{const t=(e&&e.t)||0;if(k.startsWith(uid+'_w_'))w=Math.max(w,t);if(k.startsWith(uid+'_r_'))r=Math.max(r,t)});
    if(w>r)evW(uid+'_r_'+n,mm.name+' ist wieder verbunden')},3000)}
const now=()=>Date.now()+off,$=i=>document.getElementById(i);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const D=(a,b)=>{const t=Math.PI/180,x=(b.lat-a.lat)*t,y=(b.lng-a.lng)*t*Math.cos((a.lat+b.lat)*t/2);return 6371000*Math.hypot(x,y)};
let RV=null;// laufendes Replay (Abspielen)
const P=()=>(G&&G.players)||(RV&&RV.pl)||{};
const lbl=p=>p.role==='hunter'&&(p.tmn||(G&&bty(G)&&p.tm))?(p.tmn||tmName(G,p.tm))+' · '+p.name:(p.role==='hunter'?HN(G)+' ':'Hider ')+p.name;
const gwE=g=>Math.max((g.s.gw||20)*1000,fixEma*1.5+3000), // Warnschwelle: mindestens die Einstellung, bei gleichmäßig langsamer Ortung (z. B. Netz-Ortung alle 20 s) etwas darüber
  gwv=g=>g.s.gw||20,gdv=g=>Math.max(g.s.gd||60,gwv(g)+5);
const dqOn=g=>!!(g.s&&g.s.dq===true),hpOn=g=>!(g.s&&g.s.hp===false); // Signal-DQ: Standard aus · Hider-Pings der anderen: Standard an
function evW(key,x,u){if(!code||evSeen.has(key))return;evSeen.add(key);db.ref(`games/${code}/ev/${key}`).set({t:now(),x,u:u||uid}).catch(()=>{})}
// Meldung mit kurzer Vibration (Hinweis/Alarm); Meldungen an alle (G.ev) bekommen Art und Stufe aus dem Schlüssel, den die Quelle vergibt (evW):
// Terminal (hk_) und Letzter Überlebender (ls_) betreffen alle → Hinweis; alles andere über andere Spieler → Protokoll
// Vibration: vib(muster) statt navigator.vibrate. Gesperrt, solange ein Moment aus §BELOHNUNG gerade selbst vibriert (vibLock), damit nichts doppelt brummt; vib(0) stoppt immer.
// Entrümpeln (23.12., im Test auf /probe/ mit „Neu“): entOn() schaltet die gestrafften Blätter/Karte ein; live aus, bis Manuel abnimmt
const entOn=()=>LS.ent!=='0';   // Entrümpeln live seit 24.12. (Manuels Wort); LS.ent='0' = alter Stand (/probe/ „Heute“)
if(entOn())document.documentElement.classList.add('ent');
// Durchsicht „klobig“ (24.12., 10 Befunde aus dev/design/sperrig.py): nur auf /probe/ „Neu“ (LS.kl='1'), live unverändert
const mbOn=()=>LS.mb!=='0';
// Spielarten als Schalter (KONZEPT_Spielarten, 26.12.): nur auf /probe/ „Neu“ (LS.sa='1'). Steuert nur, was ein Host NEU einstellt (s.sa);
// wie gespielt wird, steht im Spiel selbst (sa(g) in §ZONE-AUFGABEN-RECHNUNG), damit alle Geräte gleich rechnen.
const saOn=()=>LS.sa==='1';
// Aufgaben in der Nähe (29.12., §AUFGABEN-NAEHE): Paare und Orte erst beim Start der Aufgabe. Live seit 29.12.; LS.ao='0' (/probe/ „Heute“) = alte Verteilung. Zählt nur beim Host.
const aoOn=()=>LS.ao!=='0';   // Meeting ohne Blatt am Ende: Blatt schließt beim Bestätigen, Stempel „Meeting erfolgreich“; live seit 25.12. (Manuels Wort), LS.mb='0' = alter Stand (/probe/ „Heute“)
// Meeting-Abstand + Host-Vertretung (30.12., Manuel): Meeting-Partner beim Start ≥ MTMIN auseinander, Balancing bei 2 Hidern Dead Drop statt Meeting,
// fällt der Host aus, verteilt genau ein anderes Handy samt Ort. Live seit 31.12. (Manuels Wort); LS.ms='0' (/probe/ „Heute“) = alter Stand.
const msOn=()=>LS.ms!=='0';
// Neue Aufgaben mit eigener lila Karte statt „Neuer Bonus“ (Manuel 31.12.); vorerst nur auf /probe/ „Neu“ (LS.nk='1')
const nkOn=()=>LS.nk==='1';
const klOn=()=>LS.kl!=='0';   // live seit 24.12. (Manuels Wort); LS.kl='0' = alter Stand (/probe/ „Heute“)
if(klOn())document.documentElement.classList.add('kl');
let vibLock=0;function vib(p){if(p!==0&&Date.now()<vibLock)return true;try{return !!(navigator.vibrate&&navigator.vibrate(p))}catch(e){return false}}
function note(a,m,s='h'){msg(a,m,s);if(s!=='p')vib(120)}
const evArt=k=>/^hk_/.test(k)?['aufgabe','h']:/^ls_/.test(k)?['zombie','h']:/_c$/.test(k)?['zombie','p']:/_f$/.test(k)?['fang','p']:['info','p'];   // _f = Fang (Schlüssel für Fangmeldungen an alle)
// ===== js/02-ergebnis.js =====
// §ERGEBNIS Fang-Ablehnungsgründe (CW, catchWhy), Ergebnisfenster (buildRes, resHTML, resSync)
const CW={far:'Fang abgelehnt: zu weit weg (>40 m)',stale:'Fang abgelehnt: Standort nicht aktuell'};
const catchWhy=(p,t)=>(!p||!p.lat||!pos||t-(p.ts||0)>30000||Date.now()-lastFix>30000)?'stale':(D(pos,p)>40?'far':null);
function buildRes(g){const R0=rs(g),ct=g.catches||{},pl=g.players||{};
  const bt_=k=>{const h=(ct[k]||{}).hunter,q=pl[h];return bty(g)&&p_st(k)&&q&&q.tm?tmName(g,q.tm):null},p_st=k=>(pl[k]||{}).state==='caught';
  const l=Object.entries(pl).filter(([k,p])=>isPl(p)).map(([k,p])=>({u:k,tm:p.tm||null,bt:bt_(k),n:p.name,r:p.role,s:p.state,t:p.sT?p.sT-R0:null,by:p.zt?((pl[p.zb||(ct[k]||{}).hunter]||{}).name||null):p.state==='caught'&&ct[k]&&ct[k].hunter?((pl[ct[k].hunter]||{}).name||null):null,lf:!!p.lf,c:colOf(k),i:inkOf(k),z:p.zt?p.zt-R0:null}));
  const T=g.tasks||{},mo=sa(g)&&mu(g);let tn=0,td=0;Object.entries(T).forEach(([id,k])=>{if(!k||(mo&&!(isDd(id)||isMt(id))))return;   // Spielarten + verpflichtend: nur die Pflichtaufgaben zählen
    if(isDd(id)||isMt(id)){tn++;if(k.fin||(isDd(id)&&k.pick))td++}else if(id==='sh'){tn++;if(Object.keys(k.in||{}).length)td++}else if(id==='hk'){tn++;if(k.res&&k.res.k==='ok')td++}else if(id==='ev'){tn++;if(Object.values(pl).some(p=>p.state==='safe'))td++}});
  l.sort((a,b)=>(a.t==null?1e12:a.t)-(b.t==null?1e12:b.t));
  return{w:g.winner||'host',l,rn:g.rn||0,tk:[td,tn],m:md(g),sa:sa(g),mu:mu(g),tr:bty(g)?tmRank(g):null}}
// Siegerbild (Vorschlag 3, 19.12.): Spielerformen statt Kennzahlen-Kasten; a = [{x, h Hunter?, s Beschriftung, off blass, z Zombie, w Gewinner}]
const sbL=x=>P()[x.u]?letOf(x.u):esc(String(x.n||'?')[0].toUpperCase());
function sbHTML(a,cls){const sm=a.length>8?' sm':'';return `<div class="sb${sm}${cls?' '+cls:''}">${a.map(o=>{let s=SHPL(o.h,o.x.c||'#2c3744',o.x.i||'#fff',sbL(o.x));if(o.z)s=s.replace('stroke="#fff"','stroke="#7ee04a"');
  return `<div class="${o.off?'x':''}${o.w?' w':''}">${s}<b>${esc(o.x.n||'?')}</b><small class="${o.c||''}">${o.s||''}</small></div>`}).join('')}</div>`}
const sbBy=(l,t,z)=>l.length?`<div class=sh>${t} ${l.map(x=>{let s=SHPL(true,x.c||'#2c3744',x.i||'#fff',sbL(x));if(z)s=s.replace('stroke="#fff"','stroke="#7ee04a"');return `<span title="${esc(x.n)}">${s}</span>`}).join('')}</div>`:'';
function resHTML(r,mode){if(r.m==='zombie')return r.sa?zw(zResHTML(r,mode)).replace(/stroke="#7ee04a"/g,'stroke="#fff"'):zResHTML(r,mode);if(r.m==='bounty')return bResHTML(r,mode);
  const T=r.w==='hunter'?'Hunter gewinnen':r.w==='hider'?'Hider gewinnen':'Vom Host beendet';
  const hi=r.l.filter(x=>x.r==='hider'),hu=r.l.filter(x=>x.r==='hunter'),fr=hi.filter(x=>x.s==='alive'||x.s==='safe').length,cg=hi.filter(x=>x.s==='caught'),
    by={};cg.forEach(x=>{if(x.by)by[x.by]=(by[x.by]||0)+1});const top=Object.entries(by).sort((a,b)=>b[1]-a[1])[0];
  const st=x=>x.s==='alive'?(x.r==='hider'?'frei':(by[x.n]?by[x.n]+(by[x.n]>1?' Fänge':' Fang'):'—')):x.s==='caught'?'gefangen'+(x.t==null?'':x.t<0?' (Headstart)':' '+fmt(x.t)):x.s==='safe'?'in Sicherheit':x.s==='quit'?'aufgegeben':'Signal weg',
    cl=x=>x.s==='alive'&&x.r==='hider'||x.s==='safe'?'ok':x.s==='alive'?'':'bad',
    av=x=>`<span class=av style="background:${x.c||'#2c3744'};color:${x.i||'#fff'}">${esc(String(x.n||'?')[0].toUpperCase())}</span>`,
    li=a=>a.map(x=>`<div class=rp title="${esc(x.n)}${x.by?' · von '+esc(x.by):''}${x.lf?' · hat das Spiel verlassen':''}">${av(x)}<b>${esc(x.n)}</b><small class="${cl(x)}">${st(x)}</small></div>`).join('');
  const tile=(l,v,sub)=>`<div><small>${l}</small><b>${v}</b><span>${sub}</span></div>`;
  const rpOk=mode!=='prev'&&RP&&RP.snap,need=rpOk?rpNeed():[],nrp=rpOk?need.filter(k=>RP.got[k]||(k===uid&&RP.own.length)).length:0;
  const me=r.l.find(x=>x.u===uid),mys=me?(me.r==='hider'?(me.s==='alive'||me.s==='safe'?(r.w==='hider'?'Du hast überlebt':'Du warst bis zum Schluss frei')
      :me.s==='caught'?'Du wurdest '+(me.t==null?'':me.t<0?'im Headstart ':'nach '+fmt(me.t)+' ')+'gefangen'+(r.w==='hider'?', dein Team hat trotzdem gewonnen':''):me.s==='quit'?'Du hast aufgegeben':'Du bist ausgeschieden')
      :(by[me.n]?'Du hast '+by[me.n]+(by[me.n]>1?' Hider':' Hider')+' gefangen':'Du hast niemanden gefangen')+(r.w==='hunter'?', dein Team hat gewonnen':'')):'';   // F2 (Kritik 19.12.)
  return `<h2>${T}</h2>${mys&&mode!=='prev'?`<p class=rsub>${mys}</p>`:''}`+bfRes(r)+(mode==='prev'?'<small style="display:block;text-align:center">Letzte Runde</small>':'')
    +sbHTML(hi.map(x=>({x,s:st(x),c:cl(x)==='bad'?'bad':'',off:!(x.s==='alive'||x.s==='safe')})))+sbBy(hu,'gejagt von')
    +`<div class=rhl>${tile('Hider frei',fr+' / '+hi.length,fr===hi.length?'alle durch':fr?'überlebt':'keiner')}${tile('Fänge',cg.length,top?esc(top[0])+(top[1]>1?' ×'+top[1]:''):'keine')}${r.tk&&r.tk[1]?tile('Aufgaben',r.tk[0]+' / '+r.tk[1],'erledigt'):tile('Hunter',hu.filter(x=>x.s==='alive').length+' / '+hu.length,'bis zum Ende')}</div>`
    +`<div class=rcols><div><small class=rh>Hider</small>${li(hi)}</div><div><small class=rh>Hunter</small>${li(hu)}</div></div>`
    +resTail(r,mode)}
// Endscreen Zombie: Rangliste nach Überlebenszeit (Überlebende oben), Zombies mit Infektionen
function zResHTML(r,mode){
  const T=r.w==='hunter'?'Zombies gewinnen':r.w==='hider'?'Überlebende gewinnen':'Vom Host beendet';
  const orig=r.l.filter(x=>x.r==='hider'||x.z!=null),zs=r.l.filter(x=>x.r==='hunter'),inf=orig.filter(x=>x.z!=null),fr=orig.filter(x=>x.z==null&&(x.s==='alive'||x.s==='safe')),
    by={};inf.forEach(x=>{if(x.by)by[x.by]=(by[x.by]||0)+1});const top=Object.entries(by).sort((a,b)=>b[1]-a[1])[0],p0=zs.filter(x=>x.z==null);
  const sv=x=>x.z!=null?x.z:(x.s==='alive'||x.s==='safe')?1e12:(x.t==null?-1:x.t);
  const rk=orig.slice().sort((a,b)=>sv(b)-sv(a));
  const av=x=>`<span class=av style="background:${x.c||'#2c3744'};color:${x.i||'#fff'}">${esc(String(x.n||'?')[0].toUpperCase())}</span>`;
  const st=x=>x.z!=null?fmt(Math.max(0,x.z)):(x.s==='alive'||x.s==='safe')?'überlebt':x.s==='quit'?'aufgegeben':'Signal weg';
  const cl=x=>x.z==null&&(x.s==='alive'||x.s==='safe')?'ok':x.z!=null?'zg':'bad';
  const li=rk.map((x,i)=>`<div class=rp title="${esc(x.n)}${x.by?' · von '+esc(x.by):''}"><span class=rkn>${i+1}</span>${av(x)}<b>${esc(x.n)}</b><small class="${cl(x)}">${st(x)}</small></div>`).join('');
  const zl=zs.slice().sort((a,b)=>(a.z==null?-1:a.z)-(b.z==null?-1:b.z)).map(x=>`<div class=rp>${av(x)}<b>${esc(x.n)}</b><small>${by[x.n]?by[x.n]+'×':'—'}${x.z==null?(p0.length===1?' · P0':' · Start'):''}</small></div>`).join('');
  const tile=(l,v,sub)=>`<div><small>${l}</small><b>${v}</b><span>${sub}</span></div>`;
  const rpOk=mode!=='prev'&&RP&&RP.snap,need=rpOk?rpNeed():[],nrp=rpOk?need.filter(k=>RP.got[k]||(k===uid&&RP.own.length)).length:0;
  const me=r.l.find(x=>x.u===uid),nb=me&&by[me.n]||0,mys=me?((me.z!=null?'Du wurdest nach '+fmt(Math.max(0,me.z))+' infiziert':me.r==='hunter'?'Du warst von Anfang an Zombie':(me.s==='alive'||me.s==='safe')?'Du hast überlebt':'Du bist ausgeschieden')
      +(nb?' und hast '+nb+(nb>1?' Hider':' Hider')+' angesteckt':'')):'';   // F2 (Kritik 19.12.)
  return `<h2>${T}</h2>${mys&&mode!=='prev'?`<p class=rsub>${mys}</p>`:''}`+bfRes(r)+(mode==='prev'?'<small style="display:block;text-align:center">Letzte Runde</small>':'')
    +sbHTML(rk.map(x=>({x,h:x.z!=null,z:x.z!=null,s:x.z!=null?'infiziert '+st(x):st(x),c:cl(x),off:!(x.z==null&&(x.s==='alive'||x.s==='safe'))})))+sbBy(p0,'Horde ab Start:',1)
    +`<div class=rhl>${tile('Überlebt',fr.length+' / '+orig.length,fr.length===1?'letzter Überlebender':fr.length?'durchgehalten':'keiner')}${tile('Infektionen',inf.length,'Hider umgedreht')}${tile('Meiste Infektionen',top?top[1]+'×':'—',top?esc(top[0]):'keiner')}</div>`
    +`<div class=rcols><div><small class=rh>Rangliste · überlebt bis</small>${li}</div><div><small class=rh>Zombies</small>${zl}</div></div>`
    +resTail(r,mode)}
// Replay direkt aus dem Endscreen öffnen (läuft über der beendeten Runde; „Replay schließen“ führt zurück)
function rpView(){if(!RP||!RP.snap)return;let f;try{f=JSON.parse(JSON.stringify(rpBuild()))}catch(e){msg('fehler','Replay nicht verfügbar','f');return}rpSave(f,0);rvLoad(f);if(RV)$('res').style.display='none'}
function resSync(g){const e=$('res'),me_=P()[uid]||{};let r=null;if(RV){e.style.display='none';document.body.classList.remove('resv');return}
  if(g.status==='over'){r=buildRes(g)}
  else if(g.status==='lobby'&&me_.w&&g.prev){try{r=JSON.parse(g.prev.j)}catch(x){}}
  document.body.classList.toggle('resv',!!r||resMode==='prev'&&g.status==='lobby');if(r){resMode='live';const x=resHTML(r,'live'),b=$('resb');if(b._h!==x){const c=$('awc'),sl=c?c.scrollLeft:0,rk=code+'|'+(g.startAt||0),first=!b._h||b._rk!==rk;b._rk=rk;b._ff=first;b._h=x;   /* first je Runde: auch die zweite Runde baut sich auf (vorher nur die erste nach dem Laden) */b.innerHTML=x;if(first&&anOn('res')){b.classList.add('anres');anCount(b);setTimeout(()=>b.classList.remove('anres'),1500)}if(first)try{rwEnd(b,r)}catch(e){}const c2=$('awc');if(c2&&sl){c2.scrollLeft=sl;ehScr(c2)}}e.style.display='flex'}
  else if(resMode==='prev'&&g.status==='lobby'){}
  else{resMode=null;e.style.display='none'}}
// Ergebnis (Etappe d, KONZEPT_Design.md „Ende“): Vollbild über der Karte mit Sieger, eigener Zeile, drei Kennzahlen, Ehrungen zum Durchwischen
// (exakt die Ehrungen aus dem Replay, rvStats) und den Aktionen. Ehrungen erscheinen, sobald die Wege da sind (Manuel 19.12.): bis alle
// Wege eingetroffen sind, höchstens 30 s „Ehrungen werden berechnet …“, danach mit dem, was da ist; ohne Replay-Aufnahme nur Kennzahlen.
// Die Spielerlisten (rcols) stehen im Blatt „Alle Spieler“.
const EH={k:'',n:-1,L:null,t0:0};
function ehStats(f0){const f=rvConv(JSON.parse(JSON.stringify(f0)));f.log=(f.log||[]).slice().sort((a,b)=>a[0]-b[0]);
  f.log.forEach(([t,p,v])=>{const m=/^players\/([^/]+)\/(zt|zb)$/.exec(p);if(m&&v){const q=f.players.find(x=>x.id===m[1]);if(q&&!q[m[2]])q[m[2]]=v}});
  f.players.forEach(p=>{if(p.zt&&p.role==='hider')p.role='hunter'});const pl={};f.players.forEach(p=>{pl[p.id]=Object.assign({},p,{state:'alive',sT:null})});
  const sc=rvScan(f,pl),catches=sc.ev.filter(e=>e.k==='catch').map(e=>({t:e.t,hider:e.hider,hunter:e.hunter}));return{st:rvStats(f,pl,catches),g:f.game,pl}}
// Liste der Ehrungen [{i Symbol, t Titel, v Wert, x Satz, at Zeitpunkt, k Spieler}] in derselben Reihenfolge wie im Replay
function ehList(o){const st=o.st,g=o.g,R0=g.R0,nm=k=>esc(st.nm(k)),tn=n=>esc(tmName(G,n)),km=m=>(m/1000).toFixed(1).replace('.',',')+' km',L=[],I=EHI;
  if(bty(g)){const F=st.fast||[],f0=F[0],K=st.h2h||[],SN=st.snatch||[];
    if(f0&&f0[1])L.push({i:I.fa,t:'Schnellste Agentur',v:rvTm(f0[1],R0),x:tn(f0[0])+' · erster Fang',at:f0[1]});
    if(K.length)L.push({i:I.kk,t:'Kopf-an-Kopf',v:String(K.length),x:`${tn(K[0].a)} und ${tn(K[0].b)} jagten ${nm(K[0].hider)}`,at:K[0].t,k:K[0].hider});
    if(SN.length)L.push({i:I.ws,t:'Vor der Nase weggeschnappt',v:Math.round(SN[0].d)+' m',x:`${nm(SN[0].hider)} · ${tn(SN[0].b)} vor ${tn(SN[0].a)}`,at:SN[0].t,k:SN[0].hider})}
  const c0=st.close[0],d0=st.dist[0],s0=st.sprint[0],t0=st.statue[0],e0=st.edge[0],h0=st.hunt[0],hn=st.hunt.reduce((a,x)=>a+x[1].length,0);
  if(c0)L.push({i:I.hb,t:'Haaresbreite',v:Math.round(c0[1])+' m',x:`${nm(c0[0])} · ${nm(c0[3])} war nur so weit entfernt`,at:c0[2],k:c0[0]});
  if(d0&&d0[1]>0)L.push({i:I.ma,t:'Marathon',v:km(d0[1]),x:nm(d0[0])+' · meiste Strecke'});
  if(s0&&s0[2])L.push({i:I.sp,t:'Sprinter',v:Math.round(s0[1])+' km/h',x:nm(s0[0])+' · schnellster Antritt',at:s0[2],k:s0[0]});
  if(t0&&t0[2])L.push({i:I.st,t:'Statue',v:rvDur(t0[1]),x:nm(t0[0])+' · längste Zeit ohne Bewegung',at:t0[2],k:t0[0]});
  if(h0&&hn)L.push({i:I.ja,t:'Jäger',v:String(h0[1].length),x:st.hunt.filter(x=>x[1].length===h0[1].length).map(x=>nm(x[0])).join(' und ')+' · meiste Fänge'});
  if(e0)L.push({i:I.gr,t:'Grenzgänger',v:Math.round(e0[1])+' m',x:nm(e0[0])+' · am nächsten am Zonenrand',at:e0[2],k:e0[0]});
  return L}
function ehHTML(rpOk,need,nrp){if(!rpOk||!G)return'';const k=code+'_'+(G.rn||0);if(EH.k!==k){EH.k=k;EH.n=-1;EH.L=null;EH.t0=Date.now()}
  if(nrp<need.length&&Date.now()-EH.t0<30000)return`<div class=ld>Statistik kommt, sobald alle Wege da sind (${nrp} von ${need.length})<i><u style="width:${Math.round(nrp/Math.max(1,need.length)*100)}%"></u></i></div>`;
  if(EH.n!==nrp){EH.n=nrp;try{EH.L=ehList(ehStats(rpBuild()))}catch(e){EH.L=[]}}
  const L=EH.L||[];if(!L.length)return'';
  return`<div class=awh><b>Statistik</b><span id=awn>1 / ${L.length}</span></div><div class=awc id=awc onscroll="ehScr(this)">${L.map(a=>`<div class=awk><div class=awt><span class=sq>${a.i}</span><b>${a.t}</b></div><div class=awv>${a.v}</div><div class=awx>${a.x}</div>${a.at?`<button class=lnk onclick="rpJump(${a.at},'${a.k||''}')">${ic('play')}${rvTm(a.at,G.startAt+(G.s.head||0)*6e4)} im Replay</button>`:''}</div>`).join('')}</div>`}
function ehScr(c){const w=c.firstElementChild?c.firstElementChild.offsetWidth+10:1,n=$('awn');if(n)n.textContent=Math.min(c.children.length,Math.round(c.scrollLeft/w)+1)+' / '+c.children.length}
function rpJump(t,k){rpView();if(RV)rvJump(t,k)}
function resTail(r,mode){const rpOk=mode!=='prev'&&RP&&RP.snap,need=rpOk?rpNeed():[],nrp=rpOk?need.filter(k=>RP.got[k]||(k===uid&&RP.own.length)).length:0,
    host=!!(G&&G.host===uid),w=!!(G&&G.status==='lobby'&&(P()[uid]||{}).w),hn=G&&(P()[G.host]||{}).name||'Der Host';
  if(mode==='prev')return`<div class=two><button class="btn sec" onclick="resAll()">${ic('users')}Alle Spieler</button><button class="btn sec" onclick="closeRes()">Schließen</button></div>`;
  return (mode==='live'?ehHTML(rpOk,need,nrp):'')
    // Knöpfe gestaffelt (Vorschlag 3): eine Hauptaktion, zwei Nebenaktionen, Rest als Links; alle dürfen sofort zur Lobby (Manuel 19.12.)
    +(()=>{const lob=host&&!w?`<button class="btn${rpOk?' sec':''}" onclick="newRound()">${rpOk?'':ic('play')}Neue Runde</button>`:`<button class="btn${rpOk?' sec':''}" onclick="newRound()">Zur Lobby</button>`,al=`<button class="btn sec" onclick="resAll()">${ic('users')}Alle Spieler</button>`;
      if(klOn())return (rpOk?`<button class="btn rpb" onclick="rpView()">${ic('play')}Replay ansehen</button>`:'')+`<div class="two kl3">${lob}${al.replace(ic('users'),'')}<button class="btn sec sm" onclick="resMore(this)" aria-label="Weitere Aktionen">⋯</button></div>`;   // Befund 9
      return rpOk?`<button class="btn rpb" onclick="rpView()">${ic('play')}Replay ansehen</button><div class=two>${lob}${al}</div>`:lob+al})()
    +(klOn()?'':`<div class=lks>${rpOk?`<button class="lnk rps" onclick="rpSave(rpBuild(),1)">Als Datei speichern</button>`:''}<button class=lnk onclick="leaveGame()">Verlassen</button>${mode==='live'&&host&&G.s&&G.s.an?`<button class=lnk onclick="anDl()">Analysedaten</button>`:''}</div>`)}
// Befund 9: seltene Aktionen im ⋯-Menü (Finger-Menü über dem Knopf)
function resMore(b){const r=b.getBoundingClientRect(),rpOk=RP&&RP.snap,host=!!(G&&G.host===uid),it=[];
  if(rpOk)it.push([ic('dl'),'Als Datei',()=>rpSave(rpBuild(),1)]);if(host&&G.s&&G.s.an)it.push([ic('list'),'Analyse',()=>anDl()]);it.push([ic('out'),'Verlassen',()=>leaveGame()]);
  fgMenu(it,r.left+r.width/2,r.top,-1,'up')}
// Blatt „Alle Spieler“ (Manuel 19.12.: sauber als Liste): je Gruppe Überschrift, Zeile = Form · Name (+ „von …“) · Ergebnis rechts
function resAll(){const c=document.querySelector('#resb .rcols');if(!c)return;const d=document.createElement('div');d.innerHTML=c.innerHTML;
  d.querySelectorAll('.rp').forEach(r=>{const b=r.querySelector('b'),x=(r.title||'').split(' · ').slice(1).join(' · ');if(b){const w=document.createElement('span');w.className='rpn';b.replaceWith(w);w.appendChild(b);if(x){const s=document.createElement('i');s.textContent=x;w.appendChild(s)}}});
  shOpen({id:'resall',t:'Alle Spieler',ic:'users',h:`<div id=resall2>${d.innerHTML}</div>`,cls:'full'})}
function showPrev(){let r;try{r=JSON.parse(G.prev.j)}catch(e){return}resMode='prev';$('resb')._h='';$('resb').innerHTML=resHTML(r,'prev');$('res').style.display='flex';document.body.classList.add('resv')}
function closeRes(){resMode=null;$('res').style.display='none';document.body.classList.remove('resv')}
// ===== js/03-spielregeln.js =====
// §ZONE-AUFGABEN-RECHNUNG rs, Rad, zoneSeq, taskRad, md, Dead-Drop-Plan (ddPlan), Boni-Inventar (hb*, myTk, myItems), Aufgabenorte (ovPts, randPts, mkPts)
const rs=g=>g.startAt+g.s.head*6e4;
const sstp=s=>s.step||50;
const Rad=(g,t)=>!g.startAt?g.s.r0:Math.max(g.s.rMin,g.s.r0-sstp(g.s)*Math.max(0,Math.floor((t-rs(g))/(g.s.shrink*6e4))));
const fmt=ms=>{ms=Math.max(0,Math.ceil(ms/1000));return Math.floor(ms/60)+':'+String(ms%60).padStart(2,'0')};
// <helpers>
const RadS=(s,el)=>Math.max(s.rMin,s.r0-sstp(s)*Math.max(0,Math.floor(el/(s.shrink*6e4))));
const zsStep=(s,el)=>el<0?0:Math.floor(el/(s.shrink*6e4)); // Schrumpfstufe nach el ms seit Headstart-Ende
const zsTimes=(s,R0,end)=>{const a=[];for(let k=1;R0+k*s.shrink*6e4<end;k++){const t=R0+k*s.shrink*6e4,r=RadS(s,k*s.shrink*6e4);if(r>=RadS(s,(k-1)*s.shrink*6e4))break;a.push([t,Math.round(r)])}return a};
const zoneSeq=s=>{const a=[s.r0],st=Math.max(1,sstp(s));let r=s.r0;while(r>s.rMin&&a.length<500){r=Math.max(s.rMin,r-st);a.push(r)}return a};
const taskRad=s=>s.taskR>0?s.taskR:zoneSeq(s)[Math.max(0,zoneSeq(s).length-3)];
// Spielarten (KONZEPT_Spielarten): Spiele mit s.sa haben statt s.mode vier Schalter: s.tm Teams, s.cv Umdrehen (Gefangene jagen mit),
// s.mu Aufgaben verpflichtend, s.ev Evakuierung; dazu s.sb Schneeball-Bremse (Teams + Umdrehen). md() liefert dann die „Hauptart“ für Ergebnis/Statistik.
const sa=g=>!!(g&&g.s&&g.s.sa);
const mu=g=>sa(g)?!!g.s.mu:!!(g&&g.s)&&g.s.mode==='mission';
const evOn=g=>sa(g)?!!g.s.ev:!!(g&&g.s)&&g.s.mode==='mission';
const md=g=>!sa(g)?g.s.mode||'survive':g.s.tm?'bounty':g.s.cv?'zombie':g.s.mu?'mission':'survive';
const saName=g=>sa(g)?[g.s.tm&&'Teams',g.s.cv&&'Umdrehen',g.s.mu&&'Aufgaben verpflichtend'].filter(Boolean).join(' · ')||'Grundspiel':null;
// Zombie-Modus (Konzept KONZEPT_Zombie V2): gefangene Hider werden zu Huntern („Zombies“); intern bleibt die Rolle 'hunter'
const zmb=g=>!!(g&&g.s)&&(sa(g)?!!g.s.cv:md(g)==='zombie');
// Zombie-Aussehen (grün, Wort „Zombie“) nur im alten Modus; mit Spielarten heißt es „Umdrehen“ (Manuel 26.12.)
const zth=g=>zmb(g)&&!sa(g),HN=g=>zth(g)?'Zombie':'Hunter',HNP=g=>zth(g)?'Zombies':'Hunter',zCol=g=>sa(g)?'#8d99a8':'#58c322';
// Umdrehen: Zombie-Wörter an den Ausgabestellen ersetzen (zx, Ergebnis, Replay)
const zw=h=>typeof h!=='string'?h:h.replace(/Zombies gewinnen/g,'Hunter gewinnen').replace(/Überlebende gewinnen/g,'Hider gewinnen').replace(/der letzte Überlebende/g,'der letzte freie Hider').replace(/Letzter Überlebender/g,'Letzter freier Hider')
  .replace(/Alle infiziert/g,'Alle umgedreht').replace(/Deine Horde/g,'Andere Hunter').replace(/mit der Horde/g,'mit den Huntern').replace(/Horde/g,'Hunter').replace(/Infektionen/g,'Umgedrehte').replace(/Infektion/g,'Umdrehen')
  .replace(/infiziert/g,'umgedreht').replace(/Infiziert/g,'Umgedreht').replace(/angesteckt/g,'umgedreht').replace(/Verwandelt/g,'Umgedreht').replace(/Verwandlungszeit/g,'Wartezeit nach dem Umdrehen').replace(/>Verwandlung</g,'>Umgedreht<').replace(/Verwandlung/g,'Wartezeit')
  .replace(/grüner Punkt/g,'Punkt').replace(/grünen Kreis/g,'Kreis').replace(/grün gestrichelt/g,'gestrichelt').replace(/Zombies/g,'Hunter').replace(/Zombie/g,'Hunter');
// Zombie-Modus: übrige „Hunter“-Texte (Boni-Namen, Erklärungen, Legende) als „Zombie(s)“ zeigen. Mehrzahl nach Artikel/Zahl oder vor einem Verb auf -en.
// Wird an den Ausgabestellen angewendet (Panel, Anzeige, Meldungen, Fenster, Legende, Karten-Popups), nicht an den Texten selbst.
const zx=h=>sa(G)?(zmb(G)?zw(h):h):!zmb(G)||typeof h!=='string'||h.indexOf('Hunter')<0?h:h.replace(/Huntern/g,'Zombies').replace(/Hunter-/g,'Zombie-').replace(/\b1 Hunter\b/g,'1 Zombie')
  .replace(/\b((?:[Dd]ie|[Aa]lle[rn]?|[Bb]eide|[Kk]eine|[Vv]iele|\d+) )Hunter\b/g,'$1Zombies').replace(/>Hunter</g,'>Zombies<').replace(/\bHunter(?= [a-zäöü]+en\b)/g,'Zombies').replace(/Hunter/g,'Zombie');
const isDd=id=>/^d[1-9]$/.test(id),isMt=id=>/^m[1-9]$/.test(id);
const bonOn=g=>!mu(g)||g.s.bon!==false;
const missionOk=g=>!mu(g)||Object.entries(g.tasks||{}).every(([id,k])=>!(isDd(id)||isMt(id))||k.fin||k.pick||k.ex);
// Fällt ein Partner aus, übernimmt zuerst ein freier Hider ohne Aufgabe. Erst wenn keiner frei ist: mit Schalter s.tsol (solo) macht der andere allein weiter (alle Modi);
// wurde der Partner gefangen, erfahren die Hunter dann den Ort (cmp). Wird der Ableger eines abgelegten, noch nicht abgeholten Dead Drops gefangen, ist der Ort ebenfalls verraten.
// ao (§AUFGABEN-NAEHE): Ersatz ist der nächste Hider ohne offene Aufgabe; fallen beide aus, wird neu verteilt (aoPlan)
function ddPlan(T,pl,mission,t,solo,ao){const out={};if(!T)return out;const cg=u=>!!solo&&!!pl[u]&&(pl[u].state==='caught'||!!pl[u].zt),so=mission||solo;
  const ids=Object.keys(T).filter(i=>isDd(i)||isMt(i)).sort();if(!ids.length)return out;
  const gone=u=>!!pl[u]&&(pl[u].state!=='alive'||pl[u].role!=='hider'),used=new Set();
  ids.forEach(i=>{used.add(T[i].a);used.add(T[i].b)});
  const free=Object.entries(pl).filter(([u,p])=>p.role==='hider'&&p.state==='alive'&&(ao?!aoBusy(T,u):!used.has(u))).map(e=>e[0]).sort();
  const ms=ao&&mtAb(pl),nx=q=>{if(!ms)return free.shift();const i=free.findIndex(x=>q&&q.lat&&pl[x].lat&&D(q,pl[x])>=MTMIN);return i<0?undefined:free.splice(i,1)[0]};   // Ersatz fürs Meeting: auch er ≥ MTMIN vom Übrigen weg
  const nf=q=>{const i=free.findIndex(x=>x!==q);return i<0?undefined:free.splice(i,1)[0]};   // Dead Drop: nie der andere Partner selbst (wer abgelegt hat, gilt wieder als frei; 31.12.)
  const nah=u=>{const q=pl[u];if(ao&&q&&q.lat)free.sort((x,y)=>(pl[x].lat?D(q,pl[x]):1e9)-(pl[y].lat?D(q,pl[y]):1e9))};
  ids.forEach(i=>{const k=T[i];if(k.fin||k.pick||k.ex)return;const u={};
    if(k.sol){if(gone(k.sol))u.ex=true}
    else if(ao&&!k.dep&&k.a&&k.b&&gone(k.a)&&gone(k.b)){u.a=null;u.b=null;if(isMt(i))u.p=null}
    else if(isMt(i)){const nA=gone(k.a),nB=gone(k.b);if(nA!==nB)nah(nA?k.b:k.a);
      if(nA&&nB){if(free.length>=2){u.a=free.shift();u.b=free.shift();u.p=null}else u.ex=true}
      else if(nA){const r=nx(pl[k.b]);if(r){u.a=r;u.p=null}else if(cg(k.a)){u.sol=k.b;u.cmp=true}else if(so)u.sol=k.b;else u.ex=true}
      else if(nB){const r=nx(pl[k.a]);if(r){u.b=r;u.p=null}else if(cg(k.b)){u.sol=k.a;u.cmp=true}else if(so)u.sol=k.a;else u.ex=true}}
    else{const nA=gone(k.a)&&!k.dep,nB=gone(k.b)&&!k.pick;if(nA!==nB)nah(nA?k.b:k.a);
      if(nA&&nB){if(free.length>=2){u.a=free.shift();u.b=free.shift()}else u.ex=true}
      else if(nA){const r=nf(k.b);if(r)u.a=r;else if(cg(k.a)){u.sol=k.b;u.cmp=true}else if(so)u.sol=k.b;else u.ex=true}
      else if(nB){const r=nf(k.a);if(r)u.b=r;else if(k.dep)u.fin=t;else if(cg(k.b)){u.sol=k.a;u.cmp=true}else if(so)u.sol=k.a;else u.ex=true}
      else if(k.dep&&!k.cmp&&cg(k.a))u.cmp=true}
    if(Object.keys(u).length)out[i]=u});
  return out}
// §AUFGABEN-NAEHE Dead Drops/Meetings erst beim Start der Aufgabe verteilen (Runde 28.12.: 0 von 6 geschafft, Orte bis 800 m weg, alle mit Partner verfallen).
// Der Host legt beim Spielstart nur Zeit + Reserveort an (kein a/b) und merkt sich ~40 echte Orte (aoPool, LS). Bei t0 bildet er Paare aus nahen Hidern ohne
// offene Aufgabe (aoPairs) und wählt den Ort passend zum Paar (aoLoc). Wer schon gefangen ist, wird nicht mehr zugeteilt; bleibt ein Hider ohne Partner übrig,
// bekommt er die Aufgabe allein (sol) und die Hunter erfahren den Ort NICHT (niemand kannte ihn, der ihn verraten könnte).
const aoBusy=(T,u)=>Object.entries(T||{}).some(([i,k])=>(isDd(i)||isMt(i))&&!k.fin&&!k.pick&&!k.ex&&(k.sol?k.sol===u:(k.a===u&&!k.dep)||k.b===u));
// Meeting-Abstand (msOn): Partner sind bei der Zuteilung mind. MTMIN m auseinander, damit ein Duo, das immer zusammen läuft, das Meeting nicht geschenkt bekommt.
// Kein fester Treffpunkt: gibt es kein solches Paar, wartet die Aufgabe. Spielen überhaupt nur zwei Hider mit, gilt der Abstand nicht (der Host hat das Meeting dann selbst eingeschaltet).
const MTMIN=150,AOMAX=400,   // Dead Drop: Ort möglichst höchstens AOMAX m von beiden entfernt; er wartet nie (Manuel 31.12.), sind die Hider zu weit auseinander, liegt der Ort dazwischen
  mtAb=pl=>msOn()&&Object.values(pl).filter(p=>!p.w&&(p.role==='hider'||p.zt)).length>2;
// nächstes Paar ab MTMIN; wer noch keine Aufgabe hatte (had), zuerst
function mtPair(us,had){let r=null,rk=1/0;for(let i=0;i<us.length;i++)for(let j=i+1;j<us.length;j++){const d=D(us[i],us[j]);if(d<MTMIN)continue;const k=d+1e6*((had&&had(us[i].u)?1:0)+(had&&had(us[j].u)?1:0));if(k<rk){rk=k;r=[us[i],us[j]]}}return r}
// Vertretung des Hosts: genau ein Handy (erste uid mit frischem Signal), sonst schreiben mehrere verschiedene Paare
const aoVt=(pl,host,t)=>Object.keys(pl).filter(u=>u!==host&&isPl(pl[u])&&!pl[u].lf&&t-(pl[u].ts||0)<=30000).sort()[0];
// Verteilen darf nur ein Handy mit frischer Verbindung: eigener Schreibvorgang binnen 12 s bestätigt oder frisches Signal eines anderen, und nichts hängt länger als 6 s.
// Sonst hält ein Handy im Funkloch die anderen für still und überschreibt beim Wiederkommen die schon verteilte Aufgabe (Generalprobe 31.12.); gilt auch für den Host selbst.
const aoNetz=()=>{if(!msOn())return true;const d=Date.now(),t=now();return !(wrOld&&d-wrOld>6000)&&(d-lastAck<12000||Object.entries(P()).some(([u,p])=>u!==uid&&t-(p.ts||0)<12000))};
// n Paare mit kleinster Summe der Abstandsquadrate (Tauschverfahren, mehrere Anläufe); Rest bleibt frei. us = [{u,lat,lng}]
function aoPairs(us,n){n=Math.min(n,Math.floor(us.length/2));if(n<1)return{pairs:[],rest:us.slice()};
  const c=o=>{let s=0;for(let i=0;i<n;i++)s+=D(o[2*i],o[2*i+1])**2;return s};let best=null,bc=1/0;
  for(let r=0;r<12;r++){const o=us.slice();for(let i=o.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[o[i],o[j]]=[o[j],o[i]]}
    let k=c(o),go=true;while(go){go=false;for(let i=0;i<2*n;i++)for(let j=i+1;j<o.length;j++){[o[i],o[j]]=[o[j],o[i]];const x=c(o);if(x<k-1e-6){k=x;go=true}else[o[i],o[j]]=[o[j],o[i]]}}
    if(k<bc){bc=k;best=o}}
  return{pairs:Array.from({length:n},(_,i)=>[best[2*i],best[2*i+1]]),rest:best.slice(2*n)}}
// Ort für ein Paar (b fehlt = allein): mind. 100 m von jedem weg, in 8 Min noch in der Zone (12 zog die Orte wieder zur Mitte, dev/modell/aufgaben_orte.py), 80 m zu anderen Aufgaben; Zufall unter den kürzesten (bis 80 m Umweg). [Ort, 3 Ausweichorte]
const AOMIN=100,AOSP=80;
function aoLoc(a,b,pts,c,R,av){const w=p=>b?Math.max(D(a,p),D(b,p)):D(a,p),mn=p=>b?Math.min(D(a,p),D(b,p)):D(a,p);let q=[];
  for(const [m,s] of [[AOMIN,AOSP],[60,40],[0,0]]){q=(pts||[]).filter(p=>D(c,p)<=R&&mn(p)>=m&&(av||[]).every(x=>D(x,p)>=s));if(q.length)break}
  if(!q.length)return null;q.sort((x,y)=>w(x)-w(y));const mx=msOn()?Math.max(AOMAX,w(q[0])):1/0,top=q.filter(p=>w(p)<=Math.min(w(q[0])+80,mx)).slice(0,msOn()?20:6),o=[top[Math.random()*top.length|0]];
  for(const p of q){if(o.length>3)break;if(o.every(x=>D(x,p)>=AOSP))o.push(p)}return o.map(p=>({lat:p.lat,lng:p.lng}))}
// Bis zu welchem Abstand von der Mitte ein Ort liegen darf (Zone in 8 Min, höchstens Spielende; eigener Aufgabenradius zählt weiter)
const aoR=(g,t,m)=>{const r=Math.max(40,Rad(g,Math.min(t+(m||8)*6e4,rs(g)+g.s.dur*6e4))-20);return g.s.taskR>0?Math.min(r,g.s.taskR):r};
// Ort so wählen, dass er möglichst lange in der Zone bleibt (Manuel 31.12.): von Spielende abwärts die längste Zeit, für die es einen Ort höchstens AOMAX m von beiden gibt
// (mind. 5 Min, so lange dauern 400 m zu Fuß). Gibt es keinen, den mit dem kürzesten Weg. Vergleich mit festen Minuten: dev/modell/dead_drop_dauer.py
function aoOrt(g,a,b,t,pts,av){if(!msOn())return aoLoc(a,b,pts,g.c,aoR(g,t),av);const w=l=>Math.max(D(a,l[0]),b?D(b,l[0]):0),n=l=>Math.min(D(a,l[0]),b?D(b,l[0]):1/0);let r=null,vor=0;
  for(let m=Math.max(5,Math.ceil((rs(g)+g.s.dur*6e4-t)/6e4));m>=5;m--){const R=aoR(g,t,m);if(R===vor)continue;vor=R;const l=aoLoc(a,b,pts,g.c,R,av);if(!l)continue;if(w(l)<=AOMAX&&n(l)>=AOMIN)return l;if(!r||w(l)<w(r))r=l}
  return r}
function aoLocs(g,T,a,b,t,pts,id){const av=Object.entries(T).filter(([i,k])=>i!==id&&k&&k.loc&&!k.fin&&!k.ex&&!k.pick&&!((isDd(i)||isMt(i))&&!k.a&&!k.sol)).map(e=>e[1].loc),l=aoOrt(g,a,b,t,pts,av);
  return l?{loc:l[0],alt:l.slice(1),rr:0}:{}}
function aoPlan(g,pl,t,pts){const T=g.tasks||{},out={},due=Object.keys(T).filter(i=>(isDd(i)||isMt(i))&&t>=T[i].t0&&!T[i].a&&!T[i].b&&!T[i].sol&&!T[i].fin&&!T[i].ex).sort();if(!due.length)return out;
  const had=u=>Object.values(T).some(k=>k&&(k.a===u||k.b===u)),al=Object.entries(pl).filter(([u,p])=>p.role==='hider'&&p.state==='alive'&&!p.w&&p.lat).map(([u,p])=>({u,lat:p.lat,lng:p.lng,ts:p.ts||0}));
  let fr=al.filter(x=>!aoBusy(T,x.u));const ok=fr.filter(x=>t-x.ts<12e4);if(ok.length>1)fr=ok;                       // ohne Signal nur, wenn sonst niemand da ist
  const md_=mtAb(pl)?due.filter(isMt):[],dd_=due.filter(i=>!md_.includes(i)),fa=fr;
  const fresh=fr.filter(x=>!had(x.u));if(fresh.length>=2*dd_.length)fr=fresh;                                        // wer noch keine hatte, zuerst
  const {pairs,rest}=aoPairs(fr,dd_.length),N={...T},zu=rs(g)+g.s.dur*6e4-t<24e4;
  dd_.forEach(id=>{const p=pairs.shift(),u=out[id]={};
    if(p){const l=aoLocs(g,N,p[0],p[1],t,pts,id),z=l.loc||T[id].loc,[a,b]=!z||D(p[0],z)<=D(p[1],z)?p:[p[1],p[0]];Object.assign(u,l,{a:a.u,b:b.u})}   // näherer Hider legt ab
    else if(rest.length&&(g.s.tsol||mu(g))){const x=rest.shift();Object.assign(u,aoLocs(g,N,x,null,t,pts,id),{a:x.u,sol:x.u})}
    else if(!al.length||zu)u.ex=true;else{delete out[id];return}                             // alle beschäftigt: warten, bis jemand frei wird
    N[id]=Object.assign({},T[id],u)});
  // Meetings mit Mindestabstand: allein (fester Ort) nur, wenn sonst kein Hider mehr frei läuft; sonst warten, 4 Min vor Schluss verfallen
  md_.forEach(id=>{const us=fa.filter(x=>t-x.ts<12e4&&!Object.values(out).some(u=>u.a===x.u||u.b===x.u)),p=mtPair(us,had),x=al.length===1&&fa[0]&&!Object.values(out).some(u=>u.a===fa[0].u)?fa[0]:null;let u=null;
    if(p)u=Object.assign(aoLocs(g,N,p[0],p[1],t,pts,id),{a:p[0].u,b:p[1].u});
    else if(x&&(g.s.tsol||mu(g)))u=Object.assign(aoLocs(g,N,x,null,t,pts,id),{a:x.u,sol:x.u});
    else if(!al.length||zu)u={ex:true};
    if(u){out[id]=u;N[id]=Object.assign({},T[id],u)}});
  return out}
const aoKey=()=>'aop_'+code+'_'+((G&&G.rn)||0);
let aoP=null,aoBusyQ=0;
const aoSave=p=>{aoP={k:aoKey(),p};try{Object.keys(LS).forEach(k=>{if(k.startsWith('aop_')&&k!==aoP.k)LS.removeItem(k)});LS[aoP.k]=JSON.stringify(p.map(x=>[+x.lat.toFixed(6),+x.lng.toFixed(6)]))}catch(e){}};
// Orte über die ganze Zone zur Zeit t; ohne Kartendaten Zufallspunkte
// Vorrat: 40 Orte mit 70 m Abstand ließen Lücken, in denen Paare keinen nahen Ort fanden (31.12.) → 400 mit 35 m
const aoVor=()=>msOn()?[400,35]:[40,70];
const aoPool=async(g,t)=>{const r=await mkPts(g.c,Math.max(60,Rad(g,t)-20),...aoVor(),1500);return r.real>=8?r.pts.slice(0,r.real):r.pts};
function aoPts(g,t){if(aoP&&aoP.k===aoKey())return aoP.p;try{const o=JSON.parse(LS[aoKey()]||'null');if(o&&o.length){aoP={k:aoKey(),p:o.map(x=>({lat:x[0],lng:x[1]}))};return aoP.p}}catch(e){}
  if(!aoBusyQ){aoBusyQ=1;aoPool(g,t).then(aoSave).catch(()=>{}).finally(()=>{aoBusyQ=0})}return null}   // Host hat neu geladen/gewechselt: nachladen
const hbOn=g=>g.s.hbOn!==false,HBK={live:'Live-Standort',ping:'Extra-Ping',bm:'Hider-Radar'};
// Warum ein Hider gerade nicht ortbar ist: 'imm' Schutz, 'hk' hackt, 'old' kein aktuelles Signal (> 30 s), sonst null
const locWhy=(p,t,u)=>!p||p.state!=='alive'||!p.lat?'old':(p.immUntil||0)>t?'imm':(u&&hkAct(G,u))?'hk':t-p.ts>=30000?'old':null;
const locMsg=(p,t,u)=>{const n=(p&&p.name)||'Dieser Hider',w=locWhy(p,t,u);return w==='imm'?n+' ist gerade geschützt':w==='hk'?n+' hackt gerade und ist geschützt':n+' hat gerade kein Signal'+(p&&p.ts?' (letzter Standort vor '+fmt(t-p.ts)+')':'')};
const locatable=(p,t,u)=>!!p&&p.state==='alive'&&!!p.lat&&t-p.ts<30000&&!((p.immUntil||0)>t)&&!(u&&hkAct(G,u));
const hbMine=(g,u=uid)=>(g.hb&&g.hb[u])||{};
const hbItems=(g,u=uid)=>Object.entries(hbMine(g,u)).filter(([id,i])=>i.k!=='x'&&!i.u&&!i.d);
// Vorrat voll und ein neuer Bonus wartet: vorhandene Boni gesperrt, bis getauscht oder verfallen (Manuel 25.12., Lücke: „Später“ + alten einsetzen = kein Tausch nötig)
function hbBlk(g,t){return hbItems(g).length>=((g.s&&g.s.hbN)||2)&&hbTokens(g,t).length>0}
function hbTokens(g,t){const o=[],R0=rs(g),mine=hbMine(g);
  Object.entries(g.catches||{}).forEach(([h,c])=>{const q=P()[h];if(c.hunter===uid&&c.status==='done'&&q&&(q.state==='caught'||q.zt)&&!mine[h])o.push({id:h,base:c.t,lbl:'Fang: '+esc(q.name)})});
  if((g.s.hbT||0)>0&&t>=R0+g.s.hbT*6e4&&!mine.time&&!(zmb(g)&&zEarly(g)&&(P()[uid]||{}).zt>R0+g.s.hbT*6e4))o.push({id:'time',base:R0+g.s.hbT*6e4,lbl:'Zeitbonus'});
  return o}
function myTk(g,t){const T=g.tasks||{},o=[];['sh','ev'].forEach(id=>{if(tv(g,id,t))o.push(id)});
  Object.keys(T).filter(i=>isDd(i)||isMt(i)).sort().forEach(id=>{const k=T[id];if(t<k.t0)return;
    if(k.a!==uid&&k.b!==uid)return;o.push(id+(k.a===uid?'a':'b'));
    if(k.ex)o.push(id+'x');else if(k.sol===uid)o.push(id+'s');
    if(k.cmp&&!k.ex&&!k.fin&&!k.pick&&(k.sol===uid||(!k.sol&&k.b===uid)))o.push(id+'c')});
  return o}
// Verratene Aufgabenorte (für Hunter): Partner gefangen, Aufgabe noch offen
const cmpIds=(g,t)=>Object.keys(g.tasks||{}).filter(i=>(isDd(i)||isMt(i))&&g.tasks[i].cmp&&g.tasks[i].loc&&t>=g.tasks[i].t0&&!g.tasks[i].fin&&!g.tasks[i].ex&&!g.tasks[i].pick).sort();
let lastCT=null;
const tkMsg=x=>/c$/.test(x)?(x[0]==='m'?'Meeting':'Dead Drop')+' kompromittiert: Die '+HNP(G)+' kennen jetzt den Ort':x==='sh'?'Neue Aufgabe: Safehouse':x==='ev'?'Evakuierung: Erreiche den Zielort!':/x$/.test(x)?(x[0]==='m'?'Meeting':'Dead Drop')+' verfallen: kein Partner':/s$/.test(x)?(x[0]==='m'?'Meeting':'Dead Drop')+': Du musst allein ran':'Neue Aufgabe: '+(x[0]==='m'?'Meeting':'Dead Drop');
const tv=(g,id,t)=>{const k=g.tasks&&g.tasks[id];return !!k&&t>=k.t0};
const rankOf=(inn,u)=>{const a=Object.entries(inn||{}).sort((x,y)=>x[1].t-y[1].t||(x[0]<y[0]?-1:1));return a.findIndex(e=>e[0]===u)+1};
// Radar (Konzept: claude/KONZEPT_Bewegungsmelder.md): Radius/Dauer (0 = auto), Dead-Drop-Verteilung per Hash aus code+rn+id (alle Geräte gleich, ohne DB)
const sbV=s=>s.sbT>0?s.sbT:60; // Satellitenbild-Dauer in s
const bmRv=s=>s.bmR>0?s.bmR:Math.max(40,Math.round(.2*(s.r0||500)/5)*5),bmTv=s=>s.bmT>0?s.bmT:(s.ping||120);
const ddBm=(g,id)=>{const s=(g.code||code)+':'+(g.rn||0)+':'+id;let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))%9973;return h%2===1};
const solRw=g=>!!g.s.tsol&&bonOn(g); // allein erledigte Aufgabe bringt die Belohnung (nur mit Schalter)
const cmpTx=g=>'<b class=cmpt>Kompromittiert:</b> Die '+HNP(g)+' kennen den Ort und können dort auf dich warten.';
const solTx=(g,k)=>(k.cmp?cmpTx(g)+' ':'')+(k.a&&k.b?'Dein Partner fällt aus.':'Kein Partner frei. Die '+HNP(g)+' kennen den Ort nicht.')+' Erledige den Auftrag allein am markierten Ort'+(solRw(g)?'':' (ohne Belohnung)')+'.',solSb=(g,k)=>(k.cmp?'Kompromittiert · '+HNP(g)+' kennen den Ort':k.a&&k.b?'Partner fällt aus':'Kein Partner frei')+(solRw(g)?'':' · ohne Belohnung');
const ITN=i=>i.type==='radar'?'Satellitenbild':i.type==='bm'?'Hunter-Radar':'Immunität '+fmt((i.sec||0)*1000);
function myItems(g,u=uid){const r=rankOf(g.tasks&&g.tasks.sh&&g.tasks.sh.in,u),im=g.s.imm||120,o=[];
  if(r===1)o.push({id:'sh',type:'imm',sec:im});else if(r===2)o.push({id:'sh',type:'imm',sec:Math.round(im/2)});
  if(bonOn(g))Object.entries(g.tasks||{}).forEach(([id,k])=>{if(!isDd(id))return;
    if(k.sol){if(k.sol===u&&k.fin&&solRw(g))o.push({id:id+(k.a===u?'a':'b'),type:(k.a===u)===ddBm(g,id)?'bm':'radar'});return}
    const aBm=ddBm(g,id); // versiegeltes Dossier: A bekommt per Zufall (Hash) einen der beiden Boni, B den anderen
    if(k.dep&&k.dep.u===u)o.push({id:id+'a',type:aBm?'bm':'radar'});
    if(k.pick&&k.pick.u===u)o.push({id:id+'b',type:aBm?'radar':'bm'})});
  if(bonOn(g))Object.entries(g.tasks||{}).forEach(([id,k])=>{if(!isMt(id)||!k.fin)return;if(k.sol){if(k.sol===u&&solRw(g))o.push({id:id+'m',type:ddBm(g,id)?'bm':'radar'});return}const c=k.p&&k.p[u]&&k.p[u].c;
    if(c==='bm')o.push({id:id+'m',type:'bm'});else if(c==='imm')o.push({id:id+'m',type:'imm',sec:g.s.imm||120});else if(c==='rad')o.push({id:id+'m',type:'radar'})});
  return o}
function ovPts(j,c,R){const o=[];((j&&j.elements)||[]).forEach(e=>{
  if(e.geometry)e.geometry.forEach(n=>o.push({lat:n.lat,lng:n.lon}));
  else if(e.center)o.push({lat:e.center.lat,lng:e.center.lon})});
  return o.filter(p=>D(c,p)<=R)}
function pickSpaced(a,n,d){const r=a.slice();for(let i=r.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[r[i],r[j]]=[r[j],r[i]]}
  const o=[];for(const p of r){if(o.every(q=>D(p,q)>=d))o.push(p);if(o.length>=n)break}return o}
function randPts(c,R,n,d,have){const o=(have||[]).slice(),out=[];let k=0;
  while(out.length<n&&k++<800){const a=Math.random()*6.2832,r=R*Math.sqrt(Math.random()),
    p={lat:c.lat+r*Math.cos(a)/111320,lng:c.lng+r*Math.sin(a)/(111320*Math.cos(c.lat*Math.PI/180))};
    if(o.every(q=>D(p,q)>=d)){o.push(p);out.push(p)}}return out}
let ovErr='';
function tilePts(c,R){try{const gm=vt&&vt.getMaplibreMap&&vt.getMaplibreMap();if(!gm)return null;
  const S=gm.getStyle().sources,src=Object.keys(S).find(k=>S[k].type==='vector');if(!src)return null;
  const minor={},major={},put=(o,x,y)=>{const p={lat:y,lng:x};if(D(c,p)<=R)o[x.toFixed(5)+','+y.toFixed(5)]=p},
    walk=(a,o)=>{if(typeof a[0]==='number')put(o,a[0],a[1]);else a.forEach(z=>walk(z,o))};
  gm.querySourceFeatures(src,{sourceLayer:'transportation'}).forEach(f=>{const k=f.properties&&f.properties.class||'';
    if(/motorway|trunk|rail|ferry|aerialway|transit|bus_guideway|raceway|construction|proposed/.test(k)||!f.geometry)return;
    walk(f.geometry.coordinates,/^(primary|secondary)/.test(k)?major:minor)});
  gm.querySourceFeatures(src,{sourceLayer:'park'}).forEach(f=>{if(f.geometry)walk(f.geometry.coordinates,minor)});
  return{minor:Object.values(minor),major:Object.values(major)}}catch(e){ovErr=String(e).slice(0,30);return null}}
async function ovPost(q){const hs=['https://overpass-api.de/api/interpreter','https://overpass.private.coffee/api/interpreter','https://overpass.kumi.systems/api/interpreter'],acs=[];
  const run=h=>new Promise((res,rej)=>{const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),10000);acs.push(ac);
    fetch(h,{method:'POST',body:'data='+encodeURIComponent(q),headers:{'Content-Type':'application/x-www-form-urlencoded'},signal:ac.signal})
      .then(r=>{clearTimeout(tm);if(!r.ok){ovErr='HTTP '+r.status;throw 0}return r.json()}).then(res).catch(e=>{clearTimeout(tm);if(e)ovErr=String(e.name||e).slice(0,20);rej()})});
  try{const r=await Promise.any(hs.map(run));acs.forEach(a=>{try{a.abort()}catch(e){}});return r}catch(e){return null}}
async function mkPts(c,R,n,d0,lim){const d=d0||Math.max(40,Math.min(120,R/5)),A=`(around:${Math.round(R)},${c.lat},${c.lng})`;
  const j1=await ovPost(`[out:json][timeout:20];way${A}["highway"]["highway"!~"^(motorway|motorway_link|trunk|trunk_link|construction|proposed|raceway|bus_guideway|primary|primary_link|secondary|secondary_link)$"]["access"!~"^(private|no)$"];out geom ${lim||600};way${A}["leisure"~"^(park|playground|garden)$"];out center 100;`);
  let sel=pickSpaced(ovPts(j1,c,R),n,d);
  if(j1&&sel.length<n){const x=ovPts(await ovPost(`[out:json][timeout:20];way${A}["highway"~"^(primary|primary_link|secondary|secondary_link)$"]["access"!~"^(private|no)$"];out geom 500;`),c,R).filter(p=>sel.every(q=>D(p,q)>=d));
    sel=sel.concat(pickSpaced(x,n-sel.length,d))}
  let tl=false;
  if(!j1&&sel.length<n){const T=tilePts(c,R);if(T){sel=pickSpaced(T.minor,n,d);if(sel.length<n)sel=sel.concat(pickSpaced(T.major.filter(p=>sel.every(q=>D(p,q)>=d)),n-sel.length,d));tl=sel.length>0}}
  let fb=false;const real=sel.length;if(sel.length<n){sel=sel.concat(randPts(c,R,n-sel.length,d,sel));fb=true}
  return{pts:sel,fb,net:!j1&&!tl,tl,real,n,err:ovErr}}
// </helpers>

// ===== js/04-oberflaeche.js =====
// §UI-BASIS toast, Icons (SV, ic), Spielerfarben (PAL, colOf), Markerformen (shape, shape0), Wake Lock
let lastE=0;addEventListener('unhandledrejection',e=>{const m=(e.reason&&e.reason.message)||'';
  // iPhone: Safari bricht Datenbankzugriffe (Anmeldung) ab, wenn die Seite kurz ruht; harmlos, wird von selbst wiederholt → nur Protokoll (lg 'rej')
  if(/in-progress transaction|IDBDatabase|IndexedDB|database connection is closing/i.test(m))return;if(Date.now()-lastE>4000){lastE=Date.now();msg('fehler','Fehler: '+m.slice(0,80),'f')}});
// §MELDUNGEN Drei Stufen (KONZEPT_Design.md): Alarm 'a' (Vollbild kommt vom Aufrufer, hier Vibration) · Hinweis 'h' (Zeile #hint unter der Kopfleiste, ~4 s,
// neueste ersetzt die vorige) · Protokoll 'p' (nur Lagebericht). 'f' = Rückmeldung auf eine eigene Bedienung (Hinweis, nicht ins Protokoll).
// Die Art kommt von der Quelle (msg('ping',…)), nie aus dem Wortlaut. Nach Spielende keine Hinweise mehr (außer Rückmeldungen).
// Im Hintergrund meldet die App Alarm und Hinweis als Android-Benachrichtigung (Manuel 19.12.), das Protokoll nicht.
const MART={fang:['#e5484d','catch'],sicht:['#ff8a1f','knapp'],ping:['#ff8a1f','ping'],bonus:['#4fb3f0','extra'],aufgabe:['#7c6cff','box'],kmp:['#e2459b','box'],
  zone:['#9ca1a8','zone'],zombie:['#3fb56a','hunter'],info:['#9ca1a8','info'],fehler:['#e5484d','info'],ok:['#3fb56a','check']};
const HNT={t:0,a:null,m:'',perm:null};
function msg(a,m,s='h'){if(!MART[a])a='info';m=zx(String(m));lg('msg',a+':'+m.slice(0,120));if(window.__MS)window.__MS.push(m);try{rwMsg(a,m,s)}catch(e){}   // Tests: Mitschnitt aller Meldungen; §BELOHNUNG: rwMsg (Stempel, Ping, Zone)
  
  if(s!=='f'){blAdd(m,0,blRef,a);blRef=null}if(s==='p')return;
  if(G&&G.status==='over'&&s!=='f')return;
  if(s!=='f'&&NB&&(document.hidden||window.bcHidden)){try{NB.notify('Blown Cover',m)}catch(e){}}
  if(s==='a')vib([300,100,300]);
  HNT.a=a;HNT.m=m;HNT.t=Date.now()+4000;clearTimeout(HNT.to);HNT.to=setTimeout(hintShow,4050);hintShow()}
// Dauerhinweis (rot): bleibt stehen, solange der Zustand gilt (GPS weg, Netz weg, Signal-Ausschluss droht); null = weg
function hintPerm(m){if((HNT.perm||null)===(m||null))return;HNT.perm=m||null;hintShow()}
function hintShow(){const e=$('hint');if(!e)return;const tr=HNT.t>Date.now(),m=tr?HNT.m:HNT.perm;
  if(!m){e.classList.remove('on','perm');return}const k=tr?MART[HNT.a]:['','info'];
  e.classList.toggle('perm',!tr);e.style.setProperty('--hc',tr?k[0]:'');e.innerHTML=`<span class=d>${ic(k[1])}</span><span></span>`;e.lastChild.textContent=m;e.classList.add('on')}
// §KOPFLEISTE oben, eine Zeile (KONZEPT_Design.md „Gerüst“): Spiel = Restzeit · Zone (nächste Verkleinerung als Mini-Fortschritt) · Ping,
// im Vorsprung „Vorsprung“ statt Restzeit; Lobby = Operationsname · Code · Teilen; Start = Logo + Symbole. TS füllt der Sekundentakt (§TICK):
// c = Zellen, st = Zustände für die Statuszeile im Dock ({k,l Beschriftung,v Wert|e Ende,c Farbe,two: zweite Zeile}).
let TS={c:'',st:[],x:''};
const tcl=(l,v,c='',k='',pr=null,st='')=>`<div class="c ${c}"${k?` data-k=${k}`:''}${st?` style="${st}"`:''}><small>${l}</small><b>${v}</b>${pr!=null?`<span class=zp><u style="width:${Math.round(Math.min(1,Math.max(0,pr))*100)}%"></u></span>`:''}</div>`;
// Finger-Menü (Entrümpeln, Manuel 23.12.): erscheint mit Abstand über (bzw. links neben) dem Finger, damit es nicht verdeckt ist,
// gleich breite Spalten, wächst aus dem Finger heraus. it = [[symbol-html, beschriftung, fn], …], sel = aktiver Eintrag, dir 'up'|'left'
function fgMenu(it,x,y,sel,dir,note){fgOff();const n=document.createElement('div');n.id='fgm';if(dir==='side')n.className='col';
  n.innerHTML=(note?`<small>${note}</small>`:'')+`<div class=fgr style="--n:${it.length}">${it.map(([s,l],i)=>`<button class="${i===sel?'on':''}" style="--i:${i}">${s}<span>${l}</span></button>`).join('')}</div>`;
  document.body.appendChild(n);const w=n.offsetWidth,h=n.offsetHeight,top0=(parseFloat(getComputedStyle(document.body).getPropertyValue('--topb'))||70)+8;
  let L,T;if(dir==='side'){L=x-w;T=y}else if(dir==='left'){L=x-w-28;T=y-h/2}else{L=x-w/2;T=y-h-72;if(T<top0)T=y+72}   // 72 px Abstand: über der Fingerkuppe sichtbar
  L=Math.max(8,Math.min(innerWidth-w-8,L));T=Math.max(top0,Math.min(innerHeight-h-8,T));n.style.left=L+'px';n.style.top=T+'px';
  n.style.transformOrigin=`${x-L}px ${y-T}px`;n.querySelectorAll('button').forEach((b,i)=>b.onclick=ev=>{ev.stopPropagation();fgOff();it[i][2]()});
  if(dir!=='side'){const d=document.createElement('i');d.id='fgd';d.style.left=x+'px';d.style.top=y+'px';document.body.appendChild(d)}
  requestAnimationFrame(()=>n.classList.add('in'));setTimeout(()=>document.addEventListener('pointerdown',fgOut,true),0)}
// Langes Drücken (Finger und Maus): fn(x,y) nach ms; Bewegen > 10 px, zweiter Finger oder Loslassen bricht ab.
// Danach schluckt lpEat den Klick des Loslassens (sonst schließt die Karte das Menü bzw. setzt im Testmodus den Standort).
let lpEat=0;
function lpOn(el,fn,ms=480,ok=()=>true){let tm=0,x0=0,y0=0,n=0,on=0;const stop=()=>{clearTimeout(tm);tm=0};
  el.addEventListener('pointerdown',e=>{n++;if(n>1||e.button>0||!ok(e)){stop();return}x0=e.clientX;y0=e.clientY;on=0;stop();
    tm=setTimeout(()=>{tm=0;on=1;lpEat=performance.now()+1e5;fn(x0,y0)},ms)},true);
  el.addEventListener('pointermove',e=>{if(tm&&Math.hypot(e.clientX-x0,e.clientY-y0)>10)stop()},true);
  ['pointerup','pointercancel'].forEach(k=>document.addEventListener(k,()=>{n=Math.max(0,n-1);stop();if(on){on=0;lpEat=performance.now()+450}},true));
  el.addEventListener('contextmenu',e=>{if(entOn()||on||performance.now()<lpEat)e.preventDefault()})}
document.addEventListener('click',e=>{if(performance.now()<lpEat&&!(e.target.closest&&e.target.closest('#fgm'))){e.stopPropagation();e.preventDefault()}},true);
function fgOut(e){if(!e.target.closest('#fgm'))fgOff()}
function fgOff(){document.removeEventListener('pointerdown',fgOut,true);const n=$('fgm'),d=$('fgd');if(n)n.remove();if(d)d.remove()}
// §ANIMATION Übergänge (Impeccable „animate“, Manuel 20.12.: alles umsetzen, danach entscheidet er, was bleibt).
// Jede Animation hängt an einem Schlüssel in ANI; zum Abschalten den Schlüssel streichen (CSS ist mit body.an-<k> markiert).
// seg Auswahl gleitet · tab Reiter-Strich gleitet · bh Blatt/Dock gleiten in der Höhe · dkx Symbole kommen/gehen · zone Zone schrumpft sichtbar
// ping Ping-Ring · task neue Aufgabe ploppt · lob Mitspieler kommen/gehen · val geänderter Wert leuchtet · start Spielstart schrumpft in die Kopfleiste
// res Ergebnis baut sich auf · hot Ping-Feld färbt weich · chat Nachricht gleitet rein
const ANI=new Set(['seg','tab','bh','dkx','zone','ping','task','lob','val','start','res','hot','chat']),
  ANR=()=>matchMedia('(prefers-reduced-motion: reduce)').matches,anOn=k=>ANI.has(k)&&!ANR();
document.body.classList.add(...[...ANI].map(k=>'an-'+k));
// A/B Auswahl gleitet: beim Antippen alte Lage merken; sobald die neue Auswahl gezeichnet ist, gleitet ein Abbild der Auswahl von alt nach neu
const SGS='.seg,.pre,.tiles,.tabs,.tabs2,.vw,.blf,.rvtab';
function sgKey(c){const a=c.parentElement&&c.parentElement.closest('[id]'),l=a?[...a.querySelectorAll(SGS)]:[];return (a?a.id:'')+'|'+c.className.split(' ')[0]+'|'+l.indexOf(c)}
const sgOn=c=>c&&c.querySelector(':scope>.on,:scope>[aria-selected=true]');
document.addEventListener('pointerdown',ev=>{const b=ev.target.closest&&ev.target.closest('button');const c=b&&b.parentElement&&b.parentElement.matches(SGS)?b.parentElement:null;if(!c)return;
  const tab=c.matches('.tabs,.tabs2,.rvtab');if(!anOn(tab?'tab':'seg'))return;const o=sgOn(c);if(!o||o===b)return;
  const k=sgKey(c),r0=o.getBoundingClientRect();let n=0;const chk=()=>{const c2=[...document.querySelectorAll(SGS)].find(x=>sgKey(x)===k),o2=sgOn(c2);
    if(o2&&o2!==o&&o2.isConnected){sgRun(c2,o2,r0,tab)}else if(++n<45)requestAnimationFrame(chk)};requestAnimationFrame(chk)},true);
function sgRun(c,o,r0,tab){const cr=c.getBoundingClientRect(),r1=o.getBoundingClientRect(),cs=getComputedStyle(o),g=document.createElement('i');g.className='sgg';
  if(getComputedStyle(c).position==='static')c.style.position='relative';
  const bl=c.clientLeft,bt=c.clientTop,x0=r0.left-cr.left-bl+c.scrollLeft,x1=r1.left-cr.left-bl+c.scrollLeft,y=r1.top-cr.top-bt;   // Rahmen abziehen, sonst springt das Abbild am Ende um 1 px (Nachwackeln)
  Object.assign(g.style,{left:x0+'px',top:y+'px',width:r0.width+'px',height:r1.height+'px',background:cs.backgroundColor,boxShadow:cs.boxShadow,borderRadius:cs.borderRadius});
  const du=Math.round(Math.min(480,200+Math.abs(x1-x0)*1.1));   // weitere Wege dauern etwas länger (Manuel: Legende → Verlauf)
  c.prepend(g);o.classList.add('sgw');void g.offsetWidth;g.style.transition=`left ${du}ms cubic-bezier(.3,.7,.2,1),width ${du}ms cubic-bezier(.3,.7,.2,1)`;g.style.left=x1+'px';g.style.width=r1.width+'px';
  setTimeout(()=>{o.classList.remove('sgw');g.remove()},du+20)}
// B Höhe gleitet beim Inhaltswechsel (Blatt, Dock); C/D Elemente mit Schlüssel kommen (ploppen) und gehen (Abbild schrumpft weg); geänderte Werte leuchten
function anSwap(el,fn,o={}){if(!el||!el.isConnected||ANR()){fn();return}
  const h0=el.offsetHeight,K=new Map(),keyOf=o.keys;
  if(keyOf)el.querySelectorAll(keyOf).forEach(x=>{const k=x.dataset.p||x.dataset.k||x.getAttribute('aria-label');if(k)K.set(k,{r:x.getBoundingClientRect(),n:x.cloneNode(true),v:(x.querySelector('b')||x).textContent})});
  fn();
  if(keyOf){const seen=new Set();el.querySelectorAll(keyOf).forEach(x=>{const k=x.dataset.p||x.dataset.k||x.getAttribute('aria-label');if(!k)return;seen.add(k);const a=K.get(k);
      if(!a){if(o.enter&&anOn(o.enter(x)))x.classList.add('anin')}else if(o.flash&&anOn('val')&&x.matches(o.flash)&&a.v!==(x.querySelector('b')||x).textContent)x.classList.add('anfl')});
    K.forEach((a,k)=>{if(seen.has(k)||!o.enter||!anOn(o.enter(a.n))||a.r.width===0)return;const g=a.n;g.classList.remove('anin','anfl');g.classList.add('anout');Object.assign(g.style,{position:'fixed',left:a.r.left+'px',top:a.r.top+'px',width:a.r.width+'px',height:a.r.height+'px',margin:0,zIndex:5,pointerEvents:'none'});el.appendChild(g);setTimeout(()=>g.remove(),220)})}
  if(!anOn('bh'))return;const h1=el.offsetHeight;if(Math.abs(h1-h0)<3||!h0)return;
  clearTimeout(el._ht);el.style.transition='none';el.style.height=h0+'px';el.style.overflow='hidden';void el.offsetHeight;el.style.transition='height .26s cubic-bezier(.2,.8,.2,1)';el.style.height=h1+'px';
  if(o.fade){const f=el.querySelector(o.fade);if(f){f.classList.remove('anfd');void f.offsetWidth;f.classList.add('anfd')}}
  el._ht=setTimeout(()=>{el.style.height='';el.style.overflow='';el.style.transition=''},280)}
// C Zone schrumpft sichtbar: angezeigter Radius gleitet in 1,5 s zum neuen Wert; nur Kreis und Maske werden je Bild nachgezogen
const ZA={to:null,from:0,t0:0,ref:null,raf:0};
function zShow(r,run){if(!run||!anOn('zone')){ZA.to=r;ZA.t0=0;return r}if(ZA.to===null){ZA.to=r;return r}
  if(r!==ZA.to){ZA.from=zNow();ZA.to=r;ZA.t0=performance.now();ZA.hit=0}return zNow()}
function zNow(){if(!ZA.t0)return ZA.to;const q=Math.min(1,(performance.now()-ZA.t0)/1500),e=fxOn()?rwEase(q):q<.4?1.5625*q*q:.25+1.25*(q-.4);   /* anfahren, dann gleichmäßig bis an die gestrichelte (kein Kriechen am Ende) */if(q>=1)ZA.t0=0;return ZA.from+(ZA.to-ZA.from)*e}
const zMaskPts=(c0,r)=>{const pts=[],R_=r/111320,cl=Math.cos(c0[0]*Math.PI/180);for(let i=0;i<72;i++){const a=i/72*2*Math.PI;pts.push([c0[0]+R_*Math.sin(a),c0[1]+R_*Math.cos(a)/cl])}return pts};
function zAnTick(){ZA.raf=0;const f=ZA.ref;if(!f||!ZA.t0)return;const r=zNow();if(ZA.nrP!=null&&!ZA.hit){let mpp=1;try{mpp=40075016*Math.cos(f.c0[0]*Math.PI/180)/Math.pow(2,map.getZoom()+8)}catch(e){}if(r-ZA.nrP<=1.5*mpp){ZA.hit=1;ZA.nrP=ZA.nr0;try{if(f.d)f.d.setRadius(ZA.nr0)}catch(e){}}}   // nur die gestrichelte versetzen, kein Neuzeichnen (das ruckelte die rote)   // gestrichelte springt, sobald die rote sie berührt
  try{f.z.setRadius(r);if(f.m)f.m.setLatLngs([[[89,-179],[89,179],[-89,179],[-89,-179]],zMaskPts(f.c0,r)])}catch(e){}if(ZA.t0)ZA.raf=requestAnimationFrame(zAnTick)}
// D/E Marker: Ping-Ring und Aufgaben-Ploppen beim ersten Erscheinen eines Ortes (laufende Animation übersteht Neuzeichnen über negative Verzögerung)
const MKS={};let MKS0=0;
function mkAge(key,ll){const id=key+'@'+ll[0].toFixed(5)+','+ll[1].toFixed(5);if(!(id in MKS))MKS[id]=MKS0?performance.now():-1e9;return performance.now()-MKS[id]}
function mkAn(m,kind,key,ll){const ak=/^(ping|pingme|xping)$/.test(kind)?'ping':/^t-/.test(kind)?'task':'';if(!ak||!anOn(ak))return;
  const id=key+'@'+ll[0].toFixed(5)+','+ll[1].toFixed(5);if(!(id in MKS))MKS[id]=MKS0?performance.now():-1e9;const d=performance.now()-MKS[id];
  if(d<1400){const e=m.getElement();if(e){e.classList.add(ak==='ping'?'anrp':'anpop');e.style.setProperty('--ad',(-d)+'ms')}}}
// E Spielstart: das Start-Vollbild schrumpft in die Kopfleiste (Vorsprung-Kachel)
// Vollbild-Element e schrumpft per clip-path auf das Rechteck r (Viewport) und verschwindet; Ecken sind von Anfang an rund
function anRect(x,r,bg){const b=x.getBoundingClientRect(),W=innerWidth,H=innerHeight,l=Math.max(0,b.left),t=Math.max(0,b.top);return{l,t,w:Math.min(W,b.right)-l,h:Math.min(H,b.bottom)-t,r,bg}}
// Kasten gleitet von a nach b (Lage, Größe, Ecken, Farbe); Inhalte blenden darüber/darunter weich über (Manuel 20.12.: kein Ruckeln, Text nicht schlagartig weg)
function anMorph(a,b,z,ms,done,par){const m=document.createElement('div');m.className='anmo';const put=x=>Object.assign(m.style,{left:x.l+'px',top:x.t+'px',width:x.w+'px',height:x.h+'px',borderRadius:x.r+'px',backgroundColor:x.bg});
  put(a);m.style.zIndex=z;(par||document.body).prepend(m);void m.offsetWidth;const e=` ${ms}ms cubic-bezier(.6,0,.2,1)`;m.style.transition=['left','top','width','height','border-radius','background-color'].map(p=>p+e).join(',');put(b);
  setTimeout(()=>{done&&done(m)},ms);return m}
const anOutM=m=>{m.style.transition='opacity .22s ease';m.style.opacity='0';setTimeout(()=>m.remove(),240)};
const anRad=(x,d)=>parseFloat(getComputedStyle(x).borderTopLeftRadius)||d;
const anBg=x=>{const c=getComputedStyle(x).backgroundColor,m=c&&c.match(/rgba?\((\d+), (\d+), (\d+)(, ([\d.]+))?\)/);return m&&(m[5]==null||+m[5]>.3)?`rgb(${m[1]},${m[2]},${m[3]})`:'#1e2125'};   // deckend, sonst scheint die Karte durch (Aufblitzen)
const anTileEl=()=>document.querySelector('#top .bar');
// Ladebildschirm → Briefing-Karte (sonst gleich → Vorsprung-Kachel); Ecken von Anfang an rund
function anStartOut(e){const clr=()=>{e.className='';e.innerHTML='';e.style.cssText=''};if(!anOn('start')){clr();return}
  const bg=anBg(e),a={l:0,t:0,w:innerWidth,h:innerHeight,r:22,bg};e.classList.add('anst');e.style.zIndex='2450';
  const go=()=>{const bf=$('bfd'),card=bf&&bf.firstElementChild,tl=anTileEl();
    if(card){bf.classList.add('anwait','anno');   /* anno bleibt: sonst startete die Einblend-Animation beim Entfernen neu (Aufblitzen) */
      const m=anMorph(a,anRect(card,anRad(card,16),anBg(card)),2445,650,m=>{bf.classList.remove('anwait');bf.classList.add('anshow');m.remove();setTimeout(()=>bf.classList.remove('anshow'),400)});e.style.background='transparent'}
    else if(tl){document.body.classList.add('antl');anMorph(a,anRect(tl,anRad(tl,14),anBg(tl)),2445,650,m=>{document.body.classList.remove('antl');document.body.classList.add('antls');setTimeout(()=>document.body.classList.remove('antls'),300);anOutM(m)});e.style.background='transparent'}
    setTimeout(clr,260)};
  setTimeout(go,40)}
// F Ergebnis: Kennzahlen zählen hoch (nur beim ersten Erscheinen)
function anCount(root){if(!anOn('res'))return;root.querySelectorAll('.rhl b').forEach(b=>{const t=b.textContent,nums=t.match(/\d+/g);if(!nums||/:/.test(t))return;const t0=performance.now(),D=800;
  const st=()=>{const q=Math.min(1,(performance.now()-t0)/D),e=1-Math.pow(1-q,3);let i=0;b.textContent=t.replace(/\d+/,n=>String(Math.round(+n*e)));if(q<1)requestAnimationFrame(st)};st()})}
// Kopfleiste im Spiel Zelle für Zelle aktualisieren (statt neu zu bauen), damit Übergänge wie Vorsprung → Restzeit gleiten können
function barPatch(e,cls,cells){const b=e.firstElementChild,t=document.createElement('div');t.innerHTML=cells;const n=t.children;
  if(!b||!b.classList.contains('g')||b.children.length!==n.length){e.innerHTML=`<div class="${cls}">${cells}</div>`;return}
  if(b.className!==cls){if(/\bhs\b/.test(b.className)&&!/\bhs\b/.test(cls))b._tEnd=performance.now()+1250;b.className=cls}[...n].forEach((c,i)=>{const o=b.children[i];if(o.className!==c.className)o.className=c.className;if(o.dataset.k!==c.dataset.k){if(c.dataset.k)o.dataset.k=c.dataset.k;else delete o.dataset.k}if((o.getAttribute('style')||'')!==(c.getAttribute('style')||'')){if(c.getAttribute('style'))o.setAttribute('style',c.getAttribute('style'));else o.removeAttribute('style')}if(o.innerHTML!==c.innerHTML)o.innerHTML=c.innerHTML})}
// Startbildschirm: App-Download wieder als eigener Knopf in der Kartenleiste (Manuel 20.12.), Zustand aus #upb (§UPDATE)
function dlSync(){const ub=$('upb'),on=!G&&!RV&&!IN&&!!ub&&ub.dataset.on==='1';let b=$('dlb');if(!b){if(!on)return;b=document.createElement('button');b.id='dlb';b.onclick=()=>updGo();b.innerHTML=ic('dl')+'<i></i>';$('rail').appendChild(b)}
  b.style.display=on?'':'none';b.classList.toggle('new',on&&ub.classList.contains('new'));if(on)b.setAttribute('aria-label',ub.getAttribute('aria-label')||'App laden')}
function topSync(){const e=$('top');if(!e)return;let h='';
  if(IN)h='';else if(RV)h=topReplay();else if(!G)h=topStart();else if(G.status==='lobby')h=topLobby(G);else if(G.status==='running'&&TS.c){barPatch(e,'bar g'+(TS.hs?' hs':''),zx(TS.c));e._h='\u0001g';h='g'}
  if(h!=='g'&&e._h!==h){e._h=h;e.innerHTML=zx(h)}dlSync();document.body.classList.toggle('notop',!h);const b=h?e.offsetTop+e.offsetHeight:0;if(e._b!==b){e._b=b;document.documentElement.style.setProperty('--topb',b+'px')}}
// §BLATT Ein Fenstertyp für alles: schiebt sich von unten über die Karte. Griff, Titel, Inhalt (.bd), höchstens eine Hauptaktion unten (.ft).
// Wischen nach unten, Tippen daneben oder Escape schließt. Mehrere Blätter stapeln (Rückfrage über einem Blatt). shOpen ersetzt beim selben id nur den Inhalt.
// o: {id, t Titel (HTML), ic Symbol, h Inhalt, f Fuß, cls ('sm' klein, 'full' volle Höhe), close(v) beim Schließen, x: Kreuz oben rechts}
const SHL=[];
function shOpen(o){let e=o.el||$(o.id);const keep=!!o.el;
  if(!e||keep&&!SHL.includes(e)){const s=document.createElement('div');s.className='blatts';
    if(!keep){e=document.createElement('div');e.id=o.id;e.innerHTML='<div class=gr><i></i></div><div class=hd2></div><div class=bd></div><div class=ft></div>';document.body.append(s,e)}else{e.before(s);e._x=0}
    e.className='blatt';e.setAttribute('role','dialog');e.setAttribute('aria-modal','true');const z=2500+SHL.length*2;s.style.setProperty('--z',z);e.style.setProperty('--z',z+1);
    e._s=s;e._keep=keep;s.onclick=()=>shClose(e);if(!e._dr){e._dr=1;shDrag(e)}SHL.push(e);void e.offsetHeight;s.classList.add('on');e.classList.add('on')}
  e._o=o;if(keep)e.className='blatt on'+(o.cls?' '+o.cls:'');else shFill(e,o);return e}
function shFill(e,o){e.className='blatt on'+(o.cls?' '+o.cls:'');e.setAttribute('aria-label',String(o.t||'').replace(/<[^>]*>/g,''));
  const hd=`${o.hp||''}${o.ic?ic(o.ic):''}<h2>${o.t||''}</h2>${o.hx||''}${o.x?`<button class=x onclick="shClose('${o.id}')" aria-label="Schließen">✕</button>`:''}`;
  const set=(s,v)=>{const el=e.querySelector(s);if(el._v!==v){el._v=v;if(s==='.bd'){const sc=el.scrollTop;el.innerHTML=v;el.scrollTop=sc}else el.innerHTML=v}};
  const doit=()=>{set('.hd2',zx(hd));set('.bd',zx(o.h||''));set('.ft',zx(o.f||''))};
  if(e._filled&&e.classList.contains('on')&&!e.classList.contains('drag'))anSwap(e,doit,o.nf?{}:{fade:'.bd'});else doit();e._filled=1}
// schließt das Blatt (Element oder id); v geht an o.close. Das id wird sofort frei, das Element gleitet noch hinaus.
function shClose(e,v){if(typeof e==='string')e=$(e);if(!e||e._x)return;e._x=1;const i=SHL.indexOf(e);if(i>=0)SHL.splice(i,1);if(!e._keep)e.id='';e.classList.remove('on');e.style.removeProperty('--dy');const s=e._s;s.classList.remove('on');
  setTimeout(()=>{s.remove();if(!e._keep)e.remove()},300);const o=e._o;if(o&&o.close)o.close(v)}
const shTop=()=>SHL[SHL.length-1]||null;
function shDrag(e){let y0=null,dy=0,t0=0;
  const dn=ev=>{if(!ev.target.closest('.gr,.hd2')||ev.target.closest('button,input,a'))return;y0=ev.clientY;dy=0;t0=Date.now();e.classList.add('drag');e.setPointerCapture&&e.setPointerCapture(ev.pointerId)},
    mv=ev=>{if(y0===null)return;dy=Math.max(0,ev.clientY-y0);e.style.setProperty('--dy',dy+'px')},
    up=()=>{if(y0===null)return;y0=null;e.classList.remove('drag');const v=dy/Math.max(1,Date.now()-t0);if(dy>90||v>.6&&dy>24)shClose(e);else e.style.removeProperty('--dy')};
  e.addEventListener('pointerdown',dn);e.addEventListener('pointermove',mv);e.addEventListener('pointerup',up);e.addEventListener('pointercancel',up)}
addEventListener('keydown',e=>{if(e.key==='Escape'&&SHL.length){e.preventDefault();shClose(shTop())}});
// Replay am PC (Manuel 19.12.): Leertaste = Abspielen/Pause, Pfeil rechts/links = Tempo höher/niedriger (1·2·5·10)
addEventListener('keydown',e=>{if(!RV||e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target,tg=t&&t.tagName;if(tg==='INPUT'||tg==='TEXTAREA'||tg==='SELECT'||(t&&t.isContentEditable))return;
  if(e.key===' '||e.code==='Space'){e.preventDefault();if(tg==='BUTTON')t.blur();rvPlay()}
  else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const L=[1,2,5,10],i=Math.max(0,L.indexOf(RV.speed)),j=Math.min(L.length-1,Math.max(0,i+(e.key==='ArrowRight'?1:-1)));if(L[j]!==RV.speed)rvSpeed(L[j])}});
// Tastatur: das oberste Blatt mit Eingabefeld sitzt direkt darüber (visualViewport kennt die Tastatur auf dem iPhone; in der Android-WebView schrumpft das Fenster)
function shKb(){const e=shTop();if(!e)return;const a=document.activeElement,on=a&&a.tagName==='INPUT'&&e.contains(a),v=window.visualViewport;
  if(!on||!v){e.style.removeProperty('--kbb');e.style.removeProperty('--kbh');return}const kb=Math.max(0,innerHeight-v.height-v.offsetTop);
  e.style.setProperty('--kbb',kb+'px');e.style.setProperty('--kbh',Math.max(200,v.height-20)+'px')}
if(window.visualViewport)visualViewport.addEventListener('resize',shKb);addEventListener('focusin',()=>setTimeout(shKb,60));addEventListener('focusout',()=>setTimeout(shKb,160));
// Nur noch für die Spielerklärung (inToast, bis Etappe e): Art einer Meldung am Text erkennen: Fang rot, Sichtbarkeit orange, Boni blau, Aufgaben lila, Ping/Zone/Rest grau
const TCAT=[[/fäng|gefangen|Fang|festgesetzt|FESTGESETZT|infiziert/,'#e5484d','catch'],[/außerhalb|Strafzeit|sichtbar|verraten|kompromittiert|Knapp/,'#ff8a1f','knapp'],
  [/Extra-Ping|Live|Radar|Satellit|Immun|Schutz|Gegenüberwachung|Sperrgebiet|Bonus/,'#4fb3f0','extra'],[/Safehouse|Dead Drop|Meeting|Terminal|Evakuierung|Aufgabe|hackt|Dossier/,'#7c6cff','box'],
  [/Ping/,'#9ca1a8','ping'],[/Zone/,'#9ca1a8','bal']];
const tCat=m=>{for(const c of TCAT)if(c[0].test(m))return[c[1],c[2]];return['#9ca1a8','info']};

const SV={inf:'<circle cx="12" cy="8" r="3.5"/><path d="M5 21c0-4 3-7 7-7s7 3 7 7"/><path d="M6.5 6.5h11"/><path d="M8.5 6.5 9.5 2.5h5l1 4"/>',ear:'<path d="M7 9a5 5 0 0 1 10 0c0 3-3 4-3 7a3 3 0 0 1-6 0"/><path d="M10 9a2 2 0 0 1 4 0"/><path d="M3 7a9 9 0 0 1 2-3M21 7a9 9 0 0 0-2-3"/>',jam:'<path d="M12 13v8"/><circle cx="12" cy="10" r="2"/><path d="M7.5 5.5a6.5 6.5 0 0 0 0 9M16.5 5.5a6.5 6.5 0 0 1 0 9"/><path d="M3 3l18 18"/>',list:'<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',vs:'<path d="M3 4l7 7M21 4l-7 7"/><path d="M3 9V4h5M21 9V4h-5"/><circle cx="12" cy="17" r="3.5"/>',snatch:'<path d="M4 19c0-8 5-13 12-13"/><path d="M12.5 2.5L16 6l-3.5 3.5"/><circle cx="18" cy="17" r="3"/>',clock:'<circle cx="12" cy="13.5" r="7.5"/><path d="M12 10v3.5l2.5 2M9.5 2.5h5M12 2.5V6"/>',edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',catch:'<circle cx="6" cy="15" r="4.5"/><circle cx="18" cy="15" r="4.5"/><path d="M6 10.5V8h3.5M18 10.5V8h-3.5"/><circle cx="12" cy="8" r="1.6"/>',knapp:'<path d="M2 12h6M5 9l3 3-3 3M22 12h-6M19 9l-3 3 3 3"/><path d="M12 7v10" stroke-dasharray="2 2.5"/>',shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',sat:'<rect x="9.5" y="9.5" width="5" height="5" transform="rotate(45 12 12)"/><path d="M5 5l3.5 3.5M15.5 15.5L19 19M2.5 7.5l5-5M16.5 21.5l5-5"/>',gift:'<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13M12 8C10 4 6 4 6 6.5S12 8 12 8zm0 0c2-4 6-4 6-1.5S12 8 12 8z"/>',radar:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><path d="M12 12l6-6"/>',home:'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',exit:'<path d="M14 3h5v18h-5"/><path d="M3 12h11"/><path d="M10 8l4 4-4 4"/>',box:'<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>',meet:'<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M3 20c0-3 2.5-5 5-5s5 2 5 5M11 20c0-3 2.5-5 5-5s5 2 5 5"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',zone:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>',ping:'<path d="M5 14a7 7 0 0 1 14 0"/><path d="M8.5 14a3.5 3.5 0 0 1 7 0"/><circle cx="12" cy="14" r="1"/>',live:'<circle cx="12" cy="12" r="3"/><path d="M6 6a8.5 8.5 0 0 0 0 12M18 6a8.5 8.5 0 0 1 0 12"/>',extra:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4"/><circle cx="12" cy="12" r="3"/>',hunter:'<path d="M12 4l9 16H3z"/>',hider:'<circle cx="12" cy="12" r="8"/>',crown:'<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z"/>',check:'<path d="M5 12l5 5 9-10"/>',chat:'<path d="M4 5h16v11H9l-5 4z"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.5"/>',flag:'<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>',chev:'<path d="M9 6l6 6-6 6"/>',skull:'<path d="M12 3c-4.4 0-7.5 3-7.5 7 0 2.4 1.1 4.2 2.8 5.3V19a1 1 0 0 0 1 1h7.4a1 1 0 0 0 1-1v-3.7c1.7-1.1 2.8-2.9 2.8-5.3 0-4-3.1-7-7.5-7z"/><circle cx="9" cy="11" r="1.6"/><circle cx="15" cy="11" r="1.6"/><path d="M10.5 20v-2.5M13.5 20v-2.5"/>',users:'<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M16 5a3 3 0 0 1 0 6M18 14c2 .8 3 3 3 6"/>',bal:'<path d="M12 3v18M8 21h8M4 7h16M7 7l-3 7a3 3 0 0 0 6 0zM17 7l-3 7a3 3 0 0 0 6 0z"/>',play:'<path d="M8 5.5v13l10.5-6.5z"/>',hack:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4M7 9l3 2-3 2M12 13h4"/>',block:'<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',share:'<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',dos:'<path d="M4 6a1 1 0 0 1 1-1h5l2 2h7a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M8 12h8M8 15.5h5"/>',pn:'<path d="M9 3h6l-1 6 3 3H7l3-3z"/><path d="M12 12v9"/>',star:'<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-2.9-5.4 2.9 1.1-6-4.5-4.2 6.1-.8z"/>',sliders:'<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',pause:'<path d="M8 5v14M16 5v14"/>',dl:'<path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',out:'<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 17l-5-5 5-5M5 12h11"/>'};
const ic=(n,c='')=>`<svg class="ic ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SV[n]}</svg>`;
const PAL=['#1c5fd6','#e3cc1f','#00694a','#0fb5ae','#1f2937','#2fa83a','#4fb3f0','#8a5a2b','#8e2a3a','#e02fb5','#f28c00','#7b3fe4'],PALN=['Blau','Gelb','Dunkelgrün','Türkis','Schiefer','Grün','Himmelblau','Braun','Bordeaux','Magenta','Orange','Violett'],PALK=PAL.map(h=>{const v=[1,3,5].map(k=>{const c=parseInt(h.substr(k,2),16)/255;return c<=.03928?c/12.92:Math.pow((c+.055)/1.055,2.4)});return .2126*v[0]+.7152*v[1]+.0722*v[2]>.3?'#1a1a1a':'#fff'});
const hsh=u=>{let h=0;String(u).split('').forEach(c=>h=(h*31+c.charCodeAt(0))%997);return h%12};
// Farbe = col % 12 (ältere Lobbys nutzten Plätze 12–23); mehrere Spieler können dieselbe Farbe haben (Schichtregel in §FARBWAHL).
// Im Marker steht nur der Anfangsbuchstabe, auch bei gleicher Farbe und gleichem Anfang (Manuel 21.11.).
// Replay (auch direkt aus dem Endscreen, wenn G noch gesetzt ist): Spieler aus RV.pl, Teamfarbe steht dort schon in col
const rvP_=u=>RV&&RV.pl&&RV.pl[u],NCOL=24,colI=u=>{const r=rvP_(u),p=r||P()[u];if(!r&&p&&p.role==='hunter'&&p.tm&&G&&bty(G)){const c=tmCols(G)[p.tm];if(c!=null)return c}return p&&Number.isInteger(p.col)&&p.col>=0&&p.col<NCOL?p.col%12:hsh(u)},colOf=u=>PAL[colI(u)],inkOf=u=>PALK[colI(u)],
  nm0=u=>String((rvP_(u)||P()[u]||{}).name||'?').trim()||'?',
  letOf=u=>esc(nm0(u).charAt(0).toUpperCase());
// Verwandelte Zombies: kleiner grüner Punkt am Dreieck (Spiel: P()[pid].zt; Replay: RV.zt[pid] bis zur aktuellen Zeit)
const zBadge=pid=>RV&&RV.zt?!!(RV.zt[pid]&&RV.t>=RV.zt[pid]):!!(G&&P()[pid]&&P()[pid].zt);
function shape(k,pid,hid){const sv=b=>`<svg style="overflow:visible" viewBox="0 0 36 36" aria-hidden="true">${b}</svg>`,W='#fff',
  C=pid?colOf(pid):null,tx=(l,c,y,fs)=>l?`<text x="18" y="${y-(l.length>1?1:0)}" text-anchor="middle" font-family="Barlow Condensed,Barlow,sans-serif" font-weight="700" font-size="${l.length>2?Math.round(fs*.65):l.length>1?Math.round(fs*.8):fs}" fill="${c}">${l}</text>`:'',
  L_=pid?letOf(pid):'',I_=pid?inkOf(pid):'#fff';
  if(pid){switch(k){
    case'me':return sv(`<circle cx="18" cy="18" r="14" fill="none" stroke="#1e7cf0" stroke-width="2"/><circle cx="18" cy="18" r="10" fill="${C}" stroke="${W}" stroke-width="2.5"/>`+tx(L_,I_,22,12));
    case'hider':case'ping':case'pingS':case'pingme':case'live':case'out':return sv(`<circle cx="18" cy="18" r="${k==='pingme'?12:10}" fill="${C}" stroke="${W}" stroke-width="2.5"/>`+tx(L_,I_,k==='pingme'?23:22.5,k==='pingme'?15:13));
    case'hunter':case'mate':case'huab':return sv(`<polygon points="18,5 31,29 5,29" fill="${C}" stroke="${W}" stroke-width="2.5" stroke-linejoin="round"/>`+tx(L_,I_,25,13)+(zBadge(pid)?`<circle cx="29.5" cy="8.5" r="5.5" fill="${zCol(RV&&RV.f?RV.f.game:G)}" stroke="${W}" stroke-width="2"/>`:''));
    case'xping':return sv(`<circle cx="18" cy="18" r="15" fill="none" stroke="${C}" stroke-width="2"/><circle cx="18" cy="18" r="12" fill="none" stroke="${C}" stroke-width="2"/><circle cx="18" cy="18" r="8.5" fill="${C}" stroke="${W}" stroke-width="2"/>`+tx(L_,I_,22,11));
    case'stale':return sv(`<circle cx="18" cy="18" r="9" fill="#7a8696" fill-opacity=".65" stroke="#4f5967" stroke-width="2.5" stroke-dasharray="4 3"/>`+tx(L_,'#2c3744',22,12));
    case'arrow':return sv(`<polygon points="18,34 33,19 24,19 24,3 12,3 12,19 3,19" fill="${C}" stroke="${W}" stroke-width="2.5" stroke-linejoin="round"/>`+tx(L_,I_,16,12));
    case'zone':return sv(`<circle cx="18" cy="18" r="11" fill="${C}" stroke="${W}" stroke-width="2.5"/>`+tx(L_,I_,22.5,13));
    case'pin':return sv(`<path d="M18 34 C10 24 6 19 6 14 a12 12 0 1 1 24 0 c0 5 -4 10 -12 20z" fill="${C}" stroke="${W}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="18" cy="14" r="7" fill="#fff"/>`+tx(L_,C,18.5,12));
    case'excl':return sv(`<path d="M13 4H23a8 8 0 0 1 8 8V22a8 8 0 0 1-8 8H20.5L18 35L15.5 30H13a8 8 0 0 1-8-8V12a8 8 0 0 1 8-8Z" fill="${C}" stroke="${W}" stroke-width="2.5" stroke-linejoin="round"/><rect x="16" y="9.5" width="4" height="10" rx="2" fill="${I_}"/><circle cx="18" cy="24" r="2.2" fill="${I_}"/>`+(hid?`<circle cx="31" cy="6" r="8" fill="${colOf(hid)}" stroke="${W}" stroke-width="2"/><text x="31" y="10" text-anchor="middle" font-family="Barlow Condensed,Barlow,sans-serif" font-weight="700" font-size="11" fill="${inkOf(hid)}">${letOf(hid)}</text>`:''));
  }}
  return shape0(k)}
function shape0(k){const sv=b=>`<svg viewBox="0 0 36 36" aria-hidden="true">${b}</svg>`,W='#fff',
  circ=(c,r=9)=>`<circle cx="18" cy="18" r="${r}" fill="${c}" stroke="${W}" stroke-width="2.5"/>`,
  tri=c=>`<polygon points="18,6 30,28 6,28" fill="${c}" stroke="${W}" stroke-width="2.5" stroke-linejoin="round"/>`;
  switch(k){
    case'me':return sv(circ('#1e7cf0',8));
    case'hider':return sv(circ('#3fb56a'));
    case'hunter':return sv(tri('#e5484d'));
    case'mate':return sv(tri('#3fb56a'));
    case'out':return sv(circ('#ff5f1f'));
    case'ping':return sv(circ('#ff8a1f'));
    case'pingme':return sv(circ('#ff8a1f',12));
    case'xping':return sv(`<circle cx="18" cy="18" r="14.5" fill="none" stroke="#ffb03b" stroke-width="2"/><circle cx="18" cy="18" r="11.5" fill="none" stroke="#ffb03b" stroke-width="2"/>`+circ('#ffb03b',7.5));
    case'live':return sv(circ('#ff5f1f'));
    case'stale':return sv(`<circle cx="18" cy="18" r="9" fill="#7a8696" fill-opacity=".65" stroke="#4f5967" stroke-width="2.5" stroke-dasharray="4 3"/>`);
    case'next':return sv(`<circle cx="18" cy="18" r="12" fill="none" stroke="#7a8696" stroke-width="2.5" stroke-dasharray="4 4"/>`);
    case'inf':return sv(`<rect x="8" y="8" width="20" height="20" rx="3" transform="rotate(45 18 18)" fill="#1f2937" stroke="#fff" stroke-width="2"/><g transform="translate(12 12) scale(.5)" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${SV.inf}</g>`);   // Raute wie im Prototyp (Manuel 19.12.)
    case'catch':return sv(`<circle cx="18" cy="18" r="11" fill="#14181e" stroke="#e5484d" stroke-width="2.5"/><g transform="translate(10.5 10.5) scale(.625)" fill="none" stroke="#e5484d" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${SV.catch}</g>`);
  }
  const T={'t-sh':'home','t-ev':'exit','t-dd':'box','t-mt':'meet','t-hk':'hack',oz:'block','t-ddc':'box','t-mtc':'meet'};
  return T[k]?`<span class="tsq${k==='t-hk'?' hk':k==='oz'?' oz':/c$/.test(k)?' cmp':''}">${ic(T[k])}</span>`:''}
const TH=(i,t)=>`<div class=hd>${ic(i)}${t}</div>`;
async function lock(){try{wl=await navigator.wakeLock.request('screen');lg('wl','on');wl.addEventListener('release',()=>lg('wl','off'))}catch(e){lg('wl','fail:'+(e&&e.name||''))}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&G&&G.status==='running')lock()});

// ===== js/05-karte.js =====
// §KARTE Leaflet + MapLibre-Vektorkarte
// Feinschliff 16: Startkarte auf die letzte bekannte Position (sonst Graz), ohne Standortabfrage beim Öffnen
const LPOS=(()=>{try{const o=JSON.parse(LS.lpos||'null');return o&&isFinite(o.lat)&&isFinite(o.lng)?o:null}catch(e){return null}})();
const map=L.map('map',{zoomControl:false,maxZoom:20}).setView(LPOS?[LPOS.lat,LPOS.lng]:[47.0707,15.4395],LPOS?15:13);
let vt=null;
// §KARTENSTIL Standard = Variante 1 (Manuels Wahl 16.11.); Vorschau der Varianten über blowncover.app/?kartenstil=1…5.
// Manuels Wahl: Positron, Untergrund (alle Flächen außer Straßen/Wasser: Hintergrund, Wohngebiet, Parks, Wald, Anleger) um 14
// dunkler, Nebenstraßen und Wege weiß. Die fünf Varianten unterscheiden nur die Gebäudefarbe (sollen sich von den Wegen abheben,
// dabei clean und dezent bleiben).
const KST=(()=>{try{const v=+new URLSearchParams(location.search).get('kartenstil');return v>=1&&v<=5?v:0}catch(e){return 0}})();
const KSN=5,KSU=14,KSBG='rgb(228,229,226)';
const KSD={1:{n:'Gebäude hellgrau',b:'rgb(238,238,235)'},2:{n:'Gebäude dunkler als Untergrund',b:'rgb(214,215,211)'},
  3:{n:'Gebäude warmer Sandton',b:'rgb(237,232,222)'},4:{n:'Gebäude kühles Blaugrau',b:'rgb(221,226,233)'},5:{n:'Gebäude Greige, dunkler',b:'rgb(219,214,205)'}};
Object.values(KSD).forEach(T=>{T.bg=KSBG;T.d=KSU});
const KZ={c:'#e5484d',f:0,nz:'#7a8696',m:'#000',mo:.16};   // F8 (Manuel 19.12.): Zone innen klar, außen leicht abgedunkelt
const KSL=/^(background|park|landuse_residential|landcover_wood|road_area_pier|road_pier)$/;
function ksDk(c,d){const m=/^rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(String(c).trim());return m?`rgb(${m.slice(1,4).map(v=>Math.max(0,v-d)).join(',')})`:c}
function ksApply(st,T){(st.layers||[]).forEach(l=>{if(!KSL.test(l.id)||!l.paint)return;
    const k=l.type==='background'?'background-color':l.type==='line'?'line-color':'fill-color';
    if(typeof l.paint[k]==='string')l.paint[k]=ksDk(l.paint[k],T.d)});
  // Nebenstraßen (88 % Grau) und Wege (92 %) sind im Original dunkler als der Untergrund; im dunkleren Untergrund würden sie
  // verschwinden → weiß wie die Hauptstraßen
  (st.layers||[]).forEach(l=>{if(/^highway_(minor|path)$/.test(l.id)&&l.paint)l.paint['line-color']='#fff';
    if(l.id==='building'&&l.paint)l.paint['fill-color']=T.b});
  return st}
// Schild mit Stilname und Weiterschalten (nur in der Vorschau)
function ksBadge(){if(!KST)return;const d=document.createElement('div');d.id='ksb';
  const go=v=>{const u=new URL(location.href);u.searchParams.set('kartenstil',v);location.href=u.toString()};
  d.innerHTML=`<button aria-label="Vorheriger Stil">‹</button><span>${KST}/${KSN} · ${esc(KSD[KST].n)}</span><button aria-label="Nächster Stil">›</button>`;
  const b=d.querySelectorAll('button');b[0].onclick=()=>go(KST>1?KST-1:KSN);b[1].onclick=()=>go(KST<KSN?KST+1:1);document.body.appendChild(d)}
// Halbe Karte (22.11.): MapLibre übergeht den ersten Rückruf seines ResizeObservers. Ändert Leaflet die Größe im ersten Bild nach dem
// Anlegen (Fenster/WebView noch im Aufbau), bleibt der Canvas auf der alten Breite, der Rest der Karte bleibt leer. Darum nach jedem
// Größenwechsel des Containers und beim Laden des Stils die Canvas-Größe selbst nachziehen (resize() ist ohne Änderung ein No-op).
function vtFix(){try{const gl=vt&&vt.getMaplibreMap&&vt.getMaplibreMap(),c=gl&&gl.getContainer(),v=gl&&gl.getCanvas();
  if(c&&v&&(Math.abs(v.clientWidth-c.clientWidth)>1||Math.abs(v.clientHeight-c.clientHeight)>1)){lg('vt-fix',[v.clientWidth,c.clientWidth]);gl.resize()}}catch(e){}}
if(L.MaplibreGL){const P_=L.MaplibreGL.prototype,rc=P_._resizeContainer,ig=P_._initGL;P_._resizeContainer=function(){rc.call(this);if(this._glMap)vtFix()};
  P_._initGL=function(){ig.call(this);const gl=this._glMap;gl.once('load',vtFix);requestAnimationFrame(()=>requestAnimationFrame(vtFix))}}
map.on('resize moveend',()=>requestAnimationFrame(vtFix));
const vtOpt=st=>({fadeDuration:0,pixelRatio:Math.min(window.devicePixelRatio||1,2),maxTileCacheSize:48,style:st,attribution:'© OpenFreeMap, © OpenMapTiles, Daten von OpenStreetMap'});
if(L.maplibreGL&&!/[?&]karte=raster/.test(location.search)){const PZ='https://tiles.openfreemap.org/styles/positron';
  {const T=KSD[KST||1];map.getContainer().style.background=T.bg;fetch(PZ).then(r=>r.json()).then(st=>{if(entOn())(st.layers||[]).forEach(l=>{if(l.type==='symbol'&&/shield|label_city|airport/.test(l.id))l.layout=Object.assign({},l.layout,{visibility:'none'})});(vt=L.maplibreGL(vtOpt(ksApply(st,T)))).addTo(map)}).catch(()=>{(vt=L.maplibreGL(vtOpt(PZ))).addTo(map)})}}
if(!L.maplibreGL||/[?&]karte=raster/.test(location.search)){const E='https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/';
  L.tileLayer(E+'World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}',{maxNativeZoom:16,maxZoom:19,attribution:'Tiles © Esri'}).addTo(map);
  L.tileLayer(E+'World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}',{maxNativeZoom:16,maxZoom:19}).addTo(map)}
const lay=L.layerGroup().addTo(map);
map.on('click',e=>{if(blOpen){blClose();return}if(chOpen&&!$('chat').classList.contains('kb')){chToggle(false);return}if(blShowL){blClear();return}if(mkMode&&mkMode!=='excl-wait'&&mkMode!=='zone-size'&&mkMode!=='pin-wait'){mkTap(e.latlng);return}if(mkMode)return;
  if(TEST&&G){pos={lat:e.latlng.lat,lng:e.latlng.lng};lastFix=Date.now();write(1);draw();panel()}});
if(TEST){const d=document.createElement('div');d.id='tmb';d.textContent='Testmodus';d.title='Karte antippen = Standort setzen';document.body.appendChild(d)}   // Feinschliff 3: kleines Schild statt Balken über der Kopfleiste

// §KARTE-DREHEN
// Karte drehen (Lobby und Spiel): Zwei-Finger-Geste wie bei Google Maps. Die ganze Karte wird per CSS gedreht und dafür auf die Bildschirmdiagonale vergrößert;
// Marker, Popups und Beschriftungen bleiben aufrecht. Eingaben werden in ungedrehte Kartenkoordinaten zurückgerechnet.
let ROT=0,rotOn=false,rotSq=false;
const mapEl=$('map'),rp=(x,y,a)=>{const r=a*Math.PI/180,c=Math.cos(r),s=Math.sin(r);return L.point(x*c-y*s,x*s+y*c)};
function toCP(cx,cy){const sz=map.getSize(),v=rp(cx-innerWidth/2,cy-innerHeight/2,-ROT);return L.point(v.x+sz.x/2,v.y+sz.y/2)}
{const m2c=map.mouseEventToContainerPoint.bind(map);map.mouseEventToContainerPoint=e=>rotSq?toCP(e.clientX,e.clientY):m2c(e);
 const up=L.Draggable.prototype._updatePosition;L.Draggable.prototype._updatePosition=function(){if(rotSq&&this._newPos&&this._startPos){const d=this._newPos.subtract(this._startPos),k=this._parentScale||{x:1,y:1};this._newPos=this._startPos.add(rp(d.x*k.x,d.y*k.y,-ROT))}up.call(this)};
 const cr=el=>{if(el)el.style.transform+=' rotate(var(--cr,0deg))'};
 // Marker: Transform in einem Zug schreiben (vorher lesen + anhängen = pro Bild Stil neu parsen). Replay-Marker (Option rvz) behalten
 // einen festen z-index statt pos.y – sonst ändert sich bei jedem Bild die Stapelreihenfolge aller bewegten Marker.
 L.Marker.prototype._setPos=function(p){const i=this._icon;if(i){i._leaflet_pos=p;i.style.transform='translate3d('+p.x+'px,'+p.y+'px,0) rotate(var(--cr,0deg))'}
   if(this._shadow)L.DomUtil.setPosition(this._shadow,p);this._zIndex=(this.options.rvz?0:p.y)+this.options.zIndexOffset;this._resetZIndex()};
 const pu=L.Popup.prototype._updatePosition;L.Popup.prototype._updatePosition=function(){pu.call(this);const c=this._container;if(!c)return;const o=L.point(this.options.offset);c.style.transformOrigin=`calc(50% - ${o.x}px) calc(100% + ${20-o.y}px)`;cr(c)};
 const pa=L.Popup.prototype._animateZoom;L.Popup.prototype._animateZoom=function(e){pa.call(this,e);cr(this._container)};
 const ts=L.Tooltip.prototype._setPosition;L.Tooltip.prototype._setPosition=function(p){ts.call(this,p);cr(this._container)};
 const is=L.Icon.prototype._setIconStyles;L.Icon.prototype._setIconStyles=function(img,name){is.call(this,img,name);if(name!=='icon')return;const o=this.options,s=o.iconSize&&L.point(o.iconSize),a=o.iconAnchor?L.point(o.iconAnchor):s&&s.divideBy(2);if(a)img.style.transformOrigin=`${a.x}px ${a.y}px`}}
// Steuerelemente (Quellenangabe) bleiben am Bildschirmrand, auch wenn die Karte gedreht ist
{const u=document.createElement('div');u.className='leaflet-container leaflet-touch';u.style.cssText='position:fixed;inset:0;background:none;pointer-events:none;z-index:400';u.appendChild(map._controlContainer);document.body.appendChild(u)}
function rotSize(on){if(rotSq===on&&!on)return;rotSq=on;const s=mapEl.style;
  if(on){const D=Math.ceil(Math.hypot(innerWidth,innerHeight))+2;Object.assign(s,{inset:'auto',width:D+'px',height:D+'px',left:(innerWidth-D)/2+'px',top:(innerHeight-D)/2+'px'})}
  else{s.inset=s.width=s.height=s.left=s.top=''}
  map.invalidateSize({pan:true,animate:false})}
// Zone einpassen: bei gedrehter Karte nur in den sichtbaren Bildschirmausschnitt (nicht in das größere Quadrat)
function fitZ(b){if(fmOn())return;const tp=($('top')&&$('top').offsetHeight||0)+20,bt=pVis()+16;if(!rotSq)return map.fitBounds(b,{paddingTopLeft:[16,tp],paddingBottomRight:[16,bt]});const S=map.getSize(),px=Math.max(0,(S.x-innerWidth)/2)+16,py=Math.max(0,(S.y-innerHeight)/2);map.fitBounds(b,{paddingTopLeft:[px,py+tp],paddingBottomRight:[px,py+bt]})}
function rotSet(a){a=((a%360)+540)%360-180;if(Math.abs(a)<0.3)a=0;ROT=a;if(a&&!rotSq)rotSize(true);
  mapEl.style.transform=a?`rotate(${a}deg)`:'';mapEl.style.setProperty('--cr',(-a)+'deg');
  nbPaint();hdPaint()}

// §AUSRICHTUNG Kartenausrichtung FM/FA, Kompass-Knopf nb
// Kartenausrichtung: 0 = Norden oben (frei), 1 = Mitlaufen, 2 = Blickrichtung
// FM = gewählter Modus (bleibt als Symbol stehen), FA = Modus gerade aktiv. Verschieben/Drehen pausiert ihn nur.
let FM=0,FA=false,fmRaf=0,nbFM=-1,nbtT=0;const fmOn=()=>!!(FM&&FA);
const NBI=['<svg viewBox="0 0 26 26"><path d="M13 2L17.5 13H8.5Z" fill="#e5484d"/><path d="M13 24L8.5 13H17.5Z" fill="#e9eef3"/></svg>',
 '<svg class=l viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/></svg>',
 '<svg class=l viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5l6.5 16L12 15.8l-6.5 3.7z"/></svg>'];
function nbFit(){}   // Kompass sitzt in der Kartenleiste #rail, nichts verdeckt ihn mehr
function nbPaint(){const n=$('nb');n.style.display=rotOn?'grid':'none';nbFit();n.style.color='var(--fg)';
  if(nbFM!==FM){nbFM=FM;n.innerHTML=NBI[FM];n.setAttribute('aria-label',['Norden oben','Mitlaufen','Blickrichtung'][FM])}
  if(FM===0)n.firstChild.style.transform=`rotate(${ROT}deg)`}
function nbTip(t){const e=$('nbt');e.textContent=t;e.style.display='block';clearTimeout(nbtT);nbtT=setTimeout(()=>e.style.display='none',1600)}
function fmCenter(anim){if(!fmOn()||!pos)return;const c=map.getCenter();if(map.distance(c,[pos.lat,pos.lng])<1)return;map.setView([pos.lat,pos.lng],map.getZoom(),anim?{animate:true,duration:.4}:{animate:false})}
// Neu (Manuel 23.12.): langes Drücken auf den Kompass öffnet das Modus-Menü am Finger (Norden oben · Mitlaufen · Blickrichtung)
const NBL=['Norden oben','Mitlaufen','Blickrichtung'];
function nbMenu(){const b=$('nb').getBoundingClientRect();fgMenu(NBL.map((l,i)=>[NBI[i],l,()=>fmSet(i)]),b.left-6,b.top,FM,'side');vib(30)}   // Manuel: klein, seitlich nach unten (wie ein „г“)
lpOn($('nb'),()=>nbMenu(),430,()=>entOn()&&!RV);
function fmSet(m,quiet){if(m&&!pos){nbTip('Noch kein Standort');m=0}FM=m;FA=true;nbPaint();cancelAnimationFrame(fmRaf);fmRaf=0;
  if(m===0){if(!quiet){rotReset();nbTip('Norden oben')}return}
  if(m===1){rotReset();nbTip('Mitlaufen')}
  if(m===2){nbTip(hdOk()?'Blickrichtung':'Blickrichtung · wartet auf Kompass oder Gehrichtung');fmTurn()}
  fmCenter(true)}
// Nadel bei gedrehter Karte: erster Tipp nur nach Norden, erst der nächste wechselt den Modus
// Tipp: pausierten bzw. nicht mehr erfüllten Modus wiederherstellen; nur wenn er schon aktiv ist, zum nächsten wechseln
let nbN=0;function nbTap(){if(RV){rotReset();return}const t=performance.now();if(t<nbN)return;nbN=t+400;
  // Manuel 25.12.: wieder wie zu Anfang – erster Tipp stellt den Modus wieder her, ist er schon aktiv, wechselt der Tipp (langes Drücken: Menü bleibt)
  if(FM===0?Math.abs(ROT)>.5:!FA){fmSet(FM);return}fmSet((FM+1)%3)}
// Folgt der Blickrichtung weich; dreht erst ab 3° Abweichung los, damit die Karte nicht zittert
function fmTurn(){if(FM!==2||!FA||fmRaf||!hdOk())return;const t=-HD,d=((t-ROT)%360+540)%360-180;if(Math.abs(d)<3)return;
  const st=()=>{fmRaf=0;if(FM!==2||!FA||!hdOk())return;const d=((-HD-ROT)%360+540)%360-180;if(Math.abs(d)<.4)return;rotSet(ROT+d*.18);fmRaf=requestAnimationFrame(st)};fmRaf=requestAnimationFrame(st)}
const fmPause=()=>{if(!fmOn())return;FA=false;cancelAnimationFrame(fmRaf);fmRaf=0};
map.on('dragstart',fmPause);
map.on('zoomend',()=>{if(fmOn())fmCenter(false)});
function rotReset(){const a0=ROT,t0=performance.now();if(!a0)return;
  const st=t=>{const k=Math.min(1,(t-t0)/250);rotSet(a0*(1-k*(2-k)));if(k<1)requestAnimationFrame(st)};requestAnimationFrame(st)}
// In einer Runde bleibt die Karte dauerhaft im großen Quadrat: so muss beim Drehen/Norden nie neu gezeichnet werden (kein Flackern)
function rotMode(on){if(on===rotOn)return;rotOn=on;if(on){map.touchZoom.disable();if(vt)vt.options.padding=.05;rotSize(true);nbPaint()}else{gz=null;tps.clear();FM=0;FA=false;cancelAnimationFrame(fmRaf);fmRaf=0;rotSet(0);if(vt)vt.options.padding=.1;rotSize(false);map.touchZoom.enable()}}
addEventListener('resize',()=>{if(rotSq){rotSq=false;rotSize(true)}});
// §GESTEN Zwei-Finger-Geste
// Zwei-Finger-Geste: zoomen, verschieben und (ab 15° Drehung) drehen
const tps=new Map();let gz=null,gRaf=0;
const gPts=()=>{const v=[...tps.values()];return{a:Math.atan2(v[1][1]-v[0][1],v[1][0]-v[0][0])*180/Math.PI,d:Math.hypot(v[1][0]-v[0][0],v[1][1]-v[0][1])||1,c:[(v[0][0]+v[1][0])/2,(v[0][1]+v[1][1])/2]}};
function gStart(){const p=gPts();map._stop();if(map.dragging._draggable&&map.dragging._draggable._moving)map.dragging._draggable.finishDrag();
  gz={a0:p.a,d0:p.d,r0:ROT,z0:map.getZoom(),ll:fmOn()&&pos?L.latLng(pos.lat,pos.lng):map.containerPointToLatLng(toCP(p.c[0],p.c[1])),fix:!!(fmOn()&&pos),rot:false};map._moveStart(true,false)}
function gMove(){gRaf=0;if(!gz||tps.size<2)return;const p=gPts();let da=((p.a-gz.a0)%360+540)%360-180;
  if(!gz.rot&&Math.abs(da)>15){gz.rot=true;gz.a0=p.a;gz.r0=ROT;da=0;if(fmOn()){fmPause();gz.fix=false;gz.ll=map.containerPointToLatLng(toCP(p.c[0],p.c[1]))}}
  if(gz.rot)rotSet(gz.r0+da);
  const z=Math.max(map.getMinZoom(),Math.min(map.getMaxZoom(),gz.z0+Math.log2(p.d/gz.d0))),sz=map.getSize(),pc=gz.fix?sz.divideBy(2):toCP(p.c[0],p.c[1]);
  const c=map.unproject(map.project(gz.ll,z).subtract(pc.subtract(sz.divideBy(2))),z);map._move(c,z,{pinch:true,round:false})}
function gEnd(){if(!gz)return;gz=null;map._moveEnd(true)}
// Verlorene Finger aufräumen: iOS liefert nicht immer pointerup/pointercancel. Ein „Geisterfinger“ in tps machte aus jedem
// Ein-Finger-Wischen eine Zwei-Finger-Geste (Karte zoomt/dreht wild). Erster Finger einer neuen Berührung (isPrimary) = Neustart.
const gReset=()=>{tps.clear();gEnd()};
mapEl.addEventListener('pointerdown',e=>{if(!rotOn||e.pointerType!=='touch')return;if(e.isPrimary&&tps.size)gReset();tps.set(e.pointerId,[e.clientX,e.clientY]);if(tps.size===2)gStart()},true);
mapEl.addEventListener('pointermove',e=>{if(!tps.has(e.pointerId))return;tps.set(e.pointerId,[e.clientX,e.clientY]);if(gz&&!gRaf)gRaf=requestAnimationFrame(gMove)},true);
const gUp=e=>{if(!tps.delete(e.pointerId))return;if(tps.size<2)gEnd()};
addEventListener('pointerup',gUp,true);addEventListener('pointercancel',gUp,true);
// Abgleich mit den echten Berührungen: bleiben weniger Finger auf dem Glas, als tps kennt, werden die überzähligen verworfen
const gTouch=e=>{const n=e.touches.length;if(tps.size<=n)return;if(!n){gReset();return}
  const T=[...e.touches].map(x=>[x.clientX,x.clientY]),k=[...tps.entries()].map(([id,p])=>[id,Math.min(...T.map(q=>Math.hypot(q[0]-p[0],q[1]-p[1])))]).sort((a,b)=>a[1]-b[1]);
  k.slice(n).forEach(([id])=>tps.delete(id));if(tps.size<2)gEnd()};
addEventListener('touchend',gTouch,true);addEventListener('touchcancel',gTouch,true);addEventListener('visibilitychange',()=>{if(document.hidden)gReset()});

// §KOMPASS Blickrichtung (HD, hdSet, crs)
// Blickrichtung: Kompass des Handys, sonst Bewegungsrichtung aus GPS
let HD=null,hdT=0,hdSrc='',hdAbs=0,hdAsk=0,hdRaf=0,crP=null;
const scrA=()=>(screen.orientation&&screen.orientation.angle)||+window.orientation||0;
function hdSet(h,src,raw){if(!isFinite(h))return;h=(h%360+360)%360;if(HD==null||raw)HD=h;else{const d=((h-HD)%360+540)%360-180;HD=(HD+d*0.3+360)%360}
  hdT=Date.now();hdSrc=src;if(FM===2&&FA)fmTurn();if(!hdRaf)hdRaf=requestAnimationFrame(()=>{hdRaf=0;hdPaint()})}
function hdOk(){return HD!=null&&Date.now()-hdT<(hdSrc==='gps'?30000:4000)}
function hdPaint(){const e=document.getElementById('meh');if(!e)return;const ok=hdOk();e.style.display=ok?'':'none';if(ok)e.style.transform=`rotate(${HD+ROT}deg)`}
let imT=0;const imMe=()=>{const m=P()[uid];return!!m&&!RV&&(m.immUntil||0)>now()};
const meH=()=>`<div id=meh class=meh style="display:${hdOk()?'':'none'};transform:rotate(${(HD||0)+ROT}deg)"><svg viewBox="0 0 36 36"><path d="M26.74 6.81L18 -2.5L9.26 6.81A14.2 14.2 0 0 1 26.74 6.81Z" fill="${imMe()?'#f2b705':'#1e7cf0'}"/></svg></div>`;
addEventListener('deviceorientationabsolute',e=>{if(e.alpha==null)return;hdAbs=1;hdSet(360-e.alpha+scrA(),'kompass')},true);
addEventListener('deviceorientation',e=>{if(e.webkitCompassHeading!=null&&e.webkitCompassHeading>=0)hdSet(e.webkitCompassHeading+scrA(),'kompass');else if(e.absolute&&e.alpha!=null&&!hdAbs)hdSet(360-e.alpha+scrA(),'kompass')},true);
// iPhone: Zugriff auf den Kompass muss nach einem Tippen erfragt werden
document.addEventListener('click',()=>{if(hdAsk||!G)return;hdAsk=1;
  try{if(window.DeviceOrientationEvent&&DeviceOrientationEvent.requestPermission)DeviceOrientationEvent.requestPermission().then(r=>lg('kompass',r)).catch(e=>lg('kompass','fehler'))}catch(e){}},true);
function crs(){if(!pos)return;if(!crP){crP=pos;return}const d=map.distance([crP.lat,crP.lng],[pos.lat,pos.lng]);if(d<8)return;
  if(Date.now()-hdT>3000||hdSrc==='gps'){const y=Math.sin((pos.lng-crP.lng)*Math.PI/180)*Math.cos(pos.lat*Math.PI/180),x=Math.cos(crP.lat*Math.PI/180)*Math.sin(pos.lat*Math.PI/180)-Math.sin(crP.lat*Math.PI/180)*Math.cos(pos.lat*Math.PI/180)*Math.cos((pos.lng-crP.lng)*Math.PI/180);
    hdSet(Math.atan2(y,x)*180/Math.PI,'gps',1)}crP=pos}

// ===== js/06-replay.js =====
// §REPLAY-AUFNAHME rp* (RP.own, RP.seen, rpLog, rpBuild)
// ===== Replay: Aufzeichnung während der Runde (nur wenn der Host „Runde aufzeichnen“ einschaltet) =====
// Jedes Handy schreibt seinen eigenen GPS-Weg mit (auch ohne Netz), nebenbei die Positionen, die es von den anderen empfängt,
// und ein Protokoll der Spielzustände (Aufgaben, Boni, Immunität, Fänge) als [Zeit, Pfad, Wert].
// Bei Spielende lädt jedes Handy seinen eigenen Weg nach rp/<code>/<uid>; alle holen sich die Wege der anderen und bauen daraus dieselbe Datei.
// Gelöscht wird rp/<code> bei „Neue Runde“ bzw. „Auflösen“.
const rpOn=g=>!!(g&&g.s&&g.s.rp);
const RPP=/^(tasks|hb|live|xp|catches|fz|inf)(\/|$)|^players\/[^/]+\/(state|sT|immUntil|used|out|revealUntil|role|zt|zb|zd)(\/|$)/;
// Rolle im Replay zum Zeitpunkt t (Zombie: verwandelte Spieler sind bis zt Hider)
const rvRole=(p,t)=>p&&p.zt?(t>=p.zt?'hunter':'hider'):(p||{}).role;
const rpFlat=(o,pre,out)=>{if(o&&typeof o==='object'){for(const k in o)rpFlat(o[k],pre?pre+'/'+k:k,out)}else if(pre&&o!=null)out[pre]=o;return out};
let RP=null,rpRef=null,rpT=0;
function rpInit(){const k='rp_'+code+'_'+(G.rn||0);if(RP&&RP.k===k)return;
  let o=null;try{o=JSON.parse(LS[k]||'null')}catch(e){}
  if(rpRef){rpRef.off();rpRef=null}
  RP=o&&o.k===k?o:{k,own:[],seen:{},log:[],snap:null,got:{}};RP.got=RP.got||{};RP.log=RP.log||[];RP.mk=RP.mk||[];RP.gf=RP.gf||{};RP.cs=RP.cs||{};RP.fz=RP.fz||[];RP.prev=null;RP.up=0;
  try{for(let i=LS.length-1;i>=0;i--){const q=LS.key(i);if(q&&q.indexOf('rp_')===0&&q!==k)LS.removeItem(q)}}catch(e){}}
function rpKeep(){if(RP)try{LS[RP.k]=JSON.stringify({k:RP.k,own:RP.own,seen:RP.seen,log:RP.log,snap:RP.snap,got:RP.got,mk:RP.mk,gf:RP.gf,cs:RP.cs,fz:RP.fz||[],of:RP.of||null})}catch(e){}}
function rpOwn(){if(!G||G.status!=='running'||!rpOn(G)||!pos||((G.players||{})[uid]||{}).role==='spec')return;rpInit();const t=now(),o=RP.own,l=o[o.length-1];if(l&&t-l[0]<4000)return;
  o.push([t,+pos.lat.toFixed(5),+pos.lng.toFixed(5),typeof gAcc==='number'?Math.round(gAcc):null])}
// Spielzustand protokollieren: nur geänderte Werte der relevanten Pfade
function rpLog(g){const f={},all=rpFlat({tasks:g.tasks,hb:g.hb,live:g.live,xp:g.xp,catches:g.catches,fz:g.fz,players:g.players,inf:infCode===code?INF:null},'',{});
  for(const p in all)if(RPP.test(p))f[p]=all[p];
  const pv=RP.prev||{},t=now();for(const p in f)if(pv[p]!==f[p])RP.log.push([t,p,f[p]]);for(const p in pv)if(!(p in f))RP.log.push([t,p,null]);RP.prev=f}
function rpSnap(g){const pl={},tc=bty(g)?tmCols(g):null;Object.entries(g.players||{}).forEach(([k,p])=>{if(isPl(p))pl[k]={name:p.name,role:p.role,col:tc&&p.role==='hunter'&&p.tm&&tc[p.tm]!=null?tc[p.tm]:p.col,tm:tc&&p.role==='hunter'&&p.tm||null,tmn:tc&&p.role==='hunter'&&p.tm?tmName(g,p.tm):null,j:p.j||0,state:p.state,sT:p.sT||null,lf:!!p.lf,zt:p.zt||null,zb:p.zb||null}});
  return{code,rn:g.rn||0,s:g.s,c:g.c,teams:tc?Object.fromEntries(Array.from({length:tmN(g)},(_,i)=>[i+1,{name:tmName(g,i+1),col:tc[i+1]!=null?tc[i+1]:null}])):null,startAt:g.startAt,end:Math.min(now(),g.startAt+(g.s.head+g.s.dur)*6e4+5000),winner:g.winner||null,players:pl}}
function rpData(){const g=G;if(!g||!rpOn(g)){if(rpRef&&(!g||g.status!=='over')){rpRef.off();rpRef=null}return}
  if(g.status==='running'){rpInit();rpLog(g);
    Object.entries(g.players||{}).forEach(([k,p])=>{if(k===uid||p.lat==null||!p.ts)return;const a=RP.seen[k]||(RP.seen[k]=[]),l=a[a.length-1];if(!l||p.ts-l[0]>=3000)a.push([p.ts,+(+p.lat).toFixed(5),+(+p.lng).toFixed(5)])});
    const t=Date.now();if(t-rpT>15000){rpT=t;rpKeep()}}
  else if(g.status==='over'){rpInit();if(!RP.snap){rpLog(g);RP.snap=rpSnap(g);rpKeep()}rpUp();rpListen()}
  else if(rpRef){rpRef.off();rpRef=null}}
// Funk fürs Replay: eigener Teamkanal (Kopfgeld t<n>, sonst hunter/hider) und die Kartenmarker, die dieser Spieler gesehen hat.
// Wird mit dem eigenen Weg hochgeladen (rp/<code>/<uid>, nach Rundenende für alle Spieler lesbar); im Spiel bleibt beides geschützt.
function rpMk(v){if(!RP||!G||G.status!=='running'||!rpOn(G))return;const pv=RP.mkV||{},t=now();RP.mkV=v;
  Object.keys(v).forEach(id=>{const x=v[id];if(!pv[id]&&x&&Number.isFinite(x.lat))RP.mk.push([x.t||t,'+',id,x.k,+(+x.lat).toFixed(5),+(+x.lng).toFixed(5),x.r||null,x.x?String(x.x).slice(0,40):null,x.u||null,x.h||null])});
  Object.keys(pv).forEach(id=>{if(!v[id])RP.mk.push([t,'-',id])})}
// Gesehene Nachrichten mitschreiben (auch Kanäle, die man später nicht mehr lesen darf, z. B. Hider-Chat eines verwandelten Zombies)
// Privat: Schlüssel d:<Team bzw. Rolle>:<uidA_uidB> (beide Partner liefern denselben)
const rpDk=ch=>{const m=P()[uid]||{};return'd:'+(chTeam(m)||m.role)+':'+pairKey(ch.slice(3))};
function rpCh(ch,id,c){if(!RP||!G||G.status!=='running'||!rpOn(G)||ch==='all'||!c.t||!c.u)return;const k=isDm(ch)?rpDk(ch):ch,a=RP.cs||(RP.cs={});(a[k]=a[k]||{})[id]=[c.t,c.u,String(c.x).slice(0,200)]}
async function rpFunk(){const m=P()[uid]||{};if(!m.role||m.role==='spec')return null;const cn=chTeam(m)||m.role,cs={};
  Object.entries(RP.cs||{}).forEach(([ch,o])=>cs[ch]=Object.assign({},o));
  for(const ch of [cn].concat(mates().map(u=>'dm:'+u))){const k=isDm(ch)?rpDk(ch):ch;
    try{const sn=await db.ref(isDm(ch)?chPath(ch):'chats/'+code+'/'+ch).once('value');Object.entries(sn.val()||{}).forEach(([id,x])=>{if(x&&x.t&&x.u&&typeof x.x==='string')(cs[k]=cs[k]||{})[id]=[x.t,x.u,x.x.slice(0,200)]})}catch(e){}}
  const o={};Object.entries(cs).forEach(([ch,v])=>o[ch]=Object.values(v).sort((a,b)=>a[0]-b[0]));return{cs:o,mk:RP.mk||[]}}
async function rpUp(){if(!RP||RP.up||!code)return;RP.up=1;const o=RP.own,t0=o.length?o[0][0]:0;
  if(!RP.of)RP.of=await rpFunk();const F=RP.of;if(!RP)return;
  const s=JSON.stringify(Object.assign({v:1,t0,tr:o.map(x=>[Math.round((x[0]-t0)/1000),Math.round(x[1]*1e5),Math.round(x[2]*1e5),x[3]])},F?{cs:F.cs,mk:F.mk}:{},RP.fz&&RP.fz.length?{fz:RP.fz}:{}));
  db.ref('rp/'+code+'/'+uid).set(s).catch(()=>{RP.up=0;setTimeout(()=>{if(G&&G.status==='over')rpUp()},5000)})}
function rpListen(){if(rpRef)return;rpRef=db.ref('rp/'+code);
  rpRef.on('value',s=>{const v=s.val()||{};for(const k in v){try{const o=JSON.parse(v[k]);RP.got[k]=o.tr.map(x=>[o.t0+x[0]*1000,x[1]/1e5,x[2]/1e5,x[3]]);if(o.cs||o.mk||o.fz)RP.gf[k]={cs:o.cs||{},mk:o.mk||[],fz:o.fz||null}}catch(e){}}
    rpKeep();if(G&&G.status==='over')resSync(G)},()=>{})}
function rpNeed(){const S=RP.snap;return Object.keys(S.players).filter(k=>!S.players[k].lf)}
function rpBuild(){const S=RP.snap,ids=Object.keys(S.players).sort((a,b)=>(S.players[a].j||0)-(S.players[b].j||0)),id={};ids.forEach((k,i)=>id[k]='p'+(i+1));
  const mp=x=>typeof x==='string'&&id[x]?id[x]:x,mpP=p=>p.split('/').map(mp).join('/');
  const tracks={},players=[];
  ids.forEach(k=>{let tr=null;if(k===uid&&RP.own.length)tr=RP.own;else if(RP.got[k]&&RP.got[k].length)tr=RP.got[k];else tr=(RP.seen[k]||[]).map(x=>[x[0],x[1],x[2],null]);
    tracks[id[k]]=tr.map(x=>[x[0],+(+x[1]).toFixed(5),+(+x[2]).toFixed(5),x[3]==null?null:x[3]]);
    const p=S.players[k];players.push({id:id[k],name:p.name,role:p.role,col:p.col,tm:p.tm||null,tmn:p.tmn||null,state:p.state,sT:p.sT,lf:p.lf,zt:p.zt||null,zb:p.zb?mp(p.zb):null})});
  const log=RP.log.filter(e=>!/^players\//.test(e[1])||id[e[1].split('/')[1]]).map(e=>[e[0],mpP(e[1]),mp(e[2])]);
  // Funk zusammenführen: Nachrichten nach Kanal+Zeit+Absender+Text, Marker nach ID+Art des Ereignisses (jedes Teammitglied liefert dasselbe)
  const fs=Object.assign({},RP.gf);if(RP.of)fs[uid]=RP.of;const ch=[],sc=new Set();let mk=[];
  Object.values(fs).forEach(F=>{if(!F)return;Object.entries(F.cs||{}).forEach(([cn,a])=>{let cm=cn;if(cn.startsWith('d:')){const z=cn.split(':'),pr=(z[2]||'').split('_').map(x=>id[x]);if(pr.length!==2||!pr[0]||!pr[1])return;cm='d:'+z[1]+':'+pr.join('_')}
    (a||[]).forEach(x=>{const u=id[x[1]];if(!u)return;const q=cn+'|'+x[0]+'|'+x[1]+'|'+x[2];if(sc.has(q))return;sc.add(q);ch.push([x[0],u,cm,x[2]])})});
    (F.mk||[]).forEach(x=>{if(x[1]==='+'){if(!id[x[8]])return;mk.push(x.slice(0,8).concat([id[x[8]],x[9]?id[x[9]]||null:null]))}else mk.push(x.slice(0,3))})});
  ch.sort((a,b)=>a[0]-b[0]);mk=mkMerge(mk);
  const fzr={};Object.entries(RP.gf).forEach(([k,F])=>{if(F&&F.fz&&id[k])fzr[id[k]]=F.fz});if(RP.fz&&RP.fz.length&&id[uid])fzr[id[uid]]=RP.fz;   // [Zeit von fz/t, ok 1/0] je Hider
  return{format:'blown-cover-replay',v:2,code:S.code,round:S.rn,generated:new Date().toISOString(),
    game:{s:S.s,c:S.c,teams:S.teams||null,startAt:S.startAt,R0:S.startAt+S.s.head*6e4,end:S.end,winner:S.winner},players,tracks,log,funk:ch.length||mk.length?{ch,mk}:null,fzr:Object.keys(fzr).length?fzr:null}}
function rpDl(){if(!RP||!RP.snap)return;try{const f=rpBuild(),d=new Date((f.game&&f.game.startAt)||Date.now()),z=n=>String(n).padStart(2,'0'),a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(f)],{type:'application/json'}));a.download=`blowncover_replay_${d.getFullYear()}${z(d.getMonth()+1)}${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}_${f.code}_r${f.round}.json`;   // erst Datum (Rundenstart), dann Code
  document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000)}catch(e){msg('fehler','Fehler beim Erstellen','f')}}

// §REPLAY Abspielen rv* (rvConv, rvScan, rvStats, rvDraw, rvPanel)
// ===== Replay: Abspielen =====
function rvPick(){const i=document.createElement('input');i.type='file';i.accept='.json,application/json';
  i.onchange=()=>{const f=i.files&&i.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{let o;try{o=JSON.parse(r.result)}catch(e){return msg('fehler','Diese Datei ist kein Replay','f')}rvLoad(o);if(RV)rlIdbPut(o)};r.readAsText(f)};i.click()}
// §REPLAY-LISTE Liste der Replays. App (Bridge replays/readReplay ab v0.3.7): gespeicherte Dateien; Zusammenfassungen im localStorage
// (rlS, Schlüssel id|size|t), Dateien nur einmal und nacheinander gelesen. Browser ohne App: „Zuletzt abgespielt“ in IndexedDB
// (blowncover/meta+data, höchstens RLMAX, Schlüssel code_rN_startAt). In der App wird nichts in IndexedDB gelegt (sonst doppelt).
const RL={on:false,items:[],busy:false,src:''},RLMAX=30;
const rlCan=()=>{try{return !!NB&&typeof NB.replays==='function'&&typeof NB.readReplay==='function'}catch(e){return false}};
const rlIdbOk=()=>{try{return !NB&&!!window.indexedDB}catch(e){return false}};
const rlKey=f=>'2|'+f.id+'|'+f.size+'|'+f.t;   // 2 = Zusammenfassung mit geplanter Dauer p
const rlCache=()=>{try{const c=JSON.parse(LS.rlS||'{}')||{};Object.keys(c).forEach(k=>{if(c[k]&&!c[k].bad&&!c[k].mo)delete c[k]});return c}catch(e){return{}}};   // ältere Einträge ohne Modus neu lesen
// IndexedDB (nur Browser)
let rlDB=null;
const rlDb=()=>rlDB||(rlDB=new Promise((res,rej)=>{try{const r=indexedDB.open('blowncover',1);r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains('meta'))d.createObjectStore('meta',{keyPath:'k'});if(!d.objectStoreNames.contains('data'))d.createObjectStore('data',{keyPath:'k'})};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}catch(e){rej(e)}}));
const rlReq=(st,mode,fn)=>rlDb().then(d=>new Promise((res,rej)=>{const tx=d.transaction(st,mode);let q;tx.oncomplete=()=>res(q&&'result' in q?q.result:undefined);tx.onerror=tx.onabort=()=>rej(tx.error);q=fn(tx)}));
// Replay merken (Browser): gleiches Spiel überschreibt, ältere über RLMAX fliegen raus
async function rlIdbPut(o){if(!rlIdbOk()||!o)return;try{const txt=JSON.stringify(o),sum=rlSum(txt,{t:Date.now()}),k=(o.code||'X')+'_r'+(o.round||0)+'_'+(o.game&&o.game.startAt||0);
  await rlReq(['meta','data'],'readwrite',tx=>{tx.objectStore('meta').put({k,t:Date.now(),size:txt.length,sum});tx.objectStore('data').put({k,txt})});
  const all=(await rlReq('meta','readonly',tx=>tx.objectStore('meta').getAll()))||[];
  const old=all.sort((a,b)=>b.t-a.t).slice(RLMAX);if(old.length)await rlReq(['meta','data'],'readwrite',tx=>{old.forEach(m=>{tx.objectStore('meta').delete(m.k);tx.objectStore('data').delete(m.k)})})}catch(e){lg&&lg('rl','idb '+(e&&e.message||e))}}
async function rlOpen(){
  if(rlCan()){let a=[];try{a=JSON.parse(NB.replays()||'[]')}catch(e){a=[]}
    // neueste zuerst; je Spiel (Code + Runde im Dateinamen) nur die neueste Datei
    const seen={};RL.items=(Array.isArray(a)?a:[]).filter(f=>f&&f.id!=null&&!/blowncover_analyse_/i.test(f.name||'')).sort((x,y)=>(y.t||0)-(x.t||0))
      .filter(f=>{const m=(/blowncover_replay_\d{8}-\d{4}_([A-Z0-9]+_r\d+)/i.exec(f.name||'')||/blowncover_replay_([A-Z0-9]+_r\d+)_/i.exec(f.name||''));if(!m)return true;if(seen[m[1]])return false;return seen[m[1]]=true});
    const c=rlCache(),n={};RL.items.forEach(f=>{const k=rlKey(f);if(c[k])n[k]=c[k]});try{LS.rlS=JSON.stringify(n)}catch(e){}
    RL.src='app';RL.on=true;panel(1);rlFill();return}
  if(!rlIdbOk())return rvPick();
  let m=[];try{m=(await rlReq('meta','readonly',tx=>tx.objectStore('meta').getAll()))||[]}catch(e){return rvPick()}
  RL.items=m.sort((a,b)=>b.t-a.t).map(x=>({id:x.k,t:x.t,size:x.size,sum:x.sum}));RL.src='idb';RL.on=true;panel(1)}
function rlClose(){RL.on=false;panel(1)}
// App v0.3.8 meldet nach erteilter Ordnerfreigabe: Liste neu laden, falls offen
window.bcReplaysChanged=()=>{if(RL.on&&RL.src==='app'&&!RV)rlOpen()};
// Zusammenfassung aus der Datei (Format blown-cover-replay v2; ältere über rvConv)
function rlSum(txt,f){const o=rvConv(JSON.parse(txt)),g=o&&o.game;if(!g||!g.startAt||!o.players)throw 0;
  const s=g.s||{},R0=g.R0||(g.startAt+(s.head||0)*6e4),m=g.end&&g.end>R0?Math.round((g.end-R0)/6e4):(s.dur||null);
  return{d:g.startAt||f.t,op:o.code?bfName(o.code,o.round||0):'',m,p:s.dur||null,w:g.winner||'',z:zth(g)?1:0,mo:md(g)}}
function rlFill(){if(RL.busy||RL.src!=='app')return;const c=rlCache(),f=RL.items.find(x=>!c[rlKey(x)]);if(!f||!RL.on)return;RL.busy=true;
  setTimeout(()=>{let v;try{const t=NB.readReplay(f.id);if(!t)throw 0;v=rlSum(t,f)}catch(e){v={bad:1}}
    const c2=rlCache();c2[rlKey(f)]=v;try{LS.rlS=JSON.stringify(c2)}catch(e){}
    RL.busy=false;const r=document.querySelector(`.rlr[data-k="${CSS.escape(rlKey(f))}"]`);if(r)r.outerHTML=rlRow(f,v);rlFill()},30)}
const rlDate=t=>{const d=new Date(t),z=n=>String(n).padStart(2,'0'),wd=['So','Mo','Di','Mi','Do','Fr','Sa'][d.getDay()];
  return `${wd} ${d.getDate()}.${d.getMonth()+1}.${d.getFullYear()!==new Date().getFullYear()?d.getFullYear():''} · ${z(d.getHours())}:${z(d.getMinutes())}`};
function rlRow(f,v){const k=esc(rlKey(f)),i=RL.items.indexOf(f);
  if(!v)return`<button class="rlr ph" data-k="${k}" onclick="rlPlay(${i})"><span class=d>${rlDate(f.t)}</span><span class=o></span><span class=du></span><span class=w></span></button>`;
  if(v.bad)return`<button class="rlr bad" data-k="${k}" onclick="rlPlay(${i})"><span class=d>${rlDate(f.t)}</span><span class=o>Datei nicht lesbar</span><span class=du></span><span class=w></span></button>`;
  // Gewinner als gewohnte Form: Dreieck = Hunter/Zombies (Zombie grün), Kreis = Hider
  const w=v.w==='hunter'?SHP(1,v.z?'#58c322':'#9ca1a8','#e4e2dd'):v.w==='hider'?SHP(0,'#9ca1a8','#e4e2dd'):'';
  const wl=v.w==='hunter'?(v.z?'Zombies':'Hunter')+' gewinnen':v.w==='hider'?(v.z?'Überlebende':'Hider')+' gewinnen':'';
  // ohne Gewinner: Text statt Form (Host hat beendet = abgebrochen)
  const wt=w?'':`<span class=wt>${v.w==='host'?'Abgebrochen':'Beendet'}</span>`;
  // Dauer: gespielt / geplant, wenn kürzer gespielt wurde
  const du=v.m&&v.p&&v.m<v.p?`${v.m} / ${v.p} Min`:(v.m||v.p)?`${v.m||v.p} Min`:'';
  // Spalte rechts: Name des Modus (Manuel 21.11.), Ergebnis nur noch als Hinweis für Vorleser
  const mn=MDN[v.mo]||(v.z?'Zombie':'');
  return`<button class=rlr data-k="${k}" onclick="rlPlay(${i})"><span class=d>${rlDate(v.d)}</span><span class=o>${esc(v.op||'Replay')}</span><span class=du>${du}</span><span class=w title="${wl}" aria-label="${mn}${wl?', '+wl:''}"><span class=wt>${mn||(w?'':wt.replace(/<[^>]+>/g,''))}</span></span></button>`}
const MDN={survive:'Untertauchen',mission:'Mission',zombie:'Zombie',bounty:'Kopfgeld'};
async function rlPlay(i){const f=RL.items[i];if(!f)return;let t='';
  if(RL.src==='app'){try{t=NB.readReplay(f.id)}catch(e){}}
  else{try{const r=await rlReq('data','readonly',tx=>tx.objectStore('data').get(f.id));t=r&&r.txt||''}catch(e){}}
  if(!t)return msg('fehler','Datei nicht lesbar','f');let o;try{o=JSON.parse(t)}catch(e){return msg('fehler','Datei nicht lesbar','f')}
  rvLoad(o);if(RV&&RL.src==='idb'){rlIdbPut(o);f.t=Date.now();RL.items.splice(i,1);RL.items.unshift(f)}}
// Nach der Runde speichern (rpView und Knopf „Als Datei speichern“): Datei – App in Dokumente/Blown Cover/Replays, Browser in
// Downloads –, je Runde nur, wenn mehr Wege da sind als beim letzten Speichern (Merker LS rpS:<code>_<rn>); im Browser zusätzlich
// in „Zuletzt abgespielt“ (IndexedDB, nicht in der App). hand=1: Knopf, meldet „schon gespeichert“.
const rpN=f=>Object.values(f.tracks||{}).filter(t=>t&&t.length).length;
function rpSave(f,hand){if(!f)return;const k='rpS:'+f.code+'_'+f.round,n=rpN(f);
  if(!hand)rlIdbPut(f);
  let o=0;try{o=+LS[k]||0}catch(e){}if(o&&n<=o){if(hand)msg('info','Replay ist schon gespeichert','f');return}try{LS[k]=n}catch(e){}rpDl()}
// Einheitliche Form: game, players (id,name,role,col), tracks, log [[t,pfad,wert]]. Analyse-Dateien und ältere Replays werden umgewandelt.
function rvConv(o){
  if(o&&o.format==='blown-cover-replay'&&o.log)return o;
  if(o&&o.format==='blown-cover-replay'){const log=[];   // v1 ohne Protokoll
    (o.players||[]).forEach(p=>{if(p.state&&p.state!=='alive'&&p.sT){log.push([p.sT,'players/'+p.id+'/sT',p.sT]);log.push([p.sT,'players/'+p.id+'/state',p.state])}});
    (o.catches||[]).forEach(c=>{if(c.hunter)log.push([c.t,'catches/'+c.hider+'/hunter',c.hunter])});
    (o.tasks||[]).forEach(k=>{const p='tasks/'+k.id+'/',t0=k.t0||o.game.startAt;log.push([t0,p+'t0',k.t0]);if(k.loc)log.push([t0,p+'loc/lat',k.loc.lat],[t0,p+'loc/lng',k.loc.lng]);if(k.fin)log.push([k.fin,p+'fin',k.fin])});
    log.sort((a,b)=>a[0]-b[0]);return Object.assign({},o,{log})}
  if(!o||o.format!=='blown-cover-analyse')throw 0;
  const s=o.game.settings,tl=o.timeline||[];let startAt=o.game.startAt,end=null,win=o.game.winner;
  tl.forEach(x=>{if(x[3]==='g'&&x[4][0]==='startAt'&&x[4][2])startAt=x[4][2]});
  tl.forEach(x=>{if(x[3]!=='g'||x[0]<startAt)return;if(x[4][0]==='status'&&x[4][2]==='over'&&!end)end=x[0];if(x[4][0]==='winner'&&x[4][2]&&!win)win=x[4][2]});
  const R0=startAt+s.head*6e4;end=end||R0+s.dur*6e4;const log=[];
  tl.forEach(x=>{if(x[3]!=='g'||x[0]<startAt-5000||x[0]>end+5000)return;const[p,,v]=x[4];
    if(v&&typeof v==='object'){const f=rpFlat(v,p,{});for(const q in f)if(RPP.test(q))log.push([x[0],q,f[q]])}else if(RPP.test(p))log.push([x[0],p,v])});
  const TM={};(o.game.teams||[]).forEach(x=>TM[x.n]={name:x.name,col:Math.max(0,PALN.indexOf(x.color))});
  const players=o.players.map(p=>({id:p.id,name:p.name,role:p.role,col:p.team&&TM[p.team]?TM[p.team].col:Math.max(0,PALN.indexOf(p.color)),tm:p.team||null,tmn:p.teamName||null,lf:p.left,zt:p.zt||null,zb:p.zb||null}));
  const tracks={};Object.entries(o.tracks||{}).forEach(([k,a])=>tracks[k]=a.filter(x=>x[1]!=null).map(x=>[x[0],x[1],x[2],x[3]]));
  const fzr={};tl.forEach(x=>{if(x[3]==='fsh'&&x[4])(fzr[x[2]]=fzr[x[2]]||[]).push([x[0],x[4].ok?1:0])});
  return{format:'blown-cover-replay',v:2,code:o.code,round:o.round,game:{s,c:o.game.center,teams:o.game.teams?TM:null,startAt,R0,end,winner:win},players,tracks,log,funk:rvAnFunk(o,players,startAt,end),fzr:Object.keys(fzr).length?fzr:null}}
// Funk aus einer Analyse-Datei (chat = [kanal aus Sicht des Geräts, absender-name, rolle, text, t], von = Geräte, die es sahen; mk+/mk-):
// Privat „dm:X“ → Paar aus Absender, X und den sehenden Geräten; Kanal „all“ (Lobby) bleibt weg
function rvAnFunk(o,players,t0,t1){const byN={},side=p=>p.tm?'t'+p.tm:p.role,ch=[],mk=[];players.forEach(p=>{if(!byN[p.name])byN[p.name]=p});const ids=new Set(players.map(p=>p.id));
  (o.timeline||[]).forEach(x=>{const k=x[3],d=x[4];if(x[0]<t0-5000||x[0]>t1+5000)return;
    if(k==='chat'&&Array.isArray(d)){const u=byN[d[1]];if(!u||d[0]==='all'||typeof d[3]!=='string')return;const t=d[4]||x[0];let c=d[0];
      if(String(c).startsWith('dm:')){const pr=[...new Set([u.id,c.slice(3)].concat(String(x[2]).split(',')))].filter(q=>ids.has(q));const o2=pr.find(q=>q!==u.id);if(!o2)return;c='d:'+side(u)+':'+[u.id,o2].sort().join('_')}
      ch.push([t,u.id,c,d[3].slice(0,200)])}
    else if(k==='mk+'&&Array.isArray(d)&&ids.has(d[1])&&Number.isFinite(d[3]))mk.push([x[0],'+',d[0],d[2],+(+d[3]).toFixed(5),+(+d[4]).toFixed(5),d[5]||null,d[6]?String(d[6]).slice(0,40):null,d[1],null]);
    else if(k==='mk-'&&typeof d==='string')mk.push([x[0],'-',d])});
  ch.sort((a,b)=>a[0]-b[0]);const m=mkMerge(mk);return ch.length||m.length?{ch,mk:m}:null}
// Marker-Ereignisse mehrerer Geräte zusammenführen: dasselbe Ereignis (ID + Art, bei „+“ auch Ort) binnen 10 s nur einmal.
// Marker-IDs werden wiederverwendet (uid_0 …), darum nicht nur nach ID entdoppeln.
function mkMerge(a){const o=[],last={};a.slice().sort((p,q)=>p[0]-q[0]).forEach(x=>{const k=x[2]+x[1]+(x[1]==='+'?x[4]+','+x[5]:''),l=last[k];if(l!=null&&x[0]-l<10000)return;last[k]=x[0];o.push(x)});return o}
const rvD=(a,b)=>{const la=(a[0]+b[0])/2*Math.PI/180;return Math.hypot((b[0]-a[0])*111195,(b[1]-a[1])*111195*Math.cos(la))};
// Zustand zu einem Zeitpunkt (Protokoll bis t angewendet)
function rvSetP(o,p,v){const a=p.split('/');let c=o;for(let i=0;i<a.length-1;i++){if(c[a[i]]==null||typeof c[a[i]]!=='object'){if(v==null)return;c[a[i]]={}}c=c[a[i]]}if(v==null)delete c[a[a.length-1]];else c[a[a.length-1]]=v}
function rvState(t){if(RV._st&&RV._st.t<=t&&RV._st.i<RV.f.log.length&&RV.f.log[RV._st.i][0]>t){RV._st.t=t;return RV._st.o}
  let st=RV._st&&RV._st.t<=t?RV._st:{o:{players:{}},i:0};const L_=RV.f.log;while(st.i<L_.length&&L_[st.i][0]<=t){rvSetP(st.o,L_[st.i][1],L_[st.i][2]);st.i++}
  st.t=t;RV._st=st;return st.o}
// GPS-Weg glätten (nur Darstellung): Ausreißer weg, dann gewichteter Mittelwert über 5 Punkte
function rvSmooth(a){if(a.length<3)return a;const s=a.filter((x,i)=>{if(i===0||i===a.length-1)return true;const p=a[i-1],n=a[i+1],v1=rvD([p[1],p[2]],[x[1],x[2]])/Math.max(1,(x[0]-p[0])/1000),v2=rvD([x[1],x[2]],[n[1],n[2]])/Math.max(1,(n[0]-x[0])/1000);return!(v1>7&&v2>7)});
  return s.map((x,i)=>{let la=0,ln=0,w=0;for(let j=Math.max(0,i-2);j<=Math.min(s.length-1,i+2);j++){if(Math.abs(s[j][0]-x[0])>25000)continue;const q=s[j],ww=1/Math.pow(Math.max(5,q[3]||15),2)*(j===i?2:1);la+=q[1]*ww;ln+=q[2]*ww;w+=ww}return[x[0],la/w,ln/w,x[3]]})}
function rvAt(a,t,gap){if(!a||!a.length||t<a[0][0])return null;let lo=0,hi=a.length-1;if(t>=a[hi][0])return[a[hi][1],a[hi][2],t-a[hi][0]>(gap||60000)];
  while(hi-lo>1){const m=(lo+hi)>>1;if(a[m][0]<=t)lo=m;else hi=m}const p=a[lo],q=a[hi],dt=q[0]-p[0];
  if(dt>(gap||60000))return[p[1],p[2],true];const f=(t-p[0])/dt;return[p[1]+(q[1]-p[1])*f,p[2]+(q[2]-p[2])*f,false]}
const rvOut=(p,t)=>p.state&&p.state!=='alive'&&p.sT&&t>=p.sT;
const rvTm=(t,R0)=>{const s=Math.round((t-R0)/1000),a=Math.abs(s);return(s<0?'-':'')+Math.floor(a/60)+':'+String(a%60).padStart(2,'0')};
const rvDur=ms=>ms>=60000?Math.round(ms/60000)+' Min':Math.round(ms/1000)+' s';
const rvTN=id=>id==='hk'?'Terminal':id==='sh'?'Safehouse':id==='ev'?'Evakuierung':isDd(id)?'Dead Drop':isMt(id)?'Meeting':'Aufgabe';
// Ereignisse und Endzustand aus dem Protokoll: nur echte Wechsel zählen (Wiederholungen nach Neuladen werden ignoriert)
// Festsetzen durchgegangen? Ergebnis des Hiders (fzr, ±20 s um den Start), sonst nachgerechnet wie im Spiel: Abstand ≤ Radius (+10 m GPS-Spiel), Hider noch frei
function rvFsOk(f,x,h,t){const r=((f.fzr||{})[x]||[]).filter(e=>Math.abs(e[0]-t)<20000).sort((a,b)=>Math.abs(a[0]-t)-Math.abs(b[0]-t))[0];if(r)return!!r[1];
  const T=f.tracks||{},a=rvAt(T[x],t,30000),b=rvAt(T[h],t,30000);if(!a||!b||a[2]||b[2])return false;const p=(f.players||[]).find(q=>q.id===x)||{};
  if(p.sT&&p.state&&p.state!=='alive'&&p.sT<=t)return false;return rvD(a,b)<=((f.game.s||{}).fsR||40)+10}
function rvScan(f,P_){const cur={},ev=[],nm=k=>esc((P_[k]||{}).name||'?'),st={players:{}},g=f.game;
  f.log.forEach(([t,p,v])=>{if(cur[p]===v)return;const old=cur[p];cur[p]=v;rvSetP(st,p,v);let m;
    if((m=/^players\/([^/]+)\/state$/.exec(p))&&P_[m[1]]&&v&&v!=='alive'&&(old==null||old==='alive')){const q=P_[m[1]];if(!q.sT){q.state=v;q.sT=t}}
    else if((m=/^players\/([^/]+)\/sT$/.exec(p))&&P_[m[1]]&&v&&!P_[m[1]]._sT)P_[m[1]]._sT=v;
    else if((m=/^fz\/([^/]+)\/t$/.exec(p))&&v){const x=m[1],h=cur['fz/'+x+'/h'];if(rvFsOk(f,x,h,v))ev.push({t:v,k:'fs',hu:1,i:'block',hider:x,hunter:h,x:`${nm(h)} setzt ${nm(x)} fest`,ti:'Festgesetzt!'})}
    else if((m=/^tasks\/(\w+)\/t0$/.exec(p))&&v)ev.push({t:v,k:'task',id:m[1],i:rvTI(m[1]),x:`${rvTN(m[1])} erscheint`,ti:isMt(m[1])?'Meeting erscheint':rvTN(m[1]),nopos:isMt(m[1])?1:0,start:1});
    else if((m=/^tasks\/(\w+)\/in\/([^/]+)\/t$/.exec(p))&&v)ev.push({t:v,k:'task',id:m[1],who:m[2],i:rvTI(m[1]),x:`${nm(m[2])} erreicht ${m[1]==='sh'?'das Safehouse':'die '+rvTN(m[1])}`,ti:m[1]==='sh'?'Eingecheckt':'Evakuiert'});
    else if((m=/^tasks\/(\w+)\/fin$/.exec(p))&&v){const k=st.tasks[m[1]];ev.push({t:v,k:'task',i:rvTI(m[1]),x:isMt(m[1])&&k?`Meeting erfüllt: ${nm(k.a)} und ${nm(k.b)}`:`${rvTN(m[1])} erledigt`,ti:rvTN(m[1])+' erledigt',nopos:isMt(m[1])?1:0})}
    else if((m=/^tasks\/(\w+)\/ex$/.exec(p))&&v){const k=st.tasks[m[1]]||{};ev.push({t:Math.max(t,k.t0||0),k:'task',i:rvTI(m[1]),x:`${rvTN(m[1])} entfällt (kein Partner)`,ti:rvTN(m[1])+' verfallen',nopos:isMt(m[1])?1:0})}
    else if((m=/^players\/([^/]+)\/used\/([^/]+)$/.exec(p))&&v){const u=m[1],it=myItems({s:g.s,tasks:st.tasks||{},code:f.code,rn:f.round},u).find(i=>i.id===m[2]);ev.push({t,k:'bonus',by:u,sat:it&&it.type==='radar'?1:0,bm:it&&it.type==='bm'?u:null,i:it?{imm:'shield',radar:'sat',bm:'radar'}[it.type]:'shield',x:`${nm(u)} setzt ${it?ITN(it).replace(/ [0-9:]+$/,''):'Immunität'} ein`,ti:it?ITN(it).replace(/ [0-9:]+$/,''):'Immunität'})}});
  Object.entries(st.tasks||{}).forEach(([id,k])=>{if(k.dep&&k.dep.t)ev.push({t:k.dep.t,k:'task',i:'box',who:k.dep.u,x:`${nm(k.dep.u)} legt den Dead Drop ab`,ti:'Dead Drop abgelegt'});if(k.pick&&k.pick.t)ev.push({t:k.pick.t,k:'task',i:'box',who:k.pick.u,x:`${nm(k.pick.u)} holt den Dead Drop ab`,ti:'Dead Drop abgeholt'})});
  {const k=(st.tasks||{}).hk;if(k){const A=k.at||{};Object.keys(A).sort((a,b)=>a-b).forEach(n=>{const a=A[n];
      ev.push({t:a.s,k:'task',i:'hack',x:`${nm(a.u)} startet den Hack (Versuch ${n})`,ti:'Hack gestartet'});
      Object.entries(a.p||{}).forEach(([u,o])=>{if(u!==a.u&&o&&o.t)ev.push({t:o.t,k:'task',i:'hack',x:`${nm(u)} hilft beim Hack`,ti:'Hack-Beitritt'})});
      Object.entries(a.x||{}).forEach(([u,tt])=>ev.push({t:tt,k:'task',i:'hack',x:`${nm(u)} verlässt die Terminal-Zone und scheidet aus`,ti:'Hacker ausgeschieden'}));
      if(a.e)ev.push({t:a.e.t,k:'task',i:'hack',x:a.e.k==='ok'?'Terminal gehackt!':a.e.k==='df'?'Hack gestoppt: alle Hacker gefangen':`Hack abgebrochen (Versuch ${n})`,ti:a.e.k==='ok'?'Terminal gehackt!':a.e.k==='df'?'Hack gestoppt':'Hack abgebrochen'})});
    const r=k.res;if(r){let ex='';
      if(r.k==='d3')ev.push({t:r.t,k:'task',i:'hack',x:'Terminal gesichert',ti:'Terminal gesichert'});
      if(r.k!=='ok'&&r.h)ex=`${nm(r.h)} erhält das Sperrgebiet`;
      if(r.k==='ok'&&r.el){const f1=Object.entries(r.el).sort((a,b)=>a[1]-b[1])[0];if(f1)ex=`${nm(f1[0])} erhält die Gegenüberwachung`}
      if(ex){const l=ev.filter(e=>e.k==='task'&&e.t===r.t).pop();if(l)l.x+=' · '+ex;else ev.push({t:r.t,k:'task',i:'hack',x:ex,ti:'Terminal'})}}
    if(k.cm)ev.push({t:k.cm.t,k:'bonus',i:'sat',x:`${nm(k.cm.u)} setzt die Gegenüberwachung ein`,ti:'Gegenüberwachung'});
    if(k.oz){const ph=ozPhase(g.s,k.oz,k.oz.t);ev.push({t:k.oz.t,k:'bonus',i:'block',hu:1,x:`${nm(k.oz.u)} setzt das Sperrgebiet (Vorwarnung)`,ti:'Sperrgebiet'},{t:ph.w,k:'bonus',i:'block',hu:1,x:'Sperrgebiet aktiv',ti:'Sperrgebiet aktiv'},{t:ph.e,k:'bonus',i:'block',hu:1,x:'Sperrgebiet aufgehoben',ti:'Sperrgebiet beendet'})}}}
  Object.entries(st.hb||{}).forEach(([h,o])=>Object.values(o||{}).forEach(i=>{if(!i||!i.u)return;let tg='';
    if(i.k==='live'){const L_=st.live||{};for(const x in L_)if(L_[x]&&L_[x][h]&&Math.abs(L_[x][h]-(i.u+(g.s.hbL||60)*1000))<15000)tg=' auf '+nm(x)}
    ev.push({t:i.u,k:'bonus',hu:1,by:h,xp:i.k!=='live'&&i.k!=='bm'?1:0,bm:i.k==='bm'?h:null,i:{live:'live',bm:'radar'}[i.k]||'extra',x:`${nm(h)} setzt ${i.k==='live'?'Live-Standort'+tg:i.k==='bm'?'Hider-Radar':'Extra-Ping'} ein`,ti:i.k==='live'?'Live-Ortung':i.k==='bm'?'Hider-Radar':'Extra-Ping'})}));
  {const TS=Array.from({length:tmN(g)},(_,i)=>'t'+(i+1)),tn=n=>esc(tmName({teams:f.game.teams||{}},n));
    Object.entries(st.inf||{}).forEach(([n,x])=>{if(!x||x.lat==null)return;const at=f.log.find(l=>l[1]==='inf/'+n+'/lat');const t0=at?at[0]:x.t;
      ev.push({t:t0,k:'bonus',i:'inf',c:'#4fb3f0',sd:TS,inf:n,x:'Ein Informant taucht auf',ti:'Informant'});
      if(x.by&&x.at)ev.push({t:x.at,k:'bonus',i:'inf',c:'#4fb3f0',sd:TS,by:x.by,x:`${nm(x.by)} (${tn(x.tm)}) trifft den Informanten`,ti:'Informant getroffen'});
      if(x.u&&x.b==='ab')ev.push({t:x.u,k:'bonus',i:'ear',c:'#4fb3f0',sd:['t'+x.tm],by:x.by,x:`${nm(x.by)} startet Abhören`,ti:'Abhören'});
      if(x.u&&x.b==='st')ev.push({t:x.u,k:'bonus',i:'jam',c:'#4fb3f0',sd:['t'+x.tm,'t'+x.tg],by:x.by,x:`${nm(x.by)} stört den Funk von ${tn(x.tg)}`,ti:'Störsender'})})}
  Object.values(P_).forEach(p=>{if(p._sT&&p.state&&p.state!=='alive')p.sT=p._sT;delete p._sT});
  const ca=(st.catches)||{};Object.values(P_).forEach(p=>{if(p.state==='caught'&&p.sT){const h=(ca[p.id]||{}).hunter;ev.push({t:p.sT,k:'catch',hu:1,i:'catch',x:`${h&&P_[h]?nm(h):'Ein Hunter'} fängt ${nm(p.id)}`,ti:'Fang!',hider:p.id,hunter:h})}});
  Object.values(P_).forEach(p=>{if(!p.zt)return;const h=p.zb||((st.players||{})[p.id]||{}).zb;ev.push({t:p.zt,k:'catch',hu:1,i:'catch',x:zth(g)?`${h&&P_[h]?nm(h):'Ein Zombie'} infiziert ${nm(p.id)}`:`${h&&P_[h]?nm(h):'Ein Hunter'} dreht ${nm(p.id)} um`,ti:zth(g)?'Infiziert!':'Umgedreht!',hider:p.id,hunter:h,z:1})});
  const SX={safe:'ist in Sicherheit',quit:'hat aufgegeben',dq:'wurde disqualifiziert'};
  Object.values(P_).forEach(p=>{if(SX[p.state]&&p.sT)ev.push({t:p.sT,k:'out',x:`${nm(p.id)} ${SX[p.state]}`,ti:{safe:'In Sicherheit',quit:'Aufgegeben',dq:'Disqualifiziert'}[p.state]})});
  return{ev,final:st}}
// Statistik (Schwellen an Runde DZLMEM vom 30.10. abgestimmt: GPS-Zittern ~14 m)
function rvStats(f,P_,catches){const g=f.game,R0=g.R0,T1=g.end,ids=f.players.map(p=>p.id),tr=f.tracks,nm=k=>P_[k].name,endOf=k=>{const p=P_[k];return p.state&&p.state!=='alive'&&p.sT?Math.min(p.sT,T1):T1};
  const seg=k=>(tr[k]||[]).filter(x=>x[0]>=g.startAt&&x[0]<=endOf(k));
  const dist=ids.map(k=>{const v=seg(k);let anc=v[0],d=0;for(let i=1;i<v.length;i++){const s=rvD([anc[1],anc[2]],[v[i][1],v[i][2]]);if(s>Math.max(15,v[i][3]||15)){d+=s;anc=v[i]}}return[k,d]}).sort((a,b)=>b[1]-a[1]);
  const sprint=ids.map(k=>{const v=seg(k);let b=[k,0,null];for(let i=0;i+3<v.length;i++){const dt=(v[i+3][0]-v[i][0])/1000;if(dt<10||dt>25)continue;let ok=true;
      for(let j=i;j<i+3;j++){const s=rvD([v[j][1],v[j][2]],[v[j+1][1],v[j+1][2]])/Math.max(1,(v[j+1][0]-v[j][0])/1000)*3.6;if(s>30||(v[j][3]!=null&&v[j][3]>25))ok=false}
      if(!ok)continue;const sp=rvD([v[i][1],v[i][2]],[v[i+3][1],v[i+3][2]])/dt*3.6;if(sp>b[1])b=[k,sp,v[i][0]]}return b}).sort((a,b)=>b[1]-a[1]);
  const statue=ids.map(k=>{const v=seg(k).filter(x=>x[0]>=R0);let b=[k,0,null];for(let i=0;i<v.length;i++){let j=i;while(j+1<v.length&&rvD([v[i][1],v[i][2]],[v[j+1][1],v[j+1][2]])<=20&&v[j+1][0]-v[j][0]<=60000)j++;
      if(v[j][0]-v[i][0]>b[1])b=[k,v[j][0]-v[i][0],v[i][0]]}return b}).sort((a,b)=>b[1]-a[1]);
  const edge=ids.map(k=>{let b=[k,1e9,null];seg(k).forEach(x=>{if(x[0]<R0)return;const r=RadS(g.s,x[0]-R0),dc=rvD([g.c.lat,g.c.lng],[x[1],x[2]]);if(dc<=r&&r-dc<b[1])b=[k,r-dc,x[0]]});return b}).filter(x=>x[2]).sort((a,b)=>a[1]-b[1]);
  const H=ids.filter(k=>P_[k].role==='hunter'),X=ids.filter(k=>P_[k].role==='hider'||P_[k].zt),close=[],knapp=[];
  X.forEach(k=>{let b=[k,1e9,null,null];const run={};
    for(let t=R0;t<=Math.min(endOf(k),P_[k].zt||1e15);t+=5000){const a=rvAt(tr[k],t,30000);if(!a||a[2])continue;
      H.forEach(h=>{if(h===k||rvOut(P_[h],t)||rvRole(P_[h],t)!=='hunter')return;const c=rvAt(tr[h],t,30000);if(!c||c[2])return;const d=rvD(a,c);if(d<b[1])b=[k,d,t,h];
        const r=run[h];if(d<30){if(!r||d<r.d)run[h]={d,t,s:r?r.s:t}}else if(r){knapp.push({hider:k,hunter:h,d:r.d,t:r.t});run[h]=null}})}
    Object.entries(run).forEach(([h,r])=>{if(r)knapp.push({hider:k,hunter:h,d:r.d,t:r.t})});if(b[2])close.push(b)});
  close.sort((a,b)=>a[1]-b[1]);
  knapp.sort((a,b)=>a.t-b.t);const km_=[];knapp.forEach(e=>{const l=km_.find(x=>x.hider===e.hider&&x.hunter===e.hunter&&e.t-x.last<150000);if(l){l.last=e.t;if(e.d<l.d){l.d=e.d;l.t=e.t}}else km_.push(Object.assign({last:e.t},e))});
  const kn=km_.filter(e=>!catches.some(c=>c.hider===e.hider&&c.t>=e.t-5000&&c.t<=e.last+60000));
  const hunt=H.map(h=>[h,catches.filter(c=>c.hunter===h)]).sort((a,b)=>b[1].length-a[1].length);
  // Kopfgeld: Schnellste Agentur (erster Fang je Team), Vor der Nase weggeschnappt (Team A ≤ 30 m dran, Team B fängt binnen 3 Min),
  // Kopf-an-Kopf (Hunter zweier Teams gleichzeitig ≤ 100 m am selben freien Hider, mind. 15 s; gleiches Paar + Hider binnen 2 Min = ein Moment)
  let fast=null,snatch=null,h2h=null;
  if(bty(g)){const tm=k=>(P_[k]||{}).tm||0,first={};catches.forEach(c=>{const n=tm(c.hunter);if(n&&(!first[n]||c.t<first[n]))first[n]=c.t});
    fast=[...new Set(H.map(tm).filter(Boolean))].map(n=>[n,first[n]||null]).sort((a,b)=>(a[1]||1e15)-(b[1]||1e15)||a[0]-b[0]);
    snatch=[];km_.forEach(e=>{const a=tm(e.hunter),c=catches.find(c=>c.hider===e.hider&&c.t>=e.t&&c.t<=e.last+180000);if(a&&c&&tm(c.hunter)&&tm(c.hunter)!==a){const o=snatch.find(x=>x.hider===e.hider&&x.a===a&&x.b===tm(c.hunter));if(o){if(e.d<o.d){o.d=e.d;o.t=e.t}}else snatch.push({t:e.t,a,b:tm(c.hunter),hider:e.hider,d:e.d,ct:c.t})}});
    const raw=[];X.forEach(k=>{const run={},fin=r=>{if(r.t1-r.t0>=15000)raw.push(r)};
      for(let t=R0;t<=Math.min(endOf(k),T1);t+=5000){const a=rvAt(tr[k],t,30000),near={};
        if(a&&!a[2])H.forEach(h=>{const n=tm(h);if(!n||rvOut(P_[h],t))return;const c=rvAt(tr[h],t,30000);if(!c||c[2])return;const d=rvD(a,c);if(d<=100&&(near[n]==null||d<near[n]))near[n]=d});
        const ns=Object.keys(near).map(Number).sort((x,y)=>x-y),act={};
        for(let i=0;i<ns.length;i++)for(let j=i+1;j<ns.length;j++){const q=ns[i]+'-'+ns[j],md=Math.max(near[ns[i]],near[ns[j]]);act[q]=1;
          if(run[q]){run[q].t1=t;if(md<run[q].d)run[q].d=md}else run[q]={hider:k,a:ns[i],b:ns[j],t0:t,t1:t,d:md}}
        Object.keys(run).forEach(q=>{if(!act[q]){fin(run[q]);delete run[q]}})}
      Object.values(run).forEach(fin)});
    raw.sort((a,b)=>a.t0-b.t0);h2h=[];raw.forEach(e=>{const l=h2h.find(x=>x.hider===e.hider&&x.a===e.a&&x.b===e.b&&e.t0-x.t1<120000);if(l){l.t1=Math.max(l.t1,e.t1);l.d=Math.min(l.d,e.d)}else h2h.push(Object.assign({},e))});
    h2h.forEach(e=>{e.t=e.t0;const c=catches.find(c=>c.hider===e.hider&&c.t>=e.t0&&c.t<=e.t1+180000);e.by=c?tm(c.hunter):0})}
  return{dist,sprint,statue,edge,close,knapp:kn,hunt,nm,fast,snatch,h2h}}
// Blickwinkel, Teams und Funk im Replay (KONZEPT_Kopfgeld_Replay.md). Seite eines Spielers: Kopfgeld-Team 't<n>', sonst 'h' (Hunter) bzw. 'x' (Hider).
// RV.view: 'all' oder eine Seite; in der Teamsicht ist nur sichtbar, was diese Seite im Spiel gesehen hat (Rechnung wie draw() im Spiel).
const rvSide=p=>!p?'':p.role==='hunter'?(RV&&RV.bt&&p.tm?'t'+p.tm:'h'):'x';
const rvTN_=n=>((RV.teams||{})[n]||{}).name||'Agentur '+n;
// Dunkle Teamfarben (Schiefer, Dunkelgrün, Bordeaux) auf dunklem Panel aufhellen – nur für Zeitleiste/Texte, nicht für die Karte
const rvLite=c=>{const v=parseInt(c.slice(1),16),r=v>>16,g=v>>8&255,b=v&255,l=(.299*r+.587*g+.114*b)/255;if(l>=.38)return c;const k=(.38-l)/(1-l)+.12,m=x=>Math.round(x+(255-x)*k);return'#'+((1<<24)+(m(r)<<16)+(m(g)<<8)+m(b)).toString(16).slice(1)};
const rvTeamCol=n=>{const T=(RV.teams||{})[n];return PAL[T&&Number.isInteger(T.col)?T.col%12:0]};
const rvTrk=p=>RV.view==='all'||rvSide(p)===RV.view;
function rvTeams(f){const g=f.game;RV.bt=bty(g);RV.teams={};RV.view='all';
  if(RV.bt){const T=g.teams||{};f.players.forEach(p=>{if(p.role!=='hunter'||!p.tm)return;const n=p.tm;if(!RV.teams[n])RV.teams[n]={name:(T[n]&&T[n].name)||p.tmn||'Agentur '+n,col:T[n]&&Number.isInteger(T[n].col)?T[n].col:p.col}})}
  const tn=Object.keys(RV.teams).sort((a,b)=>a-b);
  RV.vw=RV.bt?['all'].concat(tn.map(n=>'t'+n),['x']):zmb(g)?[]:['all','h','x']}
function rvTcount(cs){RV.tc={};RV.tl={};if(!RV.bt)return;cs.forEach(c=>{const n=(RV.pl[c.hunter]||{}).tm;if(!n)return;RV.tc[n]=(RV.tc[n]||0)+1;RV.tl[n]=Math.max(RV.tl[n]||0,c.t)});
  const r=Object.keys(RV.tc).sort((a,b)=>RV.tc[b]-RV.tc[a]||RV.tl[a]-RV.tl[b]);RV.wt=r[0]||0}
function rvWinT(g){if(RV.bt&&mu(g)&&g.winner==='hider')return 'Hider gewinnen';if(RV.bt)return RV.wt?'Sieg: '+rvTN_(RV.wt):'Kein Team gewinnt';const z=zth(g);return g.winner==='hunter'?(z?'Zombies gewinnen':'Hunter gewinnen'):g.winner==='hider'?(z?'Überlebende gewinnen':'Hider gewinnen'):''}
function rvPrep(f,ev){const pl=RV.pl,PUB={catch:1,fs:1,ping:1,zone:1,end:1,out:1};
  ev.forEach(e=>{if(e.sd||PUB[e.k])return;if(e.k==='task')e.sd=e.i==='hack'?null:['x'];else if(e.k==='bonus')e.sd=e.by&&pl[e.by]?[rvSide(pl[e.by])]:null});
  if(RV.bt)ev.forEach(e=>{if(e.k==='catch'&&e.hunter&&pl[e.hunter]&&pl[e.hunter].tm)e.c=rvLite(rvTeamCol(pl[e.hunter].tm))});
  RV.pt=ev.filter(e=>e.k==='ping').map(e=>e.t).sort((a,b)=>a-b);
  RV.xp=ev.filter(e=>e.xp).map(e=>({t:e.t,sd:rvSide(pl[e.by])}));RV.sat=ev.filter(e=>e.sat).map(e=>e.t).sort((a,b)=>a-b);
  RV.imm={};f.log.forEach(([t,p,v])=>{const m=/^players\/([^/]+)\/immUntil$/.exec(p);if(m)(RV.imm[m[1]]=RV.imm[m[1]]||[]).push([t,v||0])});
  // Funk: Chat-Nachrichten mit Seite, Marker als Zeitabschnitte (Rufzeichen verschwinden beim nächsten Ping)
  const F=f.funk||{},cs=c=>/^t\d$/.test(c)?c:c==='hunter'?'h':c==='hider'?'x':'';
  RV.ch=(F.ch||[]).filter(x=>pl[x[1]]).map(x=>{const o={t:x[0],u:x[1],x:x[3]};if(String(x[2]).startsWith('d:')){const z=x[2].split(':'),pr=(z[2]||'').split('_');o.sd=cs(z[1]);o.to=pr[0]===x[1]?pr[1]:pr[0]}else o.sd=cs(x[2]);return o})
    .filter(x=>x.sd).sort((a,b)=>a.t-b.t);RV.ch.forEach((x,i)=>x.i=i);RV.chBy={};RV.ch.forEach(x=>(RV.chBy[x.u]=RV.chBy[x.u]||[]).push(x));
  // Marker-IDs werden wiederverwendet (uid_0 …): jedes „+“ beginnt einen eigenen Abschnitt, „−“ beendet den offenen
  const mk=[],op={};(F.mk||[]).slice().sort((p,q)=>p[0]-q[0]).forEach(x=>{const o=op[x[2]];if(o&&x[0]<o.t1)o.t1=x[0];op[x[2]]=null;
    if(x[1]==='+'&&pl[x[8]]){const n={id:x[2]+'#'+mk.length,t0:x[0],k:x[3],lat:x[4],lng:x[5],r:x[6],x:x[7],u:x[8],h:x[9],t1:f.game.end};mk.push(n);op[x[2]]=n}});
  try{RV.bub=LS.rvBub!=='0'}catch(e){RV.bub=true}
  try{RV.pg=LS.rvPg!=='0'}catch(e){RV.pg=true}
  RV.mki=Object.values(mk).filter(x=>['arrow','excl','zone','pin'].includes(x.k));RV.mki.forEach(x=>{if(x.k==='excl'){const n=RV.pt.find(p=>p>x.t0);if(n&&n<x.t1)x.t1=n}});RV.fm={}}
const rvImm=(id,t)=>{const a=RV.imm[id];let v=0;if(a)for(const x of a){if(x[0]>t)break;v=x[1]}return v};
function rvSeen(p,t,S,pos_){const V=RV.view;if(V==='all'||rvSide(p)===V)return 1;const g=RV.f.game;
  if(rvRole(p,t)==='hider'){if(V==='x')return 1;if(rvOut(RV.pl[p.id],t))return{k:'stale'};
    const q=S.players[p.id]||{},im=(q.immUntil||0)>t,okH=h=>rvSide(RV.pl[h])===V;
    if(Object.entries((S.live||{})[p.id]||{}).some(([h,u])=>u>t&&okH(h)))return{k:'live'};
    if(q.out===true||(q.revealUntil||0)>t)return{k:'out'};
    const hk=(S.tasks||{}).hk,oz=hk&&hk.oz,op=oz?ozPhase(g.s,oz,t):null;
    if(op&&op.p==='on'&&!im&&okH(oz.u)&&pos_&&!pos_[2]&&rvD(pos_,[oz.lat,oz.lng])<=(g.s.ozR||75))return{k:'live'};
    let ts=0,x=0;const pt=RV.pt;let lo=0,hi=pt.length;while(lo<hi){const m=(lo+hi)>>1;if(pt[m]<=t)lo=m+1;else hi=m}if(lo)ts=pt[lo-1];
    RV.xp.forEach(e=>{if(e.sd===V&&e.t<=t&&e.t>ts){ts=e.t;x=1}});
    if(!ts||rvImm(p.id,ts)>ts)return null;const a=rvAt(RV.sm[p.id]||[],ts,30000);return a&&!a[2]?{k:x?'xping':'ping',pos:a}:null}
  if(V!=='x'){const iv=(g.s.ping||60)*1000;return Object.values(S.inf||{}).some(x=>x&&x.b==='ab'&&x.u&&'t'+x.tm===V&&x.u<=t&&t<x.u+iv/2)?{k:'live'}:null}
  const hk=(S.tasks||{}).hk,cm=hk&&hk.cm;if(cm&&cm.t<=t&&t<cm.t+hkRv({s:g.s})*1000)return{k:'live'};
  let st=0;RV.sat.forEach(u=>{if(u<=t&&t<u+sbV(g.s)*1000)st=u});if(st){const a=rvAt(RV.sm[p.id]||[],st,30000);if(a&&!a[2])return{k:'sat',pos:a}}
  return null}
// Replay „Alle“: letzter Ping je Hider als blasser Punkt (Schalter „Pings“, RV.pg, gemerkt in LS.rvPg)
function rvPgS(p,t,rl,out){RV.pm=RV.pm||{};let m=RV.pm[p.id],pos=null,ts=0;
  if(RV.view==='all'&&RV.pg!==false&&rl==='hider'&&!out){const pt=RV.pt;let lo=0,hi=pt.length;while(lo<hi){const k=(lo+hi)>>1;if(pt[k]<=t)lo=k+1;else hi=k}if(lo)ts=pt[lo-1];
    if(ts&&!(rvImm(p.id,ts)>ts)){const a=rvAt(RV.sm[p.id]||[],ts,30000);if(a&&!a[2])pos=a}}
  if(!pos){if(m&&RV.L.hasLayer(m))RV.L.removeLayer(m);return}
  if(!m)m=RV.pm[p.id]=L.marker([pos[0],pos[1]],{icon:L.divIcon({className:'mkw pingS',html:shape('pingS',p.id),iconSize:[36,36],iconAnchor:[18,18]}),zIndexOffset:-300,keyboard:false,interactive:false});
  if(m._ts!==ts){m._ts=ts;m.setLatLng([pos[0],pos[1]])}if(!RV.L.hasLayer(m))m.addTo(RV.L)}
function rvPgT(){RV.pg=RV.pg===false;try{LS.rvPg=RV.pg?'1':'0'}catch(e){}panel(1);rvDraw()}
function rvBubT(){RV.bub=RV.bub===false;try{LS.rvBub=RV.bub?'1':'0'}catch(e){}panel(1);rvDraw()}
function rvView(v){if(!RV||RV.view===v)return;RV.view=v;
  Object.values(RV.ln).forEach(L_=>{(L_.c||[]).forEach(pl=>pl&&RV.L.removeLayer(pl));L_.c=[];L_.s=[];L_.k=-1;if(L_.sh){RV.L.removeLayer(L_.sh);L_.sh=null}});RV.lnI={};
  Object.keys(RV.m).forEach(k=>{if(RV.m[k]){RV.L.removeLayer(RV.m[k]);RV.m[k]=null}});
  Object.keys(RV.fm||{}).forEach(k=>{RV.L.removeLayer(RV.fm[k]);delete RV.fm[k]});
  Object.keys(RV.bmo||{}).forEach(i=>{if(RV.bmo[i]){RV.L.removeLayer(RV.bmo[i]);RV.bmo[i]=null}});panel(1)}
const MKN={arrow:'unterwegs',excl:'Hider gesichtet',zone:'übernimmt einen Bereich',pin:'Stecknadel'};
function rvMk(t){const V=RV.view,want={};RV.fm=RV.fm||{};
  (RV.mki||[]).forEach(x=>{if(x.t0<=t&&t<x.t1&&(V==='all'||rvSide(RV.pl[x.u])===V))want[x.id]=x});
  Object.keys(RV.fm).forEach(id=>{if(!want[id]){RV.L.removeLayer(RV.fm[id]);delete RV.fm[id]}});
  Object.values(want).forEach(x=>{if(RV.fm[x.id])return;const col=colOf(x.u),gr=L.layerGroup(),low=x.k!=='zone',who=esc((RV.pl[x.u]||{}).name||'?');
    if(x.k==='zone')L.circle([x.lat,x.lng],{radius:Math.max(20,Math.min(400,x.r||80)),color:col,weight:2.5,dashArray:'7 6',fillColor:col,fillOpacity:.12,interactive:false}).addTo(gr);
    L.marker([x.lat,x.lng],{icon:L.divIcon({className:'mkw rvfm '+x.k,html:shape(x.k,x.u,x.k==='excl'&&RV.pl[x.h]?x.h:null),iconSize:[36,36],iconAnchor:low?[18,34]:[18,18]}),keyboard:false,zIndexOffset:-500})
      .bindPopup(()=>`<b style="display:block">${who}</b><div class=mut style="font-size:12px">${x.k==='pin'&&x.x?esc(x.x):MKN[x.k]}${x.k==='excl'&&RV.pl[x.h]?' · '+esc(RV.pl[x.h].name):''} · ${rvTm(x.t0,RV.f.game.R0)}</div>`,{closeButton:false,className:'bcp',autoPan:false,offset:[0,low?-30:-14],maxWidth:240}).addTo(gr);
    RV.fm[x.id]=gr.addTo(RV.L)})}
// Meldungen im Replay, Konzept C (Manuel 21.11.): Ereignis mit Ort → kleines Etikett an der Stelle auf der Karte (ca. 3,5 s echte Zeit,
// höchstens 4); ohne Ort (Ping, Zone, Ende, Terminal …) → eine schmale Pille oben, die neueste ersetzt die vorige
function rvEvPos(e){const t=e.t,p=k=>{const a=k&&RV.sm[k]&&rvAt(RV.sm[k],t,60000);return a?[a[0],a[1]]:null};
  if(e.hider)return p(e.hider);if(e.who)return p(e.who);if(e.by)return p(e.by);
  if(e.inf){const x=(RV.fin.inf||{})[e.inf];if(x&&x.lat!=null)return[x.lat,x.lng]}
  const k=e.id&&(RV.fin.tasks||{})[e.id];return k&&k.loc&&k.loc.lat!=null?[k.loc.lat,k.loc.lng]:null}
function rvNote(e){const now_=performance.now(),c=e.c||RVC[e.k]||'#9ca1a8',i=e.i||RVI[e.k]||'info',pos=e.k==='ping'||e.k==='zone'||e.k==='end'||e.nopos?null:rvEvPos(e),
    tx=String(e.ti||e.x).replace(/<[^>]+>/g,'').replace(/&amp;/g,'&'),sh=tx.length>38?tx.slice(0,37)+'…':tx;
  RV.nt=RV.nt||[];
  if(pos){while(RV.nt.length>=4){RV.L.removeLayer(RV.nt[0].m);RV.nt.shift()}
    const m=L.marker(pos,{icon:L.divIcon({className:'',html:`<div class=rvn style="--c:${c}">${ic(i)}<span>${esc(sh)}</span></div>`,iconSize:[0,0]}),zIndexOffset:4000,interactive:false,keyboard:false}).addTo(RV.L);
    RV.nt.push({m,until:now_+3500})}
  else{let el=$('rvpill');if(!el){el=document.createElement('div');el.id='rvpill';document.body.appendChild(el)}
    if(RV.pu&&now_-RV.p0<400&&el.querySelector('span')){el.querySelector('span').textContent+=' · '+sh}else{el.style.setProperty('--c',c);el.innerHTML=ic(i)+'<span>'+esc(sh)+'</span>'}el.classList.add('on');RV.p0=now_;RV.pu=now_+3000}}
function rvNoteGc(){if(!RV)return;const n=performance.now();RV.nt=(RV.nt||[]).filter(x=>{if(x.until>n)return true;RV.L.removeLayer(x.m);return false});
  const el=$('rvpill');if(el&&RV.pu&&n>RV.pu){el.classList.remove('on');RV.pu=0}}
// Sprechblasen über dem Absender: letzte Nachricht, ca. 3 s echte Zeit (bei 5× also 15 s Spielzeit), nur wenn der Absender in dieser Sicht zu sehen ist
function rvBub(t){const V=RV.view,on=RV.bub!==false,w=3000*Math.max(1,RV.speed);
  Object.keys(RV.m).forEach(id=>{const m=RV.m[id];if(!m)return;let x=null;
    if(on){const a=RV.chBy[id]||[];for(let i=a.length-1;i>=0;i--){const y=a[i];if(y.t>t)continue;if(t-y.t>w)break;if(V==='all'||y.sd===V){x=y;break}}}
    if(!x){if(m._bub!=null){m.unbindTooltip();m._bub=null}return}if(m._bub===x.i)return;if(m._bub!=null)m.unbindTooltip();m._bub=x.i;
    const tx=x.x.length>40?x.x.slice(0,39)+'…':x.x;
    const bh=`${x.to?`<small>an ${esc((RV.pl[x.to]||{}).name||'?')}</small>`:''}${esc(tx)}`,bo=d=>({permanent:true,direction:d,offset:d==='top'?[0,-14]:[-14,0],className:'rvbub'+(x.to?' dm':''),interactive:false});
    m.bindTooltip(bh,bo('top')).openTooltip();
    // Feinschliff 1: Blase unter der Kartenleiste → nach links ausweichen (nur beim Erscheinen gemessen, nicht je Bild)
    const r=$('rail'),e=m.getTooltip()&&m.getTooltip().getElement();if(r&&e&&r.getClientRects().length){const a=r.getBoundingClientRect(),b=e.getBoundingClientRect();if(b.right>a.left-6&&b.left<a.right&&b.bottom>a.top&&b.top<a.bottom){m.unbindTooltip();m.bindTooltip(bh,bo('left')).openTooltip()}}})}
// Funk-Karte: die letzten drei Nachrichten bis zur aktuellen Zeit (Teamsicht: nur dieser Kanal)
function rvFunk(t){const el=$('rvK');if(!el||!RV.ch.length)return;const V=RV.view,g=RV.f.game,a=[];
  for(let i=RV.ch.length-1;i>=0&&a.length<300;i--){const x=RV.ch[i];if(x.t>t)continue;if(V==='all'||x.sd===V)a.unshift(x)}
  // Zeile: Zeit · Name (Spielerfarbe, auf dem dunklen Panel aufgehellt) · Form der Seite (▲ Hunter, ● Hider) · Teamname bzw. „an <Name>“ · Text
  const h=a.length?a.map(x=>{const p=RV.pl[x.u]||{},c=colOf(x.u),hu=rvRole(p,x.t)==='hunter',
        sy=`<svg class=fks viewBox="0 0 12 12" aria-label="${hu?HN(g):'Hider'}">${hu?`<path d="M6 1.3L11 10.4H1Z" fill="${c}" stroke="#fff" stroke-width=".9" stroke-linejoin=round />`:`<circle cx=6 cy=6 r=4.3 fill="${c}" stroke="#fff" stroke-width=".9"/>`}</svg>`,
        ex=x.to?'an '+((RV.pl[x.to]||{}).name||'?'):RV.bt&&x.sd[0]==='t'?rvTN_(x.sd.slice(1)):'';
      return`<button class=fkl onclick="rvJump(${x.t})"><span class=fkt>${rvTm(x.t,g.R0)}</span><span class=fkb><b style="color:${rvLite(c)}">${esc(p.name||'?')}</b>${sy}${ex?`<i>${esc(ex)}</i>`:''}<span>${esc(x.x)}</span></span></button>`}).join('')
    :`<small class=mut style="padding:4px 0">Noch keine Nachrichten</small>`;
  if(el._h!==h){el._h=h;el.querySelector('.fkm').innerHTML=h;const sc=el.closest('.bd,.rsb');if(sc)sc.scrollTop=sc.scrollHeight}}
function rvLoad(o){let f;try{f=rvConv(o)}catch(e){msg('fehler','Diese Datei ist kein Replay','f');return}
  if(!f.game||!f.game.startAt||!f.players||!f.tracks){msg('fehler','Replay unvollständig','f');return}
  if(RV)rvClose();if(G)lay.clearLayers();{const e=$('toast');if(e)e.innerHTML=''}
  f.log=(f.log||[]).slice().sort((a,b)=>a[0]-b[0]);
  f.log.forEach(([t,p,v])=>{const m=/^players\/([^/]+)\/(zt|zb)$/.exec(p);if(m&&v){const q=f.players.find(x=>x.id===m[1]);if(q&&!q[m[2]])q[m[2]]=v}});
  f.players.forEach(p=>{if(p.zt&&p.role==='hider')p.role='hunter'});
  const pl={};f.players.forEach(p=>{pl[p.id]=Object.assign({},p,{state:'alive',sT:null})});
  try{FM=0;FA=false;cancelAnimationFrame(fmRaf);fmRaf=0;if(ROT)rotSet(0);nbPaint()}catch(e){}   // Ausrichtung aus dem Spiel (gedreht, Mitlaufen) nicht ins Replay mitnehmen
  RV={f,pl,T0:f.game.startAt,T1:f.game.end,t:f.game.startAt,speed:5,play:false,tab:'map',tr:(()=>{try{return ['all','off'].includes(LS.rvTr)?LS.rvTr:'short'}catch(e){return'short'}})(),open:{},L:L.layerGroup().addTo(map),m:{},ln:{},tk:{},tkc:{},raf:0,last:0,zm:0,zt:{}};f.players.forEach(p=>{if(p.zt)RV.zt[p.id]=p.zt});
  rvTeams(f);const sc=rvScan(f,pl);RV.fin=sc.final;RV.bms=sc.ev.filter(e=>e.bm).map(e=>({p:e.bm,t0:e.t,t1:e.t+bmTv(f.game.s)*1000}));RV.bmo={};const catches=sc.ev.filter(e=>e.k==='catch').map(e=>({t:e.t,hider:e.hider,hunter:e.hunter}));
  RV.st=rvStats(f,pl,catches);rvTcount(catches);const nm=k=>esc((pl[k]||{}).name||'?');
  RV.st.knapp.forEach(e=>sc.ev.push({t:e.t,k:'knapp',hu:1,i:'knapp',hider:e.hider,sd:[rvSide(pl[e.hunter]),'x'],ti:'Knapp!',x:`Knapp! ${nm(e.hunter)} war ${Math.round(e.d)} m an ${nm(e.hider)} dran`}));
  if(RV.bt){const tn=n=>esc(rvTN_(n));
    (RV.st.h2h||[]).forEach(e=>sc.ev.push({t:e.t,k:'duel',i:'vs',hider:e.hider,sd:['t'+e.a,'t'+e.b,'x'],ti:'Kopf an Kopf!',x:`Kopf-an-Kopf: ${tn(e.a)} und ${tn(e.b)} jagen ${nm(e.hider)}`}));
    (RV.st.snatch||[]).forEach(e=>sc.ev.push({t:e.t,k:'duel',i:'snatch',hider:e.hider,sd:['t'+e.a,'t'+e.b,'x'],ti:'Weggeschnappt!',x:`Weggeschnappt: ${tn(e.b)} vor ${tn(e.a)} bei ${nm(e.hider)}`}))}
  const g=f.game,zb_=zmb(g);sc.ev.push({t:g.end,k:'end',x:rvWinT(g)||'Spielende',ti:RV.bt?(RV.wt?rvTN_(RV.wt)+' gewinnt':'Spielende'):(rvWinT(g)||'Spielende')});
  if(zb_){const zp={};Object.values(pl).forEach(p=>zp[p.id]=p);let T=g.R0,iv=zIv(g,zp,T);for(let i=0;i<2000&&T+iv<g.end;i++){T+=iv;sc.ev.push({t:T,k:'ping',x:'📡 Ping!'});iv=zIv(g,zp,T)}}
  else for(let t=g.R0+g.s.ping*1000;t<g.end;t+=g.s.ping*1000)sc.ev.push({t,k:'ping',x:'📡 Ping!'});
  zsTimes(g.s,g.R0,g.end).forEach(([t,r])=>sc.ev.push({t,k:'zone',x:'Zone schrumpft auf '+r+' m'+(r<=g.s.rMin?' (Endgröße)':''),ti:'Zone schrumpft auf '+r+' m'+(r<=g.s.rMin?' (Endgröße)':'')}));
  RV.ev=sc.ev.filter(e=>e.t>=g.startAt&&e.t<=g.end).sort((a,b)=>a.t-b.t);RV.aT=null;rvPrep(f,sc.ev);
  RV.sm={};f.players.forEach(p=>RV.sm[p.id]=rvSmooth(f.tracks[p.id]||[]));
  RV.zone=L.circle([g.c.lat,g.c.lng],{radius:g.s.r0,color:KZ.c,weight:2,fillOpacity:KZ.f,interactive:false}).addTo(RV.L);RV.zr=g.s.r0;
  f.players.forEach(p=>{const a=RV.sm[p.id],c=PAL[Number.isInteger(p.col)?p.col%12:0];
    RV.ln[p.id]={c:[],s:[],k:-1,o:{color:c,weight:3,opacity:.85,interactive:false}}});
  map.on('zoomstart',rvZs);map.on('zoomend',rvZe);
  $('res').style.display='none';document.body.classList.add('rv');RV.sh=null;RV.sd='aw';{const b=$('rvbF');if(b)b.classList.toggle('no',!RV.ch.length)}if($('rl')){$('rl')._q=1;shClose('rl')}
  rotMode(true);panel(1);setTimeout(()=>{if(RV)rvFit(1)},260);rvDraw()}
// Während eines Zooms keine Linien/Kreise neu berechnen, sonst passen sie nicht zur gerade skalierten Ebene
function rvZs(){if(RV)RV.zm=1}
function rvZe(){if(RV){RV.zm=0;RV.zr=-1;RV.lnI={};rvDraw()}}
function rvFocus(lat,lng,z,anim){const ph=Math.min(pVis(),innerHeight*.6);
  // anim: weich vom aktuellen Ausschnitt zur Zone gleiten (beim Öffnen eines Replays)
  if(anim&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const zz=z!=null?z:map.getZoom(),d=rp(0,ph/2,-ROT),c=map.unproject(map.project([lat,lng],zz).add(L.point(d.x,d.y)),zz);
    rvPre(c,zz);const M=map.getContainer();M.classList.add('fly');
    map.once('moveend',()=>setTimeout(()=>M.classList.remove('fly'),120));map.flyTo(c,zz,{duration:1.6,easeLinearity:.15});return}
  map.setView([lat,lng],z!=null?z:map.getZoom(),{animate:false});
  const d=rp(0,ph/2,-ROT);map.panBy([d.x,d.y],{animate:false})}
// Kacheln am Ziel vorab laden (Vektorkacheln von OpenFreeMap in den Browser-Cache), damit die Karte nach dem Flug sofort steht
function rvPre(c,z){try{const gl=vt&&vt.getMaplibreMap&&vt.getMaplibreMap(),st=gl&&gl.getStyle();if(!st)return;
  Object.keys(st.sources).forEach(k=>{const so=gl.getSource(k);if(!so||so.type!=='vector'||!so.tiles)return;const mx=so.maxzoom||14,sz=map.getSize();
    [0,1,2].forEach(dz=>{const tz=Math.max(0,Math.min(mx,Math.floor(z-1)-dz)),n=Math.pow(2,tz),sc=Math.pow(2,z-1-tz)*512,
      x0=(c.lng+180)/360*n,y0=(1-Math.log(Math.tan(c.lat*Math.PI/180)+1/Math.cos(c.lat*Math.PI/180))/Math.PI)/2*n,
      rx=Math.ceil(sz.x/sc/2)+1,ry=Math.ceil(sz.y/sc/2)+1;
      for(let x=Math.floor(x0)-rx;x<=Math.floor(x0)+rx;x++)for(let y=Math.floor(y0)-ry;y<=Math.floor(y0)+ry;y++){if(y<0||y>=n)continue;
        fetch(so.tiles[0].replace('{z}',tz).replace('{x}',((x%n)+n)%n).replace('{y}',y),{mode:'cors',credentials:'omit'}).catch(()=>{})}})})}catch(e){}}
function rvFit(anim){const g=RV.f.game,ph=Math.min(pVis(),innerHeight*.6),av=Math.max(160,Math.min(innerWidth,innerHeight-ph)-40);
  const z=Math.log2(156543.03*Math.cos(g.c.lat*Math.PI/180)*av/(2*g.s.r0));rvFocus(g.c.lat,g.c.lng,Math.min(18,Math.max(12,z)),anim)}
function rvClose(){if(!RV)return;{const el=$('rvpill');if(el)el.remove()}document.body.classList.remove('rv');if($('rvs'))shClose('rvs');{const s=$('rvside');if(s)s.remove()}cancelAnimationFrame(RV.raf);cancelAnimationFrame(RV.fl);map.off('zoomstart',rvZs);map.off('zoomend',rvZe);map.removeLayer(RV.L);RV=null;$('hud').innerHTML='';$('hud')._h=null;rotMode(!!G);panel(1);if(G){draw();resSync(G)}}
// Boni und Status eines Spielers zum Zeitpunkt t (für das Popup)
function rvInfo(id,t){const p=RV.pl[id],S=rvState(t),q=S.players[id]||{},g=RV.f.game,gT={s:g.s,tasks:S.tasks||{},hb:S.hb||{},players:S.players,code:RV.f.code,rn:RV.f.round};
  const SL={caught:'gefangen',safe:'in Sicherheit',quit:'aufgegeben',dq:'disqualifiziert'},out=rvOut(p,t);let h=`<b style="display:block">${esc(p.name)}</b><div class=mut style="font-size:12px;margin-bottom:4px">${RV.bt&&p.role==='hunter'&&p.tm?`<span class=tdot style="background:${rvTeamCol(p.tm)}"></span>`+esc(rvTN_(p.tm))+' · ':''}${rvRole(p,t)==='hunter'?(zth(g)?'Zombie':'Hunter'):'Hider'} · ${out?SL[p.state]||p.state:p.zt&&t>=p.zt?'infiziert':'aktiv'}</div>`;
  const rows=[];
  if(rvRole(p,t)==='hider'){const im=(q.immUntil||0)>t,lh=Object.entries((S.live||{})[id]||{}).filter(([h,u])=>u>t);
    lh.forEach(([h,u])=>rows.push(`<span style="color:var(--live);font-weight:600">Live geortet</span> von ${esc((RV.pl[h]||{}).name||'?')} · noch ${fmt(u-t)}`));
    if(q.out===true)rows.push(`<span style="color:var(--live);font-weight:600">Außerhalb der Zone</span> · Standort sichtbar`);else if((q.revealUntil||0)>t)rows.push(`<span style="color:var(--live);font-weight:600">Strafzeit</span> · noch ${fmt(q.revealUntil-t)}`);if(im)rows.push(`<span style="color:#f2b705;font-weight:600">Immun</span> · noch ${fmt(q.immUntil-t)}`);
    myItems(gT,id).forEach(i=>{const u=q.used&&q.used[i.id];rows.push(`${ITN(i)}: ${u?'eingesetzt':'bereit'}`)})}
  else{Object.entries(hbMine(gT,id)).forEach(([b,i])=>{if(i.k==='x')return;const n=HBK[i.k]||i.k;rows.push(`${n}: ${i.u&&i.u<=t?'eingesetzt '+rvTm(i.u,g.R0):i.d?'verworfen':t<i.av?'Cooldown '+fmt(i.av-t):'bereit'}`)});
    const L_=S.live||{};for(const x in L_)if(L_[x]&&L_[x][id]>t)rows.push(`Live-Ortung auf ${esc((RV.pl[x]||{}).name||'?')}: noch ${fmt(L_[x][id]-t)}`)}
  return h+(rows.length?rows.map(r=>`<div style="font-size:12.5px;line-height:1.45">${r}</div>`).join(''):'<div class=mut style="font-size:12.5px">Keine Boni</div>')}
// Aufgabe auf der Karte: ab Start sichtbar, nach Erfüllung oder Entfallen wieder weg (Meeting hat keinen Ort)
function rvTaskShow(id,k,t,S){if(!k||!k.loc||k.loc.lat==null||isMt(id))return false;const q=((S&&S.tasks)||{})[id]||{};
  if(id==='hk')return !q.res&&t<=RV.T1;
  if(!k.t0||t<k.t0)return false;if(q.ex||(q.fin&&q.fin<=t)||(q.pick&&q.pick.t&&q.pick.t<=t)||(q.sol&&q.fin))return false;
  if(id==='sh'&&Object.values(q.in||{}).filter(o=>o&&o.t<=t).length>=2)return false;   // Safehouse: Belohnung gibt es nur für die ersten zwei
  return true}
// Gefahrener Weg in Stücken zu RVK Punkten: pro Bild ändert sich nur das aktuelle kurze Stück. Ein einziger langer Pfad
// musste bei jedem Bild komplett neu gerastert werden (je näher gezoomt, desto größer) → Ruckeln v. a. in der Android-WebView.
const RVK=16;
// Spuren im Replay: 'short' = nur die letzten 5 Minuten (Standard), 'all' = ganzer Weg
const RVTR=5*6e4;
function rvTr(m){if(!RV||RV.tr===m)return;RV.tr=m;try{LS.rvTr=m}catch(e){}Object.values(RV.ln).forEach(L_=>{(L_.c||[]).forEach(pl=>pl&&RV.L.removeLayer(pl));L_.c=[];L_.s=[];L_.k=-1;if(L_.sh){RV.L.removeLayer(L_.sh);L_.sh=null}});RV.lnI={};panel(1);rvDraw()}
function rvLn(L_,a,lo,hd){const c=lo>0?Math.floor((lo-1)/RVK):0,ll=(i,j)=>a.slice(i,j).map(x=>[x[1],x[2]]),
    set=(i,st,pts)=>{let pl=L_.c[i];if(!pl){if(!pts.length)return;pl=L_.c[i]=L.polyline(pts,L_.o).addTo(RV.L);L_.s[i]=st;return}
      if(st!=='c'&&L_.s[i]===st)return;L_.s[i]=st;pl.setLatLngs(pts)};
  if(c!==L_.k){const n=Math.max(L_.c.length,c+1);for(let i=0;i<n;i++)if(i!==c)set(i,i<c?'f':'e',i<c?ll(i*RVK,(i+1)*RVK+1):[]);L_.k=c}
  const pts=ll(c*RVK,lo);if(hd)pts.push([hd[0],hd[1]]);set(c,'c',pts)}
// Radar im Replay: Sonar-Kreis um den Spieler, solange sein Hunter-/Hider-Radar läuft; pulsiert, wenn Gegner im Umkreis sind
function rvBm(t){const g=RV.f.game,R=bmRv(g.s);(RV.bms||[]).forEach((b,i)=>{const p=RV.pl[b.p],on=t>=b.t0&&t<b.t1&&!!p&&rvTrk(p),a=on&&p?rvAt(RV.sm[b.p]||[],t):null,o=RV.bmo[i];
  if(!a||a[2]||rvOut(p,t)){if(o){RV.L.removeLayer(o);RV.bmo[i]=null}return}
  const dy=R/111320,dx=R/(111320*Math.cos(a[0]*Math.PI/180)),bd=L.latLngBounds([a[0]-dy,a[1]-dx],[a[0]+dy,a[1]+dx]);
  let n=0;RV.f.players.forEach(q=>{if(rvRole(q,t)===rvRole(p,t)||rvOut(RV.pl[q.id],t))return;const c=rvAt(RV.sm[q.id]||[],t);if(c&&!c[2]&&rvD(a,c)<=R)n++});
  let ov=o;if(!ov){const e=document.createElementNS('http://www.w3.org/2000/svg','svg');e.setAttribute('viewBox','-50 -50 100 100');e.innerHTML=BMSVG;
    ov=RV.bmo[i]=L.svgOverlay(e,bd,{interactive:false,className:'bmr'}).addTo(RV.L)}
  else{const k=Math.round(a[0]*1e5)+','+Math.round(a[1]*1e5);if(ov._k!==k){ov._k=k;ov.setBounds(bd)}}
  if(ov._h!==(n>0)){ov._h=n>0;ov.getElement().classList.toggle('hit',n>0)}})}
// Zone schrumpft im Replay wie in der Runde (zNow): beim Abspielen gleitet der Radius in 1,5 s Echtzeit zum neuen Wert; Springen/Zurückspulen setzt sofort
function rvZr(zt){const now=performance.now();if(RV.zT!==zt){const cur=RV.zA?RV.zA.cur:RV.zT;RV.zA=RV.play&&anOn('zone')&&cur!=null&&zt<cur?{from:cur,to:zt,t0:now,cur}:null;RV.zT=zt}
  const a=RV.zA;if(!a)return zt;const q=Math.min(1,(now-a.t0)/1500),e=q<.4?1.5625*q*q:.25+1.25*(q-.4);if(q>=1){RV.zA=null;return zt}
  a.cur=Math.round(a.from+(a.to-a.from)*e);if(!RV.play&&!RV.zR)RV.zR=requestAnimationFrame(()=>{if(RV){RV.zR=0;rvDraw()}});return a.cur}
function rvDraw(){if(!RV)return;const f=RV.f,g=f.game,t=RV.t,S=rvState(t);
  const zr=rvZr(Math.round(RadS(g.s,t-g.R0)));if(!RV.zm&&zr!==RV.zr){RV.zone.setRadius(zr);RV.zr=zr}
  // Aufgaben: erst ab ihrem Start sichtbar, Meeting hat keinen festen Ort
  const T=RV.fin.tasks||{};Object.keys(T).forEach(id=>{const k=T[id],on=rvTaskShow(id,k,t,S)&&(RV.view==='all'||RV.view==='x'||id==='hk'),m=RV.tk[id];
    if(on&&!m){RV.tk[id]=L.layerGroup([RV.tkc[id]=L.circle([k.loc.lat,k.loc.lng],{radius:id==='hk'?(g.s.hkZ||75):40,color:'#7c6cff',weight:2,dashArray:'5 5',fillColor:'#7c6cff',fillOpacity:.12,interactive:false}),
      L.marker([k.loc.lat,k.loc.lng],{icon:L.divIcon({className:'mkw',html:shape('t-'+(id==='hk'?'hk':id==='sh'?'sh':isDd(id)?'dd':'ev')),iconSize:[36,36],iconAnchor:[18,18]}),zIndexOffset:-2000,keyboard:false})
        .bindPopup(()=>{const a=tkInfo(g.s,id,k);return`<b>${a[0]}</b>${a[1]}`},{closeButton:false,className:'bcp',autoPan:false,offset:[0,-14],maxWidth:240})]).addTo(RV.L)}
    else if(!on&&m){RV.L.removeLayer(m);RV.tk[id]=null}
    if(on&&id==='hk'){const run=Object.values(((S.tasks||{}).hk||{}).at||{}).some(a=>a&&a.s&&a.s<=t&&!(a.e&&a.e.t<=t));
      if(RV.tkc.hk._run!==run){RV.tkc.hk._run=run;RV.tkc.hk.setStyle({weight:run?3:2,dashArray:run?null:'5 5',fillOpacity:run?.22:.12})}}});
  {const hk=(S.tasks||{}).hk,oz=hk&&hk.oz,op=oz?ozPhase(g.s,oz,t):null,ok_=op&&op.p!=='end'?op.p:'';
    if(RV.ozK!==ok_){if(RV.ozL){RV.L.removeLayer(RV.ozL);RV.ozL=null}RV.ozK=ok_;
      if(ok_)RV.ozL=L.circle([oz.lat,oz.lng],{radius:g.s.ozR||75,color:'#ff5f1f',weight:ok_==='on'?3:2.5,dashArray:ok_==='on'?null:'7 6',fillColor:'#ff5f1f',fillOpacity:ok_==='on'?.2:.08,interactive:false}).addTo(RV.L)}}
  RV.lnI=RV.lnI||{};
  f.players.forEach(p=>{const a=RV.sm[p.id]||[],pos_=rvAt(a,t),out=rvOut(RV.pl[p.id],t),q=S.players[p.id]||{},rl=rvRole(p,t),im=!out&&rl==='hider'&&(q.immUntil||0)>t,
      lv=!out&&rl==='hider'&&(Object.values((S.live||{})[p.id]||{}).some(u=>u>t)||q.out===true||(q.revealUntil||0)>t||(()=>{const hk=(S.tasks||{}).hk,oz=hk&&hk.oz,op=oz?ozPhase(g.s,oz,t):null;return !!(op&&op.p==='on'&&!im&&pos_&&!pos_[2]&&rvD(pos_,[oz.lat,oz.lng])<=(g.s.ozR||75))})());
    if(!RV.zm){let lo=0,hi=a.length;while(lo<hi){const m=(lo+hi)>>1;if(a[m][0]<=t)lo=m+1;else hi=m}
      const key=lo+(pos_&&!pos_[2]?':'+Math.round(pos_[0]*1e5)+','+Math.round(pos_[1]*1e5):'');
      if(RV.tr!=='off'&&rvTrk(p)&&RV.lnI[p.id]!==key){RV.lnI[p.id]=key;const hd=pos_&&!pos_[2]?pos_:null;
        if(RV.tr==='all')rvLn(RV.ln[p.id],a,lo,hd);else{let i0=lo;while(i0>0&&a[i0-1][0]>=t-RVTR)i0--;const pts=a.slice(i0,lo).map(x=>[x[1],x[2]]);if(hd)pts.push([hd[0],hd[1]]);
          const L_=RV.ln[p.id];if(L_.sh)L_.sh.setLatLngs(pts);else if(pts.length)L_.sh=L.polyline(pts,L_.o).addTo(RV.L)}}}
    // Blickwinkel: unsichtbar → kein Marker; Ping/Extra-Ping/Satellitenbild → Momentaufnahme an der damaligen Stelle
    const sv=pos_?rvSeen(p,t,S,pos_):null,P0=sv&&sv.pos?[sv.pos[0],sv.pos[1],false]:pos_;
    let k=out||!pos_||pos_[2]?'stale':rl==='hunter'?'hunter':'hider',I=im,V_=lv,cl='';
    if(sv&&sv!==1){if(sv.k==='ping'||sv.k==='xping'){k=sv.k;I=V_=false}else if(sv.k==='sat'){k='hunter';cl=' snap'}else if(sv.k==='live'||sv.k==='out')V_=true}
    const key=k+(I?'i':'')+(V_?'l':'')+cl+(sv&&sv.pos?Math.round(sv.pos[0]*1e5):'');
    if(!pos_||!sv){if(RV.m[p.id]){RV.L.removeLayer(RV.m[p.id]);RV.m[p.id]=null}return}
    let m=RV.m[p.id];if(!m||m._k!==key){const op=m&&m.isPopupOpen();if(m)RV.L.removeLayer(m);
      const im=I,lv=V_,pos_=P0;const ring=im?`<svg style="position:absolute;inset:0;overflow:visible" viewBox="0 0 36 36"><circle cx="18" cy="18" r="15" fill="none" stroke="#f2b705" stroke-width="2.6"/></svg>`:'';
      m=RV.m[p.id]=L.marker([pos_[0],pos_[1]],{icon:L.divIcon({className:'mkw'+(lv&&k!=='stale'?' live':'')+cl,html:shape(k,p.id)+ring,iconSize:[36,36],iconAnchor:[18,18]}),zIndexOffset:out||k==='ping'||k==='xping'?0:500,keyboard:false,rvz:1}).addTo(RV.L);m._k=key;
      m.bindPopup(()=>rvInfo(p.id,RV.t),{closeButton:false,className:'bcp',autoPan:false,offset:[0,-14],maxWidth:240});if(op)m.openPopup()}
    else m.setLatLng([P0[0],P0[1]]);
    rvPgS(p,t,rl,out);
    if(m.isPopupOpen()&&(!m._pt||Math.abs(m._pt-t)>900)){m._pt=t;m.getPopup().setContent(rvInfo(p.id,t))}});
  // Fangort: Handschellen bleiben dort stehen, der Gefangene selbst läuft (falls er sich weiter bewegt) grau gestrichelt weiter
  RV.cm=RV.cm||{};Object.values(RV.pl).forEach(p=>{if(p.role!=='hider'||p.state!=='caught'||!p.sT)return;const on=t>=p.sT;let m=RV.cm[p.id];
    if(on&&!m){const a=rvAt(RV.sm[p.id]||[],p.sT,6e5);if(!a)return;m=RV.cm[p.id]=L.marker([a[0],a[1]],{icon:L.divIcon({className:'mkw',html:shape('catch',p.id),iconSize:[36,36],iconAnchor:[18,18]}),zIndexOffset:-200,keyboard:false})
      .bindPopup(()=>`<b style="display:block">${esc(p.name||'?')}</b><div class=mut style="font-size:12px">Fangort · ${rvTm(p.sT,g.R0)}</div>`,{closeButton:false,className:'bcp',autoPan:false,offset:[0,-14]})}
    if(m&&on&&!RV.L.hasLayer(m))m.addTo(RV.L);if(m&&!on&&RV.L.hasLayer(m))RV.L.removeLayer(m)});
  {RV.inm=RV.inm||{};const I=S.inf||{};Object.keys(RV.fin.inf||{}).forEach(n=>{const x=I[n],on=!!(x&&x.lat!=null&&!x.by&&RV.view!=='x');let m=RV.inm[n];
    if(on&&!m)m=RV.inm[n]=L.marker([x.lat,x.lng],{icon:L.divIcon({className:'mkw',html:shape('inf'),iconSize:[36,36],iconAnchor:[18,18]}),zIndexOffset:-1500,keyboard:false}).bindPopup('<b>Informant</b><div class=mut style="font-size:12px">Wer zuerst kommt, bekommt Abhören oder Störsender</div>',{closeButton:false,className:'bcp',autoPan:false,offset:[0,-14]});
    if(m&&on&&!RV.L.hasLayer(m))m.addTo(RV.L);if(m&&!on&&RV.L.hasLayer(m))RV.L.removeLayer(m)})}
  rvBm(t);rvMk(t);rvFunk(t);rvBub(t);
  const el=t-g.R0;
  {const a=el<0?'Vorsprung '+rvTm(t,g.R0).slice(1):rvTm(t,g.R0),b='Zone '+zr+' m',x=$('rvTm'),y=$('rvZn');if(x&&x._v!==a){x._v=a;x.textContent=a}if(y&&y._v!==b){y._v=b;y.textContent=b}}
  const fr=(t-RV.T0)/(RV.T1-RV.T0)*100,fl=$('rvF'),Wn=$('rvW'),St=$('rvS'),Ph=$('rvP'),c=$('rvC');if(fl){const v=(Math.round(fr*5)/5)+'%';if(fl._v!==v){fl._v=v;fl.style.width=v}}
  if(Wn||St){const w=rvWin(),a=rvWA(t);if(Wn){const T=RV.T1-RV.T0,l=Math.max(RV.T0,a),r=Math.min(RV.T1,a+w);const q=x=>(Math.round(x*500)/5)+'%',vl=q((l-RV.T0)/T),vw=q((r-l)/T);if(Wn._v!==vl+vw){Wn._v=vl+vw;Wn.style.left=vl;Wn.style.width=vw}}if(St){if(!RV.cw)RV.cw=St.parentNode.clientWidth;St.style.transform=`translateX(${-(a-RV.T0)/w*RV.cw}px)`}if(Ph){const v=(t-a)/w*100+'%';if(Ph._v!==v){Ph._v=v;Ph.style.left=v}}}
  if(c){const e=RV.ev.filter(e=>e.t<=t&&t-e.t<30000&&rvVis(e)).pop();
    const h=e?`<small class=mut>${rvTm(e.t,g.R0)}</small><b style="color:var(--fg)">${e.x}</b>`:`<small class=mut>${rvTm(t,g.R0)}</small><span class=mut>Keine Ereignisse gerade</span>`;if(c._h!==h){c._h=h;c.innerHTML=h}}}
function rvLoop(ts){if(!RV||!RV.play)return;const dt=RV.last?Math.min(250,ts-RV.last):0;RV.last=ts;const t0=RV.t;RV.t=Math.min(RV.T1,RV.t+dt*RV.speed);
  if(dt){const a=RV.ev.filter(e=>e.t>t0&&e.t<=RV.t&&rvVis(e));a.forEach(rvNote)}rvNoteGc()
  if(RV.t>=RV.T1){RV.play=false;panel(1)}rvDraw();if(RV&&RV.play)RV.raf=requestAnimationFrame(rvLoop)}
function rvPlay(){if(!RV)return;if(RV.t>=RV.T1)RV.t=RV.T0;RV.play=!RV.play;RV.last=0;cancelAnimationFrame(RV.raf);if(RV.play)RV.raf=requestAnimationFrame(rvLoop);panel(1)}
function rvSpeed(v){RV.speed=v;panel(1)}
function rvJump(t,k){RV.t=Math.max(RV.T0,Math.min(RV.T1,t-8000));RV.tab='map';RV.sh=null;RV.play=true;RV.last=0;cancelAnimationFrame(RV.raf);RV.raf=requestAnimationFrame(rvLoop);panel(1);
  const a=k&&rvAt(RV.sm[k],t);if(a)rvFocus(a[0],a[1],Math.max(map.getZoom(),17));rvDraw()}
const RVF=[['catch','Fang'],['fs','Festgesetzt'],['knapp','Knapp!'],['duel','Duell'],['task','Aufgabe'],['bonus','Bonus']];
const rvVis=e=>!(RV.hide&&RV.hide[e.k])&&(RV.view==='all'||!e.sd||e.sd.includes(RV.view));                                   // Filter-Chips
const rvWin=()=>Math.min(RV.T1-RV.T0,((RV.T1-RV.T0)>3.6e6?20:10)*60000);    // Lupe: 10 Min, ab 60 Min Spieldauer 20 Min
const rvWA=t=>t-rvWin()/2; // Beginn des Lupen-Ausschnitts: Abspielkopf immer in der Mitte, vor Start/nach Ende bleibt die Spur leer
function rvHide(k){RV.hide=RV.hide||{};RV.hide[k]=!RV.hide[k];panel(1)}
// Detailspur: Wischen spult fein (ganze Breite = Lupenfenster), Tippen springt zur angetippten Stelle.
// Schwung: Beim Loslassen läuft die Spur mit der Wischgeschwindigkeit weiter und rollt aus (Abklingzeit 325 ms wie beim Scrollen am Handy).
// Antippen während des Ausrollens stoppt nur.
function rvDrag(e){const b=$('rvD');if(!b)return;const r=b.getBoundingClientRect(),x0=e.clientX,t0=RV.t,w=rvWin(),a0=rvWA(RV.t),cl=v=>Math.max(RV.T0,Math.min(RV.T1,v)),fl=!!RV.fl;let mv=0;
  if(RV.fl){cancelAnimationFrame(RV.fl);RV.fl=0}
  const sm=[[performance.now(),x0]],
    off_=()=>{removeEventListener('pointermove',m);removeEventListener('pointerup',up)},   // Replay kann mitten im Wischen zugehen (neue Runde, Runde 28.12.)
    m=ev=>{if(!RV)return off_();const dx=ev.clientX-x0,n=performance.now();sm.push([n,ev.clientX]);while(sm.length>2&&n-sm[0][0]>100)sm.shift();if(!mv&&Math.abs(dx)<6)return;mv=1;RV.t=cl(t0-dx/r.width*w);rvDraw()},
    up=ev=>{off_();if(!RV)return;
      if(!mv){if(!fl){RV.t=cl(a0+(ev.clientX-r.left)/r.width*w);rvDraw()}return}
      const n=performance.now(),a=sm[0],z=sm[sm.length-1],dt=z[0]-a[0];if(n-z[0]>80||dt<10)return;   // Finger stand vor dem Loslassen still: kein Schwung
      let v=-(z[1]-a[1])/dt*w/r.width;if(Math.abs(v)*r.width/w<.3)return;                          // unter 0,3 px/ms: kein Schwung
      let last=0;const go=ts=>{if(!RV)return;const d=last?Math.min(50,ts-last):16;last=ts;RV.t=cl(RV.t+v*d);v*=Math.exp(-d/325);rvDraw();
        if(RV.t<=RV.T0||RV.t>=RV.T1||Math.abs(v)*r.width/w<.02){RV.fl=0;return}RV.fl=requestAnimationFrame(go)};
      RV.fl=requestAnimationFrame(go)};
  addEventListener('pointermove',m);addEventListener('pointerup',up)}
function rvScrub(e){const b=$('rvT');if(!b)return;const r=b.getBoundingClientRect(),go=x=>{RV.t=RV.T0+Math.max(0,Math.min(1,(x-r.left)/r.width))*(RV.T1-RV.T0);rvDraw()};
  go(e.clientX);const mv=ev=>RV?go(ev.clientX):up(),up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up)};addEventListener('pointermove',mv);addEventListener('pointerup',up)}
// Form um das Symbol: Dreieck = Hunter-Ereignis (Fang, Knapp!, Hunter-Boni, Sperrgebiet), abgerundetes Quadrat = Aufgaben/Hack (wie auf der Karte), Kreis = Hider-Boni
const RVTRI='<svg class=tri viewBox="0 0 28 25" aria-hidden=true><path d="M14 2L26.5 23H1.5Z" fill="#0b0e12" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';
const RVC={catch:'#e5484d',fs:'#ffb03b',knapp:'#ff8a1f',task:'#7c6cff',bonus:'#4fb3f0',duel:'#f0c24b'},RVI={catch:'catch',fs:'block',knapp:'knapp',task:'box',bonus:'gift',duel:'vs'};
// Symbol einer Aufgabe auf der Zeitleiste
const rvTI=id=>id==='sh'?'home':id==='ev'?'exit':isDd(id)?'box':isMt(id)?'meet':id==='hk'?'hack':'box';
// Replay im Gerüst (Etappe d, KONZEPT_Design.md „Replay“): Kopfleiste Titel · Ansicht · Speichern · Schließen, darunter die Blickwinkel;
// Kartenleiste Funk · Ehrungen · Ereignisse (je ein Blatt, RV.sh); Dock = Abspielleiste (Play, Zeit, Tempo, Übersicht + Lupe).
// Ab 900 px Breite (PC/Beamer) Seitenleiste #rvside rechts mit denselben drei Reitern (RV.sd), Zeitleiste breit unten.
function rvTitle(){const f=RV.f,g=f.game,W=rvWinT(g)||'Beendet';return[f.code?bfName(f.code,f.round||0):'Replay',W]}
function topReplay(){const g=RV.f.game,[nm,W]=rvTitle(),wd=RV.bt&&RV.wt?`<span class=tdot style="background:${rvTeamCol(RV.wt)}"></span>`:'';
  // Vorschlag 5 (19.12.): am Handy Blickwinkel als eine Pille im Kopf (Auswahl im Blatt „bw“), am PC weiter die Leiste
  const wide=rvWide(),vw=RV.vw.length&&wide?`<div class=vw role=tablist aria-label=Blickwinkel>${RV.vw.map(v=>{const [lab,sh,n]=rvVwL(v);
      return`<button role=tab aria-selected="${RV.view===v}" class="${RV.view===v?'on':''}" onclick="rvView('${v}')">${sh}<span>${esc(lab)}</span>${n?`<b>${RV.tc[n]||0}</b>`:''}</button>`}).join('')}</div>`:'';
  const bw=RV.vw.length&&!wide?(()=>{const [lab,sh]=rvVwL(RV.view);return `<button class=bw onclick="rvSheet('bw')" aria-label="Blickwinkel: ${esc(lab)}">${sh||ic('eye')}<span>${esc(lab)}</span>${ic('chev')}</button>`})():'';
  return `<div class="bar lob"><div class=nm><small>${wide?'Replay der Runde, ':''}${wd}${esc(W)}</small><b>${esc(nm)}</b></div>${bw}<button class=ib onclick="rvSheet('an')" aria-label="Ansicht">${ic('sliders')}</button>${G&&RP&&RP.snap?`<button class=ib onclick="rpSave(rpBuild(),1)" aria-label="Als Datei speichern">${ic('dl')}</button>`:''}<button class=ib onclick="rvClose()" aria-label="Replay schließen">${ic('x')}</button></div>`+vw}
function rvDock(){const f=RV.f,g=f.game,T=RV.T1-RV.T0,w=rvWin(),Y=t=>(t-RV.T0)/T*100,vis=RV.ev.filter(rvVis),stp=w>6e5?5:2;
  let mt='';for(let m=Math.ceil((RV.T0-g.R0)/6e4);g.R0+m*6e4<=RV.T1;m++){const x=Y(g.R0+m*6e4),b=m%stp===0;mt+=`<span class="mt${b?' b':''}" style="left:${x}%"></span>`+(b?`<span class=lb style="left:${x}%">${m}′</span>`:'')}
  return `<div class=rvr><button class=pb onclick="rvPlay()" aria-label="${RV.play?'Pause':'Abspielen'}">${ic(RV.play?'pause':'play')}</button><div class=tm><b id=rvTm></b><span> / ${g.s.dur}:00 · </span><span id=rvZn></span></div><button class=chip onclick="rvSpeed([1,2,5,10][([1,2,5,10].indexOf(RV.speed)+1)%4])" aria-label="Tempo">×${RV.speed}</button></div>
   <div class=tlo id=rvT onpointerdown="rvScrub(event)"><span class=bar></span><span class=fill id=rvF></span>${vis.filter(e=>RVC[e.k]).map(e=>`<span class="t${e.hu?' hu':e.k==='task'?' sq':''}" style="left:${Y(e.t)}%;background:${e.c||RVC[e.k]}"></span>`).join('')}<span class=win id=rvW style="width:${w/T*100}%"></span></div>
   <div class=tld id=rvD onpointerdown="rvDrag(event)"><div class=st id=rvS style="width:${T/w*100}%"><span class=bar></span>${mt}${vis.map(e=>e.k==='ping'?`<span class=pg style="left:${Y(e.t)}%"></span>`:e.k==='zone'?`<span class=rvzs style="left:${Y(e.t)}%"></span>`:'').join('')}${vis.map(e=>RVC[e.k]&&e.k!=='ping'&&e.k!=='zone'?`<span class="ev${e.hu?' hu':e.k==='task'?' sq':''}" style="left:${Y(e.t)}%;--c:${e.c||RVC[e.k]}">${e.hu?RVTRI:''}${ic(e.i||RVI[e.k])}</span>`:'').join('')}</div><span class=ph id=rvP></span></div>`}
// Ansicht: alle Filter (Spuren, Pings, Sprechblasen, Ereignisarten) – Manuel 18.12.: bleiben alle, im Blatt „Ansicht“
function rvAnHTML(){const n=k=>RV.ev.filter(e=>e.k===k&&(RV.view==='all'||!e.sd||e.sd.includes(RV.view))).length;
  return `<div class=rvch><span class="chip rvtr" role=button onclick="rvTr(RV.tr==='all'?'off':RV.tr==='off'?'short':'all')" aria-label="Spuren umschalten">Spuren: <b>${RV.tr==='all'?'ganz':RV.tr==='off'?'aus':'5 Min'}</b></span>${RV.view==='all'?`<span class="chip rvtr" role=button onclick="rvPgT()" aria-label="Pings umschalten">Pings: <b>${RV.pg===false?'aus':'an'}</b></span>`:''}${RV.ch.length?`<span class="chip rvtr" role=button onclick="rvBubT()" aria-label="Sprechblasen umschalten">Sprechblasen: <b>${RV.bub===false?'aus':'an'}</b></span>`:''}</div>`
    +`<h3>Ereignisse auf der Zeitleiste</h3><div class=rvch>${RVF.filter(([k])=>k!=='duel'||RV.bt).map(([k,l])=>`<span class="chip${RV.hide&&RV.hide[k]?' off':''}" role=button aria-pressed="${!(RV.hide&&RV.hide[k])}" onclick="rvHide('${k}')"><span class=ci style="color:${RVC[k]}">${ic(RVI[k])}</span>${l} <b>${n(k)}</b></span>`).join('')}</div>`
    +(RV.view!=='all'?`<small class=mut>${RV.view==='x'?'Sicht der Hider':'Sicht von '+esc(RV.view==='h'?HNP(RV.f.game):rvTN_(RV.view.slice(1)))}: nur, was ${RV.view==='x'||RV.view==='h'?'sie':'das Team'} im Spiel gesehen ${RV.view==='x'||RV.view==='h'?'haben':'hat'}.</small>`:'')}
// Ereignisse: Liste aller sichtbaren Ereignisse (ohne Ping/Zone), Antippen springt hin; noch nicht erreichte blass
function rvEvHTML(){const g=RV.f.game,L=RV.ev.filter(e=>rvVis(e)&&e.k!=='ping'&&e.k!=='zone');if(!L.length)return'<p class=sub>Keine Ereignisse</p>';
  return L.map(e=>`<button class="rvel${e.t>RV.t?' fut':''}" onclick="rvJump(${e.t},'${e.hider||e.who||''}')"><span class=t>${rvTm(e.t,g.R0)}</span><span class=q style="background:${e.c||RVC[e.k]||'#3a3f46'}">${ic(e.i||RVI[e.k]||'info')}</span><span class=x>${String(e.x)}</span></button>`).join('')}
const rvFkHTML=()=>RV.ch.length?`<div class=rvfk id=rvK><div class=fkm></div></div>`:'<p class=sub>Kein Funkverkehr aufgezeichnet</p>';
function rvVwL(v){const g=RV.f.game,n=v[0]==='t'?v.slice(1):null,lab=v==='all'?'Alle':v==='x'?'Hider-Sicht':v==='h'?HNP(g)+'-Sicht':rvTN_(n),
  sh=n?`<svg class=vs viewBox="0 0 12 11" aria-hidden=true><path d="M6 1.2L11 10H1Z" fill="${rvTeamCol(n)}" stroke="#fff" stroke-width=".9" stroke-linejoin=round /></svg>`:'';return [lab,sh,n]}
function rvBwHTML(){const g=RV.f.game;return `<p class=sub>Was hat welche Seite im Spiel gesehen?</p><div class=bwl>${RV.vw.map(v=>{const [lab,sh,n]=rvVwL(v),c=n?RV.tc[n]||0:null;
  return `<button class="${RV.view===v?'on':''}" onclick="rvView('${v}');RV.sh=null;rvSheetSync()">${sh||ic('eye')}<span>${esc(lab)}<small>${v==='all'?'alles, was passiert ist':c!=null?c+(c===1?' Fang':' Fänge'):v==='x'?'was die Hider gesehen haben':'was die '+esc(HNP(g))+' gesehen haben'}</small></span></button>`}).join('')}</div>`}
const RVSH={bw:['Blickwinkel','eye',()=>rvBwHTML()],an:['Ansicht','sliders',()=>rvAnHTML()],aw:['Statistik','star',()=>rvAwHTML()],fk:['Funk','chat',rvFkHTML],ev:['Ereignisse','list',rvEvHTML]};
function rvSheet(k){if(!RV)return;if(k!=='an'&&rvWide()){RV.sd=k;rvSideSync(1);return}RV.sh=k;rvSheetSync(1)}
function rvSheetSync(force){const k=RV&&RV.sh,e=$('rvs');if(!k){if(e)shClose(e);return}if(!force&&k==='fk'&&e)return;const d=RVSH[k];
  shOpen({id:'rvs',t:d[0],ic:d[1],h:d[2](),cls:'lob',close:()=>{if(RV)RV.sh=null}});if(k==='fk'){const x=$('rvK');if(x)x._h=null;rvFunk(RV.t)}}
const rvWide=()=>innerWidth>=900;
// PC/Beamer: Seitenleiste mit Reitern (Ehrungen · Funk · Ereignisse)
function rvSideSync(force){let e=$('rvside');if(!RV||!rvWide()){if(e)e.innerHTML='';return}
  if(!e){e=document.createElement('div');e.id='rvside';document.body.appendChild(e)}const k=RV.sd||'aw',h=`<div class=tabs>${['aw','fk','ev'].map(x=>`<button class="${k===x?'on':''}" onclick="RV.sd='${x}';rvSideSync(1)">${RVSH[x][0]}</button>`).join('')}</div><div class=rsb>${RVSH[k][2]()}</div>`;
  if(!force&&e._k===k+RV.view+(k==='ev'?Math.floor(RV.t/3e4):'')+(k==='aw'?JSON.stringify(RV.open):''))return;e._k=k+RV.view+(k==='ev'?Math.floor(RV.t/3e4):'')+(k==='aw'?JSON.stringify(RV.open):'');e.innerHTML=zx(h);if(k==='fk'){const x=$('rvK');if(x)x._h=null;rvFunk(RV.t)}}
const EHI=(()=>{const S='viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';return{hb:`<svg ${S}><path d="M2 12h6M5 9l3 3-3 3M22 12h-6M19 9l-3 3 3 3"/><path d="M12 7v10" stroke-dasharray="2 2.5"/></svg>`,ma:`<svg ${S}><circle cx="5" cy="18" r="2"/><circle cx="19" cy="6" r="2"/><path d="M7 18c4 0 3-6 7-6s3-4 3-6"/></svg>`,
  sp:`<svg ${S}><path d="M13 2L4.5 13.5H11L10 22l8.5-11.5H12z"/></svg>`,st:`<svg ${S}><path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9"/></svg>`,
  ja:ic('hunter'),gr:`<svg ${S}><circle cx="12" cy="12" r="8.5" stroke-dasharray="3 2.6"/><circle cx="18" cy="6" r="2.2" fill="currentColor" stroke="none"/></svg>`,fa:ic('clock'),kk:ic('vs'),ws:ic('snatch')}})();
// Ehrungen im Replay: wie die frühere Statistik (aufklappbar mit Rangliste, ▶ springt hin)
function rvAwHTML(){const g=RV.f.game,st=RV.st,nm=k=>(RV.bt&&RV.pl[k]&&RV.pl[k].tm?`<span class=tdot style="background:${rvTeamCol(RV.pl[k].tm)}"></span>`:'')+esc(st.nm(k)),J=(t,k)=>t?`<button class=jp onclick="event.stopPropagation();rvJump(${t},'${k||''}')">▶ ${rvTm(t,g.R0)}</button>`:'';
  const A=(id,icn,t,sub,v,jt,rows,jk)=>{const o=!!RV.open[id];return`<div class="aw2"><div class=aw onclick="RV.open['${id}']=!RV.open['${id}'];rvSheetSync(1);rvSideSync(1)"><span class=e>${icn}</span><div><b>${t}</b><small>${sub}</small></div><span class=v>${v}${J(jt,jk)}</span><span class=cv style="transform:rotate(${o?90:0}deg)">${ic('chev')}</span></div>`
    +(o?`<div class=al>${rows.length?rows.map(([n,v,t,pk],k)=>`<div class=ar><span class=rk>${k+1}</span><span class=nm>${n}</span><span class=vv>${v}</span>${t?J(t,pk):'<span></span>'}</div>`).join(''):'<small class=mut>Keine Daten</small>'}</div>`:'')+'</div>'};
  const km=m=>(m/1000).toFixed(1).replace('.',',')+' km',I=EHI;
  const c0=st.close[0],d0=st.dist[0],s0=st.sprint[0],t0=st.statue[0],e0=st.edge[0],h0=st.hunt[0],hn=st.hunt.reduce((a,x)=>a+x[1].length,0);
  let h='';
  if(RV.bt){const td=n=>`<span class=tdot style="background:${rvTeamCol(n)}"></span>${esc(rvTN_(n))}`,F=st.fast||[],f0=F[0],K=st.h2h||[],SN=st.snatch||[];
    if(f0)h+=A('fa',I.fa,'Schnellste Agentur',f0[1]?`${td(f0[0])}, erster Fang`:'Kein Team hat gefangen',f0[1]?rvTm(f0[1],g.R0):'–',null,F.map(([n,t])=>[td(n),t?rvTm(t,g.R0):'–',t||null]));
    h+=A('kk',I.kk,'Kopf-an-Kopf',K.length?(K.length===1?'Einmal':K.length+'-mal')+' jagten zwei Teams denselben Hider':'Nie zwei Teams am selben Hider',String(K.length),K[0]?K[0].t:null,
      K.map(e=>[`${nm(e.hider)}<small class=arsub>${td(e.a)} und ${td(e.b)}</small>`,e.by?`${td(e.by).replace(/<\/span>.*/,'</span>')}<span class=mut>gefangen</span>`:'<span class=mut>entkommen</span>',e.t,e.hider]),K[0]?K[0].hider:'');
    h+=A('ws',I.ws,'Vor der Nase weggeschnappt',SN.length?`${nm(SN[0].hider)}: ${td(SN[0].b)} vor ${td(SN[0].a)}`:'Kein Hider wurde weggeschnappt',String(SN.length),SN[0]?SN[0].t:null,
      SN.map(e=>[`${nm(e.hider)}<small class=arsub>${td(e.b)} vor ${td(e.a)} (${Math.round(e.d)} m dran)</small>`,'',e.t,e.hider]),SN[0]?SN[0].hider:'')}
  if(c0)h+=A('hb',I.hb,'Haaresbreite',`${nm(c0[0])}: ${nm(c0[3])} war nur ${Math.round(c0[1])} m entfernt`,Math.round(c0[1])+' m',c0[2],st.close.map(x=>[nm(x[0]),Math.round(x[1])+' m',x[2],x[0]]),c0[0]);
  if(d0)h+=A('ma',I.ma,'Marathon',`${nm(d0[0])}, meiste Strecke`,km(d0[1]),null,st.dist.map(x=>[nm(x[0]),km(x[1])]));
  if(s0&&s0[2])h+=A('sp',I.sp,'Sprinter',`${nm(s0[0])}, schnellster Antritt`,Math.round(s0[1])+' km/h',s0[2],st.sprint.filter(x=>x[2]).map(x=>[nm(x[0]),Math.round(x[1])+' km/h',x[2],x[0]]),s0[0]);
  if(t0&&t0[2])h+=A('st',I.st,'Statue',`${nm(t0[0])}, längste Zeit ohne Bewegung`,rvDur(t0[1]),t0[2],st.statue.filter(x=>x[2]).map(x=>[nm(x[0]),rvDur(x[1]),x[2],x[0]]),t0[0]);
  if(h0)h+=A('ja',I.ja,'Jäger',hn?`${st.hunt.filter(x=>x[1].length===h0[1].length).map(x=>nm(x[0])).join(' und ')}, meiste Fänge`:'Keine Fänge in dieser Runde',String(h0[1].length),null,
    st.hunt.flatMap(([k,a])=>a.length?a.map(c=>[nm(k),nm(c.hider),c.t,c.hider]):[[nm(k),'0',null]]));
  if(e0)h+=A('gr',I.gr,'Grenzgänger',`${nm(e0[0])}, am nächsten am Zonenrand`,Math.round(e0[1])+' m',e0[2],st.edge.map(x=>[nm(x[0]),Math.round(x[1])+' m',x[2],x[0]]),e0[0]);
  return h||'<p class=sub>Keine Statistik</p>'}
// Kartenleiste im Replay: drei Knöpfe (nur mit body.rv sichtbar)
[['rvbF','fk','chat','Funk'],['rvbA','aw','star','Statistik'],['rvbE','ev','list','Ereignisse']].forEach(([id,k,i,l])=>{const b=document.createElement('button');b.id=id;b.className='rvb';b.setAttribute('aria-label',l);b.innerHTML=ic(i);b.onclick=()=>rvSheet(k);$('rail').appendChild(b)});

// ===== js/07-verbindung.js =====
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

// ===== js/08-spieler.js =====
// §FARBWAHL Farben werden schichtweise vergeben (alle Modi, KONZEPT_Kopfgeld.md Teil A): eine Farbe bekommt ihren k-ten Inhaber erst,
// wenn alle (erlaubten) Farben schon k−1 Inhaber haben. Belegung = players/*/col (% 12); keine Sperrstruktur mehr (`cols` alt, nur noch gelesen
// von älteren Lobbys). Bereits vergebene Farben werden nie umsortiert. Teamfarben im Kopfgeld-Modus sind gesperrt (colBlk).
let colBusy=0;
const colBlk=()=>G&&bty(G)?new Set(Object.values(tmCols(G))):new Set();   // Kopfgeld: Teamfarben sind für Hider gesperrt
function colCnt(){const n=Array(12).fill(0);Object.entries(P()).forEach(([k,p])=>{if(k!==uid&&p&&!p.lf&&isPl(p)&&Number.isInteger(p.col)&&colUse(k))n[p.col%12]++});return n}
function colUse(k){return !(G&&bty(G)&&(P()[k]||{}).role==='hunter')}   // Kopfgeld: Hunter haben die Teamfarbe statt einer eigenen
function colFree(){const n=colCnt(),B=colBlk(),al=PAL.map((_,i)=>i).filter(i=>!B.has(i));if(!al.length)return{n,ok:[],min:0};const min=Math.min(...al.map(i=>n[i]));return{n,min,ok:al.filter(i=>n[i]===min)}}
async function claimCol(i){try{await db.ref('games/'+code).update({['players/'+uid+'/col']:i});return true}catch(e){return false}}
// Automatisch: eine Farbe mit der niedrigsten Belegung, bevorzugt ohne Inhaber mit gleichem Anfangsbuchstaben, sonst Palettenreihenfolge
async function autoCol(){if(colBusy||!G||G.status!=='lobby')return;colBusy=1;
  try{const f=colFree(),c0=nm0(uid).charAt(0).toUpperCase(),same=i=>Object.entries(P()).some(([k,p])=>k!==uid&&p&&!p.lf&&isPl(p)&&colUse(k)&&Number.isInteger(p.col)&&p.col%12===i&&nm0(k).charAt(0).toUpperCase()===c0);
    const i=f.ok.find(i=>!same(i));const j=i!=null?i:f.ok[0];if(j!=null)await claimCol(j)}finally{colBusy=0}}
function palTog(){ui.pal=!ui.pal;panel(1)}
function palPick(i){const me_=P()[uid]||{};if(Number.isInteger(me_.col)&&me_.col%12===i)return;
  if(!colFree().ok.includes(i))return msg('info',colBlk().has(i)?'Teamfarbe':'Farbe nicht verfügbar','f');
  claimCol(i).then(ok=>{if(!ok)msg('info','Farbe nicht wählbar','f')})}
const COLN=['','','zu zweit','zu dritt','zu viert','zu fünft','zu sechst'];
function palUI(){if(G&&bty(G)&&(P()[uid]||{}).role==='hunter')return `<div class=pal><h4>Teamfarbe</h4><small class=mut>Im Kopfgeld-Modus tragen alle Hunter eines Teams die Teamfarbe. Der Teamchef (Krone) wählt sie über den Farbpunkt am Team.</small></div>`;
  const f=colFree(),B=colBlk(),me_=P()[uid]||{},mine=Number.isInteger(me_.col)?me_.col%12:-1,lock=f.ok.length<PAL.length-B.size;
  return `<div class=pal><h4>Deine Farbe</h4><div class=g>`+PAL.map((c,i)=>{const m=i===mine,tb=B.has(i),ok=m||f.ok.includes(i),n=f.n[i];
    const lab=m?PALN[i]:tb?'Team':!ok?'vergeben':n?(COLN[n+1]||'×'+(n+1)):PALN[i];
    return `<div><b class="${ok?'':'x'} ${m?'o':''}" style="background:${c};color:${PALK[i]}" ${ok&&!m?`onclick="palPick(${i})"`:''} role=button aria-label="${PALN[i]}${ok?'':' (nicht wählbar)'}">${m?letOf(uid):''}</b><span>${lab}</span></div>`}).join('')
    +`</div>${lock?'<small class=mut>Belegte Farben werden erst wieder wählbar, wenn alle Farben gleich oft vergeben sind.</small>':''}</div>`}

// §KOPFGELD Spielmodus „Kopfgeld“ (mode 'bounty', KONZEPT_Kopfgeld.md Teil B): 2–4 Hunter-Teams („Agenturen“) jagen dieselben Hider
// und sammeln Fänge; jedes Team sieht nur sich selbst (Karte, Chat t1–t4, Marker unter tmarks/), Pings für alle gleich. Hider spielen einzeln.
// Grundlage „Untertauchen“ (md() bleibt 'bounty', alle Prüfungen fragen nur nach 'mission'). Teamchef = Mitglied mit frühestem Beitritt (tj),
// darum wird er nicht gespeichert. Teamfarbe: teams/n/col, sonst die erste freie Palettenfarbe; für Hider gesperrt (colBlk).
let tmBusy=0;
const bty=g=>!!(g&&g.s)&&(sa(g)?!!g.s.tm:g.s.mode==='bounty');
const tmN=g=>Math.max(2,Math.min(4,(g&&g.s&&g.s.tN)||2));
const tmOf=k=>{const p=P()[k];return p&&p.role==='hunter'&&G&&bty(G)&&p.tm>=1&&p.tm<=tmN(G)?p.tm:0};
const tmMem=n=>Object.entries(P()).filter(([k,p])=>!p.lf&&p.role==='hunter'&&p.tm===n).sort((a,b)=>(a[1].tj||0)-(b[1].tj||0)||(a[1].j||0)-(b[1].j||0)||(a[0]<b[0]?-1:1));
const tmChef=n=>{const m=tmMem(n);return m.length?m[0][0]:null};
const tmName=(g,n)=>{const x=((g&&g.teams)||{})[n];return (x&&typeof x.name==='string'&&x.name.trim())||'Agentur '+n};
function tmCols(g,teams){const o={},used=new Set(),T=teams||(g&&g.teams)||{},N=tmN(g);
  for(let n=1;n<=N;n++){const c=(T[n]||{}).col;if(Number.isInteger(c)&&c>=0&&c<12&&!used.has(c)){o[n]=c;used.add(c)}}
  for(let n=1;n<=N;n++)if(o[n]==null){const c=PAL.findIndex((_,i)=>!used.has(i));o[n]=c;used.add(c)}
  return o}
async function tmJoin(n){if(!G||G.status!=='lobby')return;try{await db.ref(`games/${code}/players/${uid}`).update({role:'hunter',tm:n,tj:now()})}catch(e){msg('fehler','Beitritt nicht möglich','f')}}
async function tmRename(n){if(tmChef(n)!==uid)return;const v=await dlg({t:'Teamname',x:'Höchstens 20 Zeichen',inp:1,max:20,ph:tmName(G,n),ok:'Speichern'});
  if(v)db.ref(`games/${code}/teams/${n}/name`).set(v.slice(0,20)).catch(()=>msg('fehler','Fehler beim Speichern','f'))}
function tmPalTog(n){ui.tpal=ui.tpal===n?0:n;panel(1)}
function tmColPick(n,i){if(tmChef(n)!==uid)return;const tc=tmCols(G);if(Object.entries(tc).some(([m,c])=>+m!==n&&c===i))return msg('info','Farbe bereits vergeben','f');
  db.ref(`games/${code}/teams/${n}/col`).set(i).then(()=>{ui.tpal=0;panel(1)}).catch(()=>msg('fehler','Fehler beim Speichern','f'))}
// Lobby: Hunter-Spalte als Teamfelder (Beitreten, Teamchef mit Krone, Name und Farbe nur durch den Chef)
function tmLobby(g,host,row){const me_=P()[uid]||{},N=tmN(g),tc=tmCols(g);let h='';
  // Jede Agentur als Karte: Farbstreifen + großes Dreieck in Teamfarbe, Name groß, darunter „n Hunter“ (Chef-Hinweis);
  // Mitglieder eingerückt und kleiner, Beitreten als Knopf in der Karte (Layout vom 21.11., damit Teamnamen sich von Agenten abheben)
  for(let n=1;n<=N;n++){const mem=tmMem(n),ch=mem.length?mem[0][0]:null,mine=me_.role==='hunter'&&me_.tm===n,c=PAL[tc[n]],chef=ch===uid;
    h+=`<div class="tmk2${mine?' me':''}" style="--tc:${c}"><div class=tmh><span class=tmsh>${SHP(true,c)}</span><div class=tmt><b>${esc(tmName(g,n))}</b><small>${mem.length?mem.length+(mem.length===1?' Hunter':' Hunter'):'noch leer'}${chef?' · du bist Teamchef':''}</small></div>`
      +(chef?`<button class=lib onclick="tmRename(${n})" aria-label="Teamname ändern">${ic('edit')}</button><button class="lib tmc" onclick="tmPalTog(${n})" aria-label="Teamfarbe ändern"><i style="background:${c}"></i></button>`:'')+`</div>`
      +(chef&&ui.tpal===n?`<div class="pal tpal"><div class=g>${PAL.map((x,i)=>{const o=Object.entries(tc).some(([m,cc])=>+m!==n&&cc===i),on=tc[n]===i;
        return `<div><b class="${o?'x':''} ${on?'o':''}" style="background:${x}" ${o||on?'':`onclick="tmColPick(${n},${i})"`} role=button aria-label="${PALN[i]}${o?' (anderes Team)':''}"></b><span>${o?'Team':PALN[i]}</span></div>`}).join('')}</div></div>`:'')
      +(mem.length?`<div class=tmm2>${mem.map(([k,p],i)=>row([k,p]).replace(ic('crown'),'').replace(/(<span class=nm>[^<]*<\/span>)/,i===0?`$1<span class=tmk role=img aria-label="Teamchef">${ic('crown')}</span>`:'$1')).join('')}</div>`:'')
      +(mine||me_.w?'':`<button class=tmj onclick="tmJoin(${n})">${me_.role==='hunter'?'Zu diesem Team wechseln':'Beitreten'}</button>`)+`</div>`}
  // Ungleiche Teams (17.12.): das Balancing gleicht nur Hunter gegen Hider aus, nicht Agentur gegen Agentur
  const sz=[];for(let n=1;n<=N;n++)sz.push(tmMem(n).length);if(Math.max(...sz)-Math.min(...sz)>1)h+=`<small class=lnote>Die Teams sind ungleich groß (${sz.join(' · ')}). Für einen fairen Wettstreit möglichst gleich viele Hunter je Team.</small>`;
  return h}
// Lobby-Pflege (jeder Client für sich): Hunter ohne gültiges Team → kleinstes Team; Hider mit Teamfarbe → neue Farbe
function tmCheck(){const g=G,m=P()[uid];if(!g||g.status!=='lobby'||!bty(g)||!m||m.w||rndOn(g))return;
  if(m.role==='hunter'&&!(m.tm>=1&&m.tm<=tmN(g))&&!tmBusy){tmBusy=1;const c=[];for(let n=1;n<=tmN(g);n++)c.push([tmMem(n).length,n]);c.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);tmJoin(c[0][1]).finally(()=>{tmBusy=0})}
  if(m.role==='hider'&&Number.isInteger(m.col)&&colBlk().has(m.col%12))autoCol()}
// Wertung: Fänge je Team (zählt für das Team des meldenden Hunters), Gleichstand → früherer letzter Fang gewinnt
function tmRank(g){const pl=g.players||{},ct=g.catches||{},R0=rs(g),tc=tmCols(g),N=tmN(g),o=[];
  for(let n=1;n<=N;n++){const mem=Object.entries(pl).filter(([k,p])=>p.role==='hunter'&&p.tm===n&&isPl(p));
    const f=Object.entries(ct).filter(([h,c])=>c&&c.status==='done'&&pl[c.hunter]&&pl[c.hunter].tm===n&&((pl[h]||{}).state==='caught'||!!(pl[h]||{}).zt));
    o.push({n,name:tmName(g,n),c:PAL[tc[n]],i:PALK[tc[n]],f:f.length,lt:f.length?Math.max(...f.map(([h,c])=>c.t||0))-R0:null,
      mem:mem.map(([k,p])=>({n:p.name,f:f.filter(([h,c])=>c.hunter===k).length}))})}
  return o.sort((a,b)=>b.f-a.f||(a.lt==null?1e15:a.lt)-(b.lt==null?1e15:b.lt)||a.n-b.n)}
// Endscreen Kopfgeld: Hider einzeln („Du hast gewonnen/verloren“), Hunter-Teams mit Rangliste
function bResHTML(r,mode){const me_=P()[uid]||{},rk=r.tr||[],w=rk.length&&rk[0].f?rk[0]:null,mine=rk.findIndex(x=>x.n===me_.tm);
  // Spielarten: Umgedrehte stehen weiter bei den Hidern („umgedreht“); Aufgaben verpflichtend → die Hider gewinnen gemeinsam, die Rangliste bleibt sichtbar (Manuel 26.12.)
  const hi=r.l.filter(x=>x.r==='hider'||x.z!=null),meR=r.l.find(x=>x.u===uid),free=x=>x.z==null&&(x.s==='alive'||x.s==='safe'),M=!!r.mu&&(r.w==='hider'||r.w==='hunter'),hw=M&&r.w==='hider';
  const xs=x=>free(x)?'frei':x.z!=null?'umgedreht':x.s==='caught'?'gefangen':x.s==='quit'?'aufgegeben':'Signal weg';
  const T=hw?'Hider gewinnen':M&&me_.role==='hider'?'Mission gescheitert':me_.role==='hider'&&meR?(free(meR)?'Du hast gewonnen':'Du hast verloren'):w?esc(w.name)+' gewinnt':'Kein Team gewinnt';
  const sub=M&&me_.role==='hider'?(hw?'Ihr habt die Aufgaben gemeinsam erfüllt':'Nicht alle Aufgaben erfüllt'):me_.role==='hider'&&meR&&meR.by?'Gefangen von '+esc(meR.by)+(meR.bt?' ('+esc(meR.bt)+')':''):me_.role==='hunter'&&mine>=0?(mine===0&&w?'Ihr habt gewonnen':'Ihr seid '+['Erster','Zweiter','Dritter','Vierter'][mine])+' · '+rk[mine].f+(rk[mine].f===1?' Fang':' Fänge'):'';
  const av=x=>`<span class=av style="background:${x.c||'#2c3744'};color:${x.i||'#fff'}">${esc(String(x.n||'?')[0].toUpperCase())}</span>`;
  const tl=rk.map((t,i)=>`<div class=rp><span class=rkn>${i+1}</span><span class=av style="background:${t.c};color:${t.i}">${esc(String(t.name)[0].toUpperCase())}</span><b>${esc(t.name)}</b><small class="${i===0&&t.f?'ok':''}">${t.f}${t.f===1?' Fang':' Fänge'}</small></div>`
    +`<small class=tmm>${t.lt!=null?'zuletzt '+fmt(Math.max(0,t.lt))+' · ':''}${t.mem.map(m=>esc(m.n)+(m.f?' ('+m.f+')':'')).join(', ')||'—'}</small>`).join('');
  const hl=hi.map(x=>`<div class=rp title="${esc(x.n)}${x.bt?' · gefangen von '+esc(x.by||'')+' ('+esc(x.bt)+')':''}">${av(x)}<b>${esc(x.n)}</b><small class="${free(x)?'ok':'bad'}">${xs(x)}</small></div>`).join('');
  const tile=(l,v,s_)=>`<div><small>${l}</small><b>${v}</b><span>${s_}</span></div>`,fr=hi.filter(free).length;
  const rpOk=mode!=='prev'&&RP&&RP.snap,need=rpOk?rpNeed():[],nrp=rpOk?need.filter(k=>RP.got[k]||(k===uid&&RP.own.length)).length:0;
  return `<h2>${T}</h2>${sub?`<p class=rsub>${sub}</p>`:''}`+bfRes(r)+(mode==='prev'?'<small style="display:block;text-align:center">Letzte Runde</small>':'')
    +sbHTML(rk.map((t,i)=>({x:{n:t.name,c:t.c,i:t.i,u:null},h:true,w:i===0&&t.f&&!hw,s:t.f+(t.f===1?' Fang':' Fänge'),c:i===0&&t.f?'ok':'',off:!t.f})),'tm')
    +sbHTML(hi.map(x=>({x,s:xs(x),c:free(x)||hw?'':'bad',off:!free(x)&&!hw})),'sm2')
    +`<div class=rhl>${tile('Hider frei',fr+' / '+hi.length,hw?'Mission erfüllt':M?'Mission gescheitert':fr?'haben gewonnen':'keiner')}${tile('Fänge',hi.filter(x=>x.s==='caught').length,w?esc(w.name)+' vorn':'kein Team')}${r.tk&&r.tk[1]?tile('Aufgaben',r.tk[0]+' / '+r.tk[1],'erledigt'):tile('Teams',rk.length,'Agenturen')}</div>`
    +`<div class=rcols><div><small class=rh>Agenturen</small>${tl}</div><div><small class=rh>Hider</small>${hl}</div></div>`
    +resTail(r,mode)}

// §MARKER Eigene Kartenmarker (mk*, drawMarks)
let MK={},mkL=null,mkSeen=null,mkMode=null,mkTmp=null,mkBusy=0,hidM=new Set();
const MKT={arrow:'ist unterwegs',excl:'hat einen Hider gesichtet',zone:'übernimmt einen Bereich',pin:'hat eine Markierung gesetzt'};
const hkey=()=>'bp_h_'+code+'_'+((G&&G.rn)||0);
function hLoad(){try{hidM=new Set(JSON.parse(LS[hkey()]||'[]'))}catch(e){hidM=new Set()}}
function hSave(){try{LS[hkey()]=JSON.stringify([...hidM])}catch(e){}}
// Ping-Takt. Grundspiel: fest alle s.ping. Zombie: nach jedem Ping neu p = p0·√((H/X)/(H0/X0)), 30 s … 3·p0, auf 10 s gerundet;
// H/X aus der Besetzung zum Zeitpunkt des letzten Pings (Verwandlungszeit zt, Ausscheiden sT) – jeder Client rechnet gleich
// Schneeball-Bremse (Teams + Umdrehen, s.sb; Rechenmodell dev/modell/teams_zombie.py): 0 aus = Ping für alle gleich wie beim Umdrehen ohne Teams,
// 1 = dieselbe Formel je Team mit der eigenen Teamgröße (H = Team inkl. Umgedrehter, H0 = Team beim Start), 2 = dazu fällt nach einem Fang der nächste Ping
// des fangenden Teams aus, solange es größer ist als das kleinste Team (sbCaught). Standard aus (Manuel 26.12.: erst einschalten, wenn Runden es zeigen).
let sbSeen=new Set();
const sbOf=g=>bty(g)&&zmb(g)?(+g.s.sb||0):0;
const sbSize=(pl,n,T)=>Object.values(pl||{}).filter(p=>p&&p.role==='hunter'&&p.tm===n&&!p.w&&(!p.zt||p.zt<T)).length;
function sbCaught(g,pl,n,a,b){const N=tmN(g);return Object.entries(g.catches||{}).some(([h,c])=>{if(!c||c.status!=='done')return false;const q=pl[h]||{},hu=pl[c.hunter]||{},T=q.zt||c.t||0;
  if(hu.tm!==n||!(T>a&&T<=b))return false;const sz=[];for(let k=1;k<=N;k++)sz.push(sbSize(pl,k,T));return sbSize(pl,n,T)>Math.min(...sz)})}
function zIv(g,pl,T,tm){const p0=(g.s.ping||60)*1000,tb=tm&&sbOf(g)>=1;if(!zmb(g)||(!zPg(g)&&!tb))return p0;let H0=0,X0=0,H=0,X=0;
  Object.values(pl||{}).forEach(p=>{if(!p||!p.role||p.w)return;if(p.zt){X0++;if(p.zt<=T){if(!tb||p.tm===tm)H++}else X++}else if(p.role==='hunter'){if(!tb||p.tm===tm){H0++;H++}}else if(p.role==='hider'){X0++;if(!(p.state!=='alive'&&p.sT&&p.sT<=T))X++}});
  if(!H0||!X0||!X)return p0;return Math.max(30000,Math.min(zCap(g)*p0,Math.round(p0*Math.sqrt((H/X)/(H0/X0))/1e4)*1e4))}
function pgK(g,t,pl,tm){const R0=rs(g),p0=(g.s.ping||60)*1000;if(t<R0)return{k:0,at:0,next:R0+p0,iv:p0};
  if(tm&&sbOf(g)>=1){pl=pl||P();const d2=sbOf(g)>=2;let T=R0,k=0,iv=zIv(g,pl,R0,tm),dr=false;for(let i=0;i<2000&&T+iv<=t;i++){const pv=T;T+=iv;k++;dr=d2&&sbCaught(g,pl,tm,pv,T);iv=zIv(g,pl,T,tm)}return{k,at:k>=1?T:0,next:T+iv,iv,drop:dr}}
  if(!zmb(g)){const k=Math.floor((t-R0)/p0);return{k,at:k>=1?R0+k*p0:0,next:R0+(k+1)*p0,iv:p0}}
  pl=pl||P();let T=R0,k=0,iv=zIv(g,pl,R0);for(let i=0;i<2000&&T+iv<=t;i++){T+=iv;k++;iv=zIv(g,pl,T)}return{k,at:k>=1?T:0,next:T+iv,iv}}
const lastPT=()=>pgK(G,now()).at;
const mkB=()=>G&&bty(G)&&tmOf(uid)?'tmarks/'+code+'/'+tmOf(uid):'marks/'+code;
function mkSync(){const g=G,m=(g&&P()[uid])||{},want=!!(g&&code&&g.status==='running'&&m.role==='hunter'),alive=want&&m.state==='alive';
  if(want&&!mkL){mkL=db.ref(mkB());mkSeen=null;hLoad();
    mkL.on('value',sn=>{const v=sn.val()||{};rpMk(v);if(AL.on){const pv=mkSeen||{};Object.keys(v).forEach(id=>{if(!pv[id])lg('mk+',[id,v[id].u,v[id].k,v[id].lat,v[id].lng,v[id].r||null,v[id].x||null])});Object.keys(pv).forEach(id=>{if(!v[id])lg('mk-',id)})}if(mkSeen)Object.entries(v).forEach(([id,x])=>{if(!mkSeen[id]&&x.u!==uid&&now()-x.t<15000&&MKT[x.k]){const q=P()[x.u];note('info',(q?q.name:'Hunter')+' '+MKT[x.k],'p')}});mkSeen=v;MK=v;draw();mkUI()},()=>{})}
  else if(!want&&mkL){mkL.off();mkL=null;MK={};mkSeen=null;if(mkMode)mkCancel()}
  if(alive&&Date.now()>mkBusy){const lp=lastPT();
    Object.entries(MK).forEach(([id,x])=>{if(x.u!==uid||Date.now()<mkBusy)return;
      if((x.k==='excl'&&x.t<lp)||(x.k==='arrow'&&pos&&D(pos,x)<=40)||now()-x.t>6*36e5){mkBusy=Date.now()+2500;db.ref(mkB()+'/'+id).remove().catch(()=>{})}})}
  mkUI(alive)}
function mkUI(al){const g=G,m=(g&&P()[uid])||{};if(al===undefined)al=!!(mkL&&m.state==='alive');
  const b=$('mmbtn');b.style.display='none';if(!al||mkMode)$('mmn').className='';   // Marker nur noch über langes Drücken auf die Karte (mkHold)
  const n=Object.keys(MK).filter(id=>hidM.has(id)).length,c=$('mmc');c.style.display=n&&!mkMode&&mkL?'block':'none';c.textContent=n+' Marker ausgeblendet · Alle einblenden'}
function mkMine(){return [0,1,2].map(i=>uid+'_'+i)}
function mkFree(){return mkMine().find(id=>!MK[id])||null}
function mmTog(){const n=$('mmn');if(n.className==='open'){n.className='';$('mmbtn').setAttribute('aria-expanded','false');return}
  const used=mkMine().filter(id=>MK[id]).length,it=[['arrow','Unterwegs','verschwindet bei 40 m'],['excl','Hider gesichtet','bis zum nächsten Ping'],['zone','Bereich übernehmen','bis du ihn löschst'],['pin','Stecknadel','mit Betreff']];
  n.innerHTML=it.map(([k,a,b])=>`<button onclick="mkStart('${k}')">${shape(k,uid)}<span>${a}<small>${b}</small></span></button>`).join('')+`<small style="padding:6px 10px 2px;color:var(--mut)">${used} von 3 Markern gesetzt</small>`;
  n.className='open';$('mmbtn').setAttribute('aria-expanded','true')}
// Langes Drücken auf die Karte (Hunter, KONZEPT_Design.md: Marker am Finger): Menü mit den vier Markerarten direkt über dem Finger,
// die Wahl setzt den Marker an dieser Stelle (Bereich: danach Größe ziehen, Stecknadel: Betreff).
let MKLL=null;
function mkHold(e){const m=(G&&P()[uid])||{};if(!mkL||m.state!=='alive'||mkMode||SHL.length)return;if(!mkFree()){msg('info','Maximal 3 Marker','f');return}
  MKLL=e.latlng;if(entOn()){const p=e.containerPoint,mr=$('map').getBoundingClientRect(),used=mkMine().filter(id=>MK[id]).length;
    fgMenu([['arrow','Unterwegs'],['excl','Gesichtet'],['zone','Bereich'],['pin','Nadel']].map(([k,a])=>[shape(k,uid),a,()=>mkAt(k)]),mr.left+p.x,mr.top+p.y,-1,'up',used+' von 3 gesetzt');vib(30);return}
  const n=$('mmn'),p=e.containerPoint,it=[['arrow','Unterwegs'],['excl','Gesichtet'],['zone','Bereich'],['pin','Nadel']],used=mkMine().filter(id=>MK[id]).length;
  n.innerHTML=it.map(([k,a])=>`<button onclick="mkAt('${k}')">${shape(k,uid)}<span>${a}</span></button>`).join('')+`<small>${used} von 3 gesetzt</small>`;
  n.className='open fing';const w=n.offsetWidth||300,hh=n.offsetHeight||84;n.style.left=Math.max(8,Math.min(innerWidth-w-8,p.x-w/2))+'px';n.style.top=Math.max(80,p.y-hh-34)+'px';
  const d=$('mmdot');d.style.left=p.x+'px';d.style.top=p.y+'px';d.className='on';vib(30)}
function mkAt(k){mkOff();if(!MKLL)return;mkMode=k;mkUI();mkTap(MKLL)}
function mkOff(){const n=$('mmn');n.className='';n.style.left=n.style.top='';$('mmdot').className=''}
// Langes Drücken: eigene Erkennung (lpOn), weil Touch-Browser/WebView das contextmenu nicht verlässlich schicken; Maus: Rechtsklick
lpOn($('map'),(x,y)=>{const r=$('map').getBoundingClientRect(),p=L.point(x-r.left,y-r.top);mkHold({latlng:map.containerPointToLatLng(p),containerPoint:p})},500,e=>e.pointerType!=='mouse');
map.on('contextmenu',e=>{if(e.originalEvent)e.originalEvent.preventDefault();if(performance.now()<lpEat)return;mkHold(e)});
map.on('movestart click',()=>{if(performance.now()<lpEat)return;if($('mmn').classList.contains('fing'))mkOff();fgOff()});
function mkBar(t,btns){const b=$('mmbar');b.innerHTML=`<span>${t}</span>`+btns;b.style.display='flex'}
function mkStart(k){$('mmn').className='';if(!mkFree())return msg('info','Maximal 3 Marker','f');mkMode=k;mkUI();
  mkBar(k==='zone'?'Tippe auf die Karte, um die Mitte zu setzen':k==='excl'?'Tippe dorthin, wo du den Hider gesehen hast':k==='arrow'?'Tippe auf das Ziel, zu dem du läufst':'Tippe auf die Karte, um die Nadel zu setzen','<button class=g onclick="mkCancel()">Abbrechen</button>')}
function mkCancel(){mkMode=null;if(mkTmp){mkTmp.forEach(x=>map.removeLayer(x));mkTmp=null}map.closePopup();$('mmbar').style.display='none';mkUI()}
function mkPut(o){const id=mkFree();if(!id){msg('info','Maximal 3 Marker','f');return mkCancel()}
  db.ref(mkB()+'/'+id).set(Object.assign({u:uid,t:now()},o)).then(()=>{},()=>msg('fehler','Fehler beim Platzieren','f'));mkCancel()}
async function mkTap(ll){if(mkMode==='oz')return ozTap(ll);const k=mkMode,b={k,lat:+ll.lat.toFixed(6),lng:+ll.lng.toFixed(6)};
  if(k==='arrow')return mkPut(b);
  if(k==='pin'){mkMode='pin-wait';const x=await dlg({t:'Stecknadel',x:'Betreff für die anderen Hunter',inp:1,max:40,ph:'z. B. Eingang gesperrt',ok:'Setzen',no:'Abbrechen'});if(!x)return mkCancel();b.x=x.slice(0,40);return mkPut(b)}
  if(k==='excl'){const hs=Object.entries(P()).filter(([id,p])=>p.role==='hider'&&p.state==='alive');mkTmp=[];mkMode='excl-wait';mkTmp.b=b;
    const html='<b>Welcher Hider?</b>'+hs.map(([id,p])=>`<button onclick="mkExcl('${id}')">${letOf(id)} · ${esc(p.name)}</button>`).join('')+'<button onclick="mkExcl(\'\')">Unbekannt</button>';
    L.popup({className:'bcp',closeButton:false,autoPan:false,maxWidth:220}).setLatLng(ll).setContent(html).openOn(map);return}
  if(k==='zone'){mkMode='zone-size';let r=80;const lat=ll.lat,lng=ll.lng,col=colOf(uid),dl=m=>m/(111320*Math.cos(lat*Math.PI/180));
    const c=L.circle([lat,lng],{radius:r,color:col,weight:2.5,dashArray:'7 6',fillColor:col,fillOpacity:.16,interactive:false}).addTo(map);
    const h=L.marker([lat,lng+dl(r)],{draggable:true,icon:L.divIcon({className:'',html:`<div class=mkh style="border-color:${col}"></div>`,iconSize:[22,22],iconAnchor:[11,11]})}).addTo(map);
    const c0=L.marker([lat,lng],{icon:L.divIcon({className:'mkw zone',html:shape('zone',uid),iconSize:[36,36],iconAnchor:[18,18]}),interactive:false,keyboard:false}).addTo(map);
    h.on('drag',()=>{r=Math.max(30,Math.min(300,map.distance([lat,lng],h.getLatLng())));c.setRadius(r)});
    h.on('dragend',()=>{h.setLatLng([lat,lng+dl(r)])});
    mkTmp=[c,h,c0];mkTmp.get=()=>({lat:+lat.toFixed(6),lng:+lng.toFixed(6),r:Math.round(r)});
    mkBar('Ziehe den Punkt am Rand, um die Größe einzustellen','<button class=g onclick="mkCancel()">Abbrechen</button><button onclick="mkZone()">Fertig</button>')}}
function mkZone(){if(!mkTmp||!mkTmp.get)return;const o=mkTmp.get();mkPut({k:'zone',lat:o.lat,lng:o.lng,r:o.r})}
function mkExcl(h){if(!mkTmp||!mkTmp.b)return;const b=mkTmp.b;if(h)b.h=h;mkPut(b)}
function mkDel(id){map.closePopup();db.ref(mkB()+'/'+id).remove().catch(()=>msg('fehler','Fehler beim Löschen','f'))}
function mkHide(id){map.closePopup();hidM.add(id);hSave();draw();mkUI()}
function mkShowAll(){hidM=new Set();hSave();draw();mkUI()}
function drawMarks(m,t){if(!mkL||m.role!=='hunter')return;const lp=lastPT();
  Object.entries(MK).forEach(([id,x])=>{if(!x||hidM.has(id)||!Number.isFinite(x.lat)||(x.k==='excl'&&x.t<lp))return;
    const own=x.u===uid,ll=[x.lat,x.lng],who=(P()[x.u]||{}).name||'Hunter',col=colOf(x.u),
      btn=own?`<button onclick="mkDel('${id}')">Löschen ✕</button>`:`<button onclick="mkHide('${id}')">Für mich ausblenden</button>`;
    if(x.k==='zone')L.circle(ll,{radius:Math.max(20,Math.min(400,x.r||80)),color:col,weight:2.5,dashArray:'7 6',fillColor:col,fillOpacity:.16,interactive:false}).addTo(lay);
    if(x.k==='arrow'){const o=P()[x.u];if(o&&o.lat)L.polyline([[o.lat,o.lng],ll],{color:col,weight:3,dashArray:'2 8',lineCap:'round',interactive:false}).addTo(lay)}
    const hn=x.h&&P()[x.h]?P()[x.h].name:'';
    const tip=x.k==='arrow'?[who+' · unterwegs','verschwindet bei 40 m',btn]:x.k==='excl'?['Hider gesichtet',who+(hn?' · '+hn:'')+' · bis zum nächsten Ping',btn]:x.k==='zone'?[who+' · Bereich','bis '+(own?'du ihn löschst':who+' ihn löscht'),btn]:[who+' · '+(x.x||'Stecknadel'),'Stecknadel',btn];
    if(['arrow','excl','zone','pin'].includes(x.k))mkr(x.k,ll,'mk'+id,()=>tip,x.u,x.k==='excl'&&x.h&&P()[x.h]?x.h:null)})}

// ===== js/09-lobby-aktionen.js =====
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
// ===== js/10-fang.js =====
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
  // Spielarten: Teams + Umdrehen → der Umgedrehte jagt für das Team, das ihn gefangen hat (Manuel 26.12.)
  const q_=P()[hu]||{};if(G&&bty(G)&&q_.tm){o[`players/${h}/tm`]=q_.tm;o[`players/${h}/tj`]=t}
  o[`ev/${h}_c`]={t,x:(G&&sa(G)?(p.name||'?')+' wurde von '+(q_.name||'einem Hunter')+' umgedreht'+(bty(G)&&q_.tm?' und jagt jetzt für '+tmName(G,q_.tm):''):(p.name||'?')+' wurde von '+(q_.name||'einem Zombie')+' infiziert').slice(0,100),u:h};return o}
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
    if(!ZV.in){ZV.ph='out';if(was){lg('zr',[Math.round(d)]);msg('zombie','Verwandlung abgebrochen: Kehre zum Fangort zurück!');vib([200,100,200])}ZV.st=t}
    else{if(!was)msg('zombie','Verwandlung neu gestartet');ZV.ph='in'}}
  const rem=Math.max(0,zDur(g)-(t-ZV.st));ZV.rem=rem;
  try{LS[zKey()]=JSON.stringify(ZV)}catch(e){}
  const e=$('zcd');if(e)e.textContent=ZV.ph==='out'?fmt(zDur(g)):fmt(rem);
  if(ZV.ph==='in'&&rem<=0&&!ZV.done){ZV.done=1;db.ref(`games/${code}/players/${uid}/zd`).set(now()).then(()=>{msg('zombie','Verwandlung abgeschlossen');vib(400)}).catch(()=>{ZV.done=0})}}
function no(){db.ref(`games/${code}/catches/${uid}/status`).set('denied')}
// Fang-Alarm (Variante 7A): Vollbild beim Hider, solange eine Fangmeldung offen ist; nach 30 s gilt der Fang
let faK=null;
function faSync(g,m,t){let e=$('fa');const c=(g&&g.status==='running'&&m&&m.role==='hider'&&m.state==='alive'&&(g.catches||{})[uid])||null,hq=c&&P()[c.hunter],on=!!(c&&c.status==='pending'&&hq&&hq.state==='alive');
  if(!on){if(e)e.classList.remove('on');faK=null;return}
  if(!e){e=document.createElement('div');e.id='fa';e.setAttribute('role','alertdialog');e.setAttribute('aria-modal','true');document.body.appendChild(e)}
  const rem=Math.max(0,Math.ceil((30000-(t-c.t))/1000)),k=c.hunter+'_'+c.t;
  if(faK!==k){faK=k;if(!fxOn())vib([400,150,400,150,400]);
    e.innerHTML=`<div class=fb><div class=fe>FANGMELDUNG</div><div class=fr><div></div></div><div class=ft>${esc(hq.name||'Ein '+HN(g))} meldet,<br>dich gefangen zu haben</div><div class=fs>Antworte ehrlich. Gilt automatisch nach 30 s.</div><div class=row><button class=fy onclick="ok()">Ja, erwischt</button><button class=g onclick="no()">Nein</button></div></div>`;if(fxOn())rwAlarm(e)}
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
    FSH={k:f.h+'_'+f.t,h:f.h,t0:f.t,ok:!why,a:0,done:0};fsSave();try{rpInit();if(!RP.fz.some(e=>e[0]===f.t))RP.fz.push([f.t,why?0:1]);rpKeep()}catch(e){}lg('fsh',{h:f.h,d,ok:!why,why});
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
    e.innerHTML=`<div class=fb><div class=fe>FESTGESETZT</div><div class=fr><div></div></div><div class=ft>Enttarnt!<br>Bleib stehen</div><div class=who><span class=av style="background:${colOf(H.h)};color:${inkOf(H.h)}">${esc(String(q.name||'?')[0].toUpperCase())}</span><b>${esc(q.name||'Ein '+HN(G))} hat dich im Visier</b></div><button class=fy onclick="fsStand()">Ich bleibe stehen</button></div>`;document.body.appendChild(e);if(fxOn())rwFix(e)}
  e.querySelector('.fr').style.setProperty('--p',(rem/T*100).toFixed(1)+'%');e.querySelector('.fr>div').textContent=rem}
// Alarm: Vibration (Android) bzw. Ton (iPhone), jede Sekunde neu bis „Ich bleibe stehen“
function fsAudio(){try{if(!fsAud){const C=window.AudioContext||window.webkitAudioContext;if(C)fsAud=new C()}if(fsAud&&fsAud.state==='suspended')fsAud.resume()}catch(e){}}
document.addEventListener('pointerdown',()=>{if(fsOn(G))fsAudio()},{passive:true});
function fsAlarm(on){if(!on){if(fsAK){fsAK=0;try{vib(0)}catch(e){}}return}
  const n=Date.now();if(n-fsAK<950)return;const first=!fsAK;fsAK=n;
  if(first&&(document.hidden||window.bcHidden))msg('fang','Festgesetzt! Bleib stehen','a');
  let v=false;try{v=fxOn()?hap('fix'):vib([600,400])}catch(e){}
  if(!v){fsAudio();try{if(fsAud){const o=fsAud.createOscillator(),gn=fsAud.createGain(),c=fsAud.currentTime;o.type='square';o.frequency.value=880;gn.gain.setValueAtTime(.0001,c);gn.gain.exponentialRampToValueAtTime(.25,c+.02);gn.gain.setValueAtTime(.25,c+.25);gn.gain.exponentialRampToValueAtTime(.0001,c+.45);o.connect(gn).connect(fsAud.destination);o.start(c);o.stop(c+.5)}}catch(e){}}}
// Ping-Ausfall nach missglücktem Fang: der erste Ping nach Ende der Immunität (pS = dessen Zeitpunkt)
const fsSkip=(p,at)=>!!(p&&p.pS)&&Math.abs(p.pS-at)<3000;
// Panel-Teile

// ===== js/11-aufgaben.js =====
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
// ===== js/12-lagebericht.js =====
// §LAGEBERICHT Log der Runde (KONZEPT_Log.md, Manuels Wahl: Seitenleiste C). Verlauf = eigene Meldungen (Toast-Historie, lokal in LS
// blog_<code>_<rn>) + Abgleich mit Meldungen an alle (G.ev); Lage = Restzeit/Zone/Ping + Teams/Hider aus players/catches. Keine DB-Änderung.
// Nicht ins Log: Bedien-Rückmeldungen (Stufe f), Chat. Gleiche Meldung binnen 90 s → „×n“. Ping-Einträge speichern die Positionen (letzte 30).
// Ins Protokoll kommt, was msg() mit Stufe a/h/p meldet (Rückmeldungen 'f' nicht); die Art steht im Eintrag (e.a).
let BL=null,blRef=null,blOpen=false,blTab='v',blF='all',blShowL=null;
const blKey=()=>code&&G?'blog_'+code+'_'+(G.rn||0):null;
function blLoad(){const k=blKey();if(!k)return null;if(BL&&BL.k===k)return BL;
  try{Object.keys(LS).forEach(x=>{if(x.startsWith('blog_')&&x!==k)LS.removeItem(x)})}catch(e){}   // alte Runden weg
  let o=null;try{o=JSON.parse(LS[k]||'null')}catch(e){}BL={k,a:(o&&o.a)||[],seen:(o&&o.seen)||0};return BL}
function blSave(){if(BL)try{LS[BL.k]=JSON.stringify({a:BL.a,seen:BL.seen})}catch(e){}}
function blAdd(m,t,ref,a){if(!G||RV||!code||(G.status!=='running'&&G.status!=='over'))return;const b=blLoad();if(!b)return;t=t||now();
  const x=String(m).replace(/^📡\s*/,''),l=b.a[0];
  if(l&&l.x===x&&t-l.t<90000&&!ref){l.n=(l.n||1)+1;l.t=t}
  else{b.a.unshift(Object.assign({t,x,a:a||'info'},ref?{r:ref}:{}));b.a.sort((p,q)=>q.t-p.t);if(b.a.length>300)b.a.length=300;let pc=0;b.a.forEach(e=>{if(e.r&&e.r.p&&++pc>30)delete e.r})}
  blSave();blSync();if(blOpen&&blTab==='v')blRender()}
// Meldungen an alle, die man verpasst hat (offline), mit echter Zeit nachtragen
function blFill(){const b=blLoad();if(!b||!G)return;let ch=0;
  Object.entries(G.ev||{}).forEach(([k,e])=>{if(!e||typeof e.x!=='string'||e.u===uid||!(e.t>=G.startAt))return;
    if(b.a.some(a=>a.x===e.x&&Math.abs(a.t-e.t)<60000))return;b.a.push({t:e.t,x:e.x,a:evArt(k)[0]});ch=1});
  if(ch){b.a.sort((p,q)=>q.t-p.t);if(b.a.length>300)b.a.length=300;blSave()}}
function blSync(){const b=$('lgk');if(!b)return;const on=!!(G&&code&&!RV&&(G.status==='running'||G.status==='over'));b.style.display=on?'grid':'none';
  if(!on){if(blOpen)blClose();if(blShowL)blClear();return}
  if(!b.firstChild)b.innerHTML=ic('list')+'<i></i>';const bl=blLoad();b.classList.toggle('new',!!bl&&!blOpen&&bl.a.some(e=>e.t>bl.seen))}
function blToggle(){blOpen?blClose():blOpenF()}
function blOpenF(){if(chOpen)chToggle(false);blClear();blFill();blOpen=true;blRender();const b=blLoad();if(b){b.seen=now();blSave()}blSync()}
function blClose(){if(!blOpen)return;blOpen=false;shClose('blg');const b=blLoad();if(b){b.seen=now();blSave()}blSync()}
const blCat=e=>{const c=MART[e.a]||MART.info;return{c:c[0],i:c[1]}},blTm=t=>{const d=t-rs(G);return(d<0?'−':'')+fmt(Math.abs(d))};
// was ein Eintrag beim Antippen zeigt: Ping-Positionen, Fangort, bekannter Ort (Terminal, eigenes Safehouse)
function blAct(e){if(e.r&&e.r.p&&e.r.p.length)return'Karte';const c=blCat(e);
  if(c.i==='catch'&&blCatch(e))return'zeigen';if(blLoc(e))return'zeigen';return''}
function blCatch(e){let best=null,bd=9e9;Object.entries(G.catches||{}).forEach(([h,c])=>{if(!c||c.status!=='done'||c.lat==null)return;const d=Math.abs((c.t||0)-e.t);if(d<bd&&d<90000){bd=d;best=[h,c]}});return best}
function blLoc(e){const T=G.tasks||{},m=P()[uid]||{},hi=m.role==='hider'||m.role==='spec';
  if(/Terminal|hackt|gehackt/.test(e.x)&&T.hk&&T.hk.loc)return[T.hk.loc.lat,T.hk.loc.lng];
  if(hi&&/Safehouse/.test(e.x)&&T.sh&&T.sh.loc)return[T.sh.loc.lat,T.sh.loc.lng];return null}
// Lagebericht = ein Blatt: Reiter Verlauf (Protokoll), Lage (Werte, Wertung, Hider, Briefing erneut), Legende. Unten die Ausgänge:
// Hider „Aufgeben“, Host „Runde beenden“ (Manuel 18.12.), jeweils mit Rückfrage.
function blRender(){if(!blOpen||!G)return;const b=blLoad()||{a:[]},m=P()[uid]||{},run=G.status==='running';
  let h=`<div class=tabs role=tablist>${[['v','Verlauf'],['l','Lage'],['g','Legende']].map(([k,l])=>`<button role=tab class="${blTab===k?'on':''}" onclick="blTab='${k}';blRender()">${l}</button>`).join('')}</div>`;
  if(blTab==='v'){const F=[['all','Alle',''],['catch','Fang','catch'],['ping','Ping','ping'],['extra','Boni','extra'],['box','Aufgaben','box']];
    if(entOn())blF='all';h+=(entOn()?'':`<div class=blf>${F.map(([k,l,i])=>`<button class="${blF===k?'on':''}" onclick="blF='${k}';blRender()">${i?ic(i):''}${l}</button>`).join('')}</div>`)+`<div class=bll>`;
    const a=b.a.filter(e=>blF==='all'||blCat(e).i===blF);
    h+=a.length?a.map(e=>{const c=blCat(e),ac=blAct(e),i=b.a.indexOf(e);
      return`<div class="blr${ac?' tap':''}" style="--c:${c.c}"${ac?` role=button onclick="blGo(${i})"`:''}><span class=t>${blTm(e.t)}</span>${ic(c.i)}<span class=x>${esc(zx(e.x))}${e.n>1?` <small>×${e.n}</small>`:''}</span>${ac?`<span class=go>${ac}</span>`:''}</div>`}).join('')
      :`<p class=sub>${b.a.length?'Keine Einträge in dieser Auswahl.':'Noch keine Meldungen in dieser Runde.'}</p>`;
    h+='</div>'}
  else if(blTab==='l')h+=`<div class=bls id=blS></div>`+blLage()+(run&&m.role&&!isSpec(m)&&!klOn()?`<button class=bfrow onclick="bfShow(1)">${ic('flag')}Briefing erneut lesen</button>`:'');
  else h+=lgHTML();
  const bfk=run&&m.role&&!isSpec(m)&&klOn()?`<button class="btn sec" onclick="bfShow(1)">${ic('dos')}Briefing</button>`:'';   // Manuel 24.12.: eine Reihe unten, eigenes Symbol
  const f0=run&&m.role&&!isSpec(m)?(m.role==='hider'&&m.state==='alive'?`<button class="btn txt bad" onclick="giveUp()">${ic('flag')}Aufgeben</button>`:'')+(G.host===uid?`<button class="btn txt bad" onclick="endNow()">${ic('x')}Runde beenden</button>`:''):'';
  const f=bfk?`<div class="two blft">${bfk}${f0.replace(/btn txt bad/g,'btn sec bad')}</div>`:f0;   // Feinschliff 18: klar als Aktion
  shOpen({id:'blg',t:'Lagebericht',ic:'list',h,f,cls:'full',close:()=>{if(blOpen)blClose()}});if(blTab==='l')blStats()}
function blStats(){const el=$('blS');if(!el||!G)return;const g=G,t=now(),R0=rs(g);let v;
  if(g.status==='over')v=[['Restzeit','vorbei'],['Zone',Math.round(Rad(g,g.end||t))+' m'],['Verkleinerung','–'],['Ping','–']];
  else if(t<R0)v=[['Headstart','noch '+fmt(R0-t)],['Zone',Math.round(g.s.r0)+' m'],['Verkleinerung','–'],['Ping','–']];
  else{const el_=t-R0,nextS=g.s.shrink*6e4-el_%(g.s.shrink*6e4),rz=Rad(g,t),dz=Math.round(rz-Rad(g,t+nextS+500)),pk=pgK(g,t,null,(P()[uid]||{}).role==='hunter'?(P()[uid]||{}).tm:0);
    v=[['Restzeit',fmt(g.s.dur*6e4-el_)],['Zone',Math.round(rz)+' m'],['Verkleinerung',rz>g.s.rMin&&dz>0?'in '+fmt(nextS):'Endgröße'],['Ping','in '+fmt(pk.next-t)]]}
  el.innerHTML=v.map(([l,x])=>`<div><small>${l}</small><b>${x}</b></div>`).join('')}
function blLage(){const g=G,pl=g.players||{},m=pl[uid]||{},R0=rs(g),ct=g.catches||{},tm=x=>x==null?'–':fmt(Math.max(0,x)),
    tri=c=>`<svg class=tri viewBox="0 0 12 11" aria-hidden=true><path d="M6 1.2L11 10H1Z" fill="${c}" stroke="#fff" stroke-width=".9" stroke-linejoin=round /></svg>`,
    dot=c=>`<span class=ci style="background:${c}"></span>`,hu=Object.entries(pl).filter(([k,p])=>p.role==='hunter'&&isPl(p)),
    me=m.role,all=me==='spec'||(me==='hider'&&m.state!=='alive');
  let h='';
  if(bty(g)){h+=`<h4><span>Agenturen</span><span>Fänge</span></h4>`+tmRank(g).map(r=>`<div class="q${me==='hunter'&&m.tm===r.n?' me':''}">${tri(r.c)}<span class=n>${esc(r.name)}</span><small>${r.lt!=null?'letzter '+tm(r.lt):''}</small><span class=v>${r.f}</span></div>`).join('')}
  else if(zmb(g)){const zs=hu.map(([k,p])=>[k,p,Object.values(pl).filter(q=>q.zb===k).length]).sort((a,b)=>b[2]-a[2]);
    h+=me==='hider'&&!all?`<h4><span>${HNP(g)}</span><span>${zs.length}</span></h4>`:`<h4><span>${HNP(g)}</span><span>${zth(g)?'Infektionen':'Umgedreht'}</span></h4>`+zs.map(([k,p,n])=>`<div class="q${k===uid?' me':''}">${tri(colOf(k))}<span class=n>${esc(p.name||'?')}</span><span class=v>${n}</span></div>`).join('')}
  else{const n=k=>Object.values(ct).filter(c=>c&&c.status==='done'&&c.hunter===k).length;
    h+=me==='hider'&&!all?`<h4><span>${HNP(g)}</span><span>${hu.length}</span></h4>`:`<h4><span>${HNP(g)}</span><span>Fänge</span></h4>`+hu.map(([k,p])=>`<div class="q${k===uid?' me':''}">${tri(colOf(k))}<span class=n>${esc(p.name||'?')}</span><span class=v>${n(k)}</span></div>`).join('')}
  const X=Object.entries(pl).filter(([k,p])=>isPl(p)&&(p.role==='hider'||p.zt)),fr=X.filter(([k,p])=>p.role==='hider'&&p.state==='alive').length;
  const st=(k,p)=>{if(p.zt)return(zth(g)?'infiziert · ':'umgedreht · ')+tm(p.zt-R0);const c=ct[k];
    if(p.state==='caught'&&c){const by=pl[c.hunter];return(by?esc(by.name)+' · ':'')+tm((c.t||p.sT||0)-R0)}
    return{alive:'frei',safe:'in Sicherheit',dq:'disqualifiziert',quit:'aufgegeben',caught:'gefangen'}[p.state]||esc(p.state||'')};
  X.sort((a,b)=>(a[1].state==='alive'&&a[1].role==='hider'?0:1)-(b[1].state==='alive'&&b[1].role==='hider'?0:1)||String(a[1].name).localeCompare(b[1].name));
  h+=`<h4><span>Hider</span><span>${fr} / ${X.length} frei</span></h4>`+X.map(([k,p])=>{const out=!(p.role==='hider'&&p.state==='alive');
    return`<div class="q${out?' out':''}${k===uid?' me':''}">${dot(colOf(k))}<span class=n>${esc(p.name||'?')}</span><small>${st(k,p)}</small></div>`}).join('');
  return h}
function blClear(){if(blShowL){map.removeLayer(blShowL);blShowL=null}}
function blGo(i){const b=blLoad();const e=b&&b.a[i];if(!e)return;blClose();blClear();const L_=blShowL=L.layerGroup().addTo(map);let pts=[];
  if(e.r&&e.r.p&&e.r.p.length){e.r.p.forEach(([k,la,ln])=>{pts.push([la,ln]);L.marker([la,ln],{icon:L.divIcon({className:'mkw',html:shape('ping',k),iconSize:[36,36],iconAnchor:[18,18]}),zIndexOffset:2500,interactive:false}).addTo(L_)});
    L.marker(pts[0],{icon:L.divIcon({className:'',html:`<div class=blpt>${ic('ping')}Ping von ${blTm(e.t)}</div>`,iconSize:[0,0]}),interactive:false,zIndexOffset:2600}).addTo(L_)}
  else{const c=blCatch(e);const p=c?[c[1].lat,c[1].lng]:blLoc(e);if(!p){blClear();return}pts=[p];
    if(c)L.marker(p,{icon:L.divIcon({className:'mkw',html:shape('catch',c[0]),iconSize:[36,36],iconAnchor:[18,18]}),zIndexOffset:2500,interactive:false}).addTo(L_)}
  if(pts.length>1)map.fitBounds(L.latLngBounds(pts).pad(.3),{maxZoom:17});else map.setView(pts[0],Math.max(map.getZoom(),17));}
// ===== js/13-informanten.js =====
// §INFORMANTEN Kopfgeld (KONZEPT_Informanten.md): Informanten tauchen zu zufälligen Zeiten (20–80 %) in der Zone auf, nur Hunter/Zuschauer sehen sie.
// Daten in eigener Wurzel inf/<code>/<n> = {t, lat, lng, by, tm, at, b ('ab'|'st'), u (Einsatz), tg (Ziel-Team)} – Hider dürfen sie nicht lesen (Regel).
// Wer zuerst in 30 m bestätigt (Regel: by nur einmal), wählt Abhören (eigenes Team sieht ½ Ping-Intervall alle anderen Teams) oder
// Störsender (nächster regulärer Ping des Ziel-Teams kommt ½ Intervall später; mehrere Störsender verzögern aufeinanderfolgende Pings).
let INF={},infRef=null,infCode=null,infSeen={},infBusy=0,infJK=0;
const infOn=g=>!!(g&&bty(g)&&g.s.inf!==false),INFR=30;
function infSync(){const g=G,m=g&&P()[uid];const want=infOn(g)&&g.status!=='lobby'&&m&&(m.role==='hunter'||m.role==='spec')?code:null;
  if(want===infCode)return;if(infRef){infRef.off();infRef=null}INF={};infSeen={};infCode=want;if(!want)return;
  infRef=db.ref('inf/'+want);infRef.on('value',sn=>{const v=sn.val()||{};infNote(v);INF=v;if(G){draw();panel()}},()=>{})}
// Meldungen nur lokal bei Huntern: aufgetaucht / getroffen / Funk gestört / Abhören
function infNote(v){const m=P()[uid]||{};Object.entries(v).forEach(([n,x])=>{const o=infSeen[n]||{};
  if(x.lat!=null&&o.lat==null&&infSeen._init)msg('info','Ein Informant ist aufgetaucht');
  if(x.by&&!o.by&&infSeen._init)msg('info',x.by===uid?'Informant getroffen':tmName(G,x.tm)+' hat den Informanten getroffen',x.by===uid?'h':'p');
  if(x.u&&!o.u&&infSeen._init&&x.tm===m.tm&&x.b==='ab'&&x.by!==uid)msg('bonus','Abhören gestartet');
  infSeen[n]=Object.assign({},x)});infSeen._init=1}
// Zeitpunkte beim Start (Host): 20–80 % der Spielzeit, Mindestabstand 0,8·T/(N+1), notfalls kleiner
async function infPlan(g,startAt){const s=g.s,N=Math.max(1,Math.min(5,s.infN||1)),T=s.dur*6e4,R0=startAt+(s.head||0)*6e4,a=R0+.2*T,b=R0+.8*T;
  let d=.8*T/(N+1);if((N-1)*d>b-a)d=(b-a)/Math.max(1,N-1);
  const fr=(b-a)-(N-1)*d,xs=Array.from({length:N},()=>Math.random()*fr).sort((p,q)=>p-q),o={};
  xs.forEach((x,i)=>o[i+1]={t:Math.round(a+x+i*d)});lg('inf-plan',o);return db.ref('inf/'+code).set(o)}
// Ort beim Erscheinen: Kandidaten wie Aufgaben (mkPts) in der aktuellen Zone; am weitesten von offenen Informanten (mind. 0,4·R), mind. 50 m zu Aufgaben/Terminal
async function infPlace(g,n,t){if(infBusy)return;infBusy=1;try{const R=Rad(g,t),c=g.c,pp=await mkPts(c,R*.95,8),op=Object.values(INF).filter(x=>x.lat!=null&&!x.by).map(x=>({lat:x.lat,lng:x.lng}));
    const T=g.tasks||{},av=[];Object.values(T).forEach(k=>{const l=k&&(k.loc||(k.lat!=null?k:null));if(l&&l.lat!=null)av.push(l)});
    const hz=T.hk&&T.hk.loc?{l:T.hk.loc,r:(g.s.hkZ||0)}:null;
    let c2=pp.pts.filter(p=>av.every(q=>D(p,q)>=50)&&(!hz||D(p,hz.l)>=hz.r+50));if(!c2.length)c2=pp.pts;
    const sc=p=>op.length?Math.min(...op.map(q=>D(p,q))):0;let best=c2.find(p=>sc(p)>=.4*R)?c2.filter(p=>sc(p)>=.4*R):c2;best=best.sort((p,q)=>sc(q)-sc(p))[0];
    if(!best)return;lg('inf-loc',[n,best.lat,best.lng,pp.pts.length,sc(best)]);
    await db.ref(`inf/${code}/${n}`).update({lat:+best.lat.toFixed(6),lng:+best.lng.toFixed(6)})}catch(e){}finally{infBusy=0}}
function infTick(g,t){if(!infOn(g)||g.status!=='running')return;const m=P()[uid]||{};if(m.role!=='hunter')return;
  Object.entries(INF).forEach(([n,x])=>{if(x&&x.t&&t>=x.t&&x.lat==null)infPlace(g,n,t)})}
const infGo=n=>{const x=INF[n];if(x&&map)map.flyTo([x.lat,x.lng],Math.max(map.getZoom(),17),{duration:.8})};
const infOpen=()=>Object.entries(INF).filter(([n,x])=>x&&x.lat!=null&&!x.by);
const infNear=()=>pos?infOpen().filter(([n,x])=>D(pos,x)<=INFR):[];
const infMine=()=>Object.entries(INF).filter(([n,x])=>x&&x.by===uid);
// Wirkung: Abhören fürs Team aktiv? Störsender-Verzögerung für einen regulären Ping (Zeit at) des eigenen Teams
function infAb(g,t,tm){const iv=pgK(g,t,null,tm).iv;return Object.values(INF).some(x=>x&&x.b==='ab'&&x.u&&x.tm===tm&&t>=x.u&&t<x.u+iv/2)}
function infJam(g,at,tm){if(!at||!tm)return 0;const R0=rs(g),iv=(g.s.ping||60)*1000,js=Object.values(INF).filter(x=>x&&x.b==='st'&&x.u&&x.tg===tm).map(x=>x.u).sort((a,b)=>a-b),used=new Set();
  for(const u of js){let k=Math.floor((u-R0)/iv)+1;while(used.has(k))k++;used.add(k)}return used.has(Math.round((at-R0)/iv))?Math.round(iv/2):0}
async function infClaim(n){const g=G,m=P()[uid]||{},x=INF[n];if(!x||x.by||!pos||D(pos,x)>INFR)return msg('info','Zu weit weg','f');
  const w={by:uid,tm:m.tm,at:now()};try{await db.ref(`inf/${code}/${n}`).update(w);lg('inf-claim',n);INF[n]=Object.assign({},INF[n],w);gdShow('ib:'+n)}catch(e){setTimeout(()=>{const y=INF[n]||{};msg('info',y.tm?tmName(G,y.tm)+' war schneller':'Ein anderes Team war schneller')},800)}}
async function infPick(n,b){try{await db.ref(`inf/${code}/${n}/b`).set(b);lg('inf-pick',[n,b]);INF[n]=Object.assign({},INF[n],{b});gdShow('ib:'+n)}catch(e){msg('fehler','Fehler','f')}}
async function infUse(n,tg){const x=INF[n];if(!x||x.by!==uid||!x.b||x.u)return;const u={u:now()};if(x.b==='st'){if(!tg)return;u.tg=tg}
  try{await db.ref(`inf/${code}/${n}`).update(u);lg('inf-use',[n,x.b,tg||null]);gdClose();
    msg('bonus',x.b==='ab'?'Abhören gestartet':'Störsender aktiviert')}catch(e){msg('fehler','Fehler','f')}}
// HUD: nächster Ping des eigenen Teams inkl. Störsender-Verzögerung
function infNextP(g,t,pk,m){if(!infOn(g)||m.role!=='hunter')return pk.next-t;const d0=infJam(g,pk.at,m.tm);if(d0&&t<pk.at+d0)return pk.at+d0-t;return pk.next+infJam(g,pk.next,m.tm)-t}
// Panel (Hunter): Informant in der Nähe, eigener Informanten-Bonus, laufendes Abhören des Teams
const INFB={ab:['ear','Abhören',g=>`Dein Team sieht ${fmt(infIv(g)/2)} lang die Live-Standorte aller Hunter der anderen Agenturen. Die merken nichts.`],
  st:['jam','Störsender',g=>`Der nächste reguläre Ping eines Teams deiner Wahl kommt ${fmt(infIv(g)/2)} später. Das Team sieht die Störung, aber nicht, von wem.`]};
const infIv=g=>(g.s.ping||60)*1000;
function infItems(g,t){const m=P()[uid]||{},o=[];if(m.role!=='hunter'||m.state!=='alive')return o;
  {const nr=infNear().map(([n])=>n);infOpen().forEach(([n])=>o.push(nr.includes(n)?{dk:'if:'+n,i:'inf',n:'Informant',s:'treffen',tri:1,nw:1}:{dk:'if:'+n,i:'inf',n:'Informant',s:'auf der Karte',tri:1,off:1}))}   // schon sichtbar, bevor man dort ist (Manuel 19.12.)
  infMine().forEach(([n,x])=>{if(!x.b)o.push({dk:'ib:'+n,i:'inf',n:'Informant',s:'Bonus wählen',tri:1,nw:1});else if(!x.u)o.push({dk:'ib:'+n,i:INFB[x.b][0],n:INFB[x.b][1],s:'bereit',tri:1})});
  Object.entries(INF).forEach(([n,x])=>{if(x&&x.b==='ab'&&x.u&&x.tm===m.tm&&t<x.u+infIv(g)/2)o.push({dk:'ia:'+n,i:'ear',n:'Abhören',s:cdT(x.u+infIv(g)/2,'läuft '),tri:1,run:1})});
  return o}
function infGd(g,t,kind,n){const x=INF[n],m=P()[uid]||{};if(!x)return null;const cl=`<button class=g onclick="gdClose()">Schließen</button>`;
  if(kind==='if'){if(x.by||!infOpen().some(([q])=>q===n))return null;
    if(!infNear().some(([q])=>q===n))return gdHead('inf','Informant',pos?'noch '+gDis(Math.max(0,Math.round(D(pos,x))-INFR)):'auf der Karte',1)+`<p>Ein Informant wartet auf der Karte. Das Team, das zuerst bei ihm ist (${INFR} m), bekommt <b>Abhören</b> oder <b>Störsender</b>.</p><div class=row><button class=g onclick="gdClose();infGo('${n}')">Auf der Karte zeigen</button>${cl}</div>`;
    return gdHead('inf','Informant','Wer zuerst bestätigt, bekommt ihn',1)+`<p>Der Informant verkauft Wissen über die Konkurrenz. Danach wählst du <b>Abhören</b> oder <b>Störsender</b>.</p><div class=row><button class=g onclick="gdClose()">Später</button><button class=guse onclick="infClaim('${n}')">Informant treffen</button></div>`}
  if(kind==='ia'){if(!(x.b==='ab'&&x.u&&t<x.u+infIv(g)/2))return null;return gdHead('ear','Abhören',cdT(x.u+infIv(g)/2,'läuft noch '),1)+`<p>${x.by===uid?'Du hörst':esc((P()[x.by]||{}).name||'Dein Team')+' hört'} ab: Die Hunter der anderen Agenturen sind auf der Karte zu sehen.</p>`+cl}
  if(x.by!==uid||x.u)return null;
  const opt=b=>`<button class=gopt onclick="infPick('${n}','${b}')"><span class="gci tri">${GTRI}${ic(INFB[b][0])}</span><span><b>${INFB[b][1]}</b><small>${INFB[b][2](g)}</small></span></button>`;
  if(!x.b)return gdHead('inf','Informant getroffen','Wähle deinen Bonus',1)+opt('ab')+opt('st')+`<button class=g onclick="gdClose()">Später</button>`;
  const B=INFB[x.b];let b=gdHead(B[0],B[1],'Informant · bereit',1)+`<p>${B[2](g)}</p>`;
  if(x.b==='ab')return b+`<div class=row><button class=g onclick="gdClose()">Später</button><button class=guse onclick="infUse('${n}')">Jetzt einsetzen</button></div>`;
  const ts=Array.from({length:tmN(g)},(_,i)=>i+1).filter(k=>k!==m.tm&&tmMem(k).length);
  return b+`<p>Welches Team störst du?</p>`+ts.map(k=>`<button class=g onclick="infUse('${n}',${k})"><span class=tdot style="background:${PAL[tmCols(g)[k]]||'#888'}"></span> ${esc(tmName(g,k))}</button>`).join('')+`<button class=g onclick="gdClose()">Später</button>`}
// ===== js/14-chat.js =====
// §CHAT
// Chat: in der Lobby ein Kanal „all“ für alle (keine Privatnachrichten, Rolle neben dem Namen, bei Auslosen ohne Rolle);
// ab Spielstart Teamkanal, private Nachrichten innerhalb des Teams; Ausgeschiedene lesen alles und schreiben nur in "out"
let chSet='',chRefs={},chCur=null,chOpen=false,chUnread=0,chSince=0,dmUn={},chLastDm=null;
const chName={get hunter(){return HNP(G)},hider:'Hider',out:'Ausgeschieden',all:'Alle',get t1(){return tmName(G,1)},get t2(){return tmName(G,2)},get t3(){return tmName(G,3)},get t4(){return tmName(G,4)}};
const chTeam=m=>m&&m.role==='hunter'&&G&&bty(G)&&m.tm?'t'+m.tm:null;   // Kopfgeld: Kanal des Teams
const chLobby=()=>!!G&&G.status==='lobby';
const pairKey=u=>[uid,u].sort().join('_');
const mates=()=>{const m=P()[uid];return m&&m.role&&!isSpec(m)&&!chLobby()?Object.keys(P()).filter(k=>k!==uid&&P()[k].role===m.role&&(!chTeam(m)||P()[k].tm===m.tm)).sort():[]};
function chChans(){const m=P()[uid];if(!m||!m.role)return[];if(chLobby())return['all'];if(isSpec(m))return bty(G)?['out','hider'].concat(Array.from({length:tmN(G)},(_,i)=>'t'+(i+1))):['out','hider','hunter'];return[chTeam(m)||m.role]}
const isDm=c=>!!c&&c.startsWith('dm:');
const chCanWrite=ch=>{const m=P()[uid]||{};if(ch==='all')return chLobby();return isSpec(m)?ch==='out':(isDm(ch)||ch===(chTeam(m)||m.role))};
function chBadge(){const b=$('cbn');b.textContent=chUnread;b.style.display=chUnread?'inline-block':'none'}
function chShow(ch){chCur=ch;document.querySelectorAll('#chm .chc').forEach(e=>e.classList.toggle('on',e.dataset.ch===ch));
  if(isDm(ch)){chLastDm=ch.slice(3);chUnread=Math.max(0,chUnread-(dmUn[chLastDm]||0));dmUn[chLastDm]=0;chBadge()}
  chQs=null;chQSync();$('chr').style.display=chCanWrite(ch)?'flex':'none';$('chro').style.display=chCanWrite(ch)?'none':'block';chTabs();const b=$('chm');b.scrollTop=b.scrollHeight}
function chTabs(){const cs=chChans(),mt=mates(),dm=isDm(chCur),nm=u=>esc((P()[u]||{}).name||'?'),tot=Object.values(dmUn).reduce((a,b)=>a+b,0);
  if(cs.length>1)$('cht').innerHTML=cs.map(c=>`<button role=tab class="${c===chCur?'on':''}" onclick="chShow('${c}')">${chName[c]}${chCanWrite(c)?'':' 👁'}</button>`).join('');
  else{const dmT=mt.includes(chLastDm)?chLastDm:mt[0];
    $('cht').innerHTML=dmT?`<button role=tab class="${dm?'':'on'}" onclick="chShow('${cs[0]}')">${cs[0]==='all'?'Alle':'Team'}</button><button role=tab class="${dm?'on':''}" onclick="chShow('dm:${dmT}')">Privat${tot&&!dm?' ●':''}</button>`:''}
  $('cht').style.display=$('cht').innerHTML?'':'none';$('chh').querySelector('h2').textContent=chLobby()?'Lobby-Chat':isSpec(P()[uid]||{})?'Chats':'Team-Chat';
  $('chp').innerHTML=dm?mt.map(u=>`<button class="s ${'dm:'+u===chCur?'on':'g'}" onclick="chShow('dm:${u}')">${nm(u)}${dmUn[u]?' ●':''}</button>`).join(' ')+(G&&rpOn(G)?'<small class=chpn>Privatnachrichten sind nach der Runde im Replay sichtbar.</small>':''):'';
  $('chp').style.display=dm?'flex':'none'}
function chOpenDm(u){chToggle(true);chShow('dm:'+u)}
function chToggle(o){const was=chOpen;chOpen=o===undefined?!chOpen:o;if(chOpen&&!was)shOpen({id:'chat',el:$('chat'),cls:'full',close:()=>{if(chOpen)chToggle(false)}});if(!chOpen&&was)shClose('chat');if(chOpen&&blOpen)blClose();
  chQSync();if(chOpen){chUnread=0;Object.keys(dmUn).forEach(u=>{if(chCur!=='dm:'+u)chUnread+=dmUn[u]});chBadge();const b=$('chm');b.scrollTop=b.scrollHeight}}
function chPath(ch){const m=P()[uid]||{};return isDm(ch)?`chats/${code}/dm/${chTeam(m)||m.role}/${pairKey(ch.slice(3))}`:`chats/${code}/${ch}`}
function chSend(q){const i=$('chi'),x=(q!=null?String(q):i.value).trim().slice(0,200);if(!x||!code||!chCur||!chCanWrite(chCur))return;
  const m=P()[uid]||{};db.ref(chPath(chCur)).push({u:uid,n:(m.name||'Agent').slice(0,16),t:now(),x,r:m.role});if(q==null)i.value=''}
// Schnellnachrichten: nur in Team- und Privatchat aktiver Spieler, passend zu den Aufgaben/Boni, die gerade für diesen Spieler laufen
function chQR(){const g=G,m=P()[uid]||{};if(!g||g.status!=='running'||!chCur||isSpec(m)||m.state!=='alive'||!chCanWrite(chCur)||chCur==='out')return[];
  const t=now(),T=g.tasks||{},dm=isDm(chCur),o=[],pn=u=>(P()[u]||{}).name||'?',st=hkSt(g,t);
  const gen=[];
  if(m.role==='hider'){gen.push(HN(g)+' in Sicht!','Alles ruhig');if(dm)gen.push('Wo bist du?','Komme zu dir');
    if(Math.max(0,...Object.values((g.live||{})[uid]||{}))>t)o.unshift('Werde live geortet!');
    if(hkAct(g,uid))o.unshift('Hacke gerade, deckt mich!');
    Object.keys(T).filter(isDd).sort().forEach(id=>{const k=T[id];if(t<k.t0||k.fin||k.ex)return;
      if(k.a===uid&&!k.dep)o.push('Bin auf dem Weg zum Dead Drop');else if(k.a===uid&&k.dep)o.push('Dead Drop liegt bereit');
      else if(k.b===uid&&!k.dep)o.push('Warte auf den Dead Drop');else if(k.b===uid&&!k.pick)o.push('Hole den Dead Drop ab')});
    Object.keys(T).filter(isMt).sort().forEach(id=>{const k=T[id];if(t<k.t0||k.fin||k.ex||(k.a!==uid&&k.b!==uid))return;
      if(k.sol===uid)o.push('Mache das Meeting allein');else o.push('Wo treffen wir uns?','Komme zum Meeting mit '+pn(k.a===uid?k.b:k.a))});
    const sh=T.sh;if(sh&&t>=sh.t0&&!(sh.in&&sh.in[uid])&&(!mu(g)||sa(g)))o.push('Gehe ins Safehouse');
    const ev=T.ev;if(ev&&t>=ev.t0)o.push('Auf dem Weg zur Evakuierung');
    if(st&&st.open)o.push('Gehe zum Terminal','Wer hilft beim Terminal?');
    if(st&&st.run&&!hkAct(g,uid))o.push('Komme zum Terminal helfen')}
  else if(m.role==='hunter'){gen.push('Hider gesichtet!','Komme zu dir');
    Object.entries(g.live||{}).forEach(([hid,x])=>{if(x&&x[uid]>t)o.unshift('Ich orte '+pn(hid)+' live')});
    if(st&&st.run)o.unshift('Terminal wird gehackt!');else if(st&&st.open)o.push('Ich bewache das Terminal');
    const sh=T.sh;if(sh&&t>=sh.t0&&(!mu(g)||sa(g)))o.push('Ich nehme das Safehouse');
    const ev=T.ev;if(ev&&t>=ev.t0)o.push('Alle zur Evakuierung!');
    if(Object.keys(T).some(i=>(isDd(i)||isMt(i))&&t>=T[i].t0&&!T[i].fin&&!T[i].ex))o.push('Aufgaben laufen, Augen offen');
    gen.push('Ich übernehme den Rand')}
  return [...new Set(o.slice(0,6).concat(gen))]}
let chQs='';
function chQSync(){const e=$('chq');if(!e)return;const a=chOpen?chQR():[],k=a.join('|');if(k===chQs)return;chQs=k;
  e.innerHTML=a.map((x,i)=>`<button class=qr data-i=${i}>${esc(x)}</button>`).join('');e.style.display=a.length?'flex':'none';
  e.querySelectorAll('button').forEach(b=>b.onclick=()=>chSend(a[+b.dataset.i]))}
function chatSync(){const cs=chChans(),mt=mates();$('cb').style.display=(code&&cs.length)?'grid':'none';
  const key=cs.join()+'|'+mt.join()+'|'+(G.rn||0)+'|'+(chLobby()&&rndOn(G)?'r':'');if(!code||!cs.length||key===chSet)return;
  Object.values(chRefs).forEach(r=>r.off());chRefs={};chSet=key;chUnread=0;dmUn={};chBadge();chSince=now()-1000;
  const all=cs.concat(mt.map(u=>'dm:'+u));
  const me_=P()[uid]||{},emp=c=>isDm(c)?'Privat mit '+((P()[c.slice(3)]||{}).name||'?')+'. Nur ihr beide lest mit'+(G&&rpOn(G)?', nach der Runde auch alle im Replay.':'.'):c==='all'?'Lobby-Chat für alle. Mit Spielbeginn gibt es getrennte Team-Chats.':c==='out'?'Kanal der Ausgeschiedenen. Hier dürfen alle schreiben, die raus sind.':isSpec(me_)?'Noch keine Nachrichten.':'Team-Chat der '+(c==='hunter'?'Hunter. Hider':'Hider. Hunter')+' lesen nicht mit, Ausgeschiedene schon. Unten schreiben oder eine Schnellnachricht antippen.';
  $('chm').innerHTML=all.map(c=>`<div class=chc data-ch="${c}" data-e="${esc(emp(c))}"></div>`).join('');
  all.forEach(ch=>{const box=document.querySelector(`#chm .chc[data-ch="${ch}"]`),ref=db.ref(chPath(ch)).limitToLast(50);chRefs[ch]=ref;
    ref.on('child_added',sn=>{const c=sn.val();if(!c||typeof c.x!=='string')return;rpCh(ch,sn.key,c);if((c.t||0)>=chSince)lg('chat',[ch,c.u===uid?'me':String(c.n||'?'),c.r||null,c.x.slice(0,200),c.t||null]);
      const d=document.createElement('div'),rr_=(ch==='out'||(ch==='all'&&!rndOn(G)))&&(c.r==='hunter'||c.r==='hider')?c.r:'';d.className='m'+(c.u===uid?' me':'')+(rr_?' r-'+rr_:'');
      const n=document.createElement('b');n.textContent=(c.u===uid?'Du':String(c.n||'?'))+(rr_?(rr_==='hunter'?' · Hunter':' · Hider'):'');if(c.u!==uid&&P()[c.u]){const dt=document.createElement('i');dt.className='cd';dt.style.background=colOf(c.u);n.prepend(dt)}
      const x=document.createElement('span');x.textContent=c.x;d.append(n,x);
      const sc=$('chm'),low=sc.scrollHeight-sc.scrollTop-sc.clientHeight<60;if((c.t||0)>=chSince&&anOn('chat'))d.classList.add('anin');box.appendChild(d);
      if(low||c.u===uid)sc.scrollTop=sc.scrollHeight;
      if((!chOpen||ch!==chCur)&&c.u!==uid&&c.t>chSince){chUnread++;if(isDm(ch)){const u=ch.slice(3);dmUn[u]=(dmUn[u]||0)+1}chBadge();chTabs()}},()=>{})});
  chShow(all.includes(chCur)?chCur:cs[0])}
// Ziehpanel entfernt (Design Phase 4, 19.12.): unten liegt nur noch das Dock. pVis = unten verdeckte Höhe (für Kartenausschnitte).
const pVis=()=>{const d=$('dock');return d&&d.offsetHeight||0};
addEventListener('resize',()=>{if(RV){RV.cw=0;rvSideSync(1)}});
// ===== js/15-einstellungen.js =====
// §EINSTELLUNGEN ui, DEF, FD (Feld-Definitionen), PRE (Dauer-Presets), setPre, setHk
const ui={pal:false,lt:'players',adv:true,bn:null,open:{zone:0,game:0,tasks:0,bon:0},spec:'hider'};
const DEF={gw:20,gd:60,step:50,ot:0,bmR:0,bmT:0,sbT:60,rH:1,tN:2,tS:2,inf:true,infN:1,zT:60,zR:30,zC:3,fsR:40,fsT:40};
const FD={rH:['Anzahl Hunter',1,50,1,''],infN:['Informanten',1,5,1,''],tN:['Anzahl Teams',2,4,1,''],tS:['Hunter pro Team',1,10,1,''],zT:['Verwandlungszeit',10,600,10,'s'],fsR:['Reichweite',10,100,5,'m'],fsT:['Stehzeit',10,120,5,'s'],zR:['Verwandlungsradius',20,100,5,'m'],zC:['Ping-Deckel (× Start-Ping)',1.5,5,.5,'×'],r0:['Startradius',50,100000,50,'m'],rMin:['Mindestradius',50,100000,50,'m'],shrink:['Schrumpfen alle',1,60,1,'Min'],step:['Schrumpfen um',5,1000,5,'m'],ot:['Max. Zeit außerhalb (0 = aus)',0,120,1,'Min'],head:['Headstart',0,30,1,'Min'],dur:['Dauer',5,240,5,'Min'],ping:['Ping alle',10,900,10,'s'],pen:['Strafzeit außerhalb',1,60,1,'Min'],gw:['GPS-Warnung nach',5,600,5,'s'],gd:['GPS-Ausschluss nach',15,1800,5,'s'],shT:['Safehouse ab',0,120,1,'Min'],imm:['Immunität',10,600,10,'s'],ddN:['Dead Drops',0,9,1,''],ddT:['Dead Drop ab',0,120,1,'Min'],mtN:['Meetings',0,9,1,''],mtT:['Meeting ab',0,120,1,'Min'],taskR:['Aufgabenradius (0 = auto)',0,5000,50,'m'],evT:['Evakuierung letzte',1,60,1,'Min'],hbN:['Max. Vorrat',1,20,1,''],hbC:['Wartezeit nach Fang',0,600,10,'s'],hbL:['Live-Dauer',10,600,10,'s'],hbT:['Hider-Radar nach (0 = aus)',0,120,5,'Min'],bmR:['Radar-Radius (0 = auto)',0,2000,5,'m'],bmT:['Radar-Dauer (0 = auto)',0,900,10,'s'],sbT:['Satellitenbild-Dauer',10,600,10,'s'],hkS:['Terminal ab',1,119,1,'Min'],hkZ:['Terminal-Zone Radius',20,1000,5,'m'],hkT:['Hackdauer (allein)',10,900,10,'s'],hkR:['Gegenüberwachung',10,600,10,'s'],hkN:['Versuche',1,5,1,''],ozR:['Sperrgebiet Radius',20,1000,5,'m']};
// Voreinstellungen je Dauer = Ergebnis des Balancings für 2 Hunter und 4 Hider (preOf); PRE hält nur, was das Balancing nicht bestimmt
const PRE={30:{pen:1,shT:10,ddT:4,mtT:8,evT:5,hbT:15,ot:3},60:{pen:2,shT:20,ddT:8,mtT:15,evT:8,hbT:30,ot:5},90:{pen:3,shT:30,ddT:12,mtT:22,evT:10,hbT:45,ot:7},120:{pen:3,shT:40,ddT:16,mtT:30,evT:12,hbT:60,ot:10}};
const preOf=d=>Object.assign({dur:d},PRE[d],balCalc({dur:d,mode:'survive'},2,4,2,1).o,{ddN:1,mtN:1});
const PRN={30:'Kurz',60:'Standard',90:'Lang',120:'Extra-Lang'};
const stp=(k,d)=>{const f=FD[k];setS(k,(G.s[k]??DEF[k]??hkDef(G.s)[k])+d*f[3],f[1],f[2])};
const setPre=d=>{const u=preOf(d);if(zmb(G))Object.assign(u,zoneFit(Object.assign({},G.s,u),.6));if(G.s.hk)Object.assign(u,hkDef(Object.assign({},G.s,u)));db.ref(`games/${code}/s`).update(u)};
const setHk=on=>{const s=G.s,u={hk:!!on};if(on){const d=hkDef(s);for(const q in d)if(s[q]==null)u[q]=d[q]}db.ref(`games/${code}/s`).update(u)};
// §BALANCING
// Balancing: passt die Werte des Modus einmalig an die aktuelle Besetzung an (Konzept: claude/KONZEPT_Balancing.md)
const KGR=1.2,KGP=1.4,BAL=[1.3,1.15,1,.87,.75],BALR=[1.16,1.08,1,.92,.85],BALN=['Sehr Hider-freundlich','Hider-freundlich','Ausgeglichen','Hunter-freundlich','Sehr Hunter-freundlich'];
// Planung (17.12.): Der Host kann Balancing, Eckdaten und Unterseiten für eine geplante Besetzung rechnen lassen statt für die Lobby
// (z. B. allein vor dem Geburtstag für 3 gegen 10). Nur lokal in LS plan_<code>, nichts in der DB. balRoster = Plan, sonst Lobby (lobRoster).
const plGet=()=>{if(ui.planC!==code){ui.planC=code;try{ui.plan=JSON.parse(LS.getItem('plan_'+code)||'null')}catch(e){ui.plan=null}}return ui.plan};
const plSave=p=>{ui.plan=p;ui.planC=code;try{p?LS.setItem('plan_'+code,JSON.stringify(p)):LS.removeItem('plan_'+code)}catch(e){}};
// Kopfgeld: geplant wird „Hunter pro Team“ (p.t), die Gesamtzahl ist Teams × t (Teams = echte Einstellung tN)
function plStep(k,d){const r=balRoster(),n=tmN(G),p={H:Math.max(1,r.H),X:Math.max(1,r.X)};
  if(k==='t'){const t0=plGet()&&plGet().t||Math.max(1,Math.round(r.H/n));p.t=Math.max(1,Math.min(10,t0+d));p.H=p.t*n}
  else{p[k]=Math.max(1,Math.min(k==='H'?20:40,(r[k]||0)+d));if(bty(G))p.t=Math.max(1,Math.round(p.H/n))}
  plSave(p);ui.balRoll=null;panel(1)}
function plOff(){plSave(null);ui.balRoll=null;panel(1)}
const balRoster=()=>{const p=plGet();return p?{H:bty(G)&&p.t?p.t*tmN(G):p.H,X:p.X}:lobRoster()};
const lobRoster=()=>{if(rndOn(G)){const n=rndN(),H=n<2?0:rndH(G);return{H,X:n-H}}let H=0,X=0;Object.values(P()).forEach(p=>{if(p.lf)return;if(p.role==='hunter')H++;else if(p.role==='hider')X++});return{H,X}};
function balCalc(s,H,X,k,pure){
  // Kopfgeld: Teams suchen unabhängig, jedes weitere Team zählt halb: H_eff = t · (1 + (n − 1)/2), t = Hunter je Team
  if(bty({s})){const n=Math.max(2,Math.min(4,s.tN||2));H=H/n*(1+(n-1)/2)}const T=s.dur||30,r50=v=>Math.round(v/50)*50,r10=v=>Math.round(v/10)*10,zb=zmb({s}),He=zb?H+X/3:H;
  // Konstanten (15.11.): mit einem groben Rechenmodell (geeicht an L7VAKL/35P7RK) so bestimmt, dass die Hider bei jeder Besetzung und Dauer etwa die Hälfte der Runden gewinnen.
  // Startradius 840·H^0,61/X^0,52·(T/30)^e mit e = 0,37+0,26·ln(X/H) (0,3…1): Weil die Hunter alle fangen müssen, wird die Zone mit mehr Hidern kleiner; in langen Runden gleicht sich das an.
  // Der Regler k ändert Radius (BALR) und Ping (BAL), Headstart folgt dem Radius.
  // Zombie bleibt bei den Werten vom 13.11. (60 / 0,5), bis eine echte Runde gespielt ist: Startradius mit durchschnittlicher Hunter-Zahl H+X/3, Mindestradius 0,6 · r0
  // Kopfgeld (17.12., Manuel): Jeder Hider gewinnt einzeln; Ziel ≈ 30 % freie Hider bei Spielende (nicht „mindestens einer frei“).
  // Mit dev/modell/kopfgeld.py bestimmt: mit H_eff allein blieben nur 5–16 % frei; Zone ×1,2 und Ping ×1,4 ergeben 24–37 % (Mittel ~31 %).
  // Die Grenzen (Ping ≤ T·6 s, ≤ 7:00, Headstart ≤ T/3) gelten weiter.
  const kgR=bty({s})?KGR:1,kgP=bty({s})?KGP:1;
  const r0=Math.max(200,r50(kgR*BALR[k]*(zb?60*Math.sqrt((He+X/4)*T):840*Math.pow(H,.61)/Math.pow(X,.52)*Math.pow(T/30,Math.min(1,Math.max(.3,.37+.26*Math.log(X/H))))))),rMin=Math.max(100,r50((zb?.6:.45)*r0)),shrink=Math.max(2,Math.round(T/15)),
    step=Math.max(5,Math.round((r0-rMin)/(.6*T/shrink)/5)*5),head=Math.max(1,Math.min(Math.round(T/3),Math.round(.45*r0/80))),
    // Ping (15.11. abends, Manuel): hängt nicht mehr an der Zonengröße. 3:00 für 2 Hunter/4 Hider in 60 Min; mehr Hunter → länger (√H, sie decken mehr ab),
    // mehr Hider → etwas kürzer (X^¼), längere Runde → etwas länger (T^¼); 1:00 bis 7:00. Zombie bleibt beim alten Ping (0,5·r0/80·√(H/X)).
    ping=zb?Math.min(T*6,Math.max(30,r10(.5*r0/80*Math.sqrt(H/X)*60*BAL[k]))):Math.min(T*6,420,Math.max(60,r10(kgP*180*Math.sqrt(H/2)*Math.pow(4/X,.25)*Math.pow(T/60,.25)*BAL[k])));
  // Grenze (Konzept, seit 30.10.): mindestens 10 Pings pro Spiel → Ping ≤ T·6 s, in allen Modi. Am 15.11. bei der neuen Ping-Formel
  // verloren gegangen (nur noch 1:00–7:00) – darum prüft dev/tests/balancing_grenzen.py alle Grenzen für alle Besetzungen.
  const o={r0,rMin,shrink,step,head,ping,imm:ping,hbC:Math.max(10,r10(ping/2)),hbL:Math.max(10,r10(r0/12.5)),hbN:Math.min(4,Math.max(1,Math.ceil(X/2)))};
  if(bty({s}))o.infN=Math.min(5,Math.ceil((s.tN||2)/2));   // Informanten: ⌈Teams/2⌉, höchstens 5
  for(const q in o)if(FD[q])o[q]=Math.max(FD[q][1],Math.min(FD[q][2],o[q]));
  // Aufgaben: Safehouse immer; je 2 Hider eine Aufgabe (alle Hider beschäftigt, bei ungerader Zahl bleibt einer als Ersatz); ab 2 Aufgaben jede Art mindestens einmal, sonst Zufall
  const n=Math.floor(X/2);if(pure)return{o,n,dd:1,mt:1};
  if(msOn()&&X===2)return{o,n,dd:1,mt:0};   // zwei Hider: immer Dead Drop, ein Duo hätte das Meeting geschenkt (Manuel 30.12.)
  if(!ui.balRoll||ui.balRoll.n!==n){let dd=0,mt=0;if(n===1){if(Math.random()<.5)dd=1;else mt=1}else if(n>=2){dd=mt=1;for(let i=2;i<n;i++)if(Math.random()<.5)dd++;else mt++}ui.balRoll={n,dd,mt}}
  return{o,n,dd:ui.balRoll.dd,mt:ui.balRoll.mt}}
// Zombie-Einstellungen (nur im Zombie-Modus, direkt unter den Modus-Kacheln)
function balGo(){if(!G||G.host!==uid||G.status!=='lobby')return;const{H,X}=balRoster();if(!H||!X)return;const k=ui.balK==null?2:ui.balK,c=balCalc(G.s,H,X,k);
  const u=Object.assign({},c.o,{ddN:c.dd,mtN:c.mt});if(!mu(G)||sa(G))u.shOn=true;if(G.s.hk)Object.assign(u,hkDef(Object.assign({},G.s,u)));
  db.ref(`games/${code}/s`).update(u).then(()=>{ui.balLast={H,X};ui.balRoll=null;msg('ok','Balancing angewendet','f');panel(1)}).catch(e=>msg('fehler','Fehler beim Speichern ('+(e&&e.code||e)+')','f'))}

// §LOBBY-UI nf/swt (Einstellungszeilen, sb = Unterpunkt), acc, lobbyUI
const nf=(k,sb)=>{const f=FD[k],v=G.s[k]??DEF[k]??hkDef(G.s)[k];return `<div class="fl${sb?' sub':''}"><label>${f[0]}</label><div class=num><button class=n onclick="stp('${k}',-1)" aria-label="weniger">−</button><input type=number inputmode=numeric value="${v}" min=${f[1]} max=${f[2]} onchange="setS('${k}',this.value,${f[1]},${f[2]})" aria-label="${f[0]}"><span class=u>${f[4]}</span><button class=n onclick="stp('${k}',1)" aria-label="mehr">+</button></div></div>`};
const swt=(k,on,l,sub='',sb)=>`<div class="fl${sb?' sub':''}"><label>${l}${sub?`<small>${sub}</small>`:''}</label><button class="sw ${on?'on':''}" role=switch aria-checked="${on}" aria-label="${l}" onclick="setB('${k}','${on?0:1}')"></button></div>`;
// acc: Zeile in der Einstellungsliste; Antippen öffnet die Unterseite (ui.sub), lobbyUI zeigt dann nur deren Inhalt (SUBP)
const subGo=id=>{if(id)lobOpen(id,1);else{ui.sub=null;lobSheet()}};   // ältere Aufrufe (Tests): Unterseite = Blatt
const grp=(h,sub,x)=>(h?`<div class=gh><span>${h}</span>${sub?`<small>${sub}</small>`:''}</div>`:'')+`<div class="grp lrws">${x}</div>`;
const cpCode=()=>{const l=LINK(code);try{navigator.clipboard.writeText(l).then(()=>msg('ok','Einladungslink kopiert','f')).catch(()=>msg('info',l,'f'))}catch(e){msg('info',l,'f')}};
// Teilen: in der App über BlownNative.share (ab App v0.3.2, die WebView kennt navigator.share nicht), sonst Web-Share; ohne beides kopieren. Geteilt wird der Einladungslink.
// Einladen (Vorschlag 2, 19.12.): Blatt mit QR-Code (vendor/qrcode.js, erst beim Öffnen geladen), großem Code, Teilen/Kopieren
const qrLib=()=>window.qrcode?Promise.resolve():new Promise((r,j)=>{const s=document.createElement('script');s.src='vendor/qrcode.js';s.onload=r;s.onerror=j;document.head.appendChild(s)});
function qrSvg(t){const q=qrcode(0,'M');q.addData(t);q.make();const n=q.getModuleCount();let p='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))p+=`M${x},${y}h1v1h-1z`;
  return `<svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role=img aria-label="QR-Code für ${esc(LINK(code))}"><path d="${p}" fill="#16191c"/></svg>`}
function invOpen(){if(!code)return;const l=LINK(code);
  shOpen({id:'inv',t:'Mitspieler einladen',ic:'users',h:`<div class=iv><div class=qr id=invqr></div><div class=cd>${esc(code)}</div><p>Mit der Handykamera scannen oder den Code in Blown Cover eingeben.</p>
    <div class=row>${canShare()?`<button class=btn onclick="shCode()">${ic('share')}Link teilen</button>`:''}<button class="btn sec" onclick="cpCode()">${ic('copy')}Kopieren</button></div></div>`});
  qrLib().then(()=>{const e=$('invqr');if(e)e.innerHTML=qrSvg(l)}).catch(()=>{const e=$('invqr');if(e)e.remove()})}
const canShare=()=>!!((NB&&typeof NB.share==='function')||navigator.share);
const shCode=()=>{const l=LINK(code),t='Komm in meine Blown-Cover-Lobby (Code '+code+'):';try{if(NB&&typeof NB.share==='function'){NB.share(t+'\n'+l);return}if(navigator.share){navigator.share({title:'Blown Cover',text:t,url:l}).catch(()=>{});return}}catch(e){}cpCode()};
const tabGo=(k,v)=>{ui[k]=v;if(k==='lt')v==='players'?lobOpen('pl',1):subGo(null)};
const mmss=v=>v<60?v+' s':Math.floor(v/60)+':'+String(v%60).padStart(2,'0');

const gpsBad=()=>!pos||!!gpsErr||Date.now()-lastFix>30000;
const noGps=(p,k)=>p.w?false:(k===uid?gpsBad():(!p.lat||now()-(p.ts||0)>45000));
// ===== js/16-lobby.js =====
// §LOBBY Lobby im neuen Gerüst (KONZEPT_Design.md „Lobby“, Etappe c, 19.12.): Karte = Spielfeld (Zonenmitte und Radius ziehen, Mindestzone
// gestrichelt), Kopfleiste Operationsname · Code · Teilen, Dock mit Spielerreihe (Formen in Spielerfarbe), Einstellungs-Chips und einer Hauptaktion.
// Jeder Chip öffnet genau ein Blatt (ui.sub = offenes Blatt, lobSheet zeichnet es bei jeder Änderung neu). Mitspieler sehen dieselben Chips nur lesend.
// Langes Drücken auf eine Form: eigene → Spieler-Blatt mit Farbwahl, fremde (Host) → Spieler-Menü.
// Balancing automatisch (Manuel 18.12.): Solange der Host einen Wert nicht von Hand geändert hat, passt balAuto ihn bei jeder Besetzungs-
// oder Einstellungsänderung an; von Hand geänderte Werte stehen in s/man/<key> (true) und bleiben, bis „zurücksetzen“. Regler-Stufe in s/bk (0…4).
const SHPL=(hu,c,ink,l)=>`<svg class=sh viewBox="0 0 36 36">${hu?`<path d="M18 3 L33 31 L3 31Z" fill="${c}" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/>`:`<circle cx="18" cy="18" r="14" fill="${c}" stroke="#fff" stroke-width="2.4"/>`}${l?`<text x="18" y="${hu?27:23}" text-anchor="middle" font-family="Barlow Condensed,Barlow,sans-serif" font-weight="700" font-size="${hu?12:14}" fill="${ink}">${esc(l)}</text>`:''}</svg>`;
// Werte, die das Balancing bestimmt (Ergebnis von balCalc + Aufgaben + Terminal-Werte aus hkDef)
const BALK=['r0','rMin','shrink','step','head','ping','imm','hbC','hbL','hbN','infN','ddN','mtN','shOn','hkZ','hkT','hkR','hkS','hkN','ozR'];
const BALL={r0:'Startzone',rMin:'Mindestzone',shrink:'Schrumpfen',step:'Schrumpfen',head:'Vorsprung',ping:'Ping',imm:'Immunität',hbC:'Hunter-Boni',hbL:'Hunter-Boni',hbN:'Hunter-Boni',infN:'Informanten',ddN:'Aufgaben',mtN:'Aufgaben',shOn:'Safehouse',hkZ:'Terminal',hkT:'Terminal',hkR:'Terminal',hkS:'Terminal',hkN:'Terminal',ozR:'Terminal'};
const manOf=g=>(g&&g.s&&g.s.man)||{},balMan=g=>BALK.filter(k=>manOf(g)[k]),adjOf=(g,ks)=>ks.some(k=>manOf(g)[k]);
const balK=g=>{const k=g&&g.s&&g.s.bk;return Number.isInteger(k)&&k>=0&&k<=4?k:2};
const manMark=k=>{balAuto.k=null;if(G&&G.status==='lobby'&&G.host===uid&&BALK.includes(k)&&!manOf(G)[k])db.ref(`games/${code}/s/man/${k}`).set(true).catch(()=>{})};
function balKSet(i){if(!G||G.host!==uid)return;db.ref(`games/${code}/s/bk`).set(i).catch(()=>{})}
// Zurücksetzen: einzelner Wert (k) oder alles; balAuto rechnet danach neu
function balReset(k){if(!G||G.host!==uid||G.status!=='lobby')return;const u={};(Array.isArray(k)?k:[k]).forEach(q=>{if(q)u[q]=null});(k?db.ref(`games/${code}/s/man`).update(u):db.ref(`games/${code}/s/man`).remove()).then(()=>{msg('ok','Balancing passt wieder an','f');balAutoQ()}).catch(()=>{})}
let balT=0;const balAutoQ=()=>{clearTimeout(balT);balT=setTimeout(balAuto,250)};
function balAuto(){const g=G;if(!g||g.status!=='lobby'||g.host!==uid||stBusy||g.sp||!code)return;const {H,X}=balRoster();if(!H||!X)return;
  const s=g.s,man=manOf(g),c=balCalc(s,H,X,balK(g)),u={};
  for(const q in c.o)if(!man[q]&&s[q]!==c.o[q])u[q]=c.o[q];
  if(msOn()&&X===2){const w=man.mtN&&s.mtN>0?0:1;   // Meeting von Hand eingeschaltet → es ersetzt den Dead Drop (für beides reichen zwei Hider nicht)
    if(!man.ddN&&(s.ddN||0)!==w)u.ddN=w;if(!man.mtN&&(s.mtN||0)!==0&&!man.ddN)u.mtN=0}
  else if(!man.ddN&&!man.mtN){const dd=s.ddN||0,mt=s.mtN||0;if(!(dd+mt===c.n&&(c.n<2||(dd>=1&&mt>=1)))){u.ddN=c.dd;u.mtN=c.mt}}
  if(md(g)!=='mission'&&!man.shOn&&!s.shOn)u.shOn=true;
  if(s.hk){const hd=hkDef(Object.assign({},s,u));for(const q in hd)if(!man[q]&&s[q]!==hd[q])u[q]=hd[q]}
  // von Hand geändert, aber wieder genau auf dem Balancing-Wert → Markierung entfernen (Manuel 19.12.)
  {const hd=s.hk?hkDef(s):{},bv=q=>q in c.o?c.o[q]:q==='ddN'?c.dd:q==='mtN'?c.mt:q==='shOn'?(md(g)!=='mission'?true:undefined):hd[q];
   for(const q in man)if(man[q]&&bv(q)!==undefined&&s[q]===bv(q)&&!(q==='ddN'&&(s.mtN||0)!==c.mt)&&!(q==='mtN'&&(s.ddN||0)!==c.dd))u['man/'+q]=null}
  if(!Object.keys(u).length)return;const key=JSON.stringify(u);if(balAuto.k===key&&Date.now()-balAuto.t<4000)return;balAuto.k=key;balAuto.t=Date.now();
  ui.balLast={H,X};db.ref(`games/${code}/s`).update(u).catch(()=>{})}
// Spielerreihe: Hunter | Hider (Kopfgeld: je Team eine Gruppe mit Teampunkt; Auslosen: eine Gruppe), eigene Form mit Ring
function lobRow(g){const all=Object.entries(P()).filter(([k,p])=>!p.lf).sort(byJ);
  const pv=(k,p,hu)=>`<span class="pv${k===uid?' me':''}${p.w?' pend':''}${noGps(p,k)?' ng':''}" data-p="${k}" aria-label="${esc(p.name)}">${SHPL(hu,colOf(k),inkOf(k),letOf(k))}</span>`;
  let h='';
  if(rndOn(g))h=`<span class=grp>${all.map(([k,p])=>pv(k,p,0)).join('')}</span>`;
  else if(bty(g)){const tc=tmCols(g);for(let n=1;n<=tmN(g);n++){const m=tmMem(n);h+=`<span class=grp><i style="background:${PAL[tc[n]]}"></i>${m.map(([k,p])=>pv(k,p,1)).join('')||'<em>—</em>'}</span>`}
    h+=`<span class=grp>${all.filter(([k,p])=>p.role!=='hunter').map(([k,p])=>pv(k,p,0)).join('')||'<em>—</em>'}</span>`}
  else h=['hunter','hider'].map(r=>`<span class=grp>${all.filter(([k,p])=>(p.role==='hunter'?'hunter':'hider')===r).map(([k,p])=>pv(k,p,r==='hunter')).join('')||'<em>—</em>'}</span>`).join('');
  return `<div class="pr${all.length>8?' cmp':''}" onclick="lobOpen('pl')" role=button aria-label="Spieler">${h}<span class=more>${all.length}${ic('chev')}</span></div>`}
function lobChips(g,host){const s=g.s,sv=!mu(g),nT=(saUI(g)?(s.shOn?1:0)+(saV(g).ev?1:0):sv?(s.shOn?1:0):1)+(s.ddN||0)+(s.mtN||0)+(s.hk?1:0)+(bty(g)&&s.inf!==false?1:0),D_=bnDefs(g),nb=['imm','sat','live','ping','bmh','bmx'].concat(bty(g)?['ab','st']:[]).filter(k=>D_[k].on).length,
    // Rundenkarte (Vorschlag 1, 19.12.): sechs Kacheln auf einen Blick, Punkt = von Hand geändert; Mitspieler lesen nur (öffnet „Diese Runde“)
    c=(k,i,l,v,a)=>`<button class="chip${a?' adj':''}" data-k="${k}" onclick="lobOpen('${host?k:'rules'}')"><small>${ic(i)}<span>${l}</span></small><b>${v}</b></button>`;
  const {H,X}=balRoster(),ba=host?balMan(g).length:0,A=k=>host&&adjOf(g,k);
  const t=`<div class=rk>${[(saUI(g)?c('mode','users','Spielart',saShort(g)):c('mode',zmb(g)?'skull':'users','Modus',MDN[md(g)])),c('dur','clock','Dauer',s.dur+' Min'),c('zone','zone','Zone',`${s.r0} → ${s.rMin} m`,A(['r0','rMin','shrink','step'])),
    c('ping','ping','Ping','alle '+mmss(s.ping),A(['ping','head'])),c('tasks','box','Aufgaben',klOn()?(nT?nT+' Aufgaben':'Keine Aufgaben'):nT?nT+' aktiv':'keine',A(['ddN','mtN','shOn','infN'])),c('bon','gift','Boni',klOn()?(nb?nb+' Boni':'Keine Boni'):nb?nb+' aktiv':'keine',A(['imm','hbN','hbC','hbL']))].join('')}</div>`;
  const f=host?`<div class=rkf><button class="bal${ba?' adj':''}" onclick="lobOpen('bal')">${ic('bal')}${!H||!X?'Balancing':ba?`Angepasst: ${ba} von Hand`:`Ausgeglichen für ${H} gegen ${X}`}</button><button onclick="lobOpen('more')">Mehr${ic('chev')}</button></div>`
    :`<div class=rkf><span></span><button onclick="lobOpen('rules')">Alle Regeln${ic('chev')}</button></div>`;
  return t+f}
function lobDock(g,host,me_){const n=Object.values(P()).filter(p=>!p.lf&&!p.w).length,hn=(P()[g.host]||{}).name||'Host';
  const a=host?`<button id=stb class=btn onclick="st()"${stBusy?' disabled':''}>${ic('play')}Spiel starten</button>`:klOn()?`<p class=lwait><i></i>Warte, bis ${esc(hn)} das Spiel startet</p>`:`<button class="btn off" disabled>Warte auf ${esc(hn)}</button>`;
  return `${lobRow(g)}<div class=rkw>${lobChips(g,host)}</div>${a}`}
// Langes Drücken auf eine Form in der Spielerreihe (ui.lpT unterdrückt das folgende Antippen)
{let lpT=0,lpX=0,lpY=0;const clr=()=>{clearTimeout(lpT);lpT=0};
 document.addEventListener('pointerdown',e=>{const v=e.target.closest&&e.target.closest('#dock .pv[data-p]');if(!v||!G||G.status!=='lobby')return;lpX=e.clientX;lpY=e.clientY;clr();
   lpT=setTimeout(()=>{lpT=0;ui.lpT=Date.now();const k=v.dataset.p;if(k===uid){ui.pal=true;lobOpen('pl',1)}else if(G.host===uid)plMenu(k);else lobOpen('pl',1)},500)});
 document.addEventListener('pointermove',e=>{if(lpT&&Math.hypot(e.clientX-lpX,e.clientY-lpY)>10)clr()});document.addEventListener('pointerup',clr);document.addEventListener('pointercancel',clr)}
function lobOpen(k,force){if(!force&&ui.lpT&&Date.now()-ui.lpT<600)return;if(k!=='pl')ui.pal=false;ui.sub=k;ui.ed=null;ui.zmap=false;if(k!=='zone')ui.zt=null;lobSheet();if(G)draw();
  const e=$('lob');if(e){const b=e.querySelector('.bd');if(b)b.scrollTop=0}}
// Spielarten als Schalter (saOn, KONZEPT_Spielarten): Host auf /probe/ „Neu“ sieht Schalter statt Modus-Kacheln; laufende Spiele mit s.sa zeigen sie allen.
const saUI=g=>sa(g)||(saOn()&&!!g&&g.host===uid&&g.status==='lobby');
const saV=g=>sa(g)?g.s:Object.assign({},g.s,saInit(g.s));
const saShort=g=>{const v=saV(g),a=[v.tm&&'Teams',v.cv&&'Umdrehen',v.mu&&'Pflichtaufgaben'].filter(Boolean);return a.length?a[0]+(a.length>1?' +'+(a.length-1):''):'Grundspiel'};   // Chip kurz, Einzelheiten im Blatt
const sws=(k,on,l,sub='')=>`<div class=fl><label>${l}${sub?`<small>${sub}</small>`:''}</label><button class="sw ${on?'on':''}" role=switch aria-checked="${!!on}" aria-label="${l}" data-sa="${k}" onclick="saSet('${k}',${on?'false':'true'})"></button></div>`;
const SAT={tm:['Teams','Hunter spielen in Teams gegeneinander, jedes Team mit eigenem Chat, eigenen Markern und Informanten.'],
  cv:['Umdrehen','Gefangene Hider jagen nach einer Wartezeit am Fangort als Hunter mit.'],
  mu:['Aufgaben verpflichtend','Die Hider gewinnen nur gemeinsam und nur, wenn alle Dead Drops und Meetings erfüllt sind.'],
  ev:['Evakuierung','Ein Fluchtpunkt öffnet sich in den letzten Minuten. Wer ihn erreicht, ist in Sicherheit.']};
const saSw=(g,k)=>{const v=saV(g);return sws(k,v[k],SAT[k][0],k==='cv'&&v.tm?SAT.cv[1].replace('.',', im Team, das sie gefangen hat.'):SAT[k][1])};
const SBT=['Alle Teams pingen im gleichen Takt.','Jedes Team pingt seltener, je größer es durch Umgedrehte wird.','Jedes Team pingt seltener, je größer es wird. Nach einem Fang fällt außerdem sein nächster Ping aus, solange es nicht das kleinste Team ist.'];
const sbCard=g=>{const v=+g.s.sb||0;return card('Schneeball-Bremse',`<div class=seg role=radiogroup aria-label="Schneeball-Bremse">${[[0,'Aus'],[1,'Ping-Takt'],[2,'Takt + Ausfall']].map(([x,l])=>`<button role=radio aria-checked="${v===x}" class="${v===x?'on':''}" onclick="saSet('sb',${x})">${l}</button>`).join('')}</div><p class="mzs s">${SBT[v]} Umgedrehte machen das fangende Team stärker; die Bremse hält das in Grenzen. Standard: aus.</p>`)};
const saMode=g=>{const v=saV(g);return card('',saSw(g,'tm')+saSw(g,'cv')+saSw(g,'mu')+saSw(g,'ev'))+(v.tm&&v.cv?sbCard(g):'')+(v.cv?`<h3>Umdrehen</h3>`+pgZmb(g):'')
  +`<small class=mut>Alle aus = Grundspiel. Teams stehen auch unter Spieler, Umdrehen unter Mehr, Aufgaben und Evakuierung unter Aufgaben.</small>`};
const LST={mode:['Spielmodus','users'],dur:['Dauer','clock'],zone:['Zone','zone'],ping:['Zeit & Pings','ping'],tasks:['Aufgaben','box'],bon:['Boni','gift'],bal:['Balancing','bal'],more:['Mehr','gear'],inf:['Informanten','inf'],pl:['Spieler','users'],rules:['Diese Runde','list'],zmb:['Zombie','skull'],game:['Zeit & Pings','ping'],tech:['Mehr','gear']};
const LHX=/<small class=(xp|rw)>|<p class="?(mzs|mzlead)|<small class=mut>|<label>[^<]*<small>/;   // passend zur CSS-Regel #lob.kurz (§CSS-GERUEST)
function lobSheet(){const g=G;let k=ui.sub;if(k==='game')k=ui.sub='ping';if(k==='tech')k=ui.sub='more';if(k==='zmb')k=ui.sub='mode';
  if(!k||!g||g.status!=='lobby'||RV||g.sp||(P()[uid]||{}).w){if($('lob'))shClose('lob');if(k&&(!g||g.status!=='lobby'))ui.sub=null;return}
  const host=g.host===uid;if(!host&&k!=='pl'&&k!=='rules'){ui.sub=null;if($('lob'))shClose('lob');return}
  const e=$('lob');if(e&&e.contains(document.activeElement)&&document.activeElement.tagName==='INPUT')return;
  const [h,f]=lobBody(g,k,host);
  // Erklärtexte ganz oder gar nicht (Manuel 27.12., vorher einzeilig gekürzt): zu = nur Namen, Werte, Schalter; „?“ zeigt alles. Knopf nur, wenn das Blatt Erklärungen hat (LHX).
  const kh=klOn()&&LHX.test(h);
  shOpen({id:'lob',t:k==='mode'&&saUI(g)?'Spielart':LST[k][0],ic:LST[k][1],h,f,hx:kh?`<button class="hlpb${ui.lhlp?' on':''}" onclick="ui.lhlp=!ui.lhlp;panel(1)" aria-label="Erklärungen zeigen" aria-expanded="${!!ui.lhlp}">?</button>`:'',
    cls:'lob'+(k==='pl'||k==='rules'||k==='bal'?' full':'')+(kh&&!ui.lhlp?' kurz':''),close:()=>{if(ui.sub){ui.sub=null;ui.ed=null;ui.zt=null;ui.zmap=false;ui.pal=false;if(G)draw()}}})}
const infCard=g=>{const s=g.s;return card('',swt('inf',s.inf!==false,'Informanten','Tauchen im Spiel auf der Karte der Hunter auf. Wer zuerst dort ist, bekommt Abhören oder Störsender (unter Boni → Hunter).')+(s.inf!==false?KR([['Pro Runde','infN']])+`<p class="mzs s">Erscheinen zwischen 20 und 80 % der Spielzeit an zufälligen Orten in der Zone.</p>`+pop('infN','Anzahl'):''))+balLine(g,['infN'])};
function lobBody(g,k,host){const s=g.s,mo=md(g);
  if(k==='mode'&&saUI(g))return[saMode(g),''];
  if(k==='mode')return[`<div class="tiles t4"><button class="tile ${mo==='survive'?'on':''}" onclick="setMode('survive')"><b>Untertauchen</b><span>Durchhalten</span></button><button class="tile ${mo==='mission'?'on':''}" onclick="setMode('mission')"><b>Mission</b><span>Aufgaben erfüllen</span></button><button class="tile zt ${mo==='zombie'?'on':''}" onclick="setMode('zombie')"><b>Zombie</b><span>Gefangene jagen mit</span></button><button class="tile ${mo==='bounty'?'on':''}" onclick="setMode('bounty')"><b>Kopfgeld</b><span>Hunter-Teams gegeneinander</span></button></div>`
    +(mo==='zombie'?`<h3>Zombie-Regeln</h3>`+pgZmb(g):''),''];
  if(k==='dur'&&klOn()){const pr=[30,60,90,120].includes(s.dur),x=ui.durx||!pr;   // Befund 5: nur Vorwahlen, „Andere“ öffnet das Feld
    return[`<div class=pre>${[30,60,90,120].map(d=>`<button class="${s.dur===d&&!ui.durx?'on':''}" onclick="ui.durx=0;setPre(${d})" aria-label="${PRN[d]}, ${d} Minuten"><b>${d}</b>Min</button>`).join('')}<button class="${x?'on':''}" onclick="ui.durx=!ui.durx||!${pr};panel(1)" aria-label="Andere Dauer"><b>…</b>Andere</button></div>`+(x?big('dur','Dauer'):''),'']}
  if(k==='dur')return[`<div class=pre>${[30,60,90,120].map(d=>`<button class="${s.dur===d?'on':''}" onclick="setPre(${d})" aria-label="${PRN[d]}, ${d} Minuten"><b>${d}</b>Min</button>`).join('')}</div>`+big('dur','Dauer'),''];
  if(k==='zone')return[pgZone(g),''];
  if(k==='ping')return[pgZeit(g),''];
  if(k==='tasks'){if(!bty(g))return[pgTasks(g),''];const sd=ui.tks==='hu'?'hu':'hi';   // Kopfgeld: Hider- und Hunter-Aufgaben getrennt (Manuel 19.12.)
    return[`<div class="tabs2 tks" role=tablist><button role=tab class="${sd==='hi'?'on':''}" onclick="ui.tks='hi';panel(1)">Hider</button><button role=tab class="${sd==='hu'?'on':''}" onclick="ui.tks='hu';panel(1)">Hunter</button></div>`
      +(sd==='hi'?pgTasks(g):`<div class=infh><span class=infs>${shape('inf')}</span><div><b>Informant</b><small>Aufgabe für die Hunter-Teams</small></div></div>`+infCard(g)),'']}
  if(k==='bon')return[pgBon(g),''];
  if(k==='inf')return[infCard(g),''];
  if(k==='more')return[(saUI(g)?`<h3>Spielart</h3>`+card('',saSw(g,'cv'))+(saV(g).tm&&saV(g).cv?sbCard(g):''):'')+`<h3>Fangen</h3>`+card('',swt('fs',fsOn(g),'Festsetzen','Hunter zwingen einen Hider in der Nähe zum Stehenbleiben.')+(fsOn(g)?KR([['Reichweite','fsR'],['Stehzeit','fsT']])+`<p class="mzs s">Danach wartet der Hunter so lange wie nach einem Fang. Missglückt der Fang, ist der Hider ½ Immunität geschützt, der nächste Ping fällt aus und er sieht den Hunter live.</p>`+pop('fsR')+pop('fsT'):''))
      +card('',swt('hp',hpOn(g),'Hider sehen einander','Bei jedem Ping auch die Mitspieler'))
      +card('Signal',KR([['Warnung ohne GPS nach','gw'],dqOn(g)?['Ausschluss nach','gd']:null])+pop('gw','Warnung ohne Signal nach')+pop('gd','Ausschluss ohne Signal nach')+swt('dq',dqOn(g),'Ausschluss bei Signalverlust','Aus: nur Warnung, Wiedereinstieg jederzeit'))
      +`<h3>Technik</h3>`+card('',swt('rp',!!s.rp,'Runde aufzeichnen','Für das Replay am Ende. Jedes Handy speichert seinen eigenen Weg und teilt ihn bei Spielende; mit der nächsten Runde wird alles vom Server gelöscht.')
      +swt('st',s.st!==false,'Runde fürs Balancing teilen','Anonym: Besetzung, Einstellungen, Ergebnis, Laufwege in Metern. Keine Namen, keine Orte.')+swt('an',!!s.an,'Analyse-Protokoll','Nur für Tests: Nach der Runde kannst du eine Analyse-Datei herunterladen.')),''];
  if(k==='bal')return[balSheet(g),''];
  if(k==='rules')return[lobRules(g),''];
  if(k==='pl'){const me_=P()[uid]||{};
    return[lobPlayers(g,host),`<div class=lfoot>${g.prev?`<button class="btn sec" onclick="showPrev()">${ic('flag')}Letzte Runde</button>`:''}<button class="btn sec" onclick="leaveGame()">${ic('out')}Verlassen</button>${host?`<button class="btn sec bad" onclick="fin()">Lobby auflösen</button>`:''}</div>`]}
  return['','']}
// Spieler-Blatt: Spalten Hunter | Hider (Kopfgeld: Agenturen), Auslosen, eigene Farbe (Antippen auf dich), Host-Menü (Antippen auf andere)
function lobPlayers(g,host){const pl=Object.entries(P()).filter(([k,p])=>!p.lf);
  const row=([k,p])=>{const me=k===uid,ng=noGps(p,k),on=me&&!p.w?'palTog()':(host&&!me?`plMenu('${k}')`:'');
      const r=p.w?'<span class=spin role=img aria-label="sieht noch das Ergebnis"></span>':ng?'<span class="r w">kein GPS</span>':k===g.host?ic('crown'):'';
      return `<${on?'button':'div'} class="lp${me?' me':''}"${on?` onclick="${on}" aria-label="${me?'Farbe ändern':esc(p.name)+': Host abgeben oder entfernen'}"`:''}>${SHPL(!rndOn(g)&&p.role==='hunter',colOf(k),inkOf(k),letOf(k))}<span class=nm>${esc(p.name)}</span>${r}</${on?'button':'div'}>`},
    col=(r,t)=>{const a=pl.filter(([k,p])=>p.role===r),mine=(P()[uid]||{}).role,sw=mine&&mine!==r&&!(P()[uid]||{}).w;
      return `<div class=lcol><h4>${SHP(r==='hunter','transparent')}${t}<i>${a.length}</i></h4>${a.map(row).join('')}${sw?`<button class=lsw onclick="setRole('${r}')">Zu den ${r==='hunter'?(zth(g)?'Zombies':'Huntern'):'Hidern'}</button>`:''}</div>`};
  return (host&&saUI(g)?`<div class=lsa>${saSw(g,'tm')}</div>`:'')+(rndOn(g)?(()=>{const n=rndN(),H=rndH(g);
      return `<div class="lcol lall"><h4>Spieler<i>${pl.length}</i></h4><div class=lallg>${pl.map(row).join('')}</div></div>`
        +(host?(bty(g)?`<div class=lrh>${nfl('tN','Anzahl Teams')}${nfl('tS','Hunter pro Team')}</div>`:`<div class=lrh>${nfl('rH','Anzahl '+HNP(g))}</div>`):'')
        +(bty(g)?`<div class=lrs>${n<tmN(g)+2?'Mindestens '+(tmN(g)+2)+' Spieler nötig':`<b>${tmN(g)}</b> Teams mit zusammen <b>${H}</b> Huntern · <b>${n-H}</b> Hider werden ausgelost`}</div>`
        :`<div class=lrs>${n<2?'Mindestens 2 Spieler nötig':`<b>${H}</b> ${HN(g)}${H>1&&!zth(g)?'':H>1?'s':''} · <b>${n-H}</b> Hider werden ausgelost`}${zth(g)&&H===1?' · <span>Patient Null</span>':''}</div>`)})()
      :bty(g)?`<div class=ltms><small class=tmsec>Agenturen</small>${tmLobby(g,host,row)}<small class=tmsec>Gejagt</small><div class="tmk2 hid">${col('hider','Hider')}</div></div>`+(host?`<div class=lrh>${nfl('tN','Anzahl Teams')}</div>`:''):`<div class=lcols>${col('hunter',HNP(g))}${col('hider','Hider')}</div>`)
    +(ui.pal&&!(P()[uid]||{}).w?palUI():'')
    +(host?`<div class="fl lrnd"><label>Teams auslosen<small>Rollen werden beim Start verteilt.</small></label><button class="sw ${rndOn(g)?'on':''}" role=switch aria-checked="${rndOn(g)}" aria-label="Teams auslosen" onclick="setRnd(${rndOn(g)?0:1})"></button></div>`:'')}
function lobRules(g){const s=g.s,R=(a,v)=>`<span>${a}</span><b>${v}</b>`;
  return `<div class=kv>`+(sa(g)?R('Spielart',saName(g))+(s.ev?R('Evakuierung','in den letzten '+(s.evT||0)+' Min'):'')+(bty(g)&&zmb(g)?R('Schneeball-Bremse',['aus','Ping-Takt','Takt + Ausfall'][+s.sb||0]):''):R('Modus',MDN[md(g)]||'Untertauchen'))+(zmb(g)?R(sa(g)?'Wartezeit nach dem Umdrehen':'Verwandlung',(s.zT??DEF.zT)+' s im '+(s.zR??DEF.zR)+'-m-Kreis')+R(sa(g)?'Ping wächst mit den Huntern':'Ping wächst mit der Horde',zPg(g)?'bis '+String(zCap(g)).replace('.',',')+'×':'nein'):'')+(rndOn(g)?R('Teams',rndH(g)+' '+HN(g)+(rndH(g)>1&&zth(g)?'s':'')+' werden ausgelost'):'')
    +R('Dauer',s.dur+' Min')+R('Zone',s.r0+' → '+s.rMin+' m')+R('Ping alle',mmss(s.ping))+R('Vorsprung',s.head+' Min')+R('Dead Drops · Meetings',(s.ddN||0)+' · '+(s.mtN||0))+R('Hunter-Boni',hbOn(g)?'an':'aus')+R('Terminal',s.hk?'an':'aus')
    +R('Festsetzen',fsOn(g)?fsRv(g)+' m · '+fsTv(g)/1000+' s':'aus')+R('Kompromittierung',s.tsol?'an':'aus')+R('Hider sehen einander',hpOn(g)?'ja':'nein')+R('Ausschluss bei Signalverlust',dqOn(g)?'nach '+gdv(g)+' s':'aus')+R('Replay aufzeichnen',s.rp?'an':'aus')+R('Runde fürs Balancing teilen',s.st!==false?'an (anonym)':'aus')+'</div>'}
// Balancing-Blatt: Regler (Hider- ↔ Hunter-freundlich, s/bk), aktuelle Werte, von Hand geänderte Werte mit „zurücksetzen“, geplante Besetzung
function balSheet(g){const s=g.s,{H,X}=balRoster(),k=balK(g),pl=plGet(),lr=lobRoster(),man=balMan(g);
  const stp_=(q,v,l)=>`<div class=mzb><small>${l}</small><div class=r><b>${v}</b><span class=pm><button class=n onclick="plStep('${q}',-1)" aria-label="${l} weniger">−</button><button class=n onclick="plStep('${q}',1)" aria-label="${l} mehr">+</button></span></div></div>`;
  const bt=bty(g),nT=tmN(g),tpt=bt?(pl&&pl.t)||Math.max(1,Math.round(H/nT)):0,lob=bt?(()=>{const a=[];for(let n=1;n<=nT;n++)a.push(tmMem(n).length);return 'Teams '+a.join(' · ')+', '+lr.X+' Hider'})():lr.H+' · '+lr.X;
  const dial=`<div class=mzd><div class=tr><span class=bar></span>${BALN.map((x,i)=>`<button class="st${i===k?' on':''}" style="left:${i*25}%" onclick="balKSet(${i})" aria-label="${x}"></button>`).join('')}</div><div class=lb><span>Hider</span><b>${BALN[k]}</b><span>${HNP(g)}</span></div></div>`;
  const mk=man.length?`<div class="bline adj">${ic('edit')}Von Hand angepasst: ${[...new Set(man.map(q=>BALL[q]))].join(', ')}<button onclick="balReset()">Alles zurücksetzen</button></div>`
    :`<div class=bline>${ic('bal')}${H&&X?'Passt sich an, wenn jemand dazukommt':'Sobald es '+HNP(g)+' und Hider gibt, passen sich die Werte an'}</div>`;
  const vals=`<div class=kv><span>Startzone</span><b>${s.r0} → ${s.rMin} m</b><span>Ping</span><b>alle ${mmss(s.ping)}</b><span>Vorsprung</span><b>${s.head} Min</b><span>Aufgaben</span><b>${(s.ddN||0)} Dead Drop · ${(s.mtN||0)} Meeting</b><span>Hunter-Boni</span><b>${s.hbN||0} auf Vorrat, alle ${mmss(s.hbC||0)}</b></div>`;
  const ros=(bt?`<div class="mz2 mz3">${big('tN','Teams')}${stp_('t',tpt,'Hunter je Team')}${stp_('X',X,'Hider')}</div>`:`<div class=mz2>${stp_('H',H,HNP(g))}${stp_('X',X,'Hider')}</div>`)
    +`<div class=zhint>${pl?`Geplant · in der Lobby ${lob} <button onclick="plOff()">Lobby verwenden</button>`:'Wie in der Lobby. Zum Planen die Zahlen ändern.'}</div>`;
  return dial+mk+vals+`<h3>Besetzung</h3>`+ros}

// §BONI Lobby-Bereich „Boni“ (Variante B): Kacheln mit Seite, Herkunft und Wert; Antippen öffnet das Fenster #bnd zum Einstellen
const nfl=(k,l,u)=>nf(k).replace(/<label>[^<]*<\/label>/,`<label>${l}${u?`<small>${u}</small>`:''}</label>`);
const BNS={hi:'<span class="chip ok">Hider</span>',hu:'<span class="chip hu">Hunter</span>'};
function bnDefs(g){const s=g.s,sv=!mu(g),bo=bonOn(g),tk=(s.ddN||0)+(s.mtN||0)>0,hb=hbOn(g),hz=hb&&(s.hbT||0)>0,au=!(s.bmR>0)&&!(s.bmT>0);
  const aut=`<div class="fl sub"><small class=mut>Auto: ${bmRv(Object.assign({},s,{bmR:0}))} m · ${fmt(bmTv(Object.assign({},s,{bmT:0}))*1000)} (0,2 × Startradius · 1 Ping-Intervall)</small></div>`;
  return{
    imm:{i:'shield',n:'Immunität',sd:'hi',src:'Safehouse',on:sv&&!!s.shOn,why:sv?'Safehouse ist aus':'nur im Modus Untertauchen',val:fmt((s.imm||120)*1000),
      d:'Bei keinem Ping sichtbar. Platz 1 im Safehouse bekommt die volle Dauer, Platz 2 die Hälfte.',f:()=>nfl('imm','Dauer','Platz 2 bekommt die Hälfte')},
    sat:{i:'sat',n:'Satellitenbild',sd:'hi',src:'Meeting, Dead Drop',on:bo&&tk,why:!bo?'Aufgaben-Belohnungen sind aus':'keine Dead Drops oder Meetings',val:sbV(s)+' s',
      d:'Zeigt einmal alle Hunter auf der Karte.',f:()=>nfl('sbT','Sichtbar für')},
    live:{i:'live',n:'Live-Standort',sd:'hu',src:'nach Fang',on:hb,why:'Hunter-Boni sind aus',val:(s.hbL||60)+' s',
      d:'Einen Hider eine Weile live verfolgen.',f:()=>nfl('hbL','Dauer')},
    ping:{i:'extra',n:'Extra-Ping',sd:'hu',src:'nach Fang',on:hb,why:'Hunter-Boni sind aus',val:'sofort',d:'Ortet sofort einmal alle Hider.',f:null},
    bmh:{i:'radar',n:'Hunter-Radar',sd:'hi',src:'Meeting, Dead Drop',on:bo&&tk,why:!bo?'Aufgaben-Belohnungen sind aus':'keine Dead Drops oder Meetings',val:`${bmRv(s)} m`,
      d:'Hider bekommen es beim Meeting oder Dead Drop: zählt, wie viele Hunter im Umkreis sind.',f:()=>nfl('bmR','Radius','0 = automatisch')+nfl('bmT','Dauer','0 = automatisch')+(au?aut:'')},
    bmx:{i:'radar',n:'Hider-Radar',sd:'hu',src:'Zeitbonus',on:hz,why:!hb?'Hunter-Boni sind aus':'kein Zeitbonus eingestellt',val:hz?'ab Min '+s.hbT:'aus',
      d:'Hunter bekommen es als Zeitbonus: zählt, wie viele Hider im Umkreis sind. Radius und Dauer wie beim Hunter-Radar.',f:()=>nfl('hbT','Zeitbonus ab Minute','0 = aus')+nfl('bmR','Radius','0 = automatisch')+nfl('bmT','Dauer','0 = automatisch')},
    ab:{i:'ear',n:'Abhören',sd:'hu',src:'Informant',on:bty(g)&&s.inf!==false,why:'Informanten sind aus',val:'½ Ping',d:INFB.ab[2](g)+' Das Team bekommt es, wenn es zuerst beim Informanten ist.',f:null},
    st:{i:'jam',n:'Störsender',sd:'hu',src:'Informant',on:bty(g)&&s.inf!==false,why:'Informanten sind aus',val:'½ Ping',d:INFB.st[2](g)+' Alternative zum Abhören beim Informanten.',f:null},
    bm:{i:'radar',n:'Radar',sd:'both',wide:1,on:(bo&&tk)||hz,why:'weder Aufgaben-Belohnungen noch Zeitbonus aktiv',
      src:`Hunter-Radar: ${bo&&tk?'Meeting, Dead Drop':'aus'} · Hider-Radar: ${hz?'Zeitbonus ab '+s.hbT+' Min':'aus'}`,val:`${bmRv(s)} m · ${fmt(bmTv(s)*1000)}${au?' (auto)':''}`,
      d:'Zählt, wie viele Gegner im Umkreis sind. Hider bekommen das Hunter-Radar beim Meeting oder Dead Drop, die Hunter das Hider-Radar als Zeitbonus.',
      f:()=>nfl('bmR','Radius','0 = auto')+nfl('bmT','Dauer','0 = auto')+aut+(hb?nfl('hbT','Hider-Radar kommt nach','Zeitbonus für die Hunter, 0 = aus'):'')},
    hb:{i:'hunter',n:'Hunter-Boni',sd:'hu',on:true,src:'',val:'',d:'Nach jedem Fang wählt der Hunter Live-Standort oder Extra-Ping. Dazu kommt das Hider-Radar als Zeitbonus.',
      f:()=>swt('hbOn',hb,'Hunter-Boni',hb?'an':'aus')+(hb?nfl('hbN','Vorrat','So viele Boni auf einmal')+nfl('hbC','Wartezeit','Bis ein neuer Bonus einsatzbereit ist'):'')}}}
function bnClose(){ui.bn=null;shClose('bnd')}
function bnSync(){const k=ui.bn;let e=$('bnd');if(!k||!G||G.status!=='lobby'||G.host!==uid){ui.bn=null;if(e)shClose(e);return}
  if(e&&e.contains(document.activeElement)&&document.activeElement.tagName==='INPUT')return;
  const d=bnDefs(G)[k];
  shOpen({id:'bnd',t:d.n,hp:`<span class=gci>${ic(d.i)}</span>`,hx:`<span class=bns>${d.sd==='both'?BNS.hi+BNS.hu:BNS[d.sd]}</span>`,
    h:`<p>${d.d}</p>`+(d.src?`<div class=rl><span>${d.on?'Woher':'Nicht im Spiel'}</span><small>${d.on?d.src:d.why}</small></div>`:'')+`<div class=bnf>${d.f?d.f():'<small class=sub>Dieser Bonus hat keine Einstellungen.</small>'}</div>`,
    f:`<button class=btn onclick="bnClose()">Fertig</button>`,close:()=>{ui.bn=null}})}

// §EINST-SEITEN Unterseiten der Einstellungen mit eigenem Layout (15.11.): Bild/Zeitstrahl oben, Sätze mit antippbaren Werten
// (Chip chp → großer Regler pop darunter, offener Wert in ui.ed), große Zahlen big, Karten card. Jede Einstellung aus FD hat hier ihren Platz.
const sv_=k=>G.s[k]??DEF[k]??hkDef(G.s)[k];
const fv=(k,v=sv_(k))=>{const u=FD[k]?FD[k][4]:'';if(u==='s')return v>=60?mmss(v):v+' s';if(u==='Min')return v+' Min';if(u==='m')return v+' m';if(u==='×')return String(v).replace('.',',')+'×';return String(v)};
const edGo=k=>{ui.ed=ui.ed===k?null:k;panel(1)};
const chp=(k,txt)=>`<button class="mzc${ui.ed===k?' on':''}" onclick="edGo('${k}')" aria-label="${FD[k]?FD[k][0]:k} ändern">${txt??fv(k)}</button>`;
const pop=(k,hint='',always)=>{if(!always&&ui.ed!==k)return'';const f=FD[k],v=sv_(k);
  return `<div class=mzp><button class=n onclick="stp('${k}',-1)" aria-label="${f[0]} weniger">−</button><div><input type=number inputmode=numeric value="${v}" min=${f[1]} max=${f[2]} step=${f[3]} onchange="setS('${k}',this.value,${f[1]},${f[2]})" aria-label="${f[0]}"><small>${f[4]==='s'&&v>=60?mmss(v)+' · ':f[4]&&f[4]!=='s'?f[4]+' · ':''}${hint||f[0]}</small></div><button class=n onclick="stp('${k}',1)" aria-label="${f[0]} mehr">+</button></div>`};
const big=(k,l)=>{const f=FD[k],v=sv_(k);return `<div class=mzb><small>${l||f[0]}</small><div class=r><b>${v}<span>${f[4]}</span></b><span class=pm><button class=n onclick="stp('${k}',-1)" aria-label="${f[0]} weniger">−</button><button class=n onclick="stp('${k}',1)" aria-label="${f[0]} mehr">+</button></span></div></div>`};
const card=(h,x,cls='')=>`<div class="mzk ${cls}">${h?`<h4>${h}</h4>`:''}${x}</div>`;
const swb=(k,on,fn)=>`<button class="sw ${on?'on':''}" role=switch aria-checked="${on}" aria-label="${k}" onclick="${fn}"></button>`;

// Zonenverlauf (Planung 17.12.): Schieber über die Spielminute (−Headstart … Dauer), Kreis im Bild und auf der Karte (draw, solange ui.sub==='zone')
const zpR=(s,m)=>m<0?s.r0:RadS(s,m*6e4);
const zpTx=(s,m)=>{const T=s.dur||60,X=Math.max(1,balRoster().X),r=zpR(s,m),q=Math.max(10,Math.round(Math.sqrt(Math.PI*r*r/X)/10)*10);
  return [m<0?'Headstart −'+(-m)+'′':'Min '+m,r+' m · ≈ '+q+' × '+q+' m pro Hider']};
function zpv(v){ui.zt=+v;const s=G.s,r=zpR(s,ui.zt),[a,b]=zpTx(s,ui.zt),c=$('zpc');if(c)c.setAttribute('r',(r*90/s.r0).toFixed(1));
  if($('zpm'))$('zpm').textContent=a;if($('zpr'))$('zpr').textContent=b;draw()}
// Karte (17.12. abends, Manuel): Schieber sitzt im Kästchen „Schrumpfen“; „Karte“ zeigt auf der Zone-Seite nur dieses Kästchen (ui.zmap)
// und setzt das Panel auf die Mitte (Anker data-mid direkt darunter), damit die Karte frei ist. Nochmal antippen = ganze Seite.
function zpMap(){ui.zmap=!ui.zmap;if(ui.zt==null)ui.zt=0;lobSheet();draw();setTimeout(()=>{if(G&&ui.zmap)fitZ(L.latLng(G.c.lat,G.c.lng).toBounds(G.s.r0*2))},280)}
// Zeile unter einem Einstellungs-Blatt: von Hand geänderte Werte (Balancing passt sie nicht mehr an) mit „zurücksetzen“
const balLine=(g,ks)=>{const m=ks.filter(k=>manOf(g)[k]);return m.length?`<div class="bline adj">${ic('edit')}Von Hand angepasst · Balancing ruht hier<button onclick="balReset([${m.map(k=>`'${k}'`).join(',')}])">Zurücksetzen</button></div>`:''};
function pgZone(g){const s=g.s,z=zoneSeq(s),n=z.length-1,T=s.dur||60,end=n*s.shrink,walk=Math.round(2*s.r0/80),cx=180,cy=100,R=90,sc=R/s.r0,rm=s.rMin*sc,
    zt=Math.max(-(s.head||0),Math.min(T,ui.zt??0)),[za,zb]=zpTx(s,zt);
  let rings='';const every=Math.max(1,Math.ceil(n/6));for(let i=every;i<n;i+=every)rings+=`<circle cx="${cx}" cy="${cy}" r="${(z[i]*sc).toFixed(1)}" fill="none" stroke="#e5484d" stroke-opacity=".25"/>`;
  const svg=`<svg class=mzv viewBox="0 0 360 200" role=img aria-label="Zone von ${s.r0} m auf ${s.rMin} m"><circle cx="${cx}" cy="${cy}" r="${R}" fill="#e5484d" fill-opacity=".08" stroke="#e5484d" stroke-width="2"/>${rings}
    <circle cx="${cx}" cy="${cy}" r="${rm.toFixed(1)}" fill="#e5484d" fill-opacity=".1" stroke="#e4e2dd" stroke-width="1.5" stroke-dasharray="5 4"/><line x1="${cx}" y1="${cy}" x2="${cx+R}" y2="${cy}" stroke="#e4e2dd" stroke-opacity=".45"/><circle id=zpc cx="${cx}" cy="${cy}" r="${(zpR(s,zt)*sc).toFixed(1)}" fill="#e5484d" fill-opacity=".18" stroke="#e5484d" stroke-width="2.5"/><circle cx="${cx}" cy="${cy}" r="3" fill="#e4e2dd"/>
    <text x="${cx+R+6}" y="${cy-5}" class=t1>${s.r0} m</text><text x="${cx+R+6}" y="${cy+12}" class=t2>Start</text><text x="${cx-rm-8}" y="${cy+4}" text-anchor="end" class=t1>${s.rMin} m</text><text x="${cx-rm-8}" y="${cy+20}" text-anchor="end" class=t2>Ende</text></svg>`;
  const sch=card('Schrumpfen',KR([['Schrumpft alle','shrink'],['Um','step']])+pop('shrink',`${n} Schritte bis ${s.rMin} m`)+pop('step',`${n} Schritte bis ${s.rMin} m`)
    +`<div class=mzzp><div class=r><input type=range min="${-(s.head||0)}" max="${T}" step=1 value="${zt}" oninput="zpv(this.value)" aria-label="Spielminute"><button class="lib${ui.zmap?' on':''}" onclick="zpMap()" aria-label="${ui.zmap?'Ganze Seite':'Auf der Karte ansehen'}">${ic('zone')}</button></div><small><b id=zpm>${za}</b> · <span id=zpr>${zb}</span></small></div>`);
  if(ui.zmap)return sch;
  return `<div class=mzleg style="justify-content:center"><span>Quer durch: ${walk} Min zu Fuß</span><span>${end<=T?'Kleinste Zone ab Min '+end:'Kleinste Zone wird nicht erreicht'}</span></div>`
    +`<div class=mz2>${big('r0','Startradius')}${big('rMin','Mindestradius')}</div>`
    +sch
    +card('Zone verlassen',`<p class="mzs s">Wer draußen ist, wird live gezeigt.</p>`+KR([['Scheidet aus nach','ot',(s.ot||0)>0?undefined:'nie'],['Sichtbar nach der Rückkehr','pen']])+pop('ot','Höchstens draußen · 0 = nie')+pop('pen','Sichtbar nach der Rückkehr'))
    +balLine(g,['r0','rMin','shrink','step'])+`<div class=zhint>Mitte und Rand der Zone auf der Karte ziehen · <button onclick="ctr()">Auf mich</button></div>`}

function pgZeit(g){const s=g.s,T=s.dur||60,h=s.head||0,p=(s.ping||60)/60,X=m=>10+340*(m+h)/(T+h);let pg=[];for(let t=p;t<=T+1e-6&&pg.length<400;t+=p)pg.push(t);
  // Headstart liegt vor der Spielzeit (Minute −h bis 0), Pings ab Minute 0 alle p Minuten; Striche alle 5 Min, Zahlen alle 15 Min
  let tk='';const T_=(m,l)=>`<line x1="${X(m).toFixed(1)}" y1="44" x2="${X(m).toFixed(1)}" y2="${l?51:48}" stroke="${l?'#5c6168':'#363b42'}"/>`;
  for(let m=-Math.floor((h-1e-6)/5)*5;m<=T;m+=5)if(m>-h)tk+=T_(m,m%15===0)+(m%15===0&&m>=0?`<text x="${X(m).toFixed(1)}" y="64" text-anchor="middle" class=t2>${m}′</text>`:'');
  if(h)tk+=T_(-h,1)+(X(0)-10>=28?`<text x="10" y="64" class=t2>−${h}′</text>`:'');
  const svg=`<svg class=mzv viewBox="0 0 360 70" role=img aria-label="${h} Min Headstart, dann ${pg.length} Pings in ${T} Minuten"><defs><pattern id=mzh width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#9ca1a8" stroke-opacity=".55" stroke-width="2"/></pattern></defs>
    <rect x="${X(0).toFixed(1)}" y="30" width="${(350-X(0)).toFixed(1)}" height="8" rx="4" fill="#272b30"/>${h?`<rect x="10" y="30" width="${(X(0)-10).toFixed(1)}" height="8" rx="4" fill="url(#mzh)"/><text x="10" y="18" class=t2>Headstart</text>`:''}
    ${pg.map(t=>`<circle cx="${X(t).toFixed(1)}" cy="34" r="${pg.length>30?2.5:4.5}" fill="#ff8a1f"/>`).join('')}${tk}</svg>`;
  return card('',svg+`<div class=mzleg><span><i style="background:#ff8a1f"></i>${pg.length} Pings</span><span><i style="background:#9ca1a8"></i>${h} Min Headstart</span></div>`,'tl')
    +(klOn()?`<div class="mz2 mz3">${big('dur','Dauer')}${big('head','Headstart')}${bigP(s)}</div>`
      :`<div class=mz2>${big('dur','Dauer')}${big('head','Headstart')}</div>`+card('Pings',pop('ping','Abstand zwischen zwei Pings',1)))+balLine(g,['ping','head'])}
// Befund 5: Ping im gleichen kleinen Feld wie Dauer und Headstart (Wert als m:ss)
const bigP=s=>`<div class=mzb><small>Ping alle</small><div class=r><b>${mmss(s.ping)}<span>Min</span></b><span class=pm><button class=n onclick="stp('ping',-1)" aria-label="Ping seltener">−</button><button class=n onclick="stp('ping',1)" aria-label="Ping öfter">+</button></span></div></div>`;

const KR=rows=>`<div class=mzkv>${rows.filter(Boolean).map(([l,k,z])=>`<div><span>${l}</span>${chp(k,z)}</div>`).join('')}</div>`;   // layout (Impeccable 20.12.): Werte als Zeilen
function pgTasks(g){const s=g.s,sv=!mu(g),bo=bonOn(g),T=s.dur||60,it=[],off=[];
  const rw=x=>bo?`<small class=rw>Belohnung: ${x}</small>`:'';
  // Erklärung je Aufgabe (nur mit „?“), auch bei Aufgaben, die noch nicht im Spiel sind; Regeln wie Spielregeln-PDF
  const im=s.imm||120,X={'Dead Drop':'Ein Hider legt am markierten Ort ein Dossier ab, ein zweiter holt es dort ab. Die App wählt beim Start zwei Hider, die nah beieinander sind, und einen Ort in ihrer Nähe'+(msOn()?', möglichst höchstens 400 m von beiden entfernt':'')+'.',
    Meeting:(msOn()?'Zwei Hider, die beim Start mindestens 150 m auseinander sind, machen im Chat einen Treffpunkt aus. ':'Zwei Hider, die beim Start nah beieinander sind, machen im Chat einen Treffpunkt aus. ')+'Sind sie höchstens 40 m auseinander, bestätigen beide das Treffen.',
    Safehouse:'Ein markierter Ort mit zwei Plätzen. Wer zuerst dort eincheckt, bekommt den besseren.',
    Evakuierung:'In den letzten Minuten öffnet sich ein Abholpunkt. Wer ihn erreicht und bestätigt, ist in Sicherheit.',
    Terminal:`Die Hider hacken in einer Zone, die auch die Hunter kennen. Mehrere zusammen sind schneller. Gelingt der Hack, sehen sie die Hunter kurz live. Scheitert er, bekommen die Hunter ein Sperrgebiet.`},xp=n=>`<small class=xp>${X[n]}</small>`;
  const cnt=k=>`<span class=mzn><button class=n onclick="stp('${k}',-1)" aria-label="weniger">−</button><b>${s[k]||0}</b><button class=n onclick="stp('${k}',1)" aria-label="mehr">+</button></span>`;
  const add=(t,tk,lab,q,name,ctl,sub,more)=>it.push({t,h:`<div class=mzl>${tk?chp(tk,lab):`<span class=mzl0>${lab}</span>`}</div><div class=mztc><div class=mzt><span class=q>${ic(q)}</span><b>${name}</b>${ctl}${xp(name)}${sub}</div>${more||''}</div>`});
  if((s.ddN||0)>0)add(s.ddT||0,'ddT',(s.ddT||0)+'′','box','Dead Drop',cnt('ddN'),rw('Satellitenbild und Hunter-Radar, per Zufall verteilt'),pop('ddT','Dead Drop ab'));else off.push(['Dead Drop','box',"setS('ddN',1,0,9)"]);
  if((s.mtN||0)>0)add(s.mtT||0,'mtT',(s.mtT||0)+'′','meet','Meeting',cnt('mtN'),rw('jeder wählt Hunter-Radar oder Satellitenbild'),pop('mtT','Meeting ab'));else off.push(['Meeting','meet',"setS('mtN',1,0,9)"]);
  const su=saUI(g),ev=su&&saV(g).ev;   // Spielarten: Safehouse immer als eigener Schalter (nie verpflichtend), Evakuierung als eigene Aufgabe
  if(sv||su){if(s.shOn)add(s.shT||0,'shT',(s.shT||0)+'′','home','Safehouse',swb('Safehouse',1,"setB('shOn','0')"),rw(`Immunität (Platz 1: ${fmt(im*1000)}, Platz 2: ${fmt(im*500)})`),pop('shT','Safehouse ab'));else off.push(['Safehouse','home',"setB('shOn','1')"])}
  if(su){if(ev)add(T-(s.evT||0),null,(T-(s.evT||0))+'′','exit','Evakuierung',swb('Evakuierung',1,"saSet('ev',false)"),'',KR([['Offen in den letzten','evT']])+pop('evT','Evakuierung in den letzten'));else off.push(['Evakuierung','exit',"saSet('ev',true)"])}
  else if(!sv)add(T-(s.evT||0),null,(T-(s.evT||0))+'′','exit','Evakuierung','','',KR([['Offen in den letzten','evT']])+pop('evT','Evakuierung in den letzten'));
  if(s.hk)add(sv_('hkS'),'hkS',sv_('hkS')+'′','hack','Terminal',swb('Terminal',1,'setHk(0)'),'',
    (entOn()&&!ui.hkv?`<div class=mzkv><div><span>Zone ${s.hkZ} m · ${fmt((s.hkT||0)*1000)} · ${s.hkN} Versuche</span><button class=mzc onclick="ui.hkv=1;panel(1)">Werte ${ic('chev')}</button></div></div>`:KR([['Zone (Radius)','hkZ'],['Hackdauer allein','hkT'],['Versuche','hkN'],['Gegenüberwachung','hkR'],['Sperrgebiet (Radius)','ozR']]))+pop('hkS','Terminal ab')+['hkZ','hkT','hkN','hkR','ozR'].map(q=>pop(q)).join(''));
  else off.push(['Terminal','hack','setHk(1)']);
  it.sort((a,b)=>a.t-b.t);
  const nh=plGet()?balRoster().X:Object.values(P()).filter(p=>p.role==='hider'&&!p.w).length,pr=(s.ddN||0)+(s.mtN||0),nT=(su?(s.shOn?1:0)+(ev?1:0):sv?(s.shOn?1:0):1)+pr+(s.hk?1:0);
  return (su?card('',saSw(g,'mu')):'')+`${entOn()?'':'<p class=mzlead>Wann welche Aufgabe dazukommt. Die Minute antippen, um sie zu verschieben.</p>'}<div class=mztl>${it.map(x=>x.h).join('')}${off.map(([n,q,fn])=>`<div class=mzl><span class=mzl0>—</span></div><div class=mztc><div class="mzt off"><span class=q>${ic(q)}</span><b>${n}</b><button class=mza onclick="${fn}">Hinzufügen</button>${xp(n)}</div></div>`).join('')}</div>`
    +(pr>0&&2*pr>=nh?`<small class=mut>Alle ${nh} Hider haben eine Aufgabe. Fällt ein Partner aus und ist niemand frei, ${s.tsol||!sv?'macht der andere allein weiter':'verfällt die Aufgabe'}.</small>`:'')
    +(pr>0?swt('tsol',!!s.tsol,'Kompromittierung','Gefangene verraten den Ort ihrer Aufgabe, wenn kein Ersatz frei ist. Der Partner kann sie allein erledigen.'):'')
    +(nT>0?KR([['Abstand der Orte zur Zonenmitte','taskR',(s.taskR||0)>0?'bis '+fv('taskR'):'automatisch']])+pop('taskR','Aufgabenradius · 0 = automatisch'):'')
    +(nT>0?`<small class=mut>Die Werte der Belohnungen stellst du unter <b style="color:var(--fg)">Boni</b> ein.</small>`:'')+balLine(g,['ddN','mtN','shOn','hkZ','hkT','hkR','hkS','hkN','ozR'])}

const TRIS='<svg class=t viewBox="0 0 56 56"><path d="M28 4 L53 51 L3 51Z" fill="var(--panel)" stroke="#4fb3f0" stroke-width="2.5" stroke-linejoin="round"/></svg>';
function pgBon(g){const s=g.s,D_=bnDefs(g),sv=!mu(g),hb=hbOn(g),sel=ui.ed&&ui.ed.startsWith('b:')?ui.ed.slice(2):null,bt=bty(g);
  const I=(key,def,icn,tri,label,val)=>{const d=D_[def];return `<button class="mzi${d.on?'':' off'}${sel===key?' sel':''}" onclick="edGo('b:${key}')" aria-label="${label} einstellen"><span class="o${tri?' tri':''}">${tri?TRIS:''}${ic(icn)}</span><b>${label}</b><small>${d.on?val:'aus'}</small></button>`};
  const SH=(keys,map)=>{const k=keys.find(x=>x===sel);if(!k)return'';const d=D_[map[k]];return `<div class=mzsh style="--x:${16+(keys.indexOf(k)%3)*33}%"><p class="mzs s">${d.d}</p>${d.on?'':`<small class=mut>Nicht im Spiel: ${d.why}</small>`}${d.f?d.f():''}</div>`};
  const hi=['imm','sat','bm1'],hu=['live','ping','bm2'].concat(bt?['ab','st']:[]),map={imm:'imm',sat:'sat',bm1:'bmh',live:'live',ping:'ping',bm2:'bmx',ab:'ab',st:'st'};
  return (sv?'':swt('bon',s.bon!==false,'Belohnungen für Dead Drop und Meeting','Aus: Aufgaben bringen nur den Missionserfolg'))
    +`<p class=mzlead>So sehen die Boni im Spiel aus. Antippen zum Einstellen.</p>`
    +`<div class=mzh><h3>Hider</h3><small>aus Aufgaben</small></div><div class=mzg>${I('imm','imm','shield',0,'Immunität',fmt((s.imm||120)*1000))+I('sat','sat','sat',0,'Satellitenbild',fv('sbT',sbV(s)))+I('bm1','bmh','radar',0,'Hunter-Radar',bmRv(s)+' m')}</div>`+SH(hi,map)
    +`<div class=mzh><h3>Hunter</h3><small>nach jedem Fang</small></div><div class=mzg>${I('live','live','live',1,'Live-Standort',fv('hbL'))+I('ping','ping','extra',1,'Extra-Ping','sofort')+I('bm2','bmx','radar',1,'Hider-Radar',(s.hbT||0)>0?'ab Min '+s.hbT:'aus')+(bt?I('ab','ab','ear',1,'Abhören','½ Ping')+I('st','st','jam',1,'Störsender','½ Ping'):'')}</div>`+SH(hu,map)
    +(hb?KR([['Boni auf Vorrat','hbN'],['Neuer Bonus nach','hbC']])+pop('hbN','Vorrat')+pop('hbC','Wartezeit nach Fang'):'')
    +swt('hbOn',hb,'Hunter-Boni','Live-Standort und Extra-Ping nach jedem Fang')
    +balLine(g,['imm','hbN','hbC','hbL'])}

// Umdrehen statt Zombie (Spielarten): gleiche Seite ohne Grün und ohne Zombie-Wörter
function pgZmb(g){const h=pgZmb0(g);return saUI(g)?zw(h).replace(/#58c322/g,'#8d99a8').replace(/#7ee04a/g,'#fff'):h}
function pgZmb0(g){const s=g.s,pgr=zPg(g),zc=zCap(g),p0=s.ping||60;
  const cau='<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="9" fill="#eab308" stroke="#e4e2dd" stroke-width="2"/><path d="M8 8 L22 22 M22 8 L8 22" stroke="#e5484d" stroke-width="2.5"/></svg>',
    wai='<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="12" fill="none" stroke="#58c322" stroke-width="1.5" stroke-dasharray="3 3"/><circle cx="15" cy="15" r="5" fill="#eab308" stroke="#e4e2dd" stroke-width="1.5"/></svg>',
    zom='<svg viewBox="0 0 30 30"><path d="M15 3 L27 26 L3 26Z" fill="#eab308" stroke="#7ee04a" stroke-width="2.5" stroke-linejoin="round"/></svg>';
  let ch='';if(pgr){const all=Object.values(P()).filter(p=>p.role&&!p.w),pl=plGet(),n=Math.max(3,pl?pl.H+pl.X:all.length),H0=Math.max(1,pl?pl.H:rndOn(g)?rndH(g):all.filter(p=>p.role==='hunter').length||1),X0=Math.max(1,n-H0),pts=[];
    for(let H=H0;H<n;H++){const X=n-H;pts.push([H,Math.max(30,Math.min(zc*p0,Math.round(p0*Math.sqrt((H/X)/(H0/X0))/10)*10))])}
    const W=300,mx=zc*p0,px=i=>24+i*(W-48)/Math.max(1,pts.length-1),py=v=>84-60*(v-30)/Math.max(1,mx-30);
    ch=`<svg class=mzv viewBox="0 0 ${W} 108" role=img aria-label="Ping je Zahl der Zombies"><line x1="18" y1="${py(mx).toFixed(0)}" x2="${W-6}" y2="${py(mx).toFixed(0)}" stroke="#363b42" stroke-dasharray="4 4"/><text x="18" y="${(py(mx)-5).toFixed(0)}" class=t2>Deckel ${String(zc).replace('.',',')}×</text>
      <path d="M${pts.map((q,i)=>px(i).toFixed(0)+' '+py(q[1]).toFixed(0)).join(' L')}" fill="none" stroke="#58c322" stroke-width="2"/>${pts.map((q,i)=>`<circle cx="${px(i).toFixed(0)}" cy="${py(q[1]).toFixed(0)}" r="3.5" fill="#58c322"/><text x="${px(i).toFixed(0)}" y="${(py(q[1])-8).toFixed(0)}" text-anchor="middle" class=t3>${mmss(q[1])}</text><text x="${px(i).toFixed(0)}" y="102" text-anchor="middle" class=t2>${q[0]}</text>`).join('')}</svg><small class="mut cap">Ping-Abstand je Zahl der Zombies (${n} Spieler)</small>`}
  return `<div class=mzf><div class=n>${cau}<b>Gefangen</b><small>am Fangort</small></div><span class=a>›</span><div class=n>${wai}<b>${chp('zT')}</b><small>im ${chp('zR')} Kreis warten</small></div><span class=a>›</span><div class="n z">${zom}<b>Zombie</b><small>jagt mit</small></div></div>`
    +pop('zT','Verwandlungszeit · wer den Kreis verlässt, beginnt von vorn')+pop('zR','Verwandlungsradius')
    +card('',swt('zP',pgr,'Ping wächst mit der Horde','Je mehr Zombies und je weniger Hider, desto seltener der Ping')+(pgr?ch+KR([['Ping-Deckel (× Start-Ping)','zC']])+pop('zC','Ping-Deckel (× Start-Ping)'):''))
    +swt('zB',zEarly(g),'Zeitbonus nur für frühe Zombies','Den Zeitbonus bekommt nur, wer zur Bonus-Minute schon Zombie ist')}

// ===== js/17-dock.js =====
// §SPIEL-PANEL Panel im Spiel (Variante A): Boni als runde Knöpfe (Hider Kreis, Hunter Dreieck), Aufträge als Zeilen (lila Quadrat);
// Antippen öffnet das Fenster #gd mit Erklärung und Bestätigung (gdShow/gdSync/gdClose). Meeting: Wunsch-Bonus im Fenster wählen und einloggen.
const gDis=d=>d===null?'–':d>=1000?(d/1000).toFixed(1).replace('.',',')+' km':d+' m';
const gGo=(t,fn,cl='')=>`<button class="ggo ${cl}" onclick="event.stopPropagation();${fn}">${t}</button>`,gDst=d=>`<span class=gdst>${gDis(d)}</span>`,gOk='<span class="chip ok">✓</span>';
const gG=(l,j)=>({l,j,toString(){return gGo(l,j)}});   // Aktion einer Aufgabe: als Knopf in Zeilen, als Hauptaktion im Dock
const gRow=o=>`<div class="grow${o.done?' done':''}${o.c&&!o.done?' cmp':''}" onclick="gdShow('${o.dk}')" role=button aria-label="${esc(o.n)}: Details"><span class=gsq>${ic(o.i)}</span><div><b>${o.n}</b><small>${o.sub}</small></div>${o.r||''}${o.pn||''}</div>`;
// Hauptaufgabe im Dock selbst wählen (Neu, Manuel 23.12.): Stecknadel in der Aufgabenliste; gilt, bis die Aufgabe erledigt ist
const tkPk=()=>'tkp_'+code+'_'+((G&&G.rn)||0),tkPn=()=>entOn()?LS[tkPk()]||'':'';
function tkPin(id,e){if(e)e.stopPropagation();LS[tkPk()]=tkPn()===id?'':id;vib(15);gdSync();panel(1)}
const gPin=id=>`<button class="gpn${tkPn()===id?' on':''}" onclick="tkPin('${id}',event)" aria-label="${tkPn()===id?'Nicht mehr im Dock anzeigen':'Im Dock anzeigen'}" aria-pressed="${tkPn()===id}">${ic('pn')}</button>`;
const GTRI='<svg class=t viewBox="0 0 50 46" aria-hidden=true><path d="M25 3L47.5 43H2.5Z" fill="#0b0e12" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>';
// Countdown im Panel ohne Neuaufbau: Text wird jede Sekunde in cdTick aktualisiert (Neuaufbau störte das Scrollen, v. a. am iPhone)
const cdT=(end,p)=>`<span data-cd="${end}" data-p="${p}">${p}${fmt(Math.max(0,end-now()))}</span>`;
function cdTick(t){document.querySelectorAll('[data-cd]').forEach(e=>{const x=e.dataset.p+fmt(Math.max(0,+e.dataset.cd-t));if(e.textContent!==x)e.textContent=x})}
const // Lange Bonusnamen passen nicht in die 76 px breiten Knöpfe: weiche Trennstellen (Gegen-überwachung, Satelliten-bild)
gShy=n=>String(n).replace('Gegenüberwachung','Gegen\u00adüberwachung').replace('Satellitenbild','Satelliten\u00adbild'),
gBtn=o=>`<button class=gb onclick="gdShow('${o.dk}')" aria-label="${esc(o.n)}"><span class="gci${o.tri?' tri':''}${o.off?' off':''}">${o.tri?GTRI:''}${o.run?'<i class=gring></i>':''}${ic(o.i)}${o.nw?'<span class=gnew>neu</span>':''}</span><span>${gShy(o.n)}</span><small>${o.s}</small></button>`;
// --- Hider: Boni
const ITX=(g,i)=>i.type==='radar'?['sat','Satellitenbild',klOn()?`Zeigt, wo alle Hunter in diesem Moment stehen. Die Positionen bleiben ${sbV(g.s)} s auf der Karte. Die Hunter merken nichts.`:`Zeigt ${sbV(g.s)} s lang alle Hunter auf der Karte. Die Hunter merken nichts.`]
  :i.type==='bm'?['radar','Hunter-Radar',`Zählt ${fmt(bmTv(g.s)*1000)} lang, wie viele Hunter im Umkreis von ${bmRv(g.s)} m um dich sind. Jede Änderung meldet die App. Die Hunter merken nichts.`]
  :['shield','Immunität',`${fmt(i.sec*1000)} lang tauchst du bei keinem Ping auf und kannst nicht live geortet werden. Fangen kann man dich trotzdem.`];
const ISRC=id=>id==='sh'?'aus dem Safehouse':/^d\d[ab]$/.test(id)?'aus dem Dead Drop':/^m\d+m$/.test(id)?'aus dem Meeting':'';
function gItems(g,me_,t){const o=[],a=bmMine(g,t),im=(me_.immUntil||0)>t;
  myItems(g).forEach(i=>{const [ic_,n,d]=ITX(g,i),used=!!(me_.used&&me_.used[i.id]),run=i.type==='bm'&&a&&a.id===i.id;
    o.push({dk:'bi:'+i.id,i:ic_,n,d,src:ISRC(i.id),off:used&&!run,run,s:run?cdT(a.end,'läuft '):used?'eingesetzt':i.type==='bm'?`${bmRv(g.s)} m · ${fmt(bmTv(g.s)*1000)}`:i.type==='radar'?sbV(g.s)+' s':fmt(i.sec*1000),
      can:!used&&!(i.type==='bm'&&a)&&!(i.type==='imm'&&im),why:used?'Schon eingesetzt.':i.type==='bm'&&a?'Dein anderes Radar läuft noch.':i.type==='imm'&&im?'Dein Schutz läuft noch.':'',
      go:i.type==='radar'?`useRadar('${i.id}')`:i.type==='bm'?`useBm('${i.id}')`:`useImm('${i.id}',${i.sec})`})});
  if(hkHolder(g)===uid)o.push({dk:'bi:cm',i:'sat',n:'Gegenüberwachung',d:`Alle Hider sehen ${hkRv(g)} s lang die Standorte aller Hunter. Die Hunter bekommen sofort eine Meldung.`,src:'aus dem Hack',s:hkRv(g)+' s',can:true,go:'hkCmUse()'});
  return o}
function gBonH(g,me_,t){const o=gItems(g,me_,t);if(!o.length)return'';
  return `<div class=gsec><h3>Deine Boni</h3><small class=mut>Antippen zum Einsetzen</small></div><div class=gbons>${o.map(gBtn).join('')}</div>`}
// --- Hider: Aufträge
function gTasks(g,t){const T=g.tasks||{},o=[],im=g.s.imm||120,bo=bonOn(g),d_=k=>pos&&k&&k.loc?Math.round(D(pos,k.loc)):null;
  ['sh','ev'].forEach(id=>{const k=T[id];if(!k||t<k.t0)return;const d=d_(k),near=d!==null&&d<=40;
    if(id==='sh'){const r=rankOf(k.in,uid),ins=Object.keys(k.in||{}).length;
      if(r)o.push({id,i:'home',n:'Safehouse',sub:`Eingecheckt, Platz ${r}`+(r>2?' (ohne Belohnung)':''),done:1,r:gOk});
      else if(ins>=2)o.push({id,i:'home',n:'Safehouse',sub:'Beide Plätze vergeben',done:1});
      else o.push({id,i:'home',n:`Safehouse · ${2-ins} ${2-ins===1?'Platz':'Plätze'} frei`,sub:`Belohnung: Immunität ${fmt(im*1000)}`+(ins?'':` (Platz 2: ${fmt(im*500)})`),d,r:near?gG('Einchecken',"chk('sh')"):gDst(d)})}
    else o.push({id,i:'exit',n:'Evakuierung',sub:'Hier bist du in Sicherheit',d,r:near?gG('Bestätigen',"chk('ev')"):gDst(d)})});
  Object.keys(T).filter(isDd).sort().forEach(id=>{const k=T[id];if(t<k.t0)return;const mA=k.a===uid,mB=k.b===uid;if(!mA&&!mB)return;const d=d_(k),near=d!==null&&d<=40,
      mine=bo?myItems(g).find(i=>i.id===id+(mA?'a':'b')):null;
    if(k.ex)o.push({id,i:'box',n:'Dead Drop',sub:'Verfallen: dein Partner ist ausgeschieden',done:1});
    else if(k.fin||k.pick||(mA&&k.dep))o.push({id,i:'box',n:'Dead Drop',sub:mine?'Erledigt · Belohnung: '+ITN(mine):'Erledigt',done:1,r:gOk});
    else if(k.sol===uid)o.push({id,i:'box',n:'Dead Drop allein erledigen',sub:solSb(g,k),c:k.cmp,d,r:near?gG('Bestätigen',`chk('${id}')`):gDst(d)});
    else if(mA)o.push({id,i:'box',n:'Dead Drop deponieren',sub:bo?'Belohnung: Dossier (Zufall)':'Datenträger ablegen',d,r:near?gG('Deponieren',`chk('${id}')`):gDst(d)});
    else if(!k.dep)o.push({id,i:'box',n:'Dead Drop abholen',sub:'Warte, bis dein Informant deponiert hat',d:1e7,r:'<span class=gdst>wartet</span>'});
    else o.push({id,i:'box',n:'Dead Drop abholen',sub:k.cmp?'Kompromittiert · '+HNP(g)+' kennen den Ort':bo?'Belohnung: der andere Bonus aus dem Dossier':'Datenträger abholen',c:k.cmp,d,r:near?gG('Abholen',`chk('${id}')`):gDst(d)})});
  Object.keys(T).filter(isMt).sort().forEach(id=>{const k=T[id];if(t<k.t0)return;const mA=k.a===uid,mB=k.b===uid;if(!mA&&!mB)return;
    const ot=mA?k.b:k.a,on=esc((P()[ot]||{}).name||'Partner'),bon=bo&&!k.sol,my=(k.p||{})[uid]||{},op=(k.p||{})[ot]||{},CH=MTC(g);
    if(k.ex)return o.push({id,i:'meet',n:'Meeting',sub:'Verfallen: dein Partner ist ausgeschieden',done:1});
    if(k.fin)return o.push({id,i:'meet',n:'Meeting mit '+on,sub:bon&&my.c?'Erledigt · erhalten: '+CH[my.c]:'Erledigt',done:1,r:gOk});
    if(k.sol===uid){const d=d_(k),near=d!==null&&d<=40;return o.push({id,i:'meet',n:'Meeting allein erledigen',sub:solSb(g,k),c:k.cmp,d,r:near?gG('Bestätigen',`chk('${id}')`):gDst(d)})}
    const d=mtD(k),near=d!==null&&d<=40,can=near&&(!bon||(my.c&&my.c!==op.c));
    o.push({id,i:'meet',n:'Meeting mit '+on,sub:bon?(my.c?`Deine Wahl: ${CH[my.c]}`+(op.c?` · ${on}: ${CH[op.c]}`:''):'Wähle deinen Bonus'):'Trefft euch und bestätigt',d:d===null?1e6:d,
      r:my.ok?'<span class=gdst>bestätigt</span>':bon&&!my.c?gG('Wählen',`gdShow('t:${id}')`):can?gG('Bestätigen',`mtConfirm('${id}')`):gDst(d)})});
  return o}
const MTC=g=>({bm:'Hunter-Radar',rad:'Satellitenbild',imm:'Immunität '+fmt((g.s.imm||120)*1000)});
function gTaskH(g,t,me_){const o=gTasks(g,t),H=hkSt(g,t);let x='';
  if(H&&H.seen){const k=H.k,Z=hkZv(g),d=pos?Math.max(0,Math.round(D(pos,k.loc))-Z):null,inv=H.run&&H.run.p&&H.run.p[uid]&&!(H.run.x&&H.run.x[uid]);
    if(inv)x=hkHCard(g,t,me_);
    else if(H.run)o.push({id:'hk',i:'hack',n:'Terminal wird gehackt',sub:`${hkNames(H.run)||'Ein Hider'} hackt · ${Math.round(hkProg(g,H.run,t)*100)} % · Mithelfen macht es schneller`,d:d||0,r:d===0?gGo('Mithelfen','hkJoin()'):gDst(d)});
    else if(H.open)o.push({id:'hk',i:'hack',n:'Terminal',sub:'Belohnung: Immunität + Gegenüberwachung',d:d||0,r:d===0?gGo('Hacken','hkJoin()'):gDst(d)});
    else if(H.res)o.push({id:'hk',i:'hack',n:'Terminal',sub:H.res.k==='ok'?'Terminal gehackt':'Verteidigt von den Huntern',done:1,r:H.res.k==='ok'?gOk:''});
    else if(H.dead)o.push({id:'hk',i:'hack',n:'Terminal',sub:'Nicht mehr möglich',done:1})}
  if(!o.length&&!x)return'';
  o.sort((a,b)=>(a.done?1:0)-(b.done?1:0)||(a.d??1e7)-(b.d??1e7));
  return x+`<div class=gsec><h3>Aufträge</h3><small class=mut>Antippen für Details</small></div>`+o.map(r=>gRow(Object.assign({dk:'t:'+r.id},r,entOn()&&!r.done&&r.d!==1e7?{pn:gPin(r.id)}:{}))).join('')}
// --- Hunter: Boni
// Entrümpeln: kurze Zeile je Bonus in der Bonus-Wahl
const HBS={live:g=>`Einen Hider ${g.s.hbL||60} s live sehen`,ping:()=>'Alle Hider sofort einmal orten',bm:g=>`Hider im Umkreis von ${bmRv(g.s)} m zählen`};
const HBX={live:['live','Live-Standort',g=>`Du wählst einen Hider und siehst seinen Standort ${g.s.hbL||60} s lang live. Er bekommt eine Meldung.`],
  ping:['extra','Extra-Ping',()=>'Sofort einmal alle Hider orten (Doppelring auf der Karte). Die Hider erfahren davon.'],
  bm:['radar','Hider-Radar',g=>`Zählt ${fmt(bmTv(g.s)*1000)} lang, wie viele Hider im Umkreis von ${bmRv(g.s)} m um dich sind. Immune und hackende Hider zählen nicht. Die Hider merken nichts.`]};
function gBonHu(g,t){const tk=hbTokens(g,t),it=hbItems(g),N=g.s.hbN||2,o=[];
  tk.forEach(x=>o.push({dk:'hk:'+x.id,i:x.id==='time'?'radar':'gift',n:x.id==='time'?'Hider-Radar':'Neuer Bonus',s:x.id==='time'?'Zeitbonus':'Fang: wählen',tri:1,nw:1}));
  const bl=hbBlk(g,t);it.forEach(([id,i])=>{const X=HBX[i.k]||['gift',HBK[i.k],()=>''];o.push({dk:'hi:'+id,i:X[0],n:X[1],s:bl?'gesperrt':t>=i.av?'bereit':cdT(i.av,'in '),tri:1,off:bl||t<i.av})});
  const a=bmMine(g,t);if(a)o.push({dk:'hr',i:'radar',n:'Hider-Radar',s:cdT(a.end,'läuft '),tri:1,run:1});
  if(infOn(g))infItems(g,t).forEach(x=>o.push(x));
  return `<div class=gsec><h3>Deine Boni · ${it.length}/${N}</h3><small class=mut>${o.length?'Antippen zum Einsetzen':''}</small></div>`+(o.length?`<div class=gbons>${o.map(gBtn).join('')}</div>`:`<small class=mut>Noch keine Boni. Nach einem Fang darfst du einen wählen${(g.s.hbT||0)>0?`, zur Minute ${g.s.hbT} gibt es das Hider-Radar`:''}.</small>`)}
// --- Fenster
let gdK=null,mtSel={};
function gdShow(k){gdK=k;gdSync()}
function gdClose(){gdK=null;hbPick=null;hbLive=null;shClose('gd');panel(1)}
addEventListener('keydown',e=>{if(e.key==='Escape'&&gdK)gdClose()});
const GDTK=['box','hack','meet'];   // Aufgaben-Blätter: Symbol im Kopf lila wie im Dock
function gdHead(i,n,sub,tri){GDH={t:n,hp:`<span class="gci${tri?' tri':''}${GDTK.includes(i)?' tk':''}">${tri?GTRI:''}${ic(i)}</span>`};return sub?`<small class=sub>${sub}</small>`:''}   // Titel und Symbol gehen in den Kopf des Blatts
function gdBody(k,g,t,me_){const [kind,id]=k.split(/:(.*)/);
  if(kind==='bi'){const b=gItems(g,me_,t).find(x=>x.dk===k);if(!b)return null;
    return gdHead(b.i,b.n,b.src)+`<p>${b.d}</p>`+(b.can?`<div class=row><button class=g onclick="gdClose()">Später</button><button class=guse onclick="${b.go};gdClose()">Jetzt einsetzen</button></div>`:`<p><b>${b.why||'Gerade nicht möglich.'}</b></p><button class=g onclick="gdClose()">Schließen</button>`)}
  if(kind==='t'){if(isMt(id))return gdMeet(g,t,id);
    if(id==='hk'){const c=hkHCard(g,t,me_);return c?c.replace('<div class=tk>','<div>')+`<button class=g onclick="gdClose()">Schließen</button>`:null}
    const T=g.tasks||{},ids=[];['sh','ev'].forEach(i=>{if(T[i]&&t>=T[i].t0)ids.push(i)});Object.keys(T).filter(isDd).sort().forEach(i=>{const q=T[i];if(t>=q.t0&&(q.a===uid||q.b===uid))ids.push(i)});
    Object.keys(T).filter(isMt).sort().forEach(i=>{const q=T[i];if(t>=q.t0&&(q.a===uid||q.b===uid))ids.push(i)});
    const cs=hTasks(g,t).split('<div class=tk>').slice(1),c=cs[ids.indexOf(id)];if(!c)return null;
    return '<div>'+c+`<button class=g onclick="gdClose()" style="margin-top:4px">Schließen</button>`}
  if(kind==='hk'||kind==='hi'||kind==='hr')return gdHb(g,t,kind,id);
  if(kind==='if'||kind==='ib'||kind==='ia')return infGd(g,t,kind,id);
  if(kind==='tl'){let x=gTaskH(g,t,me_);if(x&&entOn())x=x.replace(/<small>Belohnung[^<]*<\/small>/g,'');return x?gdHead('box','Aufgaben')+x.replace(/<div class=gsec>.*?<\/div>/,''):null}
  if(kind==='hh'){const x=hkHunterCard(g,t,me_);return x?gdHead('hack','Terminal')+(entOn()?x.replace(/<div class=hd>[\s\S]*?<\/div>/g,''):x):null}   // Blattkopf sagt schon „Terminal“
  return null}
function gdMeet(g,t,id){const k=(g.tasks||{})[id];if(!k)return null;const ot=k.a===uid?k.b:k.a,on=esc((P()[ot]||{}).name||'Partner'),my=(k.p||{})[uid]||{},op=(k.p||{})[ot]||{},CH=MTC(g),bon=bonOn(g)&&!k.sol;
  if(k.fin||k.ex||k.sol)return gdHead('meet',k.sol&&!k.b?'Meeting allein':'Meeting mit '+on)+`<p>${k.fin?'Treffen erfolgreich.'+(bon&&my.c?' Du hast '+CH[my.c]+' erhalten.':''):k.ex?'Verfallen: dein Partner ist ausgeschieden.':solTx(g,k)}</p><button class=g onclick="gdClose()">Schließen</button>`;
  const sel=mtSel[id]||my.c||'',d=mtD(k),near=d!==null&&d<=40,can=near&&(!bon||(my.c&&my.c!==op.c));
  const opt=(c,i,n,tx)=>`<button class="gopt${sel===c?' on':''}${op.c===c?' taken':''}" ${my.ok?'disabled':''} onclick="mtSel['${id}']='${c}';gdSync()"><span class=gci>${ic(i)}</span><span><b>${n}</b><small>${tx}</small>${op.c===c?`<small class=gtk>${on} hat das schon gewählt</small>`:''}</span></button>`;
  if(klOn()){   // Befund 3: Antippen = gewählt, eine Statuszeile, Nachricht im Kopf, Entfernung als Zeile
    const kopt=(c,i,n,tx)=>`<button class="gopt${my.c===c?' on':''}${op.c===c?' taken':''}" ${my.ok?'disabled':''} onclick="mtSel['${id}']='${c}';mtChoice('${id}','${c}')"><span class=gci>${ic(i)}</span><span><b>${n}</b><small>${tx}</small></span>${my.c===c?`<span class=gsel>${ic('check')}</span>`:''}</button>`;
    let b=gdHead('meet','Meeting mit '+on);
    GDH.ex=`<button class=hdb onclick="chOpenDm('${ot}');gdClose()" aria-label="Nachricht an ${on}">${ic('chat')}</button>`;
    if(bon)b+=kopt('bm','radar','Hunter-Radar',`${fmt(bmTv(g.s)*1000)} lang Hunter in ${bmRv(g.s)} m zählen`)+kopt('rad','sat','Satellitenbild',`Standorte aller Hunter als Momentaufnahme (${sbV(g.s)} s sichtbar)`)
      +`<small class=mut>${on}: ${op.c?CH[op.c]+(op.c===my.c?' – wählt anders!':''):'wählt noch'}${op.ok?' · hat bestätigt':''}</small>`;
    if(my.ok)return b+(mbOn()?`<button class=g disabled>Warte auf Partner …</button>`:`<p><b>Du hast bestätigt.</b> Warte auf ${on}.</p>`)+`<button class=lnk onclick="mtUndo('${id}')">Bestätigung zurücknehmen</button>`;
    return b+(can?`<button onclick="mtConfirm('${id}')">Treffen bestätigen</button>`:d!==null&&d<=40?`<p class=gfar>${ic('meet')}<span>${bon&&!my.c?'Erst einen Bonus wählen':'Ihr müsst verschieden wählen'}</span></p>`
      :`<p class=gfar>${ic('zone')}<span>${d===null?'Standort von '+on+' unbekannt':`Noch <b>${d} m</b> zu ${on}`}</span><small>dann bestätigen</small></p>`)}
  let b=gdHead('meet','Meeting mit '+on,'Einigt euch im privaten Chat auf einen Ort.');
  if(bon){b+=`<p>Jeder wählt einen Bonus, ihr müsst unterschiedlich wählen.</p>`+opt('bm','radar','Hunter-Radar',`Zählt ${fmt(bmTv(g.s)*1000)} lang die Hunter in ${bmRv(g.s)} m.`)+opt('rad','sat','Satellitenbild',`Zeigt ${sbV(g.s)} s lang alle Hunter.`);
    b+=`<small class=mut>${on} wählt: ${op.c?CH[op.c]:'noch nichts'} · ${op.ok?'hat bestätigt ✓':'noch nicht bestätigt'}</small>`;
    if(!my.ok)b+=sel&&sel!==my.c?`<button class=guse onclick="mtChoice('${id}','${sel}')">${my.c?'Wahl ändern':'Wahl einloggen'}: ${CH[sel]}</button>`:my.c?`<small class=gok>✓ Eingeloggt: ${CH[my.c]}</small>`:`<small class=mut>Tippe einen Bonus an, dann einloggen.</small>`}
  b+=my.ok?`<p><b>Du hast das Treffen bestätigt.</b> Warte auf ${on}.</p><button class=g onclick="mtUndo('${id}')">Bestätigung zurücknehmen</button>`
    :`<button ${can?'':'class=g disabled'} onclick="mtConfirm('${id}')">Treffen bestätigen${can?'':(d===null?' (Standort des Partners unbekannt)':d>40?' (noch '+d+' m)':bon&&!my.c?' (erst Wahl einloggen)':bon?' (Wahl muss sich unterscheiden)':'')}</button>`;
  return b+`<div class=row><button class=g onclick="chOpenDm('${ot}');gdClose()">Nachricht an ${on}</button><button class=g onclick="gdClose()">Schließen</button></div>`}
function gdHb(g,t,kind,id){const it=hbItems(g),N=g.s.hbN||2,full=it.length>=N;
  if(hbPick)return gdHead('gift','Vorrat voll','',1)+`<p>Welchen Bonus ersetzt du durch ${HBK[hbPick.k]}?</p>`+it.map(([iid,i])=>`<button class=g onclick="hbSwap('${iid}');gdClose()">${HBK[i.k]} abgeben</button>`).join('')+`<button class=g onclick="hbPick=null;gdSync()">Zurück</button>`;
  if(hbLive){const hs=Object.entries(P()).filter(([q,p])=>p.role==='hider'&&p.state==='alive').sort((a,b)=>String(a[1].name).localeCompare(String(b[1].name)));
    return gdHead('live','Live-Standort','Wessen Standort willst du live sehen?',1)+hs.map(([q,p])=>`<button class=g onclick="hbLiveGo('${q}');gdClose()">${esc(p.name)}</button>`).join('')+`<button class=g onclick="hbLive=null;gdSync()">Zurück</button>`}
  if(kind==='hr'){const a=bmMine(g,t);if(!a)return null;return gdHead('radar','Hider-Radar',cdT(a.end,'läuft noch '),1)+`<p>${HBX.bm[2](g)}</p><button class=g onclick="gdClose()">Schließen</button>`}
  if(kind==='hk'){const x=hbTokens(g,t).find(q=>q.id===id);if(!x)return null;
    const fl=full?`<p><small class=mut>Dein Vorrat ist voll (${it.length}/${N}): Beim Übernehmen gibst du einen anderen Bonus ab. Bis du dich entscheidest, sind deine Boni gesperrt.</small></p>`:'',vf=full?`<button class=g onclick="hbForfeit('${id}');gdClose()">Verfallen lassen</button>`:'';
    if(id==='time')return gdHead('radar','Neuer Bonus: Hider-Radar','Zeitbonus',1)+`<p>${HBX.bm[2](g)}</p>`+fl+`<div class=row><button class=g onclick="gdClose()">Später</button><button class=guse onclick="hbChoose('time','bm',${x.base});if(!hbPick)gdClose();else gdSync()">${full?'Tauschen':'Übernehmen'}</button></div>`+vf;
    const opt=(kk)=>`<button class=gopt onclick="hbChoose('${id}','${kk}',${x.base});if(!hbPick)gdClose();else gdSync()"><span class="gci tri">${GTRI}${ic(HBX[kk][0])}</span><span><b>${HBX[kk][1]}</b><small>${entOn()&&HBS[kk]?HBS[kk](g):HBX[kk][2](g)}</small></span></button>`;
    return gdHead('gift','Neuer Bonus',x.lbl,1)+(entOn()?'':`<p>Wähle einen Bonus.</p>`)+opt('live')+opt('ping')+fl+vf+`<button class=g onclick="gdClose()">Später</button>`}
  const i=hbMine(g)[id];if(!i||i.u||i.d)return null;const X=HBX[i.k]||['gift',HBK[i.k],()=>''],rd=t>=i.av;
  if(hbBlk(g,t)){const tk=hbTokens(g,t)[0];return gdHead(X[0],X[1],'gesperrt',1)+`<p>${X[2](g)}</p><p><small class=mut>Dein Vorrat ist voll und ein neuer Bonus wartet. Entscheide erst: tauschen oder verfallen lassen.</small></p><div class=row><button class=g onclick="gdClose()">Später</button><button class=guse onclick="gdShow('hk:${tk.id}')">Neuer Bonus</button></div>`}
  return gdHead(X[0],X[1],rd?'bereit':cdT(i.av,'bereit in '),1)+`<p>${X[2](g)}</p>`+(rd?`<div class=row><button class=g onclick="gdClose()">Später</button><button class=guse onclick="hbUse('${id}');if(!hbLive)gdClose();else gdSync()">Jetzt einsetzen</button></div>`:`<button class=g onclick="gdClose()">Schließen</button>`)}
// onboard (Impeccable 20.12., Manuel): Erklärungen nur auf Abruf – kleines „?“ im Blattkopf, Text erst nach Antippen, für alle anderen unsichtbar
const GL={sat:'<b>Satellitenbild:</b> Alle Hunter erscheinen kurz auf deiner Karte.',rad:'<b>Hunter-Radar:</b> Zählt eine Zeit lang die Hunter in deiner Nähe, ohne Richtung. Die Hunter merken nichts davon.',
  imm:'<b>Immunität:</b> Du tauchst bei keinem Ping auf und kannst nicht live geortet werden. Fangen kann man dich trotzdem.'};
function gdHelp(k,g){const [kind,id]=k.split(/:(.*)/),p=x=>`<p>${x}</p>`;
  if(kind==='t'&&id==='sh')return p('Zwei Plätze: Wer zuerst eincheckt, bekommt Immunität, der Zweite die halbe Zeit. Du setzt sie später selbst ein, wann du willst.')+p(GL.imm);
  if(kind==='t'&&id==='ev')return p('Nur im Modus Mission: Wer den Abholpunkt erreicht und bestätigt, ist in Sicherheit.');
  if(kind==='t'&&id==='hk')return p('Die Hunter kennen die Terminal-Zone und sehen den Fortschritt. Mit Helfern geht es schneller. Wer die Zone länger als 10 s verlässt, scheidet aus dem Hack aus.')
    +p('<b>Gelingt der Hack:</b> Alle Beteiligten bekommen Immunität und die Gegenüberwachung. Setzt der Hacker sie ein, sehen alle Hider die Hunter eine Zeit lang live. Die Hunter werden gewarnt.')
    +p('<b>Scheitert er</b> (alle Hacker gefangen oder alle Versuche abgebrochen), bekommt ein Hunter das Sperrgebiet.');
  if(kind==='t'&&isDd(id))return p('Ein Hider legt das Dossier am markierten Ort ab, ein zweiter holt es dort ab. Darin liegen ein Satellitenbild und ein Hunter-Radar: Wer ablegt, bekommt eines davon per Zufall, wer abholt, das andere.')+p(GL.sat)+p(GL.rad);
  if(kind==='t'&&isMt(id))return p('Macht im privaten Chat einen Treffpunkt aus. Vorher wählt jeder seine Belohnung, nicht beide dieselbe. Seid ihr höchstens 40 m auseinander, bestätigt ihr beide das Treffen.')+p(GL.sat)+p(GL.rad);
  if(kind==='hh')return p('Die Hider hacken in dieser Zone. Fangt ihr alle Hacker oder brechen sie alle Versuche ab, bekommt einer von euch das Sperrgebiet: einen Kreis in der Zone, in dem jeder Hider nach kurzer Vorwarnung live angezeigt wird, bis er hinausgeht.');
  return ''}
// Erklärung klappt nur selbst auf (nach oben, das Blatt wächst), der Rest bleibt stehen; kein Neuaufbau des Blatts
function hlpT(){ui.hlp=!ui.hlp;if(!entOn()){gdSync();return}const e=$('gd'),w=e&&e.querySelector('.hlpw'),b=e&&e.querySelector('.hlpb');
  if(!w){gdSync();return}w.classList.toggle('on',ui.hlp);if(b){b.classList.toggle('on',ui.hlp);b.setAttribute('aria-expanded',ui.hlp)}
  clearTimeout(hlpT.t);hlpT.t=setTimeout(()=>{const d=e.querySelector('.bd'),h=e.querySelector('.hd2');if(d)d._v=null;gdSync()},340)}
function gdSync(){let e=$('gd');const g=G,me_=g&&P()[uid];
  if(!gdK||!g||g.status!=='running'||!me_||me_.state!=='alive'){gdK=null;if(e)shClose(e);return}
  if(e&&e.contains(document.activeElement)&&document.activeElement.tagName==='INPUT')return;
  GDH={t:'',hp:'',ex:''};let b=gdBody(gdK,g,now(),me_);if(!b){gdK=null;if(e)shClose(e);return}
  // Feinschliff 9: Aufgaben-Blätter ohne eigenen Kopf → Überschrift aus dem Inhalt (TH) in den Blattkopf holen, nicht doppelt
  if(!GDH.t){const m=b.match(/<div class=hd>(<svg[\s\S]*?<\/svg>)([^<]*)<\/div>/);if(m){GDH={t:m[2],hp:`<span class="gci tk">${m[1]}</span>`};b=b.replace(m[0],'')}}
  if(klOn())b=klTask(b);
  const hl=gdHelp(gdK,g);if(!hl)ui.hlp=false;
  shOpen({id:'gd',t:GDH.t,hp:GDH.hp,x:klOn(),hx:(GDH.ex||'')+(hl?`<button class="hlpb${ui.hlp?' on':''}" onclick="hlpT()" aria-label="So funktioniert's" aria-expanded="${!!ui.hlp}">?</button>`:''),
    nf:entOn(),h:!entOn()?(hl&&ui.hlp?`<div class=hlpx>${hl}</div>`:'')+`<div class=gdx>${b}</div>`:(hl?`<div class="hlpw${ui.hlp?' on':''}"><div class=hlpx>${hl}</div></div>`:'')+`<div class=gdx>${b}</div>`,close:()=>{ui.hlp=false;if(gdK){gdK=null;hbPick=null;hbLive=null;panel(1)}}})}
let GDH={t:'',hp:''};
// Befund 2/8 (klOn): ausgegraute Knöpfe „X (noch 202 m)“ → Zeile mit Entfernung, „Ort nicht erreichbar?“ als Textlink, „Schließen“ weg (✕ im Kopf)
function klTask(b){return b.replace(/<button (?:class="?g"? )?disabled[^>]*>([^<]*?)\s*\((noch (\d+) m|warte auf GPS|Standort des Partners unbekannt)\)<\/button>/g,(m,l,w,d)=>
    `<p class=gfar>${ic('zone')}<span>${d?`Noch <b>${d} m</b> bis zum Ort`:w==='warte auf GPS'?'Warte auf GPS':'Standort des Partners unbekannt'}</span><small>dann ${esc(l.trim())}</small></p>`)
  .replace(/<button class="s g" onclick="rr\(/g,'<button class="lnk rrl" onclick="rr(')
  .replace(/<button class=g onclick="gdClose\(\)"[^>]*>Schließen<\/button>/g,'')
  .replace(/<div class=row><button class=g onclick="gdClose\(\)">Schließen<\/button><\/div>/g,'')}
// §DOCK Dock unten im Spiel (KONZEPT_Design.md „Gerüst“, „Status“, Feature-Zuordnung „Spiel“): Statuszeile (wer bin ich, wie geht es mir;
// Zustände aus TS.st des Sekundentakts, Countdowns m:ss über cdT) · bis zu 5 Symbole (Boni, Terminal, Informanten) · eine Hauptaktion.
// Hider: Hauptaktion = dringendste Aufgabe (in Reichweite als lila Hauptknopf, sonst nächste + Zähler). Hunter: „Fang melden“, mit Festsetzen
// als zweiter Knopf daneben (Variante A, Manuel 18.12.). Zuschauer/Ausgeschiedene: Statuszeile, Tippen öffnet das Spieler-Blatt.
// Antippen der Statuszeile öffnet den Lagebericht (Reiter Lage: Wertung, Hider-Status). Fang-Raster, Festsetzen-Wahl, Aufgabenliste = Blätter.
const SPT={spec:'Du schaust zu',caught:'Du wurdest gefangen',dq:'Disqualifiziert (GPS-Signal verloren)',safe:'Du bist in Sicherheit',quit:'Du hast aufgegeben'};
const dkBn=(o,cls='')=>`<button class="bn ${cls}${o.off?' cool':''}${o.run?' on':''}" onclick="gdShow('${o.dk}')" aria-label="${esc(String(o.n).replace(/<[^>]*>/g,''))}">${ic(o.i)}${o.nw?'<i>neu</i>':o.cd?`<i class=cd>${cdT(o.cd,'')}</i>`:''}</button>`;
const dkMe=(hu,k)=>{let s=SHPL(hu,colOf(k),inkOf(k),letOf(k));if(hu&&G&&zth(G))s=s.replace('stroke="#fff"','stroke="#7ee04a"');return `<span class=me>${s}</span>`};   // Feinschliff 11: wie auf der Karte (Buchstabe, Zombie grün)
// Zustand für die Statuszeile: [Titel-HTML, Zeile darunter, Farbe]
// Vorschlag 4 (19.12.): Die Zeile unter der Rolle zeigt, was sonst nirgends steht (der Ping steht schon oben):
// Hider = offene Aufgaben + bereite Boni
function dkHi(g,m,t){let a=0,b=0;try{a=gTasks(g,t).filter(x=>!x.done).length;const H=hkSt(g,t);if(H&&H.seen&&(H.open||H.run))a++}catch(e){}   // Terminal zählt mit wie in der Aufgabenliste (gTaskH)
 try{b=gItems(g,m,t).filter(x=>x.can&&!x.off).length}catch(e){}
  const p=[a?a+(a===1?' Aufgabe offen':' Aufgaben offen'):'',b?b+(b===1?' Bonus bereit':' Boni bereit'):''].filter(Boolean);return p.join(' · ')||'Keine Aufgabe offen'}
function dkState(g,m,t,run){const st=TS.st.filter(x=>!x.two),two=TS.st.filter(x=>x.two),val=x=>x.e?cdT(x.e,''):(x.v||''),
    sub2=two.map(x=>`${x.l} ${val(x)}`).join(' · ');
  const zl=m.role==='hunter'&&zLock(g,uid),fh=m.role==='hider'&&FSH&&FSH.ok&&FSH.a&&!FSH.done&&t<FSH.t0+fsTv(g);
  if(fh){const q=P()[FSH.h]||{};return[`<em>Bleib stehen</em> · <span id=fscd>${fmt(FSH.t0+fsTv(g)-t)}</span>`,esc(q.name||'Ein '+HN(g))+' hat dich im Visier','var(--xping)']}
  if(zl){const ph=(ZV&&ZV.ph)||'in';return[`<em>Verwandlung</em>${ph==='in'?` · <span id=zcd>${fmt(ZV?ZV.rem:zDur(g))}</span>`:''}`,ph==='out'?'Zurück zum Fangort!':ph==='pause'?'Pausiert: kein Standort':'Bleib im grünen Kreis am Fangort','var(--ok)']}
  if(st.length){const x=st[0],rl=m.role==='hider'?'Hider':bty(g)&&m.tm?esc(tmName(g,m.tm)):HN(g),lb=x.l.charAt(0).toLowerCase()+x.l.slice(1);   // Rolle bleibt stehen (Manuel 19.12.)
    return[`${rl} · <em>${lb}</em>${x.e||x.v?' · '+val(x):''}`,sub2||x.x||(m.role==='hider'&&run?dkHi(g,m,t):''),x.c]}
  if(m.role==='hider'){return['Hider · <em>frei</em>',sub2||(t<rs(g)?'Lauf los, die '+HNP(g)+' warten noch':run?dkHi(g,m,t):''),'var(--ok)']}
  const pend=run&&Object.entries(g.catches||{}).find(([k,c])=>c.hunter===uid&&c.status==='pending'&&P()[k]);
  if(pend)return[`Warte auf ${esc(P()[pend[0]].name)} · ${cdT(pend[1].t+30000,'')}`,'Bestätigung läuft','var(--ac)'];
  const fm=run&&fsOn(g)?fsHunt(g,t):null;if(fm)return[`${esc((P()[fm.h]||{}).name||'?')} festgesetzt · ${cdT(fm.t+fsTv(g),'')}`,'Hin da, bevor die Zeit abläuft','var(--xping)'];
  const nf=Object.values(g.catches||{}).filter(c=>c&&c.status==='done'&&c.hunter===uid).length;
  if(bty(g)&&m.tm){const r=tmRank(g),i=r.findIndex(x=>x.n===m.tm),me=r[i]||{f:0},o=r.find(x=>x.n!==m.tm);
    return[`<em style="color:${tmCols(g)[m.tm]!=null?PAL[tmCols(g)[m.tm]%12]:'var(--fg)'}">${esc(tmName(g,m.tm))}</em>`,sub2||(`${me.f} ${me.f===1?'Fang':'Fänge'}`+(r.length>1?` · Platz ${i+1}`:'')),'var(--fg)']}   // F5: Fänge in die Unterzeile, Teamname bleibt lesbar
  const mt=Object.entries(P()).filter(([k,p])=>k!==uid&&p.role==='hunter'&&isPl(p)).map(([k,p])=>esc(p.name));
  return[`${HN(g)} · ${nf} ${nf===1?'Fang':'Fänge'}`,sub2||(t<rs(g)?cdT(rs(g),'Start in '):mt.length?'mit '+mt.join(', '):''),'var(--fg)']}
function dockRun(g,m,t,host,run){
  if(isSpec(m)){const hs=Object.values(P()).filter(p=>p.role==='hider'&&isPl(p)),fr=hs.filter(p=>p.state==='alive').length;
    return `<div class=st onclick="spOpen()" role=button><span class=me>${ic('users')}</span><div class=tx><b>${SPT[m.state]||'Zuschauer'}</b><span>${fr} von ${hs.length} Hidern frei, du siehst alle</span></div><button class=tb>Spieler ${ic('chev')}</button></div>`}
  const [ti,sub,c]=dkState(g,m,t,run),me=dkMe(m.role==='hunter',uid);let bn=[],a='';
  if(m.role==='hider'){
    gItems(g,m,t).forEach(o=>bn.push(dkBn(klOn()&&o.run&&bmMine(g,t)?Object.assign({},o,{cd:bmMine(g,t).end}):o)));
    const tk=gTasks(g,t).filter(r=>!r.done&&r.d!==1e7),H=hkSt(g,t);
    if(H&&H.seen&&(H.open||H.run))tk.push({id:'hk',i:'hack',n:H.run?'Terminal wird gehackt':'Terminal',d:pos?Math.max(0,Math.round(D(pos,H.k.loc))-hkZv(g)):null,r:(H.run&&H.run.p&&H.run.p[uid]&&!(H.run.x&&H.run.x[uid]))?{l:'Hack läuft',j:"gdShow('t:hk')"}:pos&&D(pos,H.k.loc)<=hkZv(g)?{l:H.run?'Mithelfen':'Hacken',j:'hkJoin()'}:null});
    const pn=tkPn();tk.sort((x,y)=>(pn?(x.id===pn?0:1)-(y.id===pn?0:1):0)||(x.r&&x.r.j?0:1)-(y.r&&y.r.j?0:1)||(x.d??1e7)-(y.d??1e7));
    if(tk.length){const x=tk[0],more=tk.length-1,dd=x.d!=null&&x.d<1e6?` <small>· ${gDis(x.d)}</small>`:'';
      const nm=x.n.replace(/ ·.*$/,''),vb=x.r&&x.r.l==='Wählen'?'Bonus wählen':x.r&&x.r.l,lb=!vb||nm.toLowerCase().includes(vb.toLowerCase())?nm:nm+': '+vb;
      const mb=more?`<button class="btn sec sm" style="color:var(--task)" onclick="gdShow('tl')" aria-label="Alle Aufgaben">+${more}</button>`:'';
      a=x.r&&x.r.j?(entOn()&&more?`<div class=two><button class="btn t" onclick="${x.r.j}">${ic(x.i)}${lb}</button>${mb}</div>`:`<button class="btn t" onclick="${x.r.j}">${ic(x.i)}${lb}</button>`)
        :`<div class=two><button class="btn sec" onclick="gdShow('t:${x.id}')">${ic(x.i)}${x.n.replace(/ ·.*$/,'')}${dd}</button>${more?`<button class="btn sec sm" style="color:var(--task)" onclick="gdShow('tl')" aria-label="Alle Aufgaben">+${more}</button>`:''}</div>`}
    else if(gTasks(g,t).length)bn.push(`<button class="bn tk" onclick="gdShow('tl')" aria-label="Aufgaben">${ic('box')}</button>`)}
  else{const zl=zLock(g,uid);
    if(run&&hbOn(g)){const tk=hbTokens(g,t),it=hbItems(g);if(klOn()){const gs=tk.filter(x=>x.id!=='time');tk.filter(x=>x.id==='time').forEach(x=>bn.push(dkBn({dk:'hk:'+x.id,i:'radar',n:'Hider-Radar',nw:1},'hu')));   // Befund 10: gleiche Bonus-Wahlen als ein Symbol mit Zahl
        if(gs.length)bn.push(dkBn({dk:'hk:'+gs[0].id,i:'gift',n:gs.length>1?gs.length+' neue Boni':'Neuer Bonus',nw:1},'hu').replace('<i>neu</i>',gs.length>1?`<i class=cnt>${gs.length}</i>`:'<i>neu</i>'))}
      else tk.forEach(x=>bn.push(dkBn({dk:'hk:'+x.id,i:x.id==='time'?'radar':'gift',n:x.id==='time'?'Hider-Radar':'Neuer Bonus',nw:1},'hu')));
      const bl=hbBlk(g,t);it.forEach(([id,i])=>{const X=HBX[i.k]||['gift',HBK[i.k]];bn.push(dkBn({dk:'hi:'+id,i:X[0],n:X[1],off:bl||t<i.av,cd:!bl&&t<i.av?i.av:0},'hu'))});   // gesperrt: neuer Bonus wartet bei vollem Vorrat
      const r=bmMine(g,t);if(r)bn.push(dkBn({dk:'hr',i:'radar',n:'Hider-Radar',run:1,cd:klOn()?r.end:0},'hu'))}
    if(run&&infOn(g))infItems(g,t).forEach(x=>bn.push(dkBn(x,'hu')));
    if(run&&hkHunterCard(g,t,m))bn.push(`<button class="bn tk" onclick="gdShow('hh')" aria-label="Terminal">${ic('hack')}</button>`);
    const pend=run&&Object.values(g.catches||{}).some(c=>c.hunter===uid&&c.status==='pending');
    if(!run)a='';else if(zl)a='';
    else if(pend)a=`<button class="btn sec" disabled>Fangmeldung läuft</button>`;
    else if(fsOn(g)){const w=fsWait(g,null,t);a=`<div class=two><button class=btn onclick="cc()">${ic('catch')}Fang melden</button><button class="btn sec sm" style="color:var(--xping)" ${w?'disabled':''} onclick="fsBtn()">${w?cdT(w,''):ic('block')+'Festsetzen'}</button></div>`}
    else a=`<button class=btn onclick="cc()">${ic('catch')}Fang melden</button>`}
  return `<div class=st style="--sc:${c}"><span onclick="blTab='l';blOpen?blRender():blOpenF()" role=button style="display:contents">${me}<div class=tx><b>${ti}</b>${sub?`<span>${sub}</span>`:''}</div></span>${bn.length?`<div class="bons${bn.length>3?' n4':''}">${bn.slice(0,5).join('')}</div>`:''}</div>${a}`}
function dockSync(){const e=$('dock');if(!e)return;let h='',cl='';const g=G,m=g&&P()[uid];
  if(g&&!RV&&!IN&&g.status==='running'&&m&&m.role){const t=now();h=dockRun(g,m,t,g.host===uid,t>=rs(g));dkSheets(g);spSync()}
  else{if($('fang'))shClose('fang');if($('fsc'))shClose('fsc');if(spOn){spOn=false;shClose('sp')}
    if(IN)h='';else if(RV){h=rvDock();cl='rvd'}else if(!G)h=dockStart();else if(g.status==='lobby'&&m)h=lobDock(g,g.host===uid,m)}
  document.body.classList.toggle('dk',!!h);const k=h.replace(/(<span data-cd="[^"]*" data-p="[^"]*">)[^<]*/g,'$1');   // Countdowns zählt cdTick, sie lösen kein Neuzeichnen aus
  if(e._h!==k){const keep={};e.querySelectorAll('input[id]').forEach(i=>{keep[i.id]=[i.value,document.activeElement===i]});   // Eingaben (Name, Code) überleben das Neuzeichnen
    e._h=k;e.className=cl;anSwap(e,()=>{e.innerHTML=zx(h)},{keys:'.pv[data-p],.bn[aria-label],.chip[data-k]',enter:x=>x.classList.contains('pv')?'lob':'dkx',flash:'.chip[data-k]'});Object.entries(keep).forEach(([id,[v,f]])=>{const i=$(id);if(i&&i.type!=='hidden'){i.value=v;if(f)i.focus()}});if(RV){RV.cw=0;try{rvDraw()}catch(x){}}}}   /* Replay: Zeit und Spurlage sofort neu setzen (sonst nach Pause leer/verrutscht) */
// Blätter zur Hauptaktion: Fang-Raster (wen hast du gefangen?) und Festsetzen-Wahl; offen, solange cand bzw. fsCand gesetzt sind
function dkSheets(g){
  if(cand&&cand.length)shOpen({id:'fang',t:'Wen hast du gefangen?',ic:'catch',h:`<div class=cgr>`+cand.map(([k,p])=>{const pc=((g.catches||{})[k]||{}).status==='pending';
      return `<button class="cgt${pc?' off':''}" onclick="rq('${k}')"${pc?' aria-disabled=true':''}><span class=av style="background:${colOf(k)};color:${inkOf(k)}">${letOf(k)}</span><b>${esc(p.name)}</b>${pc?'<small>läuft</small>':''}</button>`}).join('')+`</div>`,
    close:()=>{if(cand.length){cand=[];panel(1)}}});else if($('fang'))shClose('fang');
  if(fsCand&&fsCand.length)shOpen({id:'fsc',t:'Wen hast du im Visier?',ic:'block',h:`<p class=sub>${esc(P()[uid]?(entOn()?'Ein Hider muss '+Math.round(fsTv(g)/1000)+' Sekunden stehen bleiben, wenn er höchstens '+fsRv(g)+' m entfernt ist.':'Der Hider muss in '+fsRv(g)+' m sein. Bleibt er '+fmt(fsTv(g))+' stehen, ist er gefangen.'):'')}</p><div class=cgr>`+fsCand.filter(k=>P()[k]).map(k=>`<button class=cgt onclick="fsGo('${k}')"><span class=av style="background:${colOf(k)};color:${inkOf(k)}">${letOf(k)}</span><b>${esc(P()[k].name)}</b></button>`).join('')+`</div>`,
    close:()=>{if(fsCand){fsCand=null;panel(1)}}});else if($('fsc'))shClose('fsc')}
// Zuschauer/Ausgeschiedene: Spieler-Blatt mit Status je Spieler (wie bisher die Zuschauer-Zeilen), unten „Verlassen“
let spOn=false;
function spOpen(){spOn=true;spSync()}
function spSync(){if(!spOn)return;const g=G,m=P()[uid];if(!g||g.status!=='running'||!isSpec(m)){spOn=false;shClose('sp');return}
  shOpen({id:'sp',t:'Spieler',ic:'users',h:`<p class=sub>Du siehst alle live und liest alle Chats mit. Schreiben nur in „Ausgeschieden“.</p>`+specView(g,now()),f:`<button class="btn txt" onclick="leaveGame()">Verlassen</button>`,cls:'full',close:()=>{spOn=false}})}
// Logo (Zielscheibe) und Spielerformen für Listen (gleiche Sprache wie die Karte: Hunter Dreieck, Hider Kreis)
// Logo: Dateien in logo/ (aus dev/logo/assets.py): Kopfleiste kopfleiste.svg, Begrüßung gestapelt-dunkel.svg
const SHP=(hu,c,st='#edece8')=>hu?`<svg class=sh viewBox="0 0 12 12"><path d="M6 1 L11 10.5 L1 10.5Z" fill="${c}" stroke="${st}" stroke-width="1.4" stroke-linejoin="round"/></svg>`:`<svg class=sh viewBox="0 0 12 12"><circle cx="6" cy="6" r="4.6" fill="${c}" stroke="${st}" stroke-width="1.4"/></svg>`;
// Für Tests (seit dem Ende des Ziehpanels): alles, was gerade an Bedienoberfläche zu sehen ist (Kopfleiste, Dock, offene Blätter, Vollbild, Seitenleiste)
window.__ui=()=>{const els=[$('top'),$('dock'),...document.querySelectorAll('.blatt.on'),$('full'),$('rvside')].filter(Boolean);
  return{get innerHTML(){return els.map(e=>e.innerHTML).join('\n')},get innerText(){return els.map(e=>e.innerText).join('\n')},get textContent(){return els.map(e=>e.textContent).join('\n')},
    querySelector:s=>{for(const e of els){const x=e.querySelector(s);if(x)return x}return null},querySelectorAll:s=>els.flatMap(e=>[...e.querySelectorAll(s)])}};
// §PANEL panel(force): seit dem Ende des Ziehpanels (19.12.) nur noch die Verteilstelle nach jeder Änderung: Kopfleiste, Dock, offene Blätter,
// Vollbilder (Spielstart, Ergebnis). Jede Stelle zeichnet selbst nur, wenn sich ihr Inhalt geändert hat (Countdowns über cdT/cdTick).
// Feinschliff 7: wischbare Leisten blenden zum Rand hin aus (Klasse fr/fl je nach Scrollstand)
const HFS='#chq,.rvch,#blg .blf,.rvv,#dock .chips,#top .vw,.gbons';
function hfOne(e){const r=e.scrollLeft+e.clientWidth<e.scrollWidth-2,l=e.scrollLeft>2;e.classList.toggle('hfr',r);e.classList.toggle('hfl',l)}
function hfAll(){requestAnimationFrame(()=>document.querySelectorAll(HFS).forEach(hfOne))}
addEventListener('scroll',e=>{const t=e.target;if(t&&t.matches&&t.matches(HFS))hfOne(t)},true);addEventListener('resize',hfAll);
let stDot=null;function stDotSync(){const p=!G&&!RV&&!IN&&(pos||LPOS);if(!p){if(stDot){map.removeLayer(stDot);stDot=null}return}
  if(!stDot)stDot=L.marker([p.lat,p.lng],{icon:L.divIcon({className:'mkw stdot',html:'<i></i>',iconSize:[22,22]}),keyboard:false,interactive:false}).addTo(map);else stDot.setLatLng([p.lat,p.lng])}
function panel(force){if(IN&&(G||RV))inClose();document.body.classList.toggle('st0',!G&&!RV);stDotSync();updSync();inBtn();blSync();topSync();dockSync();hfAll();
  if(RV){rlSync();rvSheetSync();rvSideSync();return}
  rlSync();startSync();
  if(!G){$('res').style.display='none';return}
  const g=G;resSync(g);lobSheet();bnSync();gdSync();if(g.status==='lobby'&&g.host===uid)balAutoQ()}
// Start (Etappe d): Karte am Standort, Kopfleiste mit Logo + „So geht's“ + Replays (+ App laden), Dock mit Name, „Spiel erstellen“, Code + Beitreten.
// Einladungslink: dasselbe Dock, nur „Lobby K7QF beitreten“. Die Replay-Liste ist ein Blatt (rlSync).
function topStart(){const nw=!LS.inS,ub=$('upb'),up=ub&&ub.dataset.on==='1';
  return `<div class="bar logo"><span class="lg lgk" role=img aria-label="Blown Cover"></span><span class=ibs>`
    +(LINKC&&nw?`<button class=chip onclick="inOpen()">${ic('info')}Neu hier?</button>`:`<button class=chip onclick="inOpen()">So geht's${nw?'<i class=dot></i>':''}</button><button class=chip onclick="rlOpen()">Replays</button>`)
    +`</span></div>`}
function dockStart(){const nm=`<label class=fld><span>Dein Name</span><input id=nm placeholder="Name" value="${esc(me.name)}" maxlength=16 autocomplete=off aria-label="Dein Name"></label>`;
  if(LINKC)return `<div class=st><span class=me>${ic('users')}</span><div class=tx><b>Du wurdest eingeladen</b><span>Lobby ${esc(LINKC)}</span></div></div>${nm}<input id=cd type=hidden value="${esc(LINKC)}"><button class=btn onclick="jn()">Lobby ${esc(LINKC)} beitreten</button><button class=lnk onclick="LINKC='';panel()">Stattdessen eigenes Spiel erstellen</button><small id=gs hidden></small>`;
  return `${nm}<button id=mkb class=btn onclick="mk()">${ic('play')}Spiel erstellen</button><div class=two><input id=cd class=code placeholder="Code" maxlength=6 autocomplete=off aria-label="Code"><button class="btn sec sm" onclick="jn()">Beitreten</button></div><small id=gs hidden></small>`}
const topLobby=g=>`<div class="bar lob"><div class=nm><small>Operation</small><b>${esc(bfName(code,g.rn||0))}</b></div><button class=inv onclick="invOpen()" aria-label="Mitspieler einladen">${ic('users')}${esc(code)}</button></div>`;
// Replay-Liste als Blatt (App: gespeicherte Dateien, Browser: „Zuletzt abgespielt“); bleibt offen gemerkt (RL.on), solange ein Replay läuft
function rlSync(){const on=RL.on&&!G&&!RV,e=$('rl');if(!on){if(e){e._q=1;shClose(e)}return}const app=RL.src==='app',c=rlCache();
  if(e&&e._n===RL.items.length)return;
  const el=shOpen({id:'rl',t:app?'Replays':'Zuletzt abgespielt',ic:'play',cls:'lob full',h:RL.items.length?`<div class=rll>${RL.items.map(f=>rlRow(f,app?c[rlKey(f)]:f.sum)).join('')}</div>`
    :`<p class=rle>${app?'Noch keine Replays gespeichert. Nach einer Runde im Ergebnis „Replay ansehen“ tippen, dann wird es gespeichert und erscheint hier.':'Hier erscheinen die Replays, die du in diesem Browser ansiehst. Gespeichert werden die letzten '+RLMAX+'.'}</p><button class="btn sec" onclick="rvPick()">${ic('dl')}Replay-Datei öffnen</button>`,   // Feinschliff 17: Aktion direkt unter dem Satz
    f:RL.items.length?`<button class="btn sec" onclick="rvPick()">Andere Datei öffnen…</button>`:'',close:()=>{const x=$('rl')||el;if(!(x&&x._q))RL.on=false}});el._n=RL.items.length;el._q=0}
// Spielstart für alle: Vollbild mit Fortschritt aus games/<code>/sp (Phase g = Standorte prüfen, o = Orte suchen); danach nahtlos das Briefing
let spTm=0;
function startSync(){const g=G,e=$('full');if(!e)return;const on=!!(g&&!RV&&!IN&&g.status==='lobby'&&g.sp&&g.sp.t&&now()-g.sp.t<120000&&!(P()[uid]||{}).w);
  if(!on){if(e._st){e._st=0;e._h='';if(g&&g.status==='running')anStartOut(e);else{e.className='';e.innerHTML=''}}if(spTm){clearInterval(spTm);spTm=0}return}
  const host=g.host===uid,hq=P()[g.host]||{},n=Object.values(P()).filter(p=>!p.lf&&!p.w).length;
  const h=`${host?'':`<div class=big>${SHPL(hq.role==='hunter',colOf(g.host),inkOf(g.host),letOf(g.host))}</div>`}<h1>${host?'Spiel startet':esc(hq.name||'Host')+' startet das Spiel'}</h1><p>Operation ${esc(bfName(code,g.rn||0))} · ${n} Spieler</p><div class=bar2><u id=spb></u></div><p class=sub>${g.sp.p==='o'?'Orte werden gesucht …':'Standorte werden geprüft …'}</p>${host&&stBusy?`<button class="btn sec" onclick="stAbort()">Abbrechen</button>`:''}`;
  if(e._h!==h){e._h=h;e.className='on dk st';e.innerHTML=zx(h)}e._st=1;if(!spTm)spTm=setInterval(spTick,150);spTick()}
function spTick(){const g=G,u=$('spb');if(!g||!g.sp||!u)return;const dt=Math.max(0,(now()-g.sp.t)/1000),p=g.sp.p==='o'?35+57*(1-Math.exp(-dt/2.2)):35*(1-Math.exp(-dt/2.5));u.style.width=p.toFixed(1)+'%'}


// ===== js/18-briefing.js =====
// §BRIEFING Missionsbriefing (Konzept: claude/KONZEPT_Briefing.md): feste Texte, nur der Operationsname kommt deterministisch aus code+rn; nichts in der DB
const bfRng=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h+=0x6D2B79F5;let x=h;x=Math.imul(x^x>>>15,x|1);x^=x+Math.imul(x^x>>>7,x|61);return((x^x>>>14)>>>0)/4294967296}};
const BFA=['Grau','Still','Gläsern','Schwarz','Kalt','Rot','Silbern','Leis','Blind','Bleich','Eisern','Fern','Fremd','Golden','Kühn','Lautlos','Müd','Nächtlich','Scharf','Stumm','Wild','Zerbrochen','Verborgen','Blau','Fahl'],
  BFN=[['Falke','Fuchs','Rabe','Wolf','Schatten','Turm','Mond','Kurier','Spiegel','Nebel','Reiher','Komet','Schlüssel','Funke','Hafen','Kompass','Pfeil','Bote','Läufer','Wächter','Sturm','Fluss','Stern','Dolch','Anker'],
    ['Brücke','Eule','Kobra','Viper','Lerche','Möwe','Spinne','Flamme','Linse','Münze','Stimme','Klinge','Feder','Glocke','Lampe','Maske','Rose','Welle','Elster','Katze','Mauer','Quelle','Krone','Wolke','Spur'],
    ['Auge','Echo','Siegel','Pendel','Signal','Uhrwerk','Schloss','Netz','Tor','Licht','Phantom','Orakel','Prisma','Ufer','Rätsel','Fenster','Gewitter','Feuer','Rad','Horn','Messer','Archiv','Kabel','Visier','Gambit']];
function bfName(cd,rn){const r=bfRng('op:'+cd+':'+(rn||0)),a=BFA[r()*BFA.length|0],gi=r()*3|0,n=BFN[gi][r()*BFN[gi].length|0];return a+['er','e','es'][gi]+' '+n}
const bfMin=(t,R0)=>{const m=Math.round((t-R0)/6e4);return m<=0?'von Beginn an':'ab Minute '+m};
const bfEvery=s=>s%60===0?(s===60?'jede Minute':'alle '+s/60+' Minuten'):s<120?'alle '+s+' Sekunden':'alle '+String(Math.round(s/30)/2).replace('.',',')+' Minuten';
// Liefert {name, hider:{...}, hunter:{...}} – gleiche Eingaben ergeben auf allen Geräten denselben Text
// Spielarten: Briefing aus den Bausteinen Teams/Umdrehen ergänzen (feste Texte, kein Zombie-Wortschatz)
function bfData(g,cd){const o=bfData0(g,cd);if(!sa(g))return o;const H_=o.hider,U_=o.hunter,f=h=>zw(h).replace(/Umgedreht alle/g,'Dreht alle um');
  ['lage','auf','op','role'].forEach(k=>{H_[k]=f(H_[k]);U_[k]=f(U_[k])});if(U_.op.startsWith('Umdrehen '))U_.op='Abwehrmaßnahme '+o.name;if(U_.role==='Die Umgedrehten')U_.role='Spionageabwehr';
  if(bty(g)&&zmb(g)){H_.auf+=' Wer gefasst wird, läuft zu der Agentur über, die ihn gefangen hat.';U_.auf+=' Wen ihr fasst, der jagt ab dann für euer Team.'}
  if(mu(g)&&(bty(g)||zmb(g))){H_.auf=`Erfüllt gemeinsam alle Aufträge und haltet bis zum Ende der Operation <b>(${g.s.dur} Min)</b> durch. Nur zusammen könnt ihr gewinnen.`+(bty(g)&&zmb(g)?' Wer gefasst wird, läuft zu der Agentur über, die ihn gefangen hat.':'');H_.zl='Missionsziele'}
  return o}
function bfData0(g,cd){const s=g.s,rn=g.rn||0,S='Sektor '+cd,R0=rs(g),pl=Object.values(g.players||{}).filter(p=>isPl(p)&&!p.w),
    H=pl.filter(p=>p.role==='hunter').length,X=pl.filter(p=>p.role==='hider').length,T=g.tasks||{},ms=mu(g),D=s.dur,P=bfEvery(s.ping||120),nm=bfName(cd,rn),SB=`<b>${S}</b>`;
  // Feste Texte (Manuel, 31.10.): nur der Operationsname wechselt
  const lageH=`Unsere Tarnung in ${SB} ist aufgeflogen. Die Spionageabwehr hat <b>${entOn()?(H===1?'einen Hunter':H+' Hunter'):(H===1?'einen Jäger':H+' Jäger')}</b> auf euch angesetzt.`;
  const lageU=X===1?`<b>Ein feindlicher Agent</b> wurde in ${SB} gesichtet. Seine Position wird <b>${P}</b> übermittelt.`:`<b>${X} feindliche Agenten</b> wurden in ${SB} gesichtet. Ihre Positionen werden <b>${P}</b> übermittelt.`;
  const evM=T.ev?Math.max(0,Math.round((T.ev.t0-R0)/6e4)):null;
  const aufH=ms?(evM?`Erreicht den Extraktionspunkt, sobald er in <b>${evM} ${evM===1?'Minute':'Minuten'}</b> freigegeben wird.`:'Erreicht den Extraktionspunkt, sobald er freigegeben wird.')
    :`Bleibt bis zum Ende der Operation <b>(${D} Min)</b> unentdeckt.`;
  const aufU=ms?`Fasst alle Agenten in <b>${D} Minuten</b>, bevor sie den Extraktionspunkt erreichen.`:`Fasst alle Agenten, bevor die Operation in <b>${D} Minuten</b> endet.`;
  // Ziele: [Zeitpunkt, Symbol, Text, Hunter-Zeile ohne genaue Angaben?]; nach Zeit sortiert, frühere oben
  const ids=Object.keys(T),dd=ids.filter(isDd),mt=ids.filter(isMt),t0=a=>Math.min(...a.map(i=>T[i].t0||0)),zi=[],zu=[];
  if(dd.length){const t=t0(dd);zi.push([t,'box',(dd.length>1?dd.length+' Dossier-Übergaben ':'Dossier-Übergabe ')+bfMin(t,R0)])}
  if(mt.length){const t=t0(mt);zi.push([t,'meet',(mt.length>1?mt.length+' Treffen zwischen Agenten ':'Treffen zweier Agenten ')+bfMin(t,R0)])}
  if(T.sh){zi.push([T.sh.t0,'home','Ein Safehouse wird '+bfMin(T.sh.t0,R0)+' freigegeben']);zu.push([T.sh.t0,'home','Der Gegner richtet ein Safehouse ein.',1])}
  if(T.ev){zi.push([T.ev.t0,'exit','Der Extraktionspunkt wird '+bfMin(T.ev.t0,R0)+' freigegeben']);zu.push([T.ev.t0,'exit','Der Gegner plant eine Extraktion.',1])}
  if(T.hk){zi.push([T.hk.t0,'hack','Ein Terminal der Gegenseite ist '+bfMin(T.hk.t0,R0)+' angreifbar. Achtung: Die Gegenseite kennt seinen Standort.']);zu.push([T.hk.t0,'hack','Unser Terminal ist Ziel eines Angriffs. Sichert es.',1])}
  if(dd.length||mt.length)zu.push([t0(dd.concat(mt)),dd.length?'box':'meet',`Abgefangener Funkverkehr deutet auf ${dd.length&&mt.length?'Übergaben und Treffen':dd.length?'Übergaben':'Treffen'} hin.`,1]);
  const so=a=>a.sort((x,y)=>x[0]-y[0]);
  if(bty(g)){const me_=(g.players||{})[uid]||{},tn=me_.role==='hunter'&&me_.tm?tmName(g,me_.tm):'Eure Agentur',N=tmN(g);
    return{name:nm,cd,rn,hider:{op:'Operation '+nm,role:'Gejagte Agenten',lage:`Unsere Tarnung in ${SB} ist aufgeflogen. <b>${N} Agenturen</b> haben ein Kopfgeld auf euch ausgesetzt. Jede will euch für sich.`,auf:`Haltet bis zum Ende der Operation <b>(${D} Min)</b> durch. Wer frei bleibt, hat gewonnen.`,zl:'Missionsziele (optional)',z:so(zi).map(x=>[x[1],x[2],0]),ft:'Vertraut niemandem. Gewertet wird jeder für sich.'},
      hunter:{op:'Kopfgeld '+nm,role:esc(tn),lage:`<b>${esc(tn)}</b>: Andere Agenturen jagen dieselben Ziele. ${lageU}`,auf:`Wer die meisten fasst, kassiert. Ihr habt <b>${D} Minuten</b>.${infOn(g)?' Informanten verkaufen Wissen über die Konkurrenz – an den, der zuerst kommt.':''}`,zl:'Erkenntnisse',z:so(zu).map(x=>[x[1],x[2],x[3]]),ft:'Die Konkurrenz schläft nicht.'}}}
  if(zmb(g)){const lZ=`Die Gegenseite dreht gefangene Agenten um. In ${SB} ${H===1?'ist <b>ein Agent</b>':'sind <b>'+H+' Agenten</b>'} bereits infiziert. Jeder Fang macht sie stärker.`,
      aZ=`Haltet bis zum Ende der Operation <b>(${D} Min)</b> durch. Wer gefasst wird, kämpft ab dann für die Gegenseite.`,
      lU=`${X===1?'<b>Ein Agent</b> ist':'<b>'+X+' Agenten</b> sind'} in ${SB} noch nicht infiziert. Ihre Positionen werden <b>${P}</b> übermittelt.`,
      aU=`Jeder Agent, den ihr fasst, kämpft ab sofort auf eurer Seite. Infiziert alle, bevor die Operation in <b>${D} Minuten</b> endet.`;
    return{name:nm,cd,rn,hider:{op:'Operation '+nm,role:'Letzte freie Agenten',lage:lZ,auf:aZ,zl:'Missionsziele (optional)',z:so(zi).map(x=>[x[1],x[2],0]),ft:'Traut niemandem, der gefasst wurde.'},
      hunter:{op:'Infektion '+nm,role:'Die Infizierten',lage:lU,auf:aU,zl:'Erkenntnisse',z:so(zu).map(x=>[x[1],x[2],x[3]]),ft:'Ihr wart auch einmal auf der anderen Seite.'}}}
  return{name:nm,cd,rn,hider:{op:'Operation '+nm,role:'Agenten im Feld',lage:lageH,auf:aufH,zl:'Missionsziele'+(ms?'':' (optional)'),z:so(zi).map(x=>[x[1],x[2],0]),ft:'Diese Nachricht zerstört sich nicht selbst. Viel Glück.'},
    hunter:{op:'Abwehrmaßnahme '+nm,role:'Spionageabwehr',lage:lageU,auf:aufU,zl:'Erkenntnisse',z:so(zu).map(x=>[x[1],x[2],x[3]]),ft:'Überstunden werden nicht vergütet.'}}}
const AKTE='<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M8 13h8M8 16h5"/></svg>';
const bfKey=()=>'bf_'+code+'_'+((G&&G.rn)||0);
function bfHTML(d,role,spec){const v=d[role],hi=role==='hider';
  const rv=!spec&&G&&rndOn(G)?`<div class="bfrole ${hi?'hi':'hu'}"><small>Ausgelost</small>Du bist <b>${hi?'Hider':HN(G)}</b></div>`:'';
  return `<div class="dbx bf" role=dialog aria-modal=true aria-label="${esc(v.op)}">${rv}<div class=bh><div class=bst><span class=stamp>Streng geheim</span><span class=ref>SEKTOR ${esc(d.cd)} · RUNDE ${d.rn+1}</span></div>
    ${spec?`<div class=tabs2 style="margin:0 0 10px"><button class="${hi?'on':''}" onclick="ui.bfR='hider';bfShow(1)">Hider</button><button class="${hi?'':'on'}" onclick="ui.bfR='hunter';bfShow(1)">Hunter</button></div>`:''}
    <h2 class=op>${v.op.replace(' ','<br>')}</h2><span class="rl ${hi?'hi':'hu'}">${ic(hi?'hider':'hunter')}${v.role}</span></div>
    <div class=bb><div><p class=lb>Lage</p><p class=tx>${v.lage}</p></div><div><p class=lb>Auftrag</p><p class=tx>${v.auf}</p></div>
    ${v.z.length?(entOn()&&!ui.bfz?`<div><p class=lb>${v.zl}</p><div class=bfzr>${v.z.map(([i,t,w])=>`<span class="q${w?' w':''}">${ic(i)}</span>`).join('')}<button class=mzc onclick="ui.bfz=1;bfShow(true)">${v.z.length} anzeigen ${ic('chev')}</button></div></div>`:`<div><p class=lb>${v.zl}</p><ul>${v.z.map(([i,t,w])=>`<li><span class="q${w?' w':''}">${ic(i)}</span><span>${t}</span></li>`).join('')}</ul></div>`):''}
    ${entOn()?'':`<p class=ft>${v.ft}</p>`}</div><div class=bt><button onclick="bfClose()">Verstanden</button></div></div>`}
function bfShow(force){if(!G||!code||G.status!=='running')return;const m=P()[uid]||{};if(!m.role)return;
  const spec=isSpec(m),role=spec?(ui.bfR||'hider'):m.role;let el=$('bfd');
  if(!el){if(!force)return;el=document.createElement('div');el.id='bfd';el.onclick=e=>{if(e.target===el)bfClose()};document.body.appendChild(el)}
  el.innerHTML=bfHTML(bfData(G,code),role,spec)}
function bfClose(){const el=$('bfd');try{LS[bfKey()]='1'}catch(e){}if(!el)return;
  const c=el.firstElementChild,tl=anTileEl();if(!anOn('start')||el._x||!c||!tl){el.remove();return}const a=anRect(c,anRad(c,16),anBg(c));el._x=1;el.id='';   // Briefing → Vorsprung-Kachel (Maße vor dem Entfernen der id messen)
  const b=anRect(tl,anRad(tl,14),anBg(tl));el.classList.add('anbf');el.animate([{backgroundColor:'rgba(0,0,0,.73)'},{backgroundColor:'rgba(0,0,0,0)'}],{duration:650,easing:'ease',fill:'forwards'});
  anMorph(a,b,0,700,m=>{anOutM(m);setTimeout(()=>el.remove(),240)},el)}   // Kasten liegt im Briefing unter dem ausblendenden Text
// Automatisch einmal pro Runde zeigen (nach Schließen auch nach Neuladen nicht wieder)
function bfAuto(){if(!G||G.status!=='running'||!code||$('bfd'))return;const m=P()[uid]||{};if(!m.role||m.w)return;let seen=false;try{seen=!!LS[bfKey()]}catch(e){}if(!seen)bfShow(1)}
// Auflösung im Endscreen (eigene Rolle; rn steht in r, ältere prev-Daten ohne rn: rn-1)
function bfRes(r){if(!code||r.m==='zombie')return'';   // clarify 20.12.: Agentenzeile passt nicht zum Zombie-Modus
 const rn=r.rn!=null?r.rn:Math.max(0,((G&&G.rn)||1)-1),m=P()[uid]||{},hu=m.role==='hunter',nm=bfName(code,rn);
  if(r.w!=='hider'&&r.w!=='hunter')return `<div class=rsop>${AKTE}<span>${hu?'Abwehrmaßnahme':'Operation'} ${nm}: <b>abgebrochen</b></span></div>`;
  if(r.m==='bounty'){const me=r.l.find(x=>x.u===uid),rk=r.tr||[],ok=hu?!!(rk[0]&&rk[0].f&&rk[0].n===m.tm)&&!(r.mu&&r.w==='hider'):r.mu?r.w==='hider':!!(me&&(me.s==='alive'||me.s==='safe'));
    return `<div class=rsop>${AKTE}<span>${hu?'Kopfgeld':'Operation'} ${nm}: <b class=${ok?'ok':'no'}>${ok?'erfolgreich':'gescheitert'}</b></span></div>`}
  const ok=(r.w==='hunter')===hu;return `<div class=rsop>${AKTE}<span>${hu?'Abwehrmaßnahme':'Operation'} ${nm}: <b class=${ok?'ok':'no'}>${ok?'erfolgreich':'gescheitert'}</b></span></div>`}
// ===== js/19-terminal.js =====
// §HACKING
// ===== Terminal + Sperrgebiet (Konzept: claude/KONZEPT_Hacking.md) =====
const hk5=v=>Math.round(v/5)*5,hk10=v=>Math.round(v/10)*10;
function hkDef(s){const p=s.ping||120,r=s.r0||500,T=s.dur||30;
  return{hkZ:Math.max(40,hk5(.15*r)),hkT:Math.max(30,hk10(1.5*p)),hkR:Math.max(10,hk10(.5*p)),hkS:Math.max(1,Math.min(T-1,Math.round(.29*T))),hkN:3,ozR:Math.max(40,hk5(.15*r))}}
const hkK=g=>(g&&g.tasks&&g.tasks.hk)||null;
const hkZv=g=>g.s.hkZ||75,hkTv=g=>g.s.hkT||180,hkRv=g=>g.s.hkR||60,hkNv=g=>g.s.hkN||3,ozRv=g=>g.s.ozR||75;
const hkLast=g=>rs(g)+g.s.dur*6e4-hkTv(g)*1000; // spätester Start eines Versuchs
const hkPs=a=>Object.entries((a&&a.p)||{}).sort((x,y)=>(x[1].t-y[1].t)||(x[0]<y[0]?-1:1));
const hkGone=(a,u)=>{const p=P()[u]||{};return !!(a.x&&a.x[u])||p.state!=='alive'||p.role!=='hider'||!!p.lf};
function hkSt(g,t){const k=hkK(g);if(!k)return null;const a=k.at||{},ids=Object.keys(a).map(Number).sort((x,y)=>x-y),ln=ids.length?ids[ids.length-1]:0,la=ln?a[ln]:null,run=la&&!la.e?la:null,res=k.res||null;
  return{k,n:ids.length,ln,la,run,res,seen:t>=k.t0,open:!res&&!run&&t>=k.t0&&t<=hkLast(g)&&ids.length<hkNv(g),dead:!res&&!run&&t>=k.t0&&(t>hkLast(g)||ids.length>=hkNv(g))}}
// Hider, der gerade hackt (nicht ortbar, keine Pings, Immunität/„außerhalb“ ausgesetzt)
function hkAct(g,u){const k=hkK(g);if(!k||!k.at||!g||g.status!=='running')return false;
  for(const n in k.at){const a=k.at[n];if(!a.e&&a.p&&a.p[u]&&!(a.x&&a.x[u])){const p=P()[u]||{};return p.state==='alive'&&p.role==='hider'&&!p.lf}}return false}
function hkRate(a,t){let c=0;hkPs(a).forEach(([u])=>{const p=P()[u];if(p&&!hkGone(a,u)&&(TEST||t-(p.ts||0)<20000))c++});return c>=2?1.5:1}
function hkProg(g,a,t){if(!a)return 0;if(a.e&&a.e.k==='ok')return 1;const tg=hkTv(g)*1000,pg=a.pg,v=pg?pg.v:0,t0=pg?pg.t:a.s;
  return Math.min(1,(v+(a.e?0:Math.max(0,Math.min(t-t0,6000))*hkRate(a,t)))/tg)}
function hkHolder(g){const k=hkK(g),r=k&&k.res;if(!r||r.k!=='ok'||!r.el||k.cm)return null;
  const o=Object.entries(r.el).sort((a,b)=>a[1]-b[1]);for(const[u]of o){const p=P()[u];if(p&&p.state==='alive'&&p.role==='hider'&&!p.lf)return u}return null}
const hkCmOn=(g,t)=>{const k=hkK(g);return !!(k&&k.cm&&t<k.cm.t+hkRv(g)*1000)};
const ozHolder=g=>{const k=hkK(g),r=k&&k.res;if(!r||!r.h||k.oz)return null;const p=P()[r.h];return p&&p.state==='alive'&&!p.lf?r.h:null};
function ozPhase(s,o,t){if(!o)return null;const w=o.t+Math.round((s.hbC||0)/2)*1000,e=w+(s.hkT||180)*1000;return t<w?{p:'warn',w,e}:t<e?{p:'on',w,e}:{p:'end',w,e}}
const ozPh=(g,t)=>{const k=hkK(g);return k?ozPhase(g.s,k.oz,t):null};
function hkNear(g,u,t){const q=P()[u],hs=Object.entries(P()).filter(([k,p])=>p.role==='hunter'&&p.state==='alive'&&!p.lf);let best=null;
  if(q&&q.lat)hs.forEach(([k,p])=>{if(!p.lat||t-(p.ts||0)>30000)return;const d=D(p,q);if(!best||d<best[1])best=[k,d]});
  if(best)return best[0];const ho=hs.find(([k])=>k===g.host);return ho?ho[0]:hs.length?hs[Math.floor(Math.random()*hs.length)][0]:null}
// Hider, dessen Standort gerade ohnehin live zu sehen ist: ein regulärer Ping bringt nichts. all=true: für alle Hunter (Zone verlassen, Strafzeit, Sperrgebiet), sonst nur für Hunter u (Live-Ortung)
function liveNow(g,id,t,u){const p=P()[id];if(!p||p.role!=='hider'||p.state!=='alive')return false;
  if(p.out===true||(p.revealUntil||0)>t)return true;
  const k=hkK(g),op=k&&k.oz?ozPhase(g.s,k.oz,t):null;
  if(op&&op.p==='on'&&locatable(p,t,id)&&D(p,k.oz)<=ozRv(g)&&(!u||!bty(g)||!k.oz.u||tmOf(k.oz.u)===tmOf(u)))return true;
  return !!(u&&locatable(p,t,id)&&g.live&&g.live[id]&&g.live[id][u]>t)}
const hkRef=()=>db.ref(`games/${code}/tasks/hk`);
const hkInZone=g=>{const k=hkK(g);return !!(pos&&k&&D(pos,k.loc)<=hkZv(g))};
let hkSP,hkOutMs=0,hkLT=0,hkWr=0,hkLock=0,lastCm=null,cmWas=false,ozPrev,ozIn=false,ozBusy=0,ozTmp=null;
function hkJoin(){const g=G,t=now(),m=P()[uid]||{},H=hkSt(g,t);if(!H||m.role!=='hider'||m.state!=='alive'||H.res)return;
  if(!hkInZone(g))return msg('aufgabe','Nicht in der Zone','f');
  const fx=()=>{wasOut=false;hkOutMs=0;hkLT=0;db.ref(`games/${code}/players/${uid}`).update({immUntil:0,out:false,revealUntil:0}).catch(()=>{});panel(1);draw()};
  if(H.run){const a=H.run;if(a.p&&a.p[uid])return msg('aufgabe',a.x&&a.x[uid]?'Du bist aus diesem Versuch ausgeschieden':'Du hackst bereits','f');
    return hkRef().child('at/'+H.ln+'/p/'+uid).set({t}).then(()=>{evW('hk_h'+H.ln+'_'+uid,m.name+' hilft beim Hack','hk');msg('aufgabe','Du hilfst beim Hack');fx()}).catch(()=>msg('fehler','Fehler','f'))}
  if(!H.open)return;const n=H.n+1;
  hkRef().child('at/'+n).set({s:t,u:uid,p:{[uid]:{t}}}).then(()=>{evW('hk_s'+n,m.name+' hackt das Terminal','hk');msg('aufgabe','Hack gestartet. Bleib in der Zone!');fx()}).catch(()=>setTimeout(()=>{   // gleichzeitig gestartet: als Helfer eintragen
    const H2=hkSt(G,now());if(H2&&H2.run&&!(H2.run.p||{})[uid])hkJoin();else msg('aufgabe','Hack bereits gestartet','f')},700))}
function hkLeave(H){const g=G,t=now();
  hkRef().child('at/'+H.ln+'/x/'+uid).set(t).then(()=>{db.ref(`games/${code}/players/${uid}`).update({revealUntil:t+(g.s.hbL||60)*1000}).catch(()=>{});
    msg('sicht','Terminal-Zone verlassen: Standort für '+(g.s.hbL||60)+' s sichtbar');vib([200,100,200]);panel(1)}).catch(()=>{})}
function hkCmUse(){const g=G;if(hkHolder(g)!==uid)return;
  hkRef().child('cm').set({u:uid,t:now()}).then(()=>{msg('bonus','Gegenüberwachung aktiv');panel(1)}).catch(()=>msg('fehler','Fehler','f'))}
// Sperrgebiet setzen: Kreis auf die Karte legen und bestätigen
function ozStart(){if(ozHolder(G)!==uid)return;if(mkMode)mkCancel();$('mmn').className='';mkMode='oz';mkUI();
  mkBar('Tippe auf die Karte, wo das Sperrgebiet liegen soll','<button class=g onclick="mkCancel()">Abbrechen</button>')}
function ozTap(ll){const g=G,t=now();
  if(D({lat:ll.lat,lng:ll.lng},g.c)>Rad(g,t)){msg('info','Das Sperrgebiet muss in der Spielzone liegen','f');return}
  if(mkTmp){mkTmp.forEach(x=>map.removeLayer(x));mkTmp=null}
  const r=ozRv(g),c=L.circle([ll.lat,ll.lng],{radius:r,color:'#ff5f1f',weight:2.5,dashArray:'7 6',fillColor:'#ff5f1f',fillOpacity:.16,interactive:false}).addTo(map),
    mk=L.marker([ll.lat,ll.lng],{icon:L.divIcon({className:'mkw',html:shape('oz'),iconSize:[36,36],iconAnchor:[18,18]}),interactive:false,keyboard:false}).addTo(map);
  mkTmp=[c,mk];mkTmp.oz={lat:+ll.lat.toFixed(6),lng:+ll.lng.toFixed(6)};
  mkBar(`Sperrgebiet ${r} m · Vorwarnung ${fmt(Math.round((g.s.hbC||0)/2)*1000)} · aktiv ${fmt(hkTv(g)*1000)}`,'<button class=g onclick="mkCancel()">Abbrechen</button><button onclick="ozGo()">Bestätigen</button>')}
function ozGo(){if(!mkTmp||!mkTmp.oz||ozHolder(G)!==uid)return mkCancel();const o=mkTmp.oz;
  hkRef().child('oz').set({u:uid,t:now(),lat:o.lat,lng:o.lng}).then(()=>{msg('bonus','Sperrgebiet platziert');panel(1)}).catch(()=>msg('fehler','Fehler beim Platzieren','f'));mkCancel()}
// Sekundentakt: Fortschritt schreiben, Zone verlassen, Versuch beenden, Meldungen. Liefert HUD-Text.
function hkTick(g,m,t){const H=hkSt(g,t);if(!H)return'';let h='';const nw=Date.now(),tg=hkTv(g)*1000,k=H.k;
  const act=hkAct(g,uid);
  if(hkSP===undefined)hkSP=H.seen;else if(H.seen&&!hkSP){hkSP=true;if(m.state==='alive'&&(m.role==='hider'||m.role==='hunter')){msg('aufgabe',m.role==='hider'?'Terminal entdeckt':'Terminal für Hider aktiv');vib([200,100,200])}draw();panel(1)}
  if(act&&H.run){const a=H.run,fresh=!!pos&&nw-lastFix<10000,dt=hkLT?Math.min(3000,nw-hkLT):0;hkLT=nw;
    if(fresh){const outs=D(pos,k.loc)-(typeof gAcc==='number'?gAcc:0)>hkZv(g);hkOutMs=outs?hkOutMs+dt:0}
    if(hkOutMs>=10000){hkOutMs=0;hkLeave(H)}
    else{
      if(fresh&&nw-hkWr>=2500){const pg=a.pg||{v:0,t:a.s},v=Math.min(tg,Math.round(pg.v+Math.max(0,Math.min(t-pg.t,6000))*hkRate(a,t)));
        if(v>(a.pg?a.pg.v:-1)){hkWr=nw;hkRef().child('at/'+H.ln+'/pg').set({v,t}).catch(()=>{})}}
      if(hkOutMs>0)TS.st.push({k:'hko',l:'Zurück zum Terminal',v:Math.max(0,Math.ceil((10000-hkOutMs)/1000))+' s',c:'var(--danger)'})}}
  else{hkOutMs=0;hkLT=0}
  if(H.run)TS.st.push({k:'hk',l:'Hack',v:Math.round(hkProg(g,H.run,t)*100)+' %',c:'var(--task)',two:1});
  // Versuch beenden (jeder prüft mit, das erste gültige Schreiben gewinnt)
  if(m.role&&H.run&&t>=hkLock){const a=H.run,n=H.ln,ps=hkPs(a),alive=ps.filter(([u])=>!hkGone(a,u));
    if(a.pg&&a.pg.v>=tg&&alive.length){hkLock=t+3000;const el={};alive.forEach(([u],i)=>{el[u]=i+1});
      hkRef().update({['at/'+n+'/e']:{k:'ok',t},res:{k:'ok',t,a:String(n),el}}).then(()=>evW('hk_ok','Terminal gehackt!','hk')).catch(()=>{})}
    else if(ps.length&&!alive.length){hkLock=t+3000;let lu=null,lt=-1,how='x';
      ps.forEach(([u])=>{const p=P()[u]||{},xt=(a.x&&a.x[u])||0,st_=p.state!=='alive'||p.zt?(p.sT||0):0,gt=xt&&(!st_||xt<=st_)?xt:(st_||xt),hw=xt&&(!st_||xt<=st_)?'x':p.zt?'caught':p.state;if(gt>=lt){lt=gt;lu=u;how=hw}});
      const caught=how==='caught',up={['at/'+n+'/e']:{k:caught?'df':'ab',t}};
      if(caught)up.res={k:'df',t,a:String(n),h:(g.catches&&g.catches[lu]&&g.catches[lu].hunter)||((P()[lu]||{}).zb)||hkNear(g,lu,t)||null};
      else if(n>=hkNv(g)){const hh=hkNear(g,lu,t);up.res={k:'d3',t,a:String(n)};if(hh)up.res.h=hh}
      if(up.res&&up.res.h===null)delete up.res.h;
      hkRef().update(up).then(()=>{
        if(caught)evW('hk_df','Terminal verteidigt','hk');
        else if(n>=hkNv(g))evW('hk_d3','Terminal gesichert','hk');
        else{const r=hkNv(g)-n;evW('hk_ab'+n,`Hack abgebrochen (noch ${r} Versuch${r>1?'e':''})`,'hk')}}).catch(()=>{})}}
  // Immunität nach erfolgreichem Hack (nur wer noch beteiligt war)
  if(H.res&&H.res.k==='ok'&&H.res.el&&H.res.el[uid]&&m.state==='alive'&&!evSeen.has('hk_imm')){evSeen.add('hk_imm');const hbc=(g.s.hbC||0)*1000;
    if(hbc>0&&H.res.t+hbc>t)db.ref(`games/${code}/players/${uid}`).update({immUntil:H.res.t+hbc}).then(()=>msg('aufgabe','Hack erfolgreich! Du bist '+fmt(H.res.t+hbc-t)+' geschützt')).catch(()=>{})}
  // Gegenüberwachung
  const cmT=k.cm?k.cm.t:0,cmOn=hkCmOn(g,t);
  if(lastCm===null)lastCm=cmT;
  else if(cmT&&cmT!==lastCm){lastCm=cmT;if(t-cmT<15000){if(m.role==='hunter'){msg('sicht','Standorte enttarnt!');vib([300,100,300])}else if(m.role==='hider')msg('bonus','Gegenüberwachung aktiv: Du siehst die Hunter')}}
  if(cmOn!==cmWas){if(cmWas&&!cmOn&&m.state==='alive'&&(m.role==='hider'||m.role==='hunter'))msg('bonus',m.role==='hunter'?'Überwachung beendet':'Gegenüberwachung beendet');cmWas=cmOn;draw()}
  if(cmOn){const rem=fmt(cmT+hkRv(g)*1000-t);h+=m.role==='hunter'?`<span class=w>${ic('live')}Enttarnt ${rem}</span>`:`<span>${ic('live')}Gegenüberwachung ${rem}</span>`}
  // Sperrgebiet
  const op=ozPh(g,t),pk=op?op.p:null;
  if(ozPrev===undefined)ozPrev=pk;
  else if(pk!==ozPrev){ozPrev=pk;draw();panel(1);
    if(pk==='warn'&&m.role==='hider'&&m.state==='alive'){msg('sicht','Sperrgebiet! Aktiv in '+fmt(op.w-t));vib([200,100,200])}
    else if(pk==='warn'&&m.role==='hunter'&&m.state==='alive'&&k.oz.u!==uid)msg('bonus','Sperrgebiet platziert');
    else if(pk==='on'&&m.state==='alive')msg('bonus','Sperrgebiet aktiv');
    else if(pk==='end'&&m.role)msg('bonus','Sperrgebiet beendet')}
  if(pk==='warn')TS.st.push({k:'ozw',l:'Sperrgebiet in',e:op.w,c:'var(--ping)',two:1});
  else if(pk==='on'){TS.st.push({k:'oz',l:'Sperrgebiet',e:op.e,c:'var(--mut)',two:1});
    const inn=m.role==='hider'&&m.state==='alive'&&pos&&D(pos,k.oz)<=ozRv(g)&&(m.immUntil||0)<=t&&!act;
    if(inn){TS.st.push({k:'ozl',l:'Live geortet',v:'Sperrgebiet',c:'var(--live)'});if(!ozIn){ozIn=true;msg('sicht','Live-Standort wird geteilt (Sperrgebiet)!');vib([300,100,300])}}else ozIn=false}
  else ozIn=false;
  return h}
// Karten-Hinweise und Karten für Hider und Hunter
const hkBar=p=>`<div class=hkb><i style="width:${Math.round(p*100)}%"></i></div>`;
const hkNames=a=>hkPs(a).filter(([u])=>!hkGone(a,u)).map(([u])=>esc((P()[u]||{}).name||'?')).join(', ');
function hkHCard(g,t,m){const H=hkSt(g,t);if(!H||!H.seen)return'';const k=H.k,Z=hkZv(g),d=pos?Math.round(D(pos,k.loc)):null,inz=d!==null&&d<=Z,
  btn=(txt,fn)=>`<button ${inz?'':'class=g disabled'} onclick="${fn}">${txt}${inz?'':(d===null?' (warte auf GPS)':' (noch '+Math.max(0,d-Z)+' m)')}</button>`,
  C=x=>`<div class=tk>${TH('hack','Terminal')}${x[0]?`<small>${x[0]}</small>`:''}${x[1]?(x[0]?'<br>':'')+x[1]:''}</div>`;let h='';
  if(H.res){
    if(H.res.k==='ok'){const ho=hkHolder(g),cm=k.cm;
      if(ho===uid&&0)h+=`<div class=tk>${TH('live','Gegenüberwachung')}<small>Du hältst die Gegenüberwachung. Beim Einsetzen sehen alle Hider ${hkRv(g)} s lang die Standorte aller Hunter. Die Hunter bekommen sofort eine Meldung.</small><br><button class="s" onclick="hkCmUse()">Einsetzen</button></div>`;
      else if(cm){if(hkCmOn(g,t))h+=`<div class=tk>${TH('live','Gegenüberwachung')}<small>${esc((P()[cm.u]||{}).name||'?')} hat sie eingesetzt.</small></div>`}
      else if(ho)h+=`<div class=tk>${TH('live','Gegenüberwachung')}<small>${esc((P()[ho]||{}).name||'?')} hält die Gegenüberwachung.</small></div>`}
    return h}
  if(H.run){const a=H.run,me=a.p&&a.p[uid],gone=a.x&&a.x[uid],pr=hkProg(g,a,t),hs=hkNames(a);
    if(me&&!gone)return C([`Du hackst das Terminal. Bleib in der Terminal-Zone! Mit einem Helfer geht es schneller.`,KV([['Zone','Radius '+Z+' m'],['Länger als 10 s draußen',`scheidet aus, ${g.s.hbL||60} s sichtbar`]])+hkBar(pr)+`<small>${Math.round(pr*100)} % · Hacker: ${hs||'–'}</small>`]);
    if(me&&gone)return C([`Du bist aus diesem Versuch ausgeschieden.`,hkBar(pr)+`<small>${Math.round(pr*100)} % · Hacker: ${hs||'–'}</small>`]);
    return C([`${hs||'Ein Hider'} hackt gerade. Hilf mit, dann geht es 50 % schneller. Für dich gilt dasselbe: Immunität endet, keine Pings, Zone nicht verlassen.`,hkBar(pr)+`<small>${Math.round(pr*100)} %</small><br>`+btn('Mithelfen','hkJoin()')])}
  if(H.open&&entOn())return C(['',KV([['Versuch',(H.n+1)+' von '+hkNv(g)],['Möglich noch',cdT(hkLast(g),'')],['Belohnung','Immunität + Gegenüberwachung']])+btn('Hacken starten','hkJoin()')]);   // Entrümpeln: Erklärung, Dauer, Zone im „?“
  if(H.open)return C([`Betrete die Terminal-Zone und starte den Hack. Die Hunter kennen die Zone und sehen den Fortschritt.`,KV([['Dauer',fmt(hkTv(g)*1000)],['Zone','Radius '+Z+' m'],['Versuch',(H.n+1)+' von '+hkNv(g)],['Möglich noch',cdT(hkLast(g),'')],['Belohnung','Immunität + Gegenüberwachung']])+btn('Hacken starten','hkJoin()')]);
  return ''}
function hkHunterCard(g,t,m){const H=hkSt(g,t);if(!H)return'';const k=H.k,Z=hkZv(g);let h='';
  const C=x=>`<div class=tk>${TH('hack','Terminal-Zone')}<small>${x[0]}</small>${x[1]?'<br>'+x[1]:''}</div>`;
  if(H.res){}
  else if(H.run){const pr=hkProg(g,H.run,t);h+=C([`Hack läuft: ${hkNames(H.run)||'–'} (Zone: Radius ${Z} m, siehe Karte). Fang alle Hacker, bevor der Balken voll ist.`,hkBar(pr)+`<small>${Math.round(pr*100)} % · Versuch ${H.ln} von ${hkNv(g)}</small>`])}
  else if(!H.seen)h+=C([`Die Hider können in ${fmt(k.t0-t)} hacken. Bewacht die Zone oder jagt. Bei Erfolg orten sie euch alle. Wer die Zone verteidigt, bekommt das Sperrgebiet.`]);
  else if(H.open)h+=C([`Die Hider können jederzeit hacken (${H.n} von ${hkNv(g)} Versuchen verbraucht). Bewacht die Zone oder jagt.`]);
  const oh=ozHolder(g),oz=k.oz,op=ozPh(g,t),hs=ozRv(g);
  if(oh===uid)h+=`<div class=tk>${TH('block','Sperrgebiet')}<small>Du hast die Zone verteidigt. Lege einen Kreis (Radius ${hs} m) in die Spielzone: Nach ${fmt(Math.round((g.s.hbC||0)/2)*1000)} Vorwarnung wird jeder Hider darin ${fmt(hkTv(g)*1000)} lang live geortet, solange er drin bleibt.</small><br><button class="s" onclick="ozStart()">Setzen</button></div>`;
  else if(oz&&op){if(op.p!=='end')h+=`<div class=tk>${TH('block','Sperrgebiet')}<small>${esc((P()[oz.u]||{}).name||'?')}: ${op.p==='warn'?'aktiv in '+fmt(op.w-t):'aktiv, noch '+fmt(op.e-t)}.</small></div>`}
  else if(oh)h+=`<div class=tk>${TH('block','Sperrgebiet')}<small>${esc((P()[oh]||{}).name||'?')} hält das Sperrgebiet.</small></div>`;
  return h}
// Terminal-Zone, Gegenüberwachung und Sperrgebiet auf der Karte
function hkDraw(g,t,m,spec){const k=hkK(g);if(!k||g.status!=='running')return;const H=hkSt(g,t);
  if(!H.res&&!H.dead&&(spec||m.role==='hunter'||(m.role==='hider'&&H.seen))){const Z=hkZv(g),run=!!H.run,pr=run?hkProg(g,H.run,t):0;
    L.circle([k.loc.lat,k.loc.lng],{radius:Z,color:'#7c6cff',weight:run?3:2,dashArray:run?null:'6 5',fillColor:'#7c6cff',fillOpacity:run?.22:.1}).addTo(lay);
    mkr('t-hk',[k.loc.lat,k.loc.lng],'tkhk',()=>{const tt=now(),H2=hkSt(g,tt),r2=H2.run;return['Terminal',(r2?'Hack läuft: '+Math.round(hkProg(g,r2,tt)*100)+' %':(H2.seen?'Hack möglich':'Hider können ab '+fmt(k.t0-tt)+' hacken'))+' · Versuch '+Math.min(H2.n+(r2?0:1),hkNv(g))+' von '+hkNv(g),tkInfo(g.s,'hk',k)[1]]})}
  if(m.role==='hider'&&!spec&&hkCmOn(g,t))Object.entries(P()).forEach(([u,p])=>{if(p.role!=='hunter'||p.state!=='alive'||p.lf||!p.lat||t-(p.ts||0)>30000)return;
    mkr('hunter',[p.lat,p.lng],'cm'+u,()=>['Hunter '+p.name,'Gegenüberwachung'],u)});
  const op=ozPh(g,t);
  if(op&&op.p!=='end'){const o=k.oz,on=op.p==='on';
    L.circle([o.lat,o.lng],{radius:ozRv(g),color:'#ff5f1f',weight:on?3:2.5,dashArray:on?null:'7 6',fillColor:'#ff5f1f',fillOpacity:on?.2:.08}).addTo(lay);
    mkr('oz',[o.lat,o.lng],'tkoz',()=>['Sperrgebiet',(on?'aktiv, noch '+fmt(op.e-t):'aktiv in '+fmt(op.w-t))+' · '+((P()[o.u]||{}).name||'?')]);
    if(on&&m.role==='hunter'&&!spec)Object.entries(P()).forEach(([u,p])=>{if(p.role!=='hider'||u===uid||!p.lat)return;if(D(p,o)<=ozRv(g)&&locatable(p,t,u))mkr('live',[p.lat,p.lng],'oz'+u,()=>['Hider '+p.name,'im Sperrgebiet'],u)})}}
// ===== Ende Hacking =====

// ===== js/20-zeichnen.js =====
// §ZEICHNEN draw(), Legende
function dot(ll,col,tip,r=8,op=1){const m=L.circleMarker(ll,{radius:r,color:'#fff',weight:2,fillColor:col,fillOpacity:op,opacity:op}).addTo(lay);if(tip)m.bindTooltip(tip,{permanent:true,direction:'top'});return m}
// Aufgaben-Popup: Name, Belohnung und kurze Erklärung (Spiel und Replay)
function tkInfo(s,id,k){k=k||{};const bo=s.bon!==false,im=s.imm||120,L_=x=>`<span style="display:block;margin-top:4px">${x}</span>`;
  if(id==='sh')return['Safehouse',L_(`Die ersten zwei Hider, die hier einchecken, bekommen Immunität: Platz 1: ${fmt(im*1000)}, Platz 2: ${fmt(im*500)}.`)];
  if(id==='ev')return['Evakuierung',L_('Wer hier bestätigt, ist in Sicherheit.')];
  if(isDd(id))return['Dead Drop',L_('Ein Hider deponiert hier einen Datenträger, ein zweiter holt ihn ab.')+L_(k.sol&&!(bo&&s.tsol)?'Allein erledigt: ohne Belohnung.':bo?'Belohnung: Satellitenbild und Hunter-Radar, per Zufall verteilt (versiegeltes Dossier).':'Ohne Belohnung (Aufgaben-Boni aus).')];
  if(isMt(id))return['Meeting',L_('Zwei Hider treffen sich hier.')+L_(k.sol&&!(bo&&s.tsol)?'Allein erledigt: ohne Belohnung.':bo?'Belohnung: jeder wählt Hunter-Radar oder Satellitenbild.':'Ohne Belohnung (Aufgaben-Boni aus).')];
  if(id==='hk')return['Terminal',L_(`Hider hacken hier das Terminal (allein ${fmt((s.hkT||180)*1000)}, zu zweit schneller).`)+L_(`Belohnung bei Erfolg: Immunität ${fmt((s.hbC||0)*1000)} für alle Beteiligten und die Gegenüberwachung (alle Hider sehen die Hunter ${fmt((s.hkR||60)*1000)} lang).`)+L_(`Verteidigen die Hunter, bekommen sie das Sperrgebiet (${s.ozR||75} m).`)];
  return['Aufgabe','']}
function mkr(kind,ll,key,tip,pid,hid){const low=kind==='arrow'||kind==='excl'||kind==='pin',m=L.marker(ll,{zIndexOffset:/^t-/.test(kind)||kind==='oz'?-2000:0,icon:L.divIcon({className:'mkw '+kind,html:shape(kind,pid,hid),iconSize:[36,36],iconAnchor:low?[18,34]:[18,18]}),keyboard:false}).addTo(lay);
  m.bindPopup(()=>{const a=tip();return zx(`<b>${esc(a[0])}</b>`+(a[1]?`<span>${esc(a[1])}</span>`:'')+(a[2]||''))},{closeButton:false,offset:[0,low?-26:-14],className:'bcp',autoPan:false,maxWidth:220});
  m.on('popupopen',()=>{if(!redrawing)popKey=key});if(key===popKey)reop=m;mkAn(m,kind,key,ll);return m}
map.on('popupclose',()=>{if(!redrawing)popKey=null;if(typeof mkMode!=='undefined'&&mkMode==='excl-wait')mkMode='excl'});
const STX={caught:'gefangen',dq:'Signal verloren',quit:'aufgegeben',safe:'in Sicherheit'};
const LG={pingS:['Letzter Ping','blass: dort sahen die Hunter den Hider'],me:['Du','blauer Ring, deine Farbe'],mate:['Dein Team','Dreieck: Hunter'],hider:['Hider','Kreis'],hunter:['Hunter','Dreieck'],out:['Standort sichtbar','pulsiert: Hider außerhalb der Zone oder in der Strafzeit'],pingme:['Dein letzter Ping','so sahen dich die Hunter'],ping:['Ping','Standort zum Ping-Zeitpunkt, Farbe und Buchstabe des Hiders'],xping:['Extra-Ping','Doppelring'],live:['Live-Standort','pulsiert'],arrow:['Unterwegs','Pfeil: Hunter läuft dorthin, weg bei 40 m'],excl:['Hider gesichtet','Rufzeichen, weg beim nächsten Ping'],zone:['Bereich','gestrichelt: Hunter kümmert sich darum'],pin:['Stecknadel','Betreff beim Antippen'],next:['Nächste Zone','grau gestrichelt: so klein wird die Zone'],stale:['Nicht aktuell','grau gestrichelt: nicht ortbar, Signal verloren oder ausgeschieden'],catch:['Fangort','Handschellen, rot'],'t-sh':['Safehouse','mit 40-m-Kreis'],'t-ev':['Evakuierung',''],'t-dd':['Dead Drop',''],'t-mt':['Meeting',''],'t-ddc':['Kompromittiert','Magenta: Die Hunter kennen den Ort dieser Aufgabe'],'t-hk':['Terminal-Zone','Kreis: Hider hacken hier, Hunter bewachen sie'],oz:['Sperrgebiet','Hider darin werden live geortet, sobald aktiv'],zb:['Verwandelt','grüner Punkt: war Hider, ist jetzt Zombie'],zr:['Verwandlung','grün gestrichelt: hier bleiben, bis der Countdown abläuft'],bm:['Radar','grüner Kreis, nur für dich: Nadel dreht = niemand im Umkreis, pulsiert = Gegner in der Nähe']};
// Legende: Reiter „Legende“ im Lagebericht (kein eigener Knopf mehr, KONZEPT_Design.md)
function lgHTML(){const m=(G&&P()[uid])||{};
  if(!G||!m.role)return'';
  const T=G.tasks||{},tk=[];if(T.sh)tk.push('t-sh');if(T.ev)tk.push('t-ev');if(Object.keys(T).some(isDd))tk.push('t-dd');if(Object.keys(T).some(isMt))tk.push('t-mt');if(G.s&&G.s.tsol)tk.push('t-ddc');if(T.hk)tk.push('t-hk');if(T.hk&&T.hk.oz)tk.push('oz');
  const ks=isSpec(m)?['hider','pingS','hunter','out','next','stale','catch'].concat(tk):m.role==='hunter'?['me','mate','ping','xping','live','out','arrow','excl','zone','pin','next','stale','catch']:['me','pingme'].concat(hpOn(G)?['ping']:[],tk,['hunter','next']);
  if(BM.id)ks.push('bm');
  const zb=zmb(G),LZ=zb?Object.assign({},LG,{mate:['Deine Horde','Dreieck: Zombies'],hunter:['Zombie','Dreieck'],pingme:['Dein letzter Ping','so sahen dich die Zombies']}):LG;
  if(zb){let i=ks.indexOf('hunter');if(i<0)i=ks.indexOf('mate');ks.splice(i<0?ks.length:i+1,0,'zb');if(m.zt&&!m.zd)ks.push('zr')}
  const zSv=k=>k==='zb'?`<svg style="overflow:visible" viewBox="0 0 36 36" aria-hidden="true"><polygon points="18,5 31,29 5,29" fill="#7a8696" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/><circle cx="29.5" cy="8.5" r="5.5" fill="${zCol(G)}" stroke="#fff" stroke-width="2"/></svg>`:`<svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="14" fill="${zCol(G)}" fill-opacity=".12" stroke="#3f9e17" stroke-width="2" stroke-dasharray="5 4"/></svg>`;
  return`<div id=lg class=open>`+zx(ks.map(k=>`<div>${k==='bm'?`<svg class=bmr viewBox="-52 -52 104 104">${BMSVG}</svg>`:k==='zb'||k==='zr'?zSv(k):shape(k,uid)}<span>${LZ[k][0]}${LZ[k][1]?`<small>${LZ[k][1]}</small>`:''}</span></div>`).join(''))+'</div>'}
let mvg=false,pendD=false,mvT=0;
map.on('movestart zoomstart move zoom',()=>{mvg=true;mvT=Date.now()});map.on('moveend zoomend',()=>{mvg=false;if(pendD){pendD=false;draw()}});
setInterval(()=>{if(pendD&&Date.now()-mvT>1500){mvg=false;pendD=false;draw()}},1000);
function draw(){if(mvg&&Date.now()-mvT<1500){pendD=true;return}if(G&&!MKS0)setTimeout(()=>{MKS0=1},0);redrawing=true;reop=null;lay.clearLayers();if(RV){redrawing=false;return}
  if(!G){redrawing=false;return}
  const g=G,t=now(),r0_=Rad(g,t),m=P()[uid]||{},c0=[g.c.lat,g.c.lng],r=zShow(r0_,g.status==='running');let zm=null;
  if(KZ.mo){zm=L.polygon([[[89,-179],[89,179],[-89,179],[-89,-179]],zMaskPts(c0,r)],{stroke:false,fillColor:KZ.m,fillOpacity:KZ.mo,interactive:false}).addTo(lay)}
  const zpo=g.status==='lobby'&&g.host===uid&&ui.sub==='zone'&&ui.zt!=null,zr=zpo?zpR(g.s,ui.zt):r;
  const z=L.circle(c0,zpo&&zr<r?{radius:r,color:KZ.c,fill:false,weight:1.5,dashArray:'6 6',opacity:.6,interactive:false}:{radius:r,color:KZ.c,fillColor:KZ.c,fillOpacity:KZ.f,weight:2}).addTo(lay);
  if(zpo&&zr<r)L.circle(c0,{radius:zr,color:KZ.c,fillColor:KZ.c,fillOpacity:KZ.f,weight:2,interactive:false}).addTo(lay);
  ZA.ref={z,m:zm,c0};if(ZA.t0&&!ZA.raf)ZA.raf=requestAnimationFrame(zAnTick);
  const nr0=Math.max(g.s.rMin,r0_-sstp(g.s)),nr=ZA.t0&&!ZA.hit&&ZA.nrP!=null?ZA.nrP:nr0;if(!ZA.t0||ZA.hit)ZA.nrP=nr0;   // gestrichelte Linie springt erst, wenn die rote sie berührt (ZA.hit aus zAnTick)
  if(ZA.ref)ZA.ref.d=null;ZA.nr0=nr0;if(g.status==='running'&&g.startAt&&r>g.s.rMin&&nr<r){const dc=L.circle(c0,{radius:nr,color:KZ.nz,weight:2,dashArray:'6 6',fill:false,opacity:.85,interactive:false}).addTo(lay);if(ZA.ref)ZA.ref.d=dc}
  const key=r+(g.host===uid?'':c0.join());
  if(!fitted||(g.status==='lobby'&&key!==lastKey)){fitted=1;lastKey=key;fitZ(z.getBounds())}
  // Lobby: Mindestzone gestrichelt; Host zieht die Mitte (✥) und den Rand (Griff rechts) direkt auf der Karte (Etappe c)
  const zmn=g.status==='lobby'&&!zpo?L.circle(c0,{radius:g.s.rMin,color:KZ.c,fill:false,weight:1.5,dashArray:'6 6',opacity:.7,interactive:false}).addTo(lay):null;ZA.mn=zmn;
  if(g.status==='lobby'&&g.host===uid){const rp_=()=>{const c=cm?cm.getLatLng():L.latLng(c0),a=ui.zAng||0;return L.latLng(c.lat+r*Math.sin(a)/111320,c.lng+r*Math.cos(a)/(111320*Math.cos(c.lat*Math.PI/180)))};
    if(!cm){cm=L.marker(c0,{draggable:true,icon:L.divIcon({className:'',html:'<div class=cm>✥</div>',iconSize:[30,30],iconAnchor:[15,15]}),zIndexOffset:1000}).addTo(map);
      cm.on('dragstart',()=>{drag=1;if(rm)rm.setOpacity(0)});cm.on('drag',()=>{const p=cm.getLatLng(),f=ZA.ref;try{if(f){f.z.setLatLng(p);if(f.m)f.m.setLatLngs([[[89,-179],[89,179],[-89,179],[-89,-179]],zMaskPts([p.lat,p.lng],f.z.getRadius())])}if(ZA.mn)ZA.mn.setLatLng(p)}catch(e){}});
      cm.on('dragend',()=>{drag=0;const p=cm.getLatLng();if(rm){rm.setLatLng(rp_());rm.setOpacity(1)}db.ref(`games/${code}/c`).set({lat:p.lat,lng:p.lng})})}
    else if(!drag)cm.setLatLng(c0);
    if(!rm){rm=L.marker(rp_(),{draggable:true,icon:L.divIcon({className:'',html:'<div class=zrh></div>',iconSize:[26,26],iconAnchor:[13,13]}),zIndexOffset:900}).addTo(map);
      rm.bindTooltip('',{permanent:true,direction:'right',offset:[16,0],className:'zrt',opacity:1});rm.closeTooltip();
      const zr=()=>{const c=cm.getLatLng(),p=rm.getLatLng(),d=map.distance(c,p);ui.zAng=Math.atan2((p.lat-c.lat)*111320,(p.lng-c.lng)*111320*Math.cos(c.lat*Math.PI/180));return d};
      const tip=d=>{rm.setTooltipContent(Math.max(100,Math.round(d/50)*50)+' m');rm.openTooltip()};
      rm.on('dragstart',()=>{drag=2;tip(zr())});rm.on('drag',()=>{const d=zr();if(zDrag)zDrag.setRadius(Math.max(50,d));tip(d)});
      rm.on('dragend',()=>{drag=0;const d=zr();tip(d);clearTimeout(rm._tt);rm._tt=setTimeout(()=>{if(rm)rm.closeTooltip()},1500);zSet(d)})}
    else if(!drag)rm.setLatLng(rp_());zDrag=z}
  else{if(cm){map.removeLayer(cm);cm=null}if(rm){map.removeLayer(rm);rm=null}if(g.status==='lobby')L.marker(c0,{icon:L.divIcon({className:'zcx',html:'',iconSize:[14,14]}),keyboard:false,interactive:true}).bindPopup('Zonenmitte',{closeButton:false,className:'bcp'}).addTo(lay)}
  const spec=isSpec(m),ago=ts=>'vor '+fmt(now()-ts);
  // Zuschauer: was gerade für diesen Spieler gilt (Immunität, Live-Ortung, Aufgabe)
  const specInfo=(g,k,p)=>{const tt=now(),a=[];if(p.role==='hider'){if((p.immUntil||0)>tt)a.push('immun noch '+fmt(p.immUntil-tt));
      if(Object.values((g.live||{})[k]||{}).some(u=>u>tt))a.push('wird live geortet');
      Object.entries(g.tasks||{}).forEach(([id,q])=>{if((isDd(id)||isMt(id))&&!q.fin&&!q.ex&&!q.pick&&tt>=q.t0&&(q.a===k||q.b===k||q.sol===k))a.push(isDd(id)?'Dead Drop':'Meeting')});
      if(hkAct(g,k))a.push('hackt');if(ozPh(g,tt)&&ozPh(g,tt).p==='on'&&g.tasks.hk.oz&&D(p,g.tasks.hk.oz)<=ozRv(g))a.push('im Sperrgebiet')}
    return a.length?a.join(' · '):'aktiv'};
  Object.entries(P()).forEach(([k,p])=>{if(!p.lat||k===uid)return;const ll=[p.lat,p.lng];
    if(spec){
      if(p.state==='alive'){
        if(p.role==='hider'&&p.out)mkr('out',ll,'p'+k,()=>['Hider '+p.name+' (außerhalb der Zone)','Standort sichtbar'],k);
        else mkr(p.role==='hunter'?'hunter':'hider',ll,'p'+k,()=>[lbl(p),specInfo(g,k,p)],k)}
      else if(p.state!=='caught'||!(g.catches&&g.catches[k]&&g.catches[k].lat))mkr('stale',ll,'p'+k,()=>[lbl(p)+' ('+(STX[p.state]||'ausgeschieden')+')','letzte bekannte Position'],k);
      return}
    if(p.role===m.role&&p.state==='alive'&&!(bty(g)&&m.role==='hunter'&&p.tm!==m.tm)){if(!(m.role==='hider'&&g.status==='running'))mkr(m.role==='hunter'?'mate':'hider',ll,'p'+k,()=>[lbl(p),'dein Team'],k)}
    else if(m.role==='hunter'&&p.role==='hunter'&&bty(g)&&p.tm!==m.tm&&infAb(g,t,m.tm))mkr('huab',ll,'p'+k,()=>[lbl(p),'abgehört'],k)
    else if(m.role==='hider'&&p.role==='hunter'&&p.state==='alive'&&FSX&&FSX.h===k&&FSX.until>t)mkr('hunter',ll,'p'+k,()=>[lbl(p),'live, bis du nicht mehr geschützt bist'],k);
    else if(m.role==='hunter'&&p.role==='hider'&&p.state==='alive'&&(p.out||p.revealUntil>t))mkr('out',ll,'p'+k,()=>['Hider '+p.name,p.out?'außerhalb der Zone, Standort sichtbar':'Strafzeit, Standort sichtbar'],k)});
  if(spec&&sping)Object.entries(sping.pts).forEach(([id,q])=>{const p=P()[id];if(!p||p.state!=='alive')return;mkr('pingS',[q.lat,q.lng],'sp'+id,()=>['Ping: '+p.name,'Stand beim letzten Ping '+ago(sping.t)],id)});
  if(infOn(g)&&(m.role==='hunter'||spec))infOpen().forEach(([n,x])=>mkr('inf',[x.lat,x.lng],'inf'+n,()=>['Informant','Wer zuerst da ist (30 m), bekommt Abhören oder Störsender'],null));
  if(ping){const own=m.role==='hider';
    Object.entries(ping.pts).forEach(([id,p])=>{const q=P()[id];if(!q||q.zt)return;
      if(own){if(q.state==='alive'){if(id===uid)mkr('pingme',[p.lat,p.lng],'pg'+id,()=>['Dein letzter Ping',ago(ping.t)],id);else mkr('ping',[p.lat,p.lng],'pg'+id,()=>['Hider '+p.name,'Ping '+ago(ping.t)],id)}return}
      if(q.state==='alive')mkr('ping',[p.lat,p.lng],'pg'+id,()=>['Hider '+p.name,'Ping '+ago(ping.t)],id);
      else if(q.state!=='caught')mkr('stale',[p.lat,p.lng],'pg'+id,()=>['Hider '+p.name+' ('+(STX[q.state]||'ausgeschieden')+')','letzter Ping '+ago(ping.t)],id)});
    if(ping.grey)Object.entries(ping.grey).forEach(([id,p])=>{const q=P()[id];if(!q||q.state!=='alive'||q.zt)return;mkr('stale',[p.lat,p.lng],'gr'+id,()=>p.old?['Hider '+p.name+' (nicht aktuell)','letzter Standort '+ago(p.ts||ping.t)]:['Hider '+p.name+' (nicht ortbar)','letzte bekannte Position'],id)})}
  if(m.role==='hunter'&&!spec){
    if(xping){Object.entries(xping.pts).forEach(([id,q])=>{if(P()[id]&&(P()[id].state!=='alive'||P()[id].zt))return;mkr('xping',[q.lat,q.lng],'xp'+id,()=>['Hider '+q.name,'Extra-Ping '+ago(xping.t)],id)});
      Object.entries(xping.grey).forEach(([id,q])=>{if(P()[id]&&(P()[id].state!=='alive'||P()[id].zt))return;mkr('stale',[q.lat,q.lng],'xg'+id,()=>['Hider '+q.name+' (nicht ortbar)','letzte bekannte Position'],id)})}
    Object.entries(g.live||{}).forEach(([hid,o])=>{const un=o&&o[uid],q=P()[hid];if(!(un>t)||!q||q.state!=='alive'||q.role!=='hider')return;
      if(locatable(q,t,hid)){lk[hid]={lat:q.lat,lng:q.lng,name:q.name};mkr(q.out?'out':'live',[q.lat,q.lng],'lv'+hid,()=>['Hider '+q.name,q.out?'Live-Standort, außerhalb der Zone':'Live-Standort'],hid)}
      else if(lk[hid])mkr('stale',[lk[hid].lat,lk[hid].lng],'lg'+hid,()=>['Hider '+q.name+' (nicht ortbar)','letzte bekannte Position'],hid)})}
  if((m.role==='hunter'&&!spec)||spec)Object.entries(g.catches||{}).forEach(([h,c])=>{const q=P()[h];if(c.status==='done'&&c.lat&&q&&(q.state==='caught'||q.zt))mkr('catch',[c.lat,c.lng],'ct'+h,()=>['Hider '+q.name+(q.zt?' (infiziert)':' (gefangen)'),'Fangort · nach '+fmt(Math.max(0,c.t-rs(g)))+' von '+((P()[c.hunter]||{}).name||'?')])});
  const CMPC='#e2459b';
  const TKK=id=>id==='sh'?'t-sh':id==='ev'?'t-ev':isDd(id)?'t-dd':'t-mt',TKT=id=>id==='sh'?'Safehouse':id==='ev'?'Evakuierung':isDd(id)?'Dead Drop':'Meeting';
  const task=(id,k)=>{const cl=k.cmp?CMPC:'#7c6cff',ag=anOn('task')?mkAge('tc'+id,[k.loc.lat,k.loc.lng]):1e9,tc=L.circle([k.loc.lat,k.loc.lng],{radius:40,color:cl,weight:k.cmp?2.5:2,dashArray:'5 5',fillColor:cl,fillOpacity:k.cmp?.2:.15,className:ag<1400?'antc':''}).addTo(lay);
    if(ag<1400){const pe=tc.getElement();if(pe)pe.style.setProperty('--ad',(-ag)+'ms')}
    mkr(TKK(id)+(k.cmp?'c':''),[k.loc.lat,k.loc.lng],'tk'+id,()=>{const a=tkInfo(g.s,id,k);return[a[0]+(k.cmp?' (kompromittiert)':''),pos&&!spec?'noch '+Math.round(D(pos,k.loc))+' m':'',a[1]]})};
  if(m.role==='hider'&&m.state==='alive'&&g.status==='running')['sh','ev'].forEach(id=>{const k=g.tasks&&g.tasks[id];
    if(!k||t<k.t0||(id==='sh'&&(Object.keys(k.in||{}).length>=2||(k.in&&k.in[uid]))))return;task(id,k)});
  if(m.role==='hider'&&m.state==='alive'&&g.status==='running')Object.entries(g.tasks||{}).filter(([id])=>isDd(id)||isMt(id)).forEach(([id,k])=>{
    if(t<k.t0||k.fin||k.pick||k.ex)return;
    if(k.sol===uid||(isDd(id)&&!k.sol&&((k.a===uid&&!k.dep)||(k.b===uid&&k.dep))))task(id,k)});
  if(m.role==='hunter'&&m.state==='alive'&&!spec&&g.status==='running')cmpIds(g,t).forEach(id=>{const k=g.tasks[id];L.circle([k.loc.lat,k.loc.lng],{radius:40,color:CMPC,weight:2.5,dashArray:'5 5',fillColor:CMPC,fillOpacity:.2}).addTo(lay);
    mkr(TKK(id)+'c',[k.loc.lat,k.loc.lng],'tk'+id,()=>[TKT(id)+' (kompromittiert)',pos?'noch '+Math.round(D(pos,k.loc))+' m':'',(P()[k.sol||k.b]||{}).name?esc(P()[k.sol||k.b].name)+' muss hierher, um die Aufgabe zu erledigen.':'Ein Hider muss hierher.'])});
  if(spec&&g.status==='running')Object.entries(g.tasks||{}).forEach(([id,k])=>{if(id==='hk'||!k||!k.loc||(isMt(id)&&!k.sol)||t<k.t0||k.fin||k.ex||k.pick)return;
    if(id==='sh'&&Object.keys(k.in||{}).length>=2)return;task(id,k)});
  if(radar&&t-radar.t<sbV(g.s)*1000)radar.pts.forEach((p,i)=>mkr('hunter',[p.lat,p.lng],'rd'+i,()=>[HN(g)+' '+p.name,'Satellitenbild '+ago(radar.t)]));
  {const me0=P()[uid]||{};if(zLock(g,uid)&&me0.zl)L.circle([me0.zl.lat,me0.zl.lng],{radius:zRad(g),color:zCol(g),weight:2,dashArray:'6 5',fillColor:zCol(g),fillOpacity:.12,interactive:false}).addTo(lay)}
  if(pos)L.marker([pos.lat,pos.lng],{icon:L.divIcon({className:'mkw me',html:(imMe()?shape('me',uid).replace('stroke="#1e7cf0"','stroke="#f2b705"'):shape('me',uid))+meH(),iconSize:[36,36],iconAnchor:[18,18]}),interactive:false,keyboard:false,zIndexOffset:1000}).addTo(lay);
  if(imMe()){clearTimeout(imT);imT=setTimeout(()=>{if(G)draw()},Math.max(500,(P()[uid].immUntil||0)-now()+300))}
  hkDraw(g,t,m,spec);
  drawMarks(m,t);
  redrawing=false;if(reop)reop.openPopup()}

// ===== js/21-ablauf.js =====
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

// ===== js/22-intro.js =====
// §INTRO Spielerklärung (Manuel 23.11., ersetzt die Kurzanleitung): Knopf #inb oben links auf der Karte, nur auf dem Startbildschirm.
// Schritte INS erzählen eine Runde mit denselben Leuten (Hunter Anna/Ben, Hider Lena/Max/Tom); jede Szene liegt als eigene Ebene IN.L
// auf der echten Karte (Graz), nichts geht in die DB. Antippen von „Aktion“ spielt den nächsten Teil der Szene ab (inAct), Ansicht je Schritt IN.v.
// Animationen und Zeitgeber hängen an IN.gen (Schrittwechsel bricht alles ab). Gesehen-Merker LS.inS (Punkt am Knopf).
// Volle Regeln: spielregeln.pdf in der Website-Wurzel (kopiert von dev/doku/anleitung/build.py). Test: dev/tests/intro.py
// App ab v0.3.9: PDF über die Bridge direkt in der PDF-Ansicht öffnen; ältere App → GitHub-Link (href), Browser → spielregeln.pdf
const inPdf=()=>{if(NB&&typeof NB.openPdf==='function'){NB.openPdf(location.origin+'/spielregeln.pdf');return false}return true};
let IN=null;
Object.assign(SV,{phone:'<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',batt:'<rect x="2.5" y="7" width="17" height="10" rx="2.5"/><path d="M22 10.5v3"/><path d="M6 10v4M9.5 10v4"/>',
  book:'<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H11v17H5.5A1.5 1.5 0 0 1 4 18.5z"/><path d="M20 4.5A1.5 1.5 0 0 0 18.5 3H13v17h5.5a1.5 1.5 0 0 0 1.5-1.5z"/>',redo:'<path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 4v5h-5"/>',
  gps:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>'});
const INC=[47.0712,15.439],inLL=p=>[INC[0]+p[0]/111320,INC[1]+p[1]/(111320*Math.cos(INC[0]*Math.PI/180))],
  INP={a:['Anna',0],b:['Ben',8],l:['Lena',1],m:['Max',2],t:['Tom',3],c:['Clara',10],d:['David',10]},
  INX={a:[-70,-90],b:[-100,30],l:[150,-170],m:[-140,170],t:[200,190]},   // Lage nach dem Vorsprung (Meter nach Norden, Osten)
  INY={l:[110,-60],m:[-60,110],t:[-20,190]},                               // wohin die Hider nach dem ersten Ping laufen
  INSH=[20,-20];                                                           // Safehouse
// Form wie im Spiel (shape), aber für die Beispielspieler
function inSv(kind,k){if(kind==='catch')return shape0('catch');const p=INP[k],C=PAL[p[1]],I=PALK[p[1]],W='#fff',sv=b=>`<svg style="overflow:visible" viewBox="0 0 36 36" aria-hidden="true">${b}</svg>`,
  tx=(y,fs,c=I)=>`<text x="18" y="${y}" text-anchor="middle" font-family="Barlow Condensed,Barlow,sans-serif" font-weight="700" font-size="${fs}" fill="${c}">${p[0][0]}</text>`,
  ci=(r,y,fs)=>`<circle cx="18" cy="18" r="${r}" fill="${C}" stroke="${W}" stroke-width="2.5"/>`+tx(y,fs),
  tri=`<polygon points="18,5 31,29 5,29" fill="${C}" stroke="${W}" stroke-width="2.5" stroke-linejoin="round"/>`+tx(25,13);
  switch(kind){
    case'me':case'imm':return sv(`<circle cx="18" cy="18" r="14" fill="none" stroke="${kind==='imm'?'#f2b705':'#1e7cf0'}" stroke-width="${kind==='imm'?3:2}"/>`+ci(10,22,12));
    case'pingme':return sv(ci(12,23,15));
    case'hunter':case'mate':case'ghostH':return sv(tri);
    case'zomb':return sv(tri+`<circle cx="29.5" cy="8.5" r="5.5" fill="#58c322" stroke="${W}" stroke-width="2"/>`);
    case'xping':return sv(`<circle cx="18" cy="18" r="15" fill="none" stroke="${C}" stroke-width="2"/><circle cx="18" cy="18" r="12" fill="none" stroke="${C}" stroke-width="2"/><circle cx="18" cy="18" r="8.5" fill="${C}" stroke="${W}" stroke-width="2"/>`+tx(22,11));
    case'stale':return sv(`<circle cx="18" cy="18" r="9" fill="#7a8696" fill-opacity=".65" stroke="#4f5967" stroke-width="2.5" stroke-dasharray="4 3"/>`+tx(22,12,'#2c3744'));
    case'catch':return shape0('catch')}
  return sv(ci(10,22.5,13))}
// Kleine Form im Text: Hider-Kreis / Hunter-Dreieck
const inSym=(kind,k)=>`<span class=ins>${inSv(kind,k)}</span>`,inAv=k=>`<span class=av style="background:${PAL[INP[k][1]]};color:${PALK[INP[k][1]]}">${INP[k][0][0]}</span>`;
// Marker: id frei, k = Spieler (Farbe/Buchstabe), p = [Nord, Ost] in Metern
function inMk(id,kind,k,p,tip){if(!IN)return;const ll=inLL(p),tk=/^t-/.test(kind);let m=IN.mk[id];
  const ico=()=>L.divIcon({className:'mkw inm '+kind+(/^ghost/.test(kind)?' ghost':''),html:tk?shape0(kind):inSv(kind,k),iconSize:[36,36],iconAnchor:[18,18]});
  // Übersicht (body.inal): blasse Hider unter den Pings, sonst Pings unten
  const z=tk?-3000:document.body.classList.contains('inal')&&(kind==='hider'||kind==='imm')?-1600:kind==='me'||kind==='imm'?1000:/ping/.test(kind)?-500:0;
  if(!m){m=IN.mk[id]=L.marker(ll,{icon:ico(),interactive:false,keyboard:false,zIndexOffset:z}).addTo(IN.L);m._k=kind;m._z=z}
  else{if(m._k!==kind){m.setIcon(ico());m._k=kind}if(m._z!==z){m._z=z;m.setZIndexOffset(z)}m.setLatLng(ll)}
  if(tip!==undefined&&tip!==m._tip){m._tip=tip;m.unbindTooltip();if(tip)m.bindTooltip(tip,{permanent:true,direction:'bottom',offset:[0,14],className:'intt'})}
  return m}
const inDel=id=>{const m=IN&&IN.mk[id];if(m){IN.L.removeLayer(m);delete IN.mk[id]}};
// Zeitgeber/Animationen, die beim Schrittwechsel verfallen
function inAnim(ms,f,done){const g=IN.gen,t0=performance.now(),st=n=>{if(!IN||IN.gen!==g)return;const q=Math.min(1,(n-t0)/ms);f(q<.5?2*q*q:1-Math.pow(-2*q+2,2)/2,q);if(q<1)requestAnimationFrame(st);else if(done)done()};requestAnimationFrame(st)}
function inZone(r,nr,ms){const c=inLL([0,0]);
  if(!IN.z){IN.z=L.circle(c,{radius:r,color:KZ.c,fillColor:KZ.c,fillOpacity:KZ.f,weight:2,interactive:false}).addTo(IN.L);IN.nz=L.circle(c,{radius:nr||1,color:KZ.nz,weight:2,dashArray:'6 6',fill:false,opacity:nr?.85:0,interactive:false}).addTo(IN.L);return}
  const a=IN.z.getRadius(),b=IN.nz.getRadius();inAnim(ms||1,e=>{IN.z.setRadius(a+(r-a)*e);IN.nz.setRadius(b+((nr||b)-b)*e)});IN.nz.setStyle({opacity:nr?.85:0})}
function inTask(id,p,kind){L.circle(inLL(p),{radius:40,color:'#7c6cff',weight:2,dashArray:'5 5',fillColor:'#7c6cff',fillOpacity:.15,interactive:false}).addTo(IN.L);return inMk(id,kind,null,p)}
// HUD wie im Spiel (Restzeit, Zone, Ping); h = {r:Sek., z:Radius, zn:Sek. bis Schrumpfen, p:Sek. bis Ping, hot, x:[Zusatz]}
function inHud(h){IN.h=Object.assign(IN.h||{},h);const o=IN.h,hp=(l,v,c='',k='')=>`<span class="hp${c}" data-k="${k}"><small>${l}</small><b>${v}</b></span>`;
  // Etappe e (20.12.): dieselbe Kopfleiste wie im Spiel (#top .bar), Zellen mit data-k für das Spotlight
  const c=(l,v,k,x='')=>`<div class="c${x}" data-k="${k}"><small>${l}</small><b>${v}</b></div>`;
  const hs=o.vs!=null,z=o.z?o.z+' m'+(o.zn!=null?`<i>${fmt(o.zn*1000)}</i>`:''):'',
    cells=hs?c('Vorsprung',fmt(o.vs*1000),'vs')+c('Zone',z,'z',' cz')+c('Ping','','p',' cz')
      :(o.r!=null?c('Restzeit',fmt(o.r*1000),'r'):'')+(o.z?c('Zone',z,'z'):'')+(o.p!=null?c('Ping',fmt(o.p*1000),'p',o.hot?' hot':''):'')+(o.im?c('Immunität',fmt(o.im*1000),'im',' gold'):'');
  barPatch($('hud'),'bar g'+(hs?' hs':''),cells)}
// Countdown im HUD: Feld k von a nach b Sekunden in ms, danach done
// Während einer Szene läuft die Spielzeit im HUD mit (4-fach): Restzeit, Zone, Ping, Immunität; Felder mit eigenem Countdown (inCnt) ausgenommen
setInterval(()=>{if(!IN||!IN.run||performance.now()>IN.run||!IN.h)return;const o={};['r','zn','p','im'].forEach(k=>{if(IN.h[k]>0&&!(IN.cnt&&IN.cnt[k]))o[k]=IN.h[k]-1});if(Object.keys(o).length)inHud(o)},250);
function inToast(m,keep){const e=$('toast');while(e.children.length>=2)e.lastChild.remove();const k=tCat(m),d=document.createElement('div');d.className='t';d.style.setProperty('--c',k[0]);
  d.innerHTML=ic(k[1]);const sp=document.createElement('span');sp.textContent=m;d.appendChild(sp);e.prepend(d);if(keep){d.dataset.k=1;return}setTimeout(()=>{d.classList.add('out');setTimeout(()=>d.remove(),180)},3800)}
function inBox(h,cls=''){const e=$('inbx');if(!h){e.className='';e.innerHTML='';e.style.removeProperty('--inh');return}
  if(cls==='fa'){const c=$('intro'),f=()=>e.style.setProperty('--inh',(c?Math.max(0,innerHeight-c.getBoundingClientRect().top):0)+'px');f();   // rot bis genau an die Erklärleiste, auch wenn sie ihre Höhe ändert
    if(c&&!inBox.ro&&window.ResizeObserver){inBox.ro=new ResizeObserver(()=>{if(e.classList.contains('red'))f()});inBox.ro.observe(c)}}   /* Vollbild wie im Spiel, aber die Erklärleiste bleibt frei */
  if(e.classList.contains('on')&&e.firstChild&&e.firstChild.className===cls){e.firstChild.innerHTML=h;return}e.innerHTML=`<div class="${cls}">${h}</div>`;e.className='on'+(cls==='fa'?' red':'')}
// Fang-Fenster wie im Spiel (Panel des Hunters bzw. Alarm #fa beim Hider)
const inCatchGrid=sel=>`<div class=ihd>${ic('catch')}<b>Wen hast du gefangen?</b></div><div class=cgr>${['l','m','t'].map(k=>`<button class="cgt${k===sel?' on':''}">${inAv(k)}<b>${INP[k][0]}</b></button>`).join('')}</div><small style="text-align:center;display:block">Nur gültig bis 40 m. Der Hider muss bestätigen.</small>`;
const inAlarm=()=>`<div class=fe>FANGMELDUNG</div><div class=fr><div>30</div></div><div class=ft>Anna meldet,<br>dich gefangen zu haben</div><div class=fs>Antworte ehrlich. Gilt automatisch nach 30 s.</div><div class=row><button class=fy onclick="inYes()">Ja, erwischt</button><button class=g onclick="inToast('Im Spiel geht der Fall dann an die Gruppe.')">Nein</button></div>`;
// „Ja, erwischt“ im Introspiel: kurz bis zum Fang weiterspielen (Tom ist gefangen); Weiter läuft von dort zum nächsten Halt
function inYes(){if(!IN||IN.play)return;const s=INS[IN.i];if(s.p)return inNext();if(s.act)inAct()}
// Grundaufstellung nach dem Vorsprung (Zuschauersicht): alle sichtbar
function inAll(o={}){const P_=Object.assign({},INX,o.p||{});['a','b'].forEach(k=>inMk(k,'hunter',k,P_[k],o.tip?INP[k][0]:undefined));['l','m','t'].forEach(k=>{if(o.no&&o.no.includes(k))return;inMk(k,'hider',k,P_[k],o.tip?INP[k][0]:undefined)})}

// Introspiel (Manuel 23.11., Zweig introspiel): die Grundspiel-Schritte sind EINE durchgehende, beschleunigte Runde (Spielzeit t in s,
// −300 = Beginn Vorsprung, 3600 = Ende). Haltepunkte (INS mit g) halten die Runde an; „Weiter“ spielt bis zum nächsten (g.go = [[bis t, ms]…]).
// Alles auf der Karte, im HUD und in den Fenstern wird aus t und der Ansicht berechnet (igDraw), darum kann „Zurück“ an jeden Haltepunkt springen.
// Ansichten: all = Übersicht (alle live), h = Anna (Hunter), x = Hider (Tom bis zu seinem Fang, danach Max).
const IG={end:3600,p0:360,pi:180,sh:[150,603,963],r:[320,260,200,140],ct:640,cm:1110,im:[1010,1190],sh0:900,shIn:1000,xp:745,SH:[20,-20]},
  // Ankerpunkte [t, Nord, Ost, 'f' = gerade zum nächsten Anker]; dazwischen läuft jeder weiter (igBuild: Zwischenziele alle 45 s, Hunter ±85 m, Hider ±60 m, in der Zone)
  IGA={a:[[-300,-100,-120,'f'],[0,-100,-120],[362,-70,-60,'f'],[560,40,140,'f'],[626,-11,182,'f'],[642,-11,182,'f'],[700,10,160],[3600,30,30]],
    b:[[-300,-130,20,'f'],[0,-130,20],[1050,-70,-90,'f'],[1108,12,-28,'f'],[1125,12,-28],[3600,20,-30]],
    l:[[-300,90,-90,'f'],[0,150,-170],[3600,10,-60]],
    m:[[-300,-20,100,'f'],[0,-140,170],[860,-60,110],[905,-55,100,'f'],[1000,20,-20,'f'],[3600,20,-20,'f']],
    t:[[-300,120,60,'f'],[0,190,170],[150,200,190,'f'],[175,218,205,'f'],[215,170,150],[600,-20,190,'f'],[3600,-20,190,'f']]},
  IGW=igBuild();
// Wege bauen: zwischen zwei Ankern alle 45 s ein Zwischenziel um die gerade Linie (±45 m, fester Zufall), immer 20 m innerhalb der Zone
function igBuild(){let s=7;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647},o={};
  Object.entries(IGA).forEach(([k,A])=>{const w=[];A.forEach((a,i)=>{w.push([a[0],a[1],a[2]]);const b=A[i+1];if(!b||a[3]==='f')return;
    for(let tt=a[0]+45;tt<b[0]-25;tt+=45){const q=(tt-a[0])/(b[0]-a[0]);const amp=k==='a'||k==='b'?170:120;let n=a[1]+(b[1]-a[1])*q+(rnd()-.5)*amp,e=a[2]+(b[2]-a[2])*q+(rnd()-.5)*amp;
      const lim=igR(tt+45)-20,d=Math.hypot(n,e);if(d>lim){n*=lim/d;e*=lim/d}w.push([tt,n,e])}});o[k]=w});return o}
function igPos(k,t){const w=IGW[k];if(t<=w[0][0])return[w[0][1],w[0][2]];
  for(let i=1;i<w.length;i++)if(t<=w[i][0]){const a=w[i-1],b=w[i],q=(t-a[0])/(b[0]-a[0]);return[a[1]+(b[1]-a[1])*q,a[2]+(b[2]-a[2])*q]}
  const l=w[w.length-1];return[l[1],l[2]]}
const igD=p=>Math.hypot(p[0],p[1]);
function igR(t){let r=IG.r[0];IG.sh.forEach((s,i)=>{if(t>=s)r=IG.r[i]-(IG.r[i]-IG.r[i+1])*Math.min(1,(t-s)/15)});return r}
const igNR=t=>{const i=IG.sh.findIndex(s=>s+15>t);return i<0?null:IG.r[i+1]},igNS=t=>{const s=IG.sh.find(s=>s>t);return s==null?null:s-t},
  igLP=t=>t<IG.p0?null:IG.p0+Math.floor((t-IG.p0)/IG.pi)*IG.pi,igNP=t=>t<IG.p0?IG.p0-t:IG.pi-((t-IG.p0)%IG.pi),
  igCaught=(k,t)=>(k==='t'&&t>=IG.ct)||(k==='m'&&t>=IG.cm),igImm=(k,t)=>k==='m'&&t>=IG.im[0]&&t<IG.im[1],igOut=(k,t)=>t>=0&&igD(igPos(k,t))>igR(t)+2,
  igVis=(k,t)=>{if(igCaught(k,t))return false;for(let s=t;s>=t-120&&s>=0;s-=5)if(igOut(k,s))return true;return false},
  igHx=t=>t<IG.ct+5?'t':'m';
// Ping-Momentaufnahme: alle freien, nicht immunen Hider zum Zeitpunkt tp
const igSnap=tp=>tp==null?{}:Object.fromEntries(['l','m','t'].filter(k=>!igCaught(k,tp)&&!igImm(k,tp)).map(k=>[k,igPos(k,tp)]));
// Meldungen beim Überfahren (je Ansicht); bei hoher Abspielgeschwindigkeit ausgelassen
function igEv(t){const p=[];for(let tp=IG.p0;tp<=IG.end;tp+=IG.pi)p.push(tp);const E=[   // keine Meldung zum Ende des Vorsprungs: die Kopfleiste zeigt das (Manuel 20.12.)
  [IG.sh[0],{all:'Hider Tom ist außerhalb der Zone',h:'Hider Tom ist außerhalb der Zone',x:'Du bist außerhalb der Zone – die Hunter sehen dich live'}],
  [IG.ct,{all:'Anna hat Tom gefangen',h:'Tom gefangen',x:'Du bist gefangen und schaust ab jetzt zu'}],
  [IG.ct+22,{h:'Bonus Extra-Ping: einsetzbar nach 1:30',all:'Anna wählt den Extra-Ping'}],[IG.xp,{all:'Anna setzt den Extra-Ping ein',h:'Extra-Ping: alle Hider geortet',x:'Extra-Ping! Die Hunter sehen, wo du gerade bist'}],
  [IG.cm,{all:'Ben hat Max gefangen',h:'Max gefangen'}],[IG.sh0,{x:'Neue Aufgabe: Safehouse',all:'Neue Aufgabe für die Hider: Safehouse'}],[IG.shIn,{x:'Safehouse: Platz 1, Immunität 3:00',all:'Max checkt im Safehouse ein'}],[IG.im[0],{x:'Immunität eingesetzt',all:'Max setzt seine Immunität ein'}],[IG.im[1],{x:'Immunität vorbei'}]];
  p.filter(tp=>tp<IG.xp-60||tp>IG.xp).forEach(tp=>E.push([tp,{all:'Ping!',h:'Ping! Du siehst jetzt die Hider',x:igImm(igHx(tp),tp)?'Ping: Du bist immun, die Hunter sehen dich nicht':'Ping! Die Hunter sehen, wo du gerade bist'}]));
  return E}
const IGE=igEv();
// Zustand zum Zeitpunkt t in Ansicht v zeichnen
function igDraw(t,v,tips){if(!IN)return;IN.t=t;const want={},put=(id,kind,k,p,tip)=>{if(IN.hd&&k&&IN.hd.includes(k))return;want[id]=1;inMk(id,kind,k,p,tip||'')};
  if(!IN.z)inZone(igR(t),igNR(t));else{IN.z.setRadius(igR(t));IN.nz.setRadius(igNR(t)||1)}IN.nz.setStyle({opacity:igNR(t)?.85:0});
  const H=['a','b'],X=['l','m','t'],ct=igPos('t',IG.ct),outTip=k=>{if(k!=='t'||t<IG.sh[0])return'';return igOut(k,t)?'Tom · live sichtbar':'Tom · noch 2 Min sichtbar'};
  document.body.classList.toggle('inal',v==='all');
  if(v==='all'){const lp=igLP(t),sn=igSnap(lp),xs=t>=IG.xp&&(lp==null||lp<IG.xp)?igSnap(IG.xp):null;X.forEach(k=>{if(igCaught(k,t))return;if(xs&&xs[k])put('x'+k,'xping',k,xs[k]);else if(sn[k])put('s'+k,'ping',k,sn[k])});H.forEach(k=>put(k,'hunter',k,igPos(k,t),tips?INP[k][0]:''));
    X.forEach(k=>{if(igCaught(k,t)){if(k==='t')put('ct','catch',null,ct,t<IG.ct+8?'Tom gefangen':'');else put('cm','catch',null,igPos('m',IG.cm),'');return}put(k,igImm(k,t)?'imm':igVis(k,t)?'out':'hider',k,igPos(k,t),tips?INP[k][0]:igVis(k,t)?outTip(k):'')})}
  if(v==='h'){put('a','me','a',igPos('a',t));put('b','mate','b',igPos('b',t));const lp=igLP(t),sn=igSnap(lp),xs=t>=IG.xp&&(lp==null||lp<IG.xp)?igSnap(IG.xp):null;
    X.forEach(k=>{if(igCaught(k,t))return;if(xs&&xs[k])put('x'+k,'xping',k,xs[k]);else if(sn[k])put('p'+k,'ping',k,sn[k]);if(igVis(k,t))put(k,'out',k,igPos(k,t),outTip(k))});
    if(t>=IG.ct)put('ct','catch',null,ct,'Tom gefangen')}
  if(v==='x'){const me=igHx(t),sn=igSnap(igLP(t));
    if(igCaught(me,t))put('ct','catch',null,ct,'gefangen');else put(me,igImm(me,t)?'imm':'me',me,igPos(me,t));
    X.forEach(k=>{if(sn[k]&&!igCaught(k,t))put('p'+k,k===me?'pingme':'ping',k,sn[k])});
    }
  if((v==='all'||(v==='x'&&igHx(t)==='m'))&&t>=IG.sh0&&t<IG.shIn){if(!IN.shc){IN.shc=L.circle(inLL(IG.SH),{radius:40,color:'#7c6cff',weight:2,dashArray:'5 5',fillColor:'#7c6cff',fillOpacity:.15,interactive:false}).addTo(IN.L)}put('sh','t-sh',null,IG.SH)}
  if(IN.shc&&!want.sh){IN.L.removeLayer(IN.shc);IN.shc=null}
  Object.keys(IN.mk).forEach(id=>{if(!want[id])inDel(id)});
  // HUD wie im Spiel
  const me=v==='x'?igHx(t):null,o={};if(t<0)o.vs=Math.ceil(-t);else{o.r=Math.max(0,IG.end-t);o.z=Math.round(igR(t));o.zn=igNS(t);o.p=t<IG.end?igNP(t):null;o.hot=v==='x'&&o.p<=45;o.im=(me&&igImm(me,t))||(v==='all'&&igImm('m',t)&&!igCaught('m',t))?IG.im[1]-t:0}
  IN.h={};inHud(o);igBox(t,v)}
// Demo-Fenster aus t: Fang (Hunter: Raster, Hider: Alarm), Bonuswahl, Ergebnis
function igBox(t,v){let h='',c='',key='';const ct=IG.ct;
  if(t>=IG.end){key='res';c='res';const rw=(k,s,cl)=>`<div class=rp>${inAv(k)}<b>${INP[k][0]}</b><small class=${cl}>${s}</small></div>`;
    const sb=(k,hu,st,cl,x)=>`<div class="${x?'x':''}">${SHPL(hu,PAL[INP[k][1]],PALK[INP[k][1]],INP[k][0][0])}<b>${INP[k][0]}</b><small class="${cl}">${st}</small></div>`;
      h=`<h2>Hider gewinnen</h2><div class=sb>${sb('l',0,'frei','ok')}${sb('m',0,'gefangen<br>'+fmt(IG.cm*1000),'bad',1)}${sb('t',0,'gefangen<br>'+fmt(ct*1000),'bad',1)}</div><div class=ihu>gejagt von ${['a','b'].map(k=>SHPL(1,PAL[INP[k][1]],PALK[INP[k][1]],INP[k][0][0])).join('')}</div>`
        +`<div class=rkz><div><small>Hider frei</small><b>1 / 3</b></div><div><small>Fänge</small><b>2</b></div><div><small>Dauer</small><b>60 Min</b></div></div>`}
  else if(v!=='x'&&t>=ct-12&&t<ct){if(t<ct-4){key='cg'+(t>=ct-8);h=inCatchGrid(t>=ct-8?'t':'')}else{key='cw';h=`<div class=ihd>${ic('catch')}<b>Fang gemeldet</b></div><div class=wt><i></i>Warte auf Tom …</div>`}}
  else if(v==='x'&&igHx(t)==='t'&&t>=ct-10&&t<ct){key='fa';c='fa';h=inAlarm()}
  else if(v!=='x'&&t>=ct+10&&t<ct+22){const s=t>=ct+16;key='bw'+s;const o=(on,i,n,d)=>`<div class="gopt${on?' on':''}"><span class="gci tri">${GTRI}${ic(i)}</span><span><b>${n}</b><small>${d}</small></span></div>`;
      h=`<div class=ihd><span class="gci tri">${GTRI}${ic('gift')}</span><b>Neuer Bonus</b></div><small class=isub>Fang: Tom · Wähle einen Bonus.</small><div class="bw bl">${o(!s,'live','Live-Standort','Du wählst einen Hider und siehst ihn 70 s live. Er bekommt eine Meldung.')}${o(s,'extra','Extra-Ping','Sofort einmal alle Hider orten. Die Hider erfahren davon.')}</div>`}
  if(key===IN.bk)return;IN.bk=key;inBox(h,c);if(key==='fa'){const r=$('inbx').querySelector('.fr');if(r){const s=Math.round(30-(t-(ct-10))*3);r.style.setProperty('--p',(s/30*100)+'%');r.firstChild.textContent=s}}}
// Abspielen bis zum nächsten Haltepunkt: segs = [[bis t, ms]…], Meldungen beim Überfahren
function igPlay(segs,done){const g=IN.gen,v=()=>inV();let i=0,t0=IN.t,s0=performance.now();IN.play=1;
  const st=n=>{if(!IN||IN.gen!==g)return;const sg=segs[i],q=Math.min(1,(n-s0)/sg[1]),t=t0+(sg[0]-t0)*q,sp=(sg[0]-t0)/Math.max(1,sg[1])*1000;
    if(sp<120)IGE.forEach(([te,m])=>{const x=m[v()];if(x&&te>IN.t&&te<=t)inToast(x)});
    igDraw(t,v());igFocus(t,v());if(q<1)return requestAnimationFrame(st);i++;if(i<segs.length){t0=sg[0];s0=n;return requestAnimationFrame(st)}IN.play=0;if(done)done()};
  requestAnimationFrame(st)}
const INS=[
 {k:'Grundspiel',t:'Zwei Seiten',tips:1,p:[
  {hide:['a','b'],pulse:'hid',x:()=>`Die <b>Hider</b> (Kreise ${inSym('hider','l')}) verstecken sich und müssen bis zum Ablauf der Zeit frei bleiben.`,c:'Hier verstecken sich Lena, Max und Tom.'},
  {pulse:'hunt',x:()=>`Die <b>Hunter</b> (Dreiecke ${inSym('hunter','a')}) jagen sie und müssen alle fangen, bevor die Zeit abläuft.`,c:'Hier jagen Anna und Ben.'},
  {spot:'hud:vs',x:()=>`Zu Beginn haben die Hider ein paar Minuten <b>Vorsprung</b>.`}]},
 {k:'Grundspiel',t:'Die Zone',p:[
  {go:[[5,3500]],spot:'hud:r',x:()=>`Der Vorsprung ist vorbei, die Jagd beginnt. Links oben siehst du die <b>verbleibende Spielzeit</b>.`},
  {go:[[100,1500]],pulse:'zone',x:()=>`Der <b>rote Kreis</b> ist die Zone.`},
  {spot:'hud:z',x:()=>`Sie wird in regelmäßigen Abständen kleiner.`},
  {pulse:'nz',x:()=>`Der <b>gestrichelte Kreis</b> zeigt immer die nächste Größe an.`}]},
 {k:'Grundspiel',t:'Außerhalb der Zone',p:[
  {go:[[167,2500]],x:()=>``},
  {go:[[175,1000]],x:()=>`Ein Hider, der sich außerhalb der Zone befindet, ist für die Hunter <b>live sichtbar</b> – auch noch 2 Minuten nach der Rückkehr.`},
  {x:()=>`Wer zu lange außerhalb bleibt, scheidet ganz aus.`}]},
 {k:'Grundspiel',t:'Der Ping',p:[
  {go:[[345,3500]],spot:'hud:p',x:()=>`In regelmäßigen Abständen erfolgt der <b>Ping</b>.`},
  {go:[[362,1500]],pulse:'pings',x:()=>`Er verrät den Huntern den <b>punktuellen</b> Standort der Hider.`,c:'Kräftig: der Ping-Punkt. Blass: wo die Hider wirklich sind.'},
  {go:[[400,2500]],pulse:'max',x:()=>`Der Punkt bleibt <b>bis zum nächsten Ping</b> auf der Karte und dient als Orientierung – die Hider bewegen sich natürlich weiter.`}]},
 {k:'Grundspiel',t:'Fangen',p:[
  {go:[[540,3000],[630,3500]],x:()=>`Zum Fangen <b>berührt</b> der Hunter den Hider in echt …`},
  {go:[[633,900]],spot:'box',x:()=>`… und drückt <b>Fang melden</b> in der App.`},
  {v:'x',spot:'box',x:()=>`Tom bekommt einen Alarm aufs Handy. Er bestätigt oder lehnt ab – sonst gilt der Fang nach 30 Sekunden automatisch.`},
  {go:[[643,1500]],x:()=>`Wer gefangen ist, hat ab dann Einsicht in die Positionen aller anderen und schaut zu.`}]},
 {k:'Grundspiel',t:'Boni',p:[
  {go:[[652,1500]],spot:'box1',x:()=>`Nach jedem Fang <b>wählt</b> der Hunter als Belohnung einen von zwei <b>Boni</b>.`},
  {go:[[657,700]],spot:'box2',x:()=>`Anna wählt den <b>Extra-Ping</b>.`},
  {go:[[740,2500],[747,1500]],pulse:'pings',x:()=>`Diese Boni können zu einem beliebigen späteren Zeitpunkt eingesetzt werden.`}]},
 {k:'Grundspiel',t:'Aufgaben',p:[
  {go:[[760,2000],[905,3000]],pulse:'sh',x:()=>`Im Lauf der Runde erscheinen <b>Aufgaben</b> für Hider als lila Quadrate auf der Karte.`},
  {x:()=>`Sie sind freiwillig, bringen aber Vorteile.`}]},
 {k:'Grundspiel',t:'Safehouse',p:[
  {go:[[1000,3000],[1003,600]],x:()=>`Im <b>Safehouse</b> erhält die erste Person drei Minuten Immunität.`,c:'Die anderen Aufgaben erklärt die App, sobald sie kommen.'},
  {go:[[1012,1200]],pulse:'max',spot:'hud:im',x:()=>`Eingesetzt taucht man für eine gewisse Zeit bei keinem Ping auf.`},
  {go:[[1083,2500]],pulse:'lena',x:()=>`Beim Ping eben blieb Max unsichtbar, Lenas Punkt kam dagegen durch.`},
  {go:[[1112,2500]],x:()=>`Vor einem Fang schützt das natürlich trotzdem nicht.`}]},
 {k:'Grundspiel',t:'Wer gewinnt?',p:[
  {go:[[3590,9000],[3600,800]],spot:'hud:r',x:()=>`Läuft die Zeit ab und ist noch ein Hider frei, gewinnen die <b>Hider</b>. Werden alle geschnappt, gewinnen die <b>Hunter</b>.`},
  {spot:'box',x:()=>`Danach zeigt die App das Ergebnis, auf Wunsch mit dem Replay der ganzen Runde.`}]},
 {k:'Für später',t:'Spielmodi',tabs:[['u','Untertauchen'],['mi','Mission'],['z','Zombie'],['k','Kopfgeld']],
  x:v=>({u:`Bisher war das der Modus <b>Untertauchen</b>, das Grundspiel: Aufgaben und Boni sind freiwillig, es reicht, bis zum Ende frei zu bleiben. Den Modus wählt der Host in der Lobby.`,
   mi:`Aufgaben sind <b>Pflicht</b>, die Hider gewinnen nur, wenn alle erledigt sind. In den letzten Minuten erscheint die <b>Evakuierung</b>: Wer den Abholpunkt erreicht, ist in Sicherheit.`,
   z:`Wer gefangen wird, scheidet nicht aus, sondern wird zum <b>Zombie</b> und jagt mit.`,
   k:`Für große Gruppen: Zwei bis vier <b>Hunter-Teams</b> jagen dieselben Hider, jedes für sich. Es gewinnt das Team mit den meisten Fängen. Unterwegs tauchen <b>Informanten</b> auf, die den Teams gegeneinander Vorteile bringen.`})[v],
  set(v){IN.h={};$('hud').innerHTML='';
   if(v==='u'){inZone(260,200);inAll()}
   if(v==='mi'){inZone(260,200);inAll();inTask('dd',[150,60],'t-dd');inTask('ev',[-150,-60],'t-ev');inMk('dd','t-dd',null,[150,60],'Dead Drop');inMk('ev','t-ev',null,[-150,-60],'Evakuierung')}
   if(v==='z'){inZone(260,200);inAll({no:['t']});L.circle(inLL([-20,190]),{radius:30,color:'#58c322',weight:2,dashArray:'6 5',fillColor:'#58c322',fillOpacity:.12,interactive:false}).addTo(IN.L);inMk('t','zomb','t',[-20,190],'Tom · Zombie')}
   if(v==='k'){inZone(260,200);INP.a[1]=INP.b[1]=0;inAll();inMk('a','hunter','a',INX.a,'Team 1');inMk('b','hunter','b',INX.b);inMk('c','hunter','c',[170,40],'Team 2');inMk('d','hunter','d',[80,160])}}},
 {k:'Vor der ersten Runde',t:'Los geht\'s',
  x:()=>LINKC?`Du bist schon eingeladen: Gib deinen Namen ein und tritt der Lobby bei. Dort wählst du deine Seite.`:`Der Host erstellt das Spiel, legt die Zone fest und teilt den Link. Alle anderen öffnen den Link und wählen ihr Team.`,
  l:()=>[['phone','<b>App (nur Android):</b> Der Bildschirm darf aus sein.<br><b>Browser (iPhone):</b> Seite offen und Bildschirm an lassen, <b>sonst fehlt das GPS</b>.'],['gps','Standort auf „genau“, WLAN und Energiesparmodus aus, mobile Daten an.'],['batt','Akku voll laden, eine Powerbank schadet nicht.'],['shield','Auf den Verkehr achten, keine Privatgrundstücke betreten.']],
  set(){inZone(320);inAll();IN.h={};$('hud').innerHTML=''}}];
// Teile (Manuel 25.11., KONZEPT_Intro_Schritte.md): Kapitel mit p = Teile; t = Spielzeit des Teils (Ende von go bzw. wie der vorige Teil)
{let T=-300;INS.forEach(s=>{if(s.p)s.p.forEach(p=>{if(p.go)T=p.go[p.go.length-1][0];p.t=T})})}
const inV=()=>{const s=INS[IN.i];return s.p?(IN.gv||'all'):IN.v[IN.i]||(s.vw||s.tabs||[[null]])[0][0]};
const inPt=()=>{const s=IN&&INS[IN.i];return s&&s.p?s.p[IN.j||0]:null},inOk=()=>{const p=inPt();return!p||!p.need||p.need.includes(inV())};
// Teil braucht eine andere Sicht: Hinweis zum Antippen des Reiters (Weiter gesperrt, bis die Sicht stimmt)
const inAsk=p=>{const l=(igVw().find(x=>x[0]===p.need[0])||[0,''])[1];return`${p.ask?p.ask+' ':''}Tippe oben auf „<b>${l}</b>“, um das zu sehen.`};
// Spotlight: Rest abdunkeln (#insp unter der Erklärkarte, über HUD/Karte; blockt Antippen), Loch um HUD-Kacheln; Elemente über der Abdunklung
// (Erklärkarte, Demo-Fenster, Meldung) bekommen stattdessen einen Ring (.inspt)
function inSpot(sel){inSpot.p=sel;const hb=$('hud')&&$('hud').querySelector('.bar'),wt=hb&&hb._tEnd?hb._tEnd-performance.now():0;
  if(sel&&/^hud:/.test(sel)&&wt>0){const o_=$('insp');if(o_)o_.classList.remove('on');setTimeout(()=>{if(inSpot.p===sel&&IN)inSpot(sel)},wt+30);return}   // Maske erst, wenn die Kopfleiste ganz ausgefahren ist
  let o=$('insp');document.querySelectorAll('.inspt').forEach(e=>e.classList.remove('inspt'));
  if(!sel){if(o){o.classList.remove('on');setTimeout(()=>{if(o.parentNode&&!o.classList.contains('on'))o.remove()},320)}return}
  const S={'hud:vs':'#hud [data-k=vs]','hud:r':'#hud [data-k=r]','hud:z':'#hud [data-k=z]','hud:p':'#hud [data-k=p]','hud:im':'#hud [data-k=im]',toast:'#toast>div',box:'#inbx>div',box1:'#inbx .bw>.gopt:nth-child(1)',box2:'#inbx .bw>.gopt:nth-child(2)'};
  let el,hole=1;if(/^tab:/.test(sel)){el=$('intro').querySelector(`.seg button[data-v="${sel.slice(4)}"]`);hole=0}else if(sel==='seg'){el=$('intro').querySelector('.seg');hole=0}else el=document.querySelector(S[sel]);
  if(!el)return;if(el.closest('#inbx,#toast'))hole=0;if(!o){o=document.createElement('div');o.id='insp';o.innerHTML='<i></i>';document.body.appendChild(o);o.offsetWidth}
  const i=o.firstChild;if(hole){const r=el.getBoundingClientRect(),m=6;i.className='';Object.assign(i.style,{left:r.left-m+'px',top:r.top-m+'px',width:r.width+2*m+'px',height:r.height+2*m+'px'})}else{i.className='full';el.classList.add('inspt')}
  requestAnimationFrame(()=>o.classList.add('on'))}
// Hervorhebung auf der Karte: Objekt pulsiert dreimal
function inPulse(k){document.querySelectorAll('.inpl').forEach(e=>e.classList.remove('inpl'));if(!k||!IN)return;const mk=id=>IN.mk[id]&&IN.mk[id]._icon,E=[];
  if(k==='zone')E.push(IN.z&&IN.z._path);if(k==='nz')E.push(IN.nz&&IN.nz._path);if(k==='hunt')E.push(mk('a'),mk('b'));if(k==='hid')E.push(mk('l'),mk('m'),mk('t'));if(k==='tom')E.push(mk('t'));if(k==='max')E.push(mk('m'));if(k==='lena')E.push(mk('sl'),mk('pl'));if(k==='sh')E.push(mk('sh'),IN.shc&&IN.shc._path);
  if(k==='pings')Object.values(IN.mk).forEach(m=>{if(/ping/.test(m._k))E.push(m._icon)});E.filter(Boolean).forEach(e=>e.classList.add('inpl'))}
// Wirkung des aktuellen Teils: gehaltene Meldung, Pulsieren, Spotlight (nach der Kamerafahrt)
function inFx(){inSpot();inPulse();const p=inPt();if(!p)return;const v=inV(),ok=inOk(),g=IN.gen;
  if(p.toast&&ok&&!$('toast').querySelector('[data-k]')){$('toast').innerHTML='';inToast(p.toast,1)}
  setTimeout(()=>{if(!IN||IN.gen!==g||inPt()!==p||IN.play)return;if(!inOk())return inSpot('tab:'+p.need[0]);if(p.pulse)inPulse(p.pulse);if(p.spot&&p.spot!=='toast')$('toast').querySelectorAll('div:not([data-k])').forEach(e=>e.remove());if(p.spot)inSpot(p.spot)},Math.max(0,(IN.fe||0)-performance.now())+120)}
const igVw=()=>[['all','Übersicht'],['h','Anna · Hunter'],['x',INP[igHx(IN.t==null?0:IN.t)][0]+' · Hider']];
// Begrüßung (Manuel 24.11.): nur ganz Neue (kein Intro gesehen, nie einen Namen eingegeben, nicht übersprungen), nie bei
// Einladungslink (dort Hinweiszeile), Wiedereinstieg oder Testumgebung (__T, außer __WEL gesetzt). „So geht's“ blendet über ins Intro.
function welChk(){if(LS.inS||LS.n||LS.c||LS.welS||LINKC||G||RV||IN||$('wel')||(window.__T&&!window.__WEL))return;
  const w=document.createElement('div');w.id='wel';w.setAttribute('role','dialog');w.setAttribute('aria-label','Willkommen');
  w.innerHTML=`<div class=wlg><img class=lgs src="logo/gestapelt-dunkel.svg" alt="Blown Cover"></div><p>Willkommen bei Blown Cover – Fangen in echt.</p>
  <div class=wbt><button onclick="welGo(1)">So geht's (3 Min)</button><button class=slink onclick="welGo(0)">Überspringen</button></div>`;
  document.body.appendChild(w)}
function welGo(go){const w=$('wel');if(!w)return;if(!go)LS.welS='1';w.classList.add('out');setTimeout(()=>w.remove(),420);if(go)inOpen();else setTimeout(apChk,450)}
// App-Hinweis (Manuel 27.11.): nur Android-Browser, einmal (LS.apS), erst nach weggedrückter Begrüßung oder fertigem Intro; danach auch beim Laden, falls verpasst
const apAnd=()=>!NB&&/Android/i.test(navigator.userAgent);
function apChk(){if(LS.apS||!apAnd()||!(LS.welS||LS.inS)||LINKC||G||RV||IN||$('wel')||$('apo')||(window.__T&&!window.__APO))return;LS.apS='1';
  const w=document.createElement('div');w.id='apo';w.className='wel2';w.setAttribute('role','dialog');w.setAttribute('aria-label','App herunterladen');
  w.innerHTML=`<div class=wlg><svg class=ic viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/></svg><h2>Hol dir die App</h2></div><p>Mit der Android-App läuft das GPS auch bei ausgeschaltetem Bildschirm – und Updates kommen direkt in der App.</p>
  <div class=wbt><button onclick="apGo(1)">App herunterladen</button><button class=slink onclick="apGo(0)">Später</button></div>`;
  document.body.appendChild(w)}
function apGo(go){const w=$('apo');if(!w)return;w.classList.add('out');setTimeout(()=>w.remove(),420);if(go)updGo()}
function inBtn(){const b=$('inb');if(!b)return;b.style.display=!G&&!RV&&!IN&&!RL.on?'inline-flex':'none';b.classList.toggle('new',!LS.inS)}
function inOpen(){if(G||RV||IN)return;IN={i:0,v:{},gen:0,mk:{},L:L.layerGroup().addTo(map),c:map.getCenter(),zm:map.getZoom(),f:0,zs:map.options.zoomSnap};map.options.zoomSnap=.1;map.on('zoom',inRz);LS.inS='1';
  document.body.classList.add('inx');inBtn();updSync();topSync();dockSync();if($('rl')){$('rl')._q=1;shClose('rl')}
  const el=$('intro');let x0=null,y0=0;el.ontouchstart=e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY};
  el.ontouchend=e=>{if(x0==null||!IN)return;const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=null;if(Math.abs(dx)>60&&Math.abs(dy)<45){if(dx<0&&IN.i<INS.length-1)inNext();else if(dx>0)inBack()}};
  inStep(0)}
// Kamerafahrt (flyTo): Leaflet skaliert Kreise währenddessen nur per CSS und schneidet am alten Ausschnitt ab, setRadius rechnet
// zusätzlich neu → Zone/Safehouse verrutschen. Darum je Bild die Zeichenfläche neu aufsetzen (wenige Ebenen, billig).
function inRz(){if(!IN)return;const s=new Set();IN.L.eachLayer(l=>{if(l._renderer)s.add(l._renderer)});s.forEach(r=>r._reset())}
function inClose(go){if(!IN)return;inSpot();const o=$('insp');if(o)o.remove();map.off('zoom',inRz);document.body.classList.remove('inal');IN.gen++;map.removeLayer(IN.L);$('hud').innerHTML='';inBox();$('toast').innerHTML='';INP.a[1]=0;INP.b[1]=8;
  document.body.classList.remove('inx');map.options.zoomSnap=IN.zs;map.setView(IN.c,IN.zm,{animate:false});IN=null;inBtn();updSync();panel(1);
  if(go){const n=$('nm');if(n&&!n.value.trim()){n.focus();msg('info','Gib zuerst deinen Namen ein.','f')}else if(LINKC)jn();else mk()}}
// d: Richtung fürs Einblenden (1 vor, -1 zurück)
function inStep(i,d,j){document.body.classList.remove('inal');inSpot();inPulse();IN.i=i;IN.a=0;IN.gen++;IN.run=0;IN.cnt={};IN.fl={};IN.play=0;IN.bk=null;IN.shc=null;IN.L.clearLayers();IN.mk={};IN.z=IN.nz=null;IN.h={};inBox();$('toast').innerHTML='';INP.a[1]=0;INP.b[1]=8;
  const s=INS[i];IN.j=s.p?(j<0?s.p.length-1:(j||0)):0;const p=inPt();IN.hd=p&&p.hide||null;if(p)IN.gv=p.v||'all';
  const fz=p?igFz(p.t,inV()):null,ch=fz!==IN.fz;IN.fz=fz;if(p){IN.t=p.t;igDraw(p.t,inV(),s.tips)}else{IN.t=null;s.set(inV())}inCard(d);inFit(ch&&IN.f);inFx()}
// Zurück: einen Teil zurück, im ersten Teil zum letzten Teil des vorigen Kapitels
function inBack(){if(!IN)return;if(INS[IN.i].p&&IN.j>0)return inStep(IN.i,-1,IN.j-1);if(IN.i)inStep(IN.i-1,-1,-1)}
// Weiter: nächster Teil bzw. nächstes Kapitel; im Introspiel erst bis dorthin abspielen (Karte bleibt stehen), Text wechselt am Ziel
function inNext(){if(!IN||IN.play)return;const s=INS[IN.i];if(s.p&&!inOk())return;let i=IN.i,j=(IN.j||0)+1;if(!s.p||j>=s.p.length){i++;j=0}
  const n=INS[i];if(!n)return;const p=n.p&&n.p[j];if(!p||!s.p)return inStep(i,1);
  inSpot();inPulse();IN.gen++;$('toast').innerHTML='';const v0=IN.gv;IN.gv=p.v||'all';const fin=()=>{IN.play=0;IN.i=i;IN.j=j;IN.hd=p.hide||null;igDraw(p.t,inV(),n.tips);inCard(1);inFx()};
  if(!p.go){if(IN.gv!==v0){const fz=igFz(p.t,IN.gv),ch=fz!==IN.fz;IN.fz=fz;if(ch)inFit(1)}return fin()}
  IN.play=1;IN.hd=null;const b=$('intro').querySelector('.innx');if(b){b.disabled=true;b.innerHTML='<span class=insp></span>'}const bk=$('intro').querySelector('.inbk');if(bk){const i0=IN.i,j0=IN.j;bk.onclick=()=>inStep(i0,0,j0)}
  igPlay(p.go,()=>{const g=IN.gen,w=(IN.fe||0)-performance.now();IN.play=1;const f=()=>{if(IN&&IN.gen===g)fin()};if(w>0)setTimeout(f,w);else f()})}
// Text der Karte neu (wenn er vom Fortschritt der Szene abhängt, IN.fl)
function inTxt(){const s=INS[IN.i],e=$('intro').querySelector('.inp');if(e)e.innerHTML=s.x(inV())}
function inView(v){const s=INS[IN.i];if(s.p)IN.gv=v;else IN.v[IN.i]=v;if(!s.p)return inStep(IN.i);IN.bk=null;$('toast').querySelectorAll('div:not([data-k])').forEach(e=>e.remove());if(!IN.play){igDraw(IN.t,v,s.tips);igFocus(IN.t,v);inCard(0);return inFx()}
  $('intro').querySelectorAll('.seg button').forEach(b=>{const on=b.dataset.v===v;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});
  const ce=$('intro').querySelector('.inc');if(ce&&typeof s.c==='function')ce.textContent=s.c(v)}
function inCard(d){const s=INS[IN.i],v=inV(),n=INS.length,a=s.act?s.act(v):[],pt=inPt(),ok=inOk(),cc=pt?pt.c:s.c,c=typeof cc==='function'?cc(v):cc,last=IN.i===n-1,q=pt?Math.round((IN.j+1)/s.p.length*100):100;
  const ab=IN.a<a.length?ic('play')+esc(a[IN.a][0]):ic('redo')+'Noch einmal';
  $('intro').innerHTML=`<div class=inpr><div class=inbar>${INS.map((_,j)=>`<i class="${j<IN.i?'on':''}"${j===IN.i?` style="background:linear-gradient(90deg,var(--fg) ${q}%,var(--line) ${q}%)"`:''}></i>`).join('')}</div><small>${IN.i+1}/${n}</small><button class=inq onclick="inClose()" aria-label="Erklärung schließen"><svg class=ic viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
  <div class=insc><div class=inbody style="--dx:${(d||0)*16}px"><div class=ink>${s.k}</div><h2>${s.t}</h2>
  ${!s.p&&s.vw&&s.vw.length>1?`<div class=seg role=tablist>${s.vw.map(([k,l])=>`<button data-v="${k}" class="${k===v?'on':''}" onclick="inView('${k}')" role=tab aria-selected="${k===v}">${l}</button>`).join('')}</div>`:''}
  ${s.tabs?`<div class=tabs2 role=tablist>${s.tabs.map(([k,l])=>`<button class="${k===v?'on':''}" onclick="inView('${k}')" role=tab aria-selected="${k===v}">${l}</button>`).join('')}</div>`:''}
  <p class=inp>${pt?(ok?pt.x(v):inAsk(pt)):s.x(v)}</p>${c?`<p class=inc>${c}</p>`:''}
  ${s.l?`<div class=inl>${s.l().map(([i,t])=>`<div>${ic(i)}<span>${t}</span></div>`).join('')}</div>`:''}
  ${last?`<a class=slink href="${NB?'https://github.com/nelodersack/blown-cover/blob/main/spielregeln.pdf':'spielregeln.pdf'}" target=_blank rel=noopener onclick="return inPdf()" style="text-align:center;display:block">${ic('book')} Volle Spielanleitung (PDF)</a>`:''}</div></div>
  <div class="infoot${IN.i||IN.j?'':' nob'}${a.length?'':' noa'}">${a.length?`<button class=inact id=inact onclick="inAct()">${ab}</button>`:''}${IN.i||IN.j?`<button class="g inbk" onclick="inBack()" aria-label="Zurück"><svg class=ic viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg><span>Zurück</span></button>`:''}${last?`<button class=innx onclick="inClose();setTimeout(apChk,300)">Zurück zum Menü</button>`:`<button class=innx onclick="inNext()"${IN.play||!ok?' disabled':''}>${IN.play?'<span class=insp></span>':'Weiter'}</button>`}</div>`}
// Nächsten Teil der Szene abspielen; am Ende „Noch einmal“ (Szene neu aufbauen)
function inAct(){if(!IN)return;const s=INS[IN.i],v=inV(),a=s.act?s.act(v):[];if(IN.busy&&Date.now()<IN.busy)return;
  if(IN.a>=a.length){IN.gen++;IN.run=0;IN.cnt={};IN.fl={};inTxt();IN.L.clearLayers();IN.mk={};IN.z=IN.nz=null;IN.h={};inBox();$('toast').innerHTML='';s.set(v);IN.a=0}
  else{const x=a[IN.a];if(x[1]()!==false){IN.a++;if(x[2])IN.run=performance.now()+x[2]}IN.busy=Date.now()+600}
  const b=$('inact');if(b)b.innerHTML=IN.a<a.length?ic('play')+esc(a[IN.a][0]):ic('redo')+'Noch einmal'}
// Karte auf die Szene: Zone über der Erklärkarte, unter dem HUD
// Fokus (Manuel 23.11.): bei Momenten an einem bestimmten Ort gleitet die Karte langsam dorthin und danach zurück auf die ganze Zone.
// IGZ = [von t, bis t, Mitte [Nord, Ost], halbe Breite m, Ansichten, Abstand oben px (Platz fürs Demo-Fenster)]; die Fahrt dauert 1,6 s, „Weiter“ hält erst, wenn sie fertig ist.
// Immunitäts-Ping: Ausschnitt um Max (Safehouse) und Lenas Ping-Punkt; Halbbreite 0 = aus den Punkten
const IGLZ=()=>{const a=igPos('l',1080),b=IG.SH;return[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.max(90,Math.hypot(a[0]-b[0],a[1]-b[1])/2+45)]};
// Ping-Detail: Max (Manuel 25.11.), Ausschnitt um seinen Ping-Punkt (360) und ihn selbst bei 400
const IGPZ=()=>{let b=null;['m'].forEach(k=>{const a=igPos(k,360),c=igPos(k,400),d=Math.hypot(a[0]-c[0],a[1]-c[1]);if(!b||d>b.d)b={d,k,m:[(a[0]+c[0])/2,(a[1]+c[1])/2]}});return b.m};
const IGZ=[[170,225,[190,180],120,'all h x'],[380,420,IGPZ(),80,'all h x'],[545,690,[-5,175],100,'all h x',250],[855,1075,[-15,40],120,'all x'],[1075,1095,IGLZ(),0,'all x'],[1095,1135,[14,-25],70,'all x']],
  igFz=(t,v)=>{const z=IGZ.findIndex(z=>t>=z[0]&&t<z[1]&&z[4].split(' ').includes(v));return z<0?null:z};
function inFit(fly){const z=IN.fz!=null?IGZ[IN.fz]:null,c=z?inLL(z[2]):INC,R=z?(z[3]||z[2][2]):340,dl=R/111320,dn=R/(111320*Math.cos(c[0]*Math.PI/180)),b=L.latLngBounds([c[0]-dl,c[1]-dn],[c[0]+dl,c[1]+dn]),h=$('intro').offsetHeight;
  const o={paddingTopLeft:[12,z&&z[5]||62],paddingBottomRight:[12,h+12]};if(!IN.f||fly){const d=IN.f?1.6:1.1;IN.f=1;IN.fe=performance.now()+d*1000+80;map.flyToBounds(b,Object.assign({duration:d,easeLinearity:.2},o))}else map.fitBounds(b,Object.assign({animate:true,duration:.35},o))}
// Fokus zum Zeitpunkt t prüfen; bei Wechsel sanft hinfahren
function igFocus(t,v){if(!IN)return;const z=igFz(t,v);if(z===IN.fz)return;IN.fz=z;inFit(1)}
// ===== js/23-update.js =====
// §UPDATE App-Version prüfen (GitHub Releases): in der App bei älterer Version Dialog beim Öffnen + Kartenknopf `#upb` mit orangem Punkt,
// nur auf dem Startbildschirm (nie in Lobby/Spiel); Android-Browser: derselbe Knopf ohne Punkt. Neueste Version höchstens alle 3 h abfragen.
const APK='https://github.com/nelodersack/blown-cover/releases/latest/download/BlownCover.apk',REL='https://api.github.com/repos/nelodersack/blown-cover/releases/latest';
const appVer=()=>{try{return NB&&NB.info?String(JSON.parse(NB.info()).ver||''):''}catch(e){return''}};
const verLt=(a,b)=>{const x=String(a).replace(/^v/,'').split('.').map(n=>parseInt(n)||0),y=String(b).replace(/^v/,'').split('.').map(n=>parseInt(n)||0);for(let i=0;i<Math.max(x.length,y.length);i++){if((x[i]||0)!==(y[i]||0))return(x[i]||0)<(y[i]||0)}return false};
const updNew=()=>{const a=appVer();return !!(UPD&&a&&verLt(a,UPD))};
// sichtbar nur auf dem Startbildschirm: App → nur bei Update (mit Punkt); Android-Browser → immer, sobald ein Release da ist
function updSync(){const b=$('upb');if(!b)return;const n=!!NB&&updNew(),on=!G&&!RV&&!!UPD&&(NB?n:/Android/i.test(navigator.userAgent));
  b.style.display=on?'grid':'none';b.dataset.on=on?'1':'0';b.classList.toggle('new',n);b.setAttribute('aria-label',n?'App-Update laden (v'+UPD+')':'Blown Cover als Android-App öffnen oder laden')}
// App ab Bridge update(url): lädt und installiert selbst (kein externer Browser); sonst Download im Browser
const updIn=()=>{try{return !!NB&&typeof NB.update==='function'}catch(e){return false}};
// Android-Browser: Intent-Link – App installiert → App öffnet sich, sonst lädt der Browser die APK (browser_fallback_url)
const updIntent=()=>'intent://blowncover.app/#Intent;scheme=https;package=at.blowncover.app;S.browser_fallback_url='+encodeURIComponent(APK)+';end';
function updGo(){if(!NB&&/Android/i.test(navigator.userAgent)){location.href=updIntent();return}try{if(updIn()){NB.update(APK);msg('info','Update wird geladen…','f');return}}catch(e){}location.href=APK}
async function updCheck(){let c=null;try{c=JSON.parse(LS.updC||'null')}catch(e){}
  // Zwischenspeicher nur, solange er etwas Neueres als die installierte App kennt (sonst würde ein frisches Release bis zu 3 h übersehen)
  const av=appVer();if(c&&c.v&&Date.now()-c.t<3*36e5&&!(av&&!verLt(av,c.v)))UPD=c.v;
  else try{const r=await fetch(REL,{headers:{Accept:'application/vnd.github+json'}});if(r.ok){const j=await r.json(),v=String(j.tag_name||'').replace(/^v/,'');if(/^\d+(\.\d+)*$/.test(v)&&(j.assets||[]).some(a=>a.name==='BlownCover.apk')){UPD=v;LS.updC=JSON.stringify({v,t:Date.now()})}}}catch(e){}
  updSync();topSync();
  if(updNew()&&!updAsked&&!G&&!LS.c&&!IN&&!$('wel')){updAsked=true;if(await dlg({t:'Update verfügbar',x:`Version ${esc(UPD)} der App ist da (installiert: ${esc(appVer())}). ${updIn()?'Bitte installiere die neue Version.':'Der Download öffnet sich im Browser, danach installierst du das Update wie gewohnt. Deine Einstellungen bleiben erhalten.'}`,ok:'Jetzt laden',no:'Später'}))updGo()}}
// ===== js/24-statistik.js =====
// §STATISTIK Runden-Statistik fürs Balancing (17.12., Manuel): anonyme Zusammenfassung jeder Runde in stats/<code>/<startAt>.
// r = Runde (Besetzung, Einstellungen, Ergebnis, Fangminuten; schreibt der Host sofort, sonst der erste Client nach 20 s; nur einmal),
// p/<push> = je Spieler sein eigener Block (Rolle, Fangminute, gelaufene Meter, Sekunden außerhalb der Zone / ohne GPS).
// Keine Namen, keine Orte, keine UIDs. Schalter s.st (Standard an, Technik). Alles wird gespeichert und markiert (test, ab = vom Host beendet),
// gefiltert wird erst bei der Auswertung (dev/modell/runden.py). Abruf für alle: blowncover.app/?statistik (stPage).
const ST={k:null,m:0,last:null,o:0,gp:0,n:0};
const stOn=g=>!!(g&&g.s)&&g.s.st!==false,stKey=g=>g&&g.startAt?String(g.startAt):null;
const SK=['sa','tm','cv','mu','ev','sb','r0','rMin','shrink','step','head','ping','imm','ot','pen','ddN','mtN','shOn','hk','fs','fsR','fsT','hbOn','hbN','hbC','hbL','hbT','bon','tsol','dq','hp','inf','infN','zT','zR','zP','zC','tN','tS','rnd','rH','bmR','bmT','sbT','taskR','evT'];
// Technik-Zähler je Spieler (17.12.): verworfene GPS-Sprünge (j) und fehlgeschlagene Schreibvorgänge (wf) – zeigen in der Auswertung,
// welche Runden technisch gestört waren (dann gezielt mit Analyse-Protokoll nachspielen); nur während einer laufenden Runde
function stCnt(q){try{if(G&&G.status==='running'&&stOn(G)&&G.startAt){if(ST.k!==stKey(G))stLoad(stKey(G));ST[q]=(ST[q]||0)+1}}catch(e){}}
function stLoad(k){ST.k=k;ST.m=0;ST.last=null;ST.o=0;ST.gp=0;ST.n=0;ST.j=0;ST.wf=0;try{const v=JSON.parse(LS.getItem('stm_'+code+'_'+k)||'null');if(v)Object.assign(ST,v,{last:null})}catch(e){}}
function stTick(g,t,m){if(!stOn(g)||g.status!=='running'||!isPl(m)||!g.startAt||t<g.startAt)return;const k=stKey(g);if(ST.k!==k)stLoad(k);
  if(m.state!=='alive'&&!m.zt)return;
  if(pos&&Date.now()-lastFix<10000){if(ST.last){const d=D(pos,ST.last);if(d>=5){if(d<60)ST.m+=d;ST.last={lat:pos.lat,lng:pos.lng}}}else ST.last={lat:pos.lat,lng:pos.lng};
    if(g.c&&t>=rs(g)&&D(pos,g.c)>Rad(g,t))ST.o++}else ST.gp++;
  if(++ST.n%15===0)try{LS.setItem('stm_'+code+'_'+k,JSON.stringify({m:ST.m,o:ST.o,gp:ST.gp,n:ST.n,j:ST.j,wf:ST.wf}))}catch(e){}}
// Ursprüngliche Besetzung (Zombie: verwandelte Hider zählen als Hider) und Einstellungen, die das Balancing ergeben hätte (Stufe 0–4, sonst −1)
function stRound(g,endT){const pl=Object.values(g.players||{}).filter(isPl),R0=rs(g),s=g.s||{},hu=pl.filter(p=>p.role==='hunter'&&!p.zt),hi=pl.filter(p=>p.role==='hider'||p.zt);
  const H=hu.length,X=hi.length,mi=v=>Math.round(v/6e3)/10,d=new Date(g.startAt),z=n=>String(n).padStart(2,'0');
  const c=hi.map(p=>p.zt?p.zt:p.state==='caught'?p.sT:null).filter(v=>v).map(v=>mi(v-R0)).sort((a,b)=>a-b);
  let bal=-1;if(H&&X)for(let k=0;k<5&&bal<0;k++){const o=balCalc(s,H,X,k,1).o;if(Object.keys(o).every(q=>s[q]===o[q]))bal=k}
  const ss={};SK.forEach(q=>{if(s[q]!==undefined&&s[q]!==null)ss[q]=s[q]});
  const r={v:1,d:d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate()),hr:d.getHours(),mode:md(g),dur:s.dur||0,pl:mi(endT-R0),H,X,s:ss,bal,w:g.winner||'host',
    fr:hi.filter(p=>p.state==='alive'||p.state==='safe').length,c,ab:g.winner==='host'?1:0,test:TEST?1:0};
  if(bty(g)){const n=tmN(g),a=[];for(let i=1;i<=n;i++)a.push(hu.filter(p=>p.tm===i).length);r.ts=a;
    const tr=tmRank(g);if(tr&&tr.length)r.tf=tr.slice().sort((a,b)=>a.n-b.n).map(x=>x.f||0)}
  if(G&&G.host===uid&&ui.balK!=null)r.k=ui.balK;
  return r}
function stMe(g,R0){const m=(g.players||{})[uid]||{},k=stKey(g);if(ST.k!==k)stLoad(k);
  const p={r:m.zt||m.role==='hider'?'x':'h',m:Math.round(ST.m),o:ST.o,g:ST.gp,j:ST.j||0,wf:ST.wf||0,a:NB?1:0,i:/iPhone|iPad/.test(navigator.userAgent)?1:0};
  if(m.zt)p.z=1;if(m.tm)p.tm=m.tm;const ct=m.zt||(m.state==='caught'?m.sT:0);if(ct)p.c=Math.round((ct-R0)/6e3)/10;return p}
function statEnd(){const g=G;if(!g||g.status!=='over'||!stOn(g)||!g.startAt||!isPl(P()[uid]))return;const k=stKey(g),f='stw_'+code+'_'+k;
  try{if(LS.getItem(f))return;LS.setItem(f,'1')}catch(e){}
  const c0=code,snap=JSON.parse(JSON.stringify(g)),endT=now(),base=`stats/${c0}/${k}`;
  try{db.ref(base+'/p').push(stMe(snap,rs(snap))).catch(()=>{})}catch(e){}
  const wr=()=>db.ref(base+'/r').once('value').then(sn=>{if(!sn.val())return db.ref(base+'/r').set(stRound(snap,endT))}).catch(()=>{});
  if(snap.host===uid)wr();else setTimeout(wr,20000)}
// Abruf: blowncover.app/?statistik → alle Runden als eine JSON-Datei (für Manuel bzw. Claude zur Auswertung)
async function stPage(){let v={};try{v=(await db.ref('stats').once('value')).val()||{}}catch(e){return msg('fehler','Statistik nicht erreichbar','f')}
  let n=0,cnt={};Object.values(v).forEach(c=>Object.values(c||{}).forEach(x=>{if(x&&x.r){n++;const m=x.r.mode||'?';cnt[m]=(cnt[m]||0)+1}}));
  const MN={survive:'Untertauchen',mission:'Mission',zombie:'Zombie',bounty:'Kopfgeld'};
  if(!(await dlg({t:'Runden-Statistik',x:n?`${n} Runde${n>1?'n':''} gespeichert: `+Object.entries(cnt).map(([m,c])=>c+' '+(MN[m]||m)).join(', ')+'. Die Datei enthält keine Namen und keine Orte.':'Noch keine Runden gespeichert.',ok:n?'Herunterladen':null,no:'Schließen'}))||!n)return;
  const d=new Date(),z=x=>String(x).padStart(2,'0'),a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify({format:'blown-cover-statistik',v:1,at:d.toISOString(),stats:v})],{type:'application/json'}));
  a.download=`blowncover_statistik_${d.getFullYear()}${z(d.getMonth()+1)}${z(d.getDate())}.json`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000)}

// ===== js/27a-startintro-logo.js =====
// §STARTINTRO-LOGO (erzeugt von dev/logo/startintro_js.py, nicht von Hand ändern)
var SI_LG=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 648 323" width="648" height="323"><path fill="#e5484d" d="M40 164 L444.25600000000003 158 L448.25600000000003 268 L36 274 Z"/><path fill="#e4e2dd" transform="translate(60.0 143.2) rotate(0.1)" d="M31.4 -0.2 L6.7 0.1 L5.4 -88.3 L28.5 -89.5 L36.9 -89.0 L43.6 -86.4 L48.3 -83.8 L52.3 -78.4 L55.1 -72.2 L56.2 -65.0 L54.9 -57.9 L51.5 -51.1 L47.3 -46.5 L52.7 -40.2 L56.1 -33.0 L56.7 -24.7 L56.1 -17.1 L54.2 -11.5 L49.5 -6.6 L44.5 -2.6 L38.4 -0.5 Z M23.5 -73.5 L23.4 -53.2 L30.3 -52.5 L36.1 -55.5 L37.5 -59.8 L38.0 -67.9 L34.9 -71.8 L30.1 -74.3 Z M39.2 -27.2 L38.1 -33.6 L34.8 -38.3 L24.1 -39.9 L23.6 -16.3 L30.2 -15.5 L35.8 -17.9 Z"/><path fill="#e4e2dd" transform="translate(125.9 143.6) rotate(0.2)" d="M5.2 -1.9 L5.5 -87.9 L21.8 -89.9 L23.4 -15.9 L50.9 -15.3 L52.9 -1.9 Z"/><path fill="#e4e2dd" transform="translate(186.2 144.4) rotate(-1.0)" d="M4.0 -24.6 L4.2 -64.9 L5.1 -72.3 L7.1 -78.6 L11.7 -83.7 L17.0 -87.2 L22.8 -90.3 L30.4 -91.0 L37.1 -89.6 L44.1 -87.3 L49.5 -84.0 L52.7 -78.9 L55.8 -72.8 L55.9 -65.7 L55.8 -24.7 L55.3 -17.5 L52.9 -10.6 L48.8 -5.6 L44.0 -2.0 L37.6 0.5 L30.3 0.8 L22.7 0.0 L16.5 -1.6 L11.3 -6.3 L7.5 -10.7 L5.1 -17.0 Z M37.8 -23.9 L38.3 -66.5 L36.5 -71.9 L32.2 -75.3 L25.6 -73.6 L23.1 -69.3 L22.4 -23.1 L24.2 -17.7 L28.0 -14.7 L34.1 -15.7 Z"/><path fill="#e4e2dd" transform="translate(252.5 142.5) rotate(0.8)" d="M20.0 -1.3 L3.0 -88.1 L19.7 -89.2 L28.9 -42.4 L36.4 -88.1 L50.8 -89.2 L60.1 -42.2 L67.7 -88.1 L83.9 -89.8 L69.2 -1.8 L53.9 0.2 L44.5 -48.5 L37.4 -1.4 Z"/><path fill="#e4e2dd" transform="translate(346.5 143.3) rotate(-0.6)" d="M43.8 -89.5 L58.9 -89.2 L60.5 -1.7 L42.1 -0.1 L24.0 -51.2 L23.6 -1.8 L7.0 0.1 L5.9 -87.8 L23.6 -90.0 L41.4 -38.7 Z"/><path fill="#e4e2dd" transform="translate(70.0 253.5) rotate(-0.8)" d="M4.7 -24.4 L4.3 -66.0 L5.6 -73.1 L7.6 -78.7 L11.5 -83.9 L16.4 -87.7 L22.3 -90.0 L29.6 -90.4 L37.0 -90.2 L42.9 -87.7 L48.9 -84.3 L52.3 -78.6 L54.3 -72.5 L55.8 -65.4 L38.6 -61.7 L37.1 -67.7 L35.6 -72.8 L31.2 -74.8 L25.4 -73.7 L23.0 -69.0 L22.3 -23.0 L24.1 -17.1 L28.1 -14.6 L34.0 -15.6 L36.6 -18.9 L37.6 -26.1 L54.2 -27.3 L54.9 -20.7 L54.0 -14.0 L50.2 -8.5 L45.6 -3.4 L40.6 -1.1 L33.7 0.6 L26.4 0.6 L19.7 -1.1 L13.8 -3.8 L8.9 -7.9 L6.1 -13.6 Z"/><path fill="#e4e2dd" transform="translate(135.2 254.5) rotate(-1.0)" d="M4.2 -24.2 L3.9 -64.8 L5.4 -72.0 L7.3 -78.9 L11.0 -84.0 L16.2 -87.4 L22.8 -89.6 L30.4 -90.8 L37.2 -90.0 L43.4 -87.4 L48.8 -84.0 L53.4 -78.6 L55.8 -72.0 L56.3 -65.5 L55.9 -24.5 L55.6 -17.1 L52.9 -11.4 L49.0 -6.0 L43.4 -2.3 L37.4 0.2 L30.2 1.1 L23.2 0.1 L16.2 -2.2 L11.1 -5.8 L7.5 -11.2 L4.8 -16.9 Z M38.3 -23.4 L38.3 -65.7 L36.2 -72.0 L32.4 -74.7 L26.1 -74.0 L22.8 -70.0 L22.7 -23.1 L23.9 -17.9 L27.6 -14.7 L34.1 -15.5 Z"/><path fill="#e4e2dd" transform="translate(201.5 254.1) rotate(-0.3)" d="M20.9 -1.3 L3.4 -88.1 L20.8 -89.7 L31.4 -31.7 L40.7 -87.8 L58.4 -89.7 L41.0 -1.3 Z"/><path fill="#e4e2dd" transform="translate(269.7 252.7) rotate(0.0)" d="M50.9 -74.1 L24.4 -74.1 L23.8 -53.3 L39.7 -52.9 L40.9 -38.9 L24.6 -37.5 L23.5 -16.2 L51.1 -15.5 L52.9 -1.1 L7.2 -0.3 L6.0 -87.7 L51.0 -89.3 Z"/><path fill="#e4e2dd" transform="translate(331.5 252.6) rotate(-0.2)" d="M39.5 -1.3 L29.0 -36.9 L23.5 -1.2 L7.6 -0.1 L5.6 -88.1 L33.4 -89.6 L39.5 -88.7 L45.1 -86.2 L50.1 -81.8 L54.0 -76.3 L56.3 -70.3 L57.5 -62.3 L55.9 -55.1 L54.5 -48.9 L50.8 -43.9 L46.4 -40.5 L57.2 -1.6 Z M24.1 -73.8 L23.9 -51.6 L30.0 -50.8 L35.8 -52.9 L38.4 -57.8 L39.1 -64.4 L37.7 -70.3 L34.0 -73.7 Z"/><g fill="#e4e2dd" opacity="0.25" transform="translate(60.0 286.8) rotate(6) scale(0.68)"><path d="M-3 -4 Q6 -5.2 12 -3 Q16 -1 17 0 Q16 1 12 3 Q6 5.2 -3 4 Q-4.5 0 -3 -4 Z"/><path d="M-12 -3.4 Q-8 -3.8 -6 -3.4 L-6 3.4 Q-8 3.8 -12 3.4 Q-13.2 0 -12 -3.4 Z"/></g><g fill="#e4e2dd" opacity="0.38" transform="translate(156.4 279.2) rotate(-8) scale(0.73)"><path d="M-3 -4 Q6 -5.2 12 -3 Q16 -1 17 0 Q16 1 12 3 Q6 5.2 -3 4 Q-4.5 0 -3 -4 Z"/><path d="M-12 -3.4 Q-8 -3.8 -6 -3.4 L-6 3.4 Q-8 3.8 -12 3.4 Q-13.2 0 -12 -3.4 Z"/></g><g fill="#e4e2dd" opacity="0.50" transform="translate(227.9 286.8) rotate(6) scale(0.78)"><path d="M-3 -4 Q6 -5.2 12 -3 Q16 -1 17 0 Q16 1 12 3 Q6 5.2 -3 4 Q-4.5 0 -3 -4 Z"/><path d="M-12 -3.4 Q-8 -3.8 -6 -3.4 L-6 3.4 Q-8 3.8 -12 3.4 Q-13.2 0 -12 -3.4 Z"/></g><g fill="#e4e2dd" opacity="0.62" transform="translate(292.2 279.2) rotate(-8) scale(0.83)"><path d="M-3 -4 Q6 -5.2 12 -3 Q16 -1 17 0 Q16 1 12 3 Q6 5.2 -3 4 Q-4.5 0 -3 -4 Z"/><path d="M-12 -3.4 Q-8 -3.8 -6 -3.4 L-6 3.4 Q-8 3.8 -12 3.4 Q-13.2 0 -12 -3.4 Z"/></g><g fill="#e4e2dd" opacity="0.75" transform="translate(352.3 286.8) rotate(6) scale(0.87)"><path d="M-3 -4 Q6 -5.2 12 -3 Q16 -1 17 0 Q16 1 12 3 Q6 5.2 -3 4 Q-4.5 0 -3 -4 Z"/><path d="M-12 -3.4 Q-8 -3.8 -6 -3.4 L-6 3.4 Q-8 3.8 -12 3.4 Q-13.2 0 -12 -3.4 Z"/></g><g fill="#e4e2dd" opacity="0.88" transform="translate(409.4 279.2) rotate(-8) scale(0.92)"><path d="M-3 -4 Q6 -5.2 12 -3 Q16 -1 17 0 Q16 1 12 3 Q6 5.2 -3 4 Q-4.5 0 -3 -4 Z"/><path d="M-12 -3.4 Q-8 -3.8 -6 -3.4 L-6 3.4 Q-8 3.8 -12 3.4 Q-13.2 0 -12 -3.4 Z"/></g><g fill="#e4e2dd" opacity="1.00" transform="translate(464.3 286.8) rotate(6) scale(0.97)"><path d="M-3 -4 Q6 -5.2 12 -3 Q16 -1 17 0 Q16 1 12 3 Q6 5.2 -3 4 Q-4.5 0 -3 -4 Z"/><path d="M-12 -3.4 Q-8 -3.8 -6 -3.4 L-6 3.4 Q-8 3.8 -12 3.4 Q-13.2 0 -12 -3.4 Z"/></g><g transform="translate(462.3 275.4) scale(0.2873) rotate(5 357 0) translate(-103.4 -828.0)"><defs><clipPath id="sil1"><path clip-rule="evenodd" d="M233.5 827.7 C236.7 827.5 236.9 827.1 235.4 824.9 C233.3 821.9 228.7 819.0 221.3 816.2 C211.0 812.2 207.3 810.7 203.2 808.7 C200.6 807.4 198.0 806.0 197.4 805.5 C196.2 804.5 194.0 800.1 189.0 788.4 C187.0 783.8 184.3 777.8 183.0 775.2 L180.6 770.3 L181.4 768.3 C183.3 763.0 183.9 761.9 184.9 762.1 C186.0 762.3 190.4 763.9 193.1 765.1 C195.3 766.1 196.1 766.2 196.6 765.6 C196.8 765.3 200.0 760.0 203.8 753.7 C207.6 747.3 211.4 741.0 212.3 739.7 C213.2 738.3 216.7 732.7 220.1 727.2 C226.6 716.9 229.3 712.5 234.3 704.7 C247.6 683.6 253.8 674.1 258.4 667.9 C263.1 661.6 269.6 652.5 272.3 648.5 C277.0 641.7 280.4 637.2 281.0 637.2 C281.5 637.2 287.9 643.9 289.0 645.6 C289.9 647.0 290.4 646.4 293.2 641.1 C306.2 616.3 325.7 584.9 350.8 548.0 C369.2 521.1 381.1 502.7 388.3 490.0 C396.2 476.2 397.0 474.8 399.3 470.0 C403.1 462.5 404.1 461.3 402.2 466.9 C396.6 483.1 387.9 505.0 383.4 514.3 C376.3 529.1 370.4 540.6 364.0 552.3 C361.8 556.3 358.7 562.1 357.0 565.2 C355.3 568.3 351.8 574.6 349.3 579.3 C346.7 584.0 344.7 588.0 344.8 588.2 C345.0 588.6 345.8 588.7 349.6 588.5 C354.7 588.3 374.6 587.0 386.0 586.1 C390.1 585.8 395.1 585.6 397.0 585.5 L400.4 585.5 L408.2 598.3 C416.1 611.5 424.9 625.8 426.8 628.8 C427.4 629.8 428.8 631.9 429.8 633.7 C430.9 635.4 432.7 638.3 433.9 640.0 C435.2 641.9 437.2 645.5 438.8 648.8 C441.3 654.3 450.5 672.9 452.8 677.3 C453.9 679.3 464.1 700.0 479.8 731.7 C483.1 738.5 487.0 746.4 488.3 749.2 C493.3 759.9 494.7 762.7 495.1 762.9 C495.4 763.0 498.2 761.3 501.5 759.2 C504.7 757.0 507.6 755.3 507.9 755.4 C508.2 755.5 509.5 757.2 510.7 759.3 L513.0 763.2 L513.0 766.1 C513.0 769.2 513.9 772.8 516.7 780.7 C519.0 787.0 520.7 790.0 524.3 793.8 C525.2 794.8 526.3 796.2 526.8 797.2 C528.3 799.7 534.0 807.6 534.6 808.0 C535.3 808.3 540.8 804.7 551.3 797.1 C553.6 795.5 557.6 792.7 560.1 791.0 C562.6 789.3 564.7 787.7 564.8 787.5 C564.9 787.3 563.9 785.4 562.6 783.4 C561.3 781.3 560.3 779.5 560.4 779.2 C560.5 779.0 561.3 778.5 562.1 778.2 C562.9 777.9 565.1 777.1 567.2 776.2 C569.2 775.4 573.6 773.7 577.0 772.4 C587.4 768.3 586.6 768.8 594.6 760.8 C602.5 753.1 605.6 749.6 610.2 743.2 C612.7 739.6 619.0 729.7 619.0 729.2 C619.0 729.1 619.9 727.5 621.0 725.6 C623.1 722.2 627.0 714.0 627.0 713.2 C627.0 710.4 613.1 715.8 603.0 722.4 C600.5 724.1 595.4 727.5 591.6 730.1 C586.2 733.7 584.2 734.8 583.0 735.0 C582.1 735.2 580.1 735.6 578.6 736.0 C572.7 737.5 560.1 739.4 552.3 740.0 C550.0 740.2 547.7 740.4 547.1 740.5 C546.2 740.7 545.9 740.5 543.4 737.5 C541.9 735.8 540.7 734.2 540.7 733.9 C540.7 733.5 543.0 731.8 552.6 725.1 C553.7 724.3 554.7 723.4 554.7 723.1 C554.7 722.6 551.6 717.4 546.7 709.7 C545.2 707.2 543.0 703.8 542.0 702.2 C541.0 700.5 538.3 696.2 536.1 692.7 C533.9 689.1 530.5 683.8 528.7 681.0 C526.9 678.2 524.3 674.1 523.0 672.0 C520.2 667.5 514.5 658.8 505.4 644.9 C487.6 617.9 487.2 617.2 484.2 613.6 C483.6 612.8 481.6 609.3 479.8 605.8 C478.0 602.3 476.3 598.9 475.8 598.2 C475.0 596.6 474.0 594.8 470.5 588.3 C469.1 585.7 467.3 582.6 466.7 581.5 C464.8 578.5 462.7 574.4 462.7 574.0 C462.7 573.5 463.7 573.2 471.0 571.3 C474.6 570.4 477.7 569.5 477.9 569.2 C478.3 568.8 477.8 567.8 474.2 562.1 C467.6 551.7 453.5 530.1 446.0 519.1 C437.2 506.0 420.0 479.5 415.3 471.8 C414.1 469.8 411.6 465.7 409.7 462.7 C407.9 459.8 406.3 457.0 406.3 456.7 C406.3 456.0 406.7 454.6 409.8 444.3 C410.7 441.5 411.6 438.2 412.0 437.0 C412.3 435.8 413.1 433.3 413.6 431.5 C416.7 421.2 420.0 408.2 421.5 400.0 C422.2 396.4 422.9 393.3 423.1 393.1 C423.4 392.8 424.6 392.8 428.0 393.0 C435.2 393.5 440.2 393.4 440.8 392.8 C441.4 392.3 441.4 392.0 443.5 383.9 C445.0 377.9 445.1 377.7 447.0 377.7 C449.9 377.7 455.6 376.6 457.2 375.8 C460.5 374.2 462.6 370.8 463.0 366.3 C463.3 363.8 463.4 363.5 465.0 361.3 C466.3 359.5 466.8 358.5 467.2 356.9 C467.4 355.7 468.1 354.0 468.8 353.0 C470.8 349.7 471.0 348.2 470.1 343.7 L469.6 341.0 L470.8 338.8 C472.9 334.9 473.3 331.6 472.0 328.3 C471.6 327.1 469.5 324.8 468.3 324.1 C467.1 323.5 467.1 323.0 468.1 320.8 C468.6 319.9 469.2 318.1 469.5 316.9 C470.7 312.1 468.3 307.7 464.8 308.2 C463.0 308.5 463.0 308.5 466.7 296.3 C469.3 287.6 470.0 285.3 470.5 283.5 C470.8 282.4 471.4 279.9 472.0 278.0 C474.4 269.0 474.7 267.7 474.6 267.2 C474.5 267.0 471.4 265.7 467.8 264.4 C455.5 259.8 428.5 249.7 424.2 248.0 C421.8 247.1 418.2 245.7 416.2 245.0 C414.2 244.3 412.1 243.6 411.6 243.3 C410.2 242.7 409.8 243.1 409.2 245.7 C406.8 255.9 400.6 274.9 396.1 285.7 C394.1 290.5 392.9 296.8 392.5 305.7 C392.4 308.0 392.1 311.7 391.8 314.0 C391.4 317.0 391.4 318.2 391.7 318.5 C392.1 319.1 405.9 323.5 411.4 325.0 C413.5 325.5 416.8 326.1 418.7 326.4 C422.5 326.8 435.7 326.9 436.5 326.4 C436.7 326.3 437.7 325.2 438.5 324.0 C439.4 322.8 441.7 320.3 443.5 318.4 C447.3 314.5 450.8 312.4 455.1 311.6 C458.7 311.0 458.5 311.9 454.7 313.5 C451.3 314.9 447.6 317.0 446.3 318.3 C444.7 320.0 441.0 327.2 440.8 329.3 C440.6 330.4 440.4 331.0 440.0 331.2 C438.8 331.6 427.1 332.1 418.8 331.9 C406.9 331.7 407.4 331.8 390.6 324.4 L386.7 322.6 L384.1 323.2 C382.7 323.5 379.6 324.3 377.3 325.1 C370.6 327.3 371.1 326.2 378.7 322.0 C384.8 318.7 384.9 318.5 385.1 317.2 C386.3 309.3 387.6 301.9 389.2 294.0 C389.6 291.7 390.3 288.3 390.7 286.3 C391.1 284.4 392.4 279.5 393.5 275.5 C394.7 271.5 395.9 267.0 396.2 265.7 C396.5 264.3 396.8 262.6 397.0 262.0 C398.1 257.8 400.3 242.7 400.3 239.6 C400.3 237.4 398.3 230.4 396.6 227.0 C394.0 221.5 380.5 209.5 369.7 203.0 C367.1 201.4 366.4 200.8 366.9 200.7 C367.6 200.6 368.7 201.0 375.8 204.0 C386.3 208.3 398.9 216.8 403.2 222.5 C404.8 224.7 409.1 233.1 409.6 235.2 C410.1 237.1 410.6 237.4 415.2 239.2 C417.4 240.1 421.2 241.6 423.7 242.6 C436.0 247.6 436.7 247.8 436.7 246.9 C436.7 246.4 434.5 241.2 432.7 237.2 C430.0 231.3 429.3 230.0 428.0 228.4 C427.3 227.4 426.7 226.5 426.7 226.2 C426.7 225.5 433.4 218.7 444.8 207.7 C454.0 198.9 454.8 197.8 453.9 197.1 C453.4 196.7 437.6 188.0 434.0 186.2 C432.6 185.5 429.2 183.7 426.3 182.2 C415.7 176.6 408.7 173.0 404.8 171.2 C402.6 170.2 397.3 167.7 393.0 165.6 C388.6 163.5 383.1 160.9 380.6 159.8 C368.5 154.6 368.9 153.8 381.3 158.4 C384.7 159.7 388.6 161.2 390.0 161.7 C399.2 165.0 405.8 167.8 414.4 172.0 C418.3 173.9 421.6 175.2 421.9 175.1 C422.1 175.0 422.7 174.2 423.2 173.3 C423.6 172.4 424.8 171.0 425.8 170.1 C427.6 168.7 427.7 168.5 427.5 167.5 C427.0 165.4 426.9 161.1 427.3 157.5 C427.5 155.5 427.8 152.8 427.9 151.6 C428.1 148.6 428.9 148.5 430.0 151.2 C430.5 152.3 431.5 153.9 432.7 155.1 C435.2 157.8 435.0 157.9 439.7 151.6 C440.1 150.9 440.0 150.8 438.3 149.3 C436.6 147.8 436.5 147.6 437.1 147.2 C438.2 146.4 442.1 145.9 444.0 146.3 C446.8 147.0 448.3 146.2 450.3 143.2 C451.3 141.5 451.6 141.3 452.5 141.5 C455.7 142.2 466.5 143.1 472.0 143.1 C479.1 143.1 485.1 142.2 485.3 141.3 C485.5 140.1 469.6 128.0 461.1 122.9 L457.6 120.8 L457.8 118.5 C457.9 117.2 458.3 115.1 458.5 113.7 C458.8 112.4 459.0 109.9 459.0 108.2 C458.9 100.3 459.0 98.4 459.4 92.2 C460.1 79.7 459.2 75.2 455.7 73.4 C453.0 72.1 446.4 72.3 441.6 74.0 C439.5 74.7 437.2 75.6 436.4 76.0 C433.6 77.4 432.5 76.9 427.8 71.6 C422.8 66.0 416.9 60.8 413.5 59.1 C408.8 56.7 406.0 55.9 402.0 55.9 C397.8 55.8 396.3 56.3 394.1 58.1 C392.6 59.4 388.1 66.3 384.4 72.8 C382.8 75.8 380.8 79.1 380.1 80.2 C379.4 81.3 377.6 84.7 376.2 87.8 C373.0 95.2 372.9 95.2 373.4 95.6 C374.2 96.2 380.5 99.3 385.0 101.2 C387.4 102.2 390.9 103.7 392.6 104.5 C394.3 105.3 397.5 106.7 399.6 107.5 C401.8 108.4 404.2 109.3 405.0 109.7 C418.5 115.3 436.7 120.1 448.0 121.0 C452.3 121.3 452.6 121.4 450.8 122.2 C448.9 123.1 429.2 123.1 424.0 122.2 C422.1 121.9 419.2 121.4 417.5 121.2 C410.1 120.0 406.7 118.8 397.5 114.1 C388.0 109.1 374.2 99.3 373.1 96.7 C372.6 95.5 373.6 95.7 361.0 94.5 C349.0 93.3 338.3 93.3 337.3 94.5 C336.3 95.7 343.1 103.2 348.2 106.6 C351.7 108.9 353.1 109.7 359.8 113.2 C366.4 116.6 366.1 116.2 364.2 119.0 C361.9 122.3 361.3 124.6 361.3 130.6 C361.3 134.9 361.5 135.9 362.3 139.5 L363.3 143.5 L362.2 146.8 C361.5 148.6 360.9 150.3 360.7 150.4 C360.6 150.6 358.6 150.0 356.3 149.1 C348.0 146.0 336.0 142.0 335.5 142.2 C334.8 142.5 334.9 145.4 335.7 158.3 C336.0 164.1 336.4 172.7 336.5 177.5 L336.8 186.2 L333.6 188.8 C315.8 203.9 308.2 212.2 295.9 230.2 C286.6 243.9 276.4 262.2 268.5 279.5 C265.9 285.3 265.5 286.3 262.2 295.0 C258.6 304.4 258.6 302.6 262.9 312.7 C268.4 325.7 277.0 341.3 284.9 353.0 C287.8 357.3 289.0 359.2 288.8 359.7 C288.3 361.2 272.8 375.3 266.5 380.0 C265.4 380.8 263.4 382.4 262.0 383.5 C255.9 388.3 238.7 398.9 229.0 403.9 C221.4 407.8 212.4 412.0 207.7 414.0 C204.6 415.3 200.4 417.1 198.3 418.0 C196.2 418.9 193.2 420.1 191.8 420.6 C190.4 421.2 187.1 422.4 184.5 423.4 C181.9 424.4 177.4 426.1 174.5 427.1 C171.6 428.1 166.1 430.1 162.3 431.4 C158.6 432.8 151.9 435.2 147.5 436.7 C143.1 438.2 137.8 440.1 135.7 440.9 C133.6 441.7 129.1 443.4 125.8 444.5 C122.5 445.7 117.3 447.6 114.3 448.9 C111.3 450.1 105.9 452.2 102.3 453.7 C98.8 455.1 94.5 456.9 92.8 457.7 C91.2 458.4 88.6 459.6 87.2 460.3 C69.8 468.3 54.4 477.0 42.8 485.3 C39.5 487.7 31.7 494.3 31.7 494.7 C31.7 495.3 32.5 495.4 38.6 495.7 C51.9 496.3 58.5 497.0 66.5 498.5 C85.0 502.0 104.6 510.8 119.7 522.3 C128.1 528.7 136.4 536.2 140.2 540.6 C141.2 541.9 142.3 543.0 142.6 543.0 C142.8 543.0 144.7 540.5 146.7 537.4 C150.4 531.9 151.9 529.9 155.8 525.0 C173.3 503.1 194.6 485.1 221.8 469.3 C226.0 466.9 245.2 457.5 250.5 455.2 C259.7 451.3 274.1 445.7 277.8 444.6 C278.8 444.3 281.0 443.6 282.8 443.0 C297.5 438.3 299.1 438.5 287.2 443.5 C282.5 445.5 275.8 448.6 267.8 452.6 C264.9 454.0 256.8 458.4 250.0 462.3 C225.1 476.5 197.8 499.4 180.3 520.8 C169.0 534.6 157.1 553.8 152.8 565.1 C152.2 566.8 151.4 568.6 151.1 569.2 C150.2 571.2 150.5 571.5 153.7 571.6 C175.2 572.2 195.4 576.1 210.5 582.4 C221.7 587.1 238.1 596.8 246.2 603.6 C247.5 604.6 249.2 606.1 250.1 606.8 C252.0 608.3 252.1 608.8 250.6 608.5 C250.0 608.4 247.6 608.2 245.4 608.0 C243.1 607.8 240.2 607.4 238.9 607.1 C237.6 606.8 235.5 606.6 234.2 606.5 L231.9 606.5 L230.0 609.0 C228.9 610.4 226.1 614.1 223.7 617.2 C221.3 620.3 217.3 625.5 214.8 628.8 C212.4 632.1 209.2 636.3 207.7 638.2 C206.3 640.0 203.2 644.0 200.8 647.1 C198.4 650.3 194.6 655.3 192.3 658.3 C182.3 671.2 167.8 690.6 163.8 696.3 C161.4 699.7 158.0 704.5 156.3 707.0 C151.1 714.3 142.6 726.6 140.4 729.8 C139.3 731.5 137.5 734.2 136.4 735.8 C133.4 740.1 133.3 739.9 139.8 742.5 C145.6 744.9 149.0 746.6 149.0 747.2 C149.0 747.4 148.3 748.6 147.4 749.8 C146.5 750.9 145.4 752.6 144.8 753.4 C143.9 754.7 143.5 755.0 142.3 755.2 C137.0 756.0 130.7 762.0 123.5 773.1 C122.2 775.0 120.8 777.2 120.2 778.0 C117.8 781.5 113.3 788.4 113.1 788.8 C113.0 789.1 113.5 789.7 114.2 790.2 C116.0 791.6 126.8 799.3 130.9 802.2 C132.8 803.4 135.7 805.4 137.3 806.6 C139.0 807.7 140.6 808.7 141.0 808.7 C141.4 808.7 142.5 807.5 144.3 805.2 C146.1 802.8 147.2 801.8 147.5 801.9 C147.8 802.0 149.5 804.1 151.4 806.6 C159.8 817.8 166.2 825.7 167.4 826.3 C167.7 826.5 169.7 826.8 171.7 827.0 C173.7 827.2 176.9 827.5 178.6 827.7 C180.4 827.8 182.8 828.1 184.0 828.1 C187.5 828.3 230.6 828.0 233.5 827.7 Z M403.5 390.6 C401.8 390.5 398.9 390.2 397.0 390.0 C393.7 389.7 386.7 388.9 374.7 387.3 C361.5 385.6 343.6 381.9 331.7 378.5 C330.8 378.3 328.9 377.7 327.4 377.3 C325.3 376.7 324.5 376.3 324.3 375.8 C324.2 375.5 323.7 371.7 323.3 367.5 C322.2 355.1 323.2 332.2 325.8 310.7 C326.2 307.7 326.9 304.8 327.0 306.2 C327.0 306.3 327.1 313.8 327.1 322.8 C327.2 339.1 327.3 340.2 328.7 351.2 C329.3 356.1 331.5 368.1 332.0 369.0 C332.3 369.6 335.7 370.9 345.5 374.0 C349.0 375.1 353.8 376.6 356.2 377.3 C365.3 380.2 370.8 381.7 382.2 384.5 C383.3 384.8 386.6 385.4 389.5 386.0 C392.4 386.5 395.7 387.2 396.8 387.4 C397.9 387.6 399.5 387.9 400.3 388.0 C402.2 388.3 411.5 389.9 412.8 390.2 C413.3 390.3 413.6 390.5 413.5 390.7 C413.3 391.1 407.7 391.0 403.5 390.6 Z M402.3 141.3 C400.7 141.1 400.3 140.9 399.2 139.6 C397.5 137.7 394.9 133.7 395.1 133.4 C395.4 133.2 401.6 135.1 403.5 136.1 C405.4 137.0 409.7 140.4 409.6 140.8 C409.3 141.6 405.8 141.8 402.3 141.3 Z"/></clipPath></defs><path fill="#e4e2dd" fill-rule="evenodd" d="M233.5 827.7 C236.7 827.5 236.9 827.1 235.4 824.9 C233.3 821.9 228.7 819.0 221.3 816.2 C211.0 812.2 207.3 810.7 203.2 808.7 C200.6 807.4 198.0 806.0 197.4 805.5 C196.2 804.5 194.0 800.1 189.0 788.4 C187.0 783.8 184.3 777.8 183.0 775.2 L180.6 770.3 L181.4 768.3 C183.3 763.0 183.9 761.9 184.9 762.1 C186.0 762.3 190.4 763.9 193.1 765.1 C195.3 766.1 196.1 766.2 196.6 765.6 C196.8 765.3 200.0 760.0 203.8 753.7 C207.6 747.3 211.4 741.0 212.3 739.7 C213.2 738.3 216.7 732.7 220.1 727.2 C226.6 716.9 229.3 712.5 234.3 704.7 C247.6 683.6 253.8 674.1 258.4 667.9 C263.1 661.6 269.6 652.5 272.3 648.5 C277.0 641.7 280.4 637.2 281.0 637.2 C281.5 637.2 287.9 643.9 289.0 645.6 C289.9 647.0 290.4 646.4 293.2 641.1 C306.2 616.3 325.7 584.9 350.8 548.0 C369.2 521.1 381.1 502.7 388.3 490.0 C396.2 476.2 397.0 474.8 399.3 470.0 C403.1 462.5 404.1 461.3 402.2 466.9 C396.6 483.1 387.9 505.0 383.4 514.3 C376.3 529.1 370.4 540.6 364.0 552.3 C361.8 556.3 358.7 562.1 357.0 565.2 C355.3 568.3 351.8 574.6 349.3 579.3 C346.7 584.0 344.7 588.0 344.8 588.2 C345.0 588.6 345.8 588.7 349.6 588.5 C354.7 588.3 374.6 587.0 386.0 586.1 C390.1 585.8 395.1 585.6 397.0 585.5 L400.4 585.5 L408.2 598.3 C416.1 611.5 424.9 625.8 426.8 628.8 C427.4 629.8 428.8 631.9 429.8 633.7 C430.9 635.4 432.7 638.3 433.9 640.0 C435.2 641.9 437.2 645.5 438.8 648.8 C441.3 654.3 450.5 672.9 452.8 677.3 C453.9 679.3 464.1 700.0 479.8 731.7 C483.1 738.5 487.0 746.4 488.3 749.2 C493.3 759.9 494.7 762.7 495.1 762.9 C495.4 763.0 498.2 761.3 501.5 759.2 C504.7 757.0 507.6 755.3 507.9 755.4 C508.2 755.5 509.5 757.2 510.7 759.3 L513.0 763.2 L513.0 766.1 C513.0 769.2 513.9 772.8 516.7 780.7 C519.0 787.0 520.7 790.0 524.3 793.8 C525.2 794.8 526.3 796.2 526.8 797.2 C528.3 799.7 534.0 807.6 534.6 808.0 C535.3 808.3 540.8 804.7 551.3 797.1 C553.6 795.5 557.6 792.7 560.1 791.0 C562.6 789.3 564.7 787.7 564.8 787.5 C564.9 787.3 563.9 785.4 562.6 783.4 C561.3 781.3 560.3 779.5 560.4 779.2 C560.5 779.0 561.3 778.5 562.1 778.2 C562.9 777.9 565.1 777.1 567.2 776.2 C569.2 775.4 573.6 773.7 577.0 772.4 C587.4 768.3 586.6 768.8 594.6 760.8 C602.5 753.1 605.6 749.6 610.2 743.2 C612.7 739.6 619.0 729.7 619.0 729.2 C619.0 729.1 619.9 727.5 621.0 725.6 C623.1 722.2 627.0 714.0 627.0 713.2 C627.0 710.4 613.1 715.8 603.0 722.4 C600.5 724.1 595.4 727.5 591.6 730.1 C586.2 733.7 584.2 734.8 583.0 735.0 C582.1 735.2 580.1 735.6 578.6 736.0 C572.7 737.5 560.1 739.4 552.3 740.0 C550.0 740.2 547.7 740.4 547.1 740.5 C546.2 740.7 545.9 740.5 543.4 737.5 C541.9 735.8 540.7 734.2 540.7 733.9 C540.7 733.5 543.0 731.8 552.6 725.1 C553.7 724.3 554.7 723.4 554.7 723.1 C554.7 722.6 551.6 717.4 546.7 709.7 C545.2 707.2 543.0 703.8 542.0 702.2 C541.0 700.5 538.3 696.2 536.1 692.7 C533.9 689.1 530.5 683.8 528.7 681.0 C526.9 678.2 524.3 674.1 523.0 672.0 C520.2 667.5 514.5 658.8 505.4 644.9 C487.6 617.9 487.2 617.2 484.2 613.6 C483.6 612.8 481.6 609.3 479.8 605.8 C478.0 602.3 476.3 598.9 475.8 598.2 C475.0 596.6 474.0 594.8 470.5 588.3 C469.1 585.7 467.3 582.6 466.7 581.5 C464.8 578.5 462.7 574.4 462.7 574.0 C462.7 573.5 463.7 573.2 471.0 571.3 C474.6 570.4 477.7 569.5 477.9 569.2 C478.3 568.8 477.8 567.8 474.2 562.1 C467.6 551.7 453.5 530.1 446.0 519.1 C437.2 506.0 420.0 479.5 415.3 471.8 C414.1 469.8 411.6 465.7 409.7 462.7 C407.9 459.8 406.3 457.0 406.3 456.7 C406.3 456.0 406.7 454.6 409.8 444.3 C410.7 441.5 411.6 438.2 412.0 437.0 C412.3 435.8 413.1 433.3 413.6 431.5 C416.7 421.2 420.0 408.2 421.5 400.0 C422.2 396.4 422.9 393.3 423.1 393.1 C423.4 392.8 424.6 392.8 428.0 393.0 C435.2 393.5 440.2 393.4 440.8 392.8 C441.4 392.3 441.4 392.0 443.5 383.9 C445.0 377.9 445.1 377.7 447.0 377.7 C449.9 377.7 455.6 376.6 457.2 375.8 C460.5 374.2 462.6 370.8 463.0 366.3 C463.3 363.8 463.4 363.5 465.0 361.3 C466.3 359.5 466.8 358.5 467.2 356.9 C467.4 355.7 468.1 354.0 468.8 353.0 C470.8 349.7 471.0 348.2 470.1 343.7 L469.6 341.0 L470.8 338.8 C472.9 334.9 473.3 331.6 472.0 328.3 C471.6 327.1 469.5 324.8 468.3 324.1 C467.1 323.5 467.1 323.0 468.1 320.8 C468.6 319.9 469.2 318.1 469.5 316.9 C470.7 312.1 468.3 307.7 464.8 308.2 C463.0 308.5 463.0 308.5 466.7 296.3 C469.3 287.6 470.0 285.3 470.5 283.5 C470.8 282.4 471.4 279.9 472.0 278.0 C474.4 269.0 474.7 267.7 474.6 267.2 C474.5 267.0 471.4 265.7 467.8 264.4 C455.5 259.8 428.5 249.7 424.2 248.0 C421.8 247.1 418.2 245.7 416.2 245.0 C414.2 244.3 412.1 243.6 411.6 243.3 C410.2 242.7 409.8 243.1 409.2 245.7 C406.8 255.9 400.6 274.9 396.1 285.7 C394.1 290.5 392.9 296.8 392.5 305.7 C392.4 308.0 392.1 311.7 391.8 314.0 C391.4 317.0 391.4 318.2 391.7 318.5 C392.1 319.1 405.9 323.5 411.4 325.0 C413.5 325.5 416.8 326.1 418.7 326.4 C422.5 326.8 435.7 326.9 436.5 326.4 C436.7 326.3 437.7 325.2 438.5 324.0 C439.4 322.8 441.7 320.3 443.5 318.4 C447.3 314.5 450.8 312.4 455.1 311.6 C458.7 311.0 458.5 311.9 454.7 313.5 C451.3 314.9 447.6 317.0 446.3 318.3 C444.7 320.0 441.0 327.2 440.8 329.3 C440.6 330.4 440.4 331.0 440.0 331.2 C438.8 331.6 427.1 332.1 418.8 331.9 C406.9 331.7 407.4 331.8 390.6 324.4 L386.7 322.6 L384.1 323.2 C382.7 323.5 379.6 324.3 377.3 325.1 C370.6 327.3 371.1 326.2 378.7 322.0 C384.8 318.7 384.9 318.5 385.1 317.2 C386.3 309.3 387.6 301.9 389.2 294.0 C389.6 291.7 390.3 288.3 390.7 286.3 C391.1 284.4 392.4 279.5 393.5 275.5 C394.7 271.5 395.9 267.0 396.2 265.7 C396.5 264.3 396.8 262.6 397.0 262.0 C398.1 257.8 400.3 242.7 400.3 239.6 C400.3 237.4 398.3 230.4 396.6 227.0 C394.0 221.5 380.5 209.5 369.7 203.0 C367.1 201.4 366.4 200.8 366.9 200.7 C367.6 200.6 368.7 201.0 375.8 204.0 C386.3 208.3 398.9 216.8 403.2 222.5 C404.8 224.7 409.1 233.1 409.6 235.2 C410.1 237.1 410.6 237.4 415.2 239.2 C417.4 240.1 421.2 241.6 423.7 242.6 C436.0 247.6 436.7 247.8 436.7 246.9 C436.7 246.4 434.5 241.2 432.7 237.2 C430.0 231.3 429.3 230.0 428.0 228.4 C427.3 227.4 426.7 226.5 426.7 226.2 C426.7 225.5 433.4 218.7 444.8 207.7 C454.0 198.9 454.8 197.8 453.9 197.1 C453.4 196.7 437.6 188.0 434.0 186.2 C432.6 185.5 429.2 183.7 426.3 182.2 C415.7 176.6 408.7 173.0 404.8 171.2 C402.6 170.2 397.3 167.7 393.0 165.6 C388.6 163.5 383.1 160.9 380.6 159.8 C368.5 154.6 368.9 153.8 381.3 158.4 C384.7 159.7 388.6 161.2 390.0 161.7 C399.2 165.0 405.8 167.8 414.4 172.0 C418.3 173.9 421.6 175.2 421.9 175.1 C422.1 175.0 422.7 174.2 423.2 173.3 C423.6 172.4 424.8 171.0 425.8 170.1 C427.6 168.7 427.7 168.5 427.5 167.5 C427.0 165.4 426.9 161.1 427.3 157.5 C427.5 155.5 427.8 152.8 427.9 151.6 C428.1 148.6 428.9 148.5 430.0 151.2 C430.5 152.3 431.5 153.9 432.7 155.1 C435.2 157.8 435.0 157.9 439.7 151.6 C440.1 150.9 440.0 150.8 438.3 149.3 C436.6 147.8 436.5 147.6 437.1 147.2 C438.2 146.4 442.1 145.9 444.0 146.3 C446.8 147.0 448.3 146.2 450.3 143.2 C451.3 141.5 451.6 141.3 452.5 141.5 C455.7 142.2 466.5 143.1 472.0 143.1 C479.1 143.1 485.1 142.2 485.3 141.3 C485.5 140.1 469.6 128.0 461.1 122.9 L457.6 120.8 L457.8 118.5 C457.9 117.2 458.3 115.1 458.5 113.7 C458.8 112.4 459.0 109.9 459.0 108.2 C458.9 100.3 459.0 98.4 459.4 92.2 C460.1 79.7 459.2 75.2 455.7 73.4 C453.0 72.1 446.4 72.3 441.6 74.0 C439.5 74.7 437.2 75.6 436.4 76.0 C433.6 77.4 432.5 76.9 427.8 71.6 C422.8 66.0 416.9 60.8 413.5 59.1 C408.8 56.7 406.0 55.9 402.0 55.9 C397.8 55.8 396.3 56.3 394.1 58.1 C392.6 59.4 388.1 66.3 384.4 72.8 C382.8 75.8 380.8 79.1 380.1 80.2 C379.4 81.3 377.6 84.7 376.2 87.8 C373.0 95.2 372.9 95.2 373.4 95.6 C374.2 96.2 380.5 99.3 385.0 101.2 C387.4 102.2 390.9 103.7 392.6 104.5 C394.3 105.3 397.5 106.7 399.6 107.5 C401.8 108.4 404.2 109.3 405.0 109.7 C418.5 115.3 436.7 120.1 448.0 121.0 C452.3 121.3 452.6 121.4 450.8 122.2 C448.9 123.1 429.2 123.1 424.0 122.2 C422.1 121.9 419.2 121.4 417.5 121.2 C410.1 120.0 406.7 118.8 397.5 114.1 C388.0 109.1 374.2 99.3 373.1 96.7 C372.6 95.5 373.6 95.7 361.0 94.5 C349.0 93.3 338.3 93.3 337.3 94.5 C336.3 95.7 343.1 103.2 348.2 106.6 C351.7 108.9 353.1 109.7 359.8 113.2 C366.4 116.6 366.1 116.2 364.2 119.0 C361.9 122.3 361.3 124.6 361.3 130.6 C361.3 134.9 361.5 135.9 362.3 139.5 L363.3 143.5 L362.2 146.8 C361.5 148.6 360.9 150.3 360.7 150.4 C360.6 150.6 358.6 150.0 356.3 149.1 C348.0 146.0 336.0 142.0 335.5 142.2 C334.8 142.5 334.9 145.4 335.7 158.3 C336.0 164.1 336.4 172.7 336.5 177.5 L336.8 186.2 L333.6 188.8 C315.8 203.9 308.2 212.2 295.9 230.2 C286.6 243.9 276.4 262.2 268.5 279.5 C265.9 285.3 265.5 286.3 262.2 295.0 C258.6 304.4 258.6 302.6 262.9 312.7 C268.4 325.7 277.0 341.3 284.9 353.0 C287.8 357.3 289.0 359.2 288.8 359.7 C288.3 361.2 272.8 375.3 266.5 380.0 C265.4 380.8 263.4 382.4 262.0 383.5 C255.9 388.3 238.7 398.9 229.0 403.9 C221.4 407.8 212.4 412.0 207.7 414.0 C204.6 415.3 200.4 417.1 198.3 418.0 C196.2 418.9 193.2 420.1 191.8 420.6 C190.4 421.2 187.1 422.4 184.5 423.4 C181.9 424.4 177.4 426.1 174.5 427.1 C171.6 428.1 166.1 430.1 162.3 431.4 C158.6 432.8 151.9 435.2 147.5 436.7 C143.1 438.2 137.8 440.1 135.7 440.9 C133.6 441.7 129.1 443.4 125.8 444.5 C122.5 445.7 117.3 447.6 114.3 448.9 C111.3 450.1 105.9 452.2 102.3 453.7 C98.8 455.1 94.5 456.9 92.8 457.7 C91.2 458.4 88.6 459.6 87.2 460.3 C69.8 468.3 54.4 477.0 42.8 485.3 C39.5 487.7 31.7 494.3 31.7 494.7 C31.7 495.3 32.5 495.4 38.6 495.7 C51.9 496.3 58.5 497.0 66.5 498.5 C85.0 502.0 104.6 510.8 119.7 522.3 C128.1 528.7 136.4 536.2 140.2 540.6 C141.2 541.9 142.3 543.0 142.6 543.0 C142.8 543.0 144.7 540.5 146.7 537.4 C150.4 531.9 151.9 529.9 155.8 525.0 C173.3 503.1 194.6 485.1 221.8 469.3 C226.0 466.9 245.2 457.5 250.5 455.2 C259.7 451.3 274.1 445.7 277.8 444.6 C278.8 444.3 281.0 443.6 282.8 443.0 C297.5 438.3 299.1 438.5 287.2 443.5 C282.5 445.5 275.8 448.6 267.8 452.6 C264.9 454.0 256.8 458.4 250.0 462.3 C225.1 476.5 197.8 499.4 180.3 520.8 C169.0 534.6 157.1 553.8 152.8 565.1 C152.2 566.8 151.4 568.6 151.1 569.2 C150.2 571.2 150.5 571.5 153.7 571.6 C175.2 572.2 195.4 576.1 210.5 582.4 C221.7 587.1 238.1 596.8 246.2 603.6 C247.5 604.6 249.2 606.1 250.1 606.8 C252.0 608.3 252.1 608.8 250.6 608.5 C250.0 608.4 247.6 608.2 245.4 608.0 C243.1 607.8 240.2 607.4 238.9 607.1 C237.6 606.8 235.5 606.6 234.2 606.5 L231.9 606.5 L230.0 609.0 C228.9 610.4 226.1 614.1 223.7 617.2 C221.3 620.3 217.3 625.5 214.8 628.8 C212.4 632.1 209.2 636.3 207.7 638.2 C206.3 640.0 203.2 644.0 200.8 647.1 C198.4 650.3 194.6 655.3 192.3 658.3 C182.3 671.2 167.8 690.6 163.8 696.3 C161.4 699.7 158.0 704.5 156.3 707.0 C151.1 714.3 142.6 726.6 140.4 729.8 C139.3 731.5 137.5 734.2 136.4 735.8 C133.4 740.1 133.3 739.9 139.8 742.5 C145.6 744.9 149.0 746.6 149.0 747.2 C149.0 747.4 148.3 748.6 147.4 749.8 C146.5 750.9 145.4 752.6 144.8 753.4 C143.9 754.7 143.5 755.0 142.3 755.2 C137.0 756.0 130.7 762.0 123.5 773.1 C122.2 775.0 120.8 777.2 120.2 778.0 C117.8 781.5 113.3 788.4 113.1 788.8 C113.0 789.1 113.5 789.7 114.2 790.2 C116.0 791.6 126.8 799.3 130.9 802.2 C132.8 803.4 135.7 805.4 137.3 806.6 C139.0 807.7 140.6 808.7 141.0 808.7 C141.4 808.7 142.5 807.5 144.3 805.2 C146.1 802.8 147.2 801.8 147.5 801.9 C147.8 802.0 149.5 804.1 151.4 806.6 C159.8 817.8 166.2 825.7 167.4 826.3 C167.7 826.5 169.7 826.8 171.7 827.0 C173.7 827.2 176.9 827.5 178.6 827.7 C180.4 827.8 182.8 828.1 184.0 828.1 C187.5 828.3 230.6 828.0 233.5 827.7 Z M403.5 390.6 C401.8 390.5 398.9 390.2 397.0 390.0 C393.7 389.7 386.7 388.9 374.7 387.3 C361.5 385.6 343.6 381.9 331.7 378.5 C330.8 378.3 328.9 377.7 327.4 377.3 C325.3 376.7 324.5 376.3 324.3 375.8 C324.2 375.5 323.7 371.7 323.3 367.5 C322.2 355.1 323.2 332.2 325.8 310.7 C326.2 307.7 326.9 304.8 327.0 306.2 C327.0 306.3 327.1 313.8 327.1 322.8 C327.2 339.1 327.3 340.2 328.7 351.2 C329.3 356.1 331.5 368.1 332.0 369.0 C332.3 369.6 335.7 370.9 345.5 374.0 C349.0 375.1 353.8 376.6 356.2 377.3 C365.3 380.2 370.8 381.7 382.2 384.5 C383.3 384.8 386.6 385.4 389.5 386.0 C392.4 386.5 395.7 387.2 396.8 387.4 C397.9 387.6 399.5 387.9 400.3 388.0 C402.2 388.3 411.5 389.9 412.8 390.2 C413.3 390.3 413.6 390.5 413.5 390.7 C413.3 391.1 407.7 391.0 403.5 390.6 Z M402.3 141.3 C400.7 141.1 400.3 140.9 399.2 139.6 C397.5 137.7 394.9 133.7 395.1 133.4 C395.4 133.2 401.6 135.1 403.5 136.1 C405.4 137.0 409.7 140.4 409.6 140.8 C409.3 141.6 405.8 141.8 402.3 141.3 Z"/><path clip-path="url(#sil1)" fill="#e5484d" d="M411 244 L474 267 L464 309 L455 313 L440 328 L420 326 L400 322 L392 317 L394 300 L403 276 Z"/></g></svg>
`,SI_HD=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 330 52" width="330" height="52"><defs><linearGradient id="f24648g" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".35" stop-color="#fff"/></linearGradient><mask id="f24648" maskContentUnits="userSpaceOnUse"><rect x="345" y="96" width="150" height="66" fill="url(#f24648g)"/></mask></defs><svg x="153.8" y="0.0" width="118.2" height="52.0" viewBox="345 96 150 66" overflow="hidden"><g mask="url(#f24648)"><path fill="#3a4047" opacity="1" fill-rule="evenodd" d="M233.5 827.7 C236.7 827.5 236.9 827.1 235.4 824.9 C233.3 821.9 228.7 819.0 221.3 816.2 C211.0 812.2 207.3 810.7 203.2 808.7 C200.6 807.4 198.0 806.0 197.4 805.5 C196.2 804.5 194.0 800.1 189.0 788.4 C187.0 783.8 184.3 777.8 183.0 775.2 L180.6 770.3 L181.4 768.3 C183.3 763.0 183.9 761.9 184.9 762.1 C186.0 762.3 190.4 763.9 193.1 765.1 C195.3 766.1 196.1 766.2 196.6 765.6 C196.8 765.3 200.0 760.0 203.8 753.7 C207.6 747.3 211.4 741.0 212.3 739.7 C213.2 738.3 216.7 732.7 220.1 727.2 C226.6 716.9 229.3 712.5 234.3 704.7 C247.6 683.6 253.8 674.1 258.4 667.9 C263.1 661.6 269.6 652.5 272.3 648.5 C277.0 641.7 280.4 637.2 281.0 637.2 C281.5 637.2 287.9 643.9 289.0 645.6 C289.9 647.0 290.4 646.4 293.2 641.1 C306.2 616.3 325.7 584.9 350.8 548.0 C369.2 521.1 381.1 502.7 388.3 490.0 C396.2 476.2 397.0 474.8 399.3 470.0 C403.1 462.5 404.1 461.3 402.2 466.9 C396.6 483.1 387.9 505.0 383.4 514.3 C376.3 529.1 370.4 540.6 364.0 552.3 C361.8 556.3 358.7 562.1 357.0 565.2 C355.3 568.3 351.8 574.6 349.3 579.3 C346.7 584.0 344.7 588.0 344.8 588.2 C345.0 588.6 345.8 588.7 349.6 588.5 C354.7 588.3 374.6 587.0 386.0 586.1 C390.1 585.8 395.1 585.6 397.0 585.5 L400.4 585.5 L408.2 598.3 C416.1 611.5 424.9 625.8 426.8 628.8 C427.4 629.8 428.8 631.9 429.8 633.7 C430.9 635.4 432.7 638.3 433.9 640.0 C435.2 641.9 437.2 645.5 438.8 648.8 C441.3 654.3 450.5 672.9 452.8 677.3 C453.9 679.3 464.1 700.0 479.8 731.7 C483.1 738.5 487.0 746.4 488.3 749.2 C493.3 759.9 494.7 762.7 495.1 762.9 C495.4 763.0 498.2 761.3 501.5 759.2 C504.7 757.0 507.6 755.3 507.9 755.4 C508.2 755.5 509.5 757.2 510.7 759.3 L513.0 763.2 L513.0 766.1 C513.0 769.2 513.9 772.8 516.7 780.7 C519.0 787.0 520.7 790.0 524.3 793.8 C525.2 794.8 526.3 796.2 526.8 797.2 C528.3 799.7 534.0 807.6 534.6 808.0 C535.3 808.3 540.8 804.7 551.3 797.1 C553.6 795.5 557.6 792.7 560.1 791.0 C562.6 789.3 564.7 787.7 564.8 787.5 C564.9 787.3 563.9 785.4 562.6 783.4 C561.3 781.3 560.3 779.5 560.4 779.2 C560.5 779.0 561.3 778.5 562.1 778.2 C562.9 777.9 565.1 777.1 567.2 776.2 C569.2 775.4 573.6 773.7 577.0 772.4 C587.4 768.3 586.6 768.8 594.6 760.8 C602.5 753.1 605.6 749.6 610.2 743.2 C612.7 739.6 619.0 729.7 619.0 729.2 C619.0 729.1 619.9 727.5 621.0 725.6 C623.1 722.2 627.0 714.0 627.0 713.2 C627.0 710.4 613.1 715.8 603.0 722.4 C600.5 724.1 595.4 727.5 591.6 730.1 C586.2 733.7 584.2 734.8 583.0 735.0 C582.1 735.2 580.1 735.6 578.6 736.0 C572.7 737.5 560.1 739.4 552.3 740.0 C550.0 740.2 547.7 740.4 547.1 740.5 C546.2 740.7 545.9 740.5 543.4 737.5 C541.9 735.8 540.7 734.2 540.7 733.9 C540.7 733.5 543.0 731.8 552.6 725.1 C553.7 724.3 554.7 723.4 554.7 723.1 C554.7 722.6 551.6 717.4 546.7 709.7 C545.2 707.2 543.0 703.8 542.0 702.2 C541.0 700.5 538.3 696.2 536.1 692.7 C533.9 689.1 530.5 683.8 528.7 681.0 C526.9 678.2 524.3 674.1 523.0 672.0 C520.2 667.5 514.5 658.8 505.4 644.9 C487.6 617.9 487.2 617.2 484.2 613.6 C483.6 612.8 481.6 609.3 479.8 605.8 C478.0 602.3 476.3 598.9 475.8 598.2 C475.0 596.6 474.0 594.8 470.5 588.3 C469.1 585.7 467.3 582.6 466.7 581.5 C464.8 578.5 462.7 574.4 462.7 574.0 C462.7 573.5 463.7 573.2 471.0 571.3 C474.6 570.4 477.7 569.5 477.9 569.2 C478.3 568.8 477.8 567.8 474.2 562.1 C467.6 551.7 453.5 530.1 446.0 519.1 C437.2 506.0 420.0 479.5 415.3 471.8 C414.1 469.8 411.6 465.7 409.7 462.7 C407.9 459.8 406.3 457.0 406.3 456.7 C406.3 456.0 406.7 454.6 409.8 444.3 C410.7 441.5 411.6 438.2 412.0 437.0 C412.3 435.8 413.1 433.3 413.6 431.5 C416.7 421.2 420.0 408.2 421.5 400.0 C422.2 396.4 422.9 393.3 423.1 393.1 C423.4 392.8 424.6 392.8 428.0 393.0 C435.2 393.5 440.2 393.4 440.8 392.8 C441.4 392.3 441.4 392.0 443.5 383.9 C445.0 377.9 445.1 377.7 447.0 377.7 C449.9 377.7 455.6 376.6 457.2 375.8 C460.5 374.2 462.6 370.8 463.0 366.3 C463.3 363.8 463.4 363.5 465.0 361.3 C466.3 359.5 466.8 358.5 467.2 356.9 C467.4 355.7 468.1 354.0 468.8 353.0 C470.8 349.7 471.0 348.2 470.1 343.7 L469.6 341.0 L470.8 338.8 C472.9 334.9 473.3 331.6 472.0 328.3 C471.6 327.1 469.5 324.8 468.3 324.1 C467.1 323.5 467.1 323.0 468.1 320.8 C468.6 319.9 469.2 318.1 469.5 316.9 C470.7 312.1 468.3 307.7 464.8 308.2 C463.0 308.5 463.0 308.5 466.7 296.3 C469.3 287.6 470.0 285.3 470.5 283.5 C470.8 282.4 471.4 279.9 472.0 278.0 C474.4 269.0 474.7 267.7 474.6 267.2 C474.5 267.0 471.4 265.7 467.8 264.4 C455.5 259.8 428.5 249.7 424.2 248.0 C421.8 247.1 418.2 245.7 416.2 245.0 C414.2 244.3 412.1 243.6 411.6 243.3 C410.2 242.7 409.8 243.1 409.2 245.7 C406.8 255.9 400.6 274.9 396.1 285.7 C394.1 290.5 392.9 296.8 392.5 305.7 C392.4 308.0 392.1 311.7 391.8 314.0 C391.4 317.0 391.4 318.2 391.7 318.5 C392.1 319.1 405.9 323.5 411.4 325.0 C413.5 325.5 416.8 326.1 418.7 326.4 C422.5 326.8 435.7 326.9 436.5 326.4 C436.7 326.3 437.7 325.2 438.5 324.0 C439.4 322.8 441.7 320.3 443.5 318.4 C447.3 314.5 450.8 312.4 455.1 311.6 C458.7 311.0 458.5 311.9 454.7 313.5 C451.3 314.9 447.6 317.0 446.3 318.3 C444.7 320.0 441.0 327.2 440.8 329.3 C440.6 330.4 440.4 331.0 440.0 331.2 C438.8 331.6 427.1 332.1 418.8 331.9 C406.9 331.7 407.4 331.8 390.6 324.4 L386.7 322.6 L384.1 323.2 C382.7 323.5 379.6 324.3 377.3 325.1 C370.6 327.3 371.1 326.2 378.7 322.0 C384.8 318.7 384.9 318.5 385.1 317.2 C386.3 309.3 387.6 301.9 389.2 294.0 C389.6 291.7 390.3 288.3 390.7 286.3 C391.1 284.4 392.4 279.5 393.5 275.5 C394.7 271.5 395.9 267.0 396.2 265.7 C396.5 264.3 396.8 262.6 397.0 262.0 C398.1 257.8 400.3 242.7 400.3 239.6 C400.3 237.4 398.3 230.4 396.6 227.0 C394.0 221.5 380.5 209.5 369.7 203.0 C367.1 201.4 366.4 200.8 366.9 200.7 C367.6 200.6 368.7 201.0 375.8 204.0 C386.3 208.3 398.9 216.8 403.2 222.5 C404.8 224.7 409.1 233.1 409.6 235.2 C410.1 237.1 410.6 237.4 415.2 239.2 C417.4 240.1 421.2 241.6 423.7 242.6 C436.0 247.6 436.7 247.8 436.7 246.9 C436.7 246.4 434.5 241.2 432.7 237.2 C430.0 231.3 429.3 230.0 428.0 228.4 C427.3 227.4 426.7 226.5 426.7 226.2 C426.7 225.5 433.4 218.7 444.8 207.7 C454.0 198.9 454.8 197.8 453.9 197.1 C453.4 196.7 437.6 188.0 434.0 186.2 C432.6 185.5 429.2 183.7 426.3 182.2 C415.7 176.6 408.7 173.0 404.8 171.2 C402.6 170.2 397.3 167.7 393.0 165.6 C388.6 163.5 383.1 160.9 380.6 159.8 C368.5 154.6 368.9 153.8 381.3 158.4 C384.7 159.7 388.6 161.2 390.0 161.7 C399.2 165.0 405.8 167.8 414.4 172.0 C418.3 173.9 421.6 175.2 421.9 175.1 C422.1 175.0 422.7 174.2 423.2 173.3 C423.6 172.4 424.8 171.0 425.8 170.1 C427.6 168.7 427.7 168.5 427.5 167.5 C427.0 165.4 426.9 161.1 427.3 157.5 C427.5 155.5 427.8 152.8 427.9 151.6 C428.1 148.6 428.9 148.5 430.0 151.2 C430.5 152.3 431.5 153.9 432.7 155.1 C435.2 157.8 435.0 157.9 439.7 151.6 C440.1 150.9 440.0 150.8 438.3 149.3 C436.6 147.8 436.5 147.6 437.1 147.2 C438.2 146.4 442.1 145.9 444.0 146.3 C446.8 147.0 448.3 146.2 450.3 143.2 C451.3 141.5 451.6 141.3 452.5 141.5 C455.7 142.2 466.5 143.1 472.0 143.1 C479.1 143.1 485.1 142.2 485.3 141.3 C485.5 140.1 469.6 128.0 461.1 122.9 L457.6 120.8 L457.8 118.5 C457.9 117.2 458.3 115.1 458.5 113.7 C458.8 112.4 459.0 109.9 459.0 108.2 C458.9 100.3 459.0 98.4 459.4 92.2 C460.1 79.7 459.2 75.2 455.7 73.4 C453.0 72.1 446.4 72.3 441.6 74.0 C439.5 74.7 437.2 75.6 436.4 76.0 C433.6 77.4 432.5 76.9 427.8 71.6 C422.8 66.0 416.9 60.8 413.5 59.1 C408.8 56.7 406.0 55.9 402.0 55.9 C397.8 55.8 396.3 56.3 394.1 58.1 C392.6 59.4 388.1 66.3 384.4 72.8 C382.8 75.8 380.8 79.1 380.1 80.2 C379.4 81.3 377.6 84.7 376.2 87.8 C373.0 95.2 372.9 95.2 373.4 95.6 C374.2 96.2 380.5 99.3 385.0 101.2 C387.4 102.2 390.9 103.7 392.6 104.5 C394.3 105.3 397.5 106.7 399.6 107.5 C401.8 108.4 404.2 109.3 405.0 109.7 C418.5 115.3 436.7 120.1 448.0 121.0 C452.3 121.3 452.6 121.4 450.8 122.2 C448.9 123.1 429.2 123.1 424.0 122.2 C422.1 121.9 419.2 121.4 417.5 121.2 C410.1 120.0 406.7 118.8 397.5 114.1 C388.0 109.1 374.2 99.3 373.1 96.7 C372.6 95.5 373.6 95.7 361.0 94.5 C349.0 93.3 338.3 93.3 337.3 94.5 C336.3 95.7 343.1 103.2 348.2 106.6 C351.7 108.9 353.1 109.7 359.8 113.2 C366.4 116.6 366.1 116.2 364.2 119.0 C361.9 122.3 361.3 124.6 361.3 130.6 C361.3 134.9 361.5 135.9 362.3 139.5 L363.3 143.5 L362.2 146.8 C361.5 148.6 360.9 150.3 360.7 150.4 C360.6 150.6 358.6 150.0 356.3 149.1 C348.0 146.0 336.0 142.0 335.5 142.2 C334.8 142.5 334.9 145.4 335.7 158.3 C336.0 164.1 336.4 172.7 336.5 177.5 L336.8 186.2 L333.6 188.8 C315.8 203.9 308.2 212.2 295.9 230.2 C286.6 243.9 276.4 262.2 268.5 279.5 C265.9 285.3 265.5 286.3 262.2 295.0 C258.6 304.4 258.6 302.6 262.9 312.7 C268.4 325.7 277.0 341.3 284.9 353.0 C287.8 357.3 289.0 359.2 288.8 359.7 C288.3 361.2 272.8 375.3 266.5 380.0 C265.4 380.8 263.4 382.4 262.0 383.5 C255.9 388.3 238.7 398.9 229.0 403.9 C221.4 407.8 212.4 412.0 207.7 414.0 C204.6 415.3 200.4 417.1 198.3 418.0 C196.2 418.9 193.2 420.1 191.8 420.6 C190.4 421.2 187.1 422.4 184.5 423.4 C181.9 424.4 177.4 426.1 174.5 427.1 C171.6 428.1 166.1 430.1 162.3 431.4 C158.6 432.8 151.9 435.2 147.5 436.7 C143.1 438.2 137.8 440.1 135.7 440.9 C133.6 441.7 129.1 443.4 125.8 444.5 C122.5 445.7 117.3 447.6 114.3 448.9 C111.3 450.1 105.9 452.2 102.3 453.7 C98.8 455.1 94.5 456.9 92.8 457.7 C91.2 458.4 88.6 459.6 87.2 460.3 C69.8 468.3 54.4 477.0 42.8 485.3 C39.5 487.7 31.7 494.3 31.7 494.7 C31.7 495.3 32.5 495.4 38.6 495.7 C51.9 496.3 58.5 497.0 66.5 498.5 C85.0 502.0 104.6 510.8 119.7 522.3 C128.1 528.7 136.4 536.2 140.2 540.6 C141.2 541.9 142.3 543.0 142.6 543.0 C142.8 543.0 144.7 540.5 146.7 537.4 C150.4 531.9 151.9 529.9 155.8 525.0 C173.3 503.1 194.6 485.1 221.8 469.3 C226.0 466.9 245.2 457.5 250.5 455.2 C259.7 451.3 274.1 445.7 277.8 444.6 C278.8 444.3 281.0 443.6 282.8 443.0 C297.5 438.3 299.1 438.5 287.2 443.5 C282.5 445.5 275.8 448.6 267.8 452.6 C264.9 454.0 256.8 458.4 250.0 462.3 C225.1 476.5 197.8 499.4 180.3 520.8 C169.0 534.6 157.1 553.8 152.8 565.1 C152.2 566.8 151.4 568.6 151.1 569.2 C150.2 571.2 150.5 571.5 153.7 571.6 C175.2 572.2 195.4 576.1 210.5 582.4 C221.7 587.1 238.1 596.8 246.2 603.6 C247.5 604.6 249.2 606.1 250.1 606.8 C252.0 608.3 252.1 608.8 250.6 608.5 C250.0 608.4 247.6 608.2 245.4 608.0 C243.1 607.8 240.2 607.4 238.9 607.1 C237.6 606.8 235.5 606.6 234.2 606.5 L231.9 606.5 L230.0 609.0 C228.9 610.4 226.1 614.1 223.7 617.2 C221.3 620.3 217.3 625.5 214.8 628.8 C212.4 632.1 209.2 636.3 207.7 638.2 C206.3 640.0 203.2 644.0 200.8 647.1 C198.4 650.3 194.6 655.3 192.3 658.3 C182.3 671.2 167.8 690.6 163.8 696.3 C161.4 699.7 158.0 704.5 156.3 707.0 C151.1 714.3 142.6 726.6 140.4 729.8 C139.3 731.5 137.5 734.2 136.4 735.8 C133.4 740.1 133.3 739.9 139.8 742.5 C145.6 744.9 149.0 746.6 149.0 747.2 C149.0 747.4 148.3 748.6 147.4 749.8 C146.5 750.9 145.4 752.6 144.8 753.4 C143.9 754.7 143.5 755.0 142.3 755.2 C137.0 756.0 130.7 762.0 123.5 773.1 C122.2 775.0 120.8 777.2 120.2 778.0 C117.8 781.5 113.3 788.4 113.1 788.8 C113.0 789.1 113.5 789.7 114.2 790.2 C116.0 791.6 126.8 799.3 130.9 802.2 C132.8 803.4 135.7 805.4 137.3 806.6 C139.0 807.7 140.6 808.7 141.0 808.7 C141.4 808.7 142.5 807.5 144.3 805.2 C146.1 802.8 147.2 801.8 147.5 801.9 C147.8 802.0 149.5 804.1 151.4 806.6 C159.8 817.8 166.2 825.7 167.4 826.3 C167.7 826.5 169.7 826.8 171.7 827.0 C173.7 827.2 176.9 827.5 178.6 827.7 C180.4 827.8 182.8 828.1 184.0 828.1 C187.5 828.3 230.6 828.0 233.5 827.7 Z M403.5 390.6 C401.8 390.5 398.9 390.2 397.0 390.0 C393.7 389.7 386.7 388.9 374.7 387.3 C361.5 385.6 343.6 381.9 331.7 378.5 C330.8 378.3 328.9 377.7 327.4 377.3 C325.3 376.7 324.5 376.3 324.3 375.8 C324.2 375.5 323.7 371.7 323.3 367.5 C322.2 355.1 323.2 332.2 325.8 310.7 C326.2 307.7 326.9 304.8 327.0 306.2 C327.0 306.3 327.1 313.8 327.1 322.8 C327.2 339.1 327.3 340.2 328.7 351.2 C329.3 356.1 331.5 368.1 332.0 369.0 C332.3 369.6 335.7 370.9 345.5 374.0 C349.0 375.1 353.8 376.6 356.2 377.3 C365.3 380.2 370.8 381.7 382.2 384.5 C383.3 384.8 386.6 385.4 389.5 386.0 C392.4 386.5 395.7 387.2 396.8 387.4 C397.9 387.6 399.5 387.9 400.3 388.0 C402.2 388.3 411.5 389.9 412.8 390.2 C413.3 390.3 413.6 390.5 413.5 390.7 C413.3 391.1 407.7 391.0 403.5 390.6 Z M402.3 141.3 C400.7 141.1 400.3 140.9 399.2 139.6 C397.5 137.7 394.9 133.7 395.1 133.4 C395.4 133.2 401.6 135.1 403.5 136.1 C405.4 137.0 409.7 140.4 409.6 140.8 C409.3 141.6 405.8 141.8 402.3 141.3 Z"/></g></svg><path fill="#e5484d" d="M106.4 14.8 L192.6 13.9 L193.5 40.9 L105.5 41.8 Z"/><path fill="#e4e2dd" transform="translate(16.0 36.2) rotate(0.1)" d="M7.4 -0.0 L1.6 0.0 L1.3 -20.7 L6.7 -21.0 L8.6 -20.8 L10.2 -20.3 L11.3 -19.6 L12.3 -18.4 L12.9 -16.9 L13.2 -15.2 L12.9 -13.6 L12.1 -12.0 L11.1 -10.9 L12.3 -9.4 L13.1 -7.7 L13.3 -5.8 L13.2 -4.0 L12.7 -2.7 L11.6 -1.6 L10.4 -0.6 L9.0 -0.1 Z M5.5 -17.2 L5.5 -12.5 L7.1 -12.3 L8.5 -13.0 L8.8 -14.0 L8.9 -15.9 L8.2 -16.8 L7.1 -17.4 Z M9.2 -6.4 L8.9 -7.9 L8.2 -9.0 L5.6 -9.4 L5.5 -3.8 L7.1 -3.6 L8.4 -4.2 Z"/><path fill="#e4e2dd" transform="translate(31.4 36.6) rotate(0.2)" d="M1.2 -0.4 L1.3 -20.6 L5.1 -21.1 L5.5 -3.7 L11.9 -3.6 L12.4 -0.4 Z"/><path fill="#e4e2dd" transform="translate(45.6 37.4) rotate(-1.0)" d="M0.9 -5.8 L1.0 -15.2 L1.2 -16.9 L1.7 -18.4 L2.7 -19.6 L4.0 -20.4 L5.3 -21.2 L7.1 -21.3 L8.7 -21.0 L10.3 -20.4 L11.6 -19.7 L12.3 -18.5 L13.1 -17.1 L13.1 -15.4 L13.1 -5.8 L13.0 -4.1 L12.4 -2.5 L11.4 -1.3 L10.3 -0.5 L8.8 0.1 L7.1 0.2 L5.3 0.0 L3.9 -0.4 L2.7 -1.5 L1.7 -2.5 L1.2 -4.0 Z M8.9 -5.6 L9.0 -15.6 L8.5 -16.8 L7.5 -17.6 L6.0 -17.3 L5.4 -16.3 L5.2 -5.4 L5.7 -4.2 L6.6 -3.5 L8.0 -3.7 Z"/><path fill="#e4e2dd" transform="translate(61.1 35.5) rotate(0.8)" d="M4.7 -0.3 L0.7 -20.7 L4.6 -20.9 L6.8 -9.9 L8.5 -20.6 L11.9 -20.9 L14.1 -9.9 L15.9 -20.6 L19.7 -21.0 L16.2 -0.4 L12.6 0.0 L10.4 -11.4 L8.8 -0.3 Z"/><path fill="#e4e2dd" transform="translate(83.1 36.3) rotate(-0.6)" d="M10.3 -21.0 L13.8 -20.9 L14.2 -0.4 L9.9 -0.0 L5.6 -12.0 L5.5 -0.4 L1.6 0.0 L1.4 -20.6 L5.5 -21.1 L9.7 -9.1 Z"/><path fill="#e4e2dd" transform="translate(111.5 36.5) rotate(-0.8)" d="M1.1 -5.7 L1.0 -15.5 L1.3 -17.1 L1.8 -18.4 L2.7 -19.7 L3.8 -20.6 L5.2 -21.1 L6.9 -21.2 L8.7 -21.1 L10.0 -20.6 L11.5 -19.7 L12.3 -18.4 L12.7 -17.0 L13.1 -15.3 L9.0 -14.5 L8.7 -15.9 L8.3 -17.1 L7.3 -17.5 L6.0 -17.3 L5.4 -16.2 L5.2 -5.4 L5.7 -4.0 L6.6 -3.4 L8.0 -3.6 L8.6 -4.4 L8.8 -6.1 L12.7 -6.4 L12.9 -4.8 L12.7 -3.3 L11.8 -2.0 L10.7 -0.8 L9.5 -0.3 L7.9 0.1 L6.2 0.1 L4.6 -0.3 L3.2 -0.9 L2.1 -1.8 L1.4 -3.2 Z"/><path fill="#e4e2dd" transform="translate(126.7 37.5) rotate(-1.0)" d="M1.0 -5.7 L0.9 -15.2 L1.3 -16.9 L1.7 -18.5 L2.6 -19.7 L3.8 -20.5 L5.3 -21.0 L7.1 -21.3 L8.7 -21.1 L10.2 -20.5 L11.4 -19.7 L12.5 -18.4 L13.1 -16.9 L13.2 -15.4 L13.1 -5.8 L13.0 -4.0 L12.4 -2.7 L11.5 -1.4 L10.2 -0.5 L8.8 0.0 L7.1 0.3 L5.4 0.0 L3.8 -0.5 L2.6 -1.4 L1.7 -2.6 L1.1 -4.0 Z M9.0 -5.5 L9.0 -15.4 L8.5 -16.9 L7.6 -17.5 L6.1 -17.3 L5.3 -16.4 L5.3 -5.4 L5.6 -4.2 L6.5 -3.4 L8.0 -3.6 Z"/><path fill="#e4e2dd" transform="translate(142.3 37.1) rotate(-0.3)" d="M4.9 -0.3 L0.8 -20.6 L4.9 -21.0 L7.4 -7.4 L9.5 -20.6 L13.7 -21.0 L9.6 -0.3 Z"/><path fill="#e4e2dd" transform="translate(158.3 35.7) rotate(0.0)" d="M11.9 -17.4 L5.7 -17.4 L5.6 -12.5 L9.3 -12.4 L9.6 -9.1 L5.8 -8.8 L5.5 -3.8 L12.0 -3.6 L12.4 -0.3 L1.7 -0.1 L1.4 -20.6 L12.0 -20.9 Z"/><path fill="#e4e2dd" transform="translate(172.8 35.6) rotate(-0.2)" d="M9.3 -0.3 L6.8 -8.7 L5.5 -0.3 L1.8 -0.0 L1.3 -20.6 L7.8 -21.0 L9.3 -20.8 L10.6 -20.2 L11.7 -19.2 L12.7 -17.9 L13.2 -16.5 L13.5 -14.6 L13.1 -12.9 L12.8 -11.5 L11.9 -10.3 L10.9 -9.5 L13.4 -0.4 Z M5.6 -17.3 L5.6 -12.1 L7.0 -11.9 L8.4 -12.4 L9.0 -13.5 L9.2 -15.1 L8.8 -16.5 L8.0 -17.3 Z"/></svg>
`;
// ===== js/27-startintro.js =====
// §STARTINTRO Start-Intro „Scheinwerfer“ (Manuel 24.12., Mockup dev/design/startintro/scheinwerfer.html):
// beim Kaltstart sucht ein Scheinwerfer im Dunkeln, findet die Fußspur, folgt ihr zum Agenten, Blitz, COVER knallt drauf.
// Danach: erster Start → Willkommen (Logo bleibt an seiner Stelle), sonst → Schriftzug morpht ins Kopfleisten-Logo und der
// Startbildschirm baut sich auf (body.sib). Antippen überspringt. Nur auf /probe/ „Neu“ (siOn = LS.si==='1').
// Koordinaten wie im Mockup: Bühne 390×844 mit Logo bei (35,242), Breite 320; die Bühne wird auf das echte Logo skaliert.
function siOn(){return LS.si!=='0'}   // live seit 24.12. (Manuels Wort); LS.si='0' = ohne Intro (/probe/ „Heute“)
var SI=null;   // var/function: der Start (§BOOT, js/25) ruft siBoot schon vor dieser Datei auf
const SIN=['bar','b0','b1','b2','b3','b4','c0','c1','c2','c3','c4'];
function siSvg(t,names,cls){const d=new DOMParser().parseFromString(t,'image/svg+xml').documentElement;
  const kids=[...d.children].filter(k=>k.tagName!=='defs');if(kids.length!==names.length)throw new Error('Logo-Teile '+kids.length);
  kids.forEach((k,i)=>{const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('class',cls+' '+names[i]);k.replaceWith(g);g.appendChild(k)});
  d.removeAttribute('width');d.removeAttribute('height');return d.outerHTML}
// Beim Laden (§BOOT): Intro oder direkt Willkommen
function siBoot(){if(siWant())siStart(!(LS.inS||LS.n||LS.c||LS.welS||LINKC));else welChk()}
// Darf das Intro laufen? Kaltstart ohne Wiedereinstieg, Einladungslink oder Statistik; Bewegung nicht reduziert.
function siWant(){return siOn()&&!LS.c&&!LINKC&&!G&&!RV&&!/[?&]statistik/.test(location.search)&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&(!window.__T||window.__SI)}
function siStart(wel){if(SI)return;const T0=performance.now();
  let lg,hd;try{lg=siSvg(SI_LG,['bar','b0','b1','b2','b3','b4','c0','c1','c2','c3','c4','s0','s1','s2','s3','s4','s5','s6','ag'],'p');
    if(!wel)hd=siSvg(SI_HD,['bg'].concat(SIN),'h')}catch(e){if(wel)welChk();return}
  if(wel){welChk();const w=$('wel');if(!w)wel=false;else w.classList.add('si')}
  const e=document.createElement('div');e.id='si';e.className=wel?'a':'b';e.setAttribute('aria-hidden','true');
  e.innerHTML=`<div class=sist><div class=silg>${lg}</div><i class=sisp></i></div><i class=sifl></i>${hd?`<div class=sihd>${hd}</div>`:''}`;
  document.body.appendChild(e);SI={e,wel,t:[]};
  // Logo dorthin, wo es danach steht (Willkommen: genau auf das Bild; sonst gleiche Größe, mittig)
  let W=Math.min(330,innerWidth*.82),L=(innerWidth-W)/2,Tp=innerHeight*.287;
  const im=wel&&document.querySelector('#wel .lgs');if(im){const r=im.getBoundingClientRect();if(r.width){W=r.width;L=r.left;Tp=r.top}}
  const k=W/320,st=e.querySelector('.sist');st.style.transform=`translate(${L-35*k}px,${Tp-242*k}px) scale(${k})`;
  e.addEventListener('pointerdown',()=>siEnd(),{once:true});
  requestAnimationFrame(()=>e.classList.add('go'));
  const at=(s,f)=>SI.t.push(setTimeout(f,s*1000));
  at(5.1,()=>hap('seen'));at(5.45,()=>hap('ok'));
  if(wel)at(6.2,()=>{$('wel')&&$('wel').classList.add('sig');e.classList.add('fade');at(.5,()=>siEnd(1))});
  else{at(6.35,()=>siMorph(e));at(6.95,()=>{e.classList.add('clr');document.body.classList.add('sib')});at(8.1,()=>siEnd(1))}}
// Schriftzug → Kopfleiste: jedes Teil gleitet und schrumpft auf sein Gegenstück im Kopfleisten-Logo (#top .bar.logo, Hintergrundbild)
function siMorph(e){const b=document.querySelector('#top .bar.logo'),H=e.querySelector('.sihd'),S=e.querySelector('.silg svg');if(!b||!H||!S)return;
  const r=b.getBoundingClientRect();H.style.left=r.left+'px';H.style.top=r.top+'px';H.style.height=r.height+'px';H.style.width=(r.height*330/52)+'px';
  const k=S.getBoundingClientRect().width/648;
  SIN.forEach((n,i)=>{const a=S.querySelector('.p.'+n),h=H.querySelector('.h.'+n);if(!a||!h)return;
    const ra=a.getBoundingClientRect(),rh=h.getBoundingClientRect(),sx=rh.width/ra.width,sy=rh.height/ra.height,sc=n==='bar'?[sx,sy]:[sy,sy];
    a.style.transformOrigin='0 0';a.style.transformBox='fill-box';
    a.animate([{transform:'none'},{transform:`translate(${(rh.left-ra.left)/k}px,${(rh.top-ra.top)/k}px) scale(${sc[0]},${sc[1]})`}],
      {duration:650,delay:n[0]==='b'&&n!=='bar'?(i-1)*14:70,easing:'cubic-bezier(.6,0,.25,1)',fill:'forwards'})})}
// Ende (fertig oder übersprungen): Overlay weg, Willkommen ohne Sonderzustand
function siEnd(done){if(!SI)return;const {e,t}=SI;SI=null;t.forEach(clearTimeout);
  const w=$('wel');if(w)w.classList.add('sig');   // Klassen bleiben: entfernen würde welIn neu starten (Logo erschiene ein zweites Mal)
  if(done){e.remove()}else{e.classList.add('fade');setTimeout(()=>e.remove(),460)}
  setTimeout(()=>document.body.classList.remove('sib'),1300);if(!w)setTimeout(()=>{try{apChk()}catch(x){}},500)}
// ===== js/25-start.js =====
// §BOOT Anmeldung, Wiedereinstieg
(TEST?firebase.auth().setPersistence(firebase.auth.Auth.Persistence.SESSION):Promise.resolve()).then(()=>firebase.auth().signInAnonymously()).then(u=>{uid=u.user.uid;
  if(/[?&]statistik/.test(location.search))stPage();
  if(LS.c){appReady(()=>{});startGPS();join(LS.c)}else panel()}).catch(e=>{$('dock').innerHTML='<h2>Anmeldefehler</h2>'+esc(e.message)});
panel();siBoot();apChk();setTimeout(updCheck,1500);ksBadge();
setInterval(()=>{if(G&&G.status==='lobby')panel()},3000);
// ===== js/26-belohnung.js =====
// §BELOHNUNG Belohnende Momente (Manuel 23.12.: cleaner, „more satisfying“ wie in Games; keine Töne, nur Vibration + Animation).
// Live seit 23.12. (Manuels Abnahme auf /probe/). Mit LS.fxn='0' läuft der alte Stand (Umschalter „Heute / Neu“ auf /probe/ zum Vergleichen).
// Vibrationssprache HAP: wenige feste Muster, ohne Hinschauen unterscheidbar. App ab v0.4.1 nutzt die eingebauten Effekte
// (BlownNative.haptic), sonst navigator.vibrate (Motor an/aus); iPhone-Browser kann nicht vibrieren. Solange ein Moment vibriert,
// sperrt vibLock die alten Muster (vib() in §STATE), damit nichts doppelt brummt.
// Momente (Einstieg rwMsg aus msg(), rwSync aus dem Dock, rwEnd aus resSync, rwAlarm/rwFix aus §FANG, rwWatch im Halbsekundentakt):
//   Aufgabe erledigt = lila Stempel · neuer Bonus = Karte dreht sich auf und fliegt ins Dock · Ping = Radar-Wisch (Hider: zwei harte Klopfer)
//   Zone schrumpft = Warnbrummen (außerhalb stärker) + Kreis federt (rwEase in zNow) · Fang-Alarm = Wackeln + Dreifachstoß
//   eigener Fang (Hunter) = roter Stempel · Festgesetzt = Fadenkreuz-Ringe + stotterndes Vibrieren · Rundenende = Stempel je Modus
const fxOn=()=>LS.fxn!=='0';   // live seit 23.12.; LS.fxn='0' = alter Stand (Umschalter „Heute“ auf /probe/)
// Schritte [Effekt oder Muster „ms,stärke,…“ (Vibration/Pause abwechselnd), Verzögerung ms]; dazu Ersatz für navigator.vibrate
const HAP={tap:[[['tick',0]],[12]],
  ok:[[['heavy',0],['click',120]],[45,90,30]],                                  // Stempel: schwer – leicht („tak-tak“)
  bonus:[[['tick',0],['tick',90],['heavy',190]],[15,70,15,70,45]],             // drei steigende Schläge
  ping:[[['tick',0],['tick',110]],[12,100,12]],                                 // Ping gesehen (Hunter): zwei leichte Ticks
  seen:[[['heavy',0],['heavy',150]],[60,90,60]],                                // selbst gepingt (Hider): zwei harte Klopfer
  warn:[[['220,140',0]],[220]],                                                 // Zone schrumpft: mittleres Brummen
  warn2:[[['220,230,100,0,220,230',0]],[220,100,220]],                          // … und du stehst danach draußen
  alarm:[[['90,255,60,0,90,255,60,0,90,255,350,0,90,255,60,0,90,255,60,0,90,255',0]],[90,60,90,60,90,350,90,60,90,60,90]],  // Fang-Alarm: zweimal Dreifachstoß
  fix:[[['60,255,40,0,50,180,40,0,70,255,40,0,40,160',0]],[60,40,50,40,70,40,40]],                                          // Festgesetzt: stotternd, jede Sekunde
  win:[[['heavy',0],['heavy',140],['260,150',300]],[45,95,45,140,260]],        // zwei Schläge, dann langes Ausklingen
  lose:[[['420,90',0]],[420]],
  use:[[['tick',0],['tick',70],['160,255',150]],[12,55,12,80,160]],             // Bonus eingesetzt: kurz anlaufen, dann ein satter Stoß
  cuff:[[['click',0],['heavy',260]],[25,235,55]]};                             // Handschellen: klick – KLACK                                                // ein langes, dumpfes Brummen
function hap(k){const h=HAP[k];if(!h)return false;let nb=null;try{nb=NB&&NB.haptic?NB:null}catch(e){}
  vibLock=Date.now()+h[1].reduce((a,b)=>a+b,0)+300;
  if(nb){h[0].forEach(([x,d])=>setTimeout(()=>{try{nb.haptic(x)}catch(e){}},d));return true}
  try{return !!(navigator.vibrate&&navigator.vibrate(h[1]))}catch(e){return false}}
// Warteschlange: große Momente laufen nacheinander (Stempel, dann Karte), nie übereinander
let rwQ=Promise.resolve();const rwAdd=f=>{rwQ=rwQ.then(()=>new Promise(r=>{try{f(r)}catch(e){r()}}))};
const rwMot=()=>!ANR();
function rwEl(cls,html){const e=document.createElement('div');e.className=cls;e.innerHTML=html;document.body.appendChild(e);return e}

// Einstieg aus msg(): Art + Wortlaut entscheiden, welcher Moment läuft
function rwMsg(a,m,s){if(!fxOn()||s==='f'||s==='p')return;
  if(a==='aufgabe')return rwTask(m);
  if(a==='ping'&&/^📡 (Extra-)?Ping!/.test(m))return rwPing();
  if(/^Zone schrumpft/.test(m))return rwZone()}

// Aufgabe erledigt: Stempel in Aufgaben-Lila knallt auf die Karte (Vibration im Moment des Aufschlags)
const RWT=[[/^(Aufgabe erledigt|Dossier abgelegt|Dossier geöffnet|Datenträger|Meeting erfolgreich)/,'Erledigt'],[/^Eingecheckt/,'Eingecheckt'],[/^Evakuiert/,'In Sicherheit']];
function rwTask(text){const w=RWT.find(x=>x[0].test(text));if(!w)return;rwStamp(w[1],text.split(':')[0],'','ok')}
function rwStamp(t,sub,cls,hk){
  (window.__RW=window.__RW||[]).push(t);   // Tests: Mitschnitt der Stempel
  rwAdd(done=>{const e=rwEl('rwst'+(cls?' '+cls:''),`<b>${t}</b>${sub?`<small>${esc(sub)}</small>`:''}`);
    if(!rwMot()){hap(hk);setTimeout(()=>{e.remove();done()},900);return}
    requestAnimationFrame(()=>e.classList.add('in'));setTimeout(()=>hap(hk),150);
    setTimeout(()=>e.classList.add('out'),1050);setTimeout(()=>{e.remove();done()},1350)})}

// Neuer Bonus: sobald im Dock ein Bonus-Symbol mehr auftaucht als bisher (gezählt je Fenster-Schlüssel), dreht sich eine Karte auf und fliegt an seinen Platz
const rwCnt={};let rwInit=false;
function rwSync(){const d=$('dock');if(!d)return;const bs=[...d.querySelectorAll('.bn')],c={};
  bs.forEach(b=>{const g_=((b.getAttribute('onclick')||'').match(/gdShow\('([^']*)'/)||[])[1];if(nkOn()&&g_==='tl')return;const k=(code||'')+'|'+g_;(c[k]=c[k]||[]).push(b)});
  const on=rwInit&&fxOn();rwInit=true;if(on){try{rwWatch()}catch(e){}try{if(G)mtDone(G)}catch(e){}}   // erst der Fang- bzw. Meeting-Stempel, dann die Bonus-Karte
  Object.entries(c).forEach(([k,a])=>{const n=rwCnt[k]||0;if(a.length>n){rwCnt[k]=a.length;if(on){const b=a[a.length-1];if(k.endsWith('|hk:time'))rwHalf();rwBonus(b.getAttribute('aria-label'),b.innerHTML.split('<i')[0],nkOn()&&k.endsWith('|hh'))}}});   // hh = Terminal der Hunter: Aufgabe, kein Bonus
  if(nkOn())try{rwNeu(on)}catch(e){}}
// Neue eigene Aufgabe (Hider): dieselbe Karte wie beim Bonus, in Lila; fliegt an den Aufgaben-Knopf im Dock. Jede Aufgabe einmal je Runde (nach dem Laden still gemerkt)
const rwTn=new Set();let rwTk=null;
function rwNeu(on){const g=G,t=now(),m=P()[uid];if(!g||g.status!=='running'||!m||m.role!=='hider'||m.state!=='alive')return;const k=code+'_'+(g.rn||0),neu=rwTk!==k;rwTk=k;
  const l=gTasks(g,t).filter(x=>!x.done).map(x=>[x.id,x.n.replace(/ ·.*$/,''),x.i]),H=hkSt(g,t);if(H&&H.seen&&(H.open||H.run))l.push(['hk','Terminal','hack']);
  l.forEach(([id,n,i])=>{const q=k+id+'_'+((g.tasks||{})[id]||{}).t0;if(rwTn.has(q))return;rwTn.add(q);if(on&&!neu)rwBonus(n,ic(i),true)})}
// Zeitbonus der Hunter: erst der Grund („Halbzeit“ bzw. „Minute n“), dann die Karte (Manuel 23.12.)
function rwHalf(){const g=G||{},s=g.s||{},h=s.hbT||0,half=Math.abs(h*2-(s.dur||0))<=2;rwStamp(half?'Halbzeit':'Minute '+h,'Zeitbonus für die '+HNP(g),'rwblue','ok')}
function rwBonus(name,icon,tk){   // tk = Aufgabe statt Bonus
  const nm=name==='Neuer Bonus'?'Bonus wählen':name;   // Hunter-Bonus nach einem Fang: Wahl folgt im Blatt
  const zl=()=>{const a=[...document.querySelectorAll('#dock .bn')];return a.find(b=>b.getAttribute('aria-label')===name)||(tk?document.querySelector('#dock .two .btn,#dock .btn.t')||a.find(b=>/gdShow\('(tl|hh)'/.test(b.getAttribute('onclick')||'')):undefined)};
  {const b=zl();if(b)b.classList.add('rwh')}   // Platz schon frei halten, solange ein Stempel davor läuft
  rwAdd(done=>{const e=rwEl('rwcd'+(tk?' tk':''),`<div class=rwcf><span class=rwi>${icon}</span><small>${tk?'Neue Aufgabe':'Neuer Bonus'}</small><b>${esc(nm)}</b></div>`);
    const tgt=zl;(window.__RWK=window.__RWK||[]).push([tk?'aufgabe':'bonus',nm]);   // Tests: Mitschnitt der Karten
    const t0=tgt();if(t0)t0.classList.add('rwh');
    if(!rwMot()){hap('bonus');setTimeout(()=>{e.remove();const t=tgt();t&&t.classList.remove('rwh');done()},1100);return}
    requestAnimationFrame(()=>e.classList.add('in'));setTimeout(()=>hap('bonus'),180);
    setTimeout(()=>{const t=tgt(),c=e.firstElementChild;if(!t){e.classList.add('out');setTimeout(()=>{e.remove();done()},300);return}
      c.style.animation='none';c.style.opacity='1';c.style.transform='none';void c.offsetWidth;
      const a=c.getBoundingClientRect(),b=t.getBoundingClientRect(),s=Math.max(.12,b.width/a.width);
      c.style.transition='transform .42s cubic-bezier(.55,0,.75,.35),opacity .42s ease-in';
      c.style.transform=`translate(${b.left+b.width/2-(a.left+a.width/2)}px,${b.top+b.height/2-(a.top+a.height/2)}px) scale(${s})`;c.style.opacity='.2';e.classList.add('fly');
      setTimeout(()=>{e.remove();const t2=tgt();if(t2){t2.classList.remove('rwh');t2.classList.add('rwpop');setTimeout(()=>t2.classList.remove('rwpop'),450)}hap('tap');done()},420)},1300)})}
new MutationObserver(()=>{try{rwSync()}catch(e){}}).observe($('dock'),{childList:true,subtree:true});

// Ping: Hunter/Zuschauer sehen einen Radar-Wisch von der Zonenmitte über die Karte (zwei Ticks); Hider spüren nur zwei harte Klopfer
function rwPing(){const m=P()[uid]||{},hi=m.role==='hider';hap(hi?'seen':'ping');if(hi||!rwMot()||!G||!G.c)return;   // Radar nur für die, die orten (Manuel 23.12.)
  let p;try{p=map.latLngToContainerPoint([G.c.lat,G.c.lng])}catch(e){return}const mr=$('map').getBoundingClientRect();
  const e=rwEl('rwsw','');e.style.left=(mr.left+p.x)+'px';e.style.top=(mr.top+p.y)+'px';requestAnimationFrame(()=>e.classList.add('in'));setTimeout(()=>e.remove(),1100)}

// Zone schrumpft: Warnbrummen, stärker wenn man danach außerhalb steht; der Kreis federt beim Zusammenziehen (zNow nutzt rwEase)
function rwZone(){const m=P()[uid]||{};let out=false;try{out=m.role==='hider'&&m.state==='alive'&&pos&&G&&D(pos,G.c)>Rad(G,now())}catch(e){}hap(out?'warn2':'warn')}
// Gummiband: zieht über das Ziel hinaus und schwingt zurück
const rwEase=q=>{const c1=1.4,c3=c1+1;return 1+c3*Math.pow(q-1,3)+c1*Math.pow(q-1,2)};

// Fang-Alarm (Hider): Fenster wackelt beim Erscheinen, Dreifachstoß zweimal (aus faSync)
function rwAlarm(e){hap('alarm');if(!rwMot()||!e)return;const b=e.querySelector('.fb');if(!b)return;b.classList.remove('rwsh');void b.offsetWidth;b.classList.add('rwsh')}
// Festgesetzt (Hider): Fadenkreuz-Ringe ziehen sich um den Countdown zusammen (aus fsOv), Vibration stotternd im Sekundentakt (fsAlarm → hap('fix'))
function rwFix(e){if(e&&rwMot())e.classList.add('rwfz')}

// Eigener Fang (Hunter): roter Stempel „Gefangen“, sobald die Fangmeldung bestätigt ist (aus den Daten, nicht aus Meldungen)
const rwCaught=new Set();let rwW0=false;
function rwWatch(){if(typeof G==='undefined'||!G||G.status!=='running'){rwW0=false;return}
  const cs=Object.entries(G.catches||{}).filter(([h,c])=>c&&c.status==='done'&&c.hunter===uid).map(([h,c])=>h+'_'+c.t);
  if(!rwW0||!fxOn()){cs.forEach(k=>rwCaught.add(k));rwW0=true;return}
  cs.forEach(k=>{if(rwCaught.has(k))return;rwCaught.add(k);const h=k.split('_')[0],q=P()[h]||{};if(klOn()&&!zmb(G))return rwCuff(h,q.name||'');rwStamp(zmb(G)?'Infiziert':'Gefangen',q.name||'','rwred','ok')})}
setInterval(()=>{try{rwWatch()}catch(e){}},500);

// Rundenende: Stempel zwischen Titel und eigener Zeile (nur beim ersten Erscheinen), je Modus eigener Text
function rwEnd(b,r){if(!fxOn()||!b||!r||!r.w)return;const m=P()[uid]||{};if(!(m.role==='hider'||m.role==='hunter'))return;let win,t,cls='';
  if(r.m==='bounty'&&r.mu){win=m.role==='hider'?r.w==='hider':r.w!=='hider'&&/Ihr habt gewonnen/.test(b.textContent);t=m.role==='hider'?(win?'Mission erfüllt':'Aufgeflogen'):(win?'Kopfgeld kassiert':'Leer ausgegangen')}
  else if(r.m==='bounty'){win=/Du hast gewonnen/.test(b.textContent);t=win?'Kopfgeld kassiert':'Leer ausgegangen'}
  else if(r.m==='zombie'){const zb=m.role==='hunter';win=zb?r.w==='hunter':r.mu?r.w==='hider':m.state==='alive';t=zb?(win?'Alle infiziert':'Entkommen lassen'):(win?'Überlebt':'Infiziert');if(r.sa)t=zw(t);else if(zb&&win)cls=' zmb'}
  else{win=m.role==='hunter'?r.w==='hunter':(r.w==='hider'&&(m.state==='alive'||m.state==='safe'));t=win?'Mission erfüllt':'Aufgeflogen'}
  const s=document.createElement('div');s.className='rwend'+(win?' win':'')+cls;s.innerHTML=`<b>${t}</b>`;
  const h=b.querySelector('h2')||b.firstElementChild;(h&&h.parentElement||b).insertBefore(s,h&&h.nextSibling);
  if(!rwMot()){hap(win?'win':'lose');return}
  setTimeout(()=>{s.classList.add('in');setTimeout(()=>hap(win?'win':'lose'),160)},450)}

// Bonus eingesetzt (Manuel 24.12., nur klOn): das Symbol wächst aus dem Blatt, eine Druckwelle in Bonus-Blau, „Eingesetzt“; Vibration „use“.
// Einstieg: die Einsetz-Funktionen werden umhüllt; der Moment läuft erst, wenn der Einsatz wirklich gespeichert ist (Prüfung bis 3 s).
function rwUse(name,icon){(window.__RW=window.__RW||[]).push('Eingesetzt');
  rwAdd(done=>{const e=rwEl('rwus',`<div class=rwuc><span class=rwui>${icon}</span><small>Eingesetzt</small><b>${esc(name)}</b></div><i class=rwuw></i><i class=rwuw></i>`);
    if(!rwMot()){hap('use');setTimeout(()=>{e.remove();done()},900);return}
    requestAnimationFrame(()=>e.classList.add('in'));setTimeout(()=>hap('use'),120);
    setTimeout(()=>e.classList.add('out'),1150);setTimeout(()=>{e.remove();done()},1450)})}
// Symbol und Name aus dem Blattkopf: svg.ic (nicht das Hunter-Dreieck svg.t davor) und h2 (Manuel 25.12.: Live-Standort zeigte schwarzes Dreieck ohne Namen)
(function(){const sheet=()=>{const h=document.querySelector('#gd.on .hd2');if(!h)return null;const s=h.querySelector('svg.ic')||h.querySelector('svg'),t=h.querySelector('h2')||h;return[(t.textContent||'').trim(),s?s.outerHTML:'']};
  const W={useImm:a=>()=>!!((P()[uid]||{}).used||{})[a[0]],useRadar:a=>()=>!!((P()[uid]||{}).used||{})[a[0]],useBm:a=>()=>!!((P()[uid]||{}).used||{})[a[0]],
    hbUse:a=>{const i=hbMine(G)[a[0]];return i&&i.k!=='live'?()=>!!(hbMine(G)[a[0]]||{}).u:null},
    hbLiveGo:()=>{const id=hbLive;return id?()=>!!(hbMine(G)[id]||{}).u:null},hkCmUse:()=>{const g=G;return()=>hkHolder(g)!==uid||!!(G.tasks&&G.tasks.hk&&G.tasks.hk.cm)}};
  Object.keys(W).forEach(n=>{const f=window[n];if(typeof f!=='function')return;
    window[n]=function(...a){let ok=null,nm=null;try{if(klOn()&&fxOn()){ok=W[n](a);nm=sheet()}}catch(e){}
      const r=f.apply(this,a);
      if(ok&&nm){let k=0;const iv=setInterval(()=>{let y=false;try{y=ok()}catch(e){}if(y){clearInterval(iv);rwUse(nm[0],nm[1])}else if(++k>15)clearInterval(iv)},200)}
      return r}})})();

// Hunter fängt (Manuel 24.12., nur klOn, nicht Zombie): Handschellen schnappen zu (klick – KLACK) und fliegen an den Fangort auf der Karte,
// wo der Handschellen-Marker kurz aufpulst. Ohne Fangort: sie verblassen in der Mitte.
function rwCuff(h,name){(window.__RW=window.__RW||[]).push('Handschellen');
  rwAdd(done=>{const ring=(cx,cl)=>`<g class="rwcr ${cl}"><circle cx="${cx}" cy="15" r="4.5" pathLength="100"/></g>`;   // gleiche Form wie SV.catch / Fang-Marker
    const e=rwEl('rwcu',`<div class=rwcc><svg viewBox="0 0 24 24" aria-hidden=true><path d="M6 10.5V8h3.5M18 10.5V8h-3.5"/><circle class=rwck cx="12" cy="8" r="1.6"/>${ring(6,'l')}${ring(18,'r')}</svg><b>${esc(name||'Gefangen')}</b><small>Gefangen</small></div>`);
    if(!rwMot()){hap('cuff');setTimeout(()=>{e.remove();done()},1000);return}
    requestAnimationFrame(()=>e.classList.add('in'));setTimeout(()=>hap('cuff'),330);
    setTimeout(()=>{const c=e.firstElementChild,cs=(G.catches||{})[h]||{};let tx=null;
      try{if(cs.lat&&map){const p=map.latLngToContainerPoint([cs.lat,cs.lng]),r=$('map').getBoundingClientRect();tx=[r.left+p.x,r.top+p.y]}}catch(x){}
      if(!tx||tx[1]<0||tx[1]>innerHeight){e.classList.add('out');setTimeout(()=>{e.remove();done()},320);return}
      const a=c.getBoundingClientRect();c.style.transition='transform .5s cubic-bezier(.55,0,.75,.35),opacity .5s ease-in';
      c.style.transform=`translate(${tx[0]-(a.left+a.width/2)}px,${tx[1]-(a.top+a.height/2)}px) scale(.16)`;c.style.opacity='.3';e.classList.add('fly');
      setTimeout(()=>{e.remove();const m=document.querySelector('.mkw[data-k="ct'+h+'"], .leaflet-marker-icon.ct'+h);
        rwPulse(tx);done()},520)},1100)})}
function rwPulse(p){const e=rwEl('rwpl','');e.style.left=p[0]+'px';e.style.top=p[1]+'px';setTimeout(()=>e.remove(),900)}
