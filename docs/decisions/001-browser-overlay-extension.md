# Decision 001: Browser-Tab-Overlay über LiveKit-Tool-Calls + Chrome Extension

**Datum:** 2026-12-18
**Status:** Akzeptiert (Hackathon-Scope)

## Kontext

Percept-1 begleitet Personen per Sprache und Bildschirmfreigabe auf offiziellen Behördenseiten (`oesterreich.gv.at`). Reine Sprachbeschreibungen (*„der blaue Button oben rechts“*) sind fehleranfällig und weniger intuitiv als direkte visuelle Hinweise auf dem Tab. Gleichzeitig gilt als nicht verhandelbare Regel: **Der Agent klickt nicht selbst und füllt keine Formulare aus.**

## Entscheidung

1. **LiveKit-`@function_tool`-Calls in `livekit-agent/`:** Percept-1 ruft `highlight_element(label, action, hint)`, `clear_highlights()` und `set_guide_active(active)` auf.
2. **Semantischer DOM-Lookup statt Pixel-Koordinaten:** Der Agent übergibt das sichtbare Text-Label eines Steuerelements; die Chrome Extension sucht das Element per Fuzzy-Matching im DOM und positioniert das Overlay über `getBoundingClientRect()`. So entstehen keine Abweichungen durch WebRTC-Video-Skalierung oder Scrollen.
3. **Lokale HTTP+WebSocket-Bridge (`127.0.0.1:8765`):** Ein kleiner `aiohttp`-Prozess (`nukemars_agent.overlay_bridge`) entkoppelt LiveKit-Job-Kindprozesse von der persistenten WebSocket-Verbindung der Manifest-V3-Extension und erlaubt direkte `curl`-Tests ohne Percept-1-Session.
4. **Manifest-V3-Chrome-Extension (`chrome-extension/`):** Isoliertes Shadow-DOM-Overlay (`pointer-events: none`), animierter SVG-Pointer, Click-Ripple, Seitenrand-Glow, Auto-Dismiss beim echten Nutzerklick und Datenschutz-Hinweis auf sensiblen Feldern (`password`, PIN, ID Austria).

## Konsequenzen

- Ist die Extension nicht geladen oder die Bridge aus, antworten die Tools in <200 ms mit einem sauberen Fallback — die Sprachbegleitung bricht nie ab.
- Später (Multi-User/Produktion) lässt sich die lokale Bridge ohne Änderung an den Tool-Signaturen durch LiveKit Data-Channel / RPC ersetzen.
