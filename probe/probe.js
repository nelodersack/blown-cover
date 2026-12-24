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

  // ===== Laufender Test: Durchsicht „klobig“ (24.12., Befunde 1–10 aus dev/design/sperrig.py) =====
  const SCHALTER = 'kl';   // LS-Schlüssel: '1' = Neu, sonst Heute (klOn() in §STATE)
  const ende = w => { const g = gm(); g.status = 'over'; g.winner = w; g.end = now(); notify() };
  // Ansichten: [Name, Rolle (u2 Lena/Hider, u1 Anna/Hunter, u3 Max/Gast), Phase, was danach geöffnet wird]
  const ANS = [
    ['1 Chat (leer)', 'u2', 'running', () => chToggle(true)],
    ['1 Lagebericht', 'u2', 'running', () => { msg('ping', '📡 Ping!'); blToggle() }],
    ['1 Lobby: Spieler', 'u1', 'lobby', () => lobOpen('pl', 1)],
    ['2 Safehouse', 'u2', 'running', () => gdShow('t:sh')],
    ['2 Dead Drop', 'u2', 'running', () => gdShow('t:d1')],
    ['3 Meeting', 'u2', 'running', () => gdShow('t:m1')],
    ['4 Lobby (Host)', 'u1', 'lobby', () => {}],
    ['4 Lobby (Gast)', 'u3', 'lobby', () => {}],
    ['5 Lobby: Dauer', 'u1', 'lobby', () => lobOpen('dur', 1)],
    ['5 Lobby: Zeit & Pings', 'u1', 'lobby', () => lobOpen('ping', 1)],
    ['6 Lobby: Boni', 'u1', 'lobby', () => lobOpen('bon', 1)],
    ['7 Lobby: Mehr', 'u1', 'lobby', () => lobOpen('more', 1)],
    ['7 Lobby: Aufgaben', 'u1', 'lobby', () => lobOpen('tasks', 1)],
    ['8 Aufgabenliste', 'u2', 'running', () => gdShow('tl')],
    ['9 Ergebnis (Hider)', 'u2', 'running', () => ende('hider')],
    ['10 Hunter mit 2 Bonus-Wahlen', 'u1', 'running', () => { const g = gm(), T = now(); g.players.u4.state = 'caught'; g.players.u4.sT = T - 20000; g.catches.u4 = {hunter: 'u1', t: T - 20000, status: 'done'}; notify() }],
    ['Lagebericht: Lage', 'u2', 'running', () => { blToggle(); blTab = 'l'; blRender() }],
    ['Bonus einsetzen (Hider)', 'u2', 'running', () => { const g = gm(); g.tasks.d1.dep = {u: 'u2', t: now() - 60000}; g.tasks.d1.pick = {u: 'u2', t: now() - 30000}; notify(); setTimeout(() => gdShow('bi:d1a'), 300) }],
    ['Boni mit Laufzeit (Hunter)', 'u1', 'running', () => { const g = gm(), T = now(); g.hb = {u1: {x1: {k: 'ping', t: T - 20000, av: T + 95000}, x2: {k: 'bm', t: T - 5000, av: T, u: T - 5000}}}; notify() }],
    ['Hunter fängt (Handschellen)', 'u1', 'running', () => { const g = gm(), T = now(), q = g.players.u4; q.state = 'caught'; q.sT = T; g.catches.u4 = {hunter: 'u1', t: T, status: 'done', lat: q.lat, lng: q.lng}; notify() }],
  ];
  const cur = () => Math.min(ANS.length - 1, +SS.pa || 0);

  // Oberfläche: Knopf am linken Rand, Blatt mit Heute/Neu und den Ansichten
  function ui_() {
    const b = document.createElement('button'); b.id = 'pbk'; b.textContent = 'Probe'; b.onclick = () => openP(); document.body.appendChild(b);
    const w = document.createElement('div'); w.id = 'pbw'; w.onclick = e => { if (e.target === w) closeP() }; document.body.appendChild(w);
  }
  function openP() {
    const w = document.getElementById('pbw'), nw = LS[SCHALTER] !== '0', a = cur();
    let h = `<div class=pbs><div class=pbh><b>Probe</b><span>${nw ? 'Neu' : 'Heute'} · ${ANS[a][0]}</span><button class=pbx onclick="document.getElementById('pbw').classList.remove('on')">✕</button></div>
      <div class=pbg><button data-f=0 class="${nw ? '' : 'on'}">Heute</button><button data-f=1 class="${nw ? 'on' : ''}">Neu</button></div>`;
    h += ANS.map((x, i) => `<button class="pbr${i === a ? ' pbon' : ''}" data-i="${i}">${x[0]}</button>`).join('');
    h += `<p class=pbf>Keine echte Runde: Ersatz-Datenbank, nichts wird gespeichert. „Heute“ ist der Stand der Live-App, „Neu“ der Vorschlag.</p>`;
    w.innerHTML = h + '</div>'; w.classList.add('on');
    w.querySelectorAll('[data-f]').forEach(x => x.onclick = () => { LS[SCHALTER] = x.dataset.f; location.reload() });
    w.querySelectorAll('[data-i]').forEach(x => x.onclick = () => { SS.pa = x.dataset.i; location.reload() });
  }
  function closeP() { document.getElementById('pbw').classList.remove('on') }

  window.__PROBE = {ANS, cur};
  // SS.pr (Tests): Runde ohne Ansicht als u1/u2
  addEventListener('load', () => setTimeout(() => { ui_(); const a = SS.pr ? ['Test', SS.pr, 'running', () => {}] : ANS[cur()]; setup(a[1], a[2]); setTimeout(() => { try { a[3]() } catch (e) { toast('Fehler: ' + e.message) } }, 1600) }, 700));
})();
