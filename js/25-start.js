// §BOOT Anmeldung, Wiedereinstieg
(TEST?firebase.auth().setPersistence(firebase.auth.Auth.Persistence.SESSION):Promise.resolve()).then(()=>firebase.auth().signInAnonymously()).then(u=>{uid=u.user.uid;
  if(/[?&]statistik/.test(location.search))stPage();
  if(LS.c){appReady(()=>{});startGPS();join(LS.c)}else panel()}).catch(e=>{$('dock').innerHTML='<h2>Anmeldefehler</h2>'+esc(e.message)});
panel();siBoot();apChk();setTimeout(updCheck,1500);ksBadge();
setInterval(()=>{if(G&&G.status==='lobby')panel()},3000);
