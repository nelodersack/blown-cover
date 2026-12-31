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
