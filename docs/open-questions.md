# Offene Fragen

Bitte Antworten direkt hier eintragen oder als Entscheidung nach `decisions/` übernehmen.

## Mazed

- [x] Wie binden wir Mazed ins Frontend ein? Als LiveKit-Teilnehmer. Der Worker in `livekit-agent/` tritt dem Raum bei. Das Frontend joint denselben Raum über `NEXT_PUBLIC_LIVEKIT_URL`. Kein Mazed-Widget.
- [x] Wie startet die Bildschirmfreigabe? Die Person veröffentlicht eine Screen-Share-Spur (ein Browser-Tab). Percept-1 abonniert sie selbst. Am Worker muss `video_input` nicht eingeschaltet werden.
- [ ] Können wir beim Start Variablen mitgeben (`use_case`, `target_url`, `language`)? Ja, als Instructions, Keyterms oder Chat-Kontext im Worker. Noch nicht vom Frontend an den Job übergeben.
- [ ] Können wir den Retrieval-Agent aufrufen? Ja, als `@function_tool` im Worker. Der Aufruf läuft in unserem Prozess, Mazed ruft unsere URL nicht auf. Der Tool-Code fehlt noch.
- [x] Welche Sprachen? In der Percept-1-Beta nur Englisch, auch wenn die Instructions etwas anderes verlangen.
- [x] Welches Modell? Percept-1. Kein wählbares externes LLM. Stimmen in der Beta: `sophie` und `derek`.

## Retrieval-Agent

- [ ] Welches Sprachmodell nutzen wir für Antworten und Embeddings?
- [ ] Crawlen wir live oder bauen wir vorab einen festen Index nur für die Demo-Use-Cases?
- [ ] Dürfen wir die Inhalte der Quellen crawlen (robots.txt, Nutzungsbedingungen prüfen)? Gibt es offene Daten oder APIs (z. B. RIS-API)?

## Frontend

- [x] Tech-Stack: Next.js 16 + React 19 + Tailwind 4, siehe [decisions/003-frontend-stack.md](decisions/003-frontend-stack.md).
- [ ] Name und Branding: spielerisch, klar als unabhängiges Projekt erkennbar (kein Bundesadler, kein offizielles Design)?
- [ ] Wie übergibt die Webseite `use_case` und `chat_summary` an die Extension (`externally_connectable` oder URL-Parameter)? Das Frontend schickt vorerst beides: `chrome.runtime.sendMessage` an `NEXT_PUBLIC_EXTENSION_ID` und `window.postMessage` (`type: "fwb:start_quest"`). Die Extension hört noch auf keins davon.

## Extension und Quest

- [ ] Kann die Seitenleiste (Side Panel) selbst dem LiveKit-Raum beitreten und die Tab-Freigabe starten? Sonst: Freigabe über unsere Webseite oder den Playground.
- [ ] Wie reagiert Percept-1 auf Level-Events? Datennachricht → `generate_reply` im Worker, oder Instructions aktualisieren? Testen.
- [ ] Selektoren im ASFINAG-Shop ermitteln (Konfiguration, Zahlungsinformation) und in [`flows/vignette.md`](../mazed-integration/flows/vignette.md) eintragen.
- [ ] Rendern die Shop-Seiten clientseitig neu? Dann muss das Content Script per `MutationObserver` prüfen.
- [ ] Look der Roadmap: Thema "Autobahnfahrt" (jedes Level eine Ausfahrt) oder neutrale Karte?
- [ ] Fallback-Video vom Durchlauf aufnehmen, falls der Shop in der Demo ausfällt.

## Fachlich

- [x] Welcher Use Case für die Demo? **Digitale Vignette** im ASFINAG-Shop (kein Login, 6 Seiten, 8 Pflichtangaben). Plan B: Hochzeitstermin Standesamt Wien. Recherche: [research/demo-use-cases.md](research/demo-use-cases.md). Noch als Decision festhalten (`decisions/001-demo-use-case.md`).
- [ ] Preise für 2027: Gelten die Preise von 2026 weiter? Shop und oesterreich.gv.at kurz vor der Demo prüfen.
- [x] Brauchen wir ID Austria? Nein, der Vignetten-Kauf geht als Gast.

## Datenschutz

- [ ] Was speichert Mazed von der Bildschirmfreigabe (Aufnahmen, Transkripte)? Wo liegen die Server (DSGVO)?
- [ ] Hinweistext vor der Freigabe formulieren.
- [ ] Welche Berechtigungen braucht die Extension mindestens? Nur `sidePanel`, `storage` und Host-Rechte für `shop.asfinag.at`?
