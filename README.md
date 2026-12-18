# f* with bureaucracy

Hackathon-Projekt: Hilfe durch langweilige, komplizierte Behörden-Webseiten, inspiriert von America.gov. Mit [Mazed](https://www.mazed.ai/) sieht der Agent per Bildschirmfreigabe die offizielle Seite und führt die Person live Schritt für Schritt durch den Prozess. Der technische LiveKit-Name bleibt `nukemars`.

Mehr dazu: [docs/vision.md](docs/vision.md)

## Demo starten

Ein Befehl startet den LiveKit-Worker und den Playground. Voraussetzung: `uv`, Node, `pnpm` und die vier Werte in `.env` (`MAZED_API_KEY`, `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`).

```bash
./scripts/demo.sh
```

Im Playground muss **Agent name** `nukemars` sein, bevor du auf Connect klickst. Danach einen Browser-Tab teilen und Englisch sprechen. Ablauf und Logs: [docs/livekit-agent.md](docs/livekit-agent.md).

## Aufbau

| Ordner | Inhalt |
| --- | --- |
| [`frontend/`](frontend/README.md) | Chat-Oberfläche, Antworten mit Quellen, Start der Mazed-Begleitung |
| [`retrieval-agent/`](retrieval-agent/README.md) | Sucht in österreichischen Behördenquellen und antwortet mit Quellen |
| [`livekit-agent/`](livekit-agent/README.md) | LiveKit-Worker mit Mazed Percept-1 (Sprache, Bildschirm, Overlay-Tools & lokale Bridge) |
| [`chrome-extension/`](chrome-extension/README.md) | Manifest-V3-Extension für Klick- und Highlight-Animationen auf dem geteilten Tab |
| [`mazed-integration/`](mazed-integration/README.md) | Abläufe pro Amtsweg, die der LiveKit-Agent nutzt |
| [`docs/`](docs/) | Vision, Architektur, Schnittstellen, Recherche, offene Fragen |

## Dokumentation

- [Vision](docs/vision.md): Idee, Vorbild, Abgrenzung, Demo-Ziel
- [Architektur](docs/architecture.md): Die drei Teile und wie sie zusammenspielen
- [Schnittstellen](docs/api-contracts.md): Datenformate zwischen den Teilen
- [Nutzerabläufe](docs/user-flows.md): Demo-Ablauf Reisepass und weitere Kandidaten
- [Offene Fragen](docs/open-questions.md): Was wir noch klären müssen
- [LiveKit-Agent starten](docs/livekit-agent.md): Worker mit Percept-1 lokal anwerfen und einen Raum joinen
- Recherche: [America.gov](docs/research/america-gov.md), [Mazed](docs/research/mazed.md)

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
