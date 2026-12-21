// §CHAT
// Chat: in der Lobby ein Kanal „all“ für alle (keine Privatnachrichten, Rolle neben dem Namen, bei Auslosen ohne Rolle);
// ab Spielstart Teamkanal, private Nachrichten innerhalb des Teams; Ausgeschiedene lesen alles und schreiben nur in "out"
let chSet='',chRefs={},chCur=null,chOpen=false,chUnread=0,chSince=0,dmUn={},chLastDm=null;
const chName={get hunter(){return HNP(G)},hider:'Hider',out:'Ausgeschieden',all:'Alle',get t1(){return tmName(G,1)},get t2(){return tmName(G,2)},get t3(){return tmName(G,3)},get t4(){return tmName(G,4)}};
const chTeam=m=>m&&m.role==='hunter'&&G&&bty(G)&&m.tm?'t'+m.tm:null;   // Kopfgeld: Kanal des Teams
const chLobby=()=>!!G&&G.status==='lobby';
const pairKey=u=>[uid,u].sort().join('_');
const mates=()=>{const m=P()[uid];return m&&m.role&&!isSpec(m)&&!chLobby()?Object.keys(P()).filter(k=>k!==uid&&P()[k].role===m.role&&(!chTeam(m)||P()[k].tm===m.tm)).sort():[]};
function chChans(){const m=P()[uid];if(!m||!m.role)return[];if(chLobby())return['all'];if(isSpec(m))return bty(G)?['out','hider'].concat(Array.from({length:tmN(G)},(_,i)=>'t'+(i+1))):['out','hider','hunter'];return[chTeam(m)||m.role]}
const isDm=c=>!!c&&c.startsWith('dm:');
const chCanWrite=ch=>{const m=P()[uid]||{};if(ch==='all')return chLobby();return isSpec(m)?ch==='out':(isDm(ch)||ch===(chTeam(m)||m.role))};
function chBadge(){const b=$('cbn');b.textContent=chUnread;b.style.display=chUnread?'inline-block':'none'}
function chShow(ch){chCur=ch;document.querySelectorAll('#chm .chc').forEach(e=>e.classList.toggle('on',e.dataset.ch===ch));
  if(isDm(ch)){chLastDm=ch.slice(3);chUnread=Math.max(0,chUnread-(dmUn[chLastDm]||0));dmUn[chLastDm]=0;chBadge()}
  chQs=null;chQSync();$('chr').style.display=chCanWrite(ch)?'flex':'none';$('chro').style.display=chCanWrite(ch)?'none':'block';chTabs();const b=$('chm');b.scrollTop=b.scrollHeight}
function chTabs(){const cs=chChans(),mt=mates(),dm=isDm(chCur),nm=u=>esc((P()[u]||{}).name||'?'),tot=Object.values(dmUn).reduce((a,b)=>a+b,0);
  if(cs.length>1)$('cht').innerHTML=cs.map(c=>`<button role=tab class="${c===chCur?'on':''}" onclick="chShow('${c}')">${chName[c]}${chCanWrite(c)?'':' 👁'}</button>`).join('');
  else{const dmT=mt.includes(chLastDm)?chLastDm:mt[0];
    $('cht').innerHTML=dmT?`<button role=tab class="${dm?'':'on'}" onclick="chShow('${cs[0]}')">${cs[0]==='all'?'Alle':'Team'}</button><button role=tab class="${dm?'on':''}" onclick="chShow('dm:${dmT}')">Privat${tot&&!dm?' ●':''}</button>`:''}
  $('cht').style.display=$('cht').innerHTML?'':'none';$('chh').querySelector('h2').textContent=chLobby()?'Lobby-Chat':isSpec(P()[uid]||{})?'Chats':'Team-Chat';
  $('chp').innerHTML=dm?mt.map(u=>`<button class="s ${'dm:'+u===chCur?'on':'g'}" onclick="chShow('dm:${u}')">${nm(u)}${dmUn[u]?' ●':''}</button>`).join(' ')+(G&&rpOn(G)?'<small class=chpn>Privatnachrichten sind nach der Runde im Replay sichtbar.</small>':''):'';
  $('chp').style.display=dm?'flex':'none'}
function chOpenDm(u){chToggle(true);chShow('dm:'+u)}
function chToggle(o){const was=chOpen;chOpen=o===undefined?!chOpen:o;if(chOpen&&!was)shOpen({id:'chat',el:$('chat'),cls:'full',close:()=>{if(chOpen)chToggle(false)}});if(!chOpen&&was)shClose('chat');if(chOpen&&blOpen)blClose();
  chQSync();if(chOpen){chUnread=0;Object.keys(dmUn).forEach(u=>{if(chCur!=='dm:'+u)chUnread+=dmUn[u]});chBadge();const b=$('chm');b.scrollTop=b.scrollHeight}}
function chPath(ch){const m=P()[uid]||{};return isDm(ch)?`chats/${code}/dm/${chTeam(m)||m.role}/${pairKey(ch.slice(3))}`:`chats/${code}/${ch}`}
function chSend(q){const i=$('chi'),x=(q!=null?String(q):i.value).trim().slice(0,200);if(!x||!code||!chCur||!chCanWrite(chCur))return;
  const m=P()[uid]||{};db.ref(chPath(chCur)).push({u:uid,n:(m.name||'Agent').slice(0,16),t:now(),x,r:m.role});if(q==null)i.value=''}
// Schnellnachrichten: nur in Team- und Privatchat aktiver Spieler, passend zu den Aufgaben/Boni, die gerade für diesen Spieler laufen
function chQR(){const g=G,m=P()[uid]||{};if(!g||g.status!=='running'||!chCur||isSpec(m)||m.state!=='alive'||!chCanWrite(chCur)||chCur==='out')return[];
  const t=now(),T=g.tasks||{},dm=isDm(chCur),o=[],pn=u=>(P()[u]||{}).name||'?',st=hkSt(g,t);
  const gen=[];
  if(m.role==='hider'){gen.push(HN(g)+' in Sicht!','Alles ruhig');if(dm)gen.push('Wo bist du?','Komme zu dir');
    if(Math.max(0,...Object.values((g.live||{})[uid]||{}))>t)o.unshift('Werde live geortet!');
    if(hkAct(g,uid))o.unshift('Hacke gerade, deckt mich!');
    Object.keys(T).filter(isDd).sort().forEach(id=>{const k=T[id];if(t<k.t0||k.fin||k.ex)return;
      if(k.a===uid&&!k.dep)o.push('Bin auf dem Weg zum Dead Drop');else if(k.a===uid&&k.dep)o.push('Dead Drop liegt bereit');
      else if(k.b===uid&&!k.dep)o.push('Warte auf den Dead Drop');else if(k.b===uid&&!k.pick)o.push('Hole den Dead Drop ab')});
    Object.keys(T).filter(isMt).sort().forEach(id=>{const k=T[id];if(t<k.t0||k.fin||k.ex||(k.a!==uid&&k.b!==uid))return;
      if(k.sol===uid)o.push('Mache das Meeting allein');else o.push('Wo treffen wir uns?','Komme zum Meeting mit '+pn(k.a===uid?k.b:k.a))});
    const sh=T.sh;if(sh&&t>=sh.t0&&!(sh.in&&sh.in[uid])&&(md(g)!=='mission'))o.push('Gehe ins Safehouse');
    const ev=T.ev;if(ev&&t>=ev.t0)o.push('Auf dem Weg zur Evakuierung');
    if(st&&st.open)o.push('Gehe zum Terminal','Wer hilft beim Terminal?');
    if(st&&st.run&&!hkAct(g,uid))o.push('Komme zum Terminal helfen')}
  else if(m.role==='hunter'){gen.push('Hider gesichtet!','Komme zu dir');
    Object.entries(g.live||{}).forEach(([hid,x])=>{if(x&&x[uid]>t)o.unshift('Ich orte '+pn(hid)+' live')});
    if(st&&st.run)o.unshift('Terminal wird gehackt!');else if(st&&st.open)o.push('Ich bewache das Terminal');
    const sh=T.sh;if(sh&&t>=sh.t0&&md(g)!=='mission')o.push('Ich nehme das Safehouse');
    const ev=T.ev;if(ev&&t>=ev.t0)o.push('Alle zur Evakuierung!');
    if(Object.keys(T).some(i=>(isDd(i)||isMt(i))&&t>=T[i].t0&&!T[i].fin&&!T[i].ex))o.push('Aufgaben laufen, Augen offen');
    gen.push('Ich übernehme den Rand')}
  return [...new Set(o.slice(0,6).concat(gen))]}
let chQs='';
function chQSync(){const e=$('chq');if(!e)return;const a=chOpen?chQR():[],k=a.join('|');if(k===chQs)return;chQs=k;
  e.innerHTML=a.map((x,i)=>`<button class=qr data-i=${i}>${esc(x)}</button>`).join('');e.style.display=a.length?'flex':'none';
  e.querySelectorAll('button').forEach(b=>b.onclick=()=>chSend(a[+b.dataset.i]))}
function chatSync(){const cs=chChans(),mt=mates();$('cb').style.display=(code&&cs.length)?'grid':'none';
  const key=cs.join()+'|'+mt.join()+'|'+(G.rn||0)+'|'+(chLobby()&&rndOn(G)?'r':'');if(!code||!cs.length||key===chSet)return;
  Object.values(chRefs).forEach(r=>r.off());chRefs={};chSet=key;chUnread=0;dmUn={};chBadge();chSince=now()-1000;
  const all=cs.concat(mt.map(u=>'dm:'+u));
  const me_=P()[uid]||{},emp=c=>isDm(c)?'Privat mit '+((P()[c.slice(3)]||{}).name||'?')+'. Nur ihr beide lest mit'+(G&&rpOn(G)?', nach der Runde auch alle im Replay.':'.'):c==='all'?'Lobby-Chat für alle. Mit Spielbeginn gibt es getrennte Team-Chats.':c==='out'?'Kanal der Ausgeschiedenen. Hier dürfen alle schreiben, die raus sind.':isSpec(me_)?'Noch keine Nachrichten.':'Team-Chat der '+(c==='hunter'?'Hunter. Hider':'Hider. Hunter')+' lesen nicht mit, Ausgeschiedene schon. Unten schreiben oder eine Schnellnachricht antippen.';
  $('chm').innerHTML=all.map(c=>`<div class=chc data-ch="${c}" data-e="${esc(emp(c))}"></div>`).join('');
  all.forEach(ch=>{const box=document.querySelector(`#chm .chc[data-ch="${ch}"]`),ref=db.ref(chPath(ch)).limitToLast(50);chRefs[ch]=ref;
    ref.on('child_added',sn=>{const c=sn.val();if(!c||typeof c.x!=='string')return;rpCh(ch,sn.key,c);if((c.t||0)>=chSince)lg('chat',[ch,c.u===uid?'me':String(c.n||'?'),c.r||null,c.x.slice(0,200),c.t||null]);
      const d=document.createElement('div'),rr_=(ch==='out'||(ch==='all'&&!rndOn(G)))&&(c.r==='hunter'||c.r==='hider')?c.r:'';d.className='m'+(c.u===uid?' me':'')+(rr_?' r-'+rr_:'');
      const n=document.createElement('b');n.textContent=(c.u===uid?'Du':String(c.n||'?'))+(rr_?(rr_==='hunter'?' · Hunter':' · Hider'):'');if(c.u!==uid&&P()[c.u]){const dt=document.createElement('i');dt.className='cd';dt.style.background=colOf(c.u);n.prepend(dt)}
      const x=document.createElement('span');x.textContent=c.x;d.append(n,x);
      const sc=$('chm'),low=sc.scrollHeight-sc.scrollTop-sc.clientHeight<60;if((c.t||0)>=chSince&&anOn('chat'))d.classList.add('anin');box.appendChild(d);
      if(low||c.u===uid)sc.scrollTop=sc.scrollHeight;
      if((!chOpen||ch!==chCur)&&c.u!==uid&&c.t>chSince){chUnread++;if(isDm(ch)){const u=ch.slice(3);dmUn[u]=(dmUn[u]||0)+1}chBadge();chTabs()}},()=>{})});
  chShow(all.includes(chCur)?chCur:cs[0])}
// Ziehpanel entfernt (Design Phase 4, 19.12.): unten liegt nur noch das Dock. pVis = unten verdeckte Höhe (für Kartenausschnitte).
const pVis=()=>{const d=$('dock');return d&&d.offsetHeight||0};
addEventListener('resize',()=>{if(RV){RV.cw=0;rvSideSync(1)}});
