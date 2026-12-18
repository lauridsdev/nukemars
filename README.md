# f* with bureaucracy

Hackathon-Projekt: **f* with bureaucracy** — Amtswege als Quest. Die Person fragt, was sie erledigen will, bekommt einen Guide mit Quellen und spielt den Antrag dann auf der echten offiziellen Seite als Quest mit Levels. Eine Chrome Extension hilft visuell auf dem Tab bzw. per Seitenleiste, und [Mazed Percept-1](https://percept.mazed.ai/) sieht den geteilten Tab und begleitet per Sprache. Der technische LiveKit-Name bleibt `nukemars`.

Demo-Use-Case: **Digitale Vignette** im ASFINAG-Mautshop.

Mehr dazu: [docs/vision.md](docs/vision.md) und [docs/gamification.md](docs/gamification.md)

## Demo starten

Ein Befehl startet den LiveKit-Worker und den Playground. Voraussetzung: `uv`, Node, `pnpm` und die vier Werte in `.env` (`MAZED_API_KEY`, `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`).

```bash
./scripts/demo.sh
./scripts/demo.sh https://shop.asfinag.at/de/fahrzeugtypauswahl/
```

Ohne URL öffnet das Skript den [ASFINAG-Shop](https://shop.asfinag.at/) in einem eigenen Chrome-Fenster und gibt diesen Tab automatisch an den Playground weiter. Der Agent bekommt die Vignetten-Quest. Englisch sprechen. Nie bestellen. Ablauf und Logs: [docs/livekit-agent.md](docs/livekit-agent.md).

## Aufbau

| Ordner | Inhalt |
| --- | --- |
| [`frontend/`](frontend/README.md) | Webseite: Frage, Guide mit Quellen, Button "Start quest" |
| [`chrome-extension/`](chrome-extension/README.md) | Manifest-V3-Extension für Klick- und Highlight-Animationen auf dem geteilten Tab |
| [`extension/`](extension/README.md) | Konzept für die Quest-Seitenleiste (Roadmap, Fog of War, Level-ups) |
| [`retrieval-agent/`](retrieval-agent/README.md) | Guide aus österreichischen Behördenquellen, mit Quellen |
| [`livekit-agent/`](livekit-agent/README.md) | LiveKit-Worker mit Mazed Percept-1 (Quest-Begleiter, Overlay-Tools & lokale Bridge) |
| [`mazed-integration/`](mazed-integration/README.md) | Quests pro Use Case (Levels, Fallen, Selektoren), gemeinsam genutzt |
| [`docs/`](docs/) | Vision, Architektur, Schnittstellen, Recherche, offene Fragen |

## Dokumentation

- [Vision](docs/vision.md): Idee, Abgrenzung, Demo-Use-Case
- [Gamification](docs/gamification.md): Quest, Levels, Fog of War, Leitplanken
- [Architektur](docs/architecture.md): Die fünf Teile und wie sie zusammenspielen
- [Schnittstellen](docs/api-contracts.md): Datenformate zwischen den Teilen
- [Nutzerablauf](docs/user-flows.md): Demo-Ablauf Vignetten-Quest
- [Quest Vignette](mazed-integration/flows/vignette.md): Levels, Fallen, Fakten mit Quellen
- [Offene Fragen](docs/open-questions.md): Was wir noch klären müssen
- [LiveKit-Agent starten](docs/livekit-agent.md): Worker mit Percept-1 lokal anwerfen und einen Raum joinen
- Recherche: [Demo-Use-Cases](docs/research/demo-use-cases.md), [Vignetten-Shop-Durchlauf](docs/research/vignette-shop-durchlauf.md), [America.gov](docs/research/america-gov.md), [Mazed](docs/research/mazed.md)

## Cursor Agent Skills

Shared project skills live in `.cursor/skills/` and are automatically discovered by Cursor IDE when you open this repository. Invoke any skill explicitly in Agent chat with `/<skill-name>`:

| Skill | Command | Purpose | Notes |
| --- | --- | --- | --- |
| `interview` | `/interview` | Deep-dive requirements interview that writes an implementation spec to `.plans/` | Uses Cursor's `AskQuestion` tool |
| `ste` | `/ste` | Explain technical ideas in clear, concise technical language | Ready to use |
| `better-ui` | `/better-ui` | UI polish guidelines for surfaces, optical alignment, shadows, icons, and motion | Ready to use |
| `animate` | `/animate` | Purposeful UI animation builder with recipes and strict motion rules | Ready to use |
| `agentation` | `/agentation` | Set up the Agentation visual feedback toolbar in React 18+ / Next.js projects | Live sync requires `agentation-mcp server` in `.cursor/mcp.json` |
| `codex` | `/codex` | Hand off a scoped review, advice, or implementation to the OpenAI Codex CLI | Manual invocation only; requires the `codex` CLI installed and signed in |

Attribution and licenses for all imported skills are documented in `.cursor/skills/THIRD_PARTY_NOTICES.md`.

## MCP Servers

Project MCP servers are configured in `.cursor/mcp.json` (Cursor will ask you to enable project MCP servers the first time you open the repository):

| Server | URL | Purpose |
| --- | --- | --- |
| `livekit-docs` | `https://docs.livekit.io/mcp` | LiveKit documentation, SDK code search, changelogs, and pricing reference |
