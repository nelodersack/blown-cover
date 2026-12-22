# Befunde Prüfung 22.12. (Zweig `pruefung`)

## Typprüfung (dev/pruefung/typen.py)
- B1 Oktal-Literal `',01])` in js/18-briefing.js → `',1])` (gleicher Wert, behoben auf `pruefung`)
- B2 Symbol `clock` doppelt in `SV` (js/04-oberflaeche.js ~149), erste Fassung tot. Kosmetik.

## Generalprobe (dev/pruefung/generalprobe.py, 13 Browser, Spielzeit ×8)
- A Klassisch 13 (3H/10X): OK. Fänge, Fang-Ablehnung, Festsetzen, Dead Drop, Meeting, Safehouse, Terminal (gehackt, Gegenüberwachung), Boni (Satellitenbild, Hunter-Radar, Immunität), 3× Neuladen (Replay-Weg lückenlos dank rpKeep), 40 s offline („wieder verbunden“). Ergebnis bei allen, Replay-Upload 13/13, Statistik, Replay öffnet. Keine JS-Fehler.
- B Zombie 13 (2H/11X): OK, Infektion → Rolle hunter, sonst wie A. Keine JS-Fehler.
- Beobachtung (kein App-Fehler): Fangen ist vor Ende des Vorsprungs technisch möglich (rq prüft rs nicht), die App zeigt den Knopf aber erst danach.
- C Kopfgeld 13 (3 Teams, Informanten an): OK, Teamwertung im Ergebnis, Informanten erscheinen (Bot nutzt sie nicht). Keine JS-Fehler.
- D Mission 13: OK, Evakuierung (5 safe), Kompromittierung (`sol`) bei Dead Drop/Meeting. Keine JS-Fehler.
- E Klassisch, Host lädt neu und ist ab Mitte bis nach Spielende offline: Spielende/Ergebnis kommen ohne Host, Host-Replay wird nach dem Wiederverbinden hochgeladen. Rest: eine Fangmeldung des Hosts (offline gesendet) liegt nach Spielende als `pending` in der DB; harmlos (Fang-Alarm nur bei running, newRound löscht catches).

## Regelprüfung der Generalprobe (dev/pruefung/regeln_probe.js, alle Schreibvorgänge gegen db-rules)
- Klassisch 4868 Schreibvorgänge, 59 abgelehnt; Zombie 5674/25; Kopfgeld 4876/30; Mission 4179/29: ausschließlich Wettläufe („erstes Schreiben gewinnt“: Spielende, Hack-Ende, Fang auf schon gemeldeten Hider, doppelte Meldungen). Keine Regel-Lücke.

## Code-Durchsicht (Kern: Ablauf, Fang, Verbindung, Lobby-Aktionen, Aufgaben-Plan, Terminal)
- R1 (mittel, Regel-Frage) **Manuel 22.12.: bleibt so.** „Ja, erwischt“ wird überstimmt: ok() prüft catchWhy (Abstand ≤ 40 m, beide Standorte < 30 s alt). Bei GPS-Streuung in der Stadt (oft 20–50 m) oder kurz ohne Fix lehnt die App das ehrliche Ja ab („zu weit weg“), der Hunter muss neu melden. Vorschlag: bei ok() nicht mehr prüfen (Hider bestätigt selbst), Prüfung nur beim automatischen Fang nach 30 s.
- R2 (niedrig-mittel) **umgesetzt 22.12.** Neuladen ohne Netz während des Spiels: join() scheitert („Beitritt nicht möglich“), man landet auf dem Startbildschirm; erst erneutes Neuladen hilft. Vorschlag: bei gespeichertem Code automatisch alle 5 s neu versuchen, mit Hinweis.
- R3 (niedrig) **umgesetzt 22.12.** Zwei Hider starten den Hack gleichzeitig: der zweite bekommt „Hack bereits gestartet“ und muss nochmal tippen, um zu helfen. Vorschlag: bei Fehlschlag direkt als Helfer eintragen.
- R4 (niedrig) **umgesetzt 22.12. (nur der Host verteilt um; ist er > 30 s still, alle)** Aufgaben-Neuverteilung (ddPlan) rechnet jeder Client selbst; bei Verzögerung könnte ein freier Hider zwei Aufgaben bekommen. Unwahrscheinlich, nicht beobachtet.
- Geprüft, in Ordnung: Spielende ohne Host, Host-Übergabe, Fang-Zeitüberschreitung (veraltete Standorte → abgelehnt statt gefangen), Zeitbasis (Spielzeit überall now(), Date.now() nur für lokale Abstände), Signal-DQ ist Standard aus.

## Werkzeuge
- `python3 dev/pruefung/generalprobe.py <klassisch|zombie|kopfgeld|mission> [spieler] [hunter]` (Umgebung: FAKTOR Zeitraffer, DAUER Minuten, HOST=1 Host-Ausfall, OFFLINE Sekunden). Bot: `bot.js`, Datenbank: `memdb_netz.js` (Schreibvorgänge gelingen dort immer; ob Firebase sie annähme, prüft:)
- `node dev/pruefung/regeln_probe.js <database.rules.json> dev/out/probe_<szenario>_writes.jsonl`
- `python3 dev/pruefung/typen.py [--alle]` (tsc, `cd dev/pruefung && npm i --no-save typescript`)
