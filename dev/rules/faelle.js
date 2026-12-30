// Handgebaute Fälle für Regeln, die die App-Tests nicht abdecken
const t=require('targaryen'),fs=require('fs');const rules=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const N=1794600000000;
const base=(over)=>{const g={host:'u1',status:'running',rn:0,startAt:N-600000,c:{lat:47.07,lng:15.44},
  s:{r0:500,rMin:300,shrink:5,step:50,head:2,dur:60,ping:120,pen:2,mode:'zombie',imm:120,hbC:20,rnd:true,rH:1,fs:true,fsT:40,fsR:40},
  players:{u1:{name:'Anna',role:'hunter',state:'alive',j:1,col:0,lat:47.07,lng:15.44,ts:N-1000},u2:{name:'Lena',role:'hider',state:'alive',j:2,col:1,lat:47.07,lng:15.44,ts:N-1000,immUntil:N+5000},
    u3:{name:'Max',role:'hider',state:'alive',j:3,col:2,lat:47.071,lng:15.44,ts:N-1000},u4:{name:'Tom',role:'hunter',state:'alive',j:4,col:3,lat:47.07,lng:15.44,ts:N-1000}},
  catches:{u2:{hunter:'u1',t:N-31000,status:'pending',lat:47.07,lng:15.44}},cols:{0:'u1',1:'u2',2:'u3',3:'u4'}};
  return {games:{K7QF:Object.assign(g,over||{})}}};
const zInf=(h,hu)=>({[`players/${h}/role`]:'hunter',[`players/${h}/zt`]:N,[`players/${h}/zs`]:N,[`players/${h}/zb`]:hu,[`players/${h}/sT`]:N,[`players/${h}/immUntil`]:null,[`players/${h}/revealUntil`]:null,[`players/${h}/out`]:null,[`players/${h}/zl`]:{lat:47.07,lng:15.44},[`ev/${h}_c`]:{t:N,x:'Lena wurde von Anna infiziert',u:h},[`catches/${h}/status`]:'done'});
let fail=0;const T=(name,want,data,uid,op,p,v)=>{const db=t.database(rules,data,N).as(uid?{uid}:null);const r=op==='update'?db.update(p,v,{now:N}):op==='read'?db.read(p,{now:N}):db.write(p,v,{now:N});
  const ok=r.allowed===want;if(!ok)fail++;console.log((ok?'ok  ':'FALSCH ')+name+' → '+(r.allowed?'erlaubt':'abgelehnt')+(ok?'':'\n'+String(r.info).split('\n').filter(l=>/=> false|No \.write|validate/.test(l)).slice(0,8).join('\n')))};
const G='/games/K7QF';
// Lobby selbst verlassen (Fehler 22.11.: die App löschte cols/<col>, das ihr nicht gehörte → ganzes Update abgelehnt)
{const d=base({status:'lobby',cols:{}});T('Lobby verlassen: nur eigener Spieler',true,d,'u3','update',G,{'players/u3':null});
 T('Lobby verlassen: fremde Farbsperre mitlöschen (alter Fehler)',false,d,'u3','update',G,{'players/u3':null,'cols/2':null});}
T('Zombie: Infektion durch Fänger nach Timeout',true,base(),'u1','update',G,zInf('u2','u1'));
T('Zombie: Infektion durch den Hider selbst (ok)',true,base(),'u2','update',G,zInf('u2','u1'));
T('Zombie: Infektion durch fremden Hunter',false,base(),'u4','update',G,zInf('u2','u1'));
T('Zombie: Infektion ohne offene Fangmeldung',false,base(),'u1','update',G,zInf('u3','u1'));
T('Kein Zombie-Modus: Rollenwechsel',false,(()=>{const d=base();d.games.K7QF.s.mode='survive';return d})(),'u2','update',G,zInf('u2','u1'));
T('Zombie: Hunter macht sich selbst zum Hider',false,base(),'u1','set',G+'/players/u1/role','hider');
T('Zombie: Verwandlung fertig (zd)',true,(()=>{const d=base();Object.assign(d.games.K7QF.players.u2,{role:'hunter',zt:N-30000});return d})(),'u2','set',G+'/players/u2/zd',N);
T('Zombie: zd durch anderen',false,(()=>{const d=base();Object.assign(d.games.K7QF.players.u2,{role:'hunter',zt:N-30000});return d})(),'u1','set',G+'/players/u2/zd',N);
T('Verwandelter Zombie meldet Fang',true,(()=>{const d=base();Object.assign(d.games.K7QF.players.u2,{role:'hunter',zt:N-30000,zd:N-5000});d.games.K7QF.catches.u2.status='done';return d})(),'u2','set',G+'/catches/u3',{hunter:'u2',t:N,status:'pending',lat:47.07,lng:15.44});
// Neue Runde nach Zombie-Spiel
{const d=base({status:'over',winner:'hunter',fz:{u3:{h:'u1',t:N-100000}}});Object.assign(d.games.K7QF.players.u2,{role:'hunter',zt:N-30000,zb:'u1',zs:N-30000,zl:{lat:47,lng:15},zd:N-1000,sT:N-30000});d.games.K7QF.catches.u2.status='done';
 const u={status:'lobby',startAt:null,winner:null,tasks:null,catches:null,hb:null,live:null,xp:null,ev:null,fz:null,rn:1,prev:{j:'{}'}};
 for(const k of ['u1','u2','u3','u4']){const p=d.games.K7QF.players[k];u['players/'+k]=Object.assign({name:p.name,role:p.zt?'hider':p.role,state:'alive',j:p.j,col:p.col},k==='u1'?{}:{w:true})}
 T('Neue Runde nach Zombie (Host)',true,d,'u1','update',G,u);T('Neue Runde nach Zombie (Mitspieler)',true,d,'u3','update',G,Object.assign({},u,{['players/u3']:{name:'Max',role:'hider',state:'alive',j:3,col:2},['players/u1']:{name:'Anna',role:'hunter',state:'alive',j:1,col:0,w:true}}))}
// Auslosen beim Start
{const d=base({status:'lobby',startAt:null,catches:null});for(const k in d.games.K7QF.players)d.games.K7QF.players[k].role='hider';
 const u={status:'running',startAt:N+5000,'players/u1/role':'hider','players/u2/role':'hunter','players/u3/role':'hider','players/u4/role':'hider'};
 T('Auslosen: Host schreibt Rollen beim Start',true,d,'u1','update',G,u);T('Auslosen: Nicht-Host schreibt Rollen',false,d,'u2','update',G,u);
 d.games.K7QF.s.rnd=false;T('Ohne Auslosen: Host schreibt fremde Rolle',false,d,'u1','set',G+'/players/u2/role','hunter')}
// Fang starten
T('Fang starten: Hunter löst aus',true,base(),'u1','set',G+'/fz/u3',{h:'u1',t:N});
T('Fang starten: Hider löst aus',false,base(),'u3','set',G+'/fz/u2',{h:'u3',t:N});
T('Fang starten: fremde Hunter-ID',false,base(),'u1','set',G+'/fz/u3',{h:'u4',t:N});
T('Fang starten: auf Hunter',false,base(),'u1','set',G+'/fz/u4',{h:'u1',t:N});
T('Fang starten: läuft schon',false,base({fz:{u3:{h:'u4',t:N-10000}}}),'u1','set',G+'/fz/u3',{h:'u1',t:N});
T('Fang starten: alter Countdown abgelaufen',true,base({fz:{u3:{h:'u4',t:N-41000}}}),'u1','set',G+'/fz/u3',{h:'u1',t:N});
T('Fang starten: Schalter aus',false,(()=>{const d=base();d.games.K7QF.s.fs=false;return d})(),'u1','set',G+'/fz/u3',{h:'u1',t:N});
T('Fang starten: Ergebnis schreibt Hider',true,base(),'u3','set','/fzp/K7QF/u3',{t:N,ok:true});
// Kopfgeld: u1 in Team 1, u4 in Team 2
{const kb=o=>{const d=base(o);const g=d.games.K7QF;g.s.mode='bounty';g.s.tN=2;g.players.u1.tm=1;g.players.u4.tm=2;return d};
 T('Kopfgeld: Hunter liest eigenen Teamchat',true,kb(),'u1','read','/chats/K7QF/t1');
 T('Kopfgeld: Hunter liest fremden Teamchat',false,kb(),'u1','read','/chats/K7QF/t2');
 T('Kopfgeld: Hider liest Teamchat',false,kb(),'u2','read','/chats/K7QF/t1');
 T('Kopfgeld: Hunter schreibt in eigenen Teamchat',true,kb(),'u1','set','/chats/K7QF/t1/m1',{u:'u1',n:'Anna',t:N,x:'hi',r:'hunter'});
 T('Kopfgeld: Hunter schreibt in fremden Teamchat',false,kb(),'u1','set','/chats/K7QF/t2/m1',{u:'u1',n:'Anna',t:N,x:'hi',r:'hunter'});
 T('Kopfgeld: Privat im Team (dm/t1)',true,kb(),'u1','set','/chats/K7QF/dm/t1/u1_u5/m1',{u:'u1',n:'Anna',t:N,x:'hi',r:'hunter'});
 T('Kopfgeld: Privat unter fremdem Team',false,kb(),'u1','set','/chats/K7QF/dm/t2/u1_u4/m1',{u:'u1',n:'Anna',t:N,x:'hi',r:'hunter'});
 T('Kopfgeld: Teammarker eigenes Team lesen',true,kb(),'u1','read','/tmarks/K7QF/1');
 T('Kopfgeld: Teammarker fremdes Team lesen',false,kb(),'u1','read','/tmarks/K7QF/2');
 T('Kopfgeld: Teammarker setzen',true,kb(),'u1','set','/tmarks/K7QF/1/u1_0',{u:'u1',k:'pin',lat:47.07,lng:15.44,t:N});
 T('Kopfgeld: Teammarker im fremden Team setzen',false,kb(),'u1','set','/tmarks/K7QF/2/u1_0',{u:'u1',k:'pin',lat:47.07,lng:15.44,t:N});
 T('Kopfgeld: Teamname durch Mitglied (Lobby)',true,kb({status:'lobby'}),'u1','set',G+'/teams/1/name','Die Füchse');
 T('Kopfgeld: Teamname durch fremdes Team',false,kb({status:'lobby'}),'u4','set',G+'/teams/1/name','Hack');
 T('Kopfgeld: Teamfarbe ungültig',false,kb({status:'lobby'}),'u1','set',G+'/teams/1/col',12);
 // Informanten (inf/<code>/<n>): u1 = Host/Team 1, u4 = Team 2
 const ki=(x)=>{const d=kb();d.inf={K7QF:{1:Object.assign({t:N-60000},x||{})}};return d};const I='/inf/K7QF/1';
 T('Informanten: Hunter liest',true,ki(),'u4','read','/inf/K7QF');
 T('Informanten: Hider liest nicht',false,ki(),'u2','read','/inf/K7QF');
 T('Informanten: Host plant Zeiten',true,kb(),'u1','set','/inf/K7QF',{1:{t:N+60000},2:{t:N+90000}});
 T('Informanten: Nicht-Host plant',false,kb(),'u4','set','/inf/K7QF',{1:{t:N+60000}});
 T('Informanten: Hunter setzt Ort',true,ki(),'u4','update',I,{lat:47.07,lng:15.44});
 T('Informanten: Hider setzt Ort',false,ki(),'u2','update',I,{lat:47.07,lng:15.44});
 T('Informanten: Ort überschreiben',false,ki({lat:47,lng:15}),'u4','update',I,{lat:47.07,lng:15.44});
 T('Informanten: Hunter trifft',true,ki({lat:47,lng:15}),'u4','update',I,{by:'u4',tm:2,at:N});
 T('Informanten: zweites Treffen',false,ki({lat:47,lng:15,by:'u1',tm:1,at:N-1}),'u4','update',I,{by:'u4',tm:2,at:N});
 T('Informanten: fremdes Team angeben',false,ki({lat:47,lng:15}),'u4','update',I,{by:'u4',tm:1,at:N});
 T('Informanten: Treffen ohne Ort',false,ki(),'u4','update',I,{by:'u4',tm:2,at:N});
 T('Informanten: Hider trifft',false,ki({lat:47,lng:15}),'u2','update',I,{by:'u2',tm:2,at:N});
 T('Informanten: Bonus wählen',true,ki({lat:47,lng:15,by:'u4',tm:2,at:N}),'u4','set',I+'/b','st');
 T('Informanten: fremder wählt Bonus',false,ki({lat:47,lng:15,by:'u1',tm:1,at:N}),'u4','set',I+'/b','st');
 T('Informanten: Störsender auf Team 1',true,ki({lat:47,lng:15,by:'u4',tm:2,at:N,b:'st'}),'u4','update',I,{u:N,tg:1});
 T('Informanten: Störsender aufs eigene Team',false,ki({lat:47,lng:15,by:'u4',tm:2,at:N,b:'st'}),'u4','update',I,{u:N,tg:2});
 T('Informanten: Abhören zweimal',false,ki({lat:47,lng:15,by:'u4',tm:2,at:N,b:'ab',u:N-1}),'u4','update',I,{u:N});
 T('Informanten: Spieler räumt in neuer Lobby',true,(()=>{const d=ki();d.games.K7QF.status='lobby';return d})(),'u4','set','/inf/K7QF',null);
 T('Informanten: Spieler räumt im laufenden Spiel',false,ki(),'u4','set','/inf/K7QF',null);
 T('Kopfgeld: Team beitreten (Lobby)',true,kb({status:'lobby'}),'u2','update',G+'/players/u2',{role:'hunter',tm:2,tj:N});
 T('Kopfgeld: Team 5 ungültig',false,kb({status:'lobby'}),'u2','update',G+'/players/u2',{role:'hunter',tm:5,tj:N});
 T('Kopfgeld: Team wechseln im laufenden Spiel',false,kb(),'u1','set',G+'/players/u1/tm',2);
 T('Kopfgeld: Modus und Teamzahl setzen',true,kb({status:'lobby'}),'u1','update',G+'/s',{mode:'bounty',tN:3,tS:2})}
T('Fang starten: Hunter liest Ergebnis',false,(()=>{const d=base();d.fzp={K7QF:{u3:{t:N,ok:true}}};return d})(),'u1','read','/fzp/K7QF/u3');
T('Fang starten: Hunter liest ganzen fzp-Knoten',false,(()=>{const d=base();d.fzp={K7QF:{u3:{t:N,ok:true}}};return d})(),'u1','read','/fzp/K7QF');
T('Fang starten: Hider liest eigenes Ergebnis',true,(()=>{const d=base();d.fzp={K7QF:{u3:{t:N,ok:true}}};return d})(),'u3','read','/fzp/K7QF/u3');
T('Entkommen: Hider setzt Schutz + Ping-Ausfall',true,base(),'u3','update',G+'/players/u3',{immUntil:N+60000,pS:N+90000});
T('Ping-Ausfall durch anderen',false,base(),'u1','set',G+'/players/u3/pS',N+90000);
// Kick, Host
{const d=base({status:'lobby',startAt:null,catches:null});
 T('Host entfernt Spieler',true,d,'u1','update',G,{'players/u3':null,'cols/2':null});
 T('Farbe zweiter Platz (Slot 14)',true,d,'u3','update',G,{'players/u3/col':14,'cols/14':'u3','cols/2':null});T('Farbe Slot 24 ungültig',false,d,'u3','update',G,{'players/u3/col':24,'cols/24':'u3'});T('Nicht-Host entfernt Spieler',false,d,'u2','update',G,{'players/u3':null,'cols/2':null});
 T('Host-Übernahme, Host 79 s still',false,(()=>{const x=JSON.parse(JSON.stringify(d));x.games.K7QF.players.u1.ts=N-79000;return x})(),'u2','set',G+'/host','u2');
 T('Host-Übernahme, Host 81 s still',true,(()=>{const x=JSON.parse(JSON.stringify(d));x.games.K7QF.players.u1.ts=N-81000;return x})(),'u2','set',G+'/host','u2')}
// Aufgabe geht allein weiter: jeder Mitspieler darf sol + cmp setzen (wie ex), cmp nur als Wahrheitswert
{const d=base();d.games.K7QF.tasks=Object.assign({},d.games.K7QF.tasks,{d1:{t0:N-60000,loc:{lat:47.07,lng:15.44},rr:0,a:'u2',b:'u3'}});
 T('Aufgabe allein + Ort verraten',true,d,'u1','update',G+'/tasks/d1',{sol:'u3',cmp:true});T('Ort verraten: falscher Typ',false,d,'u1','set',G+'/tasks/d1/cmp','ja');T('Ort verraten durch Fremden',false,d,'zz','set',G+'/tasks/d1/cmp',true)}
// Neues Spiel mit den Standardwerten (preOf(60) = Balancing für 2 Hunter/4 Hider)
T('Neues Spiel anlegen',true,{},'u9','set','/games/N3WG',{host:'u9',status:'lobby',c:{lat:47.07,lng:15.44},s:{mode:'survive',taskR:0,shOn:true,bon:true,hbOn:true,hbN:2,gw:20,gd:60,dur:60,pen:2,shT:20,ddT:8,mtT:15,evT:8,hbT:30,ot:5,r0:900,rMin:400,shrink:4,step:55,head:5,ping:290,imm:290,hbC:150,hbL:70,ddN:1,mtN:1}});
// Einstellungen
{const d=base({status:'lobby',startAt:null,catches:null});const S=(k,v,w)=>T('Einstellung '+k+'='+v,w,d,'u1','set',G+'/s/'+k,v);
 S('zT',60,true);S('zR',30,true);S('zC',2.5,true);S('zP',false,true);S('zB',false,true);S('fs',true,true);S('fsR',40,true);S('fsT',40,true);S('rnd',true,true);S('tsol',true,true);S('tsol',1,false);S('rH',2,true);S('mode','zombie',true);S('zC',9,false);S('mode','x',false);
 T('Einstellung durch Nicht-Host',false,d,'u2','set',G+'/s/zT',60)}
// Spielarten als Schalter (KONZEPT_Spielarten): s.sa + tm/cv/mu/ev/sb; Umdrehen wie Zombie, mit Teams kommt der Umgedrehte ins Team des Fängers
{const d=base({status:'lobby',startAt:null,catches:null});const S=(k,v,w)=>T('Spielart '+k+'='+v,w,d,'u1','set',G+'/s/'+k,v);
 S('sa',1,true);S('sa',2,false);S('tm',true,true);S('cv',false,true);S('mu',true,true);S('ev',true,true);S('ev','ja',false);S('sb',2,true);S('sb',3,false);S('sb',1.5,false);
 T('Spielart: Schalter auf einmal (saSet)',true,d,'u1','update',G+'/s',{sa:1,tm:true,cv:true,mu:false,ev:false,sb:0,rMin:300,step:20})}
{const sv=o=>{const d=base();d.games.K7QF.s.mode='survive';Object.assign(d.games.K7QF.s,{sa:1,tm:false,cv:true,mu:false,ev:false,sb:0},o||{});return d};
 T('Spielart Umdrehen: Fänger dreht um',true,sv(),'u1','update',G,zInf('u2','u1'));
 T('Spielart ohne Umdrehen: Rollenwechsel',false,sv({cv:false}),'u1','update',G,zInf('u2','u1'));
 const tm=o=>{const d=sv(Object.assign({tm:true,tN:2},o));d.games.K7QF.players.u1.tm=1;d.games.K7QF.players.u4.tm=2;return d};
 T('Teams + Umdrehen: Umgedrehter ins Team des Fängers',true,tm(),'u1','update',G,Object.assign(zInf('u2','u1'),{'players/u2/tm':1,'players/u2/tj':N}));
 T('Teams + Umdrehen: falsches Team',false,tm(),'u1','update',G,Object.assign(zInf('u2','u1'),{'players/u2/tm':2,'players/u2/tj':N}));
 T('Teams + Umdrehen: Team ohne Fang wechseln',false,tm(),'u3','update',G,{'players/u3/tm':1});
 T('Teams ohne Umdrehen: Team im Spiel setzen',false,tm({cv:false}),'u1','update',G,Object.assign(zInf('u2','u1'),{'players/u2/tm':1}));
 T('Spielart Teams: Team-Marker',true,tm(),'u1','set','/tmarks/K7QF/1/u1_0',{u:'u1',k:'pin',lat:47.07,lng:15.44,t:N})}
// Aufgaben in der Nähe (§AUFGABEN-NAEHE): Start ohne a/b; Host verteilt bei t0 Paar + Ort, andere (Host still) nur das Paar
{const d=base();d.games.K7QF.tasks={d1:{t0:N-1000,loc:{lat:47.07,lng:15.44},rr:0}};const o={loc:{lat:47.071,lng:15.441},alt:[{lat:47.072,lng:15.442}],rr:0,a:'u2',b:'u3'};
 T('Nähe: Host verteilt Paar + Ort',true,d,d.games.K7QF.host,'update',G+'/tasks/d1',o);
 T('Nähe: Host verteilt allein',true,d,d.games.K7QF.host,'update',G+'/tasks/d1',{loc:o.loc,alt:o.alt,rr:0,a:'u2',sol:'u2'});
 T('Nähe: Host setzt Paar zurück',true,d,d.games.K7QF.host,'update',G+'/tasks/d1',{a:null,b:null});
 T('Nähe: Vertretung nur Paar',true,d,'u2','update',G+'/tasks/d1',{a:'u2',b:'u3'});
 // Host-Vertretung (30.12., Regeln ab Zweig db-rules-vertretung): Ort nur, solange die Aufgabe kein vollständiges freies Paar hat
 const V=/\[dm\]\[1-9\]\$\/\) && root/.test(JSON.stringify(rules)),n='Vertretung: ',pl=d.games.K7QF.players;
 T(n+'verteilt Paar + Ort',V,d,'u3','update',G+'/tasks/d1',o);
 T(n+'Fremder',false,d,'u99','update',G+'/tasks/d1',o);
 const m=()=>{const e=JSON.parse(JSON.stringify(d));e.games.K7QF.tasks.m1={t0:N-1000,loc:o.loc,rr:0,a:'u2',b:'u3',p:{u2:{ok:true}}};['u2','u3'].forEach(u=>Object.assign(e.games.K7QF.players[u],{role:'hider',state:'alive'}));return e},e=m(),f=m();f.games.K7QF.players.u3.state='caught';
 T(n+'Ort bei freiem Paar',false,e,'u2','update',G+'/tasks/m1',{loc:o.loc,alt:o.alt,rr:0});
 T(n+'Ersatz fürs Meeting + Ort + Bestätigungen löschen',V,f,'u2','update',G+'/tasks/m1',{loc:o.loc,alt:o.alt,rr:0,b:'u4',p:null});
 T(n+'Bestätigung für andere setzen',false,f,'u2','update',G+'/tasks/m1',{p:{u3:{ok:true}}});
 const q=m();q.games.K7QF.players.u3.state='caught';Object.assign(q.games.K7QF.tasks.m1,{fin:N-500});T(n+'Ort nach Erledigung',false,q,'u2','update',G+'/tasks/m1',{loc:o.loc,alt:o.alt,rr:0})}
// Zuschauer über Einladungslink (Spiel läuft schon)
{const sp={name:'Gast',role:'spec',state:'spec',j:N};
 T('Zuschauer tritt laufendem Spiel bei',true,base(),'u9','set',G+'/players/u9',sp);
 T('Zuschauer für anderen anlegen',false,base(),'u1','set',G+'/players/u9',sp);
 T('Laufendem Spiel als Hider beitreten',false,base(),'u9','set',G+'/players/u9',{name:'Gast',role:'hider',state:'alive',j:N});
 T('Zuschauer in der Lobby',false,base({status:'lobby',startAt:null,catches:null}),'u9','set',G+'/players/u9',sp);
 T('Zuschauer nach Spielende',false,base({status:'over'}),'u9','set',G+'/players/u9',sp);
 const d=base();d.games.K7QF.players.u9=sp;
 T('Zuschauer macht sich zum Hider',false,d,'u9','set',G+'/players/u9/role','hider');
 T('Zuschauer macht sich lebendig',false,d,'u9','set',G+'/players/u9/state','alive');
 T('Zuschauer liest Hider-Chat',true,d,'u9','read',G.replace('/games','/chats')+'/hider');
 T('Zuschauer schreibt im Ausgeschieden-Chat',true,d,'u9','set','/chats/K7QF/out/m1',{u:'u9',n:'Gast',t:N,x:'Hallo'});
 T('Zuschauer schreibt im Hider-Chat',false,d,'u9','set','/chats/K7QF/hider/m1',{u:'u9',n:'Gast',t:N,x:'Hallo'});
 const o=base({status:'over',winner:'hider'});o.games.K7QF.players.u9=sp;
 T('Neue Runde: Zuschauer wird Hider',true,o,'u1','update',G,{status:'lobby',startAt:null,winner:null,catches:null,rn:1,'players/u9':{name:'Gast',role:'hider',state:'alive',j:N,w:true}})}
// Lobby-Chat für alle (Kanal all), nur in der Lobby schreibbar
{const L=base({status:'lobby',startAt:null,catches:null}),msg={u:'u2',n:'Lena',t:N,x:'Hallo',r:'hider'};
 T('Lobby-Chat: Spieler schreibt',true,L,'u2','set','/chats/K7QF/all/m1',msg);
 T('Lobby-Chat: Hunter liest',true,L,'u1','read','/chats/K7QF/all');
 T('Lobby-Chat: Fremder liest',false,L,'zz','read','/chats/K7QF/all');
 T('Lobby-Chat: Fremder schreibt',false,L,'zz','set','/chats/K7QF/all/m1',{u:'zz',n:'X',t:N,x:'Hallo'});
 T('Lobby-Chat: im laufenden Spiel schreiben',false,base(),'u2','set','/chats/K7QF/all/m1',msg)}
// Runden-Statistik (17.12.): einmal schreiben, nur Mitspieler, nur nach Spielende, Schlüssel = startAt; lesen darf jeder
{const O=base({status:'over',winner:'hunter'}),K='/stats/K7QF/'+(N-600000),rr={v:1,mode:'survive',H:2,X:2,dur:60,fr:0,c:[3.5]},pp={r:'x',m:1200,o:0,g:5};
 T('Statistik: Runde schreiben',true,O,'u2','set',K+'/r',rr);
 T('Statistik: Runde ein zweites Mal',false,(()=>{const d=O;d.stats={K7QF:{[N-600000]:{r:rr}}};return d})(),'u1','set',K+'/r',rr);
 T('Statistik: während des Spiels',false,base(),'u2','set',K+'/r',rr);
 T('Statistik: Fremder schreibt',false,base({status:'over'}),'zz','set',K+'/r',rr);
 T('Statistik: falscher Schlüssel',false,base({status:'over'}),'u2','set','/stats/K7QF/123/r',rr);
 T('Statistik: Spielerblock',true,base({status:'over'}),'u3','set',K+'/p/x1',pp);
 T('Statistik: Spielerblock ohne Rolle',false,base({status:'over'}),'u3','set',K+'/p/x1',{m:3});
 T('Statistik: lesen ohne Anmeldung',true,base(),null,'read','/stats');}
// Design Phase 4 (19.12.): Auto-Balancing merkt von Hand geänderte Werte in s/man, Regler-Stufe s/bk; Spielstart für alle über sp
{const L=()=>base({status:'lobby',startAt:null,catches:null});
 T('Balancing: Host markiert Wert als von Hand',true,L(),'u1','set',G+'/s/man/ping',true);
 T('Balancing: Mitspieler markiert',false,L(),'u2','set',G+'/s/man/ping',true);
 T('Balancing: Markierung keine Zahl',false,L(),'u1','set',G+'/s/man/ping',3);
 T('Balancing: Markierungen zurücksetzen',true,(()=>{const d=L();d.games.K7QF.s.man={ping:true,r0:true};return d})(),'u1','set',G+'/s/man',null);
 T('Balancing: Zone ziehen (r0, rMin, step + Markierungen)',true,L(),'u1','update',G+'/s',{r0:650,rMin:300,step:40,'man/r0':true,'man/rMin':true,'man/step':true});
 T('Balancing: Stufe',true,L(),'u1','set',G+'/s/bk',3);T('Balancing: Stufe außerhalb',false,L(),'u1','set',G+'/s/bk',7);
 T('Balancing: im laufenden Spiel',false,base(),'u1','set',G+'/s/man/ping',true);
 T('Spielstart: Host schreibt Phase',true,L(),'u1','set',G+'/sp',{t:N,p:'g'});
 T('Spielstart: Phase Orte',true,L(),'u1','set',G+'/sp',{t:N,p:'o'});
 T('Spielstart: Mitspieler',false,L(),'u2','set',G+'/sp',{t:N,p:'g'});
 T('Spielstart: falsche Phase',false,L(),'u1','set',G+'/sp',{t:N,p:'x'});
 T('Spielstart: Zusatzfeld',false,L(),'u1','set',G+'/sp',{t:N,p:'g',z:1});
 T('Spielstart: abbrechen',true,(()=>{const d=L();d.games.K7QF.sp={t:N,p:'g'};return d})(),'u1','set',G+'/sp',null);
 T('Spielstart: Start löscht sp',true,(()=>{const d=L();d.games.K7QF.sp={t:N,p:'o'};return d})(),'u1','update',G,{status:'running',startAt:N+5000,sp:null});
 T('Spielstart: im laufenden Spiel',false,base(),'u1','set',G+'/sp',{t:N,p:'g'});}
console.log(fail?"\n"+fail+" FALSCH":"\nalle Fälle wie erwartet");process.exit(fail?1:0);
