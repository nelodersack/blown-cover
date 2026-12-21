// Umbau-Analyse (KONZEPT_Umbau.md, Schritt 1): liest den App-Code (index.html mit eingebettetem Skript ODER die Quelldateien js/*.js in
// der Reihenfolge aus dev/umbau/reihenfolge.json), zerlegt ihn in Abschnitte (§-Marken am Zeilenanfang) und ermittelt mit acorn:
//   - globale Namen je Abschnitt (function, const/let/var, class auf oberster Ebene) und doppelt definierte Namen
//   - wer welche globalen Namen aus welchem Abschnitt nutzt (auch in Texten wie onclick="draw()")
//   - ungenutzte globale Namen (auch nicht in index.html-Gerüst, CSS-Texten oder Tests)
//   - Ladereihenfolge-Gefahr: Code, der beim Laden sofort läuft und eine function aus einem SPÄTEREN Abschnitt/Datei aufruft
//     (innerhalb eines Skripts gehoben, über Dateigrenzen nicht)
// Aufruf: node dev/umbau/analyse.js [--json ausgabe.json] [--gruppen dev/umbau/gruppen.json]
// acorn: cd dev/umbau && npm i --no-save acorn acorn-walk
const fs=require('fs'),path=require('path'),acorn=require('./node_modules/acorn'),walk=require('./node_modules/acorn-walk');
const ROOT=path.resolve(__dirname,'..','..');
const arg=k=>{const i=process.argv.indexOf(k);return i>0?process.argv[i+1]:null};
const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
// Quelle: eingebettet oder Dateien
let parts=[];   // {file, text}
const inl=html.match(/<script>([\s\S]*?)<\/script>/g)||[];
const big=inl.map(s=>s.slice(8,-9)).sort((a,b)=>b.length-a.length)[0];
if(big&&big.length>100000)parts=[{file:'index.html',text:big}];
else for(const f of JSON.parse(fs.readFileSync(path.join(__dirname,'reihenfolge.json'),'utf8')).js)parts.push({file:f,text:fs.readFileSync(path.join(ROOT,f),'utf8')});
const src=parts.map(p=>p.text).join('\n');
// Zeilen → Datei
const fileAt=[];{let ln=1;for(const p of parts){const n=p.text.split('\n').length;for(let i=0;i<n;i++)fileAt[ln+i]=p.file;ln+=n}}
// Abschnitte: // §NAME am Zeilenanfang
const lines=src.split('\n'),secs=[];
lines.forEach((l,i)=>{const m=l.match(/^\/\/ §([A-Z0-9][A-Z0-9-]*)/);if(m)secs.push({name:m[1],line:i+1})});
if(!secs.length||secs[0].line>1)secs.unshift({name:'(Anfang)',line:1});
secs.forEach((s,k)=>{s.end=k+1<secs.length?secs[k+1].line-1:lines.length;s.kb=Math.round(lines.slice(s.line-1,s.end).join('\n').length/1024)});
const secAt=ln=>{let r=secs[0];for(const s of secs)if(s.line<=ln)r=s;return r.name};
// Gruppen (Simulation einer Aufteilung): {"datei": ["ABSCHNITT", ...]}
let grp=null;const g=arg('--gruppen');if(g){grp={};const G=JSON.parse(fs.readFileSync(g,'utf8'));Object.entries(G.js||G).forEach(([f,ss],i)=>ss.forEach(s=>grp[s]={f,i}))}
const unitAt=ln=>grp?(grp[secAt(ln)]||{f:'?',i:-1}):{f:fileAt[ln],i:parts.findIndex(p=>p.file===fileAt[ln])};
const ast=acorn.parse(src,{ecmaVersion:'latest',sourceType:'script',locations:true,allowHashBang:true});
// globale Namen
const defs={},dup=[];
const addDef=(name,node,kind)=>{const d={name,kind,line:node.loc.start.line,sec:secAt(node.loc.start.line)};(defs[name]=defs[name]||[]).push(d)};
const patNames=(p,out)=>{if(!p)return out;if(p.type==='Identifier')out.push(p);else if(p.type==='ObjectPattern')p.properties.forEach(q=>patNames(q.value||q.argument,out));else if(p.type==='ArrayPattern')p.elements.forEach(q=>patNames(q,out));else if(p.type==='AssignmentPattern')patNames(p.left,out);else if(p.type==='RestElement')patNames(p.argument,out);return out};
for(const st of ast.body){
  if(st.type==='FunctionDeclaration')addDef(st.id.name,st,'function');
  else if(st.type==='ClassDeclaration')addDef(st.id.name,st,'class');
  else if(st.type==='VariableDeclaration')st.declarations.forEach(d=>patNames(d.id,[]).forEach(id=>addDef(id.name,d,st.kind)));}
for(const [n,ds] of Object.entries(defs))if(ds.length>1)dup.push({name:n,at:ds.map(d=>d.sec+':'+d.line+' '+d.kind)});
// Verweise: Identifier im Code + Namen in Texten (Vorlagen, onclick="…")
const refs={};   // name -> [{sec,line}]
const addRef=(name,line)=>{if(!defs[name])return;(refs[name]=refs[name]||[]).push({sec:secAt(line),line})};
const declIds=new Set();
for(const st of ast.body){if(st.type==='FunctionDeclaration'||st.type==='ClassDeclaration')declIds.add(st.id);if(st.type==='VariableDeclaration')st.declarations.forEach(d=>patNames(d.id,[]).forEach(i=>declIds.add(i)))}
walk.full(ast,n=>{if(n.type==='Identifier'&&!declIds.has(n))addRef(n.name,n.loc.start.line);
  if((n.type==='Literal'&&typeof n.value==='string')||n.type==='TemplateElement'){const t=n.type==='Literal'?n.value:n.value.raw;for(const m of t.matchAll(/[A-Za-z_$][\w$]*/g))addRef(m[0],n.loc.start.line)}});
// ausserhalb des Skripts: Gerüst (HTML/CSS in index.html bzw. css/*), Tests, Werkzeuge
const outside={};
const scanText=(t,lab)=>{for(const m of t.matchAll(/[A-Za-z_$][\w$]*/g))if(defs[m[0]])(outside[m[0]]=outside[m[0]]||new Set()).add(lab)};
scanText(html.replace(big||'',''),'html');
const testDir=path.join(ROOT,'dev','tests');for(const f of fs.readdirSync(testDir))if(f.endsWith('.py'))scanText(fs.readFileSync(path.join(testDir,f),'utf8'),'tests');
for(const f of ['design/ansicht.py','harness.py'])try{scanText(fs.readFileSync(path.join(ROOT,'dev',f),'utf8'),'tests')}catch(e){}
// Ladereihenfolge: was beim Laden sofort läuft (oberste Ebene, ohne Funktionsrümpfe; IIFE-Rümpfe zählen mit)
const hazards=[];const fnDef=n=>defs[n]&&defs[n].some(d=>d.kind==='function');
const immediate=(node,cb)=>{walk.recursive(node,null,{Function(f,st,c){},
  CallExpression(n,st,c){if(n.callee.type==='FunctionExpression'||n.callee.type==='ArrowFunctionExpression'){const b=n.callee.body;c(b,st)}else c(n.callee,st);n.arguments.forEach(a=>{if(a.type!=='FunctionExpression'&&a.type!=='ArrowFunctionExpression')c(a,st)})},
  Identifier(n){cb(n)}})};
for(const st of ast.body){if(st.type==='FunctionDeclaration'||st.type==='ClassDeclaration')continue;
  const here=unitAt(st.loc.start.line);
  immediate(st,id=>{if(!fnDef(id.name)||declIds.has(id))return;const d=defs[id.name].find(x=>x.kind==='function'),there=unitAt(d.line);
    if(there.i>here.i)hazards.push({name:id.name,use:secAt(id.loc.start.line)+':'+id.loc.start.line+' ('+here.f+')',def:d.sec+':'+d.line+' ('+there.f+')'})})}
// Rückrufe, die beim Laden angemeldet werden (Timer, Promise, Ereignisse) und eine function aus einer SPÄTEREN Datei nutzen:
// zwischen zwei Skript-Dateien laufen Mikroaufgaben (Promise.then) und ggf. Timer – dann gäbe es den Namen noch nicht.
const cbHaz=[];
const cbScan=(node,here,lab)=>walk.full(node,id=>{if(id.type!=='Identifier'||!fnDef(id.name))return;const d=defs[id.name].find(x=>x.kind==='function'),there=unitAt(d.line);
  if(there.i>here.i)cbHaz.push({name:id.name,via:lab,use:secAt(id.loc.start.line)+':'+id.loc.start.line+' ('+here.f+')',def:d.sec+':'+d.line+' ('+there.f+')'})});
for(const st of ast.body){if(st.type==='FunctionDeclaration'||st.type==='ClassDeclaration')continue;const here=unitAt(st.loc.start.line);
  walk.recursive(st,null,{Function(f,s,c){},CallExpression(n,s,c){const fe=a=>a.type==='FunctionExpression'||a.type==='ArrowFunctionExpression';
    const lab=(n.callee.type==='MemberExpression'&&n.callee.property.name)||(n.callee.type==='Identifier'&&n.callee.name)||'?';
    if(fe(n.callee))c(n.callee.body,s);else c(n.callee,s);n.arguments.forEach(a=>{if(fe(a))cbScan(a.body,here,lab+'('+(n.arguments[0]&&n.arguments[0].type==='Literal'?n.arguments[0].value:'')+')');else c(a,s)})}})}
// Bericht
const bySec={};for(const s of secs)bySec[s.name]=Object.assign({},s,{defs:0,out:{},inn:{}});
for(const ds of Object.values(defs))for(const d of ds)bySec[d.sec]&&bySec[d.sec].defs++;
for(const [n,rs] of Object.entries(refs)){const home=defs[n][defs[n].length-1].sec;for(const r of rs)if(r.sec!==home){bySec[r.sec].out[home]=(bySec[r.sec].out[home]||0)+1;bySec[home].inn[r.sec]=(bySec[home].inn[r.sec]||0)+1}}
const unused=Object.keys(defs).filter(n=>!(refs[n]||[]).length&&!outside[n]).map(n=>defs[n][0].sec+':'+n);
const testOnly=Object.keys(defs).filter(n=>!(refs[n]||[]).length&&outside[n]&&!outside[n].has('html')).map(n=>defs[n][0].sec+':'+n);
const R={dateien:parts.map(p=>p.file),abschnitte:secs.map(s=>({name:s.name,zeile:s.line,kb:s.kb,namen:bySec[s.name].defs,nutzt:bySec[s.name].out,genutzt_von:bySec[s.name].inn})),
  doppelt:dup,ungenutzt:unused,nur_tests:testOnly,ladereihenfolge:hazards,globale_namen:Object.keys(defs).length};
const o=arg('--json');if(o)fs.writeFileSync(o,JSON.stringify(R,null,1));
console.log(`Quelle: ${parts.map(p=>p.file).join(', ')} · ${lines.length} Zeilen · ${secs.length} Abschnitte · ${R.globale_namen} globale Namen`);
console.log(`Doppelt definiert: ${dup.length}`);dup.forEach(d=>console.log('  '+d.name+' → '+d.at.join(' | ')));
console.log(`Ungenutzt (weder App noch Tests): ${unused.length}`);if(unused.length)console.log('  '+unused.join(', '));
console.log(`Nur von Tests genutzt: ${testOnly.length}`);
console.log(`Ladereihenfolge-Gefahren${grp?' (für '+g+')':''}: ${hazards.length}`);hazards.forEach(h=>console.log('  '+h.name+': benutzt '+h.use+', definiert '+h.def));
console.log(`Rückrufe beim Laden mit späteren Namen: ${cbHaz.length}`);cbHaz.forEach(h=>console.log('  '+h.via+' → '+h.name+': '+h.use+', definiert '+h.def));
R.rueckrufe=cbHaz;if(o)fs.writeFileSync(o,JSON.stringify(R,null,1));
