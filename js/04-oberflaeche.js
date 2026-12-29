// §UI-BASIS toast, Icons (SV, ic), Spielerfarben (PAL, colOf), Markerformen (shape, shape0), Wake Lock
let lastE=0;addEventListener('unhandledrejection',e=>{const m=(e.reason&&e.reason.message)||'';
  // iPhone: Safari bricht Datenbankzugriffe (Anmeldung) ab, wenn die Seite kurz ruht; harmlos, wird von selbst wiederholt → nur Protokoll (lg 'rej')
  if(/in-progress transaction|IDBDatabase|IndexedDB|database connection is closing/i.test(m))return;if(Date.now()-lastE>4000){lastE=Date.now();msg('fehler','Fehler: '+m.slice(0,80),'f')}});
// §MELDUNGEN Drei Stufen (KONZEPT_Design.md): Alarm 'a' (Vollbild kommt vom Aufrufer, hier Vibration) · Hinweis 'h' (Zeile #hint unter der Kopfleiste, ~4 s,
// neueste ersetzt die vorige) · Protokoll 'p' (nur Lagebericht). 'f' = Rückmeldung auf eine eigene Bedienung (Hinweis, nicht ins Protokoll).
// Die Art kommt von der Quelle (msg('ping',…)), nie aus dem Wortlaut. Nach Spielende keine Hinweise mehr (außer Rückmeldungen).
// Im Hintergrund meldet die App Alarm und Hinweis als Android-Benachrichtigung (Manuel 19.12.), das Protokoll nicht.
const MART={fang:['#e5484d','catch'],sicht:['#ff8a1f','knapp'],ping:['#ff8a1f','ping'],bonus:['#4fb3f0','extra'],aufgabe:['#7c6cff','box'],kmp:['#e2459b','box'],
  zone:['#9ca1a8','zone'],zombie:['#3fb56a','hunter'],info:['#9ca1a8','info'],fehler:['#e5484d','info'],ok:['#3fb56a','check']};
const HNT={t:0,a:null,m:'',perm:null};
function msg(a,m,s='h'){if(!MART[a])a='info';m=zx(String(m));lg('msg',a+':'+m.slice(0,120));if(window.__MS)window.__MS.push(m);try{rwMsg(a,m,s)}catch(e){}   // Tests: Mitschnitt aller Meldungen; §BELOHNUNG: rwMsg (Stempel, Ping, Zone)
  
  if(s!=='f'){blAdd(m,0,blRef,a);blRef=null}if(s==='p')return;
  if(G&&G.status==='over'&&s!=='f')return;
  if(s!=='f'&&NB&&(document.hidden||window.bcHidden)){try{NB.notify('Blown Cover',m)}catch(e){}}
  if(s==='a')vib([300,100,300]);
  HNT.a=a;HNT.m=m;HNT.t=Date.now()+4000;clearTimeout(HNT.to);HNT.to=setTimeout(hintShow,4050);hintShow()}
// Dauerhinweis (rot): bleibt stehen, solange der Zustand gilt (GPS weg, Netz weg, Signal-Ausschluss droht); null = weg
function hintPerm(m){if((HNT.perm||null)===(m||null))return;HNT.perm=m||null;hintShow()}
function hintShow(){const e=$('hint');if(!e)return;const tr=HNT.t>Date.now(),m=tr?HNT.m:HNT.perm;
  if(!m){e.classList.remove('on','perm');return}const k=tr?MART[HNT.a]:['','info'];
  e.classList.toggle('perm',!tr);e.style.setProperty('--hc',tr?k[0]:'');e.innerHTML=`<span class=d>${ic(k[1])}</span><span></span>`;e.lastChild.textContent=m;e.classList.add('on')}
// §KOPFLEISTE oben, eine Zeile (KONZEPT_Design.md „Gerüst“): Spiel = Restzeit · Zone (nächste Verkleinerung als Mini-Fortschritt) · Ping,
// im Vorsprung „Vorsprung“ statt Restzeit; Lobby = Operationsname · Code · Teilen; Start = Logo + Symbole. TS füllt der Sekundentakt (§TICK):
// c = Zellen, st = Zustände für die Statuszeile im Dock ({k,l Beschriftung,v Wert|e Ende,c Farbe,two: zweite Zeile}).
let TS={c:'',st:[],x:''};
const tcl=(l,v,c='',k='',pr=null,st='')=>`<div class="c ${c}"${k?` data-k=${k}`:''}${st?` style="${st}"`:''}><small>${l}</small><b>${v}</b>${pr!=null?`<span class=zp><u style="width:${Math.round(Math.min(1,Math.max(0,pr))*100)}%"></u></span>`:''}</div>`;
// Finger-Menü (Entrümpeln, Manuel 23.12.): erscheint mit Abstand über (bzw. links neben) dem Finger, damit es nicht verdeckt ist,
// gleich breite Spalten, wächst aus dem Finger heraus. it = [[symbol-html, beschriftung, fn], …], sel = aktiver Eintrag, dir 'up'|'left'
function fgMenu(it,x,y,sel,dir,note){fgOff();const n=document.createElement('div');n.id='fgm';if(dir==='side')n.className='col';
  n.innerHTML=(note?`<small>${note}</small>`:'')+`<div class=fgr style="--n:${it.length}">${it.map(([s,l],i)=>`<button class="${i===sel?'on':''}" style="--i:${i}">${s}<span>${l}</span></button>`).join('')}</div>`;
  document.body.appendChild(n);const w=n.offsetWidth,h=n.offsetHeight,top0=(parseFloat(getComputedStyle(document.body).getPropertyValue('--topb'))||70)+8;
  let L,T;if(dir==='side'){L=x-w;T=y}else if(dir==='left'){L=x-w-28;T=y-h/2}else{L=x-w/2;T=y-h-72;if(T<top0)T=y+72}   // 72 px Abstand: über der Fingerkuppe sichtbar
  L=Math.max(8,Math.min(innerWidth-w-8,L));T=Math.max(top0,Math.min(innerHeight-h-8,T));n.style.left=L+'px';n.style.top=T+'px';
  n.style.transformOrigin=`${x-L}px ${y-T}px`;n.querySelectorAll('button').forEach((b,i)=>b.onclick=ev=>{ev.stopPropagation();fgOff();it[i][2]()});
  if(dir!=='side'){const d=document.createElement('i');d.id='fgd';d.style.left=x+'px';d.style.top=y+'px';document.body.appendChild(d)}
  requestAnimationFrame(()=>n.classList.add('in'));setTimeout(()=>document.addEventListener('pointerdown',fgOut,true),0)}
// Langes Drücken (Finger und Maus): fn(x,y) nach ms; Bewegen > 10 px, zweiter Finger oder Loslassen bricht ab.
// Danach schluckt lpEat den Klick des Loslassens (sonst schließt die Karte das Menü bzw. setzt im Testmodus den Standort).
let lpEat=0;
function lpOn(el,fn,ms=480,ok=()=>true){let tm=0,x0=0,y0=0,n=0,on=0;const stop=()=>{clearTimeout(tm);tm=0};
  el.addEventListener('pointerdown',e=>{n++;if(n>1||e.button>0||!ok(e)){stop();return}x0=e.clientX;y0=e.clientY;on=0;stop();
    tm=setTimeout(()=>{tm=0;on=1;lpEat=performance.now()+1e5;fn(x0,y0)},ms)},true);
  el.addEventListener('pointermove',e=>{if(tm&&Math.hypot(e.clientX-x0,e.clientY-y0)>10)stop()},true);
  ['pointerup','pointercancel'].forEach(k=>document.addEventListener(k,()=>{n=Math.max(0,n-1);stop();if(on){on=0;lpEat=performance.now()+450}},true));
  el.addEventListener('contextmenu',e=>{if(entOn()||on||performance.now()<lpEat)e.preventDefault()})}
document.addEventListener('click',e=>{if(performance.now()<lpEat&&!(e.target.closest&&e.target.closest('#fgm'))){e.stopPropagation();e.preventDefault()}},true);
function fgOut(e){if(!e.target.closest('#fgm'))fgOff()}
function fgOff(){document.removeEventListener('pointerdown',fgOut,true);const n=$('fgm'),d=$('fgd');if(n)n.remove();if(d)d.remove()}
// §ANIMATION Übergänge (Impeccable „animate“, Manuel 20.12.: alles umsetzen, danach entscheidet er, was bleibt).
// Jede Animation hängt an einem Schlüssel in ANI; zum Abschalten den Schlüssel streichen (CSS ist mit body.an-<k> markiert).
// seg Auswahl gleitet · tab Reiter-Strich gleitet · bh Blatt/Dock gleiten in der Höhe · dkx Symbole kommen/gehen · zone Zone schrumpft sichtbar
// ping Ping-Ring · task neue Aufgabe ploppt · lob Mitspieler kommen/gehen · val geänderter Wert leuchtet · start Spielstart schrumpft in die Kopfleiste
// res Ergebnis baut sich auf · hot Ping-Feld färbt weich · chat Nachricht gleitet rein
const ANI=new Set(['seg','tab','bh','dkx','zone','ping','task','lob','val','start','res','hot','chat']),
  ANR=()=>matchMedia('(prefers-reduced-motion: reduce)').matches,anOn=k=>ANI.has(k)&&!ANR();
document.body.classList.add(...[...ANI].map(k=>'an-'+k));
// A/B Auswahl gleitet: beim Antippen alte Lage merken; sobald die neue Auswahl gezeichnet ist, gleitet ein Abbild der Auswahl von alt nach neu
const SGS='.seg,.pre,.tiles,.tabs,.tabs2,.vw,.blf,.rvtab';
function sgKey(c){const a=c.parentElement&&c.parentElement.closest('[id]'),l=a?[...a.querySelectorAll(SGS)]:[];return (a?a.id:'')+'|'+c.className.split(' ')[0]+'|'+l.indexOf(c)}
const sgOn=c=>c&&c.querySelector(':scope>.on,:scope>[aria-selected=true]');
document.addEventListener('pointerdown',ev=>{const b=ev.target.closest&&ev.target.closest('button');const c=b&&b.parentElement&&b.parentElement.matches(SGS)?b.parentElement:null;if(!c)return;
  const tab=c.matches('.tabs,.tabs2,.rvtab');if(!anOn(tab?'tab':'seg'))return;const o=sgOn(c);if(!o||o===b)return;
  const k=sgKey(c),r0=o.getBoundingClientRect();let n=0;const chk=()=>{const c2=[...document.querySelectorAll(SGS)].find(x=>sgKey(x)===k),o2=sgOn(c2);
    if(o2&&o2!==o&&o2.isConnected){sgRun(c2,o2,r0,tab)}else if(++n<45)requestAnimationFrame(chk)};requestAnimationFrame(chk)},true);
function sgRun(c,o,r0,tab){const cr=c.getBoundingClientRect(),r1=o.getBoundingClientRect(),cs=getComputedStyle(o),g=document.createElement('i');g.className='sgg';
  if(getComputedStyle(c).position==='static')c.style.position='relative';
  const bl=c.clientLeft,bt=c.clientTop,x0=r0.left-cr.left-bl+c.scrollLeft,x1=r1.left-cr.left-bl+c.scrollLeft,y=r1.top-cr.top-bt;   // Rahmen abziehen, sonst springt das Abbild am Ende um 1 px (Nachwackeln)
  Object.assign(g.style,{left:x0+'px',top:y+'px',width:r0.width+'px',height:r1.height+'px',background:cs.backgroundColor,boxShadow:cs.boxShadow,borderRadius:cs.borderRadius});
  const du=Math.round(Math.min(480,200+Math.abs(x1-x0)*1.1));   // weitere Wege dauern etwas länger (Manuel: Legende → Verlauf)
  c.prepend(g);o.classList.add('sgw');void g.offsetWidth;g.style.transition=`left ${du}ms cubic-bezier(.3,.7,.2,1),width ${du}ms cubic-bezier(.3,.7,.2,1)`;g.style.left=x1+'px';g.style.width=r1.width+'px';
  setTimeout(()=>{o.classList.remove('sgw');g.remove()},du+20)}
// B Höhe gleitet beim Inhaltswechsel (Blatt, Dock); C/D Elemente mit Schlüssel kommen (ploppen) und gehen (Abbild schrumpft weg); geänderte Werte leuchten
function anSwap(el,fn,o={}){if(!el||!el.isConnected||ANR()){fn();return}
  const h0=el.offsetHeight,K=new Map(),keyOf=o.keys;
  if(keyOf)el.querySelectorAll(keyOf).forEach(x=>{const k=x.dataset.p||x.dataset.k||x.getAttribute('aria-label');if(k)K.set(k,{r:x.getBoundingClientRect(),n:x.cloneNode(true),v:(x.querySelector('b')||x).textContent})});
  fn();
  if(keyOf){const seen=new Set();el.querySelectorAll(keyOf).forEach(x=>{const k=x.dataset.p||x.dataset.k||x.getAttribute('aria-label');if(!k)return;seen.add(k);const a=K.get(k);
      if(!a){if(o.enter&&anOn(o.enter(x)))x.classList.add('anin')}else if(o.flash&&anOn('val')&&x.matches(o.flash)&&a.v!==(x.querySelector('b')||x).textContent)x.classList.add('anfl')});
    K.forEach((a,k)=>{if(seen.has(k)||!o.enter||!anOn(o.enter(a.n))||a.r.width===0)return;const g=a.n;g.classList.remove('anin','anfl');g.classList.add('anout');Object.assign(g.style,{position:'fixed',left:a.r.left+'px',top:a.r.top+'px',width:a.r.width+'px',height:a.r.height+'px',margin:0,zIndex:5,pointerEvents:'none'});el.appendChild(g);setTimeout(()=>g.remove(),220)})}
  if(!anOn('bh'))return;const h1=el.offsetHeight;if(Math.abs(h1-h0)<3||!h0)return;
  clearTimeout(el._ht);el.style.transition='none';el.style.height=h0+'px';el.style.overflow='hidden';void el.offsetHeight;el.style.transition='height .26s cubic-bezier(.2,.8,.2,1)';el.style.height=h1+'px';
  if(o.fade){const f=el.querySelector(o.fade);if(f){f.classList.remove('anfd');void f.offsetWidth;f.classList.add('anfd')}}
  el._ht=setTimeout(()=>{el.style.height='';el.style.overflow='';el.style.transition=''},280)}
// C Zone schrumpft sichtbar: angezeigter Radius gleitet in 1,5 s zum neuen Wert; nur Kreis und Maske werden je Bild nachgezogen
const ZA={to:null,from:0,t0:0,ref:null,raf:0};
function zShow(r,run){if(!run||!anOn('zone')){ZA.to=r;ZA.t0=0;return r}if(ZA.to===null){ZA.to=r;return r}
  if(r!==ZA.to){ZA.from=zNow();ZA.to=r;ZA.t0=performance.now();ZA.hit=0}return zNow()}
function zNow(){if(!ZA.t0)return ZA.to;const q=Math.min(1,(performance.now()-ZA.t0)/1500),e=fxOn()?rwEase(q):q<.4?1.5625*q*q:.25+1.25*(q-.4);   /* anfahren, dann gleichmäßig bis an die gestrichelte (kein Kriechen am Ende) */if(q>=1)ZA.t0=0;return ZA.from+(ZA.to-ZA.from)*e}
const zMaskPts=(c0,r)=>{const pts=[],R_=r/111320,cl=Math.cos(c0[0]*Math.PI/180);for(let i=0;i<72;i++){const a=i/72*2*Math.PI;pts.push([c0[0]+R_*Math.sin(a),c0[1]+R_*Math.cos(a)/cl])}return pts};
function zAnTick(){ZA.raf=0;const f=ZA.ref;if(!f||!ZA.t0)return;const r=zNow();if(ZA.nrP!=null&&!ZA.hit){let mpp=1;try{mpp=40075016*Math.cos(f.c0[0]*Math.PI/180)/Math.pow(2,map.getZoom()+8)}catch(e){}if(r-ZA.nrP<=1.5*mpp){ZA.hit=1;ZA.nrP=ZA.nr0;try{if(f.d)f.d.setRadius(ZA.nr0)}catch(e){}}}   // nur die gestrichelte versetzen, kein Neuzeichnen (das ruckelte die rote)   // gestrichelte springt, sobald die rote sie berührt
  try{f.z.setRadius(r);if(f.m)f.m.setLatLngs([[[89,-179],[89,179],[-89,179],[-89,-179]],zMaskPts(f.c0,r)])}catch(e){}if(ZA.t0)ZA.raf=requestAnimationFrame(zAnTick)}
// D/E Marker: Ping-Ring und Aufgaben-Ploppen beim ersten Erscheinen eines Ortes (laufende Animation übersteht Neuzeichnen über negative Verzögerung)
const MKS={};let MKS0=0;
function mkAge(key,ll){const id=key+'@'+ll[0].toFixed(5)+','+ll[1].toFixed(5);if(!(id in MKS))MKS[id]=MKS0?performance.now():-1e9;return performance.now()-MKS[id]}
function mkAn(m,kind,key,ll){const ak=/^(ping|pingme|xping)$/.test(kind)?'ping':/^t-/.test(kind)?'task':'';if(!ak||!anOn(ak))return;
  const id=key+'@'+ll[0].toFixed(5)+','+ll[1].toFixed(5);if(!(id in MKS))MKS[id]=MKS0?performance.now():-1e9;const d=performance.now()-MKS[id];
  if(d<1400){const e=m.getElement();if(e){e.classList.add(ak==='ping'?'anrp':'anpop');e.style.setProperty('--ad',(-d)+'ms')}}}
// E Spielstart: das Start-Vollbild schrumpft in die Kopfleiste (Vorsprung-Kachel)
// Vollbild-Element e schrumpft per clip-path auf das Rechteck r (Viewport) und verschwindet; Ecken sind von Anfang an rund
function anRect(x,r,bg){const b=x.getBoundingClientRect(),W=innerWidth,H=innerHeight,l=Math.max(0,b.left),t=Math.max(0,b.top);return{l,t,w:Math.min(W,b.right)-l,h:Math.min(H,b.bottom)-t,r,bg}}
// Kasten gleitet von a nach b (Lage, Größe, Ecken, Farbe); Inhalte blenden darüber/darunter weich über (Manuel 20.12.: kein Ruckeln, Text nicht schlagartig weg)
function anMorph(a,b,z,ms,done,par){const m=document.createElement('div');m.className='anmo';const put=x=>Object.assign(m.style,{left:x.l+'px',top:x.t+'px',width:x.w+'px',height:x.h+'px',borderRadius:x.r+'px',backgroundColor:x.bg});
  put(a);m.style.zIndex=z;(par||document.body).prepend(m);void m.offsetWidth;const e=` ${ms}ms cubic-bezier(.6,0,.2,1)`;m.style.transition=['left','top','width','height','border-radius','background-color'].map(p=>p+e).join(',');put(b);
  setTimeout(()=>{done&&done(m)},ms);return m}
const anOutM=m=>{m.style.transition='opacity .22s ease';m.style.opacity='0';setTimeout(()=>m.remove(),240)};
const anRad=(x,d)=>parseFloat(getComputedStyle(x).borderTopLeftRadius)||d;
const anBg=x=>{const c=getComputedStyle(x).backgroundColor,m=c&&c.match(/rgba?\((\d+), (\d+), (\d+)(, ([\d.]+))?\)/);return m&&(m[5]==null||+m[5]>.3)?`rgb(${m[1]},${m[2]},${m[3]})`:'#1e2125'};   // deckend, sonst scheint die Karte durch (Aufblitzen)
const anTileEl=()=>document.querySelector('#top .bar');
// Ladebildschirm → Briefing-Karte (sonst gleich → Vorsprung-Kachel); Ecken von Anfang an rund
function anStartOut(e){const clr=()=>{e.className='';e.innerHTML='';e.style.cssText=''};if(!anOn('start')){clr();return}
  const bg=anBg(e),a={l:0,t:0,w:innerWidth,h:innerHeight,r:22,bg};e.classList.add('anst');e.style.zIndex='2450';
  const go=()=>{const bf=$('bfd'),card=bf&&bf.firstElementChild,tl=anTileEl();
    if(card){bf.classList.add('anwait','anno');   /* anno bleibt: sonst startete die Einblend-Animation beim Entfernen neu (Aufblitzen) */
      const m=anMorph(a,anRect(card,anRad(card,16),anBg(card)),2445,650,m=>{bf.classList.remove('anwait');bf.classList.add('anshow');m.remove();setTimeout(()=>bf.classList.remove('anshow'),400)});e.style.background='transparent'}
    else if(tl){document.body.classList.add('antl');anMorph(a,anRect(tl,anRad(tl,14),anBg(tl)),2445,650,m=>{document.body.classList.remove('antl');document.body.classList.add('antls');setTimeout(()=>document.body.classList.remove('antls'),300);anOutM(m)});e.style.background='transparent'}
    setTimeout(clr,260)};
  setTimeout(go,40)}
// F Ergebnis: Kennzahlen zählen hoch (nur beim ersten Erscheinen)
function anCount(root){if(!anOn('res'))return;root.querySelectorAll('.rhl b').forEach(b=>{const t=b.textContent,nums=t.match(/\d+/g);if(!nums||/:/.test(t))return;const t0=performance.now(),D=800;
  const st=()=>{const q=Math.min(1,(performance.now()-t0)/D),e=1-Math.pow(1-q,3);let i=0;b.textContent=t.replace(/\d+/,n=>String(Math.round(+n*e)));if(q<1)requestAnimationFrame(st)};st()})}
// Kopfleiste im Spiel Zelle für Zelle aktualisieren (statt neu zu bauen), damit Übergänge wie Vorsprung → Restzeit gleiten können
function barPatch(e,cls,cells){const b=e.firstElementChild,t=document.createElement('div');t.innerHTML=cells;const n=t.children;
  if(!b||!b.classList.contains('g')||b.children.length!==n.length){e.innerHTML=`<div class="${cls}">${cells}</div>`;return}
  if(b.className!==cls){if(/\bhs\b/.test(b.className)&&!/\bhs\b/.test(cls))b._tEnd=performance.now()+1250;b.className=cls}[...n].forEach((c,i)=>{const o=b.children[i];if(o.className!==c.className)o.className=c.className;if(o.dataset.k!==c.dataset.k){if(c.dataset.k)o.dataset.k=c.dataset.k;else delete o.dataset.k}if((o.getAttribute('style')||'')!==(c.getAttribute('style')||'')){if(c.getAttribute('style'))o.setAttribute('style',c.getAttribute('style'));else o.removeAttribute('style')}if(o.innerHTML!==c.innerHTML)o.innerHTML=c.innerHTML})}
// Startbildschirm: App-Download wieder als eigener Knopf in der Kartenleiste (Manuel 20.12.), Zustand aus #upb (§UPDATE)
function dlSync(){const ub=$('upb'),on=!G&&!RV&&!IN&&!!ub&&ub.dataset.on==='1';let b=$('dlb');if(!b){if(!on)return;b=document.createElement('button');b.id='dlb';b.onclick=()=>updGo();b.innerHTML=ic('dl')+'<i></i>';$('rail').appendChild(b)}
  b.style.display=on?'':'none';b.classList.toggle('new',on&&ub.classList.contains('new'));if(on)b.setAttribute('aria-label',ub.getAttribute('aria-label')||'App laden')}
function topSync(){const e=$('top');if(!e)return;let h='';
  if(IN)h='';else if(RV)h=topReplay();else if(!G)h=topStart();else if(G.status==='lobby')h=topLobby(G);else if(G.status==='running'&&TS.c){barPatch(e,'bar g'+(TS.hs?' hs':''),zx(TS.c));e._h='\u0001g';h='g'}
  if(h!=='g'&&e._h!==h){e._h=h;e.innerHTML=zx(h)}dlSync();document.body.classList.toggle('notop',!h);const b=h?e.offsetTop+e.offsetHeight:0;if(e._b!==b){e._b=b;document.documentElement.style.setProperty('--topb',b+'px')}}
// §BLATT Ein Fenstertyp für alles: schiebt sich von unten über die Karte. Griff, Titel, Inhalt (.bd), höchstens eine Hauptaktion unten (.ft).
// Wischen nach unten, Tippen daneben oder Escape schließt. Mehrere Blätter stapeln (Rückfrage über einem Blatt). shOpen ersetzt beim selben id nur den Inhalt.
// o: {id, t Titel (HTML), ic Symbol, h Inhalt, f Fuß, cls ('sm' klein, 'full' volle Höhe), close(v) beim Schließen, x: Kreuz oben rechts}
const SHL=[];
function shOpen(o){let e=o.el||$(o.id);const keep=!!o.el;
  if(!e||keep&&!SHL.includes(e)){const s=document.createElement('div');s.className='blatts';
    if(!keep){e=document.createElement('div');e.id=o.id;e.innerHTML='<div class=gr><i></i></div><div class=hd2></div><div class=bd></div><div class=ft></div>';document.body.append(s,e)}else{e.before(s);e._x=0}
    e.className='blatt';e.setAttribute('role','dialog');e.setAttribute('aria-modal','true');const z=2500+SHL.length*2;s.style.setProperty('--z',z);e.style.setProperty('--z',z+1);
    e._s=s;e._keep=keep;s.onclick=()=>shClose(e);if(!e._dr){e._dr=1;shDrag(e)}SHL.push(e);void e.offsetHeight;s.classList.add('on');e.classList.add('on')}
  e._o=o;if(keep)e.className='blatt on'+(o.cls?' '+o.cls:'');else shFill(e,o);return e}
function shFill(e,o){e.className='blatt on'+(o.cls?' '+o.cls:'');e.setAttribute('aria-label',String(o.t||'').replace(/<[^>]*>/g,''));
  const hd=`${o.hp||''}${o.ic?ic(o.ic):''}<h2>${o.t||''}</h2>${o.hx||''}${o.x?`<button class=x onclick="shClose('${o.id}')" aria-label="Schließen">✕</button>`:''}`;
  const set=(s,v)=>{const el=e.querySelector(s);if(el._v!==v){el._v=v;if(s==='.bd'){const sc=el.scrollTop;el.innerHTML=v;el.scrollTop=sc}else el.innerHTML=v}};
  const doit=()=>{set('.hd2',zx(hd));set('.bd',zx(o.h||''));set('.ft',zx(o.f||''))};
  if(e._filled&&e.classList.contains('on')&&!e.classList.contains('drag'))anSwap(e,doit,o.nf?{}:{fade:'.bd'});else doit();e._filled=1}
// schließt das Blatt (Element oder id); v geht an o.close. Das id wird sofort frei, das Element gleitet noch hinaus.
function shClose(e,v){if(typeof e==='string')e=$(e);if(!e||e._x)return;e._x=1;const i=SHL.indexOf(e);if(i>=0)SHL.splice(i,1);if(!e._keep)e.id='';e.classList.remove('on');e.style.removeProperty('--dy');const s=e._s;s.classList.remove('on');
  setTimeout(()=>{s.remove();if(!e._keep)e.remove()},300);const o=e._o;if(o&&o.close)o.close(v)}
const shTop=()=>SHL[SHL.length-1]||null;
function shDrag(e){let y0=null,dy=0,t0=0;
  const dn=ev=>{if(!ev.target.closest('.gr,.hd2')||ev.target.closest('button,input,a'))return;y0=ev.clientY;dy=0;t0=Date.now();e.classList.add('drag');e.setPointerCapture&&e.setPointerCapture(ev.pointerId)},
    mv=ev=>{if(y0===null)return;dy=Math.max(0,ev.clientY-y0);e.style.setProperty('--dy',dy+'px')},
    up=()=>{if(y0===null)return;y0=null;e.classList.remove('drag');const v=dy/Math.max(1,Date.now()-t0);if(dy>90||v>.6&&dy>24)shClose(e);else e.style.removeProperty('--dy')};
  e.addEventListener('pointerdown',dn);e.addEventListener('pointermove',mv);e.addEventListener('pointerup',up);e.addEventListener('pointercancel',up)}
addEventListener('keydown',e=>{if(e.key==='Escape'&&SHL.length){e.preventDefault();shClose(shTop())}});
// Replay am PC (Manuel 19.12.): Leertaste = Abspielen/Pause, Pfeil rechts/links = Tempo höher/niedriger (1·2·5·10)
addEventListener('keydown',e=>{if(!RV||e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target,tg=t&&t.tagName;if(tg==='INPUT'||tg==='TEXTAREA'||tg==='SELECT'||(t&&t.isContentEditable))return;
  if(e.key===' '||e.code==='Space'){e.preventDefault();if(tg==='BUTTON')t.blur();rvPlay()}
  else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const L=[1,2,5,10],i=Math.max(0,L.indexOf(RV.speed)),j=Math.min(L.length-1,Math.max(0,i+(e.key==='ArrowRight'?1:-1)));if(L[j]!==RV.speed)rvSpeed(L[j])}});
// Tastatur: das oberste Blatt mit Eingabefeld sitzt direkt darüber (visualViewport kennt die Tastatur auf dem iPhone; in der Android-WebView schrumpft das Fenster)
function shKb(){const e=shTop();if(!e)return;const a=document.activeElement,on=a&&a.tagName==='INPUT'&&e.contains(a),v=window.visualViewport;
  if(!on||!v){e.style.removeProperty('--kbb');e.style.removeProperty('--kbh');return}const kb=Math.max(0,innerHeight-v.height-v.offsetTop);
  e.style.setProperty('--kbb',kb+'px');e.style.setProperty('--kbh',Math.max(200,v.height-20)+'px')}
if(window.visualViewport)visualViewport.addEventListener('resize',shKb);addEventListener('focusin',()=>setTimeout(shKb,60));addEventListener('focusout',()=>setTimeout(shKb,160));
// Nur noch für die Spielerklärung (inToast, bis Etappe e): Art einer Meldung am Text erkennen: Fang rot, Sichtbarkeit orange, Boni blau, Aufgaben lila, Ping/Zone/Rest grau
const TCAT=[[/fäng|gefangen|Fang|festgesetzt|FESTGESETZT|infiziert/,'#e5484d','catch'],[/außerhalb|Strafzeit|sichtbar|verraten|kompromittiert|Knapp/,'#ff8a1f','knapp'],
  [/Extra-Ping|Live|Radar|Satellit|Immun|Schutz|Gegenüberwachung|Sperrgebiet|Bonus/,'#4fb3f0','extra'],[/Safehouse|Dead Drop|Meeting|Terminal|Evakuierung|Aufgabe|hackt|Dossier/,'#7c6cff','box'],
  [/Ping/,'#9ca1a8','ping'],[/Zone/,'#9ca1a8','bal']];
const tCat=m=>{for(const c of TCAT)if(c[0].test(m))return[c[1],c[2]];return['#9ca1a8','info']};

const SV={inf:'<circle cx="12" cy="8" r="3.5"/><path d="M5 21c0-4 3-7 7-7s7 3 7 7"/><path d="M6.5 6.5h11"/><path d="M8.5 6.5 9.5 2.5h5l1 4"/>',ear:'<path d="M7 9a5 5 0 0 1 10 0c0 3-3 4-3 7a3 3 0 0 1-6 0"/><path d="M10 9a2 2 0 0 1 4 0"/><path d="M3 7a9 9 0 0 1 2-3M21 7a9 9 0 0 0-2-3"/>',jam:'<path d="M12 13v8"/><circle cx="12" cy="10" r="2"/><path d="M7.5 5.5a6.5 6.5 0 0 0 0 9M16.5 5.5a6.5 6.5 0 0 1 0 9"/><path d="M3 3l18 18"/>',list:'<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',vs:'<path d="M3 4l7 7M21 4l-7 7"/><path d="M3 9V4h5M21 9V4h-5"/><circle cx="12" cy="17" r="3.5"/>',snatch:'<path d="M4 19c0-8 5-13 12-13"/><path d="M12.5 2.5L16 6l-3.5 3.5"/><circle cx="18" cy="17" r="3"/>',clock:'<circle cx="12" cy="13.5" r="7.5"/><path d="M12 10v3.5l2.5 2M9.5 2.5h5M12 2.5V6"/>',edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',catch:'<circle cx="6" cy="15" r="4.5"/><circle cx="18" cy="15" r="4.5"/><path d="M6 10.5V8h3.5M18 10.5V8h-3.5"/><circle cx="12" cy="8" r="1.6"/>',knapp:'<path d="M2 12h6M5 9l3 3-3 3M22 12h-6M19 9l-3 3 3 3"/><path d="M12 7v10" stroke-dasharray="2 2.5"/>',shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',sat:'<rect x="9.5" y="9.5" width="5" height="5" transform="rotate(45 12 12)"/><path d="M5 5l3.5 3.5M15.5 15.5L19 19M2.5 7.5l5-5M16.5 21.5l5-5"/>',gift:'<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13M12 8C10 4 6 4 6 6.5S12 8 12 8zm0 0c2-4 6-4 6-1.5S12 8 12 8z"/>',radar:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><path d="M12 12l6-6"/>',home:'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',exit:'<path d="M14 3h5v18h-5"/><path d="M3 12h11"/><path d="M10 8l4 4-4 4"/>',box:'<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>',meet:'<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M3 20c0-3 2.5-5 5-5s5 2 5 5M11 20c0-3 2.5-5 5-5s5 2 5 5"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',zone:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>',ping:'<path d="M5 14a7 7 0 0 1 14 0"/><path d="M8.5 14a3.5 3.5 0 0 1 7 0"/><circle cx="12" cy="14" r="1"/>',live:'<circle cx="12" cy="12" r="3"/><path d="M6 6a8.5 8.5 0 0 0 0 12M18 6a8.5 8.5 0 0 1 0 12"/>',extra:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4"/><circle cx="12" cy="12" r="3"/>',hunter:'<path d="M12 4l9 16H3z"/>',hider:'<circle cx="12" cy="12" r="8"/>',crown:'<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z"/>',check:'<path d="M5 12l5 5 9-10"/>',chat:'<path d="M4 5h16v11H9l-5 4z"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.5"/>',flag:'<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>',chev:'<path d="M9 6l6 6-6 6"/>',skull:'<path d="M12 3c-4.4 0-7.5 3-7.5 7 0 2.4 1.1 4.2 2.8 5.3V19a1 1 0 0 0 1 1h7.4a1 1 0 0 0 1-1v-3.7c1.7-1.1 2.8-2.9 2.8-5.3 0-4-3.1-7-7.5-7z"/><circle cx="9" cy="11" r="1.6"/><circle cx="15" cy="11" r="1.6"/><path d="M10.5 20v-2.5M13.5 20v-2.5"/>',users:'<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M16 5a3 3 0 0 1 0 6M18 14c2 .8 3 3 3 6"/>',bal:'<path d="M12 3v18M8 21h8M4 7h16M7 7l-3 7a3 3 0 0 0 6 0zM17 7l-3 7a3 3 0 0 0 6 0z"/>',play:'<path d="M8 5.5v13l10.5-6.5z"/>',hack:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4M7 9l3 2-3 2M12 13h4"/>',block:'<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',share:'<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',dos:'<path d="M4 6a1 1 0 0 1 1-1h5l2 2h7a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M8 12h8M8 15.5h5"/>',pn:'<path d="M9 3h6l-1 6 3 3H7l3-3z"/><path d="M12 12v9"/>',star:'<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-2.9-5.4 2.9 1.1-6-4.5-4.2 6.1-.8z"/>',sliders:'<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',pause:'<path d="M8 5v14M16 5v14"/>',dl:'<path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',out:'<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 17l-5-5 5-5M5 12h11"/>'};
const ic=(n,c='')=>`<svg class="ic ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SV[n]}</svg>`;
const PAL=['#1c5fd6','#e3cc1f','#00694a','#0fb5ae','#1f2937','#2fa83a','#4fb3f0','#8a5a2b','#8e2a3a','#e02fb5','#f28c00','#7b3fe4'],PALN=['Blau','Gelb','Dunkelgrün','Türkis','Schiefer','Grün','Himmelblau','Braun','Bordeaux','Magenta','Orange','Violett'],PALK=PAL.map(h=>{const v=[1,3,5].map(k=>{const c=parseInt(h.substr(k,2),16)/255;return c<=.03928?c/12.92:Math.pow((c+.055)/1.055,2.4)});return .2126*v[0]+.7152*v[1]+.0722*v[2]>.3?'#1a1a1a':'#fff'});
const hsh=u=>{let h=0;String(u).split('').forEach(c=>h=(h*31+c.charCodeAt(0))%997);return h%12};
// Farbe = col % 12 (ältere Lobbys nutzten Plätze 12–23); mehrere Spieler können dieselbe Farbe haben (Schichtregel in §FARBWAHL).
// Im Marker steht nur der Anfangsbuchstabe, auch bei gleicher Farbe und gleichem Anfang (Manuel 21.11.).
// Replay (auch direkt aus dem Endscreen, wenn G noch gesetzt ist): Spieler aus RV.pl, Teamfarbe steht dort schon in col
const rvP_=u=>RV&&RV.pl&&RV.pl[u],NCOL=24,colI=u=>{const r=rvP_(u),p=r||P()[u];if(!r&&p&&p.role==='hunter'&&p.tm&&G&&bty(G)){const c=tmCols(G)[p.tm];if(c!=null)return c}return p&&Number.isInteger(p.col)&&p.col>=0&&p.col<NCOL?p.col%12:hsh(u)},colOf=u=>PAL[colI(u)],inkOf=u=>PALK[colI(u)],
  nm0=u=>String((rvP_(u)||P()[u]||{}).name||'?').trim()||'?',
  letOf=u=>esc(nm0(u).charAt(0).toUpperCase());
// Verwandelte Zombies: kleiner grüner Punkt am Dreieck (Spiel: P()[pid].zt; Replay: RV.zt[pid] bis zur aktuellen Zeit)
const zBadge=pid=>RV&&RV.zt?!!(RV.zt[pid]&&RV.t>=RV.zt[pid]):!!(G&&P()[pid]&&P()[pid].zt);
function shape(k,pid,hid){const sv=b=>`<svg style="overflow:visible" viewBox="0 0 36 36" aria-hidden="true">${b}</svg>`,W='#fff',
  C=pid?colOf(pid):null,tx=(l,c,y,fs)=>l?`<text x="18" y="${y-(l.length>1?1:0)}" text-anchor="middle" font-family="Barlow Condensed,Barlow,sans-serif" font-weight="700" font-size="${l.length>2?Math.round(fs*.65):l.length>1?Math.round(fs*.8):fs}" fill="${c}">${l}</text>`:'',
  L_=pid?letOf(pid):'',I_=pid?inkOf(pid):'#fff';
  if(pid){switch(k){
    case'me':return sv(`<circle cx="18" cy="18" r="14" fill="none" stroke="#1e7cf0" stroke-width="2"/><circle cx="18" cy="18" r="10" fill="${C}" stroke="${W}" stroke-width="2.5"/>`+tx(L_,I_,22,12));
    case'hider':case'ping':case'pingS':case'pingme':case'live':case'out':return sv(`<circle cx="18" cy="18" r="${k==='pingme'?12:10}" fill="${C}" stroke="${W}" stroke-width="2.5"/>`+tx(L_,I_,k==='pingme'?23:22.5,k==='pingme'?15:13));
    case'hunter':case'mate':case'huab':return sv(`<polygon points="18,5 31,29 5,29" fill="${C}" stroke="${W}" stroke-width="2.5" stroke-linejoin="round"/>`+tx(L_,I_,25,13)+(zBadge(pid)?`<circle cx="29.5" cy="8.5" r="5.5" fill="${zCol(RV&&RV.f?RV.f.game:G)}" stroke="${W}" stroke-width="2"/>`:''));
    case'xping':return sv(`<circle cx="18" cy="18" r="15" fill="none" stroke="${C}" stroke-width="2"/><circle cx="18" cy="18" r="12" fill="none" stroke="${C}" stroke-width="2"/><circle cx="18" cy="18" r="8.5" fill="${C}" stroke="${W}" stroke-width="2"/>`+tx(L_,I_,22,11));
    case'stale':return sv(`<circle cx="18" cy="18" r="9" fill="#7a8696" fill-opacity=".65" stroke="#4f5967" stroke-width="2.5" stroke-dasharray="4 3"/>`+tx(L_,'#2c3744',22,12));
    case'arrow':return sv(`<polygon points="18,34 33,19 24,19 24,3 12,3 12,19 3,19" fill="${C}" stroke="${W}" stroke-width="2.5" stroke-linejoin="round"/>`+tx(L_,I_,16,12));
    case'zone':return sv(`<circle cx="18" cy="18" r="11" fill="${C}" stroke="${W}" stroke-width="2.5"/>`+tx(L_,I_,22.5,13));
    case'pin':return sv(`<path d="M18 34 C10 24 6 19 6 14 a12 12 0 1 1 24 0 c0 5 -4 10 -12 20z" fill="${C}" stroke="${W}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="18" cy="14" r="7" fill="#fff"/>`+tx(L_,C,18.5,12));
    case'excl':return sv(`<path d="M13 4H23a8 8 0 0 1 8 8V22a8 8 0 0 1-8 8H20.5L18 35L15.5 30H13a8 8 0 0 1-8-8V12a8 8 0 0 1 8-8Z" fill="${C}" stroke="${W}" stroke-width="2.5" stroke-linejoin="round"/><rect x="16" y="9.5" width="4" height="10" rx="2" fill="${I_}"/><circle cx="18" cy="24" r="2.2" fill="${I_}"/>`+(hid?`<circle cx="31" cy="6" r="8" fill="${colOf(hid)}" stroke="${W}" stroke-width="2"/><text x="31" y="10" text-anchor="middle" font-family="Barlow Condensed,Barlow,sans-serif" font-weight="700" font-size="11" fill="${inkOf(hid)}">${letOf(hid)}</text>`:''));
  }}
  return shape0(k)}
function shape0(k){const sv=b=>`<svg viewBox="0 0 36 36" aria-hidden="true">${b}</svg>`,W='#fff',
  circ=(c,r=9)=>`<circle cx="18" cy="18" r="${r}" fill="${c}" stroke="${W}" stroke-width="2.5"/>`,
  tri=c=>`<polygon points="18,6 30,28 6,28" fill="${c}" stroke="${W}" stroke-width="2.5" stroke-linejoin="round"/>`;
  switch(k){
    case'me':return sv(circ('#1e7cf0',8));
    case'hider':return sv(circ('#3fb56a'));
    case'hunter':return sv(tri('#e5484d'));
    case'mate':return sv(tri('#3fb56a'));
    case'out':return sv(circ('#ff5f1f'));
    case'ping':return sv(circ('#ff8a1f'));
    case'pingme':return sv(circ('#ff8a1f',12));
    case'xping':return sv(`<circle cx="18" cy="18" r="14.5" fill="none" stroke="#ffb03b" stroke-width="2"/><circle cx="18" cy="18" r="11.5" fill="none" stroke="#ffb03b" stroke-width="2"/>`+circ('#ffb03b',7.5));
    case'live':return sv(circ('#ff5f1f'));
    case'stale':return sv(`<circle cx="18" cy="18" r="9" fill="#7a8696" fill-opacity=".65" stroke="#4f5967" stroke-width="2.5" stroke-dasharray="4 3"/>`);
    case'next':return sv(`<circle cx="18" cy="18" r="12" fill="none" stroke="#7a8696" stroke-width="2.5" stroke-dasharray="4 4"/>`);
    case'inf':return sv(`<rect x="8" y="8" width="20" height="20" rx="3" transform="rotate(45 18 18)" fill="#1f2937" stroke="#fff" stroke-width="2"/><g transform="translate(12 12) scale(.5)" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${SV.inf}</g>`);   // Raute wie im Prototyp (Manuel 19.12.)
    case'catch':return sv(`<circle cx="18" cy="18" r="11" fill="#14181e" stroke="#e5484d" stroke-width="2.5"/><g transform="translate(10.5 10.5) scale(.625)" fill="none" stroke="#e5484d" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${SV.catch}</g>`);
  }
  const T={'t-sh':'home','t-ev':'exit','t-dd':'box','t-mt':'meet','t-hk':'hack',oz:'block','t-ddc':'box','t-mtc':'meet'};
  return T[k]?`<span class="tsq${k==='t-hk'?' hk':k==='oz'?' oz':/c$/.test(k)?' cmp':''}">${ic(T[k])}</span>`:''}
const TH=(i,t)=>`<div class=hd>${ic(i)}${t}</div>`;
async function lock(){try{wl=await navigator.wakeLock.request('screen');lg('wl','on');wl.addEventListener('release',()=>lg('wl','off'))}catch(e){lg('wl','fail:'+(e&&e.name||''))}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&G&&G.status==='running')lock()});

