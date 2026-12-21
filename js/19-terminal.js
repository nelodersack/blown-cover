// §HACKING
// ===== Terminal + Sperrgebiet (Konzept: claude/KONZEPT_Hacking.md) =====
const hk5=v=>Math.round(v/5)*5,hk10=v=>Math.round(v/10)*10;
function hkDef(s){const p=s.ping||120,r=s.r0||500,T=s.dur||30;
  return{hkZ:Math.max(40,hk5(.15*r)),hkT:Math.max(30,hk10(1.5*p)),hkR:Math.max(10,hk10(.5*p)),hkS:Math.max(1,Math.min(T-1,Math.round(.29*T))),hkN:3,ozR:Math.max(40,hk5(.15*r))}}
const hkK=g=>(g&&g.tasks&&g.tasks.hk)||null;
const hkZv=g=>g.s.hkZ||75,hkTv=g=>g.s.hkT||180,hkRv=g=>g.s.hkR||60,hkNv=g=>g.s.hkN||3,ozRv=g=>g.s.ozR||75;
const hkLast=g=>rs(g)+g.s.dur*6e4-hkTv(g)*1000; // spätester Start eines Versuchs
const hkPs=a=>Object.entries((a&&a.p)||{}).sort((x,y)=>(x[1].t-y[1].t)||(x[0]<y[0]?-1:1));
const hkGone=(a,u)=>{const p=P()[u]||{};return !!(a.x&&a.x[u])||p.state!=='alive'||p.role!=='hider'||!!p.lf};
function hkSt(g,t){const k=hkK(g);if(!k)return null;const a=k.at||{},ids=Object.keys(a).map(Number).sort((x,y)=>x-y),ln=ids.length?ids[ids.length-1]:0,la=ln?a[ln]:null,run=la&&!la.e?la:null,res=k.res||null;
  return{k,n:ids.length,ln,la,run,res,seen:t>=k.t0,open:!res&&!run&&t>=k.t0&&t<=hkLast(g)&&ids.length<hkNv(g),dead:!res&&!run&&t>=k.t0&&(t>hkLast(g)||ids.length>=hkNv(g))}}
// Hider, der gerade hackt (nicht ortbar, keine Pings, Immunität/„außerhalb“ ausgesetzt)
function hkAct(g,u){const k=hkK(g);if(!k||!k.at||!g||g.status!=='running')return false;
  for(const n in k.at){const a=k.at[n];if(!a.e&&a.p&&a.p[u]&&!(a.x&&a.x[u])){const p=P()[u]||{};return p.state==='alive'&&p.role==='hider'&&!p.lf}}return false}
function hkRate(a,t){let c=0;hkPs(a).forEach(([u])=>{const p=P()[u];if(p&&!hkGone(a,u)&&(TEST||t-(p.ts||0)<20000))c++});return c>=2?1.5:1}
function hkProg(g,a,t){if(!a)return 0;if(a.e&&a.e.k==='ok')return 1;const tg=hkTv(g)*1000,pg=a.pg,v=pg?pg.v:0,t0=pg?pg.t:a.s;
  return Math.min(1,(v+(a.e?0:Math.max(0,Math.min(t-t0,6000))*hkRate(a,t)))/tg)}
function hkHolder(g){const k=hkK(g),r=k&&k.res;if(!r||r.k!=='ok'||!r.el||k.cm)return null;
  const o=Object.entries(r.el).sort((a,b)=>a[1]-b[1]);for(const[u]of o){const p=P()[u];if(p&&p.state==='alive'&&p.role==='hider'&&!p.lf)return u}return null}
const hkCmOn=(g,t)=>{const k=hkK(g);return !!(k&&k.cm&&t<k.cm.t+hkRv(g)*1000)};
const ozHolder=g=>{const k=hkK(g),r=k&&k.res;if(!r||!r.h||k.oz)return null;const p=P()[r.h];return p&&p.state==='alive'&&!p.lf?r.h:null};
function ozPhase(s,o,t){if(!o)return null;const w=o.t+Math.round((s.hbC||0)/2)*1000,e=w+(s.hkT||180)*1000;return t<w?{p:'warn',w,e}:t<e?{p:'on',w,e}:{p:'end',w,e}}
const ozPh=(g,t)=>{const k=hkK(g);return k?ozPhase(g.s,k.oz,t):null};
function hkNear(g,u,t){const q=P()[u],hs=Object.entries(P()).filter(([k,p])=>p.role==='hunter'&&p.state==='alive'&&!p.lf);let best=null;
  if(q&&q.lat)hs.forEach(([k,p])=>{if(!p.lat||t-(p.ts||0)>30000)return;const d=D(p,q);if(!best||d<best[1])best=[k,d]});
  if(best)return best[0];const ho=hs.find(([k])=>k===g.host);return ho?ho[0]:hs.length?hs[Math.floor(Math.random()*hs.length)][0]:null}
// Hider, dessen Standort gerade ohnehin live zu sehen ist: ein regulärer Ping bringt nichts. all=true: für alle Hunter (Zone verlassen, Strafzeit, Sperrgebiet), sonst nur für Hunter u (Live-Ortung)
function liveNow(g,id,t,u){const p=P()[id];if(!p||p.role!=='hider'||p.state!=='alive')return false;
  if(p.out===true||(p.revealUntil||0)>t)return true;
  const k=hkK(g),op=k&&k.oz?ozPhase(g.s,k.oz,t):null;
  if(op&&op.p==='on'&&locatable(p,t,id)&&D(p,k.oz)<=ozRv(g)&&(!u||!bty(g)||!k.oz.u||tmOf(k.oz.u)===tmOf(u)))return true;
  return !!(u&&locatable(p,t,id)&&g.live&&g.live[id]&&g.live[id][u]>t)}
const hkRef=()=>db.ref(`games/${code}/tasks/hk`);
const hkInZone=g=>{const k=hkK(g);return !!(pos&&k&&D(pos,k.loc)<=hkZv(g))};
let hkSP,hkOutMs=0,hkLT=0,hkWr=0,hkLock=0,lastCm=null,cmWas=false,ozPrev,ozIn=false,ozBusy=0,ozTmp=null;
function hkJoin(){const g=G,t=now(),m=P()[uid]||{},H=hkSt(g,t);if(!H||m.role!=='hider'||m.state!=='alive'||H.res)return;
  if(!hkInZone(g))return msg('aufgabe','Nicht in der Zone','f');
  const fx=()=>{wasOut=false;hkOutMs=0;hkLT=0;db.ref(`games/${code}/players/${uid}`).update({immUntil:0,out:false,revealUntil:0}).catch(()=>{});panel(1);draw()};
  if(H.run){const a=H.run;if(a.p&&a.p[uid])return msg('aufgabe',a.x&&a.x[uid]?'Du bist aus diesem Versuch ausgeschieden':'Du hackst bereits','f');
    return hkRef().child('at/'+H.ln+'/p/'+uid).set({t}).then(()=>{evW('hk_h'+H.ln+'_'+uid,m.name+' hilft beim Hack','hk');msg('aufgabe','Du hilfst beim Hack');fx()}).catch(()=>msg('fehler','Fehler','f'))}
  if(!H.open)return;const n=H.n+1;
  hkRef().child('at/'+n).set({s:t,u:uid,p:{[uid]:{t}}}).then(()=>{evW('hk_s'+n,m.name+' hackt das Terminal','hk');msg('aufgabe','Hack gestartet. Bleib in der Zone!');fx()}).catch(()=>msg('aufgabe','Hack bereits gestartet','f'))}
function hkLeave(H){const g=G,t=now();
  hkRef().child('at/'+H.ln+'/x/'+uid).set(t).then(()=>{db.ref(`games/${code}/players/${uid}`).update({revealUntil:t+(g.s.hbL||60)*1000}).catch(()=>{});
    msg('sicht','Terminal-Zone verlassen: Standort für '+(g.s.hbL||60)+' s sichtbar');navigator.vibrate&&navigator.vibrate([200,100,200]);panel(1)}).catch(()=>{})}
function hkCmUse(){const g=G;if(hkHolder(g)!==uid)return;
  hkRef().child('cm').set({u:uid,t:now()}).then(()=>{msg('bonus','Gegenüberwachung aktiv');panel(1)}).catch(()=>msg('fehler','Fehler','f'))}
// Sperrgebiet setzen: Kreis auf die Karte legen und bestätigen
function ozStart(){if(ozHolder(G)!==uid)return;if(mkMode)mkCancel();$('mmn').className='';mkMode='oz';mkUI();
  mkBar('Tippe auf die Karte, wo das Sperrgebiet liegen soll','<button class=g onclick="mkCancel()">Abbrechen</button>')}
function ozTap(ll){const g=G,t=now();
  if(D({lat:ll.lat,lng:ll.lng},g.c)>Rad(g,t)){msg('info','Das Sperrgebiet muss in der Spielzone liegen','f');return}
  if(mkTmp){mkTmp.forEach(x=>map.removeLayer(x));mkTmp=null}
  const r=ozRv(g),c=L.circle([ll.lat,ll.lng],{radius:r,color:'#ff5f1f',weight:2.5,dashArray:'7 6',fillColor:'#ff5f1f',fillOpacity:.16,interactive:false}).addTo(map),
    mk=L.marker([ll.lat,ll.lng],{icon:L.divIcon({className:'mkw',html:shape('oz'),iconSize:[36,36],iconAnchor:[18,18]}),interactive:false,keyboard:false}).addTo(map);
  mkTmp=[c,mk];mkTmp.oz={lat:+ll.lat.toFixed(6),lng:+ll.lng.toFixed(6)};
  mkBar(`Sperrgebiet ${r} m · Vorwarnung ${fmt(Math.round((g.s.hbC||0)/2)*1000)} · aktiv ${fmt(hkTv(g)*1000)}`,'<button class=g onclick="mkCancel()">Abbrechen</button><button onclick="ozGo()">Bestätigen</button>')}
function ozGo(){if(!mkTmp||!mkTmp.oz||ozHolder(G)!==uid)return mkCancel();const o=mkTmp.oz;
  hkRef().child('oz').set({u:uid,t:now(),lat:o.lat,lng:o.lng}).then(()=>{msg('bonus','Sperrgebiet platziert');panel(1)}).catch(()=>msg('fehler','Fehler beim Platzieren','f'));mkCancel()}
// Sekundentakt: Fortschritt schreiben, Zone verlassen, Versuch beenden, Meldungen. Liefert HUD-Text.
function hkTick(g,m,t){const H=hkSt(g,t);if(!H)return'';let h='';const nw=Date.now(),tg=hkTv(g)*1000,k=H.k;
  const act=hkAct(g,uid);
  if(hkSP===undefined)hkSP=H.seen;else if(H.seen&&!hkSP){hkSP=true;if(m.state==='alive'&&(m.role==='hider'||m.role==='hunter')){msg('aufgabe',m.role==='hider'?'Terminal entdeckt':'Terminal für Hider aktiv');navigator.vibrate&&navigator.vibrate([200,100,200])}draw();panel(1)}
  if(act&&H.run){const a=H.run,fresh=!!pos&&nw-lastFix<10000,dt=hkLT?Math.min(3000,nw-hkLT):0;hkLT=nw;
    if(fresh){const outs=D(pos,k.loc)-(typeof gAcc==='number'?gAcc:0)>hkZv(g);hkOutMs=outs?hkOutMs+dt:0}
    if(hkOutMs>=10000){hkOutMs=0;hkLeave(H)}
    else{
      if(fresh&&nw-hkWr>=2500){const pg=a.pg||{v:0,t:a.s},v=Math.min(tg,Math.round(pg.v+Math.max(0,Math.min(t-pg.t,6000))*hkRate(a,t)));
        if(v>(a.pg?a.pg.v:-1)){hkWr=nw;hkRef().child('at/'+H.ln+'/pg').set({v,t}).catch(()=>{})}}
      if(hkOutMs>0)TS.st.push({k:'hko',l:'Zurück zum Terminal',v:Math.max(0,Math.ceil((10000-hkOutMs)/1000))+' s',c:'var(--danger)'})}}
  else{hkOutMs=0;hkLT=0}
  if(H.run)TS.st.push({k:'hk',l:'Hack',v:Math.round(hkProg(g,H.run,t)*100)+' %',c:'var(--task)',two:1});
  // Versuch beenden (jeder prüft mit, das erste gültige Schreiben gewinnt)
  if(m.role&&H.run&&t>=hkLock){const a=H.run,n=H.ln,ps=hkPs(a),alive=ps.filter(([u])=>!hkGone(a,u));
    if(a.pg&&a.pg.v>=tg&&alive.length){hkLock=t+3000;const el={};alive.forEach(([u],i)=>{el[u]=i+1});
      hkRef().update({['at/'+n+'/e']:{k:'ok',t},res:{k:'ok',t,a:String(n),el}}).then(()=>evW('hk_ok','Terminal gehackt!','hk')).catch(()=>{})}
    else if(ps.length&&!alive.length){hkLock=t+3000;let lu=null,lt=-1,how='x';
      ps.forEach(([u])=>{const p=P()[u]||{},xt=(a.x&&a.x[u])||0,st_=p.state!=='alive'||p.zt?(p.sT||0):0,gt=xt&&(!st_||xt<=st_)?xt:(st_||xt),hw=xt&&(!st_||xt<=st_)?'x':p.zt?'caught':p.state;if(gt>=lt){lt=gt;lu=u;how=hw}});
      const caught=how==='caught',up={['at/'+n+'/e']:{k:caught?'df':'ab',t}};
      if(caught)up.res={k:'df',t,a:String(n),h:(g.catches&&g.catches[lu]&&g.catches[lu].hunter)||((P()[lu]||{}).zb)||hkNear(g,lu,t)||null};
      else if(n>=hkNv(g)){const hh=hkNear(g,lu,t);up.res={k:'d3',t,a:String(n)};if(hh)up.res.h=hh}
      if(up.res&&up.res.h===null)delete up.res.h;
      hkRef().update(up).then(()=>{
        if(caught)evW('hk_df','Terminal verteidigt','hk');
        else if(n>=hkNv(g))evW('hk_d3','Terminal gesichert','hk');
        else{const r=hkNv(g)-n;evW('hk_ab'+n,`Hack abgebrochen (noch ${r} Versuch${r>1?'e':''})`,'hk')}}).catch(()=>{})}}
  // Immunität nach erfolgreichem Hack (nur wer noch beteiligt war)
  if(H.res&&H.res.k==='ok'&&H.res.el&&H.res.el[uid]&&m.state==='alive'&&!evSeen.has('hk_imm')){evSeen.add('hk_imm');const hbc=(g.s.hbC||0)*1000;
    if(hbc>0&&H.res.t+hbc>t)db.ref(`games/${code}/players/${uid}`).update({immUntil:H.res.t+hbc}).then(()=>msg('aufgabe','Hack erfolgreich! Du bist '+fmt(H.res.t+hbc-t)+' geschützt')).catch(()=>{})}
  // Gegenüberwachung
  const cmT=k.cm?k.cm.t:0,cmOn=hkCmOn(g,t);
  if(lastCm===null)lastCm=cmT;
  else if(cmT&&cmT!==lastCm){lastCm=cmT;if(t-cmT<15000){if(m.role==='hunter'){msg('sicht','Standorte enttarnt!');navigator.vibrate&&navigator.vibrate([300,100,300])}else if(m.role==='hider')msg('bonus','Gegenüberwachung aktiv: Du siehst die Hunter')}}
  if(cmOn!==cmWas){if(cmWas&&!cmOn&&m.state==='alive'&&(m.role==='hider'||m.role==='hunter'))msg('bonus',m.role==='hunter'?'Überwachung beendet':'Gegenüberwachung beendet');cmWas=cmOn;draw()}
  if(cmOn){const rem=fmt(cmT+hkRv(g)*1000-t);h+=m.role==='hunter'?`<span class=w>${ic('live')}Enttarnt ${rem}</span>`:`<span>${ic('live')}Gegenüberwachung ${rem}</span>`}
  // Sperrgebiet
  const op=ozPh(g,t),pk=op?op.p:null;
  if(ozPrev===undefined)ozPrev=pk;
  else if(pk!==ozPrev){ozPrev=pk;draw();panel(1);
    if(pk==='warn'&&m.role==='hider'&&m.state==='alive'){msg('sicht','Sperrgebiet! Aktiv in '+fmt(op.w-t));navigator.vibrate&&navigator.vibrate([200,100,200])}
    else if(pk==='warn'&&m.role==='hunter'&&m.state==='alive'&&k.oz.u!==uid)msg('bonus','Sperrgebiet platziert');
    else if(pk==='on'&&m.state==='alive')msg('bonus','Sperrgebiet aktiv');
    else if(pk==='end'&&m.role)msg('bonus','Sperrgebiet beendet')}
  if(pk==='warn')TS.st.push({k:'ozw',l:'Sperrgebiet in',e:op.w,c:'var(--ping)',two:1});
  else if(pk==='on'){TS.st.push({k:'oz',l:'Sperrgebiet',e:op.e,c:'var(--mut)',two:1});
    const inn=m.role==='hider'&&m.state==='alive'&&pos&&D(pos,k.oz)<=ozRv(g)&&(m.immUntil||0)<=t&&!act;
    if(inn){TS.st.push({k:'ozl',l:'Live geortet',v:'Sperrgebiet',c:'var(--live)'});if(!ozIn){ozIn=true;msg('sicht','Live-Standort wird geteilt (Sperrgebiet)!');navigator.vibrate&&navigator.vibrate([300,100,300])}}else ozIn=false}
  else ozIn=false;
  return h}
// Karten-Hinweise und Karten für Hider und Hunter
const hkBar=p=>`<div class=hkb><i style="width:${Math.round(p*100)}%"></i></div>`;
const hkNames=a=>hkPs(a).filter(([u])=>!hkGone(a,u)).map(([u])=>esc((P()[u]||{}).name||'?')).join(', ');
function hkHCard(g,t,m){const H=hkSt(g,t);if(!H||!H.seen)return'';const k=H.k,Z=hkZv(g),d=pos?Math.round(D(pos,k.loc)):null,inz=d!==null&&d<=Z,
  btn=(txt,fn)=>`<button ${inz?'':'class=g disabled'} onclick="${fn}">${txt}${inz?'':(d===null?' (warte auf GPS)':' (noch '+Math.max(0,d-Z)+' m)')}</button>`,
  C=x=>`<div class=tk>${TH('hack','Terminal')}<small>${x[0]}</small>${x[1]?'<br>'+x[1]:''}</div>`;let h='';
  if(H.res){
    if(H.res.k==='ok'){const ho=hkHolder(g),cm=k.cm;
      if(ho===uid&&0)h+=`<div class=tk>${TH('live','Gegenüberwachung')}<small>Du hältst die Gegenüberwachung. Beim Einsetzen sehen alle Hider ${hkRv(g)} s lang die Standorte aller Hunter. Die Hunter bekommen sofort eine Meldung.</small><br><button class="s" onclick="hkCmUse()">Einsetzen</button></div>`;
      else if(cm){if(hkCmOn(g,t))h+=`<div class=tk>${TH('live','Gegenüberwachung')}<small>${esc((P()[cm.u]||{}).name||'?')} hat sie eingesetzt.</small></div>`}
      else if(ho)h+=`<div class=tk>${TH('live','Gegenüberwachung')}<small>${esc((P()[ho]||{}).name||'?')} hält die Gegenüberwachung.</small></div>`}
    return h}
  if(H.run){const a=H.run,me=a.p&&a.p[uid],gone=a.x&&a.x[uid],pr=hkProg(g,a,t),hs=hkNames(a);
    if(me&&!gone)return C([`Du hackst das Terminal. Bleib in der Terminal-Zone! Mit einem Helfer geht es schneller.`,KV([['Zone','Radius '+Z+' m'],['Länger als 10 s draußen',`scheidet aus, ${g.s.hbL||60} s sichtbar`]])+hkBar(pr)+`<small>${Math.round(pr*100)} % · Hacker: ${hs||'–'}</small>`]);
    if(me&&gone)return C([`Du bist aus diesem Versuch ausgeschieden.`,hkBar(pr)+`<small>${Math.round(pr*100)} % · Hacker: ${hs||'–'}</small>`]);
    return C([`${hs||'Ein Hider'} hackt gerade. Hilf mit, dann geht es 50 % schneller. Für dich gilt dasselbe: Immunität endet, keine Pings, Zone nicht verlassen.`,hkBar(pr)+`<small>${Math.round(pr*100)} %</small><br>`+btn('Mithelfen','hkJoin()')])}
  if(H.open)return C([`Betrete die Terminal-Zone und starte den Hack. Die Hunter kennen die Zone und sehen den Fortschritt.`,KV([['Dauer',fmt(hkTv(g)*1000)],['Zone','Radius '+Z+' m'],['Versuch',(H.n+1)+' von '+hkNv(g)],['Möglich noch',cdT(hkLast(g),'')],['Belohnung','Immunität + Gegenüberwachung']])+btn('Hacken starten','hkJoin()')]);
  return ''}
function hkHunterCard(g,t,m){const H=hkSt(g,t);if(!H)return'';const k=H.k,Z=hkZv(g);let h='';
  const C=x=>`<div class=tk>${TH('hack','Terminal-Zone')}<small>${x[0]}</small>${x[1]?'<br>'+x[1]:''}</div>`;
  if(H.res){}
  else if(H.run){const pr=hkProg(g,H.run,t);h+=C([`Hack läuft: ${hkNames(H.run)||'–'} (Zone: Radius ${Z} m, siehe Karte). Fang alle Hacker, bevor der Balken voll ist.`,hkBar(pr)+`<small>${Math.round(pr*100)} % · Versuch ${H.ln} von ${hkNv(g)}</small>`])}
  else if(!H.seen)h+=C([`Die Hider können in ${fmt(k.t0-t)} hacken. Bewacht die Zone oder jagt. Bei Erfolg orten sie euch alle. Wer die Zone verteidigt, bekommt das Sperrgebiet.`]);
  else if(H.open)h+=C([`Die Hider können jederzeit hacken (${H.n} von ${hkNv(g)} Versuchen verbraucht). Bewacht die Zone oder jagt.`]);
  const oh=ozHolder(g),oz=k.oz,op=ozPh(g,t),hs=ozRv(g);
  if(oh===uid)h+=`<div class=tk>${TH('block','Sperrgebiet')}<small>Du hast die Zone verteidigt. Lege einen Kreis (Radius ${hs} m) in die Spielzone: Nach ${fmt(Math.round((g.s.hbC||0)/2)*1000)} Vorwarnung wird jeder Hider darin ${fmt(hkTv(g)*1000)} lang live geortet, solange er drin bleibt.</small><br><button class="s" onclick="ozStart()">Setzen</button></div>`;
  else if(oz&&op){if(op.p!=='end')h+=`<div class=tk>${TH('block','Sperrgebiet')}<small>${esc((P()[oz.u]||{}).name||'?')}: ${op.p==='warn'?'aktiv in '+fmt(op.w-t):'aktiv, noch '+fmt(op.e-t)}.</small></div>`}
  else if(oh)h+=`<div class=tk>${TH('block','Sperrgebiet')}<small>${esc((P()[oh]||{}).name||'?')} hält das Sperrgebiet.</small></div>`;
  return h}
// Terminal-Zone, Gegenüberwachung und Sperrgebiet auf der Karte
function hkDraw(g,t,m,spec){const k=hkK(g);if(!k||g.status!=='running')return;const H=hkSt(g,t);
  if(!H.res&&!H.dead&&(spec||m.role==='hunter'||(m.role==='hider'&&H.seen))){const Z=hkZv(g),run=!!H.run,pr=run?hkProg(g,H.run,t):0;
    L.circle([k.loc.lat,k.loc.lng],{radius:Z,color:'#7c6cff',weight:run?3:2,dashArray:run?null:'6 5',fillColor:'#7c6cff',fillOpacity:run?.22:.1}).addTo(lay);
    mkr('t-hk',[k.loc.lat,k.loc.lng],'tkhk',()=>{const tt=now(),H2=hkSt(g,tt),r2=H2.run;return['Terminal',(r2?'Hack läuft: '+Math.round(hkProg(g,r2,tt)*100)+' %':(H2.seen?'Hack möglich':'Hider können ab '+fmt(k.t0-tt)+' hacken'))+' · Versuch '+Math.min(H2.n+(r2?0:1),hkNv(g))+' von '+hkNv(g),tkInfo(g.s,'hk',k)[1]]})}
  if(m.role==='hider'&&!spec&&hkCmOn(g,t))Object.entries(P()).forEach(([u,p])=>{if(p.role!=='hunter'||p.state!=='alive'||p.lf||!p.lat||t-(p.ts||0)>30000)return;
    mkr('hunter',[p.lat,p.lng],'cm'+u,()=>['Hunter '+p.name,'Gegenüberwachung'],u)});
  const op=ozPh(g,t);
  if(op&&op.p!=='end'){const o=k.oz,on=op.p==='on';
    L.circle([o.lat,o.lng],{radius:ozRv(g),color:'#ff5f1f',weight:on?3:2.5,dashArray:on?null:'7 6',fillColor:'#ff5f1f',fillOpacity:on?.2:.08}).addTo(lay);
    mkr('oz',[o.lat,o.lng],'tkoz',()=>['Sperrgebiet',(on?'aktiv, noch '+fmt(op.e-t):'aktiv in '+fmt(op.w-t))+' · '+((P()[o.u]||{}).name||'?')]);
    if(on&&m.role==='hunter'&&!spec)Object.entries(P()).forEach(([u,p])=>{if(p.role!=='hider'||u===uid||!p.lat)return;if(D(p,o)<=ozRv(g)&&locatable(p,t,u))mkr('live',[p.lat,p.lng],'oz'+u,()=>['Hider '+p.name,'im Sperrgebiet'],u)})}}
const hkSig=(g,t)=>{const H=hkK(g)?hkSt(g,t):null;if(!H)return 0;const o=H.k.oz;return[H.n,H.open,H.dead,H.seen,H.res&&H.res.k,H.run?Math.floor(hkProg(g,H.run,t)*40):0,hkHolder(g),ozHolder(g),!!H.k.cm,hkCmOn(g,t),o?ozPh(g,t).p:0,H.run&&Object.keys(H.run.p||{}).join(),H.run&&Object.keys(H.run.x||{}).join(),pos?Math.round(D(pos,H.k.loc)/10):0]};
// ===== Ende Hacking =====

