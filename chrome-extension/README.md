# Chrome Extension (f* with bureaucracy — Visual Guide & Cursor Control)

Zeigt visuelle Hinweise (Seiten-Glow, Spotlight-Rahmen, animierter Pointer, Klick-Ripple und den animierten Pixel-Wizard-Companion mit Sonnenbrille, 8-Bit-Sprechblase und Poke-Sprung) direkt auf dem geteilten Behörden-Tab und ermöglicht dem Agenten, Buttons/Links sichtbar anzuklicken, Formulare auszufüllen, zu scrollen und zu navigieren — immer live sichtbar über die Cursor- und Wizard-Animation.

## In Chrome laden (30 Sekunden)

1. `chrome://extensions` öffnen.
2. Oben rechts **Entwicklermodus** aktivieren.
3. **Entpackte Erweiterung laden** klicken und den Ordner `chrome-extension/` auswählen.

Sobald `./scripts/demo.sh` läuft, springt das Extension-Badge automatisch auf **`ON`** (oder **`LIVE`** während einer aktiven Session). Ein Klick auf das Extension-Icon pinnt den aktuellen Tab als Guide-Tab, legt ihn in eine blaue Tab-Gruppe (`f* with bureaucracy`) und öffnet den lokalen Playground.

## Schnelltest ohne Sprach-Session

Bridge lokal starten (oder `./scripts/demo.sh` laufen lassen):

```bash
cd livekit-agent
uv run python -m nukemars_agent.overlay_bridge
```

Dann `https://www.oesterreich.gv.at` in Chrome öffnen und per `curl` testen:

```bash
# Seiten-Glow aktivieren
curl -X POST http://127.0.0.1:8765/command \
  -H 'Content-Type: application/json' \
  -d '{"type":"set_active","active":true}'

# Suchfeld sichtbar ausfüllen & abschicken
curl -X POST http://127.0.0.1:8765/command \
  -H 'Content-Type: application/json' \
  -d '{"type":"fill","label":"Suche","value":"Reisepass","submit":true,"hint":"Searching for Reisepass"}'

# Link / Button sichtbar anklicken
curl -X POST http://127.0.0.1:8765/command \
  -H 'Content-Type: application/json' \
  -d '{"type":"click","label":"Reisepass","hint":"Opening passport page"}'
```
