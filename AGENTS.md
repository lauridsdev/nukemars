# AGENTS.md — f* with bureaucracy

Hackathon-Projekt: **f* with bureaucracy** — Amtswege in Österreich als Quest. Frage → Guide mit Quellen → "Start quest" → die Person spielt den Antrag auf der echten offiziellen Seite. Eine Chrome Extension unterstützt visuell auf dem Tab bzw. per Seitenleiste (Roadmap, Fog of War, Level-ups); Mazed Percept-1 sieht den geteilten Tab und begleitet per Sprache. Technischer Dispatch-Name des Workers: `nukemars`.

**Demo First:** ein Use Case, durchgängig und stabil. Nicht für alle Amtswege generalisieren.

Details: [`docs/vision.md`](docs/vision.md), [`docs/gamification.md`](docs/gamification.md), [`docs/architecture.md`](docs/architecture.md).

## Repo-Struktur

| Ordner | Rolle |
| --- | --- |
| `frontend/` | Webseite: Frage, Guide mit Quellen, Button "Start quest" |
| `extension/` | Chrome Extension (Konzept): Side Panel (Roadmap, Fog of War, Level-up), Content Script für Feld-Checks |
| `chrome-extension/` | Lauffähige Manifest-V3-Extension für visuelle Klick-/Highlight-Overlays & Playground-Auto-Open |
| `retrieval-agent/` | Suche in Behördenquellen, `POST /ask`, Use-Case-Kontext |
| `livekit-agent/` | LiveKit-Worker mit Mazed Percept-1, Overlay-Tools & lokale Bridge. Demo: `./scripts/demo.sh` |
| `mazed-integration/` | Quests: `flows/<use_case>.md` (lesbar), `quests/<use_case>.json` (für Extension + Worker) |
| `docs/` | Vision, Architektur, Verträge, Flows, offene Fragen, Decisions |

Der LiveKit-Worker ist der erste Code. Der laufende Prompt ist die Vignetten-Quest; ohne URL fällt `./scripts/demo.sh` auf https://shop.asfinag.at/ zurück. Frontend-, Extension- und Retrieval-Stack bleiben offen, bis eine Decision in `docs/decisions/` steht.

## Nicht verhandelbar

- Agent und Extension **füllen nichts aus, klicken nichts** und loggen sich nicht ein. Zeigen und erklären; die Person tippt und klickt.
- Den **verbindlichen Klick** (Bestellen, Absenden, Bezahlen) macht immer die Person. In Demos nie auslösen.
- Die Extension liest **keine Feldinhalte**, nur "leer / ausgefüllt" und "Seite erreicht". Läuft nur auf den Hosts der Quest.
- **Keine** Passwörter, Ausweisnummern, SV-Nummern, Zahlungsdaten erfragen oder vorlesen.
- Gamification ohne Druck: keine Zeitlimits, keine Strafen, kein "verloren".
- **Keine** Speicherung von Login-/Ausweisdaten.
- Klar als **unabhängiges** Projekt: kein Bundesadler, kein Look von oesterreich.gv.at oder ASFINAG.
- Retrieval: nur belegte Aussagen. Ohne Quelle → „Dazu habe ich keine verlässliche Quelle gefunden.“
- Keine Rechtsberatung, keine politischen Wertungen.
- Gebühren/Fristen immer mit Stand der Quelle nennen.
- Secrets nur in `.env` (nie committen). Vorlage: `.env.example`. `NEXT_PUBLIC_*` ist öffentlich.

## Schnittstellen = Vertrag

Feldnamen und Flows stehen in [`docs/api-contracts.md`](docs/api-contracts.md). Bei API-/Payload-Änderungen zuerst den Vertrag anpassen, dann Frontend, Retrieval und Mazed parallel halten.

Kernpfade:

1. Frontend → Retrieval: `POST /ask` (Guide, `next_step.quest_available`)
2. Frontend → Extension: Quest starten mit `use_case`, `language`, `chat_summary`
3. Quest-Definition: `mazed-integration/quests/<use_case>.json` (Extension + Worker)
4. Extension → Worker: Level-Events als LiveKit-Datennachricht (nur IDs, keine Feldinhalte)
5. Worker → Retrieval: Function Tool (`/ask` oder `GET /use-cases/{id}`)

## Demo-Fokus

Ein Use Case durchgängig: **Digitale Vignette** im ASFINAG-Mautshop (kein Login, 6 Seiten, 8 Pflichtangaben). Ablauf: [`docs/user-flows.md`](docs/user-flows.md), Quest: [`mazed-integration/flows/vignette.md`](mazed-integration/flows/vignette.md), echter Durchlauf: [`docs/research/vignette-shop-durchlauf.md`](docs/research/vignette-shop-durchlauf.md).

Plan B: Hochzeitstermin Standesamt Wien ([`docs/research/demo-use-cases.md`](docs/research/demo-use-cases.md)).

Fachlich beachten: Demo endet **vor** "Zahlungspflichtig bestellen". Testkennzeichen und `test@example.com` verwenden. Preise und 18-Tage-Regel nur mit Stand der Quelle nennen. Percept-1 spricht in der Beta nur Englisch, die Demo läuft daher auf Englisch.

## Arbeitsregeln für Agents

1. Vor Implementierung: relevante Docs lesen (`vision`, `architecture`, `api-contracts`, Modul-`README`).
2. Offene Punkte in [`docs/open-questions.md`](docs/open-questions.md) checken; getroffene Entscheidungen nach `docs/decisions/NNN-kurzname.md` schreiben.
3. Modulgrenzen einhalten: Frontend ≠ Extension ≠ Retrieval-Logik ≠ Worker-Prompts. Teilen über die Verträge und `mazed-integration/`.
4. Stack-Vorschläge (nicht final): Frontend Next.js + React + Tailwind; Retrieval Python + FastAPI. Festlegen → Decision-Datei.
5. Retrieval-Hackathon-Scope: kleiner vorgebauter Index für den Demo-Use-Case, kein Live-Crawl tausender Seiten.
6. Quest-Scope: Quest für die Demo von Hand bauen. Quest-Generator per LLM erst danach.
7. Mazed-Demo: `./scripts/demo.sh`. Der Playground muss den Agenten `nukemars` beim Connect mitschicken, sonst bleibt der Raum leer. Details: [`docs/livekit-agent.md`](docs/livekit-agent.md). Keine Agent-ID, Workspace-ID oder Replication. Beta nur Englisch. Hintergrund: [`docs/research/mazed.md`](docs/research/mazed.md).
8. UI: einfache Sprache, barrierefrei, mehrsprachig vorbereiten (mind. DE/EN). Skills `/better-ui`, `/animate` nutzen wenn UI-Polish gefragt ist.
9. Specs vor Code: große Features erst mit `/interview` → Spec in `.plans/`, dann bauen.

## Skills & MCP

Project skills in `.cursor/skills/` — Aufruf mit `/<name>`:

| Skill | Zweck |
| --- | --- |
| `/interview` | Requirements-Interview → Spec in `.plans/` |
| `/ste` | Klare technische Erklärungen |
| `/better-ui` | UI-Polish (Surfaces, Alignment, Shadows, Icons) |
| `/animate` | Gezielte UI-Animationen |
| `/agentation` | Visual-Feedback-Toolbar (Next.js) |
| `/codex` | Handoff an Codex CLI |

MCP: `livekit-docs` in `.cursor/mcp.json` (LiveKit Docs/SDK).

## Wo was hin gehört

| Änderung | Ort |
| --- | --- |
| API-Felder / Payload | `docs/api-contracts.md` |
| Architektur / Datenfluss | `docs/architecture.md` |
| Demo-Ablauf / UX-Flow | `docs/user-flows.md` |
| Gamification-Konzept (Spielelemente, Leitplanken) | `docs/gamification.md` |
| Ungeklärte Fragen | `docs/open-questions.md` |
| Getroffene Entscheidung | `docs/decisions/` |
| Quest: Levels, Fallen, Fakten, Selektoren | `mazed-integration/flows/` (lesbar), `mazed-integration/quests/` (JSON) |
| Seitenleiste / Feld-Checks | `extension/` |
| Laufender Percept-Prompt / Begrüßung / Level-up-Sätze | `livekit-agent/nukemars_agent/guide.py` |
| Demo starten (Worker + Playground) | `./scripts/demo.sh`, Ablauf in [`docs/livekit-agent.md`](docs/livekit-agent.md) |
| Quellenliste | `retrieval-agent/sources/` |
