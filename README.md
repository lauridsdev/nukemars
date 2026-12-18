# nukemars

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
