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
