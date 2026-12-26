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
