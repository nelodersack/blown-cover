// §BELOHNUNG Belohnende Momente (Manuel 23.12.: cleaner, „more satisfying“ wie in Games; keine Töne, nur Vibration + Animation).
// Noch im Test: nur aktiv mit LS.fxn==='1' (Umschalter „heute / neu“ auf blowncover.app/probe/), live unverändert.
// Vibrationssprache HAP: wenige feste Muster, ohne Hinschauen unterscheidbar. App ab v0.4.1 nutzt die eingebauten Effekte
// (BlownNative.haptic), sonst navigator.vibrate (Motor an/aus); iPhone-Browser kann nicht vibrieren.
// Momente: Aufgabe erledigt = Stempel (rwTask, aus msg()), neuer Bonus = Karte dreht sich auf und fliegt ins Dock (rwSync, aus dem Dock),
// Rundenende = Stempel über dem Ergebnis (rwEnd, aus resSync).
const fxOn=()=>LS.fxn==='1';
// Schritte [Effekt oder Muster „ms,stärke,…“, Verzögerung ms]; dazu Ersatz für navigator.vibrate
const HAP={tap:[[['tick',0]],[12]],
  ok:[[['heavy',0],['click',120]],[45,90,30]],                                  // Stempel: schwer – leicht („tak-tak“)
  bonus:[[['tick',0],['tick',90],['heavy',190]],[15,70,15,70,45]],             // drei steigende Schläge
  win:[[['heavy',0],['heavy',140],['260,150',300]],[45,95,45,140,260]],        // zwei Schläge, dann langes Ausklingen
  lose:[[['420,90',0]],[420]]};                                                // ein langes, dumpfes Brummen
function hap(k){const h=HAP[k];if(!h)return;let nb=null;try{nb=NB&&NB.haptic?NB:null}catch(e){}
  if(nb){h[0].forEach(([x,d])=>setTimeout(()=>{try{nb.haptic(x)}catch(e){}},d));return}
  try{navigator.vibrate&&navigator.vibrate(h[1])}catch(e){}}
// Warteschlange: Momente laufen nacheinander (Stempel, dann Karte), nie übereinander
let rwQ=Promise.resolve();const rwAdd=f=>{rwQ=rwQ.then(()=>new Promise(r=>{try{f(r)}catch(e){r()}}))};
const rwMot=()=>!ANR();
function rwEl(cls,html){const e=document.createElement('div');e.className=cls;e.innerHTML=html;document.body.appendChild(e);return e}

// Aufgabe erledigt: Stempel in Aufgaben-Lila knallt auf die Karte (Vibration im Moment des Aufschlags)
const RWT=[[/^(Aufgabe erledigt|Dossier abgelegt|Dossier geöffnet|Datenträger)/,'Erledigt'],[/^Eingecheckt/,'Eingecheckt'],[/^Evakuiert/,'In Sicherheit']];
function rwTask(text){if(!fxOn())return;const w=RWT.find(x=>x[0].test(text));if(!w)return;
  rwAdd(done=>{const e=rwEl('rwst',`<b>${w[1]}</b><small>${esc(text.split(':')[0])}</small>`);
    if(!rwMot()){hap('ok');setTimeout(()=>{e.remove();done()},900);return}
    requestAnimationFrame(()=>e.classList.add('in'));setTimeout(()=>hap('ok'),150);
    setTimeout(()=>e.classList.add('out'),1050);setTimeout(()=>{e.remove();done()},1350)})}

// Neuer Bonus: sobald im Dock ein Bonus-Symbol mehr auftaucht als bisher (gezählt je Fenster-Schlüssel), dreht sich eine Karte auf und fliegt an seinen Platz
const rwCnt={};let rwInit=false;
function rwSync(){const d=$('dock');if(!d)return;const bs=[...d.querySelectorAll('.bn')],c={};
  bs.forEach(b=>{const k=(code||'')+'|'+((b.getAttribute('onclick')||'').match(/gdShow\('([^']*)'/)||[])[1];(c[k]=c[k]||[]).push(b)});
  const on=rwInit&&fxOn();rwInit=true;
  Object.entries(c).forEach(([k,a])=>{const n=rwCnt[k]||0;if(a.length>n){rwCnt[k]=a.length;if(on){const b=a[a.length-1];rwBonus(b.getAttribute('aria-label'),b.innerHTML.split('<i')[0])}}})}
function rwBonus(name,icon){
  rwAdd(done=>{const e=rwEl('rwcd',`<div class=rwcf><span class=rwi>${icon}</span><small>Neuer Bonus</small><b>${esc(name)}</b></div>`);
    const tgt=()=>[...document.querySelectorAll('#dock .bn')].find(b=>b.getAttribute('aria-label')===name);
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

// Rundenende: Stempel „Mission erfüllt“ / „Aufgeflogen“ über dem Ergebnis (nur beim ersten Erscheinen; Untertauchen und Mission)
function rwEnd(b,r){if(!fxOn()||!b||!r||(r.m!=='survive'&&r.m!=='mission'))return;const m=P()[uid]||{};if(!r.w||!(m.role==='hider'||m.role==='hunter'))return;
  const win=m.role==='hunter'?r.w==='hunter':(r.w==='hider'&&(m.state==='alive'||m.state==='safe'));
  const s=document.createElement('div');s.className='rwend'+(win?' win':'');s.innerHTML=`<b>${win?'Mission erfüllt':'Aufgeflogen'}</b>`;
  const h=b.querySelector('h1,h2,.rt')||b.firstElementChild;(h&&h.parentElement||b).insertBefore(s,h&&h.nextSibling);
  if(!rwMot()){hap(win?'win':'lose');return}
  setTimeout(()=>{s.classList.add('in');setTimeout(()=>hap(win?'win':'lose'),160)},450)}
