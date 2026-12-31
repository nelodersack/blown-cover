// §LOBBY Lobby im neuen Gerüst (KONZEPT_Design.md „Lobby“, Etappe c, 19.12.): Karte = Spielfeld (Zonenmitte und Radius ziehen, Mindestzone
// gestrichelt), Kopfleiste Operationsname · Code · Teilen, Dock mit Spielerreihe (Formen in Spielerfarbe), Einstellungs-Chips und einer Hauptaktion.
// Jeder Chip öffnet genau ein Blatt (ui.sub = offenes Blatt, lobSheet zeichnet es bei jeder Änderung neu). Mitspieler sehen dieselben Chips nur lesend.
// Langes Drücken auf eine Form: eigene → Spieler-Blatt mit Farbwahl, fremde (Host) → Spieler-Menü.
// Balancing automatisch (Manuel 18.12.): Solange der Host einen Wert nicht von Hand geändert hat, passt balAuto ihn bei jeder Besetzungs-
// oder Einstellungsänderung an; von Hand geänderte Werte stehen in s/man/<key> (true) und bleiben, bis „zurücksetzen“. Regler-Stufe in s/bk (0…4).
const SHPL=(hu,c,ink,l)=>`<svg class=sh viewBox="0 0 36 36">${hu?`<path d="M18 3 L33 31 L3 31Z" fill="${c}" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/>`:`<circle cx="18" cy="18" r="14" fill="${c}" stroke="#fff" stroke-width="2.4"/>`}${l?`<text x="18" y="${hu?27:23}" text-anchor="middle" font-family="Barlow Condensed,Barlow,sans-serif" font-weight="700" font-size="${hu?12:14}" fill="${ink}">${esc(l)}</text>`:''}</svg>`;
// Werte, die das Balancing bestimmt (Ergebnis von balCalc + Aufgaben + Terminal-Werte aus hkDef)
const BALK=['r0','rMin','shrink','step','head','ping','imm','hbC','hbL','hbN','infN','ddN','mtN','shOn','hkZ','hkT','hkR','hkS','hkN','ozR'];
const BALL={r0:'Startzone',rMin:'Mindestzone',shrink:'Schrumpfen',step:'Schrumpfen',head:'Vorsprung',ping:'Ping',imm:'Immunität',hbC:'Hunter-Boni',hbL:'Hunter-Boni',hbN:'Hunter-Boni',infN:'Informanten',ddN:'Aufgaben',mtN:'Aufgaben',shOn:'Safehouse',hkZ:'Terminal',hkT:'Terminal',hkR:'Terminal',hkS:'Terminal',hkN:'Terminal',ozR:'Terminal'};
const manOf=g=>(g&&g.s&&g.s.man)||{},balMan=g=>BALK.filter(k=>manOf(g)[k]),adjOf=(g,ks)=>ks.some(k=>manOf(g)[k]);
const balK=g=>{const k=g&&g.s&&g.s.bk;return Number.isInteger(k)&&k>=0&&k<=4?k:2};
const manMark=k=>{balAuto.k=null;if(G&&G.status==='lobby'&&G.host===uid&&BALK.includes(k)&&!manOf(G)[k])db.ref(`games/${code}/s/man/${k}`).set(true).catch(()=>{})};
function balKSet(i){if(!G||G.host!==uid)return;db.ref(`games/${code}/s/bk`).set(i).catch(()=>{})}
// Zurücksetzen: einzelner Wert (k) oder alles; balAuto rechnet danach neu
function balReset(k){if(!G||G.host!==uid||G.status!=='lobby')return;const u={};(Array.isArray(k)?k:[k]).forEach(q=>{if(q)u[q]=null});(k?db.ref(`games/${code}/s/man`).update(u):db.ref(`games/${code}/s/man`).remove()).then(()=>{msg('ok','Balancing passt wieder an','f');balAutoQ()}).catch(()=>{})}
let balT=0;const balAutoQ=()=>{clearTimeout(balT);balT=setTimeout(balAuto,250)};
function balAuto(){const g=G;if(!g||g.status!=='lobby'||g.host!==uid||stBusy||g.sp||!code)return;const {H,X}=balRoster();if(!H||!X)return;
  const s=g.s,man=manOf(g),c=balCalc(s,H,X,balK(g)),u={};
  for(const q in c.o)if(!man[q]&&s[q]!==c.o[q])u[q]=c.o[q];
  if(msOn()&&X===2){const w=man.mtN&&s.mtN>0?0:1;   // Meeting von Hand eingeschaltet → es ersetzt den Dead Drop (für beides reichen zwei Hider nicht)
    if(!man.ddN&&(s.ddN||0)!==w)u.ddN=w;if(!man.mtN&&(s.mtN||0)!==0&&!man.ddN)u.mtN=0}
  else if(!man.ddN&&!man.mtN){const dd=s.ddN||0,mt=s.mtN||0;if(!(dd+mt===c.n&&(c.n<2||(dd>=1&&mt>=1)))){u.ddN=c.dd;u.mtN=c.mt}}
  if(md(g)!=='mission'&&!man.shOn&&!s.shOn)u.shOn=true;
  if(s.hk){const hd=hkDef(Object.assign({},s,u));for(const q in hd)if(!man[q]&&s[q]!==hd[q])u[q]=hd[q]}
  // von Hand geändert, aber wieder genau auf dem Balancing-Wert → Markierung entfernen (Manuel 19.12.)
  {const hd=s.hk?hkDef(s):{},bv=q=>q in c.o?c.o[q]:q==='ddN'?c.dd:q==='mtN'?c.mt:q==='shOn'?(md(g)!=='mission'?true:undefined):hd[q];
   for(const q in man)if(man[q]&&bv(q)!==undefined&&s[q]===bv(q)&&!(q==='ddN'&&(s.mtN||0)!==c.mt)&&!(q==='mtN'&&(s.ddN||0)!==c.dd))u['man/'+q]=null}
  if(!Object.keys(u).length)return;const key=JSON.stringify(u);if(balAuto.k===key&&Date.now()-balAuto.t<4000)return;balAuto.k=key;balAuto.t=Date.now();
  ui.balLast={H,X};db.ref(`games/${code}/s`).update(u).catch(()=>{})}
// Spielerreihe: Hunter | Hider (Kopfgeld: je Team eine Gruppe mit Teampunkt; Auslosen: eine Gruppe), eigene Form mit Ring
function lobRow(g){const all=Object.entries(P()).filter(([k,p])=>!p.lf).sort(byJ);
  const pv=(k,p,hu)=>`<span class="pv${k===uid?' me':''}${p.w?' pend':''}${noGps(p,k)?' ng':''}" data-p="${k}" aria-label="${esc(p.name)}">${SHPL(hu,colOf(k),inkOf(k),letOf(k))}</span>`;
  let h='';
  if(rndOn(g))h=`<span class=grp>${all.map(([k,p])=>pv(k,p,0)).join('')}</span>`;
  else if(bty(g)){const tc=tmCols(g);for(let n=1;n<=tmN(g);n++){const m=tmMem(n);h+=`<span class=grp><i style="background:${PAL[tc[n]]}"></i>${m.map(([k,p])=>pv(k,p,1)).join('')||'<em>—</em>'}</span>`}
    h+=`<span class=grp>${all.filter(([k,p])=>p.role!=='hunter').map(([k,p])=>pv(k,p,0)).join('')||'<em>—</em>'}</span>`}
  else h=['hunter','hider'].map(r=>`<span class=grp>${all.filter(([k,p])=>(p.role==='hunter'?'hunter':'hider')===r).map(([k,p])=>pv(k,p,r==='hunter')).join('')||'<em>—</em>'}</span>`).join('');
  return `<div class="pr${all.length>8?' cmp':''}" onclick="lobOpen('pl')" role=button aria-label="Spieler">${h}<span class=more>${all.length}${ic('chev')}</span></div>`}
function lobChips(g,host){const s=g.s,sv=!mu(g),nT=(saUI(g)?(s.shOn?1:0)+(saV(g).ev?1:0):sv?(s.shOn?1:0):1)+(s.ddN||0)+(s.mtN||0)+(s.hk?1:0)+(bty(g)&&s.inf!==false?1:0),D_=bnDefs(g),nb=['imm','sat','live','ping','bmh','bmx'].concat(bty(g)?['ab','st']:[]).filter(k=>D_[k].on).length,
    // Rundenkarte (Vorschlag 1, 19.12.): sechs Kacheln auf einen Blick, Punkt = von Hand geändert; Mitspieler lesen nur (öffnet „Diese Runde“)
    c=(k,i,l,v,a)=>`<button class="chip${a?' adj':''}" data-k="${k}" onclick="lobOpen('${host?k:'rules'}')"><small>${ic(i)}<span>${l}</span></small><b>${v}</b></button>`;
  const {H,X}=balRoster(),ba=host?balMan(g).length:0,A=k=>host&&adjOf(g,k);
  const t=`<div class=rk>${[(saUI(g)?c('mode','users','Spielart',saShort(g)):c('mode',zmb(g)?'skull':'users','Modus',MDN[md(g)])),c('dur','clock','Dauer',s.dur+' Min'),c('zone','zone','Zone',`${s.r0} → ${s.rMin} m`,A(['r0','rMin','shrink','step'])),
    c('ping','ping','Ping','alle '+mmss(s.ping),A(['ping','head'])),c('tasks','box','Aufgaben',klOn()?(nT?nT+' Aufgaben':'Keine Aufgaben'):nT?nT+' aktiv':'keine',A(['ddN','mtN','shOn','infN'])),c('bon','gift','Boni',klOn()?(nb?nb+' Boni':'Keine Boni'):nb?nb+' aktiv':'keine',A(['imm','hbN','hbC','hbL']))].join('')}</div>`;
  const f=host?`<div class=rkf><button class="bal${ba?' adj':''}" onclick="lobOpen('bal')">${ic('bal')}${!H||!X?'Balancing':ba?`Angepasst: ${ba} von Hand`:`Ausgeglichen für ${H} gegen ${X}`}</button><button onclick="lobOpen('more')">Mehr${ic('chev')}</button></div>`
    :`<div class=rkf><span></span><button onclick="lobOpen('rules')">Alle Regeln${ic('chev')}</button></div>`;
  return t+f}
function lobDock(g,host,me_){const n=Object.values(P()).filter(p=>!p.lf&&!p.w).length,hn=(P()[g.host]||{}).name||'Host';
  const a=host?`<button id=stb class=btn onclick="st()"${stBusy?' disabled':''}>${ic('play')}Spiel starten</button>`:klOn()?`<p class=lwait><i></i>Warte, bis ${esc(hn)} das Spiel startet</p>`:`<button class="btn off" disabled>Warte auf ${esc(hn)}</button>`;
  return `${lobRow(g)}<div class=rkw>${lobChips(g,host)}</div>${a}`}
// Langes Drücken auf eine Form in der Spielerreihe (ui.lpT unterdrückt das folgende Antippen)
{let lpT=0,lpX=0,lpY=0;const clr=()=>{clearTimeout(lpT);lpT=0};
 document.addEventListener('pointerdown',e=>{const v=e.target.closest&&e.target.closest('#dock .pv[data-p]');if(!v||!G||G.status!=='lobby')return;lpX=e.clientX;lpY=e.clientY;clr();
   lpT=setTimeout(()=>{lpT=0;ui.lpT=Date.now();const k=v.dataset.p;if(k===uid){ui.pal=true;lobOpen('pl',1)}else if(G.host===uid)plMenu(k);else lobOpen('pl',1)},500)});
 document.addEventListener('pointermove',e=>{if(lpT&&Math.hypot(e.clientX-lpX,e.clientY-lpY)>10)clr()});document.addEventListener('pointerup',clr);document.addEventListener('pointercancel',clr)}
function lobOpen(k,force){if(!force&&ui.lpT&&Date.now()-ui.lpT<600)return;if(k!=='pl')ui.pal=false;ui.sub=k;ui.ed=null;ui.zmap=false;if(k!=='zone')ui.zt=null;lobSheet();if(G)draw();
  const e=$('lob');if(e){const b=e.querySelector('.bd');if(b)b.scrollTop=0}}
// Spielarten als Schalter (saOn, KONZEPT_Spielarten): Host auf /probe/ „Neu“ sieht Schalter statt Modus-Kacheln; laufende Spiele mit s.sa zeigen sie allen.
const saUI=g=>sa(g)||(saOn()&&!!g&&g.host===uid&&g.status==='lobby');
const saV=g=>sa(g)?g.s:Object.assign({},g.s,saInit(g.s));
const saShort=g=>{const v=saV(g),a=[v.tm&&'Teams',v.cv&&'Umdrehen',v.mu&&'Pflichtaufgaben'].filter(Boolean);return a.length?a[0]+(a.length>1?' +'+(a.length-1):''):'Grundspiel'};   // Chip kurz, Einzelheiten im Blatt
const sws=(k,on,l,sub='')=>`<div class=fl><label>${l}${sub?`<small>${sub}</small>`:''}</label><button class="sw ${on?'on':''}" role=switch aria-checked="${!!on}" aria-label="${l}" data-sa="${k}" onclick="saSet('${k}',${on?'false':'true'})"></button></div>`;
const SAT={tm:['Teams','Hunter spielen in Teams gegeneinander, jedes Team mit eigenem Chat, eigenen Markern und Informanten.'],
  cv:['Umdrehen','Gefangene Hider jagen nach einer Wartezeit am Fangort als Hunter mit.'],
  mu:['Aufgaben verpflichtend','Die Hider gewinnen nur gemeinsam und nur, wenn alle Dead Drops und Meetings erfüllt sind.'],
  ev:['Evakuierung','Ein Fluchtpunkt öffnet sich in den letzten Minuten. Wer ihn erreicht, ist in Sicherheit.']};
const saSw=(g,k)=>{const v=saV(g);return sws(k,v[k],SAT[k][0],k==='cv'&&v.tm?SAT.cv[1].replace('.',', im Team, das sie gefangen hat.'):SAT[k][1])};
const SBT=['Alle Teams pingen im gleichen Takt.','Jedes Team pingt seltener, je größer es durch Umgedrehte wird.','Jedes Team pingt seltener, je größer es wird. Nach einem Fang fällt außerdem sein nächster Ping aus, solange es nicht das kleinste Team ist.'];
const sbCard=g=>{const v=+g.s.sb||0;return card('Schneeball-Bremse',`<div class=seg role=radiogroup aria-label="Schneeball-Bremse">${[[0,'Aus'],[1,'Ping-Takt'],[2,'Takt + Ausfall']].map(([x,l])=>`<button role=radio aria-checked="${v===x}" class="${v===x?'on':''}" onclick="saSet('sb',${x})">${l}</button>`).join('')}</div><p class="mzs s">${SBT[v]} Umgedrehte machen das fangende Team stärker; die Bremse hält das in Grenzen. Standard: aus.</p>`)};
const saMode=g=>{const v=saV(g);return card('',saSw(g,'tm')+saSw(g,'cv')+saSw(g,'mu')+saSw(g,'ev'))+(v.tm&&v.cv?sbCard(g):'')+(v.cv?`<h3>Umdrehen</h3>`+pgZmb(g):'')
  +`<small class=mut>Alle aus = Grundspiel. Teams stehen auch unter Spieler, Umdrehen unter Mehr, Aufgaben und Evakuierung unter Aufgaben.</small>`};
const LST={mode:['Spielmodus','users'],dur:['Dauer','clock'],zone:['Zone','zone'],ping:['Zeit & Pings','ping'],tasks:['Aufgaben','box'],bon:['Boni','gift'],bal:['Balancing','bal'],more:['Mehr','gear'],inf:['Informanten','inf'],pl:['Spieler','users'],rules:['Diese Runde','list'],zmb:['Zombie','skull'],game:['Zeit & Pings','ping'],tech:['Mehr','gear']};
const LHX=/<small class=(xp|rw)>|<p class="?(mzs|mzlead)|<small class=mut>|<label>[^<]*<small>/;   // passend zur CSS-Regel #lob.kurz (§CSS-GERUEST)
function lobSheet(){const g=G;let k=ui.sub;if(k==='game')k=ui.sub='ping';if(k==='tech')k=ui.sub='more';if(k==='zmb')k=ui.sub='mode';
  if(!k||!g||g.status!=='lobby'||RV||g.sp||(P()[uid]||{}).w){if($('lob'))shClose('lob');if(k&&(!g||g.status!=='lobby'))ui.sub=null;return}
  const host=g.host===uid;if(!host&&k!=='pl'&&k!=='rules'){ui.sub=null;if($('lob'))shClose('lob');return}
  const e=$('lob');if(e&&e.contains(document.activeElement)&&document.activeElement.tagName==='INPUT')return;
  const [h,f]=lobBody(g,k,host);
  // Erklärtexte ganz oder gar nicht (Manuel 27.12., vorher einzeilig gekürzt): zu = nur Namen, Werte, Schalter; „?“ zeigt alles. Knopf nur, wenn das Blatt Erklärungen hat (LHX).
  const kh=klOn()&&LHX.test(h);
  shOpen({id:'lob',t:k==='mode'&&saUI(g)?'Spielart':LST[k][0],ic:LST[k][1],h,f,hx:kh?`<button class="hlpb${ui.lhlp?' on':''}" onclick="ui.lhlp=!ui.lhlp;panel(1)" aria-label="Erklärungen zeigen" aria-expanded="${!!ui.lhlp}">?</button>`:'',
    cls:'lob'+(k==='pl'||k==='rules'||k==='bal'?' full':'')+(kh&&!ui.lhlp?' kurz':''),close:()=>{if(ui.sub){ui.sub=null;ui.ed=null;ui.zt=null;ui.zmap=false;ui.pal=false;if(G)draw()}}})}
const infCard=g=>{const s=g.s;return card('',swt('inf',s.inf!==false,'Informanten','Tauchen im Spiel auf der Karte der Hunter auf. Wer zuerst dort ist, bekommt Abhören oder Störsender (unter Boni → Hunter).')+(s.inf!==false?KR([['Pro Runde','infN']])+`<p class="mzs s">Erscheinen zwischen 20 und 80 % der Spielzeit an zufälligen Orten in der Zone.</p>`+pop('infN','Anzahl'):''))+balLine(g,['infN'])};
function lobBody(g,k,host){const s=g.s,mo=md(g);
  if(k==='mode'&&saUI(g))return[saMode(g),''];
  if(k==='mode')return[`<div class="tiles t4"><button class="tile ${mo==='survive'?'on':''}" onclick="setMode('survive')"><b>Untertauchen</b><span>Durchhalten</span></button><button class="tile ${mo==='mission'?'on':''}" onclick="setMode('mission')"><b>Mission</b><span>Aufgaben erfüllen</span></button><button class="tile zt ${mo==='zombie'?'on':''}" onclick="setMode('zombie')"><b>Zombie</b><span>Gefangene jagen mit</span></button><button class="tile ${mo==='bounty'?'on':''}" onclick="setMode('bounty')"><b>Kopfgeld</b><span>Hunter-Teams gegeneinander</span></button></div>`
    +(mo==='zombie'?`<h3>Zombie-Regeln</h3>`+pgZmb(g):''),''];
  if(k==='dur'&&klOn()){const pr=[30,60,90,120].includes(s.dur),x=ui.durx||!pr;   // Befund 5: nur Vorwahlen, „Andere“ öffnet das Feld
    return[`<div class=pre>${[30,60,90,120].map(d=>`<button class="${s.dur===d&&!ui.durx?'on':''}" onclick="ui.durx=0;setPre(${d})" aria-label="${PRN[d]}, ${d} Minuten"><b>${d}</b>Min</button>`).join('')}<button class="${x?'on':''}" onclick="ui.durx=!ui.durx||!${pr};panel(1)" aria-label="Andere Dauer"><b>…</b>Andere</button></div>`+(x?big('dur','Dauer'):''),'']}
  if(k==='dur')return[`<div class=pre>${[30,60,90,120].map(d=>`<button class="${s.dur===d?'on':''}" onclick="setPre(${d})" aria-label="${PRN[d]}, ${d} Minuten"><b>${d}</b>Min</button>`).join('')}</div>`+big('dur','Dauer'),''];
  if(k==='zone')return[pgZone(g),''];
  if(k==='ping')return[pgZeit(g),''];
  if(k==='tasks'){if(!bty(g))return[pgTasks(g),''];const sd=ui.tks==='hu'?'hu':'hi';   // Kopfgeld: Hider- und Hunter-Aufgaben getrennt (Manuel 19.12.)
    return[`<div class="tabs2 tks" role=tablist><button role=tab class="${sd==='hi'?'on':''}" onclick="ui.tks='hi';panel(1)">Hider</button><button role=tab class="${sd==='hu'?'on':''}" onclick="ui.tks='hu';panel(1)">Hunter</button></div>`
      +(sd==='hi'?pgTasks(g):`<div class=infh><span class=infs>${shape('inf')}</span><div><b>Informant</b><small>Aufgabe für die Hunter-Teams</small></div></div>`+infCard(g)),'']}
  if(k==='bon')return[pgBon(g),''];
  if(k==='inf')return[infCard(g),''];
  if(k==='more')return[(saUI(g)?`<h3>Spielart</h3>`+card('',saSw(g,'cv'))+(saV(g).tm&&saV(g).cv?sbCard(g):''):'')+`<h3>Fangen</h3>`+card('',swt('fs',fsOn(g),'Festsetzen','Hunter zwingen einen Hider in der Nähe zum Stehenbleiben.')+(fsOn(g)?KR([['Reichweite','fsR'],['Stehzeit','fsT']])+`<p class="mzs s">Danach wartet der Hunter so lange wie nach einem Fang. Missglückt der Fang, ist der Hider ½ Immunität geschützt, der nächste Ping fällt aus und er sieht den Hunter live.</p>`+pop('fsR')+pop('fsT'):''))
      +card('',swt('hp',hpOn(g),'Hider sehen einander','Bei jedem Ping auch die Mitspieler'))
      +card('Signal',KR([['Warnung ohne GPS nach','gw'],dqOn(g)?['Ausschluss nach','gd']:null])+pop('gw','Warnung ohne Signal nach')+pop('gd','Ausschluss ohne Signal nach')+swt('dq',dqOn(g),'Ausschluss bei Signalverlust','Aus: nur Warnung, Wiedereinstieg jederzeit'))
      +`<h3>Technik</h3>`+card('',swt('rp',!!s.rp,'Runde aufzeichnen','Für das Replay am Ende. Jedes Handy speichert seinen eigenen Weg und teilt ihn bei Spielende; mit der nächsten Runde wird alles vom Server gelöscht.')
      +swt('st',s.st!==false,'Runde fürs Balancing teilen','Anonym: Besetzung, Einstellungen, Ergebnis, Laufwege in Metern. Keine Namen, keine Orte.')+swt('an',!!s.an,'Analyse-Protokoll','Nur für Tests: Nach der Runde kannst du eine Analyse-Datei herunterladen.')),''];
  if(k==='bal')return[balSheet(g),''];
  if(k==='rules')return[lobRules(g),''];
  if(k==='pl'){const me_=P()[uid]||{};
    return[lobPlayers(g,host),`<div class=lfoot>${g.prev?`<button class="btn sec" onclick="showPrev()">${ic('flag')}Letzte Runde</button>`:''}<button class="btn sec" onclick="leaveGame()">${ic('out')}Verlassen</button>${host?`<button class="btn sec bad" onclick="fin()">Lobby auflösen</button>`:''}</div>`]}
  return['','']}
// Spieler-Blatt: Spalten Hunter | Hider (Kopfgeld: Agenturen), Auslosen, eigene Farbe (Antippen auf dich), Host-Menü (Antippen auf andere)
function lobPlayers(g,host){const pl=Object.entries(P()).filter(([k,p])=>!p.lf);
  const row=([k,p])=>{const me=k===uid,ng=noGps(p,k),on=me&&!p.w?'palTog()':(host&&!me?`plMenu('${k}')`:'');
      const r=p.w?'<span class=spin role=img aria-label="sieht noch das Ergebnis"></span>':ng?'<span class="r w">kein GPS</span>':k===g.host?ic('crown'):'';
      return `<${on?'button':'div'} class="lp${me?' me':''}"${on?` onclick="${on}" aria-label="${me?'Farbe ändern':esc(p.name)+': Host abgeben oder entfernen'}"`:''}>${SHPL(!rndOn(g)&&p.role==='hunter',colOf(k),inkOf(k),letOf(k))}<span class=nm>${esc(p.name)}</span>${r}</${on?'button':'div'}>`},
    col=(r,t)=>{const a=pl.filter(([k,p])=>p.role===r),mine=(P()[uid]||{}).role,sw=mine&&mine!==r&&!(P()[uid]||{}).w;
      return `<div class=lcol><h4>${SHP(r==='hunter','transparent')}${t}<i>${a.length}</i></h4>${a.map(row).join('')}${sw?`<button class=lsw onclick="setRole('${r}')">Zu den ${r==='hunter'?(zth(g)?'Zombies':'Huntern'):'Hidern'}</button>`:''}</div>`};
  return (host&&saUI(g)?`<div class=lsa>${saSw(g,'tm')}</div>`:'')+(rndOn(g)?(()=>{const n=rndN(),H=rndH(g);
      return `<div class="lcol lall"><h4>Spieler<i>${pl.length}</i></h4><div class=lallg>${pl.map(row).join('')}</div></div>`
        +(host?(bty(g)?`<div class=lrh>${nfl('tN','Anzahl Teams')}${nfl('tS','Hunter pro Team')}</div>`:`<div class=lrh>${nfl('rH','Anzahl '+HNP(g))}</div>`):'')
        +(bty(g)?`<div class=lrs>${n<tmN(g)+2?'Mindestens '+(tmN(g)+2)+' Spieler nötig':`<b>${tmN(g)}</b> Teams mit zusammen <b>${H}</b> Huntern · <b>${n-H}</b> Hider werden ausgelost`}</div>`
        :`<div class=lrs>${n<2?'Mindestens 2 Spieler nötig':`<b>${H}</b> ${HN(g)}${H>1&&!zth(g)?'':H>1?'s':''} · <b>${n-H}</b> Hider werden ausgelost`}${zth(g)&&H===1?' · <span>Patient Null</span>':''}</div>`)})()
      :bty(g)?`<div class=ltms><small class=tmsec>Agenturen</small>${tmLobby(g,host,row)}<small class=tmsec>Gejagt</small><div class="tmk2 hid">${col('hider','Hider')}</div></div>`+(host?`<div class=lrh>${nfl('tN','Anzahl Teams')}</div>`:''):`<div class=lcols>${col('hunter',HNP(g))}${col('hider','Hider')}</div>`)
    +(ui.pal&&!(P()[uid]||{}).w?palUI():'')
    +(host?`<div class="fl lrnd"><label>Teams auslosen<small>Rollen werden beim Start verteilt.</small></label><button class="sw ${rndOn(g)?'on':''}" role=switch aria-checked="${rndOn(g)}" aria-label="Teams auslosen" onclick="setRnd(${rndOn(g)?0:1})"></button></div>`:'')}
function lobRules(g){const s=g.s,R=(a,v)=>`<span>${a}</span><b>${v}</b>`;
  return `<div class=kv>`+(sa(g)?R('Spielart',saName(g))+(s.ev?R('Evakuierung','in den letzten '+(s.evT||0)+' Min'):'')+(bty(g)&&zmb(g)?R('Schneeball-Bremse',['aus','Ping-Takt','Takt + Ausfall'][+s.sb||0]):''):R('Modus',MDN[md(g)]||'Untertauchen'))+(zmb(g)?R(sa(g)?'Wartezeit nach dem Umdrehen':'Verwandlung',(s.zT??DEF.zT)+' s im '+(s.zR??DEF.zR)+'-m-Kreis')+R(sa(g)?'Ping wächst mit den Huntern':'Ping wächst mit der Horde',zPg(g)?'bis '+String(zCap(g)).replace('.',',')+'×':'nein'):'')+(rndOn(g)?R('Teams',rndH(g)+' '+HN(g)+(rndH(g)>1&&zth(g)?'s':'')+' werden ausgelost'):'')
    +R('Dauer',s.dur+' Min')+R('Zone',s.r0+' → '+s.rMin+' m')+R('Ping alle',mmss(s.ping))+R('Vorsprung',s.head+' Min')+R('Dead Drops · Meetings',(s.ddN||0)+' · '+(s.mtN||0))+R('Hunter-Boni',hbOn(g)?'an':'aus')+R('Terminal',s.hk?'an':'aus')
    +R('Festsetzen',fsOn(g)?fsRv(g)+' m · '+fsTv(g)/1000+' s':'aus')+R('Kompromittierung',s.tsol?'an':'aus')+R('Hider sehen einander',hpOn(g)?'ja':'nein')+R('Ausschluss bei Signalverlust',dqOn(g)?'nach '+gdv(g)+' s':'aus')+R('Replay aufzeichnen',s.rp?'an':'aus')+R('Runde fürs Balancing teilen',s.st!==false?'an (anonym)':'aus')+'</div>'}
// Balancing-Blatt: Regler (Hider- ↔ Hunter-freundlich, s/bk), aktuelle Werte, von Hand geänderte Werte mit „zurücksetzen“, geplante Besetzung
function balSheet(g){const s=g.s,{H,X}=balRoster(),k=balK(g),pl=plGet(),lr=lobRoster(),man=balMan(g);
  const stp_=(q,v,l)=>`<div class=mzb><small>${l}</small><div class=r><b>${v}</b><span class=pm><button class=n onclick="plStep('${q}',-1)" aria-label="${l} weniger">−</button><button class=n onclick="plStep('${q}',1)" aria-label="${l} mehr">+</button></span></div></div>`;
  const bt=bty(g),nT=tmN(g),tpt=bt?(pl&&pl.t)||Math.max(1,Math.round(H/nT)):0,lob=bt?(()=>{const a=[];for(let n=1;n<=nT;n++)a.push(tmMem(n).length);return 'Teams '+a.join(' · ')+', '+lr.X+' Hider'})():lr.H+' · '+lr.X;
  const dial=`<div class=mzd><div class=tr><span class=bar></span>${BALN.map((x,i)=>`<button class="st${i===k?' on':''}" style="left:${i*25}%" onclick="balKSet(${i})" aria-label="${x}"></button>`).join('')}</div><div class=lb><span>Hider</span><b>${BALN[k]}</b><span>${HNP(g)}</span></div></div>`;
  const mk=man.length?`<div class="bline adj">${ic('edit')}Von Hand angepasst: ${[...new Set(man.map(q=>BALL[q]))].join(', ')}<button onclick="balReset()">Alles zurücksetzen</button></div>`
    :`<div class=bline>${ic('bal')}${H&&X?'Passt sich an, wenn jemand dazukommt':'Sobald es '+HNP(g)+' und Hider gibt, passen sich die Werte an'}</div>`;
  const vals=`<div class=kv><span>Startzone</span><b>${s.r0} → ${s.rMin} m</b><span>Ping</span><b>alle ${mmss(s.ping)}</b><span>Vorsprung</span><b>${s.head} Min</b><span>Aufgaben</span><b>${(s.ddN||0)} Dead Drop · ${(s.mtN||0)} Meeting</b><span>Hunter-Boni</span><b>${s.hbN||0} auf Vorrat, alle ${mmss(s.hbC||0)}</b></div>`;
  const ros=(bt?`<div class="mz2 mz3">${big('tN','Teams')}${stp_('t',tpt,'Hunter je Team')}${stp_('X',X,'Hider')}</div>`:`<div class=mz2>${stp_('H',H,HNP(g))}${stp_('X',X,'Hider')}</div>`)
    +`<div class=zhint>${pl?`Geplant · in der Lobby ${lob} <button onclick="plOff()">Lobby verwenden</button>`:'Wie in der Lobby. Zum Planen die Zahlen ändern.'}</div>`;
  return dial+mk+vals+`<h3>Besetzung</h3>`+ros}

// §BONI Lobby-Bereich „Boni“ (Variante B): Kacheln mit Seite, Herkunft und Wert; Antippen öffnet das Fenster #bnd zum Einstellen
const nfl=(k,l,u)=>nf(k).replace(/<label>[^<]*<\/label>/,`<label>${l}${u?`<small>${u}</small>`:''}</label>`);
const BNS={hi:'<span class="chip ok">Hider</span>',hu:'<span class="chip hu">Hunter</span>'};
function bnDefs(g){const s=g.s,sv=!mu(g),bo=bonOn(g),tk=(s.ddN||0)+(s.mtN||0)>0,hb=hbOn(g),hz=hb&&(s.hbT||0)>0,au=!(s.bmR>0)&&!(s.bmT>0);
  const aut=`<div class="fl sub"><small class=mut>Auto: ${bmRv(Object.assign({},s,{bmR:0}))} m · ${fmt(bmTv(Object.assign({},s,{bmT:0}))*1000)} (0,2 × Startradius · 1 Ping-Intervall)</small></div>`;
  return{
    imm:{i:'shield',n:'Immunität',sd:'hi',src:'Safehouse',on:sv&&!!s.shOn,why:sv?'Safehouse ist aus':'nur im Modus Untertauchen',val:fmt((s.imm||120)*1000),
      d:'Bei keinem Ping sichtbar. Platz 1 im Safehouse bekommt die volle Dauer, Platz 2 die Hälfte.',f:()=>nfl('imm','Dauer','Platz 2 bekommt die Hälfte')},
    sat:{i:'sat',n:'Satellitenbild',sd:'hi',src:'Meeting, Dead Drop',on:bo&&tk,why:!bo?'Aufgaben-Belohnungen sind aus':'keine Dead Drops oder Meetings',val:sbV(s)+' s',
      d:'Zeigt einmal alle Hunter auf der Karte.',f:()=>nfl('sbT','Sichtbar für')},
    live:{i:'live',n:'Live-Standort',sd:'hu',src:'nach Fang',on:hb,why:'Hunter-Boni sind aus',val:(s.hbL||60)+' s',
      d:'Einen Hider eine Weile live verfolgen.',f:()=>nfl('hbL','Dauer')},
    ping:{i:'extra',n:'Extra-Ping',sd:'hu',src:'nach Fang',on:hb,why:'Hunter-Boni sind aus',val:'sofort',d:'Ortet sofort einmal alle Hider.',f:null},
    bmh:{i:'radar',n:'Hunter-Radar',sd:'hi',src:'Meeting, Dead Drop',on:bo&&tk,why:!bo?'Aufgaben-Belohnungen sind aus':'keine Dead Drops oder Meetings',val:`${bmRv(s)} m`,
      d:'Hider bekommen es beim Meeting oder Dead Drop: zählt, wie viele Hunter im Umkreis sind.',f:()=>nfl('bmR','Radius','0 = automatisch')+nfl('bmT','Dauer','0 = automatisch')+(au?aut:'')},
    bmx:{i:'radar',n:'Hider-Radar',sd:'hu',src:'Zeitbonus',on:hz,why:!hb?'Hunter-Boni sind aus':'kein Zeitbonus eingestellt',val:hz?'ab Min '+s.hbT:'aus',
      d:'Hunter bekommen es als Zeitbonus: zählt, wie viele Hider im Umkreis sind. Radius und Dauer wie beim Hunter-Radar.',f:()=>nfl('hbT','Zeitbonus ab Minute','0 = aus')+nfl('bmR','Radius','0 = automatisch')+nfl('bmT','Dauer','0 = automatisch')},
    ab:{i:'ear',n:'Abhören',sd:'hu',src:'Informant',on:bty(g)&&s.inf!==false,why:'Informanten sind aus',val:'½ Ping',d:INFB.ab[2](g)+' Das Team bekommt es, wenn es zuerst beim Informanten ist.',f:null},
    st:{i:'jam',n:'Störsender',sd:'hu',src:'Informant',on:bty(g)&&s.inf!==false,why:'Informanten sind aus',val:'½ Ping',d:INFB.st[2](g)+' Alternative zum Abhören beim Informanten.',f:null},
    bm:{i:'radar',n:'Radar',sd:'both',wide:1,on:(bo&&tk)||hz,why:'weder Aufgaben-Belohnungen noch Zeitbonus aktiv',
      src:`Hunter-Radar: ${bo&&tk?'Meeting, Dead Drop':'aus'} · Hider-Radar: ${hz?'Zeitbonus ab '+s.hbT+' Min':'aus'}`,val:`${bmRv(s)} m · ${fmt(bmTv(s)*1000)}${au?' (auto)':''}`,
      d:'Zählt, wie viele Gegner im Umkreis sind. Hider bekommen das Hunter-Radar beim Meeting oder Dead Drop, die Hunter das Hider-Radar als Zeitbonus.',
      f:()=>nfl('bmR','Radius','0 = auto')+nfl('bmT','Dauer','0 = auto')+aut+(hb?nfl('hbT','Hider-Radar kommt nach','Zeitbonus für die Hunter, 0 = aus'):'')},
    hb:{i:'hunter',n:'Hunter-Boni',sd:'hu',on:true,src:'',val:'',d:'Nach jedem Fang wählt der Hunter Live-Standort oder Extra-Ping. Dazu kommt das Hider-Radar als Zeitbonus.',
      f:()=>swt('hbOn',hb,'Hunter-Boni',hb?'an':'aus')+(hb?nfl('hbN','Vorrat','So viele Boni auf einmal')+nfl('hbC','Wartezeit','Bis ein neuer Bonus einsatzbereit ist'):'')}}}
function bnClose(){ui.bn=null;shClose('bnd')}
function bnSync(){const k=ui.bn;let e=$('bnd');if(!k||!G||G.status!=='lobby'||G.host!==uid){ui.bn=null;if(e)shClose(e);return}
  if(e&&e.contains(document.activeElement)&&document.activeElement.tagName==='INPUT')return;
  const d=bnDefs(G)[k];
  shOpen({id:'bnd',t:d.n,hp:`<span class=gci>${ic(d.i)}</span>`,hx:`<span class=bns>${d.sd==='both'?BNS.hi+BNS.hu:BNS[d.sd]}</span>`,
    h:`<p>${d.d}</p>`+(d.src?`<div class=rl><span>${d.on?'Woher':'Nicht im Spiel'}</span><small>${d.on?d.src:d.why}</small></div>`:'')+`<div class=bnf>${d.f?d.f():'<small class=sub>Dieser Bonus hat keine Einstellungen.</small>'}</div>`,
    f:`<button class=btn onclick="bnClose()">Fertig</button>`,close:()=>{ui.bn=null}})}

// §EINST-SEITEN Unterseiten der Einstellungen mit eigenem Layout (15.11.): Bild/Zeitstrahl oben, Sätze mit antippbaren Werten
// (Chip chp → großer Regler pop darunter, offener Wert in ui.ed), große Zahlen big, Karten card. Jede Einstellung aus FD hat hier ihren Platz.
const sv_=k=>G.s[k]??DEF[k]??hkDef(G.s)[k];
const fv=(k,v=sv_(k))=>{const u=FD[k]?FD[k][4]:'';if(u==='s')return v>=60?mmss(v):v+' s';if(u==='Min')return v+' Min';if(u==='m')return v+' m';if(u==='×')return String(v).replace('.',',')+'×';return String(v)};
const edGo=k=>{ui.ed=ui.ed===k?null:k;panel(1)};
const chp=(k,txt)=>`<button class="mzc${ui.ed===k?' on':''}" onclick="edGo('${k}')" aria-label="${FD[k]?FD[k][0]:k} ändern">${txt??fv(k)}</button>`;
const pop=(k,hint='',always)=>{if(!always&&ui.ed!==k)return'';const f=FD[k],v=sv_(k);
  return `<div class=mzp><button class=n onclick="stp('${k}',-1)" aria-label="${f[0]} weniger">−</button><div><input type=number inputmode=numeric value="${v}" min=${f[1]} max=${f[2]} step=${f[3]} onchange="setS('${k}',this.value,${f[1]},${f[2]})" aria-label="${f[0]}"><small>${f[4]==='s'&&v>=60?mmss(v)+' · ':f[4]&&f[4]!=='s'?f[4]+' · ':''}${hint||f[0]}</small></div><button class=n onclick="stp('${k}',1)" aria-label="${f[0]} mehr">+</button></div>`};
const big=(k,l)=>{const f=FD[k],v=sv_(k);return `<div class=mzb><small>${l||f[0]}</small><div class=r><b>${v}<span>${f[4]}</span></b><span class=pm><button class=n onclick="stp('${k}',-1)" aria-label="${f[0]} weniger">−</button><button class=n onclick="stp('${k}',1)" aria-label="${f[0]} mehr">+</button></span></div></div>`};
const card=(h,x,cls='')=>`<div class="mzk ${cls}">${h?`<h4>${h}</h4>`:''}${x}</div>`;
const swb=(k,on,fn)=>`<button class="sw ${on?'on':''}" role=switch aria-checked="${on}" aria-label="${k}" onclick="${fn}"></button>`;

// Zonenverlauf (Planung 17.12.): Schieber über die Spielminute (−Headstart … Dauer), Kreis im Bild und auf der Karte (draw, solange ui.sub==='zone')
const zpR=(s,m)=>m<0?s.r0:RadS(s,m*6e4);
const zpTx=(s,m)=>{const T=s.dur||60,X=Math.max(1,balRoster().X),r=zpR(s,m),q=Math.max(10,Math.round(Math.sqrt(Math.PI*r*r/X)/10)*10);
  return [m<0?'Headstart −'+(-m)+'′':'Min '+m,r+' m · ≈ '+q+' × '+q+' m pro Hider']};
function zpv(v){ui.zt=+v;const s=G.s,r=zpR(s,ui.zt),[a,b]=zpTx(s,ui.zt),c=$('zpc');if(c)c.setAttribute('r',(r*90/s.r0).toFixed(1));
  if($('zpm'))$('zpm').textContent=a;if($('zpr'))$('zpr').textContent=b;draw()}
// Karte (17.12. abends, Manuel): Schieber sitzt im Kästchen „Schrumpfen“; „Karte“ zeigt auf der Zone-Seite nur dieses Kästchen (ui.zmap)
// und setzt das Panel auf die Mitte (Anker data-mid direkt darunter), damit die Karte frei ist. Nochmal antippen = ganze Seite.
function zpMap(){ui.zmap=!ui.zmap;if(ui.zt==null)ui.zt=0;lobSheet();draw();setTimeout(()=>{if(G&&ui.zmap)fitZ(L.latLng(G.c.lat,G.c.lng).toBounds(G.s.r0*2))},280)}
// Zeile unter einem Einstellungs-Blatt: von Hand geänderte Werte (Balancing passt sie nicht mehr an) mit „zurücksetzen“
const balLine=(g,ks)=>{const m=ks.filter(k=>manOf(g)[k]);return m.length?`<div class="bline adj">${ic('edit')}Von Hand angepasst · Balancing ruht hier<button onclick="balReset([${m.map(k=>`'${k}'`).join(',')}])">Zurücksetzen</button></div>`:''};
function pgZone(g){const s=g.s,z=zoneSeq(s),n=z.length-1,T=s.dur||60,end=n*s.shrink,walk=Math.round(2*s.r0/80),cx=180,cy=100,R=90,sc=R/s.r0,rm=s.rMin*sc,
    zt=Math.max(-(s.head||0),Math.min(T,ui.zt??0)),[za,zb]=zpTx(s,zt);
  let rings='';const every=Math.max(1,Math.ceil(n/6));for(let i=every;i<n;i+=every)rings+=`<circle cx="${cx}" cy="${cy}" r="${(z[i]*sc).toFixed(1)}" fill="none" stroke="#e5484d" stroke-opacity=".25"/>`;
  const svg=`<svg class=mzv viewBox="0 0 360 200" role=img aria-label="Zone von ${s.r0} m auf ${s.rMin} m"><circle cx="${cx}" cy="${cy}" r="${R}" fill="#e5484d" fill-opacity=".08" stroke="#e5484d" stroke-width="2"/>${rings}
    <circle cx="${cx}" cy="${cy}" r="${rm.toFixed(1)}" fill="#e5484d" fill-opacity=".1" stroke="#e4e2dd" stroke-width="1.5" stroke-dasharray="5 4"/><line x1="${cx}" y1="${cy}" x2="${cx+R}" y2="${cy}" stroke="#e4e2dd" stroke-opacity=".45"/><circle id=zpc cx="${cx}" cy="${cy}" r="${(zpR(s,zt)*sc).toFixed(1)}" fill="#e5484d" fill-opacity=".18" stroke="#e5484d" stroke-width="2.5"/><circle cx="${cx}" cy="${cy}" r="3" fill="#e4e2dd"/>
    <text x="${cx+R+6}" y="${cy-5}" class=t1>${s.r0} m</text><text x="${cx+R+6}" y="${cy+12}" class=t2>Start</text><text x="${cx-rm-8}" y="${cy+4}" text-anchor="end" class=t1>${s.rMin} m</text><text x="${cx-rm-8}" y="${cy+20}" text-anchor="end" class=t2>Ende</text></svg>`;
  const sch=card('Schrumpfen',KR([['Schrumpft alle','shrink'],['Um','step']])+pop('shrink',`${n} Schritte bis ${s.rMin} m`)+pop('step',`${n} Schritte bis ${s.rMin} m`)
    +`<div class=mzzp><div class=r><input type=range min="${-(s.head||0)}" max="${T}" step=1 value="${zt}" oninput="zpv(this.value)" aria-label="Spielminute"><button class="lib${ui.zmap?' on':''}" onclick="zpMap()" aria-label="${ui.zmap?'Ganze Seite':'Auf der Karte ansehen'}">${ic('zone')}</button></div><small><b id=zpm>${za}</b> · <span id=zpr>${zb}</span></small></div>`);
  if(ui.zmap)return sch;
  return `<div class=mzleg style="justify-content:center"><span>Quer durch: ${walk} Min zu Fuß</span><span>${end<=T?'Kleinste Zone ab Min '+end:'Kleinste Zone wird nicht erreicht'}</span></div>`
    +`<div class=mz2>${big('r0','Startradius')}${big('rMin','Mindestradius')}</div>`
    +sch
    +card('Zone verlassen',`<p class="mzs s">Wer draußen ist, wird live gezeigt.</p>`+KR([['Scheidet aus nach','ot',(s.ot||0)>0?undefined:'nie'],['Sichtbar nach der Rückkehr','pen']])+pop('ot','Höchstens draußen · 0 = nie')+pop('pen','Sichtbar nach der Rückkehr'))
    +balLine(g,['r0','rMin','shrink','step'])+`<div class=zhint>Mitte und Rand der Zone auf der Karte ziehen · <button onclick="ctr()">Auf mich</button></div>`}

function pgZeit(g){const s=g.s,T=s.dur||60,h=s.head||0,p=(s.ping||60)/60,X=m=>10+340*(m+h)/(T+h);let pg=[];for(let t=p;t<=T+1e-6&&pg.length<400;t+=p)pg.push(t);
  // Headstart liegt vor der Spielzeit (Minute −h bis 0), Pings ab Minute 0 alle p Minuten; Striche alle 5 Min, Zahlen alle 15 Min
  let tk='';const T_=(m,l)=>`<line x1="${X(m).toFixed(1)}" y1="44" x2="${X(m).toFixed(1)}" y2="${l?51:48}" stroke="${l?'#5c6168':'#363b42'}"/>`;
  for(let m=-Math.floor((h-1e-6)/5)*5;m<=T;m+=5)if(m>-h)tk+=T_(m,m%15===0)+(m%15===0&&m>=0?`<text x="${X(m).toFixed(1)}" y="64" text-anchor="middle" class=t2>${m}′</text>`:'');
  if(h)tk+=T_(-h,1)+(X(0)-10>=28?`<text x="10" y="64" class=t2>−${h}′</text>`:'');
  const svg=`<svg class=mzv viewBox="0 0 360 70" role=img aria-label="${h} Min Headstart, dann ${pg.length} Pings in ${T} Minuten"><defs><pattern id=mzh width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#9ca1a8" stroke-opacity=".55" stroke-width="2"/></pattern></defs>
    <rect x="${X(0).toFixed(1)}" y="30" width="${(350-X(0)).toFixed(1)}" height="8" rx="4" fill="#272b30"/>${h?`<rect x="10" y="30" width="${(X(0)-10).toFixed(1)}" height="8" rx="4" fill="url(#mzh)"/><text x="10" y="18" class=t2>Headstart</text>`:''}
    ${pg.map(t=>`<circle cx="${X(t).toFixed(1)}" cy="34" r="${pg.length>30?2.5:4.5}" fill="#ff8a1f"/>`).join('')}${tk}</svg>`;
  return card('',svg+`<div class=mzleg><span><i style="background:#ff8a1f"></i>${pg.length} Pings</span><span><i style="background:#9ca1a8"></i>${h} Min Headstart</span></div>`,'tl')
    +(klOn()?`<div class="mz2 mz3">${big('dur','Dauer')}${big('head','Headstart')}${bigP(s)}</div>`
      :`<div class=mz2>${big('dur','Dauer')}${big('head','Headstart')}</div>`+card('Pings',pop('ping','Abstand zwischen zwei Pings',1)))+balLine(g,['ping','head'])}
// Befund 5: Ping im gleichen kleinen Feld wie Dauer und Headstart (Wert als m:ss)
const bigP=s=>`<div class=mzb><small>Ping alle</small><div class=r><b>${mmss(s.ping)}<span>Min</span></b><span class=pm><button class=n onclick="stp('ping',-1)" aria-label="Ping seltener">−</button><button class=n onclick="stp('ping',1)" aria-label="Ping öfter">+</button></span></div></div>`;

const KR=rows=>`<div class=mzkv>${rows.filter(Boolean).map(([l,k,z])=>`<div><span>${l}</span>${chp(k,z)}</div>`).join('')}</div>`;   // layout (Impeccable 20.12.): Werte als Zeilen
function pgTasks(g){const s=g.s,sv=!mu(g),bo=bonOn(g),T=s.dur||60,it=[],off=[];
  const rw=x=>bo?`<small class=rw>Belohnung: ${x}</small>`:'';
  // Erklärung je Aufgabe (nur mit „?“), auch bei Aufgaben, die noch nicht im Spiel sind; Regeln wie Spielregeln-PDF
  const im=s.imm||120,X={'Dead Drop':'Ein Hider legt am markierten Ort ein Dossier ab, ein zweiter holt es dort ab. Die App wählt beim Start zwei Hider, die nah beieinander sind, und einen Ort in ihrer Nähe'+(msOn()?', möglichst höchstens 400 m von beiden entfernt':'')+'.',
    Meeting:(msOn()?'Zwei Hider, die beim Start mindestens 150 m auseinander sind, machen im Chat einen Treffpunkt aus. ':'Zwei Hider, die beim Start nah beieinander sind, machen im Chat einen Treffpunkt aus. ')+'Sind sie höchstens 40 m auseinander, bestätigen beide das Treffen.',
    Safehouse:'Ein markierter Ort mit zwei Plätzen. Wer zuerst dort eincheckt, bekommt den besseren.',
    Evakuierung:'In den letzten Minuten öffnet sich ein Abholpunkt. Wer ihn erreicht und bestätigt, ist in Sicherheit.',
    Terminal:`Die Hider hacken in einer Zone, die auch die Hunter kennen. Mehrere zusammen sind schneller. Gelingt der Hack, sehen sie die Hunter kurz live. Scheitert er, bekommen die Hunter ein Sperrgebiet.`},xp=n=>`<small class=xp>${X[n]}</small>`;
  const cnt=k=>`<span class=mzn><button class=n onclick="stp('${k}',-1)" aria-label="weniger">−</button><b>${s[k]||0}</b><button class=n onclick="stp('${k}',1)" aria-label="mehr">+</button></span>`;
  const add=(t,tk,lab,q,name,ctl,sub,more)=>it.push({t,h:`<div class=mzl>${tk?chp(tk,lab):`<span class=mzl0>${lab}</span>`}</div><div class=mztc><div class=mzt><span class=q>${ic(q)}</span><b>${name}</b>${ctl}${xp(name)}${sub}</div>${more||''}</div>`});
  if((s.ddN||0)>0)add(s.ddT||0,'ddT',(s.ddT||0)+'′','box','Dead Drop',cnt('ddN'),rw('Satellitenbild und Hunter-Radar, per Zufall verteilt'),pop('ddT','Dead Drop ab'));else off.push(['Dead Drop','box',"setS('ddN',1,0,9)"]);
  if((s.mtN||0)>0)add(s.mtT||0,'mtT',(s.mtT||0)+'′','meet','Meeting',cnt('mtN'),rw('jeder wählt Hunter-Radar oder Satellitenbild'),pop('mtT','Meeting ab'));else off.push(['Meeting','meet',"setS('mtN',1,0,9)"]);
  const su=saUI(g),ev=su&&saV(g).ev;   // Spielarten: Safehouse immer als eigener Schalter (nie verpflichtend), Evakuierung als eigene Aufgabe
  if(sv||su){if(s.shOn)add(s.shT||0,'shT',(s.shT||0)+'′','home','Safehouse',swb('Safehouse',1,"setB('shOn','0')"),rw(`Immunität (Platz 1: ${fmt(im*1000)}, Platz 2: ${fmt(im*500)})`),pop('shT','Safehouse ab'));else off.push(['Safehouse','home',"setB('shOn','1')"])}
  if(su){if(ev)add(T-(s.evT||0),null,(T-(s.evT||0))+'′','exit','Evakuierung',swb('Evakuierung',1,"saSet('ev',false)"),'',KR([['Offen in den letzten','evT']])+pop('evT','Evakuierung in den letzten'));else off.push(['Evakuierung','exit',"saSet('ev',true)"])}
  else if(!sv)add(T-(s.evT||0),null,(T-(s.evT||0))+'′','exit','Evakuierung','','',KR([['Offen in den letzten','evT']])+pop('evT','Evakuierung in den letzten'));
  if(s.hk)add(sv_('hkS'),'hkS',sv_('hkS')+'′','hack','Terminal',swb('Terminal',1,'setHk(0)'),'',
    (entOn()&&!ui.hkv?`<div class=mzkv><div><span>Zone ${s.hkZ} m · ${fmt((s.hkT||0)*1000)} · ${s.hkN} Versuche</span><button class=mzc onclick="ui.hkv=1;panel(1)">Werte ${ic('chev')}</button></div></div>`:KR([['Zone (Radius)','hkZ'],['Hackdauer allein','hkT'],['Versuche','hkN'],['Gegenüberwachung','hkR'],['Sperrgebiet (Radius)','ozR']]))+pop('hkS','Terminal ab')+['hkZ','hkT','hkN','hkR','ozR'].map(q=>pop(q)).join(''));
  else off.push(['Terminal','hack','setHk(1)']);
  it.sort((a,b)=>a.t-b.t);
  const nh=plGet()?balRoster().X:Object.values(P()).filter(p=>p.role==='hider'&&!p.w).length,pr=(s.ddN||0)+(s.mtN||0),nT=(su?(s.shOn?1:0)+(ev?1:0):sv?(s.shOn?1:0):1)+pr+(s.hk?1:0);
  return (su?card('',saSw(g,'mu')):'')+`${entOn()?'':'<p class=mzlead>Wann welche Aufgabe dazukommt. Die Minute antippen, um sie zu verschieben.</p>'}<div class=mztl>${it.map(x=>x.h).join('')}${off.map(([n,q,fn])=>`<div class=mzl><span class=mzl0>—</span></div><div class=mztc><div class="mzt off"><span class=q>${ic(q)}</span><b>${n}</b><button class=mza onclick="${fn}">Hinzufügen</button>${xp(n)}</div></div>`).join('')}</div>`
    +(pr>0&&2*pr>=nh?`<small class=mut>Alle ${nh} Hider haben eine Aufgabe. Fällt ein Partner aus und ist niemand frei, ${s.tsol||!sv?'macht der andere allein weiter':'verfällt die Aufgabe'}.</small>`:'')
    +(pr>0?swt('tsol',!!s.tsol,'Kompromittierung','Gefangene verraten den Ort ihrer Aufgabe, wenn kein Ersatz frei ist. Der Partner kann sie allein erledigen.'):'')
    +(nT>0?KR([['Abstand der Orte zur Zonenmitte','taskR',(s.taskR||0)>0?'bis '+fv('taskR'):'automatisch']])+pop('taskR','Aufgabenradius · 0 = automatisch'):'')
    +(nT>0?`<small class=mut>Die Werte der Belohnungen stellst du unter <b style="color:var(--fg)">Boni</b> ein.</small>`:'')+balLine(g,['ddN','mtN','shOn','hkZ','hkT','hkR','hkS','hkN','ozR'])}

const TRIS='<svg class=t viewBox="0 0 56 56"><path d="M28 4 L53 51 L3 51Z" fill="var(--panel)" stroke="#4fb3f0" stroke-width="2.5" stroke-linejoin="round"/></svg>';
function pgBon(g){const s=g.s,D_=bnDefs(g),sv=!mu(g),hb=hbOn(g),sel=ui.ed&&ui.ed.startsWith('b:')?ui.ed.slice(2):null,bt=bty(g);
  const I=(key,def,icn,tri,label,val)=>{const d=D_[def];return `<button class="mzi${d.on?'':' off'}${sel===key?' sel':''}" onclick="edGo('b:${key}')" aria-label="${label} einstellen"><span class="o${tri?' tri':''}">${tri?TRIS:''}${ic(icn)}</span><b>${label}</b><small>${d.on?val:'aus'}</small></button>`};
  const SH=(keys,map)=>{const k=keys.find(x=>x===sel);if(!k)return'';const d=D_[map[k]];return `<div class=mzsh style="--x:${16+(keys.indexOf(k)%3)*33}%"><p class="mzs s">${d.d}</p>${d.on?'':`<small class=mut>Nicht im Spiel: ${d.why}</small>`}${d.f?d.f():''}</div>`};
  const hi=['imm','sat','bm1'],hu=['live','ping','bm2'].concat(bt?['ab','st']:[]),map={imm:'imm',sat:'sat',bm1:'bmh',live:'live',ping:'ping',bm2:'bmx',ab:'ab',st:'st'};
  return (sv?'':swt('bon',s.bon!==false,'Belohnungen für Dead Drop und Meeting','Aus: Aufgaben bringen nur den Missionserfolg'))
    +`<p class=mzlead>So sehen die Boni im Spiel aus. Antippen zum Einstellen.</p>`
    +`<div class=mzh><h3>Hider</h3><small>aus Aufgaben</small></div><div class=mzg>${I('imm','imm','shield',0,'Immunität',fmt((s.imm||120)*1000))+I('sat','sat','sat',0,'Satellitenbild',fv('sbT',sbV(s)))+I('bm1','bmh','radar',0,'Hunter-Radar',bmRv(s)+' m')}</div>`+SH(hi,map)
    +`<div class=mzh><h3>Hunter</h3><small>nach jedem Fang</small></div><div class=mzg>${I('live','live','live',1,'Live-Standort',fv('hbL'))+I('ping','ping','extra',1,'Extra-Ping','sofort')+I('bm2','bmx','radar',1,'Hider-Radar',(s.hbT||0)>0?'ab Min '+s.hbT:'aus')+(bt?I('ab','ab','ear',1,'Abhören','½ Ping')+I('st','st','jam',1,'Störsender','½ Ping'):'')}</div>`+SH(hu,map)
    +(hb?KR([['Boni auf Vorrat','hbN'],['Neuer Bonus nach','hbC']])+pop('hbN','Vorrat')+pop('hbC','Wartezeit nach Fang'):'')
    +swt('hbOn',hb,'Hunter-Boni','Live-Standort und Extra-Ping nach jedem Fang')
    +balLine(g,['imm','hbN','hbC','hbL'])}

// Umdrehen statt Zombie (Spielarten): gleiche Seite ohne Grün und ohne Zombie-Wörter
function pgZmb(g){const h=pgZmb0(g);return saUI(g)?zw(h).replace(/#58c322/g,'#8d99a8').replace(/#7ee04a/g,'#fff'):h}
function pgZmb0(g){const s=g.s,pgr=zPg(g),zc=zCap(g),p0=s.ping||60;
  const cau='<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="9" fill="#eab308" stroke="#e4e2dd" stroke-width="2"/><path d="M8 8 L22 22 M22 8 L8 22" stroke="#e5484d" stroke-width="2.5"/></svg>',
    wai='<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="12" fill="none" stroke="#58c322" stroke-width="1.5" stroke-dasharray="3 3"/><circle cx="15" cy="15" r="5" fill="#eab308" stroke="#e4e2dd" stroke-width="1.5"/></svg>',
    zom='<svg viewBox="0 0 30 30"><path d="M15 3 L27 26 L3 26Z" fill="#eab308" stroke="#7ee04a" stroke-width="2.5" stroke-linejoin="round"/></svg>';
  let ch='';if(pgr){const all=Object.values(P()).filter(p=>p.role&&!p.w),pl=plGet(),n=Math.max(3,pl?pl.H+pl.X:all.length),H0=Math.max(1,pl?pl.H:rndOn(g)?rndH(g):all.filter(p=>p.role==='hunter').length||1),X0=Math.max(1,n-H0),pts=[];
    for(let H=H0;H<n;H++){const X=n-H;pts.push([H,Math.max(30,Math.min(zc*p0,Math.round(p0*Math.sqrt((H/X)/(H0/X0))/10)*10))])}
    const W=300,mx=zc*p0,px=i=>24+i*(W-48)/Math.max(1,pts.length-1),py=v=>84-60*(v-30)/Math.max(1,mx-30);
    ch=`<svg class=mzv viewBox="0 0 ${W} 108" role=img aria-label="Ping je Zahl der Zombies"><line x1="18" y1="${py(mx).toFixed(0)}" x2="${W-6}" y2="${py(mx).toFixed(0)}" stroke="#363b42" stroke-dasharray="4 4"/><text x="18" y="${(py(mx)-5).toFixed(0)}" class=t2>Deckel ${String(zc).replace('.',',')}×</text>
      <path d="M${pts.map((q,i)=>px(i).toFixed(0)+' '+py(q[1]).toFixed(0)).join(' L')}" fill="none" stroke="#58c322" stroke-width="2"/>${pts.map((q,i)=>`<circle cx="${px(i).toFixed(0)}" cy="${py(q[1]).toFixed(0)}" r="3.5" fill="#58c322"/><text x="${px(i).toFixed(0)}" y="${(py(q[1])-8).toFixed(0)}" text-anchor="middle" class=t3>${mmss(q[1])}</text><text x="${px(i).toFixed(0)}" y="102" text-anchor="middle" class=t2>${q[0]}</text>`).join('')}</svg><small class="mut cap">Ping-Abstand je Zahl der Zombies (${n} Spieler)</small>`}
  return `<div class=mzf><div class=n>${cau}<b>Gefangen</b><small>am Fangort</small></div><span class=a>›</span><div class=n>${wai}<b>${chp('zT')}</b><small>im ${chp('zR')} Kreis warten</small></div><span class=a>›</span><div class="n z">${zom}<b>Zombie</b><small>jagt mit</small></div></div>`
    +pop('zT','Verwandlungszeit · wer den Kreis verlässt, beginnt von vorn')+pop('zR','Verwandlungsradius')
    +card('',swt('zP',pgr,'Ping wächst mit der Horde','Je mehr Zombies und je weniger Hider, desto seltener der Ping')+(pgr?ch+KR([['Ping-Deckel (× Start-Ping)','zC']])+pop('zC','Ping-Deckel (× Start-Ping)'):''))
    +swt('zB',zEarly(g),'Zeitbonus nur für frühe Zombies','Den Zeitbonus bekommt nur, wer zur Bonus-Minute schon Zombie ist')}

