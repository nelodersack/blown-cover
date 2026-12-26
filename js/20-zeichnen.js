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

