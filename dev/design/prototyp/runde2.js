/* ===== Runde 2: Start, Ende mit Ehrungen, Replay (Handy + PC/Beamer) ===== */
const R2={},RV={t:1290,play:0,sp:60,view:'all',raf:0,last:0,tab:'aw'};
function fitPh(){const ph=$('ph');if(ph.classList.contains('wide')){const sd=innerWidth>=860?340:0,s=Math.min((innerWidth-sd-40)/1280,(innerHeight-30)/720,1);ph.style.zoom=s}else ph.style.zoom=''}
addEventListener('resize',()=>{fitPh();fitMap()});
const LOGO=`<svg viewBox="0 0 60 60" width="34" height="34"><circle cx="30" cy="30" r="27" fill="none" stroke="#e5484d" stroke-width="4"/><circle cx="30" cy="30" r="18" fill="none" stroke="#8e939a" stroke-width="2" stroke-dasharray="4 4"/><circle cx="30" cy="30" r="9" fill="none" stroke="#ff8a1f" stroke-width="4"/><circle cx="30" cy="30" r="3" fill="#ff8a1f"/></svg>`;
const dk=(h,cls='')=>{$('dock').className=cls;$('dock').innerHTML=h};
function clean(){$('rail').innerHTML='';$('rail').className='';$('top').innerHTML='';fullOff()}

/* ---------- Start ---------- */
function startTop(neu){return `<div class="bar lob"><span style="display:flex">${LOGO}</span><div class="nm"><b style="text-transform:uppercase;letter-spacing:.02em">Blown Cover</b></div>
  ${neu?`<button class="chip" style="background:var(--panel2)" data-a="toast" data-k="intro">${ic('info')}Neu hier?</button>`:`<button class="ib" data-a="toast" data-k="intro" aria-label="So geht's" style="position:relative">${ic('info')}<i style="position:absolute;top:8px;right:8px;width:8px;height:8px;border-radius:50%;background:var(--ac)"></i></button><button class="ib" data-a="sheet" data-k="rlist" aria-label="Replays">${ic('play')}</button>`}</div><div id="hint"></div>`}
function startMap(){return `<img src="karte_lobby.jpg" alt="">`+mk(xy([47.0721,15.4417],'lobby'),`<svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="14" fill="#1e7cf033" stroke="#1e7cf0" stroke-width="2"/><circle cx="18" cy="18" r="7" fill="#1e7cf0" stroke="#fff" stroke-width="2.5"/></svg>`)}
R2.start=()=>{clean();$('mw').innerHTML=startMap();$('top').innerHTML=startTop();
  dk(`<label class="fld"><span>Dein Name</span><input placeholder="Name" value="Lena" autocomplete="off"></label>
   <button class="btn" data-a="go" data-k="lhost">${ic('play')} Spiel erstellen</button>
   <div class="two"><input class="code" placeholder="CODE" maxlength="4" autocomplete="off"><button class="btn sec sm" data-a="go" data-k="lgast">Beitreten</button></div>`)};
R2.invite=()=>{clean();$('mw').innerHTML=startMap();$('top').innerHTML=startTop(1);
  dk(`<div class="st"><span class="pv" style="width:30px;height:30px">${shp('h',COL.a,'A')}</span><div class="tx"><b>Anna lädt dich ein</b><span>Lobby K7QF · 5 Spieler warten</span></div></div>
   <label class="fld"><span>Dein Name</span><input placeholder="Name" autocomplete="off"></label>
   <button class="btn" data-a="go" data-k="lgast">Lobby K7QF beitreten</button>
   <button class="lnk" data-a="go" data-k="lhost">Stattdessen eigenes Spiel erstellen</button>`)};
SH.rlist=()=>({t:'Replays',h:[['Nachtfalke','Heute · 60 Min · Hider gewinnen','x'],['Stumme Glocke','Gestern · 30 Min · Hunter gewinnen','h'],['Leiser Rabe','14.12. · 45 Min · Kopfgeld · Falke','h']].map(([n,s,w])=>`<button class="row" data-a="go" data-k="replay" style="width:100%;text-align:left"><span class="pv">${shp(w,w==='x'?COL.l:COL.a,'')}</span><div class="tx"><b>Operation ${n}</b><span>${s}</span></div>${ic('chev')}</button>`).join('')});

/* ---------- Spielverlauf (erfundene Runde, Meter um die Zonenmitte, Minuten) ---------- */
const C0=[47.0717,15.4429],m2l=(dx,dy)=>[C0[0]+dy/111320,C0[1]+dx/(111320*Math.cos(C0[0]*Math.PI/180))];
const TR={a:[[0,-200,150],[6,-100,200],[12,50,180],[18,-60,40],[24,-120,-60],[32,20,-120],[36.3,-40,150],[40,120,-20],[47,150,-150],[54,40,60],[60,-30,100]],
 b:[[0,-180,120],[8,-250,-100],[15,-150,-220],[22,60,-250],[30,180,-120],[38,100,80],[47.5,-80,-170],[55,-10,-40],[60,60,-80]],
 l:[[0,-150,140],[4,-40,30],[10,-60,40],[16,-120,120],[30,-120,125],[36.3,-35,152],[44,60,140],[52,30,30],[60,-20,20]],
 m:[[0,-160,130],[5,150,200],[12,220,100],[20,250,-60],[28,180,-200],[34.7,70,-262],[42,-100,-200],[50,-180,-40],[60,-120,40]],
 t:[[0,-170,140],[3,-300,-50],[10,-280,-150],[20,-200,-250],[30,-60,-280],[40,-100,-200],[47.5,-80,-170],[60,-80,-170]],
 j:[[0,-150,150],[4,100,-100],[12,80,-140],[18,-80,-80],[24,-120,-60],[60,-120,-60]]};
const CAUGHT={j:24,t:47.5},HU=['a','b'],HI=['l','m','t','j'];
function pAt(u,m){const w=TR[u];if(CAUGHT[u]&&m>CAUGHT[u])m=CAUGHT[u];let i=0;while(i<w.length-2&&w[i+1][0]<m)i++;const A=w[i],B=w[i+1],f=Math.max(0,Math.min(1,(m-A[0])/(B[0]-A[0]||1)));return[A[1]+(B[1]-A[1])*f,A[2]+(B[2]-A[2])*f]}
const zR=m=>m<2?500:Math.max(200,500-50*Math.floor((m-2)/8));
const EV=[[2,'play','Hunter starten','grey'],[9,'home','Safehouse ist offen','task',[-110,-150]],[14,'box','Lena legt den Dead Drop ab','task','l'],[17,'meet','Max und Lena treffen sich','task','m'],
 [21,'hack','Max hackt das Terminal','task','m'],[24,'catch','Anna fängt Jana','ac','j'],[36.3,'knapp','Anna 6 m an Lena vorbei','ping','l'],[47.5,'catch','Ben fängt Tom','ac','t'],[60,'flag','Hider gewinnen','ok']];
const EVC={grey:'var(--grey)',task:'var(--task)',ac:'var(--ac)',ping:'var(--ping)',ok:'var(--ok)'};
const FUNK=[[5,'m','x','Ich geh Richtung Stadtpark'],[11.5,'a','h','Ben, nimm du den Süden'],[21.2,'m','x','Terminal ist offen!'],[24.3,'a','h','Jana hab ich'],[35,'t','x','Hunter am Burgring!'],[36.5,'l','x','Puh, das war knapp'],[47.8,'b','h','Tom ist raus'],[58,'l','x','Noch 2 Minuten, haltet durch']];
// Ehrungen: exakt die bestehenden (rvStats)
const SI='viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="ic"';
const AI={hb:`<svg ${SI}><path d="M2 12h6M5 9l3 3-3 3M22 12h-6M19 9l-3 3 3 3"/><path d="M12 7v10" stroke-dasharray="2 2.5"/></svg>`,ma:`<svg ${SI}><circle cx="5" cy="18" r="2"/><circle cx="19" cy="6" r="2"/><path d="M7 18c4 0 3-6 7-6s3-4 3-6"/></svg>`,
 sp:`<svg ${SI}><path d="M13 2L4.5 13.5H11L10 22l8.5-11.5H12z"/></svg>`,st:`<svg ${SI}><path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9"/></svg>`,
 ja:ic('hunter'),gr:`<svg ${SI}><circle cx="12" cy="12" r="8.5" stroke-dasharray="3 2.6"/><circle cx="18" cy="6" r="2.2" fill="currentColor" stroke="none"/></svg>`,fa:ic('clock'),kk:ic('vs'),ws:ic('snatch')};
const nmc=u=>`<i class="cd" style="background:${COL[u]}"></i>${NM[u]}`,tmc=k=>`<i class="cd" style="background:${TEAMS[k].c}"></i>${TEAMS[k].n}`;
const AW=[{k:'hb',t:'Haaresbreite',x:`${nmc('l')} · ${nmc('a')} war nur 6 m entfernt`,v:'6 m',at:36.3},{k:'ma',t:'Marathon',x:`${nmc('m')} · meiste Strecke`,v:'3,1 km'},
 {k:'sp',t:'Sprinter',x:`${nmc('b')} · schnellster Antritt`,v:'14 km/h',at:22.2},{k:'st',t:'Statue',x:`${nmc('l')} · längste Zeit ohne Bewegung`,v:'14 Min',at:16},
 {k:'ja',t:'Jäger',x:`${nmc('a')} und ${nmc('b')} · meiste Fänge`,v:'1'},{k:'gr',t:'Grenzgänger',x:`${nmc('m')} · am nächsten am Zonenrand`,v:'9 m',at:34.7}];
const AWB=[{k:'fa',t:'Schnellste Agentur',x:`${tmc('f')} · erster Fang`,v:'18:40',at:18.7},{k:'kk',t:'Kopf-an-Kopf',x:'Einmal jagten zwei Teams denselben Hider',v:'1',at:31},
 {k:'ws',t:'Vor der Nase weggeschnappt',x:`${nmc('e')} · ${tmc('f')} vor ${tmc('w')}`,v:'1',at:44}];

/* ---------- Ende ---------- */
function endMap(){const v='spiel',M=mpp(v),c=xy(C0,v);let o=`<img src="karte_spiel.jpg" alt=""><svg class="z" width="390" height="844"><circle cx="${c.x}" cy="${c.y}" r="${200/M}" fill="#e5484d" fill-opacity=".07" stroke="#e5484d" stroke-width="2.5"/></svg>`;
  for(const u of [...HU,...HI]){const p=xy(m2l(...pAt(u,60)),v);o+=mk(p,CAUGHT[u]?shp('c',COL[u],u.toUpperCase()):shp(HU.includes(u)?'h':'x',COL[u],u.toUpperCase()))}return o}
function awCards(L){return `<div class="awh"><b>Ehrungen</b><span id="awn">1 / ${L.length}</span></div><div class="awc" id="awc">${L.map(a=>`<div class="aw"><div class="awt"><span class="sq">${AI[a.k]}</span><b>${a.t}</b></div><div class="awv">${a.v}</div><div class="awx">${a.x}</div>${a.at!=null?`<button class="lnk" data-a="rvat" data-k="${a.at}">${ic('play','style="width:14px;height:14px"')} ${mm(a.at*60)} im Replay</button>`:'<span class="lnk" style="opacity:0">–</span>'}</div>`).join('')}</div>`}
function awScroll(){const c=$('awc');if(!c)return;c.addEventListener('scroll',()=>{const i=Math.round(c.scrollLeft/(c.firstElementChild.offsetWidth+10));$('awn').textContent=(i+1)+' / '+c.children.length},{passive:true})}
R2.endx=()=>{clean();$('mw').innerHTML=endMap();dk('','hid');
  full('res',`<div class="rs"><div class="kl">Operation Nachtfalke · <b style="color:var(--ok)">erfolgreich</b></div><h1>Hider gewinnen</h1><p>Du warst bis zum Schluss frei</p>
   <div class="tiles3"><div><small>Hider frei</small><b>2 / 4</b></div><div><small>Fänge</small><b>2</b></div><div><small>Aufgaben</small><b>3 / 4</b></div></div>
   ${awCards(AW)}
   <button class="btn" data-a="go" data-k="replay">${ic('play')} Replay ansehen</button>
   <div class="two"><button class="btn sec" data-a="sheet" data-k="resall">${ic('users')} Alle Spieler</button><button class="btn sec" data-a="go" data-k="start">${ic('exit')} Verlassen</button></div>
   <p class="sub" style="font-size:13px">Anna kann eine neue Runde starten</p></div>`);awScroll()};
R2.endb=()=>{clean();$('mw').innerHTML=endMap();dk('','hid');
  full('res',`<div class="rs"><div class="kl">Kopfgeld Nachtfalke · <b style="color:var(--ok)">erfolgreich</b></div><h1>Falke gewinnt</h1><p>Ihr seid Erste · 2 Fänge</p>
   <div class="rank">${[['f',2,'Anna · Ben'],['w',1,'Clara · David']].map(([k,n,m],i)=>`<div class="row"><b class="rk">${i+1}</b><span class="pv">${shp('h',TEAMS[k].c,'')}</span><div class="tx"><b>${TEAMS[k].n}</b><span>${m}</span></div><b class="rv">${n} ${n===1?'Fang':'Fänge'}</b></div>`).join('')}<div class="row"><b class="rk"></b><span class="pv">${shp('x',COL.l,'')}</span><div class="tx"><b>Hider</b><span>3 von 6 frei</span></div></div></div>
   ${awCards([...AWB,...AW])}
   <button class="btn" data-a="go" data-k="lbhost">${ic('play')} Neue Runde</button>
   <div class="two"><button class="btn sec" data-a="go" data-k="replay">${ic('play')} Replay</button><button class="btn sec" data-a="go" data-k="start">${ic('exit')} Verlassen</button></div></div>`);awScroll()};
SH.resall=()=>({t:'Alle Spieler',h:`<div class="lab">Hider</div>`+HI.map(u=>`<div class="row"><span class="pv">${shp('x',COL[u],u.toUpperCase())}</span><div class="tx"><b>${NM[u]}</b></div><span style="color:${CAUGHT[u]?'#ff8a8d':'var(--ok)'};font-weight:600">${CAUGHT[u]?'gefangen '+mm(CAUGHT[u]*60):'frei'}</span></div>`).join('')+
  `<div class="lab">Hunter</div>`+HU.map(u=>`<div class="row"><span class="pv">${shp('h',COL[u],u.toUpperCase())}</span><div class="tx"><b>${NM[u]}</b></div><span style="color:var(--mut)">1 Fang</span></div>`).join('')});

/* ---------- Replay ---------- */
const wide=()=>!!SCR[S.scr].wide;
function rvMap(){const v=S.mv,m=RV.t/60,M=mpp(v),c=xy(C0,v),W=VW[v].w,H=VW[v].h,vw=RV.view;let svg='',o='';
  svg+=`<circle cx="${c.x}" cy="${c.y}" r="${zR(m)/M}" fill="#e5484d" fill-opacity=".07" stroke="#e5484d" stroke-width="2.5"/>`;
  const nx=zR(m+8);if(nx<zR(m))svg+=`<circle cx="${c.x}" cy="${c.y}" r="${nx/M}" fill="none" stroke="#7a8696" stroke-width="2" stroke-dasharray="6 6"/>`;
  const live=u=>vw==='all'||(vw==='h'?HU.includes(u):HI.includes(u));
  for(const u of [...HU,...HI]){if(!live(u)||(CAUGHT[u]&&m>CAUGHT[u]))continue;const pts=[];for(let s=Math.max(0,m-5);s<=m;s+=.25)pts.push(xy(m2l(...pAt(u,s)),v));
    svg+=`<polyline points="${pts.map(p=>p.x.toFixed(1)+','+p.y.toFixed(1)).join(' ')}" fill="none" stroke="${COL[u]}" stroke-width="3" stroke-opacity=".55" stroke-linecap="round" stroke-linejoin="round"/>`}
  o+=`<svg class="z" width="${W}" height="${H}">${svg}</svg>`;
  const lp=m<5?null:2+Math.floor((m-2)/3)*3;
  for(const u of HI){if(CAUGHT[u]&&m>CAUGHT[u]){o+=mk(xy(m2l(...pAt(u,60)),v),shp('c',COL[u],u.toUpperCase()));continue}
    if(live(u))o+=mk(xy(m2l(...pAt(u,m)),v),shp('x',COL[u],u.toUpperCase()));else if(vw==='h'&&lp)o+=`<div class="mk dim" style="left:${xy(m2l(...pAt(u,lp)),v).x}px;top:${xy(m2l(...pAt(u,lp)),v).y}px">${shp('x',COL[u],u.toUpperCase())}</div>`}
  for(const u of HU)if(live(u))o+=mk(xy(m2l(...pAt(u,m)),v),shp('h',COL[u],u.toUpperCase()));
  for(const e of EV){if(m<e[0]||m-e[0]>1.6||!e[5]&&!e[4])continue;const loc=typeof e[4]==='string'?pAt(e[4],e[0]):e[4];if(!loc)continue;const p=xy(m2l(...loc),v);
    o+=`<div class="rvn" style="left:${p.x}px;top:${p.y-26}px"><span class="d" style="background:${EVC[e[3]]}">${ic(e[1])}</span>${e[2]}</div>`}
  return `<img src="karte_${v}.jpg" alt="">`+o}
function rvSide(){const tab=RV.tab;return `<div class="tabs">${[['aw','Ehrungen'],['fk','Funk'],['ev','Ereignisse']].map(([k,n])=>`<button class="${tab===k?'on':''}" data-a="rvtab" data-k="${k}">${n}</button>`).join('')}</div><div class="rsb">${rvTab(tab)}</div>`}
function rvTab(k){const m=RV.t/60;
  if(k==='aw')return AW.map(a=>`<div class="row"><span class="sq" style="background:var(--panel2);color:var(--fg)">${AI[a.k]}</span><div class="tx"><b>${a.t}</b><span>${a.x}</span></div><div style="display:grid;justify-items:end;gap:3px"><b>${a.v}</b>${a.at!=null?`<button class="tpill" data-a="rvat" data-k="${a.at}">${ic('play','style="width:11px;height:11px"')}${mm(a.at*60)}</button>`:''}</div></div>`).join('');
  if(k==='fk'){const L=FUNK.filter(f=>f[0]<=m&&(RV.view==='all'||f[2]===RV.view));return L.length?L.map(([t,u,c,x])=>`<div class="row" style="align-items:flex-start;border:0"><span class="pv">${shp(c==='h'?'h':'x',COL[u],u.toUpperCase())}</span><div class="tx"><span>${NM[u]} · ${c==='h'?'Hunter':'Hider'}-Funk · ${mm(t*60)}</span><b style="font-weight:400">${x}</b></div></div>`).join(''):'<p class="sub">Noch kein Funkverkehr</p>'}
  return EV.map(e=>`<button class="row" data-a="rvat" data-k="${e[0]}" style="width:100%;text-align:left;${e[0]>m?'opacity:.45':''}"><span style="width:40px;color:var(--mut);font-size:13px">${mm(e[0]*60)}</span><span class="sq" style="width:30px;height:30px;border-radius:var(--r-m);background:${EVC[e[3]]}">${ic(e[1],'style="width:15px;height:15px"')}</span><div class="tx"><b style="font-weight:400">${e[2]}</b></div></button>`).join('')}
SH.rvaw=()=>({t:'Ehrungen',h:rvTab('aw')});SH.rvfk=()=>({t:'Funk',h:rvTab('fk')});SH.rvev=()=>({t:'Ereignisse',h:rvTab('ev')});
function rvBar(){const pc=wide();
  const ev=EV.map(e=>`<span class="tev" style="left:${e[0]/60*100}%;background:${EVC[e[3]]}" data-a="rvat" data-k="${e[0]}">${ic(e[1])}</span>`).join('');
  let pg='';for(let p=5;p<60;p+=3)pg+=`<i class="tpg" style="left:${p/60*100}%"></i>`;
  let zs='';for(let z=10;z<=42;z+=8)zs+=`<i class="tzs" style="left:${z/60*100}%"></i>`;
  return `<div class="rvr"><button class="pb" data-a="rvplay" id="rvpb">${RV.play?'❚❚':'▶'}</button><div class="tm"><b id="rvt">${mm(RV.t)}</b><span> / 60:00</span></div><button class="chip" data-a="rvsp" id="rvsp">×${RV.sp}</button></div>
   <div class="trk" id="trk">${zs}${pg}<div class="fill" id="rvf"></div>${ev}<div class="thb" id="rvth"></div></div>`}
function rvTopHTML(){return `<div class="bar lob"><div class="nm"><small>Replay · Hider gewinnen</small><b>Nachtfalke</b></div><button class="ib" data-a="go" data-k="endx" aria-label="Schließen" style="font-size:19px">×</button></div>
  <div class="seg vw">${[['all','Alle'],['h','Hunter-Sicht'],['x','Hider-Sicht']].map(([k,n])=>`<button class="${RV.view===k?'on':''}" data-a="rvview" data-k="${k}">${n}</button>`).join('')}</div><div id="hint"></div>`}
R2.replay=()=>{clean();$('top').innerHTML=rvTopHTML();
  if(wide()){$('rail').className='rside';$('rail').innerHTML=rvSide();$('rail').style.top=''}
  else{$('rail').innerHTML=`<button data-a="sheet" data-k="rvfk" aria-label="Funk">${ic('chat')}</button><button data-a="sheet" data-k="rvaw" aria-label="Ehrungen">${ic('crown')}</button><button data-a="sheet" data-k="rvev" aria-label="Ereignisse">${ic('list')}</button>`;requestAnimationFrame(()=>{$('rail').style.top=($('top').offsetTop+$('top').offsetHeight+8)+'px'})}
  dk(rvBar(),'rvd'+(wide()?' pc':''));rvUpd(1);trkInit()};
function rvUpd(map){const f=RV.t/3600*100;$('mw').innerHTML=rvMap();const a=$('rvf'),b=$('rvth'),c=$('rvt');if(a){a.style.width=f+'%';b.style.left=f+'%';c.textContent=mm(RV.t)}
  if(wide()&&RV.tab!=='aw'){const s=$('rail').querySelector('.rsb');if(s){const k=RV.t/60|0;if(s._k!==k+RV.tab+RV.view){s._k=k+RV.tab+RV.view;s.innerHTML=rvTab(RV.tab)}}}}
function rvLoop(ts){if(!RV.play)return;const dt=RV.last?(ts-RV.last)/1000:0;RV.last=ts;RV.t=Math.min(3600,RV.t+dt*RV.sp);if(RV.t>=3600){RV.play=0;$('rvpb').textContent='▶'}rvUpd();RV.raf=requestAnimationFrame(rvLoop)}
function trkInit(){const tk=$('trk');if(!tk)return;let dn=0;const set=e=>{const r=tk.getBoundingClientRect();RV.t=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*3600;rvUpd()};
  tk.addEventListener('pointerdown',e=>{if(e.target.closest('.tev'))return;dn=1;tk.setPointerCapture(e.pointerId);set(e)});tk.addEventListener('pointermove',e=>{if(dn)set(e)});tk.addEventListener('pointerup',()=>dn=0)}
const act0=act;act=function(a,k,el){
  if(a==='rvplay'){RV.play=!RV.play;el.textContent=RV.play?'❚❚':'▶';if(RV.play){if(RV.t>=3600)RV.t=0;RV.last=0;RV.raf=requestAnimationFrame(rvLoop)}return}
  if(a==='rvsp'){RV.sp={30:60,60:120,120:30}[RV.sp];el.textContent='×'+RV.sp;return}
  if(a==='rvview'){RV.view=k;$('top').innerHTML=rvTopHTML();if(wide())$('rail').innerHTML=rvSide();rvUpd();return}
  if(a==='rvtab'){RV.tab=k;$('rail').innerHTML=rvSide();return}
  if(a==='rvat'){const t=+k*60;closeSheet();if(!['replay','replaypc'].includes(S.scr)){RV.t=Math.max(0,t-20);go(innerWidth>=860?'replaypc':'replay')}else{RV.t=Math.max(0,t-20);rvUpd()}return}
  if(a==='toast'&&k==='intro'){hint('Spielerklärung (Intro) – wird nach dem Redesign angepasst','info');return}
  return act0(a,k,el)};
