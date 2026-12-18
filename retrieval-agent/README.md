# Retrieval-Agent

Beantwortet Fragen zu Amtswegen auf Basis österreichischer Behördenquellen. Die Antwort ist der **Guide** vor der Quest: Schritte, Preise mit Stand, Quellen. Wenn es für den Use Case eine Quest gibt, setzt der Agent `next_step.quest_available`.

Der erste `POST /ask` steht in `api/server.py`. Er ruft Grok mit Websuche auf und formt die Antwort nach [api-contracts.md](../docs/api-contracts.md). Ein fester Index ersetzt diesen Aufruf später. Start: `python3 retrieval-agent/api/server.py` im Repo-Root, mit `LLM_RETRIEVAL_KEY` in `.env`.

## Aufgaben

1. **Quellen erfassen**: Seiten aus der Quellenliste laden, in Text umwandeln, in Abschnitte teilen.
2. **Index bauen**: Abschnitte mit Metadaten (URL, Titel, Behörde, Stand) speichern und durchsuchbar machen (Vektorsuche, optional zusätzlich Volltextsuche).
3. **Frage beantworten** (`POST /ask`):
   - passende Abschnitte suchen
   - Antwort in einfacher Sprache formulieren, nur aus den gefundenen Abschnitten
   - Quellen anhängen
   - Use Case erkennen und `next_step` füllen (`target_url`, `quest_available`)
4. **Fakten für den Worker**: Der LiveKit-Worker fragt per Function Tool nach (`/ask` oder `GET /use-cases/{id}`, siehe [api-contracts.md](../docs/api-contracts.md)).

## Regeln für Antworten

- Nur belegte Aussagen. Ohne Quelle: "Dazu habe ich keine verlässliche Quelle gefunden."
- Immer auf die offizielle Stelle verweisen.
- Keine Rechtsberatung, keine politischen Wertungen.
- Gebühren und Fristen mit Datum der Quelle angeben, weil sie sich ändern.

## Ablauf in der ersten Ausbaustufe

Für den Hackathon reicht ein **kleiner, vorab gebauter Index** nur für den Demo-Use-Case **Vignette** (oesterreich.gv.at-Seite zur Vignette, ASFINAG-Shop-Infos), optional Plan B Hochzeitstermin. Fakten und Quellen dazu stehen schon in [`mazed-integration/flows/vignette.md`](../mazed-integration/flows/vignette.md). Live-Crawling und tausende Seiten kommen später.

## Geplante Struktur

```
retrieval-agent/
├── README.md        # diese Datei
├── sources/         # Quellenliste und Notizen pro Quelle
├── ingest/          # Laden, Aufbereiten, Indexieren
├── api/             # HTTP-Endpunkte (/ask, /use-cases/{id})
└── eval/            # Testfragen mit erwarteten Quellen
```

## Quellen

Siehe [sources/README.md](sources/README.md).
