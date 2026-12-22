// Prüft das Schreibprotokoll einer Generalprobe (dev/out/probe_<szenario>_writes.jsonl) gegen database.rules.json (targaryen).
// Aufruf: node dev/pruefung/regeln_probe.js <rules.json> <writes.jsonl>   (targaryen liegt in dev/rules/node_modules)
// Jeder Schreibvorgang wird mit der uid seines Browsers und seiner Zeit geprüft; abgelehnte werden trotzdem übernommen
// (wie in der Generalprobe), damit der Stand gleich bleibt. Ausgabe: abgelehnte Arten mit Anzahl und Beispiel.
const path=require('path'),fs=require('fs');
const t=require(path.join(__dirname,'..','rules','node_modules','targaryen'));
const [,,rf,wf]=process.argv;const rules=JSON.parse(fs.readFileSync(rf,'utf8'));
const W=fs.readFileSync(wf,'utf8').trim().split('\n').map(l=>JSON.parse(l));
const clean=o=>{if(o===null||typeof o!=='object')return o;if(Array.isArray(o))o=Object.assign({},o);const r={};for(const k in o){const v=clean(o[k]);if(v!==null&&v!==undefined&&!(typeof v==='object'&&!Object.keys(v).length))r[k]=v}return Object.keys(r).length?r:null};
let S={};
const setp=(p,v)=>{const ks=p.split('/').filter(Boolean);if(!ks.length){S=v||{};return}let o=S;for(const k of ks.slice(0,-1)){if(typeof o[k]!=='object'||o[k]===null)o[k]={};o=o[k]}
  if(v===null||v===undefined)delete o[ks[ks.length-1]];else o[ks[ks.length-1]]=JSON.parse(JSON.stringify(v))};
const apply=(op,p,v)=>{if(op==='update'){for(const k in v||{})setp(p+'/'+k,v[k])}else setp(p,op==='remove'?null:v)};
let db=null,n=0,bad=0;const seen=new Map();
const norm=s=>s.replace(/u\d\d/g,'$U').replace(/-[A-Za-z0-9_-]{15,}/g,'$PUSH').replace(/\/[A-Z0-9]{6}(?=\/|$)/,'/$CODE').replace(/\/1\d{12}(?=\/|$)/g,'/$T');
for(const [uid,op,p0,v,now] of W){const p='/'+p0.replace(/^\/+/,'');if(p.startsWith('/.info'))continue;n++;
  if(!db)db=t.database(rules,clean(S)||{},now);
  let res;try{const d=db.as({uid});res=op==="update"?d.update(p,v||{},{now}):d.write(p,op==="remove"?null:v,{now})}catch(e){res={allowed:false,info:'EXC '+e.message}}
  const has=q=>{let o=S;for(const k of q.split('/').filter(Boolean)){if(!o||typeof o!=='object'||!(k in o))return false;o=o[k]}return o!==undefined};
  const race=op==='update'?Object.keys(v||{}).some(k=>has(p+'/'+k)):op==='set'&&has(p);   // Ziel schon belegt: meist „erstes Schreiben gewinnt“
  apply(op,p,v);
  if(res.allowed)db=res.newDatabase;else{db=null;bad++;
    const key=(race?'[Ziel schon belegt] ':'')+op+' '+norm(p)+(op==='update'?' {'+Object.keys(v||{}).map(norm).sort().join(',')+'}':'');
    if(!seen.has(key))seen.set(key,{c:0,uid,v,info:res.info});seen.get(key).c++}}
console.log('Schreibvorgänge:',n,'· abgelehnt:',bad);
for(const [k,x] of seen){console.log('\n### '+k+'  ×'+x.c+'  ('+x.uid+')');console.log('  Wert:',JSON.stringify(x.v).slice(0,240));
  console.log(String(x.info).split('\n').filter(l=>/=> false|No \.write|\.validate|EXC|denied/i.test(l)).slice(0,6).map(l=>'  '+l.trim()).join('\n'))}
process.exitCode=bad?1:0;
