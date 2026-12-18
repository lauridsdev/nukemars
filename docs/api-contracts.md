# Schnittstellen zwischen den Teilen (Entwurf)

Dieses Dokument legt fest, welche Daten zwischen Frontend, Retrieval-Agent, Extension und LiveKit-Worker fließen. Feldnamen sind Vorschläge. Sobald das Team sie bestätigt, gilt dieses Dokument als Vertrag.

## 1. Frontend → Retrieval-Agent: Frage stellen

`POST /ask`

Anfrage:

| Feld | Typ | Beschreibung |
| --- | --- | --- |
| `question` | Text | Die Frage der Person |
| `language` | Text | z. B. `en`, `de` |
| `conversation_id` | Text, optional | Für Folgefragen im selben Chat |

Antwort:

| Feld | Typ | Beschreibung |
| --- | --- | --- |
| `answer` | Text (Markdown) | Der Guide in einfacher Sprache |
| `sources` | Liste | Je Quelle: `title`, `url`, `excerpt`, `retrieved_at` |
| `use_case` | Text oder leer | Erkannter Amtsweg, z. B. `vignette` |
| `next_step` | Objekt oder leer | `label`, `target_url`, `requires_id_austria`, `quest_available` |
| `confidence` | Zahl 0–1 | Wie sicher die Antwort durch Quellen belegt ist |

Regel: Jede Tatsachenaussage in `answer` braucht mindestens eine Quelle in `sources`. Ohne Quelle: "Dazu habe ich keine verlässliche Quelle gefunden." Gebühren und Fristen immer mit Stand der Quelle.

## 2. Frontend → Extension: Quest starten

Der Button "Start quest" öffnet `target_url` in einem neuen Tab und übergibt der Extension:

| Feld | Beschreibung |
| --- | --- |
| `use_case` | z. B. `vignette`, damit die passende Quest lädt |
| `language` | Sprache der Seitenleiste (Mazed spricht in der Beta nur Englisch) |
| `chat_summary` | Kurze Zusammenfassung des Chats, z. B. "Reise nach Italien im Jänner, Auto" |

Weg (offen): `chrome.runtime.sendMessage` von der Webseite (über `externally_connectable`) oder URL-Parameter.

## 3. Quest-Definition (gemeinsam genutzt)

Eine Quest pro Use Case. Menschlich lesbar in `mazed-integration/flows/<use_case>.md`, maschinenlesbar als `mazed-integration/quests/<use_case>.json`. Extension und Worker lesen dieselbe JSON.

```json
{
  "use_case": "vignette",
  "title": "Get your digital vignette",
  "target_url": "https://shop.asfinag.at/de/fahrzeugtypauswahl/",
  "allowed_hosts": ["shop.asfinag.at"],
  "levels": [
    {
      "id": "plate",
      "title": "Your plate number",
      "instruction": "Pick the country and type your plate number twice.",
      "page": { "url_contains": "/produktkauf/produktkonfiguration/" },
      "check": { "selectors": ["<Kennzeichen>", "<Kennzeichen-Wiederholung>"], "rule": "all_filled" },
      "help": "Use a hyphen instead of the coat of arms, e.g. W-12345X.",
      "sensitive": false
    }
  ],
  "finish": {
    "summary": "…",
    "stop_before": "Zahlungspflichtig bestellen",
    "sources": [{ "title": "…", "url": "…", "retrieved_at": "2026-12-18" }]
  }
}
```

| Feld | Beschreibung |
| --- | --- |
| `page.url_contains` | Auf welcher Seite das Level spielt. Ein Seitenwechsel kann allein ein Level abschließen. |
| `check.rule` | `all_filled`, `any_checked`, `page_reached` oder `manual` (Button "Done" in der Seitenleiste) |
| `sensitive` | `true` = Mazed fordert nur zum Selbst-Eintippen auf, nennt und fragt keine Werte |
| `stop_before` | Button, den die Quest nie als Ziel setzt (Zahlung, Absenden) |

Die Selektoren werden einmal im echten Shop ermittelt und eingefroren.

## 4. Extension → Worker: Level-Events

Die Seitenleiste ist Teilnehmerin im LiveKit-Raum und schickt Datennachrichten (Topic `quest`):

```json
{ "type": "quest_started", "use_case": "vignette", "chat_summary": "…" }
{ "type": "level_completed", "level_id": "plate", "next_level_id": "email" }
{ "type": "help_requested", "level_id": "plate" }
{ "type": "quest_finished" }
```

Regel: **Keine Feldinhalte** in den Events. Nur IDs und Zustände.

Der Worker reagiert z. B. mit einem kurzen Satz von Percept-1 ("Nice, plate number done. Level 5: your email.").

## 5. Worker → Retrieval-Agent: Fakten nachschlagen

Als `@function_tool` im Worker. Der Aufruf läuft in unserem Prozess, Mazed ruft unsere URL nicht selbst auf.

- `POST /ask` mit `use_case` als Zusatzkontext, oder
- `GET /use-cases/{id}` für Schritte, Preise und Quellen eines Use Cases.
