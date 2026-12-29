// §SPIEL-PANEL Panel im Spiel (Variante A): Boni als runde Knöpfe (Hider Kreis, Hunter Dreieck), Aufträge als Zeilen (lila Quadrat);
// Antippen öffnet das Fenster #gd mit Erklärung und Bestätigung (gdShow/gdSync/gdClose). Meeting: Wunsch-Bonus im Fenster wählen und einloggen.
const gDis=d=>d===null?'–':d>=1000?(d/1000).toFixed(1).replace('.',',')+' km':d+' m';
const gGo=(t,fn,cl='')=>`<button class="ggo ${cl}" onclick="event.stopPropagation();${fn}">${t}</button>`,gDst=d=>`<span class=gdst>${gDis(d)}</span>`,gOk='<span class="chip ok">✓</span>';
const gG=(l,j)=>({l,j,toString(){return gGo(l,j)}});   // Aktion einer Aufgabe: als Knopf in Zeilen, als Hauptaktion im Dock
const gRow=o=>`<div class="grow${o.done?' done':''}${o.c&&!o.done?' cmp':''}" onclick="gdShow('${o.dk}')" role=button aria-label="${esc(o.n)}: Details"><span class=gsq>${ic(o.i)}</span><div><b>${o.n}</b><small>${o.sub}</small></div>${o.r||''}${o.pn||''}</div>`;
// Hauptaufgabe im Dock selbst wählen (Neu, Manuel 23.12.): Stecknadel in der Aufgabenliste; gilt, bis die Aufgabe erledigt ist
const tkPk=()=>'tkp_'+code+'_'+((G&&G.rn)||0),tkPn=()=>entOn()?LS[tkPk()]||'':'';
function tkPin(id,e){if(e)e.stopPropagation();LS[tkPk()]=tkPn()===id?'':id;vib(15);gdSync();panel(1)}
const gPin=id=>`<button class="gpn${tkPn()===id?' on':''}" onclick="tkPin('${id}',event)" aria-label="${tkPn()===id?'Nicht mehr im Dock anzeigen':'Im Dock anzeigen'}" aria-pressed="${tkPn()===id}">${ic('pn')}</button>`;
const GTRI='<svg class=t viewBox="0 0 50 46" aria-hidden=true><path d="M25 3L47.5 43H2.5Z" fill="#0b0e12" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>';
// Countdown im Panel ohne Neuaufbau: Text wird jede Sekunde in cdTick aktualisiert (Neuaufbau störte das Scrollen, v. a. am iPhone)
const cdT=(end,p)=>`<span data-cd="${end}" data-p="${p}">${p}${fmt(Math.max(0,end-now()))}</span>`;
function cdTick(t){document.querySelectorAll('[data-cd]').forEach(e=>{const x=e.dataset.p+fmt(Math.max(0,+e.dataset.cd-t));if(e.textContent!==x)e.textContent=x})}
const // Lange Bonusnamen passen nicht in die 76 px breiten Knöpfe: weiche Trennstellen (Gegen-überwachung, Satelliten-bild)
gShy=n=>String(n).replace('Gegenüberwachung','Gegen\u00adüberwachung').replace('Satellitenbild','Satelliten\u00adbild'),
gBtn=o=>`<button class=gb onclick="gdShow('${o.dk}')" aria-label="${esc(o.n)}"><span class="gci${o.tri?' tri':''}${o.off?' off':''}">${o.tri?GTRI:''}${o.run?'<i class=gring></i>':''}${ic(o.i)}${o.nw?'<span class=gnew>neu</span>':''}</span><span>${gShy(o.n)}</span><small>${o.s}</small></button>`;
// --- Hider: Boni
const ITX=(g,i)=>i.type==='radar'?['sat','Satellitenbild',klOn()?`Zeigt, wo alle Hunter in diesem Moment stehen. Die Positionen bleiben ${sbV(g.s)} s auf der Karte. Die Hunter merken nichts.`:`Zeigt ${sbV(g.s)} s lang alle Hunter auf der Karte. Die Hunter merken nichts.`]
  :i.type==='bm'?['radar','Hunter-Radar',`Zählt ${fmt(bmTv(g.s)*1000)} lang, wie viele Hunter im Umkreis von ${bmRv(g.s)} m um dich sind. Jede Änderung meldet die App. Die Hunter merken nichts.`]
  :['shield','Immunität',`${fmt(i.sec*1000)} lang tauchst du bei keinem Ping auf und kannst nicht live geortet werden. Fangen kann man dich trotzdem.`];
const ISRC=id=>id==='sh'?'aus dem Safehouse':/^d\d[ab]$/.test(id)?'aus dem Dead Drop':/^m\d+m$/.test(id)?'aus dem Meeting':'';
function gItems(g,me_,t){const o=[],a=bmMine(g,t),im=(me_.immUntil||0)>t;
  myItems(g).forEach(i=>{const [ic_,n,d]=ITX(g,i),used=!!(me_.used&&me_.used[i.id]),run=i.type==='bm'&&a&&a.id===i.id;
    o.push({dk:'bi:'+i.id,i:ic_,n,d,src:ISRC(i.id),off:used&&!run,run,s:run?cdT(a.end,'läuft '):used?'eingesetzt':i.type==='bm'?`${bmRv(g.s)} m · ${fmt(bmTv(g.s)*1000)}`:i.type==='radar'?sbV(g.s)+' s':fmt(i.sec*1000),
      can:!used&&!(i.type==='bm'&&a)&&!(i.type==='imm'&&im),why:used?'Schon eingesetzt.':i.type==='bm'&&a?'Dein anderes Radar läuft noch.':i.type==='imm'&&im?'Dein Schutz läuft noch.':'',
      go:i.type==='radar'?`useRadar('${i.id}')`:i.type==='bm'?`useBm('${i.id}')`:`useImm('${i.id}',${i.sec})`})});
  if(hkHolder(g)===uid)o.push({dk:'bi:cm',i:'sat',n:'Gegenüberwachung',d:`Alle Hider sehen ${hkRv(g)} s lang die Standorte aller Hunter. Die Hunter bekommen sofort eine Meldung.`,src:'aus dem Hack',s:hkRv(g)+' s',can:true,go:'hkCmUse()'});
  return o}
function gBonH(g,me_,t){const o=gItems(g,me_,t);if(!o.length)return'';
  return `<div class=gsec><h3>Deine Boni</h3><small class=mut>Antippen zum Einsetzen</small></div><div class=gbons>${o.map(gBtn).join('')}</div>`}
// --- Hider: Aufträge
function gTasks(g,t){const T=g.tasks||{},o=[],im=g.s.imm||120,bo=bonOn(g),d_=k=>pos&&k&&k.loc?Math.round(D(pos,k.loc)):null;
  ['sh','ev'].forEach(id=>{const k=T[id];if(!k||t<k.t0)return;const d=d_(k),near=d!==null&&d<=40;
    if(id==='sh'){const r=rankOf(k.in,uid),ins=Object.keys(k.in||{}).length;
      if(r)o.push({id,i:'home',n:'Safehouse',sub:`Eingecheckt, Platz ${r}`+(r>2?' (ohne Belohnung)':''),done:1,r:gOk});
      else if(ins>=2)o.push({id,i:'home',n:'Safehouse',sub:'Beide Plätze vergeben',done:1});
      else o.push({id,i:'home',n:`Safehouse · ${2-ins} ${2-ins===1?'Platz':'Plätze'} frei`,sub:`Belohnung: Immunität ${fmt(im*1000)}`+(ins?'':` (Platz 2: ${fmt(im*500)})`),d,r:near?gG('Einchecken',"chk('sh')"):gDst(d)})}
    else o.push({id,i:'exit',n:'Evakuierung',sub:'Hier bist du in Sicherheit',d,r:near?gG('Bestätigen',"chk('ev')"):gDst(d)})});
  Object.keys(T).filter(isDd).sort().forEach(id=>{const k=T[id];if(t<k.t0)return;const mA=k.a===uid,mB=k.b===uid;if(!mA&&!mB)return;const d=d_(k),near=d!==null&&d<=40,
      mine=bo?myItems(g).find(i=>i.id===id+(mA?'a':'b')):null;
    if(k.ex)o.push({id,i:'box',n:'Dead Drop',sub:'Verfallen: dein Partner ist ausgeschieden',done:1});
    else if(k.fin||k.pick||(mA&&k.dep))o.push({id,i:'box',n:'Dead Drop',sub:mine?'Erledigt · Belohnung: '+ITN(mine):'Erledigt',done:1,r:gOk});
    else if(k.sol===uid)o.push({id,i:'box',n:'Dead Drop allein erledigen',sub:solSb(g,k),c:k.cmp,d,r:near?gG('Bestätigen',`chk('${id}')`):gDst(d)});
    else if(mA)o.push({id,i:'box',n:'Dead Drop deponieren',sub:bo?'Belohnung: Dossier (Zufall)':'Datenträger ablegen',d,r:near?gG('Deponieren',`chk('${id}')`):gDst(d)});
    else if(!k.dep)o.push({id,i:'box',n:'Dead Drop abholen',sub:'Warte, bis dein Informant deponiert hat',d:1e7,r:'<span class=gdst>wartet</span>'});
    else o.push({id,i:'box',n:'Dead Drop abholen',sub:k.cmp?'Kompromittiert · '+HNP(g)+' kennen den Ort':bo?'Belohnung: der andere Bonus aus dem Dossier':'Datenträger abholen',c:k.cmp,d,r:near?gG('Abholen',`chk('${id}')`):gDst(d)})});
  Object.keys(T).filter(isMt).sort().forEach(id=>{const k=T[id];if(t<k.t0)return;const mA=k.a===uid,mB=k.b===uid;if(!mA&&!mB)return;
    const ot=mA?k.b:k.a,on=esc((P()[ot]||{}).name||'Partner'),bon=bo&&!k.sol,my=(k.p||{})[uid]||{},op=(k.p||{})[ot]||{},CH=MTC(g);
    if(k.ex)return o.push({id,i:'meet',n:'Meeting',sub:'Verfallen: dein Partner ist ausgeschieden',done:1});
    if(k.fin)return o.push({id,i:'meet',n:'Meeting mit '+on,sub:bon&&my.c?'Erledigt · erhalten: '+CH[my.c]:'Erledigt',done:1,r:gOk});
    if(k.sol===uid){const d=d_(k),near=d!==null&&d<=40;return o.push({id,i:'meet',n:'Meeting allein erledigen',sub:solSb(g,k),c:k.cmp,d,r:near?gG('Bestätigen',`chk('${id}')`):gDst(d)})}
    const d=mtD(k),near=d!==null&&d<=40,can=near&&(!bon||(my.c&&my.c!==op.c));
    o.push({id,i:'meet',n:'Meeting mit '+on,sub:bon?(my.c?`Deine Wahl: ${CH[my.c]}`+(op.c?` · ${on}: ${CH[op.c]}`:''):'Wähle deinen Bonus'):'Trefft euch und bestätigt',d:d===null?1e6:d,
      r:my.ok?'<span class=gdst>bestätigt</span>':bon&&!my.c?gG('Wählen',`gdShow('t:${id}')`):can?gG('Bestätigen',`mtConfirm('${id}')`):gDst(d)})});
  return o}
const MTC=g=>({bm:'Hunter-Radar',rad:'Satellitenbild',imm:'Immunität '+fmt((g.s.imm||120)*1000)});
function gTaskH(g,t,me_){const o=gTasks(g,t),H=hkSt(g,t);let x='';
  if(H&&H.seen){const k=H.k,Z=hkZv(g),d=pos?Math.max(0,Math.round(D(pos,k.loc))-Z):null,inv=H.run&&H.run.p&&H.run.p[uid]&&!(H.run.x&&H.run.x[uid]);
    if(inv)x=hkHCard(g,t,me_);
    else if(H.run)o.push({id:'hk',i:'hack',n:'Terminal wird gehackt',sub:`${hkNames(H.run)||'Ein Hider'} hackt · ${Math.round(hkProg(g,H.run,t)*100)} % · Mithelfen macht es schneller`,d:d||0,r:d===0?gGo('Mithelfen','hkJoin()'):gDst(d)});
    else if(H.open)o.push({id:'hk',i:'hack',n:'Terminal',sub:'Belohnung: Immunität + Gegenüberwachung',d:d||0,r:d===0?gGo('Hacken','hkJoin()'):gDst(d)});
    else if(H.res)o.push({id:'hk',i:'hack',n:'Terminal',sub:H.res.k==='ok'?'Terminal gehackt':'Verteidigt von den Huntern',done:1,r:H.res.k==='ok'?gOk:''});
    else if(H.dead)o.push({id:'hk',i:'hack',n:'Terminal',sub:'Nicht mehr möglich',done:1})}
  if(!o.length&&!x)return'';
  o.sort((a,b)=>(a.done?1:0)-(b.done?1:0)||(a.d??1e7)-(b.d??1e7));
  return x+`<div class=gsec><h3>Aufträge</h3><small class=mut>Antippen für Details</small></div>`+o.map(r=>gRow(Object.assign({dk:'t:'+r.id},r,entOn()&&!r.done&&r.d!==1e7?{pn:gPin(r.id)}:{}))).join('')}
// --- Hunter: Boni
// Entrümpeln: kurze Zeile je Bonus in der Bonus-Wahl
const HBS={live:g=>`Einen Hider ${g.s.hbL||60} s live sehen`,ping:()=>'Alle Hider sofort einmal orten',bm:g=>`Hider im Umkreis von ${bmRv(g.s)} m zählen`};
const HBX={live:['live','Live-Standort',g=>`Du wählst einen Hider und siehst seinen Standort ${g.s.hbL||60} s lang live. Er bekommt eine Meldung.`],
  ping:['extra','Extra-Ping',()=>'Sofort einmal alle Hider orten (Doppelring auf der Karte). Die Hider erfahren davon.'],
  bm:['radar','Hider-Radar',g=>`Zählt ${fmt(bmTv(g.s)*1000)} lang, wie viele Hider im Umkreis von ${bmRv(g.s)} m um dich sind. Immune und hackende Hider zählen nicht. Die Hider merken nichts.`]};
function gBonHu(g,t){const tk=hbTokens(g,t),it=hbItems(g),N=g.s.hbN||2,o=[];
  tk.forEach(x=>o.push({dk:'hk:'+x.id,i:x.id==='time'?'radar':'gift',n:x.id==='time'?'Hider-Radar':'Neuer Bonus',s:x.id==='time'?'Zeitbonus':'Fang: wählen',tri:1,nw:1}));
  const bl=hbBlk(g,t);it.forEach(([id,i])=>{const X=HBX[i.k]||['gift',HBK[i.k],()=>''];o.push({dk:'hi:'+id,i:X[0],n:X[1],s:bl?'gesperrt':t>=i.av?'bereit':cdT(i.av,'in '),tri:1,off:bl||t<i.av})});
  const a=bmMine(g,t);if(a)o.push({dk:'hr',i:'radar',n:'Hider-Radar',s:cdT(a.end,'läuft '),tri:1,run:1});
  if(infOn(g))infItems(g,t).forEach(x=>o.push(x));
  return `<div class=gsec><h3>Deine Boni · ${it.length}/${N}</h3><small class=mut>${o.length?'Antippen zum Einsetzen':''}</small></div>`+(o.length?`<div class=gbons>${o.map(gBtn).join('')}</div>`:`<small class=mut>Noch keine Boni. Nach einem Fang darfst du einen wählen${(g.s.hbT||0)>0?`, zur Minute ${g.s.hbT} gibt es das Hider-Radar`:''}.</small>`)}
// --- Fenster
let gdK=null,mtSel={};
function gdShow(k){gdK=k;gdSync()}
function gdClose(){gdK=null;hbPick=null;hbLive=null;shClose('gd');panel(1)}
addEventListener('keydown',e=>{if(e.key==='Escape'&&gdK)gdClose()});
const GDTK=['box','hack','meet'];   // Aufgaben-Blätter: Symbol im Kopf lila wie im Dock
function gdHead(i,n,sub,tri){GDH={t:n,hp:`<span class="gci${tri?' tri':''}${GDTK.includes(i)?' tk':''}">${tri?GTRI:''}${ic(i)}</span>`};return sub?`<small class=sub>${sub}</small>`:''}   // Titel und Symbol gehen in den Kopf des Blatts
function gdBody(k,g,t,me_){const [kind,id]=k.split(/:(.*)/);
  if(kind==='bi'){const b=gItems(g,me_,t).find(x=>x.dk===k);if(!b)return null;
    return gdHead(b.i,b.n,b.src)+`<p>${b.d}</p>`+(b.can?`<div class=row><button class=g onclick="gdClose()">Später</button><button class=guse onclick="${b.go};gdClose()">Jetzt einsetzen</button></div>`:`<p><b>${b.why||'Gerade nicht möglich.'}</b></p><button class=g onclick="gdClose()">Schließen</button>`)}
  if(kind==='t'){if(isMt(id))return gdMeet(g,t,id);
    if(id==='hk'){const c=hkHCard(g,t,me_);return c?c.replace('<div class=tk>','<div>')+`<button class=g onclick="gdClose()">Schließen</button>`:null}
    const T=g.tasks||{},ids=[];['sh','ev'].forEach(i=>{if(T[i]&&t>=T[i].t0)ids.push(i)});Object.keys(T).filter(isDd).sort().forEach(i=>{const q=T[i];if(t>=q.t0&&(q.a===uid||q.b===uid))ids.push(i)});
    Object.keys(T).filter(isMt).sort().forEach(i=>{const q=T[i];if(t>=q.t0&&(q.a===uid||q.b===uid))ids.push(i)});
    const cs=hTasks(g,t).split('<div class=tk>').slice(1),c=cs[ids.indexOf(id)];if(!c)return null;
    return '<div>'+c+`<button class=g onclick="gdClose()" style="margin-top:4px">Schließen</button>`}
  if(kind==='hk'||kind==='hi'||kind==='hr')return gdHb(g,t,kind,id);
  if(kind==='if'||kind==='ib'||kind==='ia')return infGd(g,t,kind,id);
  if(kind==='tl'){let x=gTaskH(g,t,me_);if(x&&entOn())x=x.replace(/<small>Belohnung[^<]*<\/small>/g,'');return x?gdHead('box','Aufgaben')+x.replace(/<div class=gsec>.*?<\/div>/,''):null}
  if(kind==='hh'){const x=hkHunterCard(g,t,me_);return x?gdHead('hack','Terminal')+(entOn()?x.replace(/<div class=hd>[\s\S]*?<\/div>/g,''):x):null}   // Blattkopf sagt schon „Terminal“
  return null}
function gdMeet(g,t,id){const k=(g.tasks||{})[id];if(!k)return null;const ot=k.a===uid?k.b:k.a,on=esc((P()[ot]||{}).name||'Partner'),my=(k.p||{})[uid]||{},op=(k.p||{})[ot]||{},CH=MTC(g),bon=bonOn(g)&&!k.sol;
  if(k.fin||k.ex||k.sol)return gdHead('meet',k.sol&&!k.b?'Meeting allein':'Meeting mit '+on)+`<p>${k.fin?'Treffen erfolgreich.'+(bon&&my.c?' Du hast '+CH[my.c]+' erhalten.':''):k.ex?'Verfallen: dein Partner ist ausgeschieden.':solTx(g,k)}</p><button class=g onclick="gdClose()">Schließen</button>`;
  const sel=mtSel[id]||my.c||'',d=mtD(k),near=d!==null&&d<=40,can=near&&(!bon||(my.c&&my.c!==op.c));
  const opt=(c,i,n,tx)=>`<button class="gopt${sel===c?' on':''}${op.c===c?' taken':''}" ${my.ok?'disabled':''} onclick="mtSel['${id}']='${c}';gdSync()"><span class=gci>${ic(i)}</span><span><b>${n}</b><small>${tx}</small>${op.c===c?`<small class=gtk>${on} hat das schon gewählt</small>`:''}</span></button>`;
  if(klOn()){   // Befund 3: Antippen = gewählt, eine Statuszeile, Nachricht im Kopf, Entfernung als Zeile
    const kopt=(c,i,n,tx)=>`<button class="gopt${my.c===c?' on':''}${op.c===c?' taken':''}" ${my.ok?'disabled':''} onclick="mtSel['${id}']='${c}';mtChoice('${id}','${c}')"><span class=gci>${ic(i)}</span><span><b>${n}</b><small>${tx}</small></span>${my.c===c?`<span class=gsel>${ic('check')}</span>`:''}</button>`;
    let b=gdHead('meet','Meeting mit '+on);
    GDH.ex=`<button class=hdb onclick="chOpenDm('${ot}');gdClose()" aria-label="Nachricht an ${on}">${ic('chat')}</button>`;
    if(bon)b+=kopt('bm','radar','Hunter-Radar',`${fmt(bmTv(g.s)*1000)} lang Hunter in ${bmRv(g.s)} m zählen`)+kopt('rad','sat','Satellitenbild',`Standorte aller Hunter als Momentaufnahme (${sbV(g.s)} s sichtbar)`)
      +`<small class=mut>${on}: ${op.c?CH[op.c]+(op.c===my.c?' – wählt anders!':''):'wählt noch'}${op.ok?' · hat bestätigt':''}</small>`;
    if(my.ok)return b+(mbOn()?`<button class=g disabled>Warte auf Partner …</button>`:`<p><b>Du hast bestätigt.</b> Warte auf ${on}.</p>`)+`<button class=lnk onclick="mtUndo('${id}')">Bestätigung zurücknehmen</button>`;
    return b+(can?`<button onclick="mtConfirm('${id}')">Treffen bestätigen</button>`:d!==null&&d<=40?`<p class=gfar>${ic('meet')}<span>${bon&&!my.c?'Erst einen Bonus wählen':'Ihr müsst verschieden wählen'}</span></p>`
      :`<p class=gfar>${ic('zone')}<span>${d===null?'Standort von '+on+' unbekannt':`Noch <b>${d} m</b> zu ${on}`}</span><small>dann bestätigen</small></p>`)}
  let b=gdHead('meet','Meeting mit '+on,'Einigt euch im privaten Chat auf einen Ort.');
  if(bon){b+=`<p>Jeder wählt einen Bonus, ihr müsst unterschiedlich wählen.</p>`+opt('bm','radar','Hunter-Radar',`Zählt ${fmt(bmTv(g.s)*1000)} lang die Hunter in ${bmRv(g.s)} m.`)+opt('rad','sat','Satellitenbild',`Zeigt ${sbV(g.s)} s lang alle Hunter.`);
    b+=`<small class=mut>${on} wählt: ${op.c?CH[op.c]:'noch nichts'} · ${op.ok?'hat bestätigt ✓':'noch nicht bestätigt'}</small>`;
    if(!my.ok)b+=sel&&sel!==my.c?`<button class=guse onclick="mtChoice('${id}','${sel}')">${my.c?'Wahl ändern':'Wahl einloggen'}: ${CH[sel]}</button>`:my.c?`<small class=gok>✓ Eingeloggt: ${CH[my.c]}</small>`:`<small class=mut>Tippe einen Bonus an, dann einloggen.</small>`}
  b+=my.ok?`<p><b>Du hast das Treffen bestätigt.</b> Warte auf ${on}.</p><button class=g onclick="mtUndo('${id}')">Bestätigung zurücknehmen</button>`
    :`<button ${can?'':'class=g disabled'} onclick="mtConfirm('${id}')">Treffen bestätigen${can?'':(d===null?' (Standort des Partners unbekannt)':d>40?' (noch '+d+' m)':bon&&!my.c?' (erst Wahl einloggen)':bon?' (Wahl muss sich unterscheiden)':'')}</button>`;
  return b+`<div class=row><button class=g onclick="chOpenDm('${ot}');gdClose()">Nachricht an ${on}</button><button class=g onclick="gdClose()">Schließen</button></div>`}
function gdHb(g,t,kind,id){const it=hbItems(g),N=g.s.hbN||2,full=it.length>=N;
  if(hbPick)return gdHead('gift','Vorrat voll','',1)+`<p>Welchen Bonus ersetzt du durch ${HBK[hbPick.k]}?</p>`+it.map(([iid,i])=>`<button class=g onclick="hbSwap('${iid}');gdClose()">${HBK[i.k]} abgeben</button>`).join('')+`<button class=g onclick="hbPick=null;gdSync()">Zurück</button>`;
  if(hbLive){const hs=Object.entries(P()).filter(([q,p])=>p.role==='hider'&&p.state==='alive').sort((a,b)=>String(a[1].name).localeCompare(String(b[1].name)));
    return gdHead('live','Live-Standort','Wessen Standort willst du live sehen?',1)+hs.map(([q,p])=>`<button class=g onclick="hbLiveGo('${q}');gdClose()">${esc(p.name)}</button>`).join('')+`<button class=g onclick="hbLive=null;gdSync()">Zurück</button>`}
  if(kind==='hr'){const a=bmMine(g,t);if(!a)return null;return gdHead('radar','Hider-Radar',cdT(a.end,'läuft noch '),1)+`<p>${HBX.bm[2](g)}</p><button class=g onclick="gdClose()">Schließen</button>`}
  if(kind==='hk'){const x=hbTokens(g,t).find(q=>q.id===id);if(!x)return null;
    const fl=full?`<p><small class=mut>Dein Vorrat ist voll (${it.length}/${N}): Beim Übernehmen gibst du einen anderen Bonus ab. Bis du dich entscheidest, sind deine Boni gesperrt.</small></p>`:'',vf=full?`<button class=g onclick="hbForfeit('${id}');gdClose()">Verfallen lassen</button>`:'';
    if(id==='time')return gdHead('radar','Neuer Bonus: Hider-Radar','Zeitbonus',1)+`<p>${HBX.bm[2](g)}</p>`+fl+`<div class=row><button class=g onclick="gdClose()">Später</button><button class=guse onclick="hbChoose('time','bm',${x.base});if(!hbPick)gdClose();else gdSync()">${full?'Tauschen':'Übernehmen'}</button></div>`+vf;
    const opt=(kk)=>`<button class=gopt onclick="hbChoose('${id}','${kk}',${x.base});if(!hbPick)gdClose();else gdSync()"><span class="gci tri">${GTRI}${ic(HBX[kk][0])}</span><span><b>${HBX[kk][1]}</b><small>${entOn()&&HBS[kk]?HBS[kk](g):HBX[kk][2](g)}</small></span></button>`;
    return gdHead('gift','Neuer Bonus',x.lbl,1)+(entOn()?'':`<p>Wähle einen Bonus.</p>`)+opt('live')+opt('ping')+fl+vf+`<button class=g onclick="gdClose()">Später</button>`}
  const i=hbMine(g)[id];if(!i||i.u||i.d)return null;const X=HBX[i.k]||['gift',HBK[i.k],()=>''],rd=t>=i.av;
  if(hbBlk(g,t)){const tk=hbTokens(g,t)[0];return gdHead(X[0],X[1],'gesperrt',1)+`<p>${X[2](g)}</p><p><small class=mut>Dein Vorrat ist voll und ein neuer Bonus wartet. Entscheide erst: tauschen oder verfallen lassen.</small></p><div class=row><button class=g onclick="gdClose()">Später</button><button class=guse onclick="gdShow('hk:${tk.id}')">Neuer Bonus</button></div>`}
  return gdHead(X[0],X[1],rd?'bereit':cdT(i.av,'bereit in '),1)+`<p>${X[2](g)}</p>`+(rd?`<div class=row><button class=g onclick="gdClose()">Später</button><button class=guse onclick="hbUse('${id}');if(!hbLive)gdClose();else gdSync()">Jetzt einsetzen</button></div>`:`<button class=g onclick="gdClose()">Schließen</button>`)}
// onboard (Impeccable 20.12., Manuel): Erklärungen nur auf Abruf – kleines „?“ im Blattkopf, Text erst nach Antippen, für alle anderen unsichtbar
const GL={sat:'<b>Satellitenbild:</b> Alle Hunter erscheinen kurz auf deiner Karte.',rad:'<b>Hunter-Radar:</b> Zählt eine Zeit lang die Hunter in deiner Nähe, ohne Richtung. Die Hunter merken nichts davon.',
  imm:'<b>Immunität:</b> Du tauchst bei keinem Ping auf und kannst nicht live geortet werden. Fangen kann man dich trotzdem.'};
function gdHelp(k,g){const [kind,id]=k.split(/:(.*)/),p=x=>`<p>${x}</p>`;
  if(kind==='t'&&id==='sh')return p('Zwei Plätze: Wer zuerst eincheckt, bekommt Immunität, der Zweite die halbe Zeit. Du setzt sie später selbst ein, wann du willst.')+p(GL.imm);
  if(kind==='t'&&id==='ev')return p('Nur im Modus Mission: Wer den Abholpunkt erreicht und bestätigt, ist in Sicherheit.');
  if(kind==='t'&&id==='hk')return p('Die Hunter kennen die Terminal-Zone und sehen den Fortschritt. Mit Helfern geht es schneller. Wer die Zone länger als 10 s verlässt, scheidet aus dem Hack aus.')
    +p('<b>Gelingt der Hack:</b> Alle Beteiligten bekommen Immunität und die Gegenüberwachung. Setzt der Hacker sie ein, sehen alle Hider die Hunter eine Zeit lang live. Die Hunter werden gewarnt.')
    +p('<b>Scheitert er</b> (alle Hacker gefangen oder alle Versuche abgebrochen), bekommt ein Hunter das Sperrgebiet.');
  if(kind==='t'&&isDd(id))return p('Ein Hider legt das Dossier am markierten Ort ab, ein zweiter holt es dort ab. Darin liegen ein Satellitenbild und ein Hunter-Radar: Wer ablegt, bekommt eines davon per Zufall, wer abholt, das andere.')+p(GL.sat)+p(GL.rad);
  if(kind==='t'&&isMt(id))return p('Macht im privaten Chat einen Treffpunkt aus. Vorher wählt jeder seine Belohnung, nicht beide dieselbe. Seid ihr höchstens 40 m auseinander, bestätigt ihr beide das Treffen.')+p(GL.sat)+p(GL.rad);
  if(kind==='hh')return p('Die Hider hacken in dieser Zone. Fangt ihr alle Hacker oder brechen sie alle Versuche ab, bekommt einer von euch das Sperrgebiet: einen Kreis in der Zone, in dem jeder Hider nach kurzer Vorwarnung live angezeigt wird, bis er hinausgeht.');
  return ''}
// Erklärung klappt nur selbst auf (nach oben, das Blatt wächst), der Rest bleibt stehen; kein Neuaufbau des Blatts
function hlpT(){ui.hlp=!ui.hlp;if(!entOn()){gdSync();return}const e=$('gd'),w=e&&e.querySelector('.hlpw'),b=e&&e.querySelector('.hlpb');
  if(!w){gdSync();return}w.classList.toggle('on',ui.hlp);if(b){b.classList.toggle('on',ui.hlp);b.setAttribute('aria-expanded',ui.hlp)}
  clearTimeout(hlpT.t);hlpT.t=setTimeout(()=>{const d=e.querySelector('.bd'),h=e.querySelector('.hd2');if(d)d._v=null;gdSync()},340)}
function gdSync(){let e=$('gd');const g=G,me_=g&&P()[uid];
  if(!gdK||!g||g.status!=='running'||!me_||me_.state!=='alive'){gdK=null;if(e)shClose(e);return}
  if(e&&e.contains(document.activeElement)&&document.activeElement.tagName==='INPUT')return;
  GDH={t:'',hp:'',ex:''};let b=gdBody(gdK,g,now(),me_);if(!b){gdK=null;if(e)shClose(e);return}
  // Feinschliff 9: Aufgaben-Blätter ohne eigenen Kopf → Überschrift aus dem Inhalt (TH) in den Blattkopf holen, nicht doppelt
  if(!GDH.t){const m=b.match(/<div class=hd>(<svg[\s\S]*?<\/svg>)([^<]*)<\/div>/);if(m){GDH={t:m[2],hp:`<span class="gci tk">${m[1]}</span>`};b=b.replace(m[0],'')}}
  if(klOn())b=klTask(b);
  const hl=gdHelp(gdK,g);if(!hl)ui.hlp=false;
  shOpen({id:'gd',t:GDH.t,hp:GDH.hp,x:klOn(),hx:(GDH.ex||'')+(hl?`<button class="hlpb${ui.hlp?' on':''}" onclick="hlpT()" aria-label="So funktioniert's" aria-expanded="${!!ui.hlp}">?</button>`:''),
    nf:entOn(),h:!entOn()?(hl&&ui.hlp?`<div class=hlpx>${hl}</div>`:'')+`<div class=gdx>${b}</div>`:(hl?`<div class="hlpw${ui.hlp?' on':''}"><div class=hlpx>${hl}</div></div>`:'')+`<div class=gdx>${b}</div>`,close:()=>{ui.hlp=false;if(gdK){gdK=null;hbPick=null;hbLive=null;panel(1)}}})}
let GDH={t:'',hp:''};
// Befund 2/8 (klOn): ausgegraute Knöpfe „X (noch 202 m)“ → Zeile mit Entfernung, „Ort nicht erreichbar?“ als Textlink, „Schließen“ weg (✕ im Kopf)
function klTask(b){return b.replace(/<button (?:class="?g"? )?disabled[^>]*>([^<]*?)\s*\((noch (\d+) m|warte auf GPS|Standort des Partners unbekannt)\)<\/button>/g,(m,l,w,d)=>
    `<p class=gfar>${ic('zone')}<span>${d?`Noch <b>${d} m</b> bis zum Ort`:w==='warte auf GPS'?'Warte auf GPS':'Standort des Partners unbekannt'}</span><small>dann ${esc(l.trim())}</small></p>`)
  .replace(/<button class="s g" onclick="rr\(/g,'<button class="lnk rrl" onclick="rr(')
  .replace(/<button class=g onclick="gdClose\(\)"[^>]*>Schließen<\/button>/g,'')
  .replace(/<div class=row><button class=g onclick="gdClose\(\)">Schließen<\/button><\/div>/g,'')}
// §DOCK Dock unten im Spiel (KONZEPT_Design.md „Gerüst“, „Status“, Feature-Zuordnung „Spiel“): Statuszeile (wer bin ich, wie geht es mir;
// Zustände aus TS.st des Sekundentakts, Countdowns m:ss über cdT) · bis zu 5 Symbole (Boni, Terminal, Informanten) · eine Hauptaktion.
// Hider: Hauptaktion = dringendste Aufgabe (in Reichweite als lila Hauptknopf, sonst nächste + Zähler). Hunter: „Fang melden“, mit Festsetzen
// als zweiter Knopf daneben (Variante A, Manuel 18.12.). Zuschauer/Ausgeschiedene: Statuszeile, Tippen öffnet das Spieler-Blatt.
// Antippen der Statuszeile öffnet den Lagebericht (Reiter Lage: Wertung, Hider-Status). Fang-Raster, Festsetzen-Wahl, Aufgabenliste = Blätter.
const SPT={spec:'Du schaust zu',caught:'Du wurdest gefangen',dq:'Disqualifiziert (GPS-Signal verloren)',safe:'Du bist in Sicherheit',quit:'Du hast aufgegeben'};
const dkBn=(o,cls='')=>`<button class="bn ${cls}${o.off?' cool':''}${o.run?' on':''}" onclick="gdShow('${o.dk}')" aria-label="${esc(String(o.n).replace(/<[^>]*>/g,''))}">${ic(o.i)}${o.nw?'<i>neu</i>':o.cd?`<i class=cd>${cdT(o.cd,'')}</i>`:''}</button>`;
const dkMe=(hu,k)=>{let s=SHPL(hu,colOf(k),inkOf(k),letOf(k));if(hu&&G&&zth(G))s=s.replace('stroke="#fff"','stroke="#7ee04a"');return `<span class=me>${s}</span>`};   // Feinschliff 11: wie auf der Karte (Buchstabe, Zombie grün)
// Zustand für die Statuszeile: [Titel-HTML, Zeile darunter, Farbe]
// Vorschlag 4 (19.12.): Die Zeile unter der Rolle zeigt, was sonst nirgends steht (der Ping steht schon oben):
// Hider = offene Aufgaben + bereite Boni
function dkHi(g,m,t){let a=0,b=0;try{a=gTasks(g,t).filter(x=>!x.done).length;const H=hkSt(g,t);if(H&&H.seen&&(H.open||H.run))a++}catch(e){}   // Terminal zählt mit wie in der Aufgabenliste (gTaskH)
 try{b=gItems(g,m,t).filter(x=>x.can&&!x.off).length}catch(e){}
  const p=[a?a+(a===1?' Aufgabe offen':' Aufgaben offen'):'',b?b+(b===1?' Bonus bereit':' Boni bereit'):''].filter(Boolean);return p.join(' · ')||'Keine Aufgabe offen'}
function dkState(g,m,t,run){const st=TS.st.filter(x=>!x.two),two=TS.st.filter(x=>x.two),val=x=>x.e?cdT(x.e,''):(x.v||''),
    sub2=two.map(x=>`${x.l} ${val(x)}`).join(' · ');
  const zl=m.role==='hunter'&&zLock(g,uid),fh=m.role==='hider'&&FSH&&FSH.ok&&FSH.a&&!FSH.done&&t<FSH.t0+fsTv(g);
  if(fh){const q=P()[FSH.h]||{};return[`<em>Bleib stehen</em> · <span id=fscd>${fmt(FSH.t0+fsTv(g)-t)}</span>`,esc(q.name||'Ein '+HN(g))+' hat dich im Visier','var(--xping)']}
  if(zl){const ph=(ZV&&ZV.ph)||'in';return[`<em>Verwandlung</em>${ph==='in'?` · <span id=zcd>${fmt(ZV?ZV.rem:zDur(g))}</span>`:''}`,ph==='out'?'Zurück zum Fangort!':ph==='pause'?'Pausiert: kein Standort':'Bleib im grünen Kreis am Fangort','var(--ok)']}
  if(st.length){const x=st[0],rl=m.role==='hider'?'Hider':bty(g)&&m.tm?esc(tmName(g,m.tm)):HN(g),lb=x.l.charAt(0).toLowerCase()+x.l.slice(1);   // Rolle bleibt stehen (Manuel 19.12.)
    return[`${rl} · <em>${lb}</em>${x.e||x.v?' · '+val(x):''}`,sub2||x.x||(m.role==='hider'&&run?dkHi(g,m,t):''),x.c]}
  if(m.role==='hider'){return['Hider · <em>frei</em>',sub2||(t<rs(g)?'Lauf los, die '+HNP(g)+' warten noch':run?dkHi(g,m,t):''),'var(--ok)']}
  const pend=run&&Object.entries(g.catches||{}).find(([k,c])=>c.hunter===uid&&c.status==='pending'&&P()[k]);
  if(pend)return[`Warte auf ${esc(P()[pend[0]].name)} · ${cdT(pend[1].t+30000,'')}`,'Bestätigung läuft','var(--ac)'];
  const fm=run&&fsOn(g)?fsHunt(g,t):null;if(fm)return[`${esc((P()[fm.h]||{}).name||'?')} festgesetzt · ${cdT(fm.t+fsTv(g),'')}`,'Hin da, bevor die Zeit abläuft','var(--xping)'];
  const nf=Object.values(g.catches||{}).filter(c=>c&&c.status==='done'&&c.hunter===uid).length;
  if(bty(g)&&m.tm){const r=tmRank(g),i=r.findIndex(x=>x.n===m.tm),me=r[i]||{f:0},o=r.find(x=>x.n!==m.tm);
    return[`<em style="color:${tmCols(g)[m.tm]!=null?PAL[tmCols(g)[m.tm]%12]:'var(--fg)'}">${esc(tmName(g,m.tm))}</em>`,sub2||(`${me.f} ${me.f===1?'Fang':'Fänge'}`+(r.length>1?` · Platz ${i+1}`:'')),'var(--fg)']}   // F5: Fänge in die Unterzeile, Teamname bleibt lesbar
  const mt=Object.entries(P()).filter(([k,p])=>k!==uid&&p.role==='hunter'&&isPl(p)).map(([k,p])=>esc(p.name));
  return[`${HN(g)} · ${nf} ${nf===1?'Fang':'Fänge'}`,sub2||(t<rs(g)?cdT(rs(g),'Start in '):mt.length?'mit '+mt.join(', '):''),'var(--fg)']}
function dockRun(g,m,t,host,run){
  if(isSpec(m)){const hs=Object.values(P()).filter(p=>p.role==='hider'&&isPl(p)),fr=hs.filter(p=>p.state==='alive').length;
    return `<div class=st onclick="spOpen()" role=button><span class=me>${ic('users')}</span><div class=tx><b>${SPT[m.state]||'Zuschauer'}</b><span>${fr} von ${hs.length} Hidern frei, du siehst alle</span></div><button class=tb>Spieler ${ic('chev')}</button></div>`}
  const [ti,sub,c]=dkState(g,m,t,run),me=dkMe(m.role==='hunter',uid);let bn=[],a='';
  if(m.role==='hider'){
    gItems(g,m,t).forEach(o=>bn.push(dkBn(klOn()&&o.run&&bmMine(g,t)?Object.assign({},o,{cd:bmMine(g,t).end}):o)));
    const tk=gTasks(g,t).filter(r=>!r.done&&r.d!==1e7),H=hkSt(g,t);
    if(H&&H.seen&&(H.open||H.run))tk.push({id:'hk',i:'hack',n:H.run?'Terminal wird gehackt':'Terminal',d:pos?Math.max(0,Math.round(D(pos,H.k.loc))-hkZv(g)):null,r:(H.run&&H.run.p&&H.run.p[uid]&&!(H.run.x&&H.run.x[uid]))?{l:'Hack läuft',j:"gdShow('t:hk')"}:pos&&D(pos,H.k.loc)<=hkZv(g)?{l:H.run?'Mithelfen':'Hacken',j:'hkJoin()'}:null});
    const pn=tkPn();tk.sort((x,y)=>(pn?(x.id===pn?0:1)-(y.id===pn?0:1):0)||(x.r&&x.r.j?0:1)-(y.r&&y.r.j?0:1)||(x.d??1e7)-(y.d??1e7));
    if(tk.length){const x=tk[0],more=tk.length-1,dd=x.d!=null&&x.d<1e6?` <small>· ${gDis(x.d)}</small>`:'';
      const nm=x.n.replace(/ ·.*$/,''),vb=x.r&&x.r.l==='Wählen'?'Bonus wählen':x.r&&x.r.l,lb=!vb||nm.toLowerCase().includes(vb.toLowerCase())?nm:nm+': '+vb;
      const mb=more?`<button class="btn sec sm" style="color:var(--task)" onclick="gdShow('tl')" aria-label="Alle Aufgaben">+${more}</button>`:'';
      a=x.r&&x.r.j?(entOn()&&more?`<div class=two><button class="btn t" onclick="${x.r.j}">${ic(x.i)}${lb}</button>${mb}</div>`:`<button class="btn t" onclick="${x.r.j}">${ic(x.i)}${lb}</button>`)
        :`<div class=two><button class="btn sec" onclick="gdShow('t:${x.id}')">${ic(x.i)}${x.n.replace(/ ·.*$/,'')}${dd}</button>${more?`<button class="btn sec sm" style="color:var(--task)" onclick="gdShow('tl')" aria-label="Alle Aufgaben">+${more}</button>`:''}</div>`}
    else if(gTasks(g,t).length)bn.push(`<button class="bn tk" onclick="gdShow('tl')" aria-label="Aufgaben">${ic('box')}</button>`)}
  else{const zl=zLock(g,uid);
    if(run&&hbOn(g)){const tk=hbTokens(g,t),it=hbItems(g);if(klOn()){const gs=tk.filter(x=>x.id!=='time');tk.filter(x=>x.id==='time').forEach(x=>bn.push(dkBn({dk:'hk:'+x.id,i:'radar',n:'Hider-Radar',nw:1},'hu')));   // Befund 10: gleiche Bonus-Wahlen als ein Symbol mit Zahl
        if(gs.length)bn.push(dkBn({dk:'hk:'+gs[0].id,i:'gift',n:gs.length>1?gs.length+' neue Boni':'Neuer Bonus',nw:1},'hu').replace('<i>neu</i>',gs.length>1?`<i class=cnt>${gs.length}</i>`:'<i>neu</i>'))}
      else tk.forEach(x=>bn.push(dkBn({dk:'hk:'+x.id,i:x.id==='time'?'radar':'gift',n:x.id==='time'?'Hider-Radar':'Neuer Bonus',nw:1},'hu')));
      const bl=hbBlk(g,t);it.forEach(([id,i])=>{const X=HBX[i.k]||['gift',HBK[i.k]];bn.push(dkBn({dk:'hi:'+id,i:X[0],n:X[1],off:bl||t<i.av,cd:!bl&&t<i.av?i.av:0},'hu'))});   // gesperrt: neuer Bonus wartet bei vollem Vorrat
      const r=bmMine(g,t);if(r)bn.push(dkBn({dk:'hr',i:'radar',n:'Hider-Radar',run:1,cd:klOn()?r.end:0},'hu'))}
    if(run&&infOn(g))infItems(g,t).forEach(x=>bn.push(dkBn(x,'hu')));
    if(run&&hkHunterCard(g,t,m))bn.push(`<button class="bn tk" onclick="gdShow('hh')" aria-label="Terminal">${ic('hack')}</button>`);
    const pend=run&&Object.values(g.catches||{}).some(c=>c.hunter===uid&&c.status==='pending');
    if(!run)a='';else if(zl)a='';
    else if(pend)a=`<button class="btn sec" disabled>Fangmeldung läuft</button>`;
    else if(fsOn(g)){const w=fsWait(g,null,t);a=`<div class=two><button class=btn onclick="cc()">${ic('catch')}Fang melden</button><button class="btn sec sm" style="color:var(--xping)" ${w?'disabled':''} onclick="fsBtn()">${w?cdT(w,''):ic('block')+'Festsetzen'}</button></div>`}
    else a=`<button class=btn onclick="cc()">${ic('catch')}Fang melden</button>`}
  return `<div class=st style="--sc:${c}"><span onclick="blTab='l';blOpen?blRender():blOpenF()" role=button style="display:contents">${me}<div class=tx><b>${ti}</b>${sub?`<span>${sub}</span>`:''}</div></span>${bn.length?`<div class="bons${bn.length>3?' n4':''}">${bn.slice(0,5).join('')}</div>`:''}</div>${a}`}
function dockSync(){const e=$('dock');if(!e)return;let h='',cl='';const g=G,m=g&&P()[uid];
  if(g&&!RV&&!IN&&g.status==='running'&&m&&m.role){const t=now();h=dockRun(g,m,t,g.host===uid,t>=rs(g));dkSheets(g);spSync()}
  else{if($('fang'))shClose('fang');if($('fsc'))shClose('fsc');if(spOn){spOn=false;shClose('sp')}
    if(IN)h='';else if(RV){h=rvDock();cl='rvd'}else if(!G)h=dockStart();else if(g.status==='lobby'&&m)h=lobDock(g,g.host===uid,m)}
  document.body.classList.toggle('dk',!!h);const k=h.replace(/(<span data-cd="[^"]*" data-p="[^"]*">)[^<]*/g,'$1');   // Countdowns zählt cdTick, sie lösen kein Neuzeichnen aus
  if(e._h!==k){const keep={};e.querySelectorAll('input[id]').forEach(i=>{keep[i.id]=[i.value,document.activeElement===i]});   // Eingaben (Name, Code) überleben das Neuzeichnen
    e._h=k;e.className=cl;anSwap(e,()=>{e.innerHTML=zx(h)},{keys:'.pv[data-p],.bn[aria-label],.chip[data-k]',enter:x=>x.classList.contains('pv')?'lob':'dkx',flash:'.chip[data-k]'});Object.entries(keep).forEach(([id,[v,f]])=>{const i=$(id);if(i&&i.type!=='hidden'){i.value=v;if(f)i.focus()}});if(RV){RV.cw=0;try{rvDraw()}catch(x){}}}}   /* Replay: Zeit und Spurlage sofort neu setzen (sonst nach Pause leer/verrutscht) */
// Blätter zur Hauptaktion: Fang-Raster (wen hast du gefangen?) und Festsetzen-Wahl; offen, solange cand bzw. fsCand gesetzt sind
function dkSheets(g){
  if(cand&&cand.length)shOpen({id:'fang',t:'Wen hast du gefangen?',ic:'catch',h:`<div class=cgr>`+cand.map(([k,p])=>{const pc=((g.catches||{})[k]||{}).status==='pending';
      return `<button class="cgt${pc?' off':''}" onclick="rq('${k}')"${pc?' aria-disabled=true':''}><span class=av style="background:${colOf(k)};color:${inkOf(k)}">${letOf(k)}</span><b>${esc(p.name)}</b>${pc?'<small>läuft</small>':''}</button>`}).join('')+`</div>`,
    close:()=>{if(cand.length){cand=[];panel(1)}}});else if($('fang'))shClose('fang');
  if(fsCand&&fsCand.length)shOpen({id:'fsc',t:'Wen hast du im Visier?',ic:'block',h:`<p class=sub>${esc(P()[uid]?(entOn()?'Ein Hider muss '+Math.round(fsTv(g)/1000)+' Sekunden stehen bleiben, wenn er höchstens '+fsRv(g)+' m entfernt ist.':'Der Hider muss in '+fsRv(g)+' m sein. Bleibt er '+fmt(fsTv(g))+' stehen, ist er gefangen.'):'')}</p><div class=cgr>`+fsCand.filter(k=>P()[k]).map(k=>`<button class=cgt onclick="fsGo('${k}')"><span class=av style="background:${colOf(k)};color:${inkOf(k)}">${letOf(k)}</span><b>${esc(P()[k].name)}</b></button>`).join('')+`</div>`,
    close:()=>{if(fsCand){fsCand=null;panel(1)}}});else if($('fsc'))shClose('fsc')}
// Zuschauer/Ausgeschiedene: Spieler-Blatt mit Status je Spieler (wie bisher die Zuschauer-Zeilen), unten „Verlassen“
let spOn=false;
function spOpen(){spOn=true;spSync()}
function spSync(){if(!spOn)return;const g=G,m=P()[uid];if(!g||g.status!=='running'||!isSpec(m)){spOn=false;shClose('sp');return}
  shOpen({id:'sp',t:'Spieler',ic:'users',h:`<p class=sub>Du siehst alle live und liest alle Chats mit. Schreiben nur in „Ausgeschieden“.</p>`+specView(g,now()),f:`<button class="btn txt" onclick="leaveGame()">Verlassen</button>`,cls:'full',close:()=>{spOn=false}})}
// Logo (Zielscheibe) und Spielerformen für Listen (gleiche Sprache wie die Karte: Hunter Dreieck, Hider Kreis)
// Logo: Dateien in logo/ (aus dev/logo/assets.py): Kopfleiste kopfleiste.svg, Begrüßung gestapelt-dunkel.svg
const SHP=(hu,c,st='#edece8')=>hu?`<svg class=sh viewBox="0 0 12 12"><path d="M6 1 L11 10.5 L1 10.5Z" fill="${c}" stroke="${st}" stroke-width="1.4" stroke-linejoin="round"/></svg>`:`<svg class=sh viewBox="0 0 12 12"><circle cx="6" cy="6" r="4.6" fill="${c}" stroke="${st}" stroke-width="1.4"/></svg>`;
// Für Tests (seit dem Ende des Ziehpanels): alles, was gerade an Bedienoberfläche zu sehen ist (Kopfleiste, Dock, offene Blätter, Vollbild, Seitenleiste)
window.__ui=()=>{const els=[$('top'),$('dock'),...document.querySelectorAll('.blatt.on'),$('full'),$('rvside')].filter(Boolean);
  return{get innerHTML(){return els.map(e=>e.innerHTML).join('\n')},get innerText(){return els.map(e=>e.innerText).join('\n')},get textContent(){return els.map(e=>e.textContent).join('\n')},
    querySelector:s=>{for(const e of els){const x=e.querySelector(s);if(x)return x}return null},querySelectorAll:s=>els.flatMap(e=>[...e.querySelectorAll(s)])}};
// §PANEL panel(force): seit dem Ende des Ziehpanels (19.12.) nur noch die Verteilstelle nach jeder Änderung: Kopfleiste, Dock, offene Blätter,
// Vollbilder (Spielstart, Ergebnis). Jede Stelle zeichnet selbst nur, wenn sich ihr Inhalt geändert hat (Countdowns über cdT/cdTick).
// Feinschliff 7: wischbare Leisten blenden zum Rand hin aus (Klasse fr/fl je nach Scrollstand)
const HFS='#chq,.rvch,#blg .blf,.rvv,#dock .chips,#top .vw,.gbons';
function hfOne(e){const r=e.scrollLeft+e.clientWidth<e.scrollWidth-2,l=e.scrollLeft>2;e.classList.toggle('hfr',r);e.classList.toggle('hfl',l)}
function hfAll(){requestAnimationFrame(()=>document.querySelectorAll(HFS).forEach(hfOne))}
addEventListener('scroll',e=>{const t=e.target;if(t&&t.matches&&t.matches(HFS))hfOne(t)},true);addEventListener('resize',hfAll);
let stDot=null;function stDotSync(){const p=!G&&!RV&&!IN&&(pos||LPOS);if(!p){if(stDot){map.removeLayer(stDot);stDot=null}return}
  if(!stDot)stDot=L.marker([p.lat,p.lng],{icon:L.divIcon({className:'mkw stdot',html:'<i></i>',iconSize:[22,22]}),keyboard:false,interactive:false}).addTo(map);else stDot.setLatLng([p.lat,p.lng])}
function panel(force){if(IN&&(G||RV))inClose();document.body.classList.toggle('st0',!G&&!RV);stDotSync();updSync();inBtn();blSync();topSync();dockSync();hfAll();
  if(RV){rlSync();rvSheetSync();rvSideSync();return}
  rlSync();startSync();
  if(!G){$('res').style.display='none';return}
  const g=G;resSync(g);lobSheet();bnSync();gdSync();if(g.status==='lobby'&&g.host===uid)balAutoQ()}
// Start (Etappe d): Karte am Standort, Kopfleiste mit Logo + „So geht's“ + Replays (+ App laden), Dock mit Name, „Spiel erstellen“, Code + Beitreten.
// Einladungslink: dasselbe Dock, nur „Lobby K7QF beitreten“. Die Replay-Liste ist ein Blatt (rlSync).
function topStart(){const nw=!LS.inS,ub=$('upb'),up=ub&&ub.dataset.on==='1';
  return `<div class="bar logo"><span class="lg lgk" role=img aria-label="Blown Cover"></span><span class=ibs>`
    +(LINKC&&nw?`<button class=chip onclick="inOpen()">${ic('info')}Neu hier?</button>`:`<button class=chip onclick="inOpen()">So geht's${nw?'<i class=dot></i>':''}</button><button class=chip onclick="rlOpen()">Replays</button>`)
    +`</span></div>`}
function dockStart(){const nm=`<label class=fld><span>Dein Name</span><input id=nm placeholder="Name" value="${esc(me.name)}" maxlength=16 autocomplete=off aria-label="Dein Name"></label>`;
  if(LINKC)return `<div class=st><span class=me>${ic('users')}</span><div class=tx><b>Du wurdest eingeladen</b><span>Lobby ${esc(LINKC)}</span></div></div>${nm}<input id=cd type=hidden value="${esc(LINKC)}"><button class=btn onclick="jn()">Lobby ${esc(LINKC)} beitreten</button><button class=lnk onclick="LINKC='';panel()">Stattdessen eigenes Spiel erstellen</button><small id=gs hidden></small>`;
  return `${nm}<button id=mkb class=btn onclick="mk()">${ic('play')}Spiel erstellen</button><div class=two><input id=cd class=code placeholder="Code" maxlength=6 autocomplete=off aria-label="Code"><button class="btn sec sm" onclick="jn()">Beitreten</button></div><small id=gs hidden></small>`}
const topLobby=g=>`<div class="bar lob"><div class=nm><small>Operation</small><b>${esc(bfName(code,g.rn||0))}</b></div><button class=inv onclick="invOpen()" aria-label="Mitspieler einladen">${ic('users')}${esc(code)}</button></div>`;
// Replay-Liste als Blatt (App: gespeicherte Dateien, Browser: „Zuletzt abgespielt“); bleibt offen gemerkt (RL.on), solange ein Replay läuft
function rlSync(){const on=RL.on&&!G&&!RV,e=$('rl');if(!on){if(e){e._q=1;shClose(e)}return}const app=RL.src==='app',c=rlCache();
  if(e&&e._n===RL.items.length)return;
  const el=shOpen({id:'rl',t:app?'Replays':'Zuletzt abgespielt',ic:'play',cls:'lob full',h:RL.items.length?`<div class=rll>${RL.items.map(f=>rlRow(f,app?c[rlKey(f)]:f.sum)).join('')}</div>`
    :`<p class=rle>${app?'Noch keine Replays gespeichert. Nach einer Runde im Ergebnis „Replay ansehen“ tippen, dann wird es gespeichert und erscheint hier.':'Hier erscheinen die Replays, die du in diesem Browser ansiehst. Gespeichert werden die letzten '+RLMAX+'.'}</p><button class="btn sec" onclick="rvPick()">${ic('dl')}Replay-Datei öffnen</button>`,   // Feinschliff 17: Aktion direkt unter dem Satz
    f:RL.items.length?`<button class="btn sec" onclick="rvPick()">Andere Datei öffnen…</button>`:'',close:()=>{const x=$('rl')||el;if(!(x&&x._q))RL.on=false}});el._n=RL.items.length;el._q=0}
// Spielstart für alle: Vollbild mit Fortschritt aus games/<code>/sp (Phase g = Standorte prüfen, o = Orte suchen); danach nahtlos das Briefing
let spTm=0;
function startSync(){const g=G,e=$('full');if(!e)return;const on=!!(g&&!RV&&!IN&&g.status==='lobby'&&g.sp&&g.sp.t&&now()-g.sp.t<120000&&!(P()[uid]||{}).w);
  if(!on){if(e._st){e._st=0;e._h='';if(g&&g.status==='running')anStartOut(e);else{e.className='';e.innerHTML=''}}if(spTm){clearInterval(spTm);spTm=0}return}
  const host=g.host===uid,hq=P()[g.host]||{},n=Object.values(P()).filter(p=>!p.lf&&!p.w).length;
  const h=`${host?'':`<div class=big>${SHPL(hq.role==='hunter',colOf(g.host),inkOf(g.host),letOf(g.host))}</div>`}<h1>${host?'Spiel startet':esc(hq.name||'Host')+' startet das Spiel'}</h1><p>Operation ${esc(bfName(code,g.rn||0))} · ${n} Spieler</p><div class=bar2><u id=spb></u></div><p class=sub>${g.sp.p==='o'?'Orte werden gesucht …':'Standorte werden geprüft …'}</p>${host&&stBusy?`<button class="btn sec" onclick="stAbort()">Abbrechen</button>`:''}`;
  if(e._h!==h){e._h=h;e.className='on dk st';e.innerHTML=zx(h)}e._st=1;if(!spTm)spTm=setInterval(spTick,150);spTick()}
function spTick(){const g=G,u=$('spb');if(!g||!g.sp||!u)return;const dt=Math.max(0,(now()-g.sp.t)/1000),p=g.sp.p==='o'?35+57*(1-Math.exp(-dt/2.2)):35*(1-Math.exp(-dt/2.5));u.style.width=p.toFixed(1)+'%'}


