# Offene Fragen

Bitte Antworten direkt hier eintragen oder als Entscheidung nach `decisions/` übernehmen.

## Mazed

- [ ] Wie binden wir Mazed ins Frontend ein (Widget, iFrame, SDK, Link)?
- [ ] Wie startet die Bildschirmfreigabe, und sieht der Agent einen anderen Browser-Tab (die offizielle Seite)?
- [ ] Können wir beim Start Variablen mitgeben (`use_case`, `target_url`, `language`)?
- [ ] Können Native Actions unseren Retrieval-Agent per HTTP aufrufen? Braucht das eine öffentliche URL (Tunnel für die Demo)?
- [ ] Welche Sprachen unterstützt die Sprachausgabe? Deutsch mit österreichischem Akzent?
- [ ] Welches LLM läuft hinter dem Mazed-Agent, und können wir es wählen?

## Retrieval-Agent

- [ ] Welches Sprachmodell nutzen wir für Antworten und Embeddings?
- [ ] Crawlen wir live oder bauen wir vorab einen festen Index nur für die Demo-Use-Cases?
- [ ] Dürfen wir die Inhalte der Quellen crawlen (robots.txt, Nutzungsbedingungen prüfen)? Gibt es offene Daten oder APIs (z. B. RIS-API)?

## Frontend

- [ ] Tech-Stack (Vorschlag: Next.js + React)?
- [ ] Name und Branding, klar als unabhängiges Projekt erkennbar (kein Bundesadler, kein offizielles Design der Republik)?

## Fachlich

- [ ] Welcher Use Case für die Demo? Beim Reisepass ist persönliches Erscheinen Pflicht, online geht nur ein Teil (siehe [user-flows.md](user-flows.md)).
- [ ] Brauchen wir für die Demo ein echtes ID-Austria-Konto, oder zeigen wir den Ablauf nur bis zum Login?

## Datenschutz

- [ ] Was speichert Mazed von der Bildschirmfreigabe (Aufnahmen, Transkripte)? Wo liegen die Server (DSGVO)?
- [ ] Hinweistext vor der Freigabe formulieren.
