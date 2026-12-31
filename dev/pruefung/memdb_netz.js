// Firebase-Ersatz für mehrere Browser (Generalprobe, dev/pruefung/generalprobe.py): wie dev/memdb.js, aber
// - alle Seiten teilen eine Datenbank: Schreibvorgänge wirken sofort lokal und gehen über __drain() an Python,
//   das sie in die Hauptdatenbank schreibt und mit __apply(ops) an alle Seiten verteilt (wie Firebase: lokal sofort, andere kurz später)
// - beim (Neu-)Laden holt sich die Seite den ganzen Stand über die Bindung __dbHole()
// - 'value'-Listener feuern nur bei echter Änderung, child_added mit limitToLast für alle Pfade (wie Firebase)
// - signInAnonymously liefert window.__UID; .info/connected = true (bzw. __OFFLINE)
(()=>{
let T={};window.__T=T;const L=[];let Q=[];let ready=false,readyRes;const readyP=new Promise(r=>readyRes=r);
const getp=p=>{let o=T;for(const k of p.split('/').filter(Boolean)){if(o==null||typeof o!=='object')return null;o=o[k]}return o===undefined?null:o};
const setp=(p,v)=>{const ks=p.split('/').filter(Boolean);if(!ks.length){if(v&&typeof v==='object'){for(const k in T)delete T[k];Object.assign(T,JSON.parse(JSON.stringify(v)))}return}
  let o=T;for(let i=0;i<ks.length-1;i++){if(o[ks[i]]==null||typeof o[ks[i]]!=='object')o[ks[i]]={};o=o[ks[i]]}
  const l=ks[ks.length-1];if(v===null||v===undefined)delete o[l];else o[l]=JSON.parse(JSON.stringify(v));
  for(let n=ks.length-1;n>0;n--){const par=getp(ks.slice(0,n).join('/'));if(par&&typeof par==='object'&&!Object.keys(par).length){let q=T;const kk=ks.slice(0,n);for(let i=0;i<kk.length-1;i++)q=q[kk[i]];delete q[kk[kk.length-1]]}else break}};
const snap=(v,k)=>({val:()=>v==null?null:JSON.parse(JSON.stringify(v)),exists:()=>v!=null,key:k===undefined?null:k,
  forEach(f){if(v&&typeof v==='object')for(const kk of Object.keys(v).sort())if(f(snap(v[kk],kk))===true)return true;return false}});
const run=()=>{if(!ready)return;for(const l of L.slice())try{l.run()}catch(e){console.error('ls',e)}};
let pend=0;const notify=()=>{if(pend)return;pend=1;setTimeout(()=>{pend=0;run()},0)};window.notify=notify;
const info=()=>({connected:!window.__OFFLINE,serverTimeOffset:0});
const loc=(op,p,v)=>{if(op==='update'){for(const [k,x] of Object.entries(v||{}))setp(p+'/'+k,x)}else setp(p,op==='remove'?null:v)};
// Bestätigung wie bei Firebase: erst, wenn der Vorgang beim Server war und verteilt wurde (offline also gar nicht)
let W1=[],W2=[];const W=(op,p,v)=>{loc(op,p,v);Q.push([op,p,v===undefined?null:v,Date.now()]);notify();return new Promise(r=>W1.push(r))};
window.__drain=()=>{if(window.__OFFLINE)return '[]';const q=Q;Q=[];W2=W2.concat(W1);W1=[];return JSON.stringify(q)};
window.__apply=s=>{if(window.__OFFLINE)return;const ops=typeof s==='string'?JSON.parse(s):s;for(const [op,p,v] of ops)loc(op,p,v);T['.info']=info();notify();const w=W2;W2=[];w.forEach(r=>r())};
window.__full=s=>{const v=JSON.parse(s)||{};for(const k in T)delete T[k];Object.assign(T,v);T['.info']=info();notify()};
window.__setOffline=o=>{window.__OFFLINE=!!o;T['.info']=info();notify()};
const key=()=>'-N'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const R=p=>{p=(p||'').replace(/^\/+|\/+$/g,'');return {key:p.split('/').pop()||null,
  set:v=>W('set',p,v),update:u=>W('update',p,u),remove:()=>W('remove',p,null),
  get:()=>readyP.then(()=>snap(getp(p),p.split('/').pop())),once:(e,cb)=>readyP.then(()=>{const s=snap(getp(p),p.split('/').pop());if(typeof cb==='function')cb(s);return s}),
  on(e,cb,err){let l;if(e==='value'){l={p,cb,last:undefined,run(){const v=getp(p),s=JSON.stringify(v);if(s===this.last)return;this.last=s;cb(snap(v,p.split('/').pop()))}}}
    else if(e==='child_added'){l={p,cb,seen:null,run(){const o=getp(p)||{};const ks=Object.keys(o).sort();if(!this.seen){this.seen=new Set();}for(const k of ks)if(!this.seen.has(k)){this.seen.add(k);cb(snap(o[k],k))}}}}
    else return cb;L.push(l);notify();return cb},
  off(e,cb){for(let i=L.length-1;i>=0;i--)if(L[i].p===p&&(!cb||L[i].cb===cb))L.splice(i,1)},
  child:c=>R(p+'/'+c),
  limitToLast(n){const r=R(p);return {on(e,cb,err){if(e!=='child_added')return r.on(e,cb,err);const l={p,cb,seen:null,run(){const o=getp(p)||{};const ks=Object.keys(o).sort();
      if(!this.seen){this.seen=new Set(ks.slice(0,Math.max(0,ks.length-n)))}for(const k of ks)if(!this.seen.has(k)){this.seen.add(k);cb(snap(o[k],k))}}};L.push(l);notify();return cb},
    off(){for(let i=L.length-1;i>=0;i--)if(L[i].p===p&&L[i].seen!==undefined)L.splice(i,1)}}},
  orderByChild(){return this},
  push(v){const k=key(),c=R(p+'/'+k);if(v!==undefined){const pr=W('set',p+'/'+k,v);return Object.assign(pr,{key:k,ref:c})}return c},
  onDisconnect(){return {set(){return Promise.resolve()},remove(){return Promise.resolve()},cancel(){return Promise.resolve()},update(){return Promise.resolve()}}}}};
const db={ref:p=>R(p)};db.ServerValue={TIMESTAMP:{'.sv':'timestamp'}};
window.firebase={initializeApp(){},database:Object.assign(()=>db,{Reference:{prototype:{}},ServerValue:db.ServerValue}),
  auth:Object.assign(()=>({setPersistence(){return Promise.resolve()},signInAnonymously(){return readyP.then(()=>({user:{uid:window.__UID}}))},onAuthStateChanged(){}}),{Auth:{Persistence:{SESSION:1,LOCAL:2}}})};
(async()=>{for(let i=0;i<200&&!window.__dbHole;i++)await new Promise(r=>setTimeout(r,25));
  const m=await window.__dbHole();T=JSON.parse(m)||{};window.__T=T;T['.info']=info();ready=true;readyRes();run()})();
})();
