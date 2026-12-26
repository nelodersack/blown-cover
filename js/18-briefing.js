// §BRIEFING Missionsbriefing (Konzept: claude/KONZEPT_Briefing.md): feste Texte, nur der Operationsname kommt deterministisch aus code+rn; nichts in der DB
const bfRng=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h+=0x6D2B79F5;let x=h;x=Math.imul(x^x>>>15,x|1);x^=x+Math.imul(x^x>>>7,x|61);return((x^x>>>14)>>>0)/4294967296}};
const BFA=['Grau','Still','Gläsern','Schwarz','Kalt','Rot','Silbern','Leis','Blind','Bleich','Eisern','Fern','Fremd','Golden','Kühn','Lautlos','Müd','Nächtlich','Scharf','Stumm','Wild','Zerbrochen','Verborgen','Blau','Fahl'],
  BFN=[['Falke','Fuchs','Rabe','Wolf','Schatten','Turm','Mond','Kurier','Spiegel','Nebel','Reiher','Komet','Schlüssel','Funke','Hafen','Kompass','Pfeil','Bote','Läufer','Wächter','Sturm','Fluss','Stern','Dolch','Anker'],
    ['Brücke','Eule','Kobra','Viper','Lerche','Möwe','Spinne','Flamme','Linse','Münze','Stimme','Klinge','Feder','Glocke','Lampe','Maske','Rose','Welle','Elster','Katze','Mauer','Quelle','Krone','Wolke','Spur'],
    ['Auge','Echo','Siegel','Pendel','Signal','Uhrwerk','Schloss','Netz','Tor','Licht','Phantom','Orakel','Prisma','Ufer','Rätsel','Fenster','Gewitter','Feuer','Rad','Horn','Messer','Archiv','Kabel','Visier','Gambit']];
function bfName(cd,rn){const r=bfRng('op:'+cd+':'+(rn||0)),a=BFA[r()*BFA.length|0],gi=r()*3|0,n=BFN[gi][r()*BFN[gi].length|0];return a+['er','e','es'][gi]+' '+n}
const bfMin=(t,R0)=>{const m=Math.round((t-R0)/6e4);return m<=0?'von Beginn an':'ab Minute '+m};
const bfEvery=s=>s%60===0?(s===60?'jede Minute':'alle '+s/60+' Minuten'):s<120?'alle '+s+' Sekunden':'alle '+String(Math.round(s/30)/2).replace('.',',')+' Minuten';
// Liefert {name, hider:{...}, hunter:{...}} – gleiche Eingaben ergeben auf allen Geräten denselben Text
// Spielarten: Briefing aus den Bausteinen Teams/Umdrehen ergänzen (feste Texte, kein Zombie-Wortschatz)
function bfData(g,cd){const o=bfData0(g,cd);if(!sa(g))return o;const H_=o.hider,U_=o.hunter,f=h=>zw(h).replace(/Umgedreht alle/g,'Dreht alle um');
  ['lage','auf','op','role'].forEach(k=>{H_[k]=f(H_[k]);U_[k]=f(U_[k])});if(U_.op.startsWith('Umdrehen '))U_.op='Abwehrmaßnahme '+o.name;if(U_.role==='Die Umgedrehten')U_.role='Spionageabwehr';
  if(bty(g)&&zmb(g)){H_.auf+=' Wer gefasst wird, läuft zu der Agentur über, die ihn gefangen hat.';U_.auf+=' Wen ihr fasst, der jagt ab dann für euer Team.'}
  if(mu(g)&&(bty(g)||zmb(g))){H_.auf=`Erfüllt gemeinsam alle Aufträge und haltet bis zum Ende der Operation <b>(${g.s.dur} Min)</b> durch. Nur zusammen könnt ihr gewinnen.`+(bty(g)&&zmb(g)?' Wer gefasst wird, läuft zu der Agentur über, die ihn gefangen hat.':'');H_.zl='Missionsziele'}
  return o}
function bfData0(g,cd){const s=g.s,rn=g.rn||0,S='Sektor '+cd,R0=rs(g),pl=Object.values(g.players||{}).filter(p=>isPl(p)&&!p.w),
    H=pl.filter(p=>p.role==='hunter').length,X=pl.filter(p=>p.role==='hider').length,T=g.tasks||{},ms=mu(g),D=s.dur,P=bfEvery(s.ping||120),nm=bfName(cd,rn),SB=`<b>${S}</b>`;
  // Feste Texte (Manuel, 31.10.): nur der Operationsname wechselt
  const lageH=`Unsere Tarnung in ${SB} ist aufgeflogen. Die Spionageabwehr hat <b>${entOn()?(H===1?'einen Hunter':H+' Hunter'):(H===1?'einen Jäger':H+' Jäger')}</b> auf euch angesetzt.`;
  const lageU=X===1?`<b>Ein feindlicher Agent</b> wurde in ${SB} gesichtet. Seine Position wird <b>${P}</b> übermittelt.`:`<b>${X} feindliche Agenten</b> wurden in ${SB} gesichtet. Ihre Positionen werden <b>${P}</b> übermittelt.`;
  const evM=T.ev?Math.max(0,Math.round((T.ev.t0-R0)/6e4)):null;
  const aufH=ms?(evM?`Erreicht den Extraktionspunkt, sobald er in <b>${evM} ${evM===1?'Minute':'Minuten'}</b> freigegeben wird.`:'Erreicht den Extraktionspunkt, sobald er freigegeben wird.')
    :`Bleibt bis zum Ende der Operation <b>(${D} Min)</b> unentdeckt.`;
  const aufU=ms?`Fasst alle Agenten in <b>${D} Minuten</b>, bevor sie den Extraktionspunkt erreichen.`:`Fasst alle Agenten, bevor die Operation in <b>${D} Minuten</b> endet.`;
  // Ziele: [Zeitpunkt, Symbol, Text, Hunter-Zeile ohne genaue Angaben?]; nach Zeit sortiert, frühere oben
  const ids=Object.keys(T),dd=ids.filter(isDd),mt=ids.filter(isMt),t0=a=>Math.min(...a.map(i=>T[i].t0||0)),zi=[],zu=[];
  if(dd.length){const t=t0(dd);zi.push([t,'box',(dd.length>1?dd.length+' Dossier-Übergaben ':'Dossier-Übergabe ')+bfMin(t,R0)])}
  if(mt.length){const t=t0(mt);zi.push([t,'meet',(mt.length>1?mt.length+' Treffen zwischen Agenten ':'Treffen zweier Agenten ')+bfMin(t,R0)])}
  if(T.sh){zi.push([T.sh.t0,'home','Ein Safehouse wird '+bfMin(T.sh.t0,R0)+' freigegeben']);zu.push([T.sh.t0,'home','Der Gegner richtet ein Safehouse ein.',1])}
  if(T.ev){zi.push([T.ev.t0,'exit','Der Extraktionspunkt wird '+bfMin(T.ev.t0,R0)+' freigegeben']);zu.push([T.ev.t0,'exit','Der Gegner plant eine Extraktion.',1])}
  if(T.hk){zi.push([T.hk.t0,'hack','Ein Terminal der Gegenseite ist '+bfMin(T.hk.t0,R0)+' angreifbar. Achtung: Die Gegenseite kennt seinen Standort.']);zu.push([T.hk.t0,'hack','Unser Terminal ist Ziel eines Angriffs. Sichert es.',1])}
  if(dd.length||mt.length)zu.push([t0(dd.concat(mt)),dd.length?'box':'meet',`Abgefangener Funkverkehr deutet auf ${dd.length&&mt.length?'Übergaben und Treffen':dd.length?'Übergaben':'Treffen'} hin.`,1]);
  const so=a=>a.sort((x,y)=>x[0]-y[0]);
  if(bty(g)){const me_=(g.players||{})[uid]||{},tn=me_.role==='hunter'&&me_.tm?tmName(g,me_.tm):'Eure Agentur',N=tmN(g);
    return{name:nm,cd,rn,hider:{op:'Operation '+nm,role:'Gejagte Agenten',lage:`Unsere Tarnung in ${SB} ist aufgeflogen. <b>${N} Agenturen</b> haben ein Kopfgeld auf euch ausgesetzt. Jede will euch für sich.`,auf:`Haltet bis zum Ende der Operation <b>(${D} Min)</b> durch. Wer frei bleibt, hat gewonnen.`,zl:'Missionsziele (optional)',z:so(zi).map(x=>[x[1],x[2],0]),ft:'Vertraut niemandem. Gewertet wird jeder für sich.'},
      hunter:{op:'Kopfgeld '+nm,role:esc(tn),lage:`<b>${esc(tn)}</b>: Andere Agenturen jagen dieselben Ziele. ${lageU}`,auf:`Wer die meisten fasst, kassiert. Ihr habt <b>${D} Minuten</b>.${infOn(g)?' Informanten verkaufen Wissen über die Konkurrenz – an den, der zuerst kommt.':''}`,zl:'Erkenntnisse',z:so(zu).map(x=>[x[1],x[2],x[3]]),ft:'Die Konkurrenz schläft nicht.'}}}
  if(zmb(g)){const lZ=`Die Gegenseite dreht gefangene Agenten um. In ${SB} ${H===1?'ist <b>ein Agent</b>':'sind <b>'+H+' Agenten</b>'} bereits infiziert. Jeder Fang macht sie stärker.`,
      aZ=`Haltet bis zum Ende der Operation <b>(${D} Min)</b> durch. Wer gefasst wird, kämpft ab dann für die Gegenseite.`,
      lU=`${X===1?'<b>Ein Agent</b> ist':'<b>'+X+' Agenten</b> sind'} in ${SB} noch nicht infiziert. Ihre Positionen werden <b>${P}</b> übermittelt.`,
      aU=`Jeder Agent, den ihr fasst, kämpft ab sofort auf eurer Seite. Infiziert alle, bevor die Operation in <b>${D} Minuten</b> endet.`;
    return{name:nm,cd,rn,hider:{op:'Operation '+nm,role:'Letzte freie Agenten',lage:lZ,auf:aZ,zl:'Missionsziele (optional)',z:so(zi).map(x=>[x[1],x[2],0]),ft:'Traut niemandem, der gefasst wurde.'},
      hunter:{op:'Infektion '+nm,role:'Die Infizierten',lage:lU,auf:aU,zl:'Erkenntnisse',z:so(zu).map(x=>[x[1],x[2],x[3]]),ft:'Ihr wart auch einmal auf der anderen Seite.'}}}
  return{name:nm,cd,rn,hider:{op:'Operation '+nm,role:'Agenten im Feld',lage:lageH,auf:aufH,zl:'Missionsziele'+(ms?'':' (optional)'),z:so(zi).map(x=>[x[1],x[2],0]),ft:'Diese Nachricht zerstört sich nicht selbst. Viel Glück.'},
    hunter:{op:'Abwehrmaßnahme '+nm,role:'Spionageabwehr',lage:lageU,auf:aufU,zl:'Erkenntnisse',z:so(zu).map(x=>[x[1],x[2],x[3]]),ft:'Überstunden werden nicht vergütet.'}}}
const AKTE='<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M8 13h8M8 16h5"/></svg>';
const bfKey=()=>'bf_'+code+'_'+((G&&G.rn)||0);
function bfHTML(d,role,spec){const v=d[role],hi=role==='hider';
  const rv=!spec&&G&&rndOn(G)?`<div class="bfrole ${hi?'hi':'hu'}"><small>Ausgelost</small>Du bist <b>${hi?'Hider':HN(G)}</b></div>`:'';
  return `<div class="dbx bf" role=dialog aria-modal=true aria-label="${esc(v.op)}">${rv}<div class=bh><div class=bst><span class=stamp>Streng geheim</span><span class=ref>SEKTOR ${esc(d.cd)} · RUNDE ${d.rn+1}</span></div>
    ${spec?`<div class=tabs2 style="margin:0 0 10px"><button class="${hi?'on':''}" onclick="ui.bfR='hider';bfShow(1)">Hider</button><button class="${hi?'':'on'}" onclick="ui.bfR='hunter';bfShow(1)">Hunter</button></div>`:''}
    <h2 class=op>${v.op.replace(' ','<br>')}</h2><span class="rl ${hi?'hi':'hu'}">${ic(hi?'hider':'hunter')}${v.role}</span></div>
    <div class=bb><div><p class=lb>Lage</p><p class=tx>${v.lage}</p></div><div><p class=lb>Auftrag</p><p class=tx>${v.auf}</p></div>
    ${v.z.length?(entOn()&&!ui.bfz?`<div><p class=lb>${v.zl}</p><div class=bfzr>${v.z.map(([i,t,w])=>`<span class="q${w?' w':''}">${ic(i)}</span>`).join('')}<button class=mzc onclick="ui.bfz=1;bfShow(true)">${v.z.length} anzeigen ${ic('chev')}</button></div></div>`:`<div><p class=lb>${v.zl}</p><ul>${v.z.map(([i,t,w])=>`<li><span class="q${w?' w':''}">${ic(i)}</span><span>${t}</span></li>`).join('')}</ul></div>`):''}
    ${entOn()?'':`<p class=ft>${v.ft}</p>`}</div><div class=bt><button onclick="bfClose()">Verstanden</button></div></div>`}
function bfShow(force){if(!G||!code||G.status!=='running')return;const m=P()[uid]||{};if(!m.role)return;
  const spec=isSpec(m),role=spec?(ui.bfR||'hider'):m.role;let el=$('bfd');
  if(!el){if(!force)return;el=document.createElement('div');el.id='bfd';el.onclick=e=>{if(e.target===el)bfClose()};document.body.appendChild(el)}
  el.innerHTML=bfHTML(bfData(G,code),role,spec)}
function bfClose(){const el=$('bfd');try{LS[bfKey()]='1'}catch(e){}if(!el)return;
  const c=el.firstElementChild,tl=anTileEl();if(!anOn('start')||el._x||!c||!tl){el.remove();return}const a=anRect(c,anRad(c,16),anBg(c));el._x=1;el.id='';   // Briefing → Vorsprung-Kachel (Maße vor dem Entfernen der id messen)
  const b=anRect(tl,anRad(tl,14),anBg(tl));el.classList.add('anbf');el.animate([{backgroundColor:'rgba(0,0,0,.73)'},{backgroundColor:'rgba(0,0,0,0)'}],{duration:650,easing:'ease',fill:'forwards'});
  anMorph(a,b,0,700,m=>{anOutM(m);setTimeout(()=>el.remove(),240)},el)}   // Kasten liegt im Briefing unter dem ausblendenden Text
// Automatisch einmal pro Runde zeigen (nach Schließen auch nach Neuladen nicht wieder)
function bfAuto(){if(!G||G.status!=='running'||!code||$('bfd'))return;const m=P()[uid]||{};if(!m.role||m.w)return;let seen=false;try{seen=!!LS[bfKey()]}catch(e){}if(!seen)bfShow(1)}
// Auflösung im Endscreen (eigene Rolle; rn steht in r, ältere prev-Daten ohne rn: rn-1)
function bfRes(r){if(!code||r.m==='zombie')return'';   // clarify 20.12.: Agentenzeile passt nicht zum Zombie-Modus
 const rn=r.rn!=null?r.rn:Math.max(0,((G&&G.rn)||1)-1),m=P()[uid]||{},hu=m.role==='hunter',nm=bfName(code,rn);
  if(r.w!=='hider'&&r.w!=='hunter')return `<div class=rsop>${AKTE}<span>${hu?'Abwehrmaßnahme':'Operation'} ${nm}: <b>abgebrochen</b></span></div>`;
  if(r.m==='bounty'){const me=r.l.find(x=>x.u===uid),rk=r.tr||[],ok=hu?!!(rk[0]&&rk[0].f&&rk[0].n===m.tm)&&!(r.mu&&r.w==='hider'):r.mu?r.w==='hider':!!(me&&(me.s==='alive'||me.s==='safe'));
    return `<div class=rsop>${AKTE}<span>${hu?'Kopfgeld':'Operation'} ${nm}: <b class=${ok?'ok':'no'}>${ok?'erfolgreich':'gescheitert'}</b></span></div>`}
  const ok=(r.w==='hunter')===hu;return `<div class=rsop>${AKTE}<span>${hu?'Abwehrmaßnahme':'Operation'} ${nm}: <b class=${ok?'ok':'no'}>${ok?'erfolgreich':'gescheitert'}</b></span></div>`}
