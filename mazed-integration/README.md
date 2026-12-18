# Quests und Flows

Hier liegen die Quests: pro Use Case die Levels, Fallen, Fakten mit Quellen und die Selektoren für die Extension. Extension, LiveKit-Worker und Retrieval-Agent nutzen dieselben Dateien.

Der laufende Sprach-Agent steht in [`livekit-agent/`](../livekit-agent/README.md). Mazed Percept-1 ist dort das Sprach- und Sichtmodell in einem LiveKit-Raum. Eine Mazed Agent-ID, Workspace-ID oder Replication gibt es in dieser API nicht. Percept-1 spricht in der Beta nur Englisch. Hintergrund: [research/mazed.md](../docs/research/mazed.md).

## Struktur

```
mazed-integration/
├── README.md
├── flows/           # Quest pro Use Case, für Menschen lesbar (z. B. vignette.md)
├── quests/          # Dieselbe Quest als JSON für Extension und Worker (geplant)
└── agent-config/    # Notizen zum Prompt; der laufende Prompt steht in livekit-agent/nukemars_agent/guide.py
```

Format der Quest-JSON: [api-contracts.md](../docs/api-contracts.md), Abschnitt 3.

## Aufgaben

1. **Quest Vignette fertig machen**: Selektoren in [`flows/vignette.md`](flows/vignette.md) eintragen, dann `quests/vignette.json` erzeugen.
2. **Prompt umstellen**: `guide.py` vom alten Reisepass-Guide auf den Quest-Begleiter für die Vignette umstellen (Levels, Fallen, Level-up-Sätze).
3. **Level-Events verarbeiten**: Im Worker Datennachrichten der Extension empfangen und Percept-1 passend reagieren lassen.
4. **Wissen anbinden**: Function Tool im Worker, das den Retrieval-Agent aufruft.
5. **Demo starten** mit `./scripts/demo.sh`, Ablauf: [livekit-agent.md](../docs/livekit-agent.md).

## Verhalten des Quest-Begleiters

- Kurze Sätze, ein Schritt nach dem anderen.
- Nennt das aktuelle Level und das Ziel ("Level 4: your plate number").
- Warnt vor Fallen, bevor die Person hineinläuft.
- Feiert Level-ups kurz.
- Beschreibt Elemente so, wie sie aussehen ("the red button at the bottom right").
- Erkennt die falsche Seite und führt zurück.
- Liest keine sensiblen Daten vor, fragt nicht danach, klickt nichts. Den verbindlichen Klick (Bestellen, Absenden) macht die Person selbst.
