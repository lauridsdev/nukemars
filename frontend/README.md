# Frontend

Die Webseite, auf der die Person fragt, den Guide mit Quellen bekommt und die Quest startet. Die Quest selbst läuft danach in der [Extension](../extension/README.md) neben der offiziellen Seite.

Stack und Look: [docs/decisions/003-frontend-stack.md](../docs/decisions/003-frontend-stack.md). Next.js 16, React 19, Tailwind 4.

## Starten

```bash
cd frontend
npm install
npm run dev        # http://localhost:3000
```

Ohne Retrieval-Agent gibt es eine feste Demo-Antwort (`DEMO_ANSWER` in `lib/retrieval.ts`), kein LLM. Egal was gefragt wird: Es kommt immer die Vignetten-Antwort auf Englisch.

## Demo-Ablauf

1. Frage eingeben, z. B. „How do I buy a vignette?“ (oder das Beispiel unter dem Eingabefeld).
2. Die Seite zeigt die „Recherche“: Quellen durchsuchen, jede Quelle mit echtem Link lesen, Preise und Daten prüfen.
3. Die feste Antwort erscheint Wort für Wort, danach die Quellen.
4. Quest-Karte mit **„Start your journey“**: öffnet den ASFINAG-Mautshop (`/de/fahrzeugtypauswahl/`) in einem neuen Tab. Dort übernimmt Extension + Mazed. Für den echten Dienst `NEXT_PUBLIC_RETRIEVAL_AGENT_URL` in `frontend/.env.local` setzen (Next.js liest Env-Dateien aus `frontend/`, nicht aus dem Repo-Root).

## Seiten

| Route | Inhalt |
| --- | --- |
| `/` | Zentrierter Chat. Leer: Titel, Eingabefeld, Beispielfragen. Danach: Antworten mit Quellen (Stand) und, wenn `next_step.quest_available`, eine Quest-Karte mit Roadmap (Fog of War), Witz-Level pro Journey und Button "Start quest" |

## Struktur

```
frontend/
├── app/              # layout, Startseite
├── components/       # Header, Footer, Chat, Composer, QuestCard, Pixel-Sprites
└── lib/
    ├── types.ts      # Typen aus docs/api-contracts.md
    ├── retrieval.ts  # POST /ask + Mock (Vignette)
    ├── extension.ts  # Übergabe an die Extension (use_case, language, chat_summary)
    ├── quests.ts     # Anzeige-Daten der Quest-Karte pro use_case
    └── i18n.ts       # Texte EN/DE
```

## Grundsätze

- Einfache Sprache, große Schrift, barrierefrei (Kontrast, Tastatur, Screenreader, `prefers-reduced-motion`)
- Mehrsprachig: Englisch (Demo) und Deutsch
- Spielerischer, eigener Look. Klar als unabhängiges Projekt erkennbar: kein Bundesadler, keine Kopie des Designs von oesterreich.gv.at oder ASFINAG.
- Kein Account-Level. Level nur pro Journey, als Witz. Keine Timer, keine Strafen.
