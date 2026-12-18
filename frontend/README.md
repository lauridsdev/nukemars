# Frontend

Die Webseite, auf der die Person fragt, den Guide mit Quellen bekommt und die Quest startet. Die Quest selbst läuft danach in der [Extension](../extension/README.md) neben der offiziellen Seite.

> Noch kein Code. Tech-Stack-Vorschlag: Next.js + React + Tailwind. Entscheidung in `docs/decisions/` festhalten.

## Aufgaben

1. **Startseite**: Großes Eingabefeld ("What do you need to get done?") mit Beispielfragen, Text oder Sprache.
2. **Guide**: Frage an den Retrieval-Agent (`POST /ask`, siehe [api-contracts.md](../docs/api-contracts.md)), Antwort mit Schritten, Preisen (mit Stand) und Quellen.
3. **Quest-Karte**: Wenn `next_step.quest_available`, direkt unter dem Guide: Ziel-Link, Anzahl Levels, Button **"Start quest"**.
4. **Übergabe**: Der Button öffnet die offizielle Seite in einem neuen Tab und gibt der Extension `use_case`, `language` und `chat_summary` mit.
5. **Extension fehlt?** Hinweis mit Installationslink. Ohne Extension trotzdem den Link zur offiziellen Seite zeigen.
6. **Hinweis vor der Freigabe**: Was Mazed sieht (nur den geteilten Tab) und was nicht.

## Grundsätze

- Einfache Sprache, große Schrift, barrierefrei (Kontrast, Tastatur, Screenreader)
- Mehrsprachig vorbereiten (mindestens Deutsch und Englisch). Mazed spricht in der Beta nur Englisch.
- Spielerischer, eigener Look. Klar als unabhängiges Projekt erkennbar: kein Bundesadler, keine Kopie des Designs von oesterreich.gv.at oder ASFINAG.

## Geplante Struktur

```
frontend/
├── README.md
├── app/             # Startseite, Guide
├── components/      # Eingabe, Guide, Quellenliste, Quest-Karte
└── lib/             # API-Client Retrieval-Agent, Übergabe an die Extension
```
