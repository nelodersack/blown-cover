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
function infAb(g,t,tm){const iv=pgK(g,t).iv;return Object.values(INF).some(x=>x&&x.b==='ab'&&x.u&&x.tm===tm&&t>=x.u&&t<x.u+iv/2)}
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
const infSig=()=>JSON.stringify(INF)+'|'+infNear().map(([n])=>n).join();
