// §ZONE-AUFGABEN-RECHNUNG rs, Rad, zoneSeq, taskRad, md, Dead-Drop-Plan (ddPlan), Boni-Inventar (hb*, myTk, myItems), Aufgabenorte (ovPts, randPts, mkPts)
const rs=g=>g.startAt+g.s.head*6e4;
const sstp=s=>s.step||50;
const Rad=(g,t)=>!g.startAt?g.s.r0:Math.max(g.s.rMin,g.s.r0-sstp(g.s)*Math.max(0,Math.floor((t-rs(g))/(g.s.shrink*6e4))));
const fmt=ms=>{ms=Math.max(0,Math.ceil(ms/1000));return Math.floor(ms/60)+':'+String(ms%60).padStart(2,'0')};
// <helpers>
const RadS=(s,el)=>Math.max(s.rMin,s.r0-sstp(s)*Math.max(0,Math.floor(el/(s.shrink*6e4))));
const zsStep=(s,el)=>el<0?0:Math.floor(el/(s.shrink*6e4)); // Schrumpfstufe nach el ms seit Headstart-Ende
const zsTimes=(s,R0,end)=>{const a=[];for(let k=1;R0+k*s.shrink*6e4<end;k++){const t=R0+k*s.shrink*6e4,r=RadS(s,k*s.shrink*6e4);if(r>=RadS(s,(k-1)*s.shrink*6e4))break;a.push([t,Math.round(r)])}return a};
const zoneSeq=s=>{const a=[s.r0],st=Math.max(1,sstp(s));let r=s.r0;while(r>s.rMin&&a.length<500){r=Math.max(s.rMin,r-st);a.push(r)}return a};
const taskRad=s=>s.taskR>0?s.taskR:zoneSeq(s)[Math.max(0,zoneSeq(s).length-3)];
// Spielarten (KONZEPT_Spielarten): Spiele mit s.sa haben statt s.mode vier Schalter: s.tm Teams, s.cv Umdrehen (Gefangene jagen mit),
// s.mu Aufgaben verpflichtend, s.ev Evakuierung; dazu s.sb Schneeball-Bremse (Teams + Umdrehen). md() liefert dann die „Hauptart“ für Ergebnis/Statistik.
const sa=g=>!!(g&&g.s&&g.s.sa);
const mu=g=>sa(g)?!!g.s.mu:!!(g&&g.s)&&g.s.mode==='mission';
const evOn=g=>sa(g)?!!g.s.ev:!!(g&&g.s)&&g.s.mode==='mission';
const md=g=>!sa(g)?g.s.mode||'survive':g.s.tm?'bounty':g.s.cv?'zombie':g.s.mu?'mission':'survive';
const saName=g=>sa(g)?[g.s.tm&&'Teams',g.s.cv&&'Umdrehen',g.s.mu&&'Aufgaben verpflichtend'].filter(Boolean).join(' · ')||'Grundspiel':null;
// Zombie-Modus (Konzept KONZEPT_Zombie V2): gefangene Hider werden zu Huntern („Zombies“); intern bleibt die Rolle 'hunter'
const zmb=g=>!!(g&&g.s)&&(sa(g)?!!g.s.cv:md(g)==='zombie');
// Zombie-Aussehen (grün, Wort „Zombie“) nur im alten Modus; mit Spielarten heißt es „Umdrehen“ (Manuel 26.12.)
const zth=g=>zmb(g)&&!sa(g),HN=g=>zth(g)?'Zombie':'Hunter',HNP=g=>zth(g)?'Zombies':'Hunter',zCol=g=>sa(g)?'#8d99a8':'#58c322';
// Umdrehen: Zombie-Wörter an den Ausgabestellen ersetzen (zx, Ergebnis, Replay)
const zw=h=>typeof h!=='string'?h:h.replace(/Zombies gewinnen/g,'Hunter gewinnen').replace(/Überlebende gewinnen/g,'Hider gewinnen').replace(/der letzte Überlebende/g,'der letzte freie Hider').replace(/Letzter Überlebender/g,'Letzter freier Hider')
  .replace(/Alle infiziert/g,'Alle umgedreht').replace(/Deine Horde/g,'Andere Hunter').replace(/mit der Horde/g,'mit den Huntern').replace(/Horde/g,'Hunter').replace(/Infektionen/g,'Umgedrehte').replace(/Infektion/g,'Umdrehen')
  .replace(/infiziert/g,'umgedreht').replace(/Infiziert/g,'Umgedreht').replace(/angesteckt/g,'umgedreht').replace(/Verwandelt/g,'Umgedreht').replace(/Verwandlungszeit/g,'Wartezeit nach dem Umdrehen').replace(/>Verwandlung</g,'>Umgedreht<').replace(/Verwandlung/g,'Wartezeit')
  .replace(/grüner Punkt/g,'Punkt').replace(/grünen Kreis/g,'Kreis').replace(/grün gestrichelt/g,'gestrichelt').replace(/Zombies/g,'Hunter').replace(/Zombie/g,'Hunter');
// Zombie-Modus: übrige „Hunter“-Texte (Boni-Namen, Erklärungen, Legende) als „Zombie(s)“ zeigen. Mehrzahl nach Artikel/Zahl oder vor einem Verb auf -en.
// Wird an den Ausgabestellen angewendet (Panel, Anzeige, Meldungen, Fenster, Legende, Karten-Popups), nicht an den Texten selbst.
const zx=h=>sa(G)?(zmb(G)?zw(h):h):!zmb(G)||typeof h!=='string'||h.indexOf('Hunter')<0?h:h.replace(/Huntern/g,'Zombies').replace(/Hunter-/g,'Zombie-').replace(/\b1 Hunter\b/g,'1 Zombie')
  .replace(/\b((?:[Dd]ie|[Aa]lle[rn]?|[Bb]eide|[Kk]eine|[Vv]iele|\d+) )Hunter\b/g,'$1Zombies').replace(/>Hunter</g,'>Zombies<').replace(/\bHunter(?= [a-zäöü]+en\b)/g,'Zombies').replace(/Hunter/g,'Zombie');
const isDd=id=>/^d[1-9]$/.test(id),isMt=id=>/^m[1-9]$/.test(id);
const bonOn=g=>!mu(g)||g.s.bon!==false;
const missionOk=g=>!mu(g)||Object.entries(g.tasks||{}).every(([id,k])=>!(isDd(id)||isMt(id))||k.fin||k.pick||k.ex);
// Fällt ein Partner aus, übernimmt zuerst ein freier Hider ohne Aufgabe. Erst wenn keiner frei ist: mit Schalter s.tsol (solo) macht der andere allein weiter (alle Modi);
// wurde der Partner gefangen, erfahren die Hunter dann den Ort (cmp). Wird der Ableger eines abgelegten, noch nicht abgeholten Dead Drops gefangen, ist der Ort ebenfalls verraten.
// ao (§AUFGABEN-NAEHE): Ersatz ist der nächste Hider ohne offene Aufgabe; fallen beide aus, wird neu verteilt (aoPlan)
function ddPlan(T,pl,mission,t,solo,ao){const out={};if(!T)return out;const cg=u=>!!solo&&!!pl[u]&&(pl[u].state==='caught'||!!pl[u].zt),so=mission||solo;
  const ids=Object.keys(T).filter(i=>isDd(i)||isMt(i)).sort();if(!ids.length)return out;
  const gone=u=>!!pl[u]&&(pl[u].state!=='alive'||pl[u].role!=='hider'),used=new Set();
  ids.forEach(i=>{used.add(T[i].a);used.add(T[i].b)});
  const free=Object.entries(pl).filter(([u,p])=>p.role==='hider'&&p.state==='alive'&&(ao?!aoBusy(T,u):!used.has(u))).map(e=>e[0]).sort();
  const ms=ao&&mtAb(pl),nx=q=>{if(!ms)return free.shift();const i=free.findIndex(x=>q&&q.lat&&pl[x].lat&&D(q,pl[x])>=MTMIN);return i<0?undefined:free.splice(i,1)[0]};   // Ersatz fürs Meeting: auch er ≥ MTMIN vom Übrigen weg
  const nf=q=>{const i=free.findIndex(x=>x!==q);return i<0?undefined:free.splice(i,1)[0]};   // Dead Drop: nie der andere Partner selbst (wer abgelegt hat, gilt wieder als frei; 31.12.)
  const nah=u=>{const q=pl[u];if(ao&&q&&q.lat)free.sort((x,y)=>(pl[x].lat?D(q,pl[x]):1e9)-(pl[y].lat?D(q,pl[y]):1e9))};
  ids.forEach(i=>{const k=T[i];if(k.fin||k.pick||k.ex)return;const u={};
    if(k.sol){if(gone(k.sol))u.ex=true}
    else if(ao&&!k.dep&&k.a&&k.b&&gone(k.a)&&gone(k.b)){u.a=null;u.b=null;if(isMt(i))u.p=null}
    else if(isMt(i)){const nA=gone(k.a),nB=gone(k.b);if(nA!==nB)nah(nA?k.b:k.a);
      if(nA&&nB){if(free.length>=2){u.a=free.shift();u.b=free.shift();u.p=null}else u.ex=true}
      else if(nA){const r=nx(pl[k.b]);if(r){u.a=r;u.p=null}else if(cg(k.a)){u.sol=k.b;u.cmp=true}else if(so)u.sol=k.b;else u.ex=true}
      else if(nB){const r=nx(pl[k.a]);if(r){u.b=r;u.p=null}else if(cg(k.b)){u.sol=k.a;u.cmp=true}else if(so)u.sol=k.a;else u.ex=true}}
    else{const nA=gone(k.a)&&!k.dep,nB=gone(k.b)&&!k.pick;if(nA!==nB)nah(nA?k.b:k.a);
      if(nA&&nB){if(free.length>=2){u.a=free.shift();u.b=free.shift()}else u.ex=true}
      else if(nA){const r=nf(k.b);if(r)u.a=r;else if(cg(k.a)){u.sol=k.b;u.cmp=true}else if(so)u.sol=k.b;else u.ex=true}
      else if(nB){const r=nf(k.a);if(r)u.b=r;else if(k.dep)u.fin=t;else if(cg(k.b)){u.sol=k.a;u.cmp=true}else if(so)u.sol=k.a;else u.ex=true}
      else if(k.dep&&!k.cmp&&cg(k.a))u.cmp=true}
    if(Object.keys(u).length)out[i]=u});
  return out}
// §AUFGABEN-NAEHE Dead Drops/Meetings erst beim Start der Aufgabe verteilen (Runde 28.12.: 0 von 6 geschafft, Orte bis 800 m weg, alle mit Partner verfallen).
// Der Host legt beim Spielstart nur Zeit + Reserveort an (kein a/b) und merkt sich ~40 echte Orte (aoPool, LS). Bei t0 bildet er Paare aus nahen Hidern ohne
// offene Aufgabe (aoPairs) und wählt den Ort passend zum Paar (aoLoc). Wer schon gefangen ist, wird nicht mehr zugeteilt; bleibt ein Hider ohne Partner übrig,
// bekommt er die Aufgabe allein (sol) und die Hunter erfahren den Ort NICHT (niemand kannte ihn, der ihn verraten könnte).
const aoBusy=(T,u)=>Object.entries(T||{}).some(([i,k])=>(isDd(i)||isMt(i))&&!k.fin&&!k.pick&&!k.ex&&(k.sol?k.sol===u:(k.a===u&&!k.dep)||k.b===u));
// Meeting-Abstand (msOn): Partner sind bei der Zuteilung mind. MTMIN m auseinander, damit ein Duo, das immer zusammen läuft, das Meeting nicht geschenkt bekommt.
// Kein fester Treffpunkt: gibt es kein solches Paar, wartet die Aufgabe. Spielen überhaupt nur zwei Hider mit, gilt der Abstand nicht (der Host hat das Meeting dann selbst eingeschaltet).
const MTMIN=150,AOMAX=400,   // Dead Drop: Ort möglichst höchstens AOMAX m von beiden entfernt; er wartet nie (Manuel 31.12.), sind die Hider zu weit auseinander, liegt der Ort dazwischen
  mtAb=pl=>msOn()&&Object.values(pl).filter(p=>!p.w&&(p.role==='hider'||p.zt)).length>2;
// nächstes Paar ab MTMIN; wer noch keine Aufgabe hatte (had), zuerst
function mtPair(us,had){let r=null,rk=1/0;for(let i=0;i<us.length;i++)for(let j=i+1;j<us.length;j++){const d=D(us[i],us[j]);if(d<MTMIN)continue;const k=d+1e6*((had&&had(us[i].u)?1:0)+(had&&had(us[j].u)?1:0));if(k<rk){rk=k;r=[us[i],us[j]]}}return r}
// Vertretung des Hosts: genau ein Handy (erste uid mit frischem Signal), sonst schreiben mehrere verschiedene Paare
const aoVt=(pl,host,t)=>Object.keys(pl).filter(u=>u!==host&&isPl(pl[u])&&!pl[u].lf&&t-(pl[u].ts||0)<=30000).sort()[0];
// Verteilen darf nur ein Handy mit frischer Verbindung: eigener Schreibvorgang binnen 12 s bestätigt oder frisches Signal eines anderen, und nichts hängt länger als 6 s.
// Sonst hält ein Handy im Funkloch die anderen für still und überschreibt beim Wiederkommen die schon verteilte Aufgabe (Generalprobe 31.12.); gilt auch für den Host selbst.
const aoNetz=()=>{if(!msOn())return true;const d=Date.now(),t=now();return !(wrOld&&d-wrOld>6000)&&(d-lastAck<12000||Object.entries(P()).some(([u,p])=>u!==uid&&t-(p.ts||0)<12000))};
// n Paare mit kleinster Summe der Abstandsquadrate (Tauschverfahren, mehrere Anläufe); Rest bleibt frei. us = [{u,lat,lng}]
function aoPairs(us,n){n=Math.min(n,Math.floor(us.length/2));if(n<1)return{pairs:[],rest:us.slice()};
  const c=o=>{let s=0;for(let i=0;i<n;i++)s+=D(o[2*i],o[2*i+1])**2;return s};let best=null,bc=1/0;
  for(let r=0;r<12;r++){const o=us.slice();for(let i=o.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[o[i],o[j]]=[o[j],o[i]]}
    let k=c(o),go=true;while(go){go=false;for(let i=0;i<2*n;i++)for(let j=i+1;j<o.length;j++){[o[i],o[j]]=[o[j],o[i]];const x=c(o);if(x<k-1e-6){k=x;go=true}else[o[i],o[j]]=[o[j],o[i]]}}
    if(k<bc){bc=k;best=o}}
  return{pairs:Array.from({length:n},(_,i)=>[best[2*i],best[2*i+1]]),rest:best.slice(2*n)}}
// Ort für ein Paar (b fehlt = allein): mind. 100 m von jedem weg, in 8 Min noch in der Zone (12 zog die Orte wieder zur Mitte, dev/modell/aufgaben_orte.py), 80 m zu anderen Aufgaben; Zufall unter den kürzesten (bis 80 m Umweg). [Ort, 3 Ausweichorte]
const AOMIN=100,AOSP=80;
function aoLoc(a,b,pts,c,R,av){const w=p=>b?Math.max(D(a,p),D(b,p)):D(a,p),mn=p=>b?Math.min(D(a,p),D(b,p)):D(a,p);let q=[];
  for(const [m,s] of [[AOMIN,AOSP],[60,40],[0,0]]){q=(pts||[]).filter(p=>D(c,p)<=R&&mn(p)>=m&&(av||[]).every(x=>D(x,p)>=s));if(q.length)break}
  if(!q.length)return null;q.sort((x,y)=>w(x)-w(y));const mx=msOn()?Math.max(AOMAX,w(q[0])):1/0,top=q.filter(p=>w(p)<=Math.min(w(q[0])+80,mx)).slice(0,msOn()?20:6),o=[top[Math.random()*top.length|0]];
  for(const p of q){if(o.length>3)break;if(o.every(x=>D(x,p)>=AOSP))o.push(p)}return o.map(p=>({lat:p.lat,lng:p.lng}))}
// Bis zu welchem Abstand von der Mitte ein Ort liegen darf (Zone in 8 Min, höchstens Spielende; eigener Aufgabenradius zählt weiter)
const aoR=(g,t,m)=>{const r=Math.max(40,Rad(g,Math.min(t+(m||8)*6e4,rs(g)+g.s.dur*6e4))-20);return g.s.taskR>0?Math.min(r,g.s.taskR):r};
// Ort so wählen, dass er möglichst lange in der Zone bleibt (Manuel 31.12.): von Spielende abwärts die längste Zeit, für die es einen Ort höchstens AOMAX m von beiden gibt
// (mind. 5 Min, so lange dauern 400 m zu Fuß). Gibt es keinen, den mit dem kürzesten Weg. Vergleich mit festen Minuten: dev/modell/dead_drop_dauer.py
function aoOrt(g,a,b,t,pts,av){if(!msOn())return aoLoc(a,b,pts,g.c,aoR(g,t),av);const w=l=>Math.max(D(a,l[0]),b?D(b,l[0]):0),n=l=>Math.min(D(a,l[0]),b?D(b,l[0]):1/0);let r=null,vor=0;
  for(let m=Math.max(5,Math.ceil((rs(g)+g.s.dur*6e4-t)/6e4));m>=5;m--){const R=aoR(g,t,m);if(R===vor)continue;vor=R;const l=aoLoc(a,b,pts,g.c,R,av);if(!l)continue;if(w(l)<=AOMAX&&n(l)>=AOMIN)return l;if(!r||w(l)<w(r))r=l}
  return r}
function aoLocs(g,T,a,b,t,pts,id){const av=Object.entries(T).filter(([i,k])=>i!==id&&k&&k.loc&&!k.fin&&!k.ex&&!k.pick&&!((isDd(i)||isMt(i))&&!k.a&&!k.sol)).map(e=>e[1].loc),l=aoOrt(g,a,b,t,pts,av);
  return l?{loc:l[0],alt:l.slice(1),rr:0}:{}}
function aoPlan(g,pl,t,pts){const T=g.tasks||{},out={},due=Object.keys(T).filter(i=>(isDd(i)||isMt(i))&&t>=T[i].t0&&!T[i].a&&!T[i].b&&!T[i].sol&&!T[i].fin&&!T[i].ex).sort();if(!due.length)return out;
  const had=u=>Object.values(T).some(k=>k&&(k.a===u||k.b===u)),al=Object.entries(pl).filter(([u,p])=>p.role==='hider'&&p.state==='alive'&&!p.w&&p.lat).map(([u,p])=>({u,lat:p.lat,lng:p.lng,ts:p.ts||0}));
  let fr=al.filter(x=>!aoBusy(T,x.u));const ok=fr.filter(x=>t-x.ts<12e4);if(ok.length>1)fr=ok;                       // ohne Signal nur, wenn sonst niemand da ist
  const md_=mtAb(pl)?due.filter(isMt):[],dd_=due.filter(i=>!md_.includes(i)),fa=fr;
  const fresh=fr.filter(x=>!had(x.u));if(fresh.length>=2*dd_.length)fr=fresh;                                        // wer noch keine hatte, zuerst
  const {pairs,rest}=aoPairs(fr,dd_.length),N={...T},zu=rs(g)+g.s.dur*6e4-t<24e4;
  dd_.forEach(id=>{const p=pairs.shift(),u=out[id]={};
    if(p){const l=aoLocs(g,N,p[0],p[1],t,pts,id),z=l.loc||T[id].loc,[a,b]=!z||D(p[0],z)<=D(p[1],z)?p:[p[1],p[0]];Object.assign(u,l,{a:a.u,b:b.u})}   // näherer Hider legt ab
    else if(rest.length&&(g.s.tsol||mu(g))){const x=rest.shift();Object.assign(u,aoLocs(g,N,x,null,t,pts,id),{a:x.u,sol:x.u})}
    else if(!al.length||zu)u.ex=true;else{delete out[id];return}                             // alle beschäftigt: warten, bis jemand frei wird
    N[id]=Object.assign({},T[id],u)});
  // Meetings mit Mindestabstand: allein (fester Ort) nur, wenn sonst kein Hider mehr frei läuft; sonst warten, 4 Min vor Schluss verfallen
  md_.forEach(id=>{const us=fa.filter(x=>t-x.ts<12e4&&!Object.values(out).some(u=>u.a===x.u||u.b===x.u)),p=mtPair(us,had),x=al.length===1&&fa[0]&&!Object.values(out).some(u=>u.a===fa[0].u)?fa[0]:null;let u=null;
    if(p)u=Object.assign(aoLocs(g,N,p[0],p[1],t,pts,id),{a:p[0].u,b:p[1].u});
    else if(x&&(g.s.tsol||mu(g)))u=Object.assign(aoLocs(g,N,x,null,t,pts,id),{a:x.u,sol:x.u});
    else if(!al.length||zu)u={ex:true};
    if(u){out[id]=u;N[id]=Object.assign({},T[id],u)}});
  return out}
const aoKey=()=>'aop_'+code+'_'+((G&&G.rn)||0);
let aoP=null,aoBusyQ=0;
const aoSave=p=>{aoP={k:aoKey(),p};try{Object.keys(LS).forEach(k=>{if(k.startsWith('aop_')&&k!==aoP.k)LS.removeItem(k)});LS[aoP.k]=JSON.stringify(p.map(x=>[+x.lat.toFixed(6),+x.lng.toFixed(6)]))}catch(e){}};
// Orte über die ganze Zone zur Zeit t; ohne Kartendaten Zufallspunkte
// Vorrat: 40 Orte mit 70 m Abstand ließen Lücken, in denen Paare keinen nahen Ort fanden (31.12.) → 400 mit 35 m
const aoVor=()=>msOn()?[400,35]:[40,70];
const aoPool=async(g,t)=>{const r=await mkPts(g.c,Math.max(60,Rad(g,t)-20),...aoVor(),1500);return r.real>=8?r.pts.slice(0,r.real):r.pts};
function aoPts(g,t){if(aoP&&aoP.k===aoKey())return aoP.p;try{const o=JSON.parse(LS[aoKey()]||'null');if(o&&o.length){aoP={k:aoKey(),p:o.map(x=>({lat:x[0],lng:x[1]}))};return aoP.p}}catch(e){}
  if(!aoBusyQ){aoBusyQ=1;aoPool(g,t).then(aoSave).catch(()=>{}).finally(()=>{aoBusyQ=0})}return null}   // Host hat neu geladen/gewechselt: nachladen
const hbOn=g=>g.s.hbOn!==false,HBK={live:'Live-Standort',ping:'Extra-Ping',bm:'Hider-Radar'};
// Warum ein Hider gerade nicht ortbar ist: 'imm' Schutz, 'hk' hackt, 'old' kein aktuelles Signal (> 30 s), sonst null
const locWhy=(p,t,u)=>!p||p.state!=='alive'||!p.lat?'old':(p.immUntil||0)>t?'imm':(u&&hkAct(G,u))?'hk':t-p.ts>=30000?'old':null;
const locMsg=(p,t,u)=>{const n=(p&&p.name)||'Dieser Hider',w=locWhy(p,t,u);return w==='imm'?n+' ist gerade geschützt':w==='hk'?n+' hackt gerade und ist geschützt':n+' hat gerade kein Signal'+(p&&p.ts?' (letzter Standort vor '+fmt(t-p.ts)+')':'')};
const locatable=(p,t,u)=>!!p&&p.state==='alive'&&!!p.lat&&t-p.ts<30000&&!((p.immUntil||0)>t)&&!(u&&hkAct(G,u));
const hbMine=(g,u=uid)=>(g.hb&&g.hb[u])||{};
const hbItems=(g,u=uid)=>Object.entries(hbMine(g,u)).filter(([id,i])=>i.k!=='x'&&!i.u&&!i.d);
// Vorrat voll und ein neuer Bonus wartet: vorhandene Boni gesperrt, bis getauscht oder verfallen (Manuel 25.12., Lücke: „Später“ + alten einsetzen = kein Tausch nötig)
function hbBlk(g,t){return hbItems(g).length>=((g.s&&g.s.hbN)||2)&&hbTokens(g,t).length>0}
function hbTokens(g,t){const o=[],R0=rs(g),mine=hbMine(g);
  Object.entries(g.catches||{}).forEach(([h,c])=>{const q=P()[h];if(c.hunter===uid&&c.status==='done'&&q&&(q.state==='caught'||q.zt)&&!mine[h])o.push({id:h,base:c.t,lbl:'Fang: '+esc(q.name)})});
  if((g.s.hbT||0)>0&&t>=R0+g.s.hbT*6e4&&!mine.time&&!(zmb(g)&&zEarly(g)&&(P()[uid]||{}).zt>R0+g.s.hbT*6e4))o.push({id:'time',base:R0+g.s.hbT*6e4,lbl:'Zeitbonus'});
  return o}
function myTk(g,t){const T=g.tasks||{},o=[];['sh','ev'].forEach(id=>{if(tv(g,id,t))o.push(id)});
  Object.keys(T).filter(i=>isDd(i)||isMt(i)).sort().forEach(id=>{const k=T[id];if(t<k.t0)return;
    if(k.a!==uid&&k.b!==uid)return;o.push(id+(k.a===uid?'a':'b'));
    if(k.ex)o.push(id+'x');else if(k.sol===uid)o.push(id+'s');
    if(k.cmp&&!k.ex&&!k.fin&&!k.pick&&(k.sol===uid||(!k.sol&&k.b===uid)))o.push(id+'c')});
  return o}
// Verratene Aufgabenorte (für Hunter): Partner gefangen, Aufgabe noch offen
const cmpIds=(g,t)=>Object.keys(g.tasks||{}).filter(i=>(isDd(i)||isMt(i))&&g.tasks[i].cmp&&g.tasks[i].loc&&t>=g.tasks[i].t0&&!g.tasks[i].fin&&!g.tasks[i].ex&&!g.tasks[i].pick).sort();
let lastCT=null;
const tkMsg=x=>/c$/.test(x)?(x[0]==='m'?'Meeting':'Dead Drop')+' kompromittiert: Die '+HNP(G)+' kennen jetzt den Ort':x==='sh'?'Neue Aufgabe: Safehouse':x==='ev'?'Evakuierung: Erreiche den Zielort!':/x$/.test(x)?(x[0]==='m'?'Meeting':'Dead Drop')+' verfallen: kein Partner':/s$/.test(x)?(x[0]==='m'?'Meeting':'Dead Drop')+': Du musst allein ran':'Neue Aufgabe: '+(x[0]==='m'?'Meeting':'Dead Drop');
const tv=(g,id,t)=>{const k=g.tasks&&g.tasks[id];return !!k&&t>=k.t0};
const rankOf=(inn,u)=>{const a=Object.entries(inn||{}).sort((x,y)=>x[1].t-y[1].t||(x[0]<y[0]?-1:1));return a.findIndex(e=>e[0]===u)+1};
// Radar (Konzept: claude/KONZEPT_Bewegungsmelder.md): Radius/Dauer (0 = auto), Dead-Drop-Verteilung per Hash aus code+rn+id (alle Geräte gleich, ohne DB)
const sbV=s=>s.sbT>0?s.sbT:60; // Satellitenbild-Dauer in s
const bmRv=s=>s.bmR>0?s.bmR:Math.max(40,Math.round(.2*(s.r0||500)/5)*5),bmTv=s=>s.bmT>0?s.bmT:(s.ping||120);
const ddBm=(g,id)=>{const s=(g.code||code)+':'+(g.rn||0)+':'+id;let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))%9973;return h%2===1};
const solRw=g=>!!g.s.tsol&&bonOn(g); // allein erledigte Aufgabe bringt die Belohnung (nur mit Schalter)
const cmpTx=g=>'<b class=cmpt>Kompromittiert:</b> Die '+HNP(g)+' kennen den Ort und können dort auf dich warten.';
const solTx=(g,k)=>(k.cmp?cmpTx(g)+' ':'')+(k.a&&k.b?'Dein Partner fällt aus.':'Kein Partner frei. Die '+HNP(g)+' kennen den Ort nicht.')+' Erledige den Auftrag allein am markierten Ort'+(solRw(g)?'':' (ohne Belohnung)')+'.',solSb=(g,k)=>(k.cmp?'Kompromittiert · '+HNP(g)+' kennen den Ort':k.a&&k.b?'Partner fällt aus':'Kein Partner frei')+(solRw(g)?'':' · ohne Belohnung');
const ITN=i=>i.type==='radar'?'Satellitenbild':i.type==='bm'?'Hunter-Radar':'Immunität '+fmt((i.sec||0)*1000);
function myItems(g,u=uid){const r=rankOf(g.tasks&&g.tasks.sh&&g.tasks.sh.in,u),im=g.s.imm||120,o=[];
  if(r===1)o.push({id:'sh',type:'imm',sec:im});else if(r===2)o.push({id:'sh',type:'imm',sec:Math.round(im/2)});
  if(bonOn(g))Object.entries(g.tasks||{}).forEach(([id,k])=>{if(!isDd(id))return;
    if(k.sol){if(k.sol===u&&k.fin&&solRw(g))o.push({id:id+(k.a===u?'a':'b'),type:(k.a===u)===ddBm(g,id)?'bm':'radar'});return}
    const aBm=ddBm(g,id); // versiegeltes Dossier: A bekommt per Zufall (Hash) einen der beiden Boni, B den anderen
    if(k.dep&&k.dep.u===u)o.push({id:id+'a',type:aBm?'bm':'radar'});
    if(k.pick&&k.pick.u===u)o.push({id:id+'b',type:aBm?'radar':'bm'})});
  if(bonOn(g))Object.entries(g.tasks||{}).forEach(([id,k])=>{if(!isMt(id)||!k.fin)return;if(k.sol){if(k.sol===u&&solRw(g))o.push({id:id+'m',type:ddBm(g,id)?'bm':'radar'});return}const c=k.p&&k.p[u]&&k.p[u].c;
    if(c==='bm')o.push({id:id+'m',type:'bm'});else if(c==='imm')o.push({id:id+'m',type:'imm',sec:g.s.imm||120});else if(c==='rad')o.push({id:id+'m',type:'radar'})});
  return o}
function ovPts(j,c,R){const o=[];((j&&j.elements)||[]).forEach(e=>{
  if(e.geometry)e.geometry.forEach(n=>o.push({lat:n.lat,lng:n.lon}));
  else if(e.center)o.push({lat:e.center.lat,lng:e.center.lon})});
  return o.filter(p=>D(c,p)<=R)}
function pickSpaced(a,n,d){const r=a.slice();for(let i=r.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[r[i],r[j]]=[r[j],r[i]]}
  const o=[];for(const p of r){if(o.every(q=>D(p,q)>=d))o.push(p);if(o.length>=n)break}return o}
function randPts(c,R,n,d,have){const o=(have||[]).slice(),out=[];let k=0;
  while(out.length<n&&k++<800){const a=Math.random()*6.2832,r=R*Math.sqrt(Math.random()),
    p={lat:c.lat+r*Math.cos(a)/111320,lng:c.lng+r*Math.sin(a)/(111320*Math.cos(c.lat*Math.PI/180))};
    if(o.every(q=>D(p,q)>=d)){o.push(p);out.push(p)}}return out}
let ovErr='';
function tilePts(c,R){try{const gm=vt&&vt.getMaplibreMap&&vt.getMaplibreMap();if(!gm)return null;
  const S=gm.getStyle().sources,src=Object.keys(S).find(k=>S[k].type==='vector');if(!src)return null;
  const minor={},major={},put=(o,x,y)=>{const p={lat:y,lng:x};if(D(c,p)<=R)o[x.toFixed(5)+','+y.toFixed(5)]=p},
    walk=(a,o)=>{if(typeof a[0]==='number')put(o,a[0],a[1]);else a.forEach(z=>walk(z,o))};
  gm.querySourceFeatures(src,{sourceLayer:'transportation'}).forEach(f=>{const k=f.properties&&f.properties.class||'';
    if(/motorway|trunk|rail|ferry|aerialway|transit|bus_guideway|raceway|construction|proposed/.test(k)||!f.geometry)return;
    walk(f.geometry.coordinates,/^(primary|secondary)/.test(k)?major:minor)});
  gm.querySourceFeatures(src,{sourceLayer:'park'}).forEach(f=>{if(f.geometry)walk(f.geometry.coordinates,minor)});
  return{minor:Object.values(minor),major:Object.values(major)}}catch(e){ovErr=String(e).slice(0,30);return null}}
async function ovPost(q){const hs=['https://overpass-api.de/api/interpreter','https://overpass.private.coffee/api/interpreter','https://overpass.kumi.systems/api/interpreter'],acs=[];
  const run=h=>new Promise((res,rej)=>{const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),10000);acs.push(ac);
    fetch(h,{method:'POST',body:'data='+encodeURIComponent(q),headers:{'Content-Type':'application/x-www-form-urlencoded'},signal:ac.signal})
      .then(r=>{clearTimeout(tm);if(!r.ok){ovErr='HTTP '+r.status;throw 0}return r.json()}).then(res).catch(e=>{clearTimeout(tm);if(e)ovErr=String(e.name||e).slice(0,20);rej()})});
  try{const r=await Promise.any(hs.map(run));acs.forEach(a=>{try{a.abort()}catch(e){}});return r}catch(e){return null}}
async function mkPts(c,R,n,d0,lim){const d=d0||Math.max(40,Math.min(120,R/5)),A=`(around:${Math.round(R)},${c.lat},${c.lng})`;
  const j1=await ovPost(`[out:json][timeout:20];way${A}["highway"]["highway"!~"^(motorway|motorway_link|trunk|trunk_link|construction|proposed|raceway|bus_guideway|primary|primary_link|secondary|secondary_link)$"]["access"!~"^(private|no)$"];out geom ${lim||600};way${A}["leisure"~"^(park|playground|garden)$"];out center 100;`);
  let sel=pickSpaced(ovPts(j1,c,R),n,d);
  if(j1&&sel.length<n){const x=ovPts(await ovPost(`[out:json][timeout:20];way${A}["highway"~"^(primary|primary_link|secondary|secondary_link)$"]["access"!~"^(private|no)$"];out geom 500;`),c,R).filter(p=>sel.every(q=>D(p,q)>=d));
    sel=sel.concat(pickSpaced(x,n-sel.length,d))}
  let tl=false;
  if(!j1&&sel.length<n){const T=tilePts(c,R);if(T){sel=pickSpaced(T.minor,n,d);if(sel.length<n)sel=sel.concat(pickSpaced(T.major.filter(p=>sel.every(q=>D(p,q)>=d)),n-sel.length,d));tl=sel.length>0}}
  let fb=false;const real=sel.length;if(sel.length<n){sel=sel.concat(randPts(c,R,n-sel.length,d,sel));fb=true}
  return{pts:sel,fb,net:!j1&&!tl,tl,real,n,err:ovErr}}
// </helpers>

