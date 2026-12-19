---
name: Blown Cover
description: IRL-Versteckspiel in der Stadt – Hunter gegen Hider, schrumpfende GPS-Zone, Pings
colors:
  graphite-bg: "#16191c"
  graphite-panel: "#1e2125"
  graphite-raised: "#272b30"
  graphite-selected: "#3b4148"
  line: "#363b42"
  line-soft: "#2e3238"
  paper-text: "#e4e2dd"
  muted-text: "#9ca1a8"
  signal-red: "#e5484d"
  field-green: "#3fb56a"
  ping-orange: "#ff8a1f"
  extra-ping-amber: "#ffb03b"
  live-orange: "#ff5f1f"
  task-violet: "#7c6cff"
  compromised-magenta: "#e2459b"
  bonus-blue: "#4fb3f0"
  self-blue: "#1e7cf0"
  neutral-grey: "#7a8696"
typography:
  display-1:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "40px"
    fontWeight: 700
    lineHeight: 1
  display-2:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "30px"
    fontWeight: 700
    lineHeight: 1.05
  display-3:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "21px"
    fontWeight: 700
    lineHeight: 1.1
  number:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 600
    lineHeight: 1.1
    fontFeature: "tnum"
  button:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: 1.2
  body:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.4
  body-strong:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    lineHeight: 1.3
  small:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.35
  small-strong:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1.3
  label:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "0.1em"
rounded:
  r-s: "6px"
  r-m: "10px"
  r-l: "14px"
  r-xl: "20px"
  r-p: "99px"
spacing:
  gap-s: "6px"
  gap-m: "10px"
  edge: "14px"
components:
  button-primary:
    backgroundColor: "{colors.signal-red}"
    textColor: "{colors.paper-text}"
    typography: "{typography.button}"
    rounded: "{rounded.r-m}"
    height: "52px"
    padding: "0 16px"
  button-secondary:
    backgroundColor: "{colors.graphite-raised}"
    textColor: "{colors.paper-text}"
    typography: "{typography.button}"
    rounded: "{rounded.r-m}"
    height: "52px"
  button-task:
    backgroundColor: "{colors.task-violet}"
    textColor: "{colors.paper-text}"
    rounded: "{rounded.r-m}"
    height: "52px"
  button-text:
    textColor: "{colors.muted-text}"
    height: "36px"
  icon-button:
    backgroundColor: "{colors.graphite-raised}"
    rounded: "{rounded.r-m}"
    size: "44px"
  top-bar:
    backgroundColor: "{colors.graphite-panel}"
    rounded: "{rounded.r-l}"
    height: "50px"
  dock:
    backgroundColor: "{colors.graphite-panel}"
    rounded: "{rounded.r-xl}"
    padding: "12px 14px 14px"
  sheet:
    backgroundColor: "{colors.graphite-panel}"
    rounded: "{rounded.r-xl}"
  hint-pill:
    backgroundColor: "{colors.graphite-panel}"
    textColor: "{colors.paper-text}"
    typography: "{typography.small}"
    rounded: "{rounded.r-p}"
    height: "38px"
---

# Design System: Blown Cover

<!-- Erfasst am 19.12.2026 aus index.html (Zweig design, §CSS-BASIS, §CSS-GERUEST, §CSS-KLAR) mit Impeccable „document“ (Scan). Ältere Regeln vor §CSS-GERUEST gelten nur noch, wo das Gerüst sie nicht ersetzt. -->

## Overview

**Creative North Star: „Die Einsatzzentrale“**

Blown Cover sieht aus wie ein Werkzeug, mit dem man eine Operation führt: eine ruhige graphitfarbene Oberfläche über einer hellen Stadtkarte, darauf wenige klar benannte Signale. Die Karte ist das Spielfeld und bekommt den meisten Platz; Bedienung sitzt am Rand (Kopfleiste oben, Kartenleiste rechts, Dock unten) und rückt aus dem Weg. Farbe ist Information, nie Schmuck: jede Farbe hat genau eine Bedeutung im Spiel.

Die Agentenwelt lebt in Wörtern und in wenigen großen Momenten (Briefing, Fang-Alarm, Siegerbild), nicht in Ornamenten. Kein Tarnmuster, kein Terminal-Grün, keine Code-Schrift, keine Stempel auf Bedienelementen. Abgelehnt sind ausdrücklich: KI-Look (Verläufe, Glanz, gleichförmige Kartenstapel, Emojis), Überfülle, zu viel Buntheit und Uneinheitlichkeit.

**Key Characteristics:**
- Graphit statt Schwarz, gedämpftes Papierweiß statt Reinweiß.
- Eine Aktionsfarbe (Signalrot) für die eine Hauptaktion.
- Feste Stufen für Schrift, Radien und Höhen; nichts dazwischen.
- Flach mit Tonstufen; Schatten nur, wo etwas über der Karte schwebt.
- Formen tragen Rollen: Dreieck Hunter, Kreis Hider, abgerundetes Quadrat Aufgabe, Raute Informant.

## Colors

Ein ruhiger Graphit-Grund mit einer kleinen Zahl gesättigter Signalfarben, die jeweils eine Spielbedeutung haben.

### Primary
- **Signal Red** (#e5484d): die Hauptaktion (Starten, Fang melden, Bestätigen), Logo, roter Punkt für Neues, Gefahr und Fang. Nie für Flächen oder Text in Menge.

### Secondary (Bedeutungsfarben)
- **Task Violet** (#7c6cff): Aufgaben (Dead Drop, Meeting, Safehouse, Terminal) auf Karte, Dock und Knöpfen.
- **Bonus Blue** (#4fb3f0): Boni der Hider und deren Zähler.
- **Ping Orange** (#ff8a1f): Ping, Sichtbarkeit und Strafe; pulsiert, wenn es drängt.
- **Extra-Ping Amber** (#ffb03b) und **Live Orange** (#ff5f1f): Extra-Ping und Live-Ortung, Verwandte des Ping-Orange.
- **Compromised Magenta** (#e2459b): verratene Aufgabe (Aufgabe + Gefahr).
- **Field Green** (#3fb56a): Erfolg, Zombie-Modus.
- **Self Blue** (#1e7cf0): der eigene Standortpunkt.

### Neutral
- **Graphite** (#16191c): Grund unter allem.
- **Graphite Panel** (#1e2125): Kopfleiste, Dock, Blätter (oben mit ~94 % Deckkraft über der Karte).
- **Graphite Raised** (#272b30): Knöpfe zweiter Ordnung, Symbolkacheln, Eingaben.
- **Graphite Selected** (#3b4148): gewählter Zustand.
- **Line** (#363b42) / **Line Soft** (#2e3238): Trennlinien; innerhalb von Leisten auch Weiß mit 7 % Deckkraft.
- **Paper Text** (#e4e2dd): Text. **Muted Text** (#9ca1a8): Nebeninfo und Beschriftungen.

### Named Rules
**The One Action Rule.** Pro Bildschirm trägt höchstens ein Knopf Signalrot. Alles andere ist Graphit Raised oder Text.

**The Meaning Rule.** Eine Farbe heißt im ganzen Spiel dasselbe. Wer eine neue Farbe braucht, braucht eine neue Bedeutung, und die gibt es selten.

## Typography

**Display:** Barlow Condensed 700 (Fallback Arial Narrow) – schmal, bestimmt, für Namen und große Zahlen.
**Body:** Barlow 400/600 (Fallback system-ui) – nüchtern und gut lesbar im Gehen. Ziffern immer tabellarisch.

### Hierarchy
- **Display 1** (700, 40px/1): Siegerzeile, Vollbild-Alarme.
- **Display 2** (700, 30px/1.05): Überschriften von Vollbildern und großen Blättern.
- **Display 3** (700, 21px/1.1): Operationsname in der Kopfleiste, Blatt-Titel.
- **Number** (600, 19px/1.1, tabellarisch): Werte in der Kopfleiste und Countdowns.
- **Button** (600, 16px/1.2): Knopftext, Statuszeile im Dock.
- **Body / Body Strong** (400 bzw. 600, 15px): Fließtext, Listenzeilen.
- **Small / Small Strong** (400 bzw. 600, 13px): Nebenzeilen, Hinweiszeile.
- **Label** (600, 11px, Sperrung 0,1em, Versalien): nur die Beschriftungen über Werten in der Kopfleiste und vergleichbaren Kennzahlen.

### Named Rules
**The Eight Steps Rule.** Es gibt genau diese acht Stufen (`--t-*`). Neue Elemente nehmen eine davon; keine Zwischengrößen.

## Layout

Karte im Vollbild, darüber drei feste Zonen: Kopfleiste oben (10px Rand, Sicherheitsabstand oben), Kartenleiste rechts darunter (höchstens drei 44px-Knöpfe, 8px Abstand), Dock unten (Statuszeile, eine Hauptaktion, bis zu fünf Symbole; scrollt nie). Alles Weitere öffnet sich als Blatt von unten (bis 86 % Höhe). Die Hinweiszeile erscheint für ~4 s unter der Kopfleiste. Abstände 6 / 8 / 10 / 14px; Seitenrand im Dock 14px. Ab 900px Breite (PC/Beamer) bekommt das Replay eine Seitenleiste rechts. Bei Höhe ≤ 800px rücken Start und Intro enger.

## Elevation & Depth

Flach mit Tonstufen (Graphit → Panel → Raised → Selected). Schatten nur für Ebenen, die über der Karte schweben.

**Shadow Vocabulary:**
- `0 2px 10px #0003` – Kopfleiste, Hinweiszeile.
- `0 2px 8px #0003` – Knöpfe der Kartenleiste.
- `0 -4px 20px #0003` – Dock.
- `inset 0 -2px 0 var(--fg)` – gewählter Reiter (Unterstrich statt Fläche).

**The Map Owns Depth Rule.** Innerhalb von Dock und Blättern gibt es keine Schatten; Tiefe entsteht dort nur durch Tonstufen.

## Shapes

Weich, aber nicht verspielt. Radien nur aus fünf Stufen: 6px (Kleinteile, Fortschrittsbalken), 10px (Knöpfe, Kacheln, Eingaben), 14px (Kopfleiste, QR-Rahmen), 20px (obere Ecken von Dock und Blättern), Pille (Hinweiszeile, Chips, Blickwinkel- und Einladen-Pillen). Linien statt Kästen: Listen trennen mit 1px-Linien, nicht mit umrandeten Karten. Spielfiguren behalten ihre Formen (Dreieck, Kreis, Quadrat, Raute) in Karte, Dock, Replay und Intro gleich.

## Components

- **Hauptknopf** (`.btn`): bestimmt und groß. 52px hoch, 10px Radius, Signalrot mit weißem Text; Varianten `.t` lila (Aufgabe), `.or` orange (Ping/Sichtbarkeit), `.ok` grün, `.sec` Graphit Raised, `.txt` nur Text in Muted (36px). Gedrückt: drückt sich leicht ein, kein Browser-Aufleuchten (§CSS-TIPPEN). Fokus: 2px weißer Umriss mit 2px Abstand. Gesperrt: Graphit Raised mit Muted-Text.
- **Symbolknopf** (`.ib`, `#rail>button`, `#dock .bn`): 44px Quadrat, 10px Radius. In der Kartenleiste Panel mit Schatten, im Dock Graphit Raised mit farbigem Symbol nach Bedeutung; Zähler als kleine Pille oben rechts, Abklingzeit als Ring.
- **Kopfleiste** (`#top .bar`): Zellen mit Label über Wert, getrennt durch 7-%-Weiß-Linien; drängende Zelle wird orange und pulsiert (aus bei reduzierter Bewegung).
- **Dock** (`#dock`): Statuszeile (eigene Form, Rolle/Zustand, Countdown), darunter Hauptaktion und Symbole.
- **Blatt** (`.blatt`): ein Fenstertyp für alles (Rückfrage, Bonus, Aufgabe, Chat, Lagebericht, Einstellungen); gleitet von unten (0,28 s), wischbar, Titel in Display 3.
- **Hinweiszeile** (`#hint`): Pille mit farbigem Punkt nach Art; Dauerhinweis (GPS/Netz weg) rot.
- **Chip / Rundenkarte** (`.chip`, `.rk`): kleine Kachel mit Wert und Beschriftung, Graphit Raised; die Rundenkarte der Lobby fasst sechs davon.
- **Vollbild** (`#full`, `#fa`, `#fz`): für die großen Momente (Spielstart, Fang-Alarm, Festgesetzt, Ergebnis); zentriert, Display-Schrift, eine Aktion.

## Do's and Don'ts

### Do:
- **Do** nur die Stufen `--t-*`, `--r-*`, `--h-*` aus §CSS-BASIS verwenden.
- **Do** Farbe nur mit Bedeutung einsetzen: Aufgabe #7c6cff, Fang/Hauptaktion #e5484d, Bonus #4fb3f0, Ping/Strafe #ff8a1f, kompromittiert #e2459b.
- **Do** die Karte freihalten: neue Bedienung zuerst ins Dock oder in ein Blatt, nicht als weiteres schwebendes Element.
- **Do** Text in normaler Schreibung; Versalien nur für die 11px-Labels der Kennzahlen und den Logo-Schriftzug.
- **Do** Dialoge immer als Blatt im App-Design, nie `alert`/`confirm`.

### Don't:
- **Don't** Verläufe, Glanz, Glas-Effekte oder Emojis in der Oberfläche (KI-Look).
- **Don't** mehr als einen signalroten Knopf auf einem Bildschirm.
- **Don't** Code- oder Monospace-Schrift; JetBrains Mono ist seit 15.11. entfernt.
- **Don't** Inhalte in gleichförmige umrandete Karten zerhacken; Linien und Abstände gliedern.
- **Don't** Agenten-Dekor (Stempel, Tarnmuster, Schreibmaschine) auf Bedienelementen; die Geschichte gehört in Briefing, Namen und große Momente.
- **Don't** Zwischenwerte wie 12px-Radius oder 17px-Schrift erfinden.
