# Frontend

Die Webseite, auf der die Person fragt, den Guide mit Quellen bekommt und die Quest startet. Die Quest selbst läuft danach in der [Extension](../extension/README.md) neben der offiziellen Seite.

Next.js und React. Entscheidung: [docs/decisions/001-start-page.md](../docs/decisions/001-start-page.md).

```bash
# Repo-Root, braucht LLM_RETRIEVAL_KEY in .env
python3 retrieval-agent/api/server.py

# anderes Terminal
cd frontend
npm install
npm run dev
```

## Demo-Modus (Standard)

Ohne weitere Einstellung antwortet `/api/ask` immer mit derselben festen Vignetten-Antwort (`lib/demo.ts`), kein LLM, kein Retrieval-Agent nötig. Ablauf im Chat:

1. Frage stellen, z. B. „How do I buy a vignette?“
2. Recherche-Anzeige: Quellen durchsuchen, jede Quelle mit echtem Link lesen, Preise prüfen (`components/ResearchTrace.tsx`)
3. Antwort erscheint Wort für Wort (`components/GuideMessage.tsx`), danach Quellen und Quest-Karte
4. **„Start your journey“** öffnet den ASFINAG-Mautshop in einem neuen Tab

Für den echten Retrieval-Agent `ASK_MODE=live` in `frontend/.env.local` setzen.

Die Seite läuft auf [http://localhost:3000](http://localhost:3000). Der Agents-Playground aus `./scripts/demo.sh` nutzt denselben Port. Nur eines von beiden gleichzeitig starten.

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
- Look: 8-Bit, Rot-Weiß-Rot, Aufbau wie america.gov. Entscheidung: [docs/decisions/003-frontend-look.md](../docs/decisions/003-frontend-look.md). Pixel-Grafiken liegen als Code in `components/pixel/`.

## Geplante Struktur

```
frontend/
├── README.md
├── app/             # Startseite, Guide
├── components/      # Eingabe, Guide, Quellenliste, Quest-Karte
└── lib/             # API-Client Retrieval-Agent, Übergabe an die Extension
```
