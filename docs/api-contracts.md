# Schnittstellen zwischen den Teilen (Entwurf)

Dieses Dokument legt fest, welche Daten zwischen Frontend, Retrieval-Agent und Mazed fließen. Feldnamen sind Vorschläge. Sobald das Team sie bestätigt, gilt dieses Dokument als Vertrag.

## 1. Frontend → Retrieval-Agent: Frage stellen

Vorschlag: `POST /ask`

Anfrage:

| Feld | Typ | Beschreibung |
| --- | --- | --- |
| `question` | Text | Die Frage der Person |
| `language` | Text | z. B. `de`, `en`, `tr`, `bcs` |
| `conversation_id` | Text, optional | Für Folgefragen im selben Chat |

Antwort:

| Feld | Typ | Beschreibung |
| --- | --- | --- |
| `answer` | Text (Markdown) | Die Antwort in einfacher Sprache |
| `sources` | Liste | Je Quelle: `title`, `url`, `excerpt` |
| `use_case` | Text oder leer | Erkannter Amtsweg, z. B. `reisepass` |
| `next_step` | Objekt oder leer | `label`, `target_url`, `requires_id_austria`, `guided_available` |
| `confidence` | Zahl 0–1 | Wie sicher die Antwort durch Quellen belegt ist |

Regel: Jede Tatsachenaussage in `answer` muss durch mindestens eine Quelle in `sources` belegt sein. Ohne Quelle antwortet der Agent mit "Dazu habe ich keine verlässliche Quelle gefunden".

## 2. Frontend → Mazed: Begleitete Session starten

Hängt davon ab, wie Mazed eingebunden wird (siehe [research/mazed.md](research/mazed.md)). Diese Daten wollen wir mitgeben, egal ob per Widget-Parameter, URL oder API:

| Feld | Beschreibung |
| --- | --- |
| `use_case` | z. B. `reisepass`, damit der passende Ablauf in Mazed startet |
| `target_url` | Die offizielle Seite, die die Person öffnen soll |
| `language` | Gesprächssprache |
| `chat_summary` | Kurze Zusammenfassung des bisherigen Chats |

## 3. Mazed → Retrieval-Agent: Fakten nachschlagen

Während der Begleitung fragt Mazed bei Bedarf nach (über "Native Actions"/API-Aufrufe, falls Mazed das so unterstützt):

- Vorschlag: derselbe Endpunkt `POST /ask` mit `use_case` als Zusatzkontext, oder
- ein schlanker Endpunkt `GET /use-cases/{id}` mit den Schritten, Unterlagen und Gebühren eines Amtswegs.

## 4. Use-Case-Beschreibung (gemeinsam genutzt)

Jeder unterstützte Amtsweg wird einmal strukturiert beschrieben und von Retrieval-Agent und Mazed-Agent genutzt. Ort: `mazed-integration/flows/<use_case>.md`.

Inhalt pro Use Case:

- Ziel und zuständige Behörde
- Offizielle Einstiegs-URL
- Voraussetzungen und Unterlagen
- Kosten
- Schritte auf der Webseite, je Schritt: was man sieht, wo man klickt, typische Fehler
- Quellen
