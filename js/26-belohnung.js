// §BELOHNUNG Belohnende Momente (Manuel 23.12.: cleaner, „more satisfying“ wie in Games; keine Töne, nur Vibration + Animation).
// Live seit 23.12. (Manuels Abnahme auf /probe/). Mit LS.fxn='0' läuft der alte Stand (Umschalter „Heute / Neu“ auf /probe/ zum Vergleichen).
// Vibrationssprache HAP: wenige feste Muster, ohne Hinschauen unterscheidbar. App ab v0.4.1 nutzt die eingebauten Effekte
// (BlownNative.haptic), sonst navigator.vibrate (Motor an/aus); iPhone-Browser kann nicht vibrieren. Solange ein Moment vibriert,
// sperrt vibLock die alten Muster (vib() in §STATE), damit nichts doppelt brummt.
// Momente (Einstieg rwMsg aus msg(), rwSync aus dem Dock, rwEnd aus resSync, rwAlarm/rwFix aus §FANG, rwWatch im Halbsekundentakt):
//   Aufgabe erledigt = lila Stempel · neuer Bonus = Karte dreht sich auf und fliegt ins Dock · Ping = Radar-Wisch (Hider: zwei harte Klopfer)
//   Zone schrumpft = Warnbrummen (außerhalb stärker) + Kreis federt (rwEase in zNow) · Fang-Alarm = Wackeln + Dreifachstoß
//   eigener Fang (Hunter) = roter Stempel · Festgesetzt = Fadenkreuz-Ringe + stotterndes Vibrieren · Rundenende = Stempel je Modus
const fxOn=()=>LS.fxn!=='0';   // live seit 23.12.; LS.fxn='0' = alter Stand (Umschalter „Heute“ auf /probe/)
// Schritte [Effekt oder Muster „ms,stärke,…“ (Vibration/Pause abwechselnd), Verzögerung ms]; dazu Ersatz für navigator.vibrate
const HAP={tap:[[['tick',0]],[12]],
  ok:[[['heavy',0],['click',120]],[45,90,30]],                                  // Stempel: schwer – leicht („tak-tak“)
  bonus:[[['tick',0],['tick',90],['heavy',190]],[15,70,15,70,45]],             // drei steigende Schläge
  ping:[[['tick',0],['tick',110]],[12,100,12]],                                 // Ping gesehen (Hunter): zwei leichte Ticks
  seen:[[['heavy',0],['heavy',150]],[60,90,60]],                                // selbst gepingt (Hider): zwei harte Klopfer
  warn:[[['220,140',0]],[220]],                                                 // Zone schrumpft: mittleres Brummen
  warn2:[[['220,230,100,0,220,230',0]],[220,100,220]],                          // … und du stehst danach draußen
  alarm:[[['90,255,60,0,90,255,60,0,90,255,350,0,90,255,60,0,90,255,60,0,90,255',0]],[90,60,90,60,90,350,90,60,90,60,90]],  // Fang-Alarm: zweimal Dreifachstoß
  fix:[[['60,255,40,0,50,180,40,0,70,255,40,0,40,160',0]],[60,40,50,40,70,40,40]],                                          // Festgesetzt: stotternd, jede Sekunde
  win:[[['heavy',0],['heavy',140],['260,150',300]],[45,95,45,140,260]],        // zwei Schläge, dann langes Ausklingen
  lose:[[['420,90',0]],[420]],
  use:[[['tick',0],['tick',70],['160,255',150]],[12,55,12,80,160]],             // Bonus eingesetzt: kurz anlaufen, dann ein satter Stoß
  cuff:[[['click',0],['heavy',260]],[25,235,55]]};                             // Handschellen: klick – KLACK                                                // ein langes, dumpfes Brummen
function hap(k){const h=HAP[k];if(!h)return false;let nb=null;try{nb=NB&&NB.haptic?NB:null}catch(e){}
  vibLock=Date.now()+h[1].reduce((a,b)=>a+b,0)+300;
  if(nb){h[0].forEach(([x,d])=>setTimeout(()=>{try{nb.haptic(x)}catch(e){}},d));return true}
  try{return !!(navigator.vibrate&&navigator.vibrate(h[1]))}catch(e){return false}}
// Warteschlange: große Momente laufen nacheinander (Stempel, dann Karte), nie übereinander
let rwQ=Promise.resolve();const rwAdd=f=>{rwQ=rwQ.then(()=>new Promise(r=>{try{f(r)}catch(e){r()}}))};
const rwMot=()=>!ANR();
function rwEl(cls,html){const e=document.createElement('div');e.className=cls;e.innerHTML=html;document.body.appendChild(e);return e}

// Einstieg aus msg(): Art + Wortlaut entscheiden, welcher Moment läuft
function rwMsg(a,m,s){if(!fxOn()||s==='f'||s==='p')return;
  if(a==='aufgabe')return rwTask(m);
  if(a==='ping'&&/^📡 (Extra-)?Ping!/.test(m))return rwPing();
  if(/^Zone schrumpft/.test(m))return rwZone()}

// Aufgabe erledigt: Stempel in Aufgaben-Lila knallt auf die Karte (Vibration im Moment des Aufschlags)
const RWT=[[/^(Aufgabe erledigt|Dossier abgelegt|Dossier geöffnet|Datenträger|Meeting erfolgreich)/,'Erledigt'],[/^Eingecheckt/,'Eingecheckt'],[/^Evakuiert/,'In Sicherheit']];
function rwTask(text){const w=RWT.find(x=>x[0].test(text));if(!w)return;rwStamp(w[1],text.split(':')[0],'','ok')}
function rwStamp(t,sub,cls,hk){
  (window.__RW=window.__RW||[]).push(t);   // Tests: Mitschnitt der Stempel
  rwAdd(done=>{const e=rwEl('rwst'+(cls?' '+cls:''),`<b>${t}</b>${sub?`<small>${esc(sub)}</small>`:''}`);
    if(!rwMot()){hap(hk);setTimeout(()=>{e.remove();done()},900);return}
    requestAnimationFrame(()=>e.classList.add('in'));setTimeout(()=>hap(hk),150);
    setTimeout(()=>e.classList.add('out'),1050);setTimeout(()=>{e.remove();done()},1350)})}

// Neuer Bonus: sobald im Dock ein Bonus-Symbol mehr auftaucht als bisher (gezählt je Fenster-Schlüssel), dreht sich eine Karte auf und fliegt an seinen Platz
const rwCnt={};let rwInit=false;
function rwSync(){const d=$('dock');if(!d)return;const bs=[...d.querySelectorAll('.bn')],c={};
  bs.forEach(b=>{const g_=((b.getAttribute('onclick')||'').match(/gdShow\('([^']*)'/)||[])[1];if(nkOn()&&g_==='tl')return;const k=(code||'')+'|'+g_;(c[k]=c[k]||[]).push(b)});
  const on=rwInit&&fxOn();rwInit=true;if(on){try{rwWatch()}catch(e){}try{if(G)mtDone(G)}catch(e){}}   // erst der Fang- bzw. Meeting-Stempel, dann die Bonus-Karte
  Object.entries(c).forEach(([k,a])=>{const n=rwCnt[k]||0;if(a.length>n){rwCnt[k]=a.length;if(on){const b=a[a.length-1];if(k.endsWith('|hk:time'))rwHalf();rwBonus(b.getAttribute('aria-label'),b.innerHTML.split('<i')[0],nkOn()&&k.endsWith('|hh'))}}});   // hh = Terminal der Hunter: Aufgabe, kein Bonus
  if(nkOn())try{rwNeu(on)}catch(e){}}
// Neue eigene Aufgabe (Hider): dieselbe Karte wie beim Bonus, in Lila; fliegt an den Aufgaben-Knopf im Dock. Jede Aufgabe einmal je Runde (nach dem Laden still gemerkt)
const rwTn=new Set();let rwTk=null;
function rwNeu(on){const g=G,t=now(),m=P()[uid];if(!g||g.status!=='running'||!m||m.role!=='hider'||m.state!=='alive')return;const k=code+'_'+(g.rn||0),neu=rwTk!==k;rwTk=k;
  const l=gTasks(g,t).filter(x=>!x.done).map(x=>[x.id,x.n.replace(/ ·.*$/,''),x.i]),H=hkSt(g,t);if(H&&H.seen&&(H.open||H.run))l.push(['hk','Terminal','hack']);
  l.forEach(([id,n,i])=>{const q=k+id+'_'+((g.tasks||{})[id]||{}).t0;if(rwTn.has(q))return;rwTn.add(q);if(on&&!neu)rwBonus(n,ic(i),true)})}
// Zeitbonus der Hunter: erst der Grund („Halbzeit“ bzw. „Minute n“), dann die Karte (Manuel 23.12.)
function rwHalf(){const g=G||{},s=g.s||{},h=s.hbT||0,half=Math.abs(h*2-(s.dur||0))<=2;rwStamp(half?'Halbzeit':'Minute '+h,'Zeitbonus für die '+HNP(g),'rwblue','ok')}
function rwBonus(name,icon,tk){   // tk = Aufgabe statt Bonus
  const nm=name==='Neuer Bonus'?'Bonus wählen':name;   // Hunter-Bonus nach einem Fang: Wahl folgt im Blatt
  const zl=()=>{const a=[...document.querySelectorAll('#dock .bn')];return a.find(b=>b.getAttribute('aria-label')===name)||(tk?document.querySelector('#dock .two .btn,#dock .btn.t')||a.find(b=>/gdShow\('(tl|hh)'/.test(b.getAttribute('onclick')||'')):undefined)};
  {const b=zl();if(b)b.classList.add('rwh')}   // Platz schon frei halten, solange ein Stempel davor läuft
  rwAdd(done=>{const e=rwEl('rwcd'+(tk?' tk':''),`<div class=rwcf><span class=rwi>${icon}</span><small>${tk?'Neue Aufgabe':'Neuer Bonus'}</small><b>${esc(nm)}</b></div>`);
    const tgt=zl;(window.__RWK=window.__RWK||[]).push([tk?'aufgabe':'bonus',nm]);   // Tests: Mitschnitt der Karten
    const t0=tgt();if(t0)t0.classList.add('rwh');
    if(!rwMot()){hap('bonus');setTimeout(()=>{e.remove();const t=tgt();t&&t.classList.remove('rwh');done()},1100);return}
    requestAnimationFrame(()=>e.classList.add('in'));setTimeout(()=>hap('bonus'),180);
    setTimeout(()=>{const t=tgt(),c=e.firstElementChild;if(!t){e.classList.add('out');setTimeout(()=>{e.remove();done()},300);return}
      c.style.animation='none';c.style.opacity='1';c.style.transform='none';void c.offsetWidth;
      const a=c.getBoundingClientRect(),b=t.getBoundingClientRect(),s=Math.max(.12,b.width/a.width);
      c.style.transition='transform .42s cubic-bezier(.55,0,.75,.35),opacity .42s ease-in';
      c.style.transform=`translate(${b.left+b.width/2-(a.left+a.width/2)}px,${b.top+b.height/2-(a.top+a.height/2)}px) scale(${s})`;c.style.opacity='.2';e.classList.add('fly');
      setTimeout(()=>{e.remove();const t2=tgt();if(t2){t2.classList.remove('rwh');t2.classList.add('rwpop');setTimeout(()=>t2.classList.remove('rwpop'),450)}hap('tap');done()},420)},1300)})}
new MutationObserver(()=>{try{rwSync()}catch(e){}}).observe($('dock'),{childList:true,subtree:true});

// Ping: Hunter/Zuschauer sehen einen Radar-Wisch von der Zonenmitte über die Karte (zwei Ticks); Hider spüren nur zwei harte Klopfer
function rwPing(){const m=P()[uid]||{},hi=m.role==='hider';hap(hi?'seen':'ping');if(hi||!rwMot()||!G||!G.c)return;   // Radar nur für die, die orten (Manuel 23.12.)
  let p;try{p=map.latLngToContainerPoint([G.c.lat,G.c.lng])}catch(e){return}const mr=$('map').getBoundingClientRect();
  const e=rwEl('rwsw','');e.style.left=(mr.left+p.x)+'px';e.style.top=(mr.top+p.y)+'px';requestAnimationFrame(()=>e.classList.add('in'));setTimeout(()=>e.remove(),1100)}

// Zone schrumpft: Warnbrummen, stärker wenn man danach außerhalb steht; der Kreis federt beim Zusammenziehen (zNow nutzt rwEase)
function rwZone(){const m=P()[uid]||{};let out=false;try{out=m.role==='hider'&&m.state==='alive'&&pos&&G&&D(pos,G.c)>Rad(G,now())}catch(e){}hap(out?'warn2':'warn')}
// Gummiband: zieht über das Ziel hinaus und schwingt zurück
const rwEase=q=>{const c1=1.4,c3=c1+1;return 1+c3*Math.pow(q-1,3)+c1*Math.pow(q-1,2)};

// Fang-Alarm (Hider): Fenster wackelt beim Erscheinen, Dreifachstoß zweimal (aus faSync)
function rwAlarm(e){hap('alarm');if(!rwMot()||!e)return;const b=e.querySelector('.fb');if(!b)return;b.classList.remove('rwsh');void b.offsetWidth;b.classList.add('rwsh')}
// Festgesetzt (Hider): Fadenkreuz-Ringe ziehen sich um den Countdown zusammen (aus fsOv), Vibration stotternd im Sekundentakt (fsAlarm → hap('fix'))
function rwFix(e){if(e&&rwMot())e.classList.add('rwfz')}

// Eigener Fang (Hunter): roter Stempel „Gefangen“, sobald die Fangmeldung bestätigt ist (aus den Daten, nicht aus Meldungen)
const rwCaught=new Set();let rwW0=false;
function rwWatch(){if(typeof G==='undefined'||!G||G.status!=='running'){rwW0=false;return}
  const cs=Object.entries(G.catches||{}).filter(([h,c])=>c&&c.status==='done'&&c.hunter===uid).map(([h,c])=>h+'_'+c.t);
  if(!rwW0||!fxOn()){cs.forEach(k=>rwCaught.add(k));rwW0=true;return}
  cs.forEach(k=>{if(rwCaught.has(k))return;rwCaught.add(k);const h=k.split('_')[0],q=P()[h]||{};if(klOn()&&!zmb(G))return rwCuff(h,q.name||'');rwStamp(zmb(G)?'Infiziert':'Gefangen',q.name||'','rwred','ok')})}
setInterval(()=>{try{rwWatch()}catch(e){}},500);

// Rundenende: Stempel zwischen Titel und eigener Zeile (nur beim ersten Erscheinen), je Modus eigener Text
function rwEnd(b,r){if(!fxOn()||!b||!r||!r.w)return;const m=P()[uid]||{};if(!(m.role==='hider'||m.role==='hunter'))return;let win,t,cls='';
  if(r.m==='bounty'&&r.mu){win=m.role==='hider'?r.w==='hider':r.w!=='hider'&&/Ihr habt gewonnen/.test(b.textContent);t=m.role==='hider'?(win?'Mission erfüllt':'Aufgeflogen'):(win?'Kopfgeld kassiert':'Leer ausgegangen')}
  else if(r.m==='bounty'){win=/Du hast gewonnen/.test(b.textContent);t=win?'Kopfgeld kassiert':'Leer ausgegangen'}
  else if(r.m==='zombie'){const zb=m.role==='hunter';win=zb?r.w==='hunter':r.mu?r.w==='hider':m.state==='alive';t=zb?(win?'Alle infiziert':'Entkommen lassen'):(win?'Überlebt':'Infiziert');if(r.sa)t=zw(t);else if(zb&&win)cls=' zmb'}
  else{win=m.role==='hunter'?r.w==='hunter':(r.w==='hider'&&(m.state==='alive'||m.state==='safe'));t=win?'Mission erfüllt':'Aufgeflogen'}
  const s=document.createElement('div');s.className='rwend'+(win?' win':'')+cls;s.innerHTML=`<b>${t}</b>`;
  const h=b.querySelector('h2')||b.firstElementChild;(h&&h.parentElement||b).insertBefore(s,h&&h.nextSibling);
  if(!rwMot()){hap(win?'win':'lose');return}
  setTimeout(()=>{s.classList.add('in');setTimeout(()=>hap(win?'win':'lose'),160)},450)}

// Bonus eingesetzt (Manuel 24.12., nur klOn): das Symbol wächst aus dem Blatt, eine Druckwelle in Bonus-Blau, „Eingesetzt“; Vibration „use“.
// Einstieg: die Einsetz-Funktionen werden umhüllt; der Moment läuft erst, wenn der Einsatz wirklich gespeichert ist (Prüfung bis 3 s).
function rwUse(name,icon){(window.__RW=window.__RW||[]).push('Eingesetzt');
  rwAdd(done=>{const e=rwEl('rwus',`<div class=rwuc><span class=rwui>${icon}</span><small>Eingesetzt</small><b>${esc(name)}</b></div><i class=rwuw></i><i class=rwuw></i>`);
    if(!rwMot()){hap('use');setTimeout(()=>{e.remove();done()},900);return}
    requestAnimationFrame(()=>e.classList.add('in'));setTimeout(()=>hap('use'),120);
    setTimeout(()=>e.classList.add('out'),1150);setTimeout(()=>{e.remove();done()},1450)})}
// Symbol und Name aus dem Blattkopf: svg.ic (nicht das Hunter-Dreieck svg.t davor) und h2 (Manuel 25.12.: Live-Standort zeigte schwarzes Dreieck ohne Namen)
(function(){const sheet=()=>{const h=document.querySelector('#gd.on .hd2');if(!h)return null;const s=h.querySelector('svg.ic')||h.querySelector('svg'),t=h.querySelector('h2')||h;return[(t.textContent||'').trim(),s?s.outerHTML:'']};
  const W={useImm:a=>()=>!!((P()[uid]||{}).used||{})[a[0]],useRadar:a=>()=>!!((P()[uid]||{}).used||{})[a[0]],useBm:a=>()=>!!((P()[uid]||{}).used||{})[a[0]],
    hbUse:a=>{const i=hbMine(G)[a[0]];return i&&i.k!=='live'?()=>!!(hbMine(G)[a[0]]||{}).u:null},
    hbLiveGo:()=>{const id=hbLive;return id?()=>!!(hbMine(G)[id]||{}).u:null},hkCmUse:()=>{const g=G;return()=>hkHolder(g)!==uid||!!(G.tasks&&G.tasks.hk&&G.tasks.hk.cm)}};
  Object.keys(W).forEach(n=>{const f=window[n];if(typeof f!=='function')return;
    window[n]=function(...a){let ok=null,nm=null;try{if(klOn()&&fxOn()){ok=W[n](a);nm=sheet()}}catch(e){}
      const r=f.apply(this,a);
      if(ok&&nm){let k=0;const iv=setInterval(()=>{let y=false;try{y=ok()}catch(e){}if(y){clearInterval(iv);rwUse(nm[0],nm[1])}else if(++k>15)clearInterval(iv)},200)}
      return r}})})();

// Hunter fängt (Manuel 24.12., nur klOn, nicht Zombie): Handschellen schnappen zu (klick – KLACK) und fliegen an den Fangort auf der Karte,
// wo der Handschellen-Marker kurz aufpulst. Ohne Fangort: sie verblassen in der Mitte.
function rwCuff(h,name){(window.__RW=window.__RW||[]).push('Handschellen');
  rwAdd(done=>{const ring=(cx,cl)=>`<g class="rwcr ${cl}"><circle cx="${cx}" cy="15" r="4.5" pathLength="100"/></g>`;   // gleiche Form wie SV.catch / Fang-Marker
    const e=rwEl('rwcu',`<div class=rwcc><svg viewBox="0 0 24 24" aria-hidden=true><path d="M6 10.5V8h3.5M18 10.5V8h-3.5"/><circle class=rwck cx="12" cy="8" r="1.6"/>${ring(6,'l')}${ring(18,'r')}</svg><b>${esc(name||'Gefangen')}</b><small>Gefangen</small></div>`);
    if(!rwMot()){hap('cuff');setTimeout(()=>{e.remove();done()},1000);return}
    requestAnimationFrame(()=>e.classList.add('in'));setTimeout(()=>hap('cuff'),330);
    setTimeout(()=>{const c=e.firstElementChild,cs=(G.catches||{})[h]||{};let tx=null;
      try{if(cs.lat&&map){const p=map.latLngToContainerPoint([cs.lat,cs.lng]),r=$('map').getBoundingClientRect();tx=[r.left+p.x,r.top+p.y]}}catch(x){}
      if(!tx||tx[1]<0||tx[1]>innerHeight){e.classList.add('out');setTimeout(()=>{e.remove();done()},320);return}
      const a=c.getBoundingClientRect();c.style.transition='transform .5s cubic-bezier(.55,0,.75,.35),opacity .5s ease-in';
      c.style.transform=`translate(${tx[0]-(a.left+a.width/2)}px,${tx[1]-(a.top+a.height/2)}px) scale(.16)`;c.style.opacity='.3';e.classList.add('fly');
      setTimeout(()=>{e.remove();const m=document.querySelector('.mkw[data-k="ct'+h+'"], .leaflet-marker-icon.ct'+h);
        rwPulse(tx);done()},520)},1100)})}
function rwPulse(p){const e=rwEl('rwpl','');e.style.left=p[0]+'px';e.style.top=p[1]+'px';setTimeout(()=>e.remove(),900)}
