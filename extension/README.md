# Chrome Extension (Quest-Seitenleiste)

Die Seitenleiste, die neben der offiziellen Seite die Quest zeigt: Roadmap, Fog of War, Level-ups. Konzept: [docs/gamification.md](../docs/gamification.md).

> Noch kein Code. Stack-Vorschlag: Manifest V3, Side Panel API, React + Tailwind im Panel, `livekit-client` für Raum und Tab-Freigabe. Festlegen → `docs/decisions/`.

## Aufgaben

1. **Side Panel**: Öffnet sich auf den Hosts der Quest (`allowed_hosts`), zeigt Quest-Titel, Roadmap und das aktuelle Level.
2. **Fog of War**: Kommende Levels nur als Umriss, Anzahl sichtbar.
3. **Level-up**: Animation, nächstes Level aufdecken. Button "Done" als Fallback, Button "I'm stuck" für Hilfe.
4. **Content Script**: Prüft pro Level die Regel aus der Quest (`all_filled`, `page_reached`, …) und meldet Änderungen ans Panel.
5. **LiveKit**: Panel tritt dem Raum bei (Mikrofon, Tab-Freigabe) und schickt Level-Events an den Worker (Format: [api-contracts.md](../docs/api-contracts.md), Abschnitt 4).
6. **Start**: Nimmt `use_case` und `chat_summary` von unserer Webseite entgegen (Abschnitt 2 im Vertrag).

## Regeln

- **Liest nie Feldinhalte aus.** Nur "leer / nicht leer" und "Seite erreicht".
- **Trägt nichts ein und klickt nichts.**
- Läuft nur auf den Hosts der geladenen Quest. Minimale Berechtigungen im Manifest.
- Eigener Look, klar unabhängig. Kein Bundesadler, kein ASFINAG- oder oesterreich.gv.at-Design.
- Einfache Sprache, Tastatur und Screenreader bedienbar, `prefers-reduced-motion` respektieren.

## Geplante Struktur

```
extension/
├── README.md
├── manifest.json
├── sidepanel/       # Roadmap, Level-up, LiveKit-Client
├── content/         # Feld-Checks auf der offiziellen Seite
└── background/      # Start-Nachricht von der Webseite, Panel öffnen
```

Die Quest selbst liegt in `mazed-integration/quests/<use_case>.json`.
