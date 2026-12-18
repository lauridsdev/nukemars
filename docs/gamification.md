# Konzept: Amtsweg als Quest

Stand: 18.12.2026. Das ist unser Hauptkonzept. Überblick: [vision.md](vision.md), Demo-Ablauf: [user-flows.md](user-flows.md).

## Die Idee in einem Satz

Der Amtsweg wird zu einer **Quest mit Levels**: Auf der offiziellen Seite öffnet sich rechts eine Seitenleiste mit einer Roadmap im **Fog of War**. Jedes erledigte Feld ist ein **Level-up**. Mazed spricht dabei als Begleiter mit der Person und hilft, wenn sie feststeckt.

## Spielelemente

| Element | Wie es aussieht | Zweck |
| --- | --- | --- |
| **Quest** | "Get your digital vignette", mit Titel und Anzahl Levels | Klares Ziel statt "Formular ausfüllen" |
| **Roadmap** | Weg mit Stationen in der Seitenleiste | Man sieht, wo man ist und wie viel fehlt |
| **Fog of War** | Kommende Levels nur als Umriss, Anzahl sichtbar | Neugier, aber nicht überfordern |
| **Level-up** | Kurze Animation, nächste Station wird aufgedeckt, Mazed sagt einen Satz | Belohnung für jeden kleinen Schritt |
| **Tipp / Hilfe** | Button "I'm stuck" pro Level, oder einfach Mazed fragen | Hilfe genau dort, wo man hängt |
| **Falle** | Markierte Stelle, an der viele scheitern (z. B. Kennzeichen-Format) | Mazed warnt vorher, "Boss-Moment" |
| **Quest geschafft** | Abschluss-Screen mit Zusammenfassung und Quellen | Abschluss und nächste Schritte |

Für die Vignette: Thema **Autobahnfahrt**, jedes Level ist eine Ausfahrt (Idee aus dem Shop-Durchlauf).

## Ablauf

1. **Frage und Guide** auf unserer Webseite, darunter die Karte **"Start quest"** mit Link zur offiziellen Seite.
2. **Quest laden**: Für die Demo ist die Quest vorgebaut ([`mazed-integration/flows/vignette.md`](../mazed-integration/flows/vignette.md)). Später baut ein LLM sie aus Flow-Dokument und Seitenstruktur.
3. **Quest spielen**: Offizielle Seite im Tab, Seitenleiste rechts, Mazed im LiveKit-Raum. Level-up, sobald die Extension das Feld als ausgefüllt erkennt.
4. **Quest geschafft**: Zusammenfassung. Den letzten, verbindlichen Klick (Bestellen, Absenden) macht immer die Person selbst.

## Fortschritt erkennen

| Option | Vorteil | Nachteil |
| --- | --- | --- |
| **A: Content Script prüft das DOM** ("Feld nicht leer", "Seite erreicht") | Schnell, zuverlässig | Braucht Selektoren pro Seite |
| B: Percept-1 erkennt es im Bild | Keine Selektoren | Langsamer, unsicher |
| C: Person klickt "Done" | Immer möglich | Weniger magisch |

**Entscheidung für die Demo:** A als Hauptweg, C als Fallback in jedem Level. Percept-1 nur für Erklärungen.

**Datenschutz:** Die Extension prüft nur **ob** ein Feld ausgefüllt ist, nie **was** drinsteht. Keine Werte auslesen, speichern oder verschicken.

## Extension ↔ Mazed

Die Seitenleiste ist Teilnehmerin im LiveKit-Raum. Sie schickt Level-Events als Datennachricht an den Worker, der Percept-1 passend sprechen lässt. Format: [api-contracts.md](api-contracts.md), Abschnitt 4.

Fallback, falls das nicht rechtzeitig klappt: Mazed bekommt die ganze Quest in die Instructions und erkennt das Level am Bild der Seite. Die Roadmap in der Seitenleiste läuft dann trotzdem per DOM.

## Prompt für Mazed (Kern)

- Rolle: freundlicher Quest-Begleiter, kurze Sätze, ein Schritt nach dem anderen. Englisch (Beta).
- Kennt: Quest, aktuelles Level, Chat-Zusammenfassung.
- Feiert Level-ups kurz, ohne zu übertreiben.
- Warnt vor Fallen, bevor die Person hineinläuft.
- Fakten (Preise, Fristen) nur aus Quest oder Retrieval, mit Stand der Quelle.
- Ablage: `livekit-agent/nukemars_agent/guide.py`.

## Leitplanken

- **Agent füllt nichts aus.** Weder Mazed noch Extension tragen Werte ein oder klicken.
- **Sensible Felder** (`sensitive: true`, z. B. Zahlungsdaten, Passwörter, Ausweisnummern): Mazed sagt nur "Type this yourself", fragt nicht danach, liest nichts vor.
- **Verbindliche Buttons** (Bestellen, Absenden) setzt die Quest nie als Ziel. Die Person entscheidet selbst.
- Kein Druck: keine Zeitlimits, keine Strafen, kein "verloren". Abbrechen ist okay.
- Kein offizieller Look. Die Seitenleiste ist klar unser unabhängiges Projekt.
- Die Extension läuft nur auf den Hosts der Quest (`allowed_hosts`).

## Risiken

- **Shop ändert sich**: Selektoren vor der Demo prüfen, Fallback-Video bereithalten.
- **Tab-Freigabe aus der Seitenleiste**: noch nicht getestet. Notfalls teilt die Person den Tab über unsere Webseite oder den Playground.
- **Nur Englisch**: Die Demo läuft auf Englisch, der Shop ist deutsch. Mazed übersetzt Begriffe.
- **Echte Bestellung**: In der Demo nie "Zahlungspflichtig bestellen" klicken.

## Hackathon-Scope

**Muss:**
1. Frage → Guide mit Quellen → Karte "Start quest".
2. Extension mit Seitenleiste: Roadmap, Fog of War, Level-up-Animation.
3. Vorgebaute Vignetten-Quest, Fortschritt per DOM plus "Done"-Button.
4. Percept-1 kennt die Quest und hilft bei Fragen.

**Kann:**
- Level-Events live an den Worker.
- Quest-Generator per LLM.
- Abschluss-Screen mit Badge.
- Zweite Quest (Hochzeitstermin Standesamt Wien).
