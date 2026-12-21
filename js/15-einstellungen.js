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
  if(s.mode==='bounty'){const n=Math.max(2,Math.min(4,s.tN||2));H=H/n*(1+(n-1)/2)}const T=s.dur||30,r50=v=>Math.round(v/50)*50,r10=v=>Math.round(v/10)*10,zb=s.mode==='zombie',He=zb?H+X/3:H;
  // Konstanten (15.11.): mit einem groben Rechenmodell (geeicht an L7VAKL/35P7RK) so bestimmt, dass die Hider bei jeder Besetzung und Dauer etwa die Hälfte der Runden gewinnen.
  // Startradius 840·H^0,61/X^0,52·(T/30)^e mit e = 0,37+0,26·ln(X/H) (0,3…1): Weil die Hunter alle fangen müssen, wird die Zone mit mehr Hidern kleiner; in langen Runden gleicht sich das an.
  // Der Regler k ändert Radius (BALR) und Ping (BAL), Headstart folgt dem Radius.
  // Zombie bleibt bei den Werten vom 13.11. (60 / 0,5), bis eine echte Runde gespielt ist: Startradius mit durchschnittlicher Hunter-Zahl H+X/3, Mindestradius 0,6 · r0
  // Kopfgeld (17.12., Manuel): Jeder Hider gewinnt einzeln; Ziel ≈ 30 % freie Hider bei Spielende (nicht „mindestens einer frei“).
  // Mit dev/modell/kopfgeld.py bestimmt: mit H_eff allein blieben nur 5–16 % frei; Zone ×1,2 und Ping ×1,4 ergeben 24–37 % (Mittel ~31 %).
  // Die Grenzen (Ping ≤ T·6 s, ≤ 7:00, Headstart ≤ T/3) gelten weiter.
  const kgR=s.mode==='bounty'?KGR:1,kgP=s.mode==='bounty'?KGP:1;
  const r0=Math.max(200,r50(kgR*BALR[k]*(zb?60*Math.sqrt((He+X/4)*T):840*Math.pow(H,.61)/Math.pow(X,.52)*Math.pow(T/30,Math.min(1,Math.max(.3,.37+.26*Math.log(X/H))))))),rMin=Math.max(100,r50((zb?.6:.45)*r0)),shrink=Math.max(2,Math.round(T/15)),
    step=Math.max(5,Math.round((r0-rMin)/(.6*T/shrink)/5)*5),head=Math.max(1,Math.min(Math.round(T/3),Math.round(.45*r0/80))),
    // Ping (15.11. abends, Manuel): hängt nicht mehr an der Zonengröße. 3:00 für 2 Hunter/4 Hider in 60 Min; mehr Hunter → länger (√H, sie decken mehr ab),
    // mehr Hider → etwas kürzer (X^¼), längere Runde → etwas länger (T^¼); 1:00 bis 7:00. Zombie bleibt beim alten Ping (0,5·r0/80·√(H/X)).
    ping=zb?Math.min(T*6,Math.max(30,r10(.5*r0/80*Math.sqrt(H/X)*60*BAL[k]))):Math.min(T*6,420,Math.max(60,r10(kgP*180*Math.sqrt(H/2)*Math.pow(4/X,.25)*Math.pow(T/60,.25)*BAL[k])));
  // Grenze (Konzept, seit 30.10.): mindestens 10 Pings pro Spiel → Ping ≤ T·6 s, in allen Modi. Am 15.11. bei der neuen Ping-Formel
  // verloren gegangen (nur noch 1:00–7:00) – darum prüft dev/tests/balancing_grenzen.py alle Grenzen für alle Besetzungen.
  const o={r0,rMin,shrink,step,head,ping,imm:ping,hbC:Math.max(10,r10(ping/2)),hbL:Math.max(10,r10(r0/12.5)),hbN:Math.min(4,Math.max(1,Math.ceil(X/2)))};
  if(s.mode==='bounty')o.infN=Math.min(5,Math.ceil((s.tN||2)/2));   // Informanten: ⌈Teams/2⌉, höchstens 5
  for(const q in o)if(FD[q])o[q]=Math.max(FD[q][1],Math.min(FD[q][2],o[q]));
  // Aufgaben: Safehouse immer; je 2 Hider eine Aufgabe (alle Hider beschäftigt, bei ungerader Zahl bleibt einer als Ersatz); ab 2 Aufgaben jede Art mindestens einmal, sonst Zufall
  const n=Math.floor(X/2);if(pure)return{o,n,dd:1,mt:1};
  if(!ui.balRoll||ui.balRoll.n!==n){let dd=0,mt=0;if(n===1){if(Math.random()<.5)dd=1;else mt=1}else if(n>=2){dd=mt=1;for(let i=2;i<n;i++)if(Math.random()<.5)dd++;else mt++}ui.balRoll={n,dd,mt}}
  return{o,n,dd:ui.balRoll.dd,mt:ui.balRoll.mt}}
// Zombie-Einstellungen (nur im Zombie-Modus, direkt unter den Modus-Kacheln)
function zAcc(g){const s=g.s,zt=s.zT??DEF.zT,zr=s.zR??DEF.zR,mm=v=>v%60?v+' s':v/60+' Min';
  return acc('zmb','skull','Zombie','',pgZmb(g),mm(zt)+' · '+zr+' m')}
function balAcc(g){const s=g.s,{H,X}=balRoster(),k=ui.balK==null?2:ui.balK,pl=plGet(),lr=lobRoster();
  const stp_=(q,v,l)=>`<div class=mzb><small>${l}</small><div class=r><b>${v}</b><span class=pm><button class=n onclick="plStep('${q}',-1)" aria-label="${l} weniger">−</button><button class=n onclick="plStep('${q}',1)" aria-label="${l} mehr">+</button></span></div></div>`;
  const bt=bty(g),nT=tmN(g),tpt=bt?(pl&&pl.t)||Math.max(1,Math.round(H/nT)):0,lob=bt?(()=>{const a=[];for(let n=1;n<=nT;n++)a.push(tmMem(n).length);return 'Teams '+a.join(' · ')+', '+lr.X+' Hider'})():lr.H+' · '+lr.X;
  const ros=(bt?`<div class="mz2 mz3">${big('tN','Teams')}${stp_('t',tpt,'Hunter je Team')}${stp_('X',X,'Hider')}</div>`:`<div class=mz2>${stp_('H',H,HNP(g))}${stp_('X',X,'Hider')}</div>`)
    +`<div class=zhint>${pl?`Geplante Besetzung · in der Lobby ${lob} <button onclick="plOff()">Lobby verwenden</button>`:'Besetzung aus der Lobby. Zum Planen die Zahlen ändern.'}</div>`;
  if(!H||!X)return acc('bal','bal','Balancing','',ros+'<p class=mzlead>Sobald es '+HNP(g)+' und Hider gibt, passt das Balancing die Werte an eure Besetzung an. Du kannst die Zahlen auch oben eintragen.</p>','—');
  const c=balCalc(s,H,X,k),o=c.o,sv=md(g)!=='mission',dd=s.ddN||0,mt=s.mtN||0;
  const tOk=dd+mt===c.n&&(c.n<2||(dd>=1&&mt>=1)),same=Object.keys(o).every(q=>s[q]===o[q])&&tOk&&(!sv||!!s.shOn);
  const moved=ui.balLast&&(ui.balLast.H!==H||ui.balLast.X!==X);
  const dial=`<div class=mzd><div class=tr><span class=bar></span>${BALN.map((x,i)=>`<button class="st${i===k?' on':''}" style="left:${i*25}%" onclick="ui.balK=${i};panel(1)" aria-label="${x}"></button>`).join('')}</div><div class=lb><span>Hider</span><b>${BALN[k]}</b><span>${HNP(g)}</span></div></div>`;
  const rows=[['Zone',s.r0+' m',o.r0+' m'],['Mindestradius',s.rMin+' m',o.rMin+' m'],['Schrumpfen',`${sstp(s)} m · ${s.shrink} Min`,`${o.step} m · ${o.shrink} Min`],['Headstart',s.head+' Min',o.head+' Min'],['Ping',mmss(s.ping),mmss(o.ping)],['Immunität',mmss(s.imm||0),mmss(o.imm)],
    ['Hunter-Boni',`${s.hbN||0} auf Vorrat, alle ${mmss(s.hbC||0)}`,`${o.hbN} auf Vorrat, alle ${mmss(o.hbC)}`],['Live-Standort',mmss(s.hbL||0),mmss(o.hbL)]].concat(sv?[['Safehouse',s.shOn?'an':'aus','an']]:[],[['Dead Drops',String(dd),String(c.dd)],['Meetings',String(mt),String(c.mt)]]);
  const cmp=`<div class=mzcmp>${rows.map(([a,v0,v1])=>`<span>${a}</span>${v0===v1?`<i>${v1}</i>`:`<s>${v0}</s><b>${v1}</b>`}`).join('')}</div><small class=mut>Hunter-Boni: Vorrat · Wartezeit · Live-Dauer. Dead Drop und Meeting werden zufällig verteilt.</small>`;
  let b=ros+dial+card(same?'Übernommen':'Das ändert sich',cmp)+`<p class=mzlead>Ziel: Beide Seiten gewinnen etwa gleich oft. Die Stufe verschiebt das in eine Richtung.</p>`;
  b+=same?`<p class=mzok>✓ Übernommen für ${H} · ${X}</p>`:(moved?`<small style="color:var(--xping)">Besetzung geändert, übernommen war ${ui.balLast.H} · ${ui.balLast.X}</small>`:'')+`<button onclick="balGo()">${moved?'Neu übernehmen':'Übernehmen'}</button>`;
  return acc('bal','bal','Balancing','',b,same?'✓ '+BALN[k]:`<span class=balw><i></i>an ${H} ${H===1?HN(g):HNP(g)} · ${X} Hider anpassen</span>`)}
function balGo(){if(!G||G.host!==uid||G.status!=='lobby')return;const{H,X}=balRoster();if(!H||!X)return;const k=ui.balK==null?2:ui.balK,c=balCalc(G.s,H,X,k);
  const u=Object.assign({},c.o,{ddN:c.dd,mtN:c.mt});if(md(G)!=='mission')u.shOn=true;if(G.s.hk)Object.assign(u,hkDef(Object.assign({},G.s,u)));
  db.ref(`games/${code}/s`).update(u).then(()=>{ui.balLast={H,X};ui.balRoll=null;msg('ok','Balancing angewendet','f');panel(1)}).catch(e=>msg('fehler','Fehler beim Speichern ('+(e&&e.code||e)+')','f'))}

// §LOBBY-UI nf/swt (Einstellungszeilen, sb = Unterpunkt), acc, lobbyUI
const nf=(k,sb)=>{const f=FD[k],v=G.s[k]??DEF[k]??hkDef(G.s)[k];return `<div class="fl${sb?' sub':''}"><label>${f[0]}</label><div class=num><button class=n onclick="stp('${k}',-1)" aria-label="weniger">−</button><input type=number inputmode=numeric value="${v}" min=${f[1]} max=${f[2]} onchange="setS('${k}',this.value,${f[1]},${f[2]})" aria-label="${f[0]}"><span class=u>${f[4]}</span><button class=n onclick="stp('${k}',1)" aria-label="mehr">+</button></div></div>`};
const swt=(k,on,l,sub='',sb)=>`<div class="fl${sb?' sub':''}"><label>${l}${sub?`<small>${sub}</small>`:''}</label><button class="sw ${on?'on':''}" role=switch aria-checked="${on}" aria-label="${l}" onclick="setB('${k}','${on?0:1}')"></button></div>`;
// acc: Zeile in der Einstellungsliste; Antippen öffnet die Unterseite (ui.sub), lobbyUI zeigt dann nur deren Inhalt (SUBP)
let SUBP=null;
const acc=(id,icn,title,sum,body,val)=>{if(ui.sub===id)SUBP={t:title,sum,b:body};return `<button class=lrw onclick="subGo('${id}')"><span>${title}</span>${val!=null?`<span class=v>${val}</span>`:''}${ic('chev')}</button>`};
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
