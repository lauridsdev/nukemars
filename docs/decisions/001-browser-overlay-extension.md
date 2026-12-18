# Decision 001: Browser-Tab-Overlay & sichtbare Agent-Steuerung über LiveKit-Tool-Calls + Chrome Extension

**Datum:** 2026-12-18
**Status:** Akzeptiert (Hackathon-Scope)

## Kontext

Percept-1 begleitet Personen per Sprache und Bildschirmfreigabe auf offiziellen Behördenseiten (`oesterreich.gv.at`). Neben reinen Sprachanweisungen soll der Agent sowohl visuelle Hinweise setzen als auch Buttons, Links, Scrollen, Navigation und Formulare direkt und für den Nutzer jederzeit live über eine Cursor-Animation sichtbar bedienen können.

## Entscheidung

1. **LiveKit-`@function_tool`-Calls in `livekit-agent/`:** Percept-1 ruft `click_element`, `fill_field`, `scroll_page`, `navigate_to`, `highlight_element`, `clear_highlights` und `set_guide_active` auf.
2. **Semantischer DOM-Lookup statt Pixel-Koordinaten:** Der Agent übergibt das sichtbare Text-Label eines Steuerelements oder Formularfelds; die Chrome Extension findet das Element per Fuzzy-Matching im DOM und positioniert den animierten Cursor über `getBoundingClientRect()`.
3. **Lokale HTTP+WebSocket-Bridge (`127.0.0.1:8765`):** Ein kleiner `aiohttp`-Prozess (`nukemars_agent.overlay_bridge`) entkoppelt LiveKit-Job-Kindprozesse von der persistenten WebSocket-Verbindung der Manifest-V3-Extension und erlaubt direkte `curl`-Tests ohne Percept-1-Session.
4. **Manifest-V3-Chrome-Extension (`chrome-extension/`):** Isoliertes Shadow-DOM-Overlay (`pointer-events: none`), gleitender SVG-Pointer, Click-Press + Ripple-Burst, sichtbares schrittweises Ausfüllen (Framework-kompatibel via nativem Value-Setter + `input`/`change`-Events, ohne Feld-Blockierung) und persistenter Seitenrand-Glow über Seitenwechsel hinweg.

## Konsequenzen

- Ist die Extension nicht geladen oder die Bridge aus, antworten die Tools schnell mit einem sauberen Fallback — die Sprachbegleitung bricht nie ab.
- Später (Multi-User/Produktion) lässt sich die lokale Bridge ohne Änderung an den Tool-Signaturen durch LiveKit Data-Channel / RPC ersetzen.
