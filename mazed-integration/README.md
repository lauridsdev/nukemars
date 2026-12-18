# Mazed-Integration

Der Mazed-Agent begleitet die Person live durch den Amtsweg. Er sieht über Bildschirmfreigabe die offizielle Webseite, spricht mit der Person und sagt ihr, wo sie klicken und was sie eintragen soll.

Der laufende Agent steht in [`livekit-agent/`](../livekit-agent/README.md). Mazed Percept-1 ist dort das Sprach- und Sichtmodell in einem LiveKit-Raum. Eine Mazed Agent-ID, Workspace-ID oder Replication gibt es in dieser API nicht. Percept-1 spricht in der Beta nur Englisch.

Bekanntes und offene Punkte stehen in [research/mazed.md](../docs/research/mazed.md).

## Aufgaben

1. **Demo starten** mit `./scripts/demo.sh`. Ablauf: [So startet ihr den Agent](../docs/livekit-agent.md). Persönlichkeit und Begrüßung stehen in `livekit-agent/nukemars_agent/guide.py`.
2. **Abläufe pro Use Case**: Für jeden Amtsweg ein Gesprächsablauf, der zur Use-Case-Beschreibung in `flows/` passt.
3. **Wissen anbinden**: Als Function Tool im Worker, der den Retrieval-Agent aufruft. Der Tool-Code fehlt noch. Mazed ruft unsere URL nicht selbst auf.
4. **Einbindung ins Frontend**: Dieselbe LiveKit-URL wie der Worker (`NEXT_PUBLIC_LIVEKIT_URL`). Die Übergabe von Use Case und Chat-Kontext an den Job ist noch offen.
5. **Leitplanken**: Der Agent liest keine sensiblen Daten vor, fragt nicht nach Passwörtern oder Ausweisnummern und klickt nichts selbst.

## Verhalten des Agents (Entwurf)

- Kurze Anweisungen, ein Schritt nach dem anderen
- Beschreibt Elemente so, wie sie auf dem Bildschirm aussehen ("der blaue Button unten rechts")
- Erkennt, wenn die Person auf der falschen Seite ist, und führt zurück
- Bei Unsicherheit: auf die offizielle Seite oder Hotline verweisen

## Struktur

```
mazed-integration/
├── README.md        # diese Datei
├── agent-config/    # Export/Beschreibung der Agent-Einstellungen, System-Prompt, Begrüßung
└── flows/           # Ein Dokument pro Use Case (z. B. reisepass.md), genutzt von Mazed und Retrieval-Agent
```

Format der Use-Case-Dokumente: siehe Abschnitt 4 in [api-contracts.md](../docs/api-contracts.md).
