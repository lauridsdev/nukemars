# Recherche: Mazed

Stand: 18. Dezember 2026. Für den Hackathon zählt [Percept-1 für LiveKit](https://percept.mazed.ai/). Das ist ein Realtime-Modell (`livekit-plugins-mazed`), kein Canvas-Widget. Der Worker liegt in [`livekit-agent/`](../../livekit-agent/README.md). Start: [livekit-agent.md](../livekit-agent.md). Er braucht `MAZED_API_KEY` plus die LiveKit-Zugangsdaten. Agent-ID, Workspace-ID und Replication sind keine Felder dieser API. Die Beta versteht und spricht nur Englisch.

Die Produktseiten unter mazed.ai beschreiben zusätzlich die Canvas-Plattform. Deren Doku unter mazed.ai/docs ist weiter ein Platzhalter. Der Abschnitt darunter bleibt die ältere Recherche zu dieser Plattform.

## Was es ist

- Plattform für **multimodale KI-Agenten**: Sprache, Video und Telefon.
- Kernpunkt: Der Agent **sieht, was die Person sieht**, über Bildschirmfreigabe, und führt sie in Echtzeit.
- Typische Use Cases laut Blog: Onboarding in SaaS-Produkten und technischer Support.
- Abgrenzung zu reinen Sprach-Agenten (z. B. ElevenLabs Agents): Bild und Sprache laufen in einer gemeinsamen Schleife.

## Wie man einen Agent baut (laut Startseite)

1. **Agent Canvas**: Gesprächsabläufe, Wissensbasen und Verhalten visuell gestalten, ohne Code.
2. **Integrationen**: "50+ Tools" mit fertigen Konnektoren (CRM, Helpdesk, Kalender).
3. **Live gehen**: Mit einem Klick auf Telefon, Web oder Video, oder eingebettet ins eigene Produkt.

Weitere genannte Funktionen:

- **Knowledge Retrieval**: eigene Daten einbinden
- **Native Actions**: API-Aufrufe, Bedingungen, Variablen während des Gesprächs
- **Bring any LLM**: eigenes Sprachmodell wählbar
- Persistent Memory, Multi-Agent-Orchestrierung, Übergabe an Menschen (Human Handoff)

## Was für uns zählt

| Frage | Stand |
| --- | --- |
| Wie binden wir den Agent in unsere Webseite ein (Snippet, SDK, Link)? | Nicht dokumentiert. Nur "Web" und "embedded" genannt. |
| Wie startet die Bildschirmfreigabe (Browser, Desktop-App)? | Nicht dokumentiert. |
| Können wir Kontext (Use Case, Ziel-URL) beim Start mitgeben? | Nicht dokumentiert. Vermutlich über Variablen. |
| Kann der Agent unseren Retrieval-Agent aufrufen? | Wahrscheinlich über Native Actions (API-Aufrufe). Details fehlen. |
| Wissensbasis direkt in Mazed hochladen? | "Knowledge Retrieval" vorhanden, Format unbekannt. |

**Nächster Schritt:** Diese Fragen direkt beim Mazed-Team klären (Hackathon-Ansprechperson, Demo-Zugang) und Antworten hier eintragen.

## Quellen

- [mazed.ai](https://www.mazed.ai/)
- [mazed.ai/docs](https://www.mazed.ai/docs)
- [Blog: Multimodal AI Agents: Why Voice Alone Isn't Enough](https://www.mazed.ai/blog/multimodal-ai-agents-beyond-voice)
- [Blog: AI Agents for SaaS](https://www.mazed.ai/blog/ai-agents-for-saas)
- [Blog: The Problem with Voice-Only AI Agent Platforms](https://www.mazed.ai/blog/the-problem-with-voice-only-platforms)
