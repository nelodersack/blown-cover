// Probe-Leiste für blowncover.app/probe/ (Manuel 23.12.): Testseite für alles, was Manuel am Handy vergleichen soll,
// ohne echtes Spiel. Läuft auf der echten App mit der Ersatz-Datenbank (memdb.js, __T + notify()).
// Aufbau: Beispielrunde (setup), Umschalter „Heute / Neu“ (setzt den Schalter des laufenden Tests in LS) und die Liste ANS
// der Ansichten des laufenden Tests. Für einen neuen Test: SCHALTER und ANS ersetzen (Momente/Vibrationen vom 23.12. sind live
// und deshalb hier entfernt; sie stehen in der Git-Geschichte, Commit a8cf4a5).
// Quelle: dev/probe/probe.js → kopiert von dev/probe/bauen.py nach probe/.
(() => {
  const SS = sessionStorage, CODE = 'K7QF';
    const gm = () => __T.games && __T.games[CODE];
  const S = {r0:500,rMin:200,shrink:5,step:50,head:2,dur:60,ping:180,pen:2,mode:'survive',taskR:0,imm:240,shOn:true,shT:10,evT:5,ddN:1,ddT:4,mtN:1,mtT:8,
    bon:true,hbOn:true,hbN:2,hbC:90,hbL:60,hbT:30,gw:20,gd:60,ot:5,hk:true,hkZ:75,hkT:270,hkR:90,hkS:17,hkN:3,ozR:115,rp:true,fs:true,fsR:40,fsT:40};

  // Beispielrunde wie dev/design/ansicht.py: Anna/Ben (Hunter) gegen Lena/Max/Tom/Jana, Graz, 4:20 nach dem Start
  function setup(me, phase) {
    __T['.info'] = {connected: true};
    const T = now();
    __T.games = {[CODE]: {host: 'u1', status: phase || 'running', rn: 0, startAt: T - 260000, c: {lat: 47.07, lng: 15.44}, s: Object.assign({}, S),
      tasks: {d1: {t0: T - 60000, a: 'u2', b: 'u4', loc: {lat: 47.0712, lng: 15.4415}}, m1: {t0: T - 60000, a: 'u2', b: 'u3', loc: {lat: 47.072, lng: 15.442}},
        sh: {t0: T - 60000, loc: {lat: 47.0690, lng: 15.4390}}, hk: {t0: T - 60000, loc: {lat: 47.0695, lng: 15.4425}, rr: 0}},
      players: {u1: {name: 'Anna', role: 'hunter', state: 'alive', j: 1, col: 0, lat: 47.0725, lng: 15.4385, ts: T},
        u5: {name: 'Ben', role: 'hunter', state: 'alive', j: 5, col: 4, lat: 47.0675, lng: 15.4370, ts: T},
        u2: {name: 'Lena', role: 'hider', state: 'alive', j: 2, col: 1, lat: 47.0705, lng: 15.4405, ts: T},
        u3: {name: 'Max', role: 'hider', state: 'alive', j: 3, col: 2, lat: 47.0716, lng: 15.4430, ts: T},
        u4: {name: 'Tom', role: 'hider', state: 'alive', j: 4, col: 3, lat: 47.0680, lng: 15.4380, ts: T},
        u6: {name: 'Jana', role: 'hider', state: 'caught', sT: T - 100000, j: 6, col: 5, lat: 47.0685, lng: 15.4390, ts: T}},
      catches: {u6: {hunter: 'u1', t: T - 100000, status: 'done'}}}};
    uid = me; const p = gm().players[me]; pos = {lat: p.lat, lng: p.lng}; lastFix = Date.now();
    for (let i = 0; i < 9; i++) LS['bf_' + CODE + '_' + i] = '1';  // Briefing gilt als gesehen
    bcPass = true; join(CODE);
    setTimeout(() => { try { bfClose() } catch (e) {} }, 1300);
    // Alle bleiben „online“ (wie echte Handys, die alle paar Sekunden schreiben)
    setInterval(() => { const g = gm(); if (!g) return; for (const u in g.players) g.players[u].ts = now(); if (pos) { g.players[uid].lat = pos.lat; g.players[uid].lng = pos.lng } lastFix = Date.now() }, 700);
  }

  const near = (a, m = 12) => ({lat: a.lat + m / 111000, lng: a.lng + m / 75000});
  const at = l => { pos = {lat: l.lat, lng: l.lng}; lastFix = Date.now(); panel(1) };   // eigenen Standort setzen (wie ein GPS-Fix)
  function toast(t) { try { msg('info', t, 'f') } catch (e) {} }

  // ===== Laufender Test: Spielarten als Schalter (26.12., KONZEPT_Spielarten; vorher Meeting/Satellitenbild, Git-Geschichte 0a712bc) =====
  // „Neu“ (saOn, LS.sa='1'): Teams / Umdrehen / Aufgaben verpflichtend / Evakuierung als Schalter, Schneeball-Bremse.
  // „Heute“: dieselbe Runde im alten Modus (Hauptart), soweit es ihn gibt.
  const SCHALTER = 'sa';
  if (LS.sa === undefined) LS.sa = '1';
  const NEU = () => LS.sa === '1';
  // Spielart setzen: Neu → Schalter (s.sa), Heute → alter Modus der Hauptart
  const art = (g, o) => { if (NEU()) Object.assign(g.s, {sa: 1, tm: false, cv: false, mu: false, ev: false, sb: 0}, o);
    else g.s.mode = o.tm ? 'bounty' : o.cv ? 'zombie' : o.mu ? 'mission' : 'survive'; if (o.tm) g.s.tN = 2 };
  // Teams: Anna Agentur 1, Ben Agentur 2
  const teams = g => { g.players.u1.tm = 1; g.players.u1.tj = 1; g.players.u5.tm = 2; g.players.u5.tj = 2 };
  // Umgedrehter Hider: Rolle hunter, zt = Zeitpunkt, Team des Fängers
  const turn = (g, h, by, t) => { const p = g.players[h], q = g.players[by]; Object.assign(p, {role: 'hunter', state: 'alive', zt: t, zs: t, zb: by, zd: t + 1, sT: t}); if (q.tm) { p.tm = q.tm; p.tj = t }
    g.catches = g.catches || {}; g.catches[h] = {hunter: by, t: t - 2000, status: 'done', lat: p.lat, lng: p.lng} };
  const ANS = [
    ['Lobby als Host: Spielart-Chip, Schalter in Spielart/Spieler/Aufgaben/Mehr', 'u1', 'lobby', () => { const g = gm(); delete g.tasks; delete g.catches;
      for (const u in g.players) Object.assign(g.players[u], {state: 'alive', sT: null}); g.players.u1.role = 'hunter'; g.players.u5.role = 'hunter'; notify();
      setTimeout(() => { lobOpen('mode') }, 600);
      setInterval(() => { const g = gm(); if (g && g.status === 'lobby' && bty(g) && !g.players.u5.tm) { g.players.u5.tm = 2; g.players.u5.tj = 2; notify() } }, 500);   /* Ben tritt wie auf seinem Handy einem Team bei */ toast('Du bist Host. Tippe in der Rundenkarte auf „Spielart“.') }],
    ['Teams + Umdrehen: Anna fängt Lena, Lena jagt danach für Agentur 1', 'u1', 'running', () => { const g = gm(); art(g, {tm: true, cv: true}); teams(g);
      delete g.catches.u6; Object.assign(g.players.u6, {state: 'alive', sT: null});
      const A = g.players.u1, L = near(A, 10); Object.assign(g.players.u2, {lat: L.lat, lng: L.lng}); g.catches.u2 = {hunter: 'u1', t: now() - 26000, status: 'pending', lat: L.lat, lng: L.lng};
      notify(); toast('Du bist Anna (Agentur 1). Lena hat deinen Fang nicht beantwortet, in ein paar Sekunden zählt er.') }],
    ['Teams + Umdrehen, Bremse „Takt + Ausfall“: Agentur 1 hat gefangen, ihr nächster Ping fällt aus', 'u1', 'running', () => { const g = gm(), T = now();
      art(g, {tm: true, cv: true, sb: 2}); teams(g); g.s.ping = 60; g.startAt = T - 52000 - g.s.head * 6e4; delete g.catches.u6; Object.assign(g.players.u6, {state: 'alive', sT: null});
      turn(g, 'u6', 'u1', T - 40000); turn(g, 'u2', 'u1', T - 20000); notify();
      toast('Du bist Anna. Agentur 1 ist durch Jana und Lena größer geworden. In 8 s wäre euer Ping dran.' + (NEU() ? '' : ' (Heute: keine Bremse)')) }],
    ['Teams + Aufgaben verpflichtend: Ergebnis, die Hider gewinnen gemeinsam (als Max)', 'u3', 'over', () => { const g = gm(); art(g, {tm: true, mu: true}); teams(g);
      g.winner = 'hider'; g.tasks.d1.fin = now() - 600000; g.tasks.m1.fin = now() - 500000; g.catches.u4 = {hunter: 'u5', t: now() - 300000, status: 'done'};
      Object.assign(g.players.u4, {state: 'caught', sT: now() - 300000}); notify() }],
    ['Dasselbe Ergebnis als Anna (Hunter): Rangliste der Teams', 'u1', 'over', () => { const g = gm(); art(g, {tm: true, mu: true}); teams(g);
      g.winner = 'hider'; g.tasks.d1.fin = now() - 600000; g.tasks.m1.fin = now() - 500000; g.catches.u4 = {hunter: 'u5', t: now() - 300000, status: 'done'};
      Object.assign(g.players.u4, {state: 'caught', sT: now() - 300000}); notify() }],
    ['Umdrehen ohne Teams: Lena wurde gerade umgedreht und wartet am Fangort', 'u2', 'running', () => { const g = gm(), T = now(); art(g, {cv: true});
      const p = g.players.u2; Object.assign(p, {role: 'hunter', zt: T - 5000, zs: T - 5000, zb: 'u1', sT: T - 5000, zl: {lat: p.lat, lng: p.lng}});
      g.catches.u2 = {hunter: 'u1', t: T - 7000, status: 'done'}; notify(); toast('Du bist Lena und wurdest umgedreht.') }],
    ['Evakuierung im Grundspiel: Tom erreicht den Fluchtpunkt', 'u4', 'running', () => { const g = gm(), T = now(); art(g, {ev: true});
      const L = near(g.players.u4, 6); g.tasks.ev = {t0: T - 60000, loc: {lat: L.lat, lng: L.lng}, rr: 0}; notify(); setTimeout(() => panel(1), 300);
      toast('Du bist Tom und stehst am Fluchtpunkt. ' + (NEU() ? 'Evakuierung ist hier eine eigene Aufgabe.' : '(Heute gibt es sie nur im Mission-Modus.)')) }],
  ];
  const cur = () => Math.min(ANS.length - 1, +SS.pa || 0);

  // Oberfläche: Knopf am linken Rand, Blatt mit Heute/Neu und den Ansichten
  function ui_() {
    const b = document.createElement('button'); b.id = 'pbk'; b.textContent = 'Probe'; b.onclick = () => openP(); document.body.appendChild(b);
    const w = document.createElement('div'); w.id = 'pbw'; w.onclick = e => { if (e.target === w) closeP() }; document.body.appendChild(w);
  }
  function openP() {
    const w = document.getElementById('pbw'), nw = SCHALTER ? LS[SCHALTER] !== '0' : false, a = cur();
    let h = `<div class=pbs><div class=pbh><b>Probe</b><span>${SCHALTER ? (nw ? 'Neu' : 'Heute') + ' · ' : ''}${ANS[a][0]}</span><button class=pbx onclick="document.getElementById('pbw').classList.remove('on')">✕</button></div>
      ${SCHALTER ? `<div class=pbg><button data-f=0 class="${nw ? '' : 'on'}">Heute</button><button data-f=1 class="${nw ? 'on' : ''}">Neu</button></div>` : ''}`;
    h += ANS.map((x, i) => `<button class="pbr${i === a ? ' pbon' : ''}" data-i="${i}">${x[0]}</button>`).join('');
    h += `<p class=pbf>Keine echte Runde: Ersatz-Datenbank, nichts wird gespeichert.${SCHALTER ? ' „Heute“ ist der Stand der Live-App, „Neu“ der Vorschlag.' : ' Alles andere ist die echte App.'}</p>`;
    w.innerHTML = h + '</div>'; w.classList.add('on');
    w.querySelectorAll('[data-f]').forEach(x => x.onclick = () => { LS[SCHALTER] = x.dataset.f; location.reload() });
    w.querySelectorAll('[data-i]').forEach(x => x.onclick = () => { SS.pa = x.dataset.i; location.reload() });
  }
  function closeP() { document.getElementById('pbw').classList.remove('on') }

  window.__PROBE = {ANS, cur};
  // SS.pr (Tests): Runde ohne Ansicht als u1/u2
  addEventListener('load', () => setTimeout(() => { ui_(); const a = SS.pr ? ['Test', SS.pr, 'running', () => {}] : ANS[cur()]; if (a[2] !== 'start') setup(a[1], a[2]); setTimeout(() => { try { a[3]() } catch (e) { toast('Fehler: ' + e.message) } }, 1600) }, 700));
})();
