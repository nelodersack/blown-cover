# Product

<!-- impeccable:product-schema 1 -->

> Stand 19.12.2026, aus Repo, CHANGELOG, Konzepten und Gesprächen abgeleitet; Grundgefühl, Anti-Vorbilder und Draußen-Lesbarkeit am 19.12. von Manuel bestätigt.

## Platform

web

(Mobile Web-App als eine Datei `index.html`. Die Android-App ist nur eine WebView-Hülle um die Live-Seite, iPhone nur über den Browser. Deshalb `web`, nicht `android`.)

## Users

- **Spieler:** Freundesgruppen von etwa 4 bis 20 Leuten, die sich draußen in einer Stadt treffen (bisher Graz) und eine Runde von 30 bis 120 Minuten spielen. Jeder hat sein eigenes Handy in der Hand. Typischer Anlass: ein Treffen oder eine Geburtstagsrunde mit 12 Gästen.
- **Host:** eine Person der Gruppe (meist Manuel), die die Lobby erstellt, die Regeln einstellt und die Runde startet. Er kennt das Spiel gut, die anderen oft nicht oder nur von einer früheren Runde.
- **Neue Mitspieler:** kommen über einen Einladungslink oder Code dazu, haben die App oft zum ersten Mal offen und müssen in einer Minute verstehen, was sie tun sollen.
- **Zuschauer:** kommen per Link in ein laufendes Spiel und sehen alles.
- **Nach der Runde:** alle schauen gemeinsam Ergebnis und Replay an, oft auf einem Handy in der Gruppe oder am PC/Beamer.

## Product Purpose

Blown Cover macht aus Verstecken und Fangen in der echten Stadt ein faires, spannendes Spiel: Hunter jagen Hider in einer GPS-Zone, die schrumpft. Pings verraten die Hider in festen Abständen, Aufgaben und Boni geben beiden Seiten etwas zu tun. Erfolg heißt: Die Runde ist spannend bis zum Schluss (Balancing-Ziel etwa 50 % Hider-Siege), niemand fühlt sich betrogen, und alle wollen danach das Replay sehen und noch eine Runde spielen.

## Positioning

Eine Agentengeschichte, die man selbst durch die Stadt läuft. Jede Runde ist eine „Operation“ mit eigenem Namen und Missionsbriefing, die Hider sind aufgeflogene Agenten (daher „Blown Cover“), die Aufgaben heißen Dead Drop, Meeting, Safehouse, Terminal, Informant. Dazu Mechaniken, die es so in normalen GPS-Spielen nicht gibt: schrumpfende Zone mit Pings, Festsetzen, Kompromittierung, Kopfgeld-Teams, Zombie-Modus, und ein Replay mit Blickwinkeln der einzelnen Seiten.

## Operating Context

- Draußen, unterwegs, oft gehend oder rennend, Handy in einer Hand. Blicke aufs Handy sind kurz, zwischen Laufen und Umschauen.
- Tageslicht bis Dämmerung, auch pralle Sonne (Lesbarkeit draußen). Abends auch dunkel.
- Mobiles Netz kann kurz wegfallen (Funklöcher), GPS kann springen.
- Display kann ausgehen; die App soll trotzdem weiterlaufen und mit Vibration/Ton alarmieren (Fang-Alarm, Festsetzen).
- Vor dem Spiel: alle stehen zusammen, der Host richtet die Lobby ein, die anderen treten bei. Nach dem Spiel: alle treffen sich wieder, Ergebnis und Replay.
- Getestet wird viel im Testmodus (`#test`): mehrere Browser-Tabs, Standort per Kartenklick.

## Capabilities and Constraints

- Modi: Untertauchen, Mission, Zombie, Kopfgeld (Teams) mit Informanten.
- Karte zuerst: Die Karte ist immer da, alles andere liegt darüber (Kopfleiste, Dock unten, Blätter).
- Eine Datei `index.html`, Leaflet + MapLibre, Firebase Realtime Database; keine Build-Kette, keine Frameworks.
- Schriften lokal (Barlow, Barlow Condensed), Karten von OpenFreeMap; Content-Security-Policy erlaubt nur eigene Dateien und wenige Hosts.
- Deutsche Oberfläche, Begriffe aus der Agentenwelt (siehe Positioning). „Hunter“ und „Hider“ bleiben englisch.
- Manuels Regeln: Alle Dialoge im App-Design, nie Browser-Dialoge. Das Design nur ändern, wenn er es will. Mockups aus echtem App-CSS.
- Offen: Englisch-Umschalter (geparkt).

## Brand Commitments

- Name „Blown Cover“, Logo: rote Zielscheibe, Schriftzug in Versalien.
- Ton: knapp, direkt, mit Agenten-Augenzwinkern in Briefing, Operationsnamen und Meldungen; Regeltexte sachlich.
- Briefing im Dossier-Stil („Streng geheim“), Spielregeln-PDF ebenfalls im Dossier-Stil.
- Farbbedeutungen sind festgelegt: Aufgaben lila, Fang rot, Boni blau, Sichtbarkeit/Strafe orange, kompromittiert magenta, Zombie grün; Hunter = Dreieck, Hider = Kreis, Spielerfarbe mit Anfangsbuchstabe.
- Bleiben sollen (Manuel, 18.12.): cleaner Look, runde Ecken, die Farbpalette, die Karte.
- Grundgefühl (Manuel, 19.12.): „Einsatzzentrale“ – nüchtern, präzise, wie ein Werkzeug; die Agentengeschichte muss nicht auf Krampf erzählt werden.
- Auf keinen Fall (Manuel, 19.12.): KI-Look, überfüllt, allzu bunt, uneinheitlich.

## Evidence on Hand

- Echte Runden: Analyse-Dateien L7VAKL, 35P7RK, DZLMEM, MEBR75, H7R6KS; Runden-Statistik unter `?statistik`.
- Spielregeln-PDF (`spielregeln.pdf`), Erklärvideo, Spielerklärung in der App.
- Keine Nutzerzahlen, keine Bewertungen, keine Presse: nichts davon erfinden.

## Product Principles

1. **Ein Blick reicht.** Wer läuft, hat eine Sekunde: Zustand, Zeit und die eine nächste Aktion müssen sofort lesbar sein.
2. **Fair und ehrlich.** Jeder sieht genau, was er im Spiel sehen darf, und versteht, warum etwas passiert (Ping, Fang, Strafe).
3. **Die Karte ist das Spielfeld.** Bedienelemente verdecken so wenig Karte wie möglich.
4. **Die Geschichte trägt leise.** Agentenwelt in Namen, Briefing und Momenten wie Fang oder Sieg, nie krampfhaft und nicht als Dekoration auf jedem Knopf (Manuel, 19.12.).
5. **Gemeinsames Erlebnis.** Lobby, Spielstart, Ergebnis und Replay sind Momente für die ganze Gruppe.

## Accessibility & Inclusion

- Lesbarkeit draußen in der Sonne im Hinterkopf behalten, aber kein eigenes Ziel, dem das Design untergeordnet wird (Manuel, 19.12.).
- Große Tippflächen für Bedienung im Gehen, Hauptaktionen unten im Dock (einhändig).
- Alarme nicht nur über Farbe: Vibration und Ton (vorhanden).
