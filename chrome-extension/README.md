# f* with bureaucracy — Chrome Extension (Visual Guide Overlay)

Zeigt visuelle Hinweise (Seiten-Glow, Spotlight-Rahmen, animierter Pointer und Klick-Ripple) direkt auf dem geteilten Behörden-Tab an, gesteuert über Tool-Calls des LiveKit-Agents.

Die Extension klickt **niemals** selbst und füllt **keine** Formulare aus — sie zeigt nur, wo die Person klicken oder tippen soll.

## In Chrome laden (30 Sekunden)

1. `chrome://extensions` öffnen.
2. Oben rechts **Entwicklermodus** aktivieren.
3. **Entpackte Erweiterung laden** klicken und den Ordner `chrome-extension/` auswählen.

Sobald `./scripts/demo.sh` läuft, springt das Extension-Badge automatisch auf **`ON`** (oder **`LIVE`** während einer aktiven Session). Ein Klick auf das Extension-Icon auf einer Behördenseite pinnt den aktuellen Tab als Guide-Tab, legt ihn in eine blaue Tab-Gruppe (`f* with bureaucracy`) und öffnet (falls lokal gestartet) automatisch den LiveKit-Playground mit `agent=nukemars&autoconnect=1`.

## Schnelltest ohne Sprach-Session

Bridge lokal starten (oder `./scripts/demo.sh` laufen lassen):

```bash
cd livekit-agent
uv run python -m nukemars_agent.overlay_bridge
```

Dann `https://www.oesterreich.gv.at` in Chrome öffnen und per `curl` testen:

```bash
curl -X POST http://127.0.0.1:8765/command \
  -H 'Content-Type: application/json' \
  -d '{"type":"set_active","active":true}'

curl -X POST http://127.0.0.1:8765/command \
  -H 'Content-Type: application/json' \
  -d '{"type":"highlight","label":"Reisepass","action":"click","hint":"Click here to open passport info"}'
```
