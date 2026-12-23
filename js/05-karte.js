// §KARTE Leaflet + MapLibre-Vektorkarte
// Feinschliff 16: Startkarte auf die letzte bekannte Position (sonst Graz), ohne Standortabfrage beim Öffnen
const LPOS=(()=>{try{const o=JSON.parse(LS.lpos||'null');return o&&isFinite(o.lat)&&isFinite(o.lng)?o:null}catch(e){return null}})();
const map=L.map('map',{zoomControl:false,maxZoom:20}).setView(LPOS?[LPOS.lat,LPOS.lng]:[47.0707,15.4395],LPOS?15:13);
let vt=null;
// §KARTENSTIL Standard = Variante 1 (Manuels Wahl 16.11.); Vorschau der Varianten über blowncover.app/?kartenstil=1…5.
// Manuels Wahl: Positron, Untergrund (alle Flächen außer Straßen/Wasser: Hintergrund, Wohngebiet, Parks, Wald, Anleger) um 14
// dunkler, Nebenstraßen und Wege weiß. Die fünf Varianten unterscheiden nur die Gebäudefarbe (sollen sich von den Wegen abheben,
// dabei clean und dezent bleiben).
const KST=(()=>{try{const v=+new URLSearchParams(location.search).get('kartenstil');return v>=1&&v<=5?v:0}catch(e){return 0}})();
const KSN=5,KSU=14,KSBG='rgb(228,229,226)';
const KSD={1:{n:'Gebäude hellgrau',b:'rgb(238,238,235)'},2:{n:'Gebäude dunkler als Untergrund',b:'rgb(214,215,211)'},
  3:{n:'Gebäude warmer Sandton',b:'rgb(237,232,222)'},4:{n:'Gebäude kühles Blaugrau',b:'rgb(221,226,233)'},5:{n:'Gebäude Greige, dunkler',b:'rgb(219,214,205)'}};
Object.values(KSD).forEach(T=>{T.bg=KSBG;T.d=KSU});
const KZ={c:'#e5484d',f:0,nz:'#7a8696',m:'#000',mo:.16};   // F8 (Manuel 19.12.): Zone innen klar, außen leicht abgedunkelt
const KSL=/^(background|park|landuse_residential|landcover_wood|road_area_pier|road_pier)$/;
function ksDk(c,d){const m=/^rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(String(c).trim());return m?`rgb(${m.slice(1,4).map(v=>Math.max(0,v-d)).join(',')})`:c}
function ksApply(st,T){(st.layers||[]).forEach(l=>{if(!KSL.test(l.id)||!l.paint)return;
    const k=l.type==='background'?'background-color':l.type==='line'?'line-color':'fill-color';
    if(typeof l.paint[k]==='string')l.paint[k]=ksDk(l.paint[k],T.d)});
  // Nebenstraßen (88 % Grau) und Wege (92 %) sind im Original dunkler als der Untergrund; im dunkleren Untergrund würden sie
  // verschwinden → weiß wie die Hauptstraßen
  (st.layers||[]).forEach(l=>{if(/^highway_(minor|path)$/.test(l.id)&&l.paint)l.paint['line-color']='#fff';
    if(l.id==='building'&&l.paint)l.paint['fill-color']=T.b});
  return st}
// Schild mit Stilname und Weiterschalten (nur in der Vorschau)
function ksBadge(){if(!KST)return;const d=document.createElement('div');d.id='ksb';
  const go=v=>{const u=new URL(location.href);u.searchParams.set('kartenstil',v);location.href=u.toString()};
  d.innerHTML=`<button aria-label="Vorheriger Stil">‹</button><span>${KST}/${KSN} · ${esc(KSD[KST].n)}</span><button aria-label="Nächster Stil">›</button>`;
  const b=d.querySelectorAll('button');b[0].onclick=()=>go(KST>1?KST-1:KSN);b[1].onclick=()=>go(KST<KSN?KST+1:1);document.body.appendChild(d)}
// Halbe Karte (22.11.): MapLibre übergeht den ersten Rückruf seines ResizeObservers. Ändert Leaflet die Größe im ersten Bild nach dem
// Anlegen (Fenster/WebView noch im Aufbau), bleibt der Canvas auf der alten Breite, der Rest der Karte bleibt leer. Darum nach jedem
// Größenwechsel des Containers und beim Laden des Stils die Canvas-Größe selbst nachziehen (resize() ist ohne Änderung ein No-op).
function vtFix(){try{const gl=vt&&vt.getMaplibreMap&&vt.getMaplibreMap(),c=gl&&gl.getContainer(),v=gl&&gl.getCanvas();
  if(c&&v&&(Math.abs(v.clientWidth-c.clientWidth)>1||Math.abs(v.clientHeight-c.clientHeight)>1)){lg('vt-fix',[v.clientWidth,c.clientWidth]);gl.resize()}}catch(e){}}
if(L.MaplibreGL){const P_=L.MaplibreGL.prototype,rc=P_._resizeContainer,ig=P_._initGL;P_._resizeContainer=function(){rc.call(this);if(this._glMap)vtFix()};
  P_._initGL=function(){ig.call(this);const gl=this._glMap;gl.once('load',vtFix);requestAnimationFrame(()=>requestAnimationFrame(vtFix))}}
map.on('resize moveend',()=>requestAnimationFrame(vtFix));
const vtOpt=st=>({fadeDuration:0,pixelRatio:Math.min(window.devicePixelRatio||1,2),maxTileCacheSize:48,style:st,attribution:'© OpenFreeMap, © OpenMapTiles, Daten von OpenStreetMap'});
if(L.maplibreGL&&!/[?&]karte=raster/.test(location.search)){const PZ='https://tiles.openfreemap.org/styles/positron';
  {const T=KSD[KST||1];map.getContainer().style.background=T.bg;fetch(PZ).then(r=>r.json()).then(st=>{if(entOn())(st.layers||[]).forEach(l=>{if(l.type==='symbol'&&/shield|label_city|airport/.test(l.id))l.layout=Object.assign({},l.layout,{visibility:'none'})});(vt=L.maplibreGL(vtOpt(ksApply(st,T)))).addTo(map)}).catch(()=>{(vt=L.maplibreGL(vtOpt(PZ))).addTo(map)})}}
if(!L.maplibreGL||/[?&]karte=raster/.test(location.search)){const E='https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/';
  L.tileLayer(E+'World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}',{maxNativeZoom:16,maxZoom:19,attribution:'Tiles © Esri'}).addTo(map);
  L.tileLayer(E+'World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}',{maxNativeZoom:16,maxZoom:19}).addTo(map)}
const lay=L.layerGroup().addTo(map);
map.on('click',e=>{if(blOpen){blClose();return}if(chOpen&&!$('chat').classList.contains('kb')){chToggle(false);return}if(blShowL){blClear();return}if(mkMode&&mkMode!=='excl-wait'&&mkMode!=='zone-size'&&mkMode!=='pin-wait'){mkTap(e.latlng);return}if(mkMode)return;
  if(TEST&&G){pos={lat:e.latlng.lat,lng:e.latlng.lng};lastFix=Date.now();write(1);draw();panel()}});
if(TEST){const d=document.createElement('div');d.id='tmb';d.textContent='Testmodus';d.title='Karte antippen = Standort setzen';document.body.appendChild(d)}   // Feinschliff 3: kleines Schild statt Balken über der Kopfleiste

// §KARTE-DREHEN
// Karte drehen (Lobby und Spiel): Zwei-Finger-Geste wie bei Google Maps. Die ganze Karte wird per CSS gedreht und dafür auf die Bildschirmdiagonale vergrößert;
// Marker, Popups und Beschriftungen bleiben aufrecht. Eingaben werden in ungedrehte Kartenkoordinaten zurückgerechnet.
let ROT=0,rotOn=false,rotSq=false;
const mapEl=$('map'),rp=(x,y,a)=>{const r=a*Math.PI/180,c=Math.cos(r),s=Math.sin(r);return L.point(x*c-y*s,x*s+y*c)};
function toCP(cx,cy){const sz=map.getSize(),v=rp(cx-innerWidth/2,cy-innerHeight/2,-ROT);return L.point(v.x+sz.x/2,v.y+sz.y/2)}
{const m2c=map.mouseEventToContainerPoint.bind(map);map.mouseEventToContainerPoint=e=>rotSq?toCP(e.clientX,e.clientY):m2c(e);
 const up=L.Draggable.prototype._updatePosition;L.Draggable.prototype._updatePosition=function(){if(rotSq&&this._newPos&&this._startPos){const d=this._newPos.subtract(this._startPos),k=this._parentScale||{x:1,y:1};this._newPos=this._startPos.add(rp(d.x*k.x,d.y*k.y,-ROT))}up.call(this)};
 const cr=el=>{if(el)el.style.transform+=' rotate(var(--cr,0deg))'};
 // Marker: Transform in einem Zug schreiben (vorher lesen + anhängen = pro Bild Stil neu parsen). Replay-Marker (Option rvz) behalten
 // einen festen z-index statt pos.y – sonst ändert sich bei jedem Bild die Stapelreihenfolge aller bewegten Marker.
 L.Marker.prototype._setPos=function(p){const i=this._icon;if(i){i._leaflet_pos=p;i.style.transform='translate3d('+p.x+'px,'+p.y+'px,0) rotate(var(--cr,0deg))'}
   if(this._shadow)L.DomUtil.setPosition(this._shadow,p);this._zIndex=(this.options.rvz?0:p.y)+this.options.zIndexOffset;this._resetZIndex()};
 const pu=L.Popup.prototype._updatePosition;L.Popup.prototype._updatePosition=function(){pu.call(this);const c=this._container;if(!c)return;const o=L.point(this.options.offset);c.style.transformOrigin=`calc(50% - ${o.x}px) calc(100% + ${20-o.y}px)`;cr(c)};
 const pa=L.Popup.prototype._animateZoom;L.Popup.prototype._animateZoom=function(e){pa.call(this,e);cr(this._container)};
 const ts=L.Tooltip.prototype._setPosition;L.Tooltip.prototype._setPosition=function(p){ts.call(this,p);cr(this._container)};
 const is=L.Icon.prototype._setIconStyles;L.Icon.prototype._setIconStyles=function(img,name){is.call(this,img,name);if(name!=='icon')return;const o=this.options,s=o.iconSize&&L.point(o.iconSize),a=o.iconAnchor?L.point(o.iconAnchor):s&&s.divideBy(2);if(a)img.style.transformOrigin=`${a.x}px ${a.y}px`}}
// Steuerelemente (Quellenangabe) bleiben am Bildschirmrand, auch wenn die Karte gedreht ist
{const u=document.createElement('div');u.className='leaflet-container leaflet-touch';u.style.cssText='position:fixed;inset:0;background:none;pointer-events:none;z-index:400';u.appendChild(map._controlContainer);document.body.appendChild(u)}
function rotSize(on){if(rotSq===on&&!on)return;rotSq=on;const s=mapEl.style;
  if(on){const D=Math.ceil(Math.hypot(innerWidth,innerHeight))+2;Object.assign(s,{inset:'auto',width:D+'px',height:D+'px',left:(innerWidth-D)/2+'px',top:(innerHeight-D)/2+'px'})}
  else{s.inset=s.width=s.height=s.left=s.top=''}
  map.invalidateSize({pan:true,animate:false})}
// Zone einpassen: bei gedrehter Karte nur in den sichtbaren Bildschirmausschnitt (nicht in das größere Quadrat)
function fitZ(b){if(fmOn())return;const tp=($('top')&&$('top').offsetHeight||0)+20,bt=pVis()+16;if(!rotSq)return map.fitBounds(b,{paddingTopLeft:[16,tp],paddingBottomRight:[16,bt]});const S=map.getSize(),px=Math.max(0,(S.x-innerWidth)/2)+16,py=Math.max(0,(S.y-innerHeight)/2);map.fitBounds(b,{paddingTopLeft:[px,py+tp],paddingBottomRight:[px,py+bt]})}
function rotSet(a){a=((a%360)+540)%360-180;if(Math.abs(a)<0.3)a=0;ROT=a;if(a&&!rotSq)rotSize(true);
  mapEl.style.transform=a?`rotate(${a}deg)`:'';mapEl.style.setProperty('--cr',(-a)+'deg');
  nbPaint();hdPaint()}

// §AUSRICHTUNG Kartenausrichtung FM/FA, Kompass-Knopf nb
// Kartenausrichtung: 0 = Norden oben (frei), 1 = Mitlaufen, 2 = Blickrichtung
// FM = gewählter Modus (bleibt als Symbol stehen), FA = Modus gerade aktiv. Verschieben/Drehen pausiert ihn nur.
let FM=0,FA=false,fmRaf=0,nbFM=-1,nbtT=0;const fmOn=()=>!!(FM&&FA);
const NBI=['<svg viewBox="0 0 26 26"><path d="M13 2L17.5 13H8.5Z" fill="#e5484d"/><path d="M13 24L8.5 13H17.5Z" fill="#e9eef3"/></svg>',
 '<svg class=l viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/></svg>',
 '<svg class=l viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5l6.5 16L12 15.8l-6.5 3.7z"/></svg>'];
function nbFit(){}   // Kompass sitzt in der Kartenleiste #rail, nichts verdeckt ihn mehr
function nbPaint(){const n=$('nb');n.style.display=rotOn?'grid':'none';nbFit();n.style.color='var(--fg)';
  if(nbFM!==FM){nbFM=FM;n.innerHTML=NBI[FM];n.setAttribute('aria-label',['Norden oben','Mitlaufen','Blickrichtung'][FM])}
  if(FM===0)n.firstChild.style.transform=`rotate(${ROT}deg)`}
function nbTip(t){const e=$('nbt');e.textContent=t;e.style.display='block';clearTimeout(nbtT);nbtT=setTimeout(()=>e.style.display='none',1600)}
function fmCenter(anim){if(!fmOn()||!pos)return;const c=map.getCenter();if(map.distance(c,[pos.lat,pos.lng])<1)return;map.setView([pos.lat,pos.lng],map.getZoom(),anim?{animate:true,duration:.4}:{animate:false})}
// Neu (Manuel 23.12.): langes Drücken auf den Kompass öffnet das Modus-Menü am Finger (Norden oben · Mitlaufen · Blickrichtung)
const NBL=['Norden oben','Mitlaufen','Blickrichtung'];
function nbMenu(){const b=$('nb').getBoundingClientRect();fgMenu(NBL.map((l,i)=>[NBI[i],l,()=>fmSet(i)]),b.left+b.width/2,b.top+b.height/2,FM,'left');vib(30)}
(()=>{const n=$('nb');if(!n)return;let tm=0;n.addEventListener('pointerdown',()=>{if(!entOn()||RV)return;clearTimeout(tm);tm=setTimeout(()=>{nbN=performance.now()+700;nbMenu()},430)});
  ['pointerup','pointerleave','pointercancel'].forEach(e=>n.addEventListener(e,()=>clearTimeout(tm)));n.addEventListener('contextmenu',e=>{if(entOn())e.preventDefault()})})();
function fmSet(m,quiet){if(m&&!pos){nbTip('Noch kein Standort');m=0}FM=m;FA=true;nbPaint();cancelAnimationFrame(fmRaf);fmRaf=0;
  if(m===0){if(!quiet){rotReset();nbTip('Norden oben')}return}
  if(m===1){rotReset();nbTip('Mitlaufen')}
  if(m===2){nbTip(hdOk()?'Blickrichtung':'Blickrichtung · wartet auf Kompass oder Gehrichtung');fmTurn()}
  fmCenter(true)}
// Nadel bei gedrehter Karte: erster Tipp nur nach Norden, erst der nächste wechselt den Modus
// Tipp: pausierten bzw. nicht mehr erfüllten Modus wiederherstellen; nur wenn er schon aktiv ist, zum nächsten wechseln
let nbN=0;function nbTap(){if(RV){rotReset();return}const t=performance.now();if(t<nbN)return;nbN=t+400;
  if(entOn()){fmSet(0);return}   // Neu (Manuel 23.12.): Tippen = Norden oben, Modi per langem Drücken (nbMenu)
  if(FM===0?Math.abs(ROT)>.5:!FA){fmSet(FM);return}fmSet((FM+1)%3)}
// Folgt der Blickrichtung weich; dreht erst ab 3° Abweichung los, damit die Karte nicht zittert
function fmTurn(){if(FM!==2||!FA||fmRaf||!hdOk())return;const t=-HD,d=((t-ROT)%360+540)%360-180;if(Math.abs(d)<3)return;
  const st=()=>{fmRaf=0;if(FM!==2||!FA||!hdOk())return;const d=((-HD-ROT)%360+540)%360-180;if(Math.abs(d)<.4)return;rotSet(ROT+d*.18);fmRaf=requestAnimationFrame(st)};fmRaf=requestAnimationFrame(st)}
const fmPause=()=>{if(!fmOn())return;FA=false;cancelAnimationFrame(fmRaf);fmRaf=0};
map.on('dragstart',fmPause);
map.on('zoomend',()=>{if(fmOn())fmCenter(false)});
function rotReset(){const a0=ROT,t0=performance.now();if(!a0)return;
  const st=t=>{const k=Math.min(1,(t-t0)/250);rotSet(a0*(1-k*(2-k)));if(k<1)requestAnimationFrame(st)};requestAnimationFrame(st)}
// In einer Runde bleibt die Karte dauerhaft im großen Quadrat: so muss beim Drehen/Norden nie neu gezeichnet werden (kein Flackern)
function rotMode(on){if(on===rotOn)return;rotOn=on;if(on){map.touchZoom.disable();if(vt)vt.options.padding=.05;rotSize(true);nbPaint()}else{gz=null;tps.clear();FM=0;FA=false;cancelAnimationFrame(fmRaf);fmRaf=0;rotSet(0);if(vt)vt.options.padding=.1;rotSize(false);map.touchZoom.enable()}}
addEventListener('resize',()=>{if(rotSq){rotSq=false;rotSize(true)}});
// §GESTEN Zwei-Finger-Geste
// Zwei-Finger-Geste: zoomen, verschieben und (ab 15° Drehung) drehen
const tps=new Map();let gz=null,gRaf=0;
const gPts=()=>{const v=[...tps.values()];return{a:Math.atan2(v[1][1]-v[0][1],v[1][0]-v[0][0])*180/Math.PI,d:Math.hypot(v[1][0]-v[0][0],v[1][1]-v[0][1])||1,c:[(v[0][0]+v[1][0])/2,(v[0][1]+v[1][1])/2]}};
function gStart(){const p=gPts();map._stop();if(map.dragging._draggable&&map.dragging._draggable._moving)map.dragging._draggable.finishDrag();
  gz={a0:p.a,d0:p.d,r0:ROT,z0:map.getZoom(),ll:fmOn()&&pos?L.latLng(pos.lat,pos.lng):map.containerPointToLatLng(toCP(p.c[0],p.c[1])),fix:!!(fmOn()&&pos),rot:false};map._moveStart(true,false)}
function gMove(){gRaf=0;if(!gz||tps.size<2)return;const p=gPts();let da=((p.a-gz.a0)%360+540)%360-180;
  if(!gz.rot&&Math.abs(da)>15){gz.rot=true;gz.a0=p.a;gz.r0=ROT;da=0;if(fmOn()){fmPause();gz.fix=false;gz.ll=map.containerPointToLatLng(toCP(p.c[0],p.c[1]))}}
  if(gz.rot)rotSet(gz.r0+da);
  const z=Math.max(map.getMinZoom(),Math.min(map.getMaxZoom(),gz.z0+Math.log2(p.d/gz.d0))),sz=map.getSize(),pc=gz.fix?sz.divideBy(2):toCP(p.c[0],p.c[1]);
  const c=map.unproject(map.project(gz.ll,z).subtract(pc.subtract(sz.divideBy(2))),z);map._move(c,z,{pinch:true,round:false})}
function gEnd(){if(!gz)return;gz=null;map._moveEnd(true)}
// Verlorene Finger aufräumen: iOS liefert nicht immer pointerup/pointercancel. Ein „Geisterfinger“ in tps machte aus jedem
// Ein-Finger-Wischen eine Zwei-Finger-Geste (Karte zoomt/dreht wild). Erster Finger einer neuen Berührung (isPrimary) = Neustart.
const gReset=()=>{tps.clear();gEnd()};
mapEl.addEventListener('pointerdown',e=>{if(!rotOn||e.pointerType!=='touch')return;if(e.isPrimary&&tps.size)gReset();tps.set(e.pointerId,[e.clientX,e.clientY]);if(tps.size===2)gStart()},true);
mapEl.addEventListener('pointermove',e=>{if(!tps.has(e.pointerId))return;tps.set(e.pointerId,[e.clientX,e.clientY]);if(gz&&!gRaf)gRaf=requestAnimationFrame(gMove)},true);
const gUp=e=>{if(!tps.delete(e.pointerId))return;if(tps.size<2)gEnd()};
addEventListener('pointerup',gUp,true);addEventListener('pointercancel',gUp,true);
// Abgleich mit den echten Berührungen: bleiben weniger Finger auf dem Glas, als tps kennt, werden die überzähligen verworfen
const gTouch=e=>{const n=e.touches.length;if(tps.size<=n)return;if(!n){gReset();return}
  const T=[...e.touches].map(x=>[x.clientX,x.clientY]),k=[...tps.entries()].map(([id,p])=>[id,Math.min(...T.map(q=>Math.hypot(q[0]-p[0],q[1]-p[1])))]).sort((a,b)=>a[1]-b[1]);
  k.slice(n).forEach(([id])=>tps.delete(id));if(tps.size<2)gEnd()};
addEventListener('touchend',gTouch,true);addEventListener('touchcancel',gTouch,true);addEventListener('visibilitychange',()=>{if(document.hidden)gReset()});

// §KOMPASS Blickrichtung (HD, hdSet, crs)
// Blickrichtung: Kompass des Handys, sonst Bewegungsrichtung aus GPS
let HD=null,hdT=0,hdSrc='',hdAbs=0,hdAsk=0,hdRaf=0,crP=null;
const scrA=()=>(screen.orientation&&screen.orientation.angle)||+window.orientation||0;
function hdSet(h,src,raw){if(!isFinite(h))return;h=(h%360+360)%360;if(HD==null||raw)HD=h;else{const d=((h-HD)%360+540)%360-180;HD=(HD+d*0.3+360)%360}
  hdT=Date.now();hdSrc=src;if(FM===2&&FA)fmTurn();if(!hdRaf)hdRaf=requestAnimationFrame(()=>{hdRaf=0;hdPaint()})}
function hdOk(){return HD!=null&&Date.now()-hdT<(hdSrc==='gps'?30000:4000)}
function hdPaint(){const e=document.getElementById('meh');if(!e)return;const ok=hdOk();e.style.display=ok?'':'none';if(ok)e.style.transform=`rotate(${HD+ROT}deg)`}
let imT=0;const imMe=()=>{const m=P()[uid];return!!m&&!RV&&(m.immUntil||0)>now()};
const meH=()=>`<div id=meh class=meh style="display:${hdOk()?'':'none'};transform:rotate(${(HD||0)+ROT}deg)"><svg viewBox="0 0 36 36"><path d="M26.74 6.81L18 -2.5L9.26 6.81A14.2 14.2 0 0 1 26.74 6.81Z" fill="${imMe()?'#f2b705':'#1e7cf0'}"/></svg></div>`;
addEventListener('deviceorientationabsolute',e=>{if(e.alpha==null)return;hdAbs=1;hdSet(360-e.alpha+scrA(),'kompass')},true);
addEventListener('deviceorientation',e=>{if(e.webkitCompassHeading!=null&&e.webkitCompassHeading>=0)hdSet(e.webkitCompassHeading+scrA(),'kompass');else if(e.absolute&&e.alpha!=null&&!hdAbs)hdSet(360-e.alpha+scrA(),'kompass')},true);
// iPhone: Zugriff auf den Kompass muss nach einem Tippen erfragt werden
document.addEventListener('click',()=>{if(hdAsk||!G)return;hdAsk=1;
  try{if(window.DeviceOrientationEvent&&DeviceOrientationEvent.requestPermission)DeviceOrientationEvent.requestPermission().then(r=>lg('kompass',r)).catch(e=>lg('kompass','fehler'))}catch(e){}},true);
function crs(){if(!pos)return;if(!crP){crP=pos;return}const d=map.distance([crP.lat,crP.lng],[pos.lat,pos.lng]);if(d<8)return;
  if(Date.now()-hdT>3000||hdSrc==='gps'){const y=Math.sin((pos.lng-crP.lng)*Math.PI/180)*Math.cos(pos.lat*Math.PI/180),x=Math.cos(crP.lat*Math.PI/180)*Math.sin(pos.lat*Math.PI/180)-Math.sin(crP.lat*Math.PI/180)*Math.cos(pos.lat*Math.PI/180)*Math.cos((pos.lng-crP.lng)*Math.PI/180);
    hdSet(Math.atan2(y,x)*180/Math.PI,'gps',1)}crP=pos}

