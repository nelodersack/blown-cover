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
const inT=(f,ms)=>{const g=IN.gen;setTimeout(()=>{if(IN&&IN.gen===g)f()},ms)};
function inAnim(ms,f,done){const g=IN.gen,t0=performance.now(),st=n=>{if(!IN||IN.gen!==g)return;const q=Math.min(1,(n-t0)/ms);f(q<.5?2*q*q:1-Math.pow(-2*q+2,2)/2,q);if(q<1)requestAnimationFrame(st);else if(done)done()};requestAnimationFrame(st)}
function inGo(id,to,ms,done){const m=IN.mk[id];if(!m)return;const a=m.getLatLng(),b=L.latLng(inLL(to));inAnim(ms,e=>m.setLatLng([a.lat+(b.lat-a.lat)*e,a.lng+(b.lng-a.lng)*e]),done)}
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
function inCnt(k,a,b,ms,done){IN.cnt=IN.cnt||{};IN.cnt[k]=1;const g=IN.gen;inAnim(ms,(e,q)=>inHud({[k]:Math.round(a+(b-a)*q)}),()=>{if(IN&&IN.gen===g)delete IN.cnt[k];if(done)done()})}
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
function inAlarmRun(){const r=$('inbx').querySelector('.fr');if(!r)return;inAnim(9000,(e,q)=>{r.style.setProperty('--p',(100-q*30)+'%');r.firstChild.textContent=Math.ceil(30-q*9)})}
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
