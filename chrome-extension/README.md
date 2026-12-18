# Chrome Extension (f* with bureaucracy — Visual Guide & Cursor Control)

Zeigt visuelle Hinweise (Seiten-Glow, Spotlight-Rahmen, animierter Pointer und Klick-Ripple) direkt auf dem geteilten Behörden-Tab und ermöglicht dem Agenten, Buttons/Links sichtbar anzuklicken, Formulare auszufüllen, zu scrollen und zu navigieren — immer live sichtbar über die Cursor-Animation.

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

## Quest-Trail (Roadmap mit Wizard)

Schmaler 16-Bit-Streifen (88 px) am rechten Rand des gepinnten Tabs: ein Weg von oben nach unten mit einem Feld pro Level und einer Zielflagge. Der Wizard steht auf dem aktuellen Level. Nach jedem Level geht er ein Feld weiter, winkt und zeigt "LEVEL UP!". Ab dem übernächsten Level liegt leichter Fog of War: Die Anzahl ist sichtbar, die Namen nicht.

- Code: `quest-trail/` (`trail.html/.css/.js`), als iframe von `content.js` eingeblendet (Nachricht `quest_trail`).
- Wizard-Sprites: Kopie aus `frontend/public/wizard-animations/` (Posen `idle` und `wave`).
- Levels: `quest-trail/quest-vignette.json`, Spiegel von `mazed-integration/flows/vignette.md` (6 Levels + Ziel), bis `mazed-integration/quests/vignette.json` existiert.
- Zustand: `chrome.storage.session.nukemarsQuest = { level }`. Nur der Service Worker schreibt.
- Weiter geht es, wenn
  1. der gepinnte Tab eine spätere Shop-Seite erreicht (`page_reached`, nur `shop.asfinag.at`),
  2. die Person auf ✓ ("Done") im Streifen klickt,
  3. der Agent oder `curl` einen Befehl über die Bridge schickt.
- Bei jedem Level-up schickt die Extension `level_completed` / `quest_finished` an die Bridge (nur IDs). Die Bridge loggt die Events, leitet sie aber noch nicht an den Worker weiter.

Einblenden: Extension-Icon auf dem Tab klicken (pinnen). Ein zweiter Klick blendet ihn wieder aus.

```bash
# Ein Level weiter
curl -X POST http://127.0.0.1:8765/command -H 'Content-Type: application/json' -d '{"type":"quest_advance"}'
# Zu einem Level springen (vehicle, product, cart, plate, email, review, finish)
curl -X POST http://127.0.0.1:8765/command -H 'Content-Type: application/json' -d '{"type":"quest_set_level","level_id":"cart"}'
# Von vorn
curl -X POST http://127.0.0.1:8765/command -H 'Content-Type: application/json' -d '{"type":"quest_reset"}'
```

Vorschau ohne Extension: `cd chrome-extension && python3 -m http.server 8931`, dann `http://127.0.0.1:8931/quest-trail/trail.html?level=2` öffnen (✓ und ↺ funktionieren lokal).
