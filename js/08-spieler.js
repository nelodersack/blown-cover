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

