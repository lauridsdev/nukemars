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

- [ ] Tech-Stack (Vorschlag: Next.js + React)?
- [ ] Name und Branding, klar als unabhängiges Projekt erkennbar (kein Bundesadler, kein offizielles Design der Republik)?

## Fachlich

- [ ] Welcher Use Case für die Demo? Recherche mit Favoriten (Hochzeitstermin Standesamt Wien, Digitale Vignette): [research/demo-use-cases.md](research/demo-use-cases.md). Beim Reisepass ist persönliches Erscheinen Pflicht, online geht nur ein Teil (siehe [user-flows.md](user-flows.md)).
- [ ] Brauchen wir für die Demo ein echtes ID-Austria-Konto, oder zeigen wir den Ablauf nur bis zum Login?

## Datenschutz

- [ ] Was speichert Mazed von der Bildschirmfreigabe (Aufnahmen, Transkripte)? Wo liegen die Server (DSGVO)?
- [ ] Hinweistext vor der Freigabe formulieren.
