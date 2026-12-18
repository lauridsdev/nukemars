# AGENTS.md — f* with bureaucracy

Hackathon-Projekt: Hilfe durch langweilige, komplizierte Behörden-Webseiten. Frage → Antwort mit Quellen → optional live Mazed-Begleitung auf der offiziellen Seite (Bildschirmfreigabe). Produktname: **f* with bureaucracy**. Technischer Dispatch-Name des Workers: `nukemars`.

Details: [`docs/vision.md`](docs/vision.md), [`docs/architecture.md`](docs/architecture.md).

## Repo-Struktur

| Ordner | Rolle |
| --- | --- |
| `frontend/` | Chat-UI, Quellen, Start der Mazed-Session |
| `retrieval-agent/` | Suche in Behördenquellen, `POST /ask`, Use-Case-Kontext |
| `livekit-agent/` | LiveKit-Worker mit Mazed Percept-1. Demo: `./scripts/demo.sh` |
| `mazed-integration/` | Abläufe in `flows/`. Der laufende Prompt liegt im Worker, nicht im Canvas |
| `docs/` | Vision, Architektur, Verträge, Flows, offene Fragen, Decisions |

Der LiveKit-Worker ist der erste Code. Frontend- und Retrieval-Stack bleiben offen, bis eine Decision in `docs/decisions/` steht.

## Nicht verhandelbar

- Agent **füllt keine Formulare aus** und loggt sich nicht ein. Zeigen und erklären; die Person klickt.
- **Keine** Passwörter, Ausweisnummern, SV-Nummern erfragen oder vorlesen.
- **Keine** Speicherung von Login-/Ausweisdaten.
- Klar als **unabhängiges** Projekt: kein Bundesadler, kein Look von oesterreich.gv.at.
- Retrieval: nur belegte Aussagen. Ohne Quelle → „Dazu habe ich keine verlässliche Quelle gefunden.“
- Keine Rechtsberatung, keine politischen Wertungen.
- Gebühren/Fristen immer mit Stand der Quelle nennen.
- Secrets nur in `.env` (nie committen). Vorlage: `.env.example`. `NEXT_PUBLIC_*` ist öffentlich.

## Schnittstellen = Vertrag

Feldnamen und Flows stehen in [`docs/api-contracts.md`](docs/api-contracts.md). Bei API-/Payload-Änderungen zuerst den Vertrag anpassen, dann Frontend, Retrieval und Mazed parallel halten.

Kernpfade:

1. Frontend → Retrieval: `POST /ask`
2. Frontend → Mazed: Session mit `use_case`, `target_url`, `language`, `chat_summary`
3. Mazed → Retrieval: Fakten nachschlagen (`/ask` oder `GET /use-cases/{id}`)
4. Use Cases: `mazed-integration/flows/<use_case>.md` (gemeinsam genutzt)

## Demo-Fokus

Ein Use Case durchgängig: **Reisepass** (siehe [`docs/user-flows.md`](docs/user-flows.md)).

Fachlich beachten: Reisepass nicht vollständig online — persönliches Erscheinen nötig. Demo-Scope klar auf den online-Teil (Info, Termin, ID Austria) begrenzen und Fakten gegen offizielle Quellen prüfen.

## Arbeitsregeln für Agents

1. Vor Implementierung: relevante Docs lesen (`vision`, `architecture`, `api-contracts`, Modul-`README`).
2. Offene Punkte in [`docs/open-questions.md`](docs/open-questions.md) checken; getroffene Entscheidungen nach `docs/decisions/NNN-kurzname.md` schreiben.
3. Modulgrenzen einhalten: Frontend ≠ Retrieval-Logik ≠ Mazed-Prompts. Teilen über die Verträge und `flows/`.
4. Stack-Vorschläge (nicht final): Frontend Next.js + React + Tailwind; Retrieval Python + FastAPI. Festlegen → Decision-Datei.
5. Retrieval-Hackathon-Scope: kleiner vorgebauter Index für Demo-Use-Cases, kein Live-Crawl tausender Seiten.
6. Mazed-Demo: `./scripts/demo.sh`. Der Playground muss den Agenten `nukemars` beim Connect mitschicken, sonst bleibt der Raum leer. Details: [`docs/livekit-agent.md`](docs/livekit-agent.md). Keine Agent-ID, Workspace-ID oder Replication. Beta nur Englisch. Hintergrund: [`docs/research/mazed.md`](docs/research/mazed.md).
7. UI: einfache Sprache, barrierefrei, mehrsprachig vorbereiten (mind. DE/EN). Skills `/better-ui`, `/animate` nutzen wenn UI-Polish gefragt ist.
8. Specs vor Code: große Features erst mit `/interview` → Spec in `.plans/`, dann bauen.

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
| Ungeklärte Fragen | `docs/open-questions.md` |
| Getroffene Entscheidung | `docs/decisions/` |
| Use-Case-Schritte / Unterlagen | `mazed-integration/flows/` |
| Laufender Percept-Prompt / Begrüßung | `livekit-agent/nukemars_agent/guide.py` |
| Demo starten (Worker + Playground) | `./scripts/demo.sh`, Ablauf in [`docs/livekit-agent.md`](docs/livekit-agent.md) |
| Quellenliste | `retrieval-agent/sources/` |
