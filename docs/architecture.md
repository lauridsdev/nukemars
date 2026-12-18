# Architektur

Das System hat fünf Teile. Jeder Teil hat einen eigenen Ordner.

| Teil | Ordner | Aufgabe |
| --- | --- | --- |
| Frontend (Webseite) | [`frontend/`](../frontend/README.md) | Frage stellen, Guide mit Quellen, Karte "Quest starten" |
| Retrieval-Agent | [`retrieval-agent/`](../retrieval-agent/README.md) | Antwortet aus Behördenquellen, erkennt den Use Case, liefert Ziel-URL |
| Chrome Extension | [`extension/`](../extension/README.md) | Seitenleiste mit Roadmap und Fog of War, erkennt Level-ups auf der offiziellen Seite |
| LiveKit-Agent | [`livekit-agent/`](../livekit-agent/README.md) | Worker mit Mazed Percept-1: sieht den geteilten Tab, spricht, kennt das aktuelle Level |
| Quests und Flows | [`mazed-integration/`](../mazed-integration/README.md) | Level-Definition pro Use Case, gemeinsam genutzt von Extension und Worker |

## Überblick

```
┌──────────────────────────────── Browser der Person ─────────────────────────────────┐
│                                                                                      │
│  ┌── Unser Frontend ──────────┐     ┌── Offizielle Seite ──────┐ ┌─ Side Panel ────┐  │
│  │ Frage → Guide + Quellen    │     │ shop.asfinag.at          │ │ (Extension)     │  │
│  │ [Start quest] ─────────────┼────►│ Formular                 │ │ Roadmap         │  │
│  └──────┬─────────────────────┘ (3) │   ▲ Content Script prüft │ │ Fog of War      │  │
│         │ (1) POST /ask             │   │ "Feld ausgefüllt?"   ├►│ Level-up        │  │
│         ▼                           └───┼──────────────────────┘ └──┬──────────────┘  │
└─────────┼───────────────────────────────┼───────────────────────────┼────────────────┘
          │                               │ Tab-Freigabe (Video)      │ (4) Level-Events
┌─────────▼───────────┐            ┌──────┴───────────────────────────▼──────┐
│ Retrieval-Agent     │◄───────────┤ LiveKit-Raum + Worker (livekit-agent/)  │
│ Quellen, Antwort,   │  (5) Tool  │ Percept-1: sieht Tab, hört, spricht     │
│ use_case, target_url│            │ Quest-Zustand: aktuelles Level          │
└─────────────────────┘            └─────────────────────────────────────────┘
```

## Datenfluss

1. **Frage**: Das Frontend schickt die Frage an den Retrieval-Agent (`POST /ask`).
2. **Guide**: Antwort mit Quellen und `next_step` (Ziel-URL, `use_case: "vignette"`, `quest_available: true`).
3. **Quest starten**: Der Button öffnet die offizielle Seite in einem neuen Tab und übergibt der Extension `use_case` und `chat_summary` (z. B. per URL-Parameter an die Extension oder `chrome.runtime`-Nachricht).
4. **Quest spielen**: Die Seitenleiste lädt die Quest, tritt dem LiveKit-Raum bei und startet die Tab-Freigabe. Das Content Script prüft die Felder aus der Quest und meldet Level-ups an die Seitenleiste. Die Seitenleiste schickt Level-Events als LiveKit-Datennachricht an den Worker.
5. **Begleitung**: Der Worker kennt die Quest und das aktuelle Level, lässt Percept-1 passend sprechen und kann bei Bedarf den Retrieval-Agent als Function Tool fragen.

## Warum so

- **Fortschritt per DOM, nicht per Bild**: Das Content Script weiß sicher, ob ein Feld ausgefüllt ist. Percept-1 erklärt nur. So ist der Level-up schnell und zuverlässig.
- **Seitenleiste als LiveKit-Client**: Ein Ort für Roadmap, Mikrofon, Tab-Freigabe und Level-Events. Das Frontend muss dafür nicht offen bleiben.
- **Quest als Datei**: Für die Demo ist die Quest vorgebaut ([`mazed-integration/flows/vignette.md`](../mazed-integration/flows/vignette.md)). Ein Generator per LLM kommt später.

## Was schon läuft

Der Worker mit Percept-1 und der Playground (`./scripts/demo.sh`, siehe [livekit-agent.md](livekit-agent.md)). Der Prompt ist noch der alte Reisepass-Guide und muss auf die Vignetten-Quest umgestellt werden.

## Offene Architekturfragen

Siehe [open-questions.md](open-questions.md), Abschnitt Gamification. Die größten: Kann die Extension-Seitenleiste die Tab-Freigabe starten, und wie bekommt Percept-1 Level-Events (Datennachricht → neue Antwort oder geänderte Instructions)?

Entscheidungen halten wir in [`decisions/`](decisions/) fest (eine Datei pro Entscheidung, z. B. `001-demo-use-case.md`).
