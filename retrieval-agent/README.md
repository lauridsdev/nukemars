# Retrieval-Agent

Beantwortet Fragen zu Amtswegen auf Basis österreichischer Behördenquellen. Jede Antwort hat Quellen und, wenn möglich, einen konkreten nächsten Schritt.

> Noch kein Code. Sprache (Vorschlag: Python + FastAPI), Sprachmodell und Vektordatenbank sind offen.

## Aufgaben

1. **Quellen erfassen**: Seiten aus der Quellenliste laden, in Text umwandeln, in Abschnitte teilen.
2. **Index bauen**: Abschnitte mit Metadaten (URL, Titel, Behörde, Stand) speichern und durchsuchbar machen (Vektorsuche, optional zusätzlich Volltextsuche).
3. **Frage beantworten** (`POST /ask`):
   - passende Abschnitte suchen
   - Antwort in einfacher Sprache formulieren, nur aus den gefundenen Abschnitten
   - Quellen anhängen
   - Use Case erkennen und `next_step` füllen
4. **Use-Case-Daten bereitstellen** für den Mazed-Agent (siehe [api-contracts.md](../docs/api-contracts.md)).

## Regeln für Antworten

- Nur belegte Aussagen. Ohne Quelle: "Dazu habe ich keine verlässliche Quelle gefunden."
- Immer auf die offizielle Stelle verweisen.
- Keine Rechtsberatung, keine politischen Wertungen.
- Gebühren und Fristen mit Datum der Quelle angeben, weil sie sich ändern.

## Ablauf in der ersten Ausbaustufe

Für den Hackathon reicht ein **kleiner, vorab gebauter Index** nur für die Demo-Use-Cases. Live-Crawling und tausende Seiten kommen später.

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
