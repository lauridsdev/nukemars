# Konzept: Gamifizierter Amtsweg ("Quest")

Stand: 18.12.2026. Entwurf, noch nicht entschieden. Ergänzt [vision.md](vision.md) und [user-flows.md](user-flows.md).

## Die Idee in einem Satz

Der Amtsweg wird zu einer **Quest mit Levels**: Auf der offiziellen Seite öffnet sich rechts eine Seitenleiste mit einer Karte im "Fog of War". Jedes ausgefüllte Feld ist ein Level-up. Mazed spricht dabei als Begleiter mit der Person und hilft, wenn sie feststeckt.

## Warum

- Formulare wirken abschreckend. Kleine Schritte mit sichtbarem Fortschritt senken die Hürde.
- Die Person weiß immer: Wo bin ich, was kommt als Nächstes, wie viel fehlt noch?
- Das unterscheidet uns stärker von reinen Such-Bots wie America.gov.

## Der Ablauf

### 1. Frage und Guide (unsere Webseite)

1. Die Person fragt per Text oder Sprache: "Ich möchte meinen Reisepass erneuern."
2. Der Retrieval-Agent antwortet mit einem **Guide**: Schritte, Unterlagen, Kosten (mit Stand der Quelle), Quellen.
3. **Im selben Schritt** steht unter dem Guide eine Karte: "Du kannst das gleich hier erledigen" mit dem Link zur offiziellen Seite und dem Button **"Quest starten"**.

### 2. Quest erstellen (im Hintergrund)

4. Beim Klick wird aus dem Use Case eine **Quest** gebaut: Liste von Levels, je Level ein Ziel ("Trag deinen Vornamen ein"), das passende Formularfeld und Hilfetexte.
5. Hackathon: Die Quest für `reisepass` ist **vorgebaut** (aus `mazed-integration/flows/reisepass.md`). Später kann ein LLM sie aus Flow-Dokument und Seitenstruktur generieren ("Prompt, der den Prozess gamifiziert").

### 3. Quest spielen (offizielle Seite + Seitenleiste + Mazed)

6. Die offizielle Seite öffnet sich in einem neuen Tab. Rechts öffnet sich die **Seitenleiste** (Chrome Extension, Side Panel).
7. Mazed startet und begrüßt: "Deine Challenge: Neuer Reisepass. 6 Levels. Los geht's mit Level 1: dein Name."
8. Die Seitenleiste zeigt die **Roadmap**:
   - Erledigte Levels: aufgedeckt, mit Haken.
   - Aktuelles Level: hervorgehoben, mit kurzer Anweisung.
   - Kommende Levels: im **Fog of War**, nur als Umriss. Man sieht, wie viele noch kommen, aber nicht die Details.
9. Die Person füllt das Feld aus. Die Extension erkennt "Feld ist ausgefüllt" → **Level-up**-Animation, nächstes Level wird aufgedeckt, Mazed sagt: "Super, Name erledigt. Level 2: Geburtsdatum."
10. Steckt die Person fest, fragt sie Mazed: "Was muss ich hier eintragen?" Mazed sieht den Bildschirm, kennt das aktuelle Level und erklärt.
11. **Abschluss**: Letztes Level erledigt → "Quest geschafft"-Screen mit Zusammenfassung: was jetzt passiert und was man zum Termin mitnehmen muss.

## Beispiel-Levels (Reisepass, Platzhalter)

> **Fachlich prüfen!** Der Reisepass wird nicht komplett online beantragt. Persönliches Erscheinen ist Pflicht. Welche Felder es online wirklich gibt (z. B. bei der Terminbuchung), müssen wir auf der echten Seite nachsehen. Die Liste unten ist nur ein Beispiel für die Struktur.

| Level | Ziel | Art |
| --- | --- | --- |
| 1 | Richtige Seite finden ("Termin buchen") | Navigation |
| 2 | Vorname und Nachname eintragen | Feld |
| 3 | Geburtsdatum eintragen | Feld |
| 4 | Behörde / Standort wählen | Auswahl |
| 5 | Termin auswählen | Auswahl |
| 6 | Absenden (die Person klickt selbst) | Abschluss |
| Bonus | Checkliste für den Termin: Foto, alter Pass, Gebühr | Info |

Levels können auch **Navigation** sein, nicht nur Felder. So passt das Konzept auch auf Seiten, wo man erst durch Menüs muss.

## Was wir dafür brauchen

### Komponenten

| Komponente | Aufgabe | Ort |
| --- | --- | --- |
| Frontend (Webseite) | Chat, Guide, Karte "Quest starten", Übergabe an Extension + Mazed | `frontend/` |
| Retrieval-Agent | Guide mit Quellen; liefert Use Case + Ziel-URL | `retrieval-agent/` |
| **Quest-Definition** | Levels pro Use Case (JSON), vorgebaut für die Demo | neu, z. B. `mazed-integration/quests/` |
| **Chrome Extension** (neu) | Side Panel mit Roadmap, Fog of War, Level-up; erkennt Fortschritt auf der Seite | neu, z. B. `extension/` |
| Mazed-Agent | Sprache, sieht Bildschirm, kennt aktuelles Level, hilft bei Fragen | `mazed-integration/` |
| Optional: Quest-Generator | LLM baut aus Flow-Dokument + Seiten-DOM eine Quest | später |

### Fortschritt erkennen: wer entscheidet "Level geschafft"?

| Option | Vorteil | Nachteil |
| --- | --- | --- |
| **A: Extension liest DOM** (Content Script prüft, ob Feld X nicht leer ist) | Zuverlässig, schnell, deterministisch | Braucht stabile Selektoren pro Seite; Seiten können sich ändern |
| B: Mazed erkennt es über das Bild | Keine Selektoren nötig | Langsamer, unsicherer, unklar ob Mazed Events nach außen senden kann |
| C: Person klickt "Erledigt" | Immer möglich, Fallback | Weniger magisch |

**Vorschlag:** A als Hauptweg, C als Fallback-Button in jedem Level. B nur für Erklärungen.

**Wichtig für Datenschutz:** Die Extension prüft nur **ob** ein Feld ausgefüllt ist, nie **was** drinsteht. Keine Werte auslesen, speichern oder verschicken.

### Synchronisation Extension ↔ Mazed

Mazed muss wissen, in welchem Level die Person ist, damit es passend redet. Möglichkeiten:

1. Extension schickt Level-Events an ein kleines Backend (`POST /quest/{session}/progress`); Mazed liest den Stand per Native Action.
2. Mazed läuft **im Side Panel** der Extension (falls Mazed einbettbar ist). Dann kann die Extension den Stand direkt als Variable übergeben.
3. Fallback: Mazed sieht die Roadmap in der Seitenleiste über die Bildschirmfreigabe und liest den Stand von dort ab.

Option 3 ist ein guter Hackathon-Trick: Wenn der ganze Bildschirm (oder Fenster) geteilt wird, sieht Mazed die Roadmap ohnehin.

### Quest-Format (Entwurf)

```json
{
  "use_case": "reisepass",
  "title": "Neuer Reisepass",
  "target_url": "https://...",
  "levels": [
    {
      "id": "name",
      "title": "Dein Name",
      "instruction": "Trag deinen Vor- und Nachnamen ein.",
      "type": "field",
      "check": { "selector": "#firstName, #lastName", "rule": "not_empty" },
      "help": "So wie im alten Pass.",
      "sensitive": false
    }
  ],
  "finish": { "summary": "...", "bring_along": ["Passfoto", "alter Pass"], "sources": [] }
}
```

Bei Bestätigung kommt das Format als Abschnitt 5 in [api-contracts.md](api-contracts.md).

### Prompt für Mazed (Kern)

- Rolle: freundlicher Quest-Begleiter, kurze Sätze, ein Schritt nach dem anderen.
- Bekommt: Quest-Definition, aktuelles Level, Chat-Zusammenfassung, Sprache.
- Feiert Level-ups kurz ("Level 2 geschafft!"), ohne zu übertreiben.
- Fakten (Gebühren, Unterlagen) nur aus der Quest/Retrieval, mit Stand der Quelle.
- Ablage: `mazed-integration/agent-config/`.

## Leitplanken (gelten auch in der Quest)

- **Agent füllt nichts aus.** Weder Mazed noch Extension tragen Werte ein. Die Person tippt und klickt selbst.
- **Sensible Felder** (Passnummer, SV-Nummer, Passwort, ID-Austria-Login) sind eigene Levels mit `sensitive: true`: Mazed sagt nur "Trag hier selbst deine Passnummer ein", fragt nicht danach und liest nichts vor.
- Kein Druck durch Gamification: keine Zeitlimits, keine Strafen, kein "Du hast verloren". Abbrechen und später weitermachen ist okay.
- Kein offizieller Look: Die Seitenleiste ist klar unser unabhängiges Projekt, kein Bundesadler.
- Die Extension läuft nur auf einer Allowlist von Domains (die Ziel-Seiten der Use Cases), nicht auf allen Seiten.

## Risiken und offene Punkte

- **Reisepass hat kaum Online-Formular.** Wenn es zu wenige echte Felder gibt, Optionen:
  - Quest über Info + Terminbuchung + Checkliste bauen.
  - Für die Demo einen Use Case mit echtem Online-Formular wählen (z. B. Wahlkarte, Meldebestätigung, Strafregisterbescheinigung) und fachlich prüfen.
  - Notfalls ein **eigenes Demo-Formular** (klar als Nachbau markiert), damit die Selektoren stabil sind.
- **ID-Austria-Login** unterbricht den Flow und läuft am Handy. Als eigenes Level "Login mit ID Austria" darstellen; Mazed erklärt, schaut aber nicht in die App.
- **Mazed-Einbindung** (Side Panel? Bildschirmfreigabe aus der Extension?) ist ungeklärt, siehe [research/mazed.md](research/mazed.md).
- **Selektoren** der offiziellen Seite können sich ändern. Für die Demo vorher prüfen und einfrieren.
- Bildschirmfreigabe: Wenn nur ein Tab geteilt wird, sieht Mazed das Side Panel nicht (wichtig für Sync-Option 3).

## Hackathon-Scope (Vorschlag)

**Muss:**
1. Chat → Guide mit Quellen → Karte "Quest starten" mit Link.
2. Chrome Extension mit Side Panel: Roadmap, Fog of War, Level-up-Animation.
3. Vorgebaute Quest (JSON) für einen Use Case, Fortschritt per DOM-Check + "Erledigt"-Button.
4. Mazed redet parallel, kennt die Quest, hilft bei Fragen.

**Kann:**
- Automatische Sync Extension → Mazed.
- Quest-Generator per LLM.
- Abschluss-Screen mit "Badge" und Checkliste zum Teilen/Drucken.
