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

  // ===== Laufender Test: Satellitenbild bekommen und einsetzen (25.12., für Benni; vorher Start-Intro, Git-Geschichte e5b2a9b) =====
  // „Neu“ (mbOn, LS.mb='1'): Meeting-Blatt schließt beim Bestätigen, Stempel „Meeting erfolgreich“, dann fliegt der Bonus ins Dock
  const SCHALTER = 'mb';
  // Max (u3) und Lena (u2) haben das Meeting m1. Lena steht schon dort und hat das Hunter-Radar gewählt und bestätigt.
  const meet = done => { const g = gm(), k = g.tasks.m1, L = near(k.loc, 8);
    Object.assign(g.players.u2, {lat: L.lat, lng: L.lng});
    k.p = done === 1 ? {u2: {c: 'bm', ok: true}, u3: {c: 'rad', ok: true}} : done === 2 ? {u2: {c: 'bm'}} : {u2: {c: 'bm', ok: true}};
    if (done === 2) { const iv = setInterval(() => { const q = gm().tasks.m1.p || {}; if (q.u3 && q.u3.ok) { clearInterval(iv); setTimeout(() => { gm().tasks.m1.p.u2.ok = true; notify() }, 4000) } }, 300) }   // Lena bestätigt 4 s nach Max
    if (done === 1) k.fin = now() - 30000;
    at(near(k.loc, done === 1 ? 160 : 5)); notify(); setTimeout(() => panel(1), 300) };
  // Ansichten: [Name, Rolle, Phase ('start' = keine Runde, Startbildschirm), was danach passiert]
  const ANS = [
    ['Max: am Meeting, Belohnung wählen → Satellitenbild bekommen → einsetzen', 'u3', 'running', () => { meet(0); toast('Du bist Max und stehst am Meeting. Lena ist schon da.') }],
    ['Max: am Meeting, Lena bestätigt erst 4 s nach dir', 'u3', 'running', () => { meet(2); toast('Du bist Max. Lena hat gewählt, bestätigt aber erst nach dir.') }],
    ['Max: Satellitenbild schon im Vorrat → einsetzen', 'u3', 'running', () => { meet(1); toast('Du bist Max. Das Satellitenbild aus dem Meeting liegt im Vorrat.') }],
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
