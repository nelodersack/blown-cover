// §UPDATE App-Version prüfen (GitHub Releases): in der App bei älterer Version Dialog beim Öffnen + Kartenknopf `#upb` mit orangem Punkt,
// nur auf dem Startbildschirm (nie in Lobby/Spiel); Android-Browser: derselbe Knopf ohne Punkt. Neueste Version höchstens alle 3 h abfragen.
const APK='https://github.com/nelodersack/blown-cover/releases/latest/download/BlownCover.apk',REL='https://api.github.com/repos/nelodersack/blown-cover/releases/latest';
const appVer=()=>{try{return NB&&NB.info?String(JSON.parse(NB.info()).ver||''):''}catch(e){return''}};
const verLt=(a,b)=>{const x=String(a).replace(/^v/,'').split('.').map(n=>parseInt(n)||0),y=String(b).replace(/^v/,'').split('.').map(n=>parseInt(n)||0);for(let i=0;i<Math.max(x.length,y.length);i++){if((x[i]||0)!==(y[i]||0))return(x[i]||0)<(y[i]||0)}return false};
const updNew=()=>{const a=appVer();return !!(UPD&&a&&verLt(a,UPD))};
// sichtbar nur auf dem Startbildschirm: App → nur bei Update (mit Punkt); Android-Browser → immer, sobald ein Release da ist
function updSync(){const b=$('upb');if(!b)return;const n=!!NB&&updNew(),on=!G&&!RV&&!!UPD&&(NB?n:/Android/i.test(navigator.userAgent));
  b.style.display=on?'grid':'none';b.dataset.on=on?'1':'0';b.classList.toggle('new',n);b.setAttribute('aria-label',n?'App-Update laden (v'+UPD+')':'Blown Cover als Android-App öffnen oder laden')}
// App ab Bridge update(url): lädt und installiert selbst (kein externer Browser); sonst Download im Browser
const updIn=()=>{try{return !!NB&&typeof NB.update==='function'}catch(e){return false}};
// Android-Browser: Intent-Link – App installiert → App öffnet sich, sonst lädt der Browser die APK (browser_fallback_url)
const updIntent=()=>'intent://blowncover.app/#Intent;scheme=https;package=at.blowncover.app;S.browser_fallback_url='+encodeURIComponent(APK)+';end';
function updGo(){if(!NB&&/Android/i.test(navigator.userAgent)){location.href=updIntent();return}try{if(updIn()){NB.update(APK);msg('info','Update wird geladen…','f');return}}catch(e){}location.href=APK}
async function updCheck(){let c=null;try{c=JSON.parse(LS.updC||'null')}catch(e){}
  // Zwischenspeicher nur, solange er etwas Neueres als die installierte App kennt (sonst würde ein frisches Release bis zu 3 h übersehen)
  const av=appVer();if(c&&c.v&&Date.now()-c.t<3*36e5&&!(av&&!verLt(av,c.v)))UPD=c.v;
  else try{const r=await fetch(REL,{headers:{Accept:'application/vnd.github+json'}});if(r.ok){const j=await r.json(),v=String(j.tag_name||'').replace(/^v/,'');if(/^\d+(\.\d+)*$/.test(v)&&(j.assets||[]).some(a=>a.name==='BlownCover.apk')){UPD=v;LS.updC=JSON.stringify({v,t:Date.now()})}}}catch(e){}
  updSync();topSync();
  if(updNew()&&!updAsked&&!G&&!LS.c&&!IN&&!$('wel')){updAsked=true;if(await dlg({t:'Update verfügbar',x:`Version ${esc(UPD)} der App ist da (installiert: ${esc(appVer())}). ${updIn()?'Bitte installiere die neue Version.':'Der Download öffnet sich im Browser, danach installierst du das Update wie gewohnt. Deine Einstellungen bleiben erhalten.'}`,ok:'Jetzt laden',no:'Später'}))updGo()}}
