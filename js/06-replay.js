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

