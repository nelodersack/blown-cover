// §STATISTIK Runden-Statistik fürs Balancing (17.12., Manuel): anonyme Zusammenfassung jeder Runde in stats/<code>/<startAt>.
// r = Runde (Besetzung, Einstellungen, Ergebnis, Fangminuten; schreibt der Host sofort, sonst der erste Client nach 20 s; nur einmal),
// p/<push> = je Spieler sein eigener Block (Rolle, Fangminute, gelaufene Meter, Sekunden außerhalb der Zone / ohne GPS).
// Keine Namen, keine Orte, keine UIDs. Schalter s.st (Standard an, Technik). Alles wird gespeichert und markiert (test, ab = vom Host beendet),
// gefiltert wird erst bei der Auswertung (dev/modell/runden.py). Abruf für alle: blowncover.app/?statistik (stPage).
const ST={k:null,m:0,last:null,o:0,gp:0,n:0};
const stOn=g=>!!(g&&g.s)&&g.s.st!==false,stKey=g=>g&&g.startAt?String(g.startAt):null;
const SK=['sa','tm','cv','mu','ev','sb','r0','rMin','shrink','step','head','ping','imm','ot','pen','ddN','mtN','shOn','hk','fs','fsR','fsT','hbOn','hbN','hbC','hbL','hbT','bon','tsol','dq','hp','inf','infN','zT','zR','zP','zC','tN','tS','rnd','rH','bmR','bmT','sbT','taskR','evT'];
// Technik-Zähler je Spieler (17.12.): verworfene GPS-Sprünge (j) und fehlgeschlagene Schreibvorgänge (wf) – zeigen in der Auswertung,
// welche Runden technisch gestört waren (dann gezielt mit Analyse-Protokoll nachspielen); nur während einer laufenden Runde
function stCnt(q){try{if(G&&G.status==='running'&&stOn(G)&&G.startAt){if(ST.k!==stKey(G))stLoad(stKey(G));ST[q]=(ST[q]||0)+1}}catch(e){}}
function stLoad(k){ST.k=k;ST.m=0;ST.last=null;ST.o=0;ST.gp=0;ST.n=0;ST.j=0;ST.wf=0;try{const v=JSON.parse(LS.getItem('stm_'+code+'_'+k)||'null');if(v)Object.assign(ST,v,{last:null})}catch(e){}}
function stTick(g,t,m){if(!stOn(g)||g.status!=='running'||!isPl(m)||!g.startAt||t<g.startAt)return;const k=stKey(g);if(ST.k!==k)stLoad(k);
  if(m.state!=='alive'&&!m.zt)return;
  if(pos&&Date.now()-lastFix<10000){if(ST.last){const d=D(pos,ST.last);if(d>=5){if(d<60)ST.m+=d;ST.last={lat:pos.lat,lng:pos.lng}}}else ST.last={lat:pos.lat,lng:pos.lng};
    if(g.c&&t>=rs(g)&&D(pos,g.c)>Rad(g,t))ST.o++}else ST.gp++;
  if(++ST.n%15===0)try{LS.setItem('stm_'+code+'_'+k,JSON.stringify({m:ST.m,o:ST.o,gp:ST.gp,n:ST.n,j:ST.j,wf:ST.wf}))}catch(e){}}
// Ursprüngliche Besetzung (Zombie: verwandelte Hider zählen als Hider) und Einstellungen, die das Balancing ergeben hätte (Stufe 0–4, sonst −1)
function stRound(g,endT){const pl=Object.values(g.players||{}).filter(isPl),R0=rs(g),s=g.s||{},hu=pl.filter(p=>p.role==='hunter'&&!p.zt),hi=pl.filter(p=>p.role==='hider'||p.zt);
  const H=hu.length,X=hi.length,mi=v=>Math.round(v/6e3)/10,d=new Date(g.startAt),z=n=>String(n).padStart(2,'0');
  const c=hi.map(p=>p.zt?p.zt:p.state==='caught'?p.sT:null).filter(v=>v).map(v=>mi(v-R0)).sort((a,b)=>a-b);
  let bal=-1;if(H&&X)for(let k=0;k<5&&bal<0;k++){const o=balCalc(s,H,X,k,1).o;if(Object.keys(o).every(q=>s[q]===o[q]))bal=k}
  const ss={};SK.forEach(q=>{if(s[q]!==undefined&&s[q]!==null)ss[q]=s[q]});
  const r={v:1,d:d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate()),hr:d.getHours(),mode:md(g),dur:s.dur||0,pl:mi(endT-R0),H,X,s:ss,bal,w:g.winner||'host',
    fr:hi.filter(p=>p.state==='alive'||p.state==='safe').length,c,ab:g.winner==='host'?1:0,test:TEST?1:0};
  if(bty(g)){const n=tmN(g),a=[];for(let i=1;i<=n;i++)a.push(hu.filter(p=>p.tm===i).length);r.ts=a;
    const tr=tmRank(g);if(tr&&tr.length)r.tf=tr.slice().sort((a,b)=>a.n-b.n).map(x=>x.f||0)}
  if(G&&G.host===uid&&ui.balK!=null)r.k=ui.balK;
  return r}
function stMe(g,R0){const m=(g.players||{})[uid]||{},k=stKey(g);if(ST.k!==k)stLoad(k);
  const p={r:m.zt||m.role==='hider'?'x':'h',m:Math.round(ST.m),o:ST.o,g:ST.gp,j:ST.j||0,wf:ST.wf||0,a:NB?1:0,i:/iPhone|iPad/.test(navigator.userAgent)?1:0};
  if(m.zt)p.z=1;if(m.tm)p.tm=m.tm;const ct=m.zt||(m.state==='caught'?m.sT:0);if(ct)p.c=Math.round((ct-R0)/6e3)/10;return p}
function statEnd(){const g=G;if(!g||g.status!=='over'||!stOn(g)||!g.startAt||!isPl(P()[uid]))return;const k=stKey(g),f='stw_'+code+'_'+k;
  try{if(LS.getItem(f))return;LS.setItem(f,'1')}catch(e){}
  const c0=code,snap=JSON.parse(JSON.stringify(g)),endT=now(),base=`stats/${c0}/${k}`;
  try{db.ref(base+'/p').push(stMe(snap,rs(snap))).catch(()=>{})}catch(e){}
  const wr=()=>db.ref(base+'/r').once('value').then(sn=>{if(!sn.val())return db.ref(base+'/r').set(stRound(snap,endT))}).catch(()=>{});
  if(snap.host===uid)wr();else setTimeout(wr,20000)}
// Abruf: blowncover.app/?statistik → alle Runden als eine JSON-Datei (für Manuel bzw. Claude zur Auswertung)
async function stPage(){let v={};try{v=(await db.ref('stats').once('value')).val()||{}}catch(e){return msg('fehler','Statistik nicht erreichbar','f')}
  let n=0,cnt={};Object.values(v).forEach(c=>Object.values(c||{}).forEach(x=>{if(x&&x.r){n++;const m=x.r.mode||'?';cnt[m]=(cnt[m]||0)+1}}));
  const MN={survive:'Untertauchen',mission:'Mission',zombie:'Zombie',bounty:'Kopfgeld'};
  if(!(await dlg({t:'Runden-Statistik',x:n?`${n} Runde${n>1?'n':''} gespeichert: `+Object.entries(cnt).map(([m,c])=>c+' '+(MN[m]||m)).join(', ')+'. Die Datei enthält keine Namen und keine Orte.':'Noch keine Runden gespeichert.',ok:n?'Herunterladen':null,no:'Schließen'}))||!n)return;
  const d=new Date(),z=x=>String(x).padStart(2,'0'),a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify({format:'blown-cover-statistik',v:1,at:d.toISOString(),stats:v})],{type:'application/json'}));
  a.download=`blowncover_statistik_${d.getFullYear()}${z(d.getMonth()+1)}${z(d.getDate())}.json`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000)}

