// §STARTINTRO Start-Intro „Scheinwerfer“ (Manuel 24.12., Mockup dev/design/startintro/scheinwerfer.html):
// beim Kaltstart sucht ein Scheinwerfer im Dunkeln, findet die Fußspur, folgt ihr zum Agenten, Blitz, COVER knallt drauf.
// Danach: erster Start → Willkommen (Logo bleibt an seiner Stelle), sonst → Schriftzug morpht ins Kopfleisten-Logo und der
// Startbildschirm baut sich auf (body.sib). Antippen überspringt. Nur auf /probe/ „Neu“ (siOn = LS.si==='1').
// Koordinaten wie im Mockup: Bühne 390×844 mit Logo bei (35,242), Breite 320; die Bühne wird auf das echte Logo skaliert.
function siOn(){return LS.si!=='0'}   // live seit 24.12. (Manuels Wort); LS.si='0' = ohne Intro (/probe/ „Heute“)
var SI=null;   // var/function: der Start (§BOOT, js/25) ruft siBoot schon vor dieser Datei auf
const SIN=['bar','b0','b1','b2','b3','b4','c0','c1','c2','c3','c4'];
function siSvg(t,names,cls){const d=new DOMParser().parseFromString(t,'image/svg+xml').documentElement;
  const kids=[...d.children].filter(k=>k.tagName!=='defs');if(kids.length!==names.length)throw new Error('Logo-Teile '+kids.length);
  kids.forEach((k,i)=>{const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('class',cls+' '+names[i]);k.replaceWith(g);g.appendChild(k)});
  d.removeAttribute('width');d.removeAttribute('height');return d.outerHTML}
// Beim Laden (§BOOT): Intro oder direkt Willkommen
function siBoot(){if(siWant())siStart(!(LS.inS||LS.n||LS.c||LS.welS||LINKC));else welChk()}
// Darf das Intro laufen? Kaltstart ohne Wiedereinstieg, Einladungslink oder Statistik; Bewegung nicht reduziert.
function siWant(){return siOn()&&!LS.c&&!LINKC&&!G&&!RV&&!/[?&]statistik/.test(location.search)&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&(!window.__T||window.__SI)}
function siStart(wel){if(SI)return;const T0=performance.now();
  let lg,hd;try{lg=siSvg(SI_LG,['bar','b0','b1','b2','b3','b4','c0','c1','c2','c3','c4','s0','s1','s2','s3','s4','s5','s6','ag'],'p');
    if(!wel)hd=siSvg(SI_HD,['bg'].concat(SIN),'h')}catch(e){if(wel)welChk();return}
  if(wel){welChk();const w=$('wel');if(!w)wel=false;else w.classList.add('si')}
  const e=document.createElement('div');e.id='si';e.className=wel?'a':'b';e.setAttribute('aria-hidden','true');
  e.innerHTML=`<div class=sist><div class=silg>${lg}</div><i class=sisp></i></div><i class=sifl></i>${hd?`<div class=sihd>${hd}</div>`:''}`;
  document.body.appendChild(e);SI={e,wel,t:[]};
  // Logo dorthin, wo es danach steht (Willkommen: genau auf das Bild; sonst gleiche Größe, mittig)
  let W=Math.min(330,innerWidth*.82),L=(innerWidth-W)/2,Tp=innerHeight*.287;
  const im=wel&&document.querySelector('#wel .lgs');if(im){const r=im.getBoundingClientRect();if(r.width){W=r.width;L=r.left;Tp=r.top}}
  const k=W/320,st=e.querySelector('.sist');st.style.transform=`translate(${L-35*k}px,${Tp-242*k}px) scale(${k})`;
  e.addEventListener('pointerdown',()=>siEnd(),{once:true});
  requestAnimationFrame(()=>e.classList.add('go'));
  const at=(s,f)=>SI.t.push(setTimeout(f,s*1000));
  at(5.1,()=>hap('seen'));at(5.45,()=>hap('ok'));
  if(wel)at(6.2,()=>{$('wel')&&$('wel').classList.add('sig');e.classList.add('fade');at(.5,()=>siEnd(1))});
  else{at(6.35,()=>siMorph(e));at(6.95,()=>{e.classList.add('clr');document.body.classList.add('sib')});at(8.1,()=>siEnd(1))}}
// Schriftzug → Kopfleiste: jedes Teil gleitet und schrumpft auf sein Gegenstück im Kopfleisten-Logo (#top .bar.logo, Hintergrundbild)
function siMorph(e){const b=document.querySelector('#top .bar.logo'),H=e.querySelector('.sihd'),S=e.querySelector('.silg svg');if(!b||!H||!S)return;
  const r=b.getBoundingClientRect();H.style.left=r.left+'px';H.style.top=r.top+'px';H.style.height=r.height+'px';H.style.width=(r.height*330/52)+'px';
  const k=S.getBoundingClientRect().width/648;
  SIN.forEach((n,i)=>{const a=S.querySelector('.p.'+n),h=H.querySelector('.h.'+n);if(!a||!h)return;
    const ra=a.getBoundingClientRect(),rh=h.getBoundingClientRect(),sx=rh.width/ra.width,sy=rh.height/ra.height,sc=n==='bar'?[sx,sy]:[sy,sy];
    a.style.transformOrigin='0 0';a.style.transformBox='fill-box';
    a.animate([{transform:'none'},{transform:`translate(${(rh.left-ra.left)/k}px,${(rh.top-ra.top)/k}px) scale(${sc[0]},${sc[1]})`}],
      {duration:650,delay:n[0]==='b'&&n!=='bar'?(i-1)*14:70,easing:'cubic-bezier(.6,0,.25,1)',fill:'forwards'})})}
// Ende (fertig oder übersprungen): Overlay weg, Willkommen ohne Sonderzustand
function siEnd(done){if(!SI)return;const {e,t}=SI;SI=null;t.forEach(clearTimeout);
  const w=$('wel');if(w)w.classList.add('sig');   // Klassen bleiben: entfernen würde welIn neu starten (Logo erschiene ein zweites Mal)
  if(done){e.remove()}else{e.classList.add('fade');setTimeout(()=>e.remove(),460)}
  setTimeout(()=>document.body.classList.remove('sib'),1300);if(!w)setTimeout(()=>{try{apChk()}catch(x){}},500)}
