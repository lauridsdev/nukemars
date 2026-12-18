# Decision 003: Frontend-Stack und Look

**Datum:** 2026-12-18
**Status:** Akzeptiert (Prototyp)

## Kontext

Das Frontend ist die Startseite: Frage → Guide mit Quellen → "Start quest". Vorbild für Aufbau und Ablauf ist america.gov (ein großes Eingabefeld, rotierende Beispielfragen, Vertrauen durch Quellen und Datenschutz, kurze Abschnitte mit je einer Aussage). Wir bauen das nur für Österreich und spielerischer.

## Entscheidung

1. **Stack:** Next.js 16 (App Router, Turbopack, Cache Components), React 19, Tailwind CSS 4, TypeScript. Ordner `frontend/`.
2. **Look:** Leichtes 8-Bit. Pixel-Schrift (Pixelify Sans) nur für Display-Text und Badges, Fließtext in Inter. Harte Pixel-Schatten, kleine SVG-Sprites, der Amtsschimmel als Pixel-Maskottchen. Farben: Creme, Tinte (Navy), ein Rot als Akzent, Gold als Highlight. Kein Bundesadler, kein Look von oesterreich.gv.at oder ASFINAG.
3. **Aufbau:** Eine Seite, ein zentrierter Chat. Leer: Titel, Eingabefeld, ein paar Beispielfragen aus verschiedenen Amtswegen. Nach der ersten Frage: Chatverlauf mit Folgefragen. Keine Landingpage-Abschnitte.
4. **Gamification:** Kein Account-Level, kein XP. Ein Level gibt es nur pro Journey (pro Frage mit Quest), als Witz: "Du startest als Lvl 1 Applicant, du endest als Lvl 7 Bureaucracy legend". Dazu die Quest-Karte mit Fog of War im Chat. Keine Timer.
5. **Sprache:** Englisch zuerst (Demo-Sprache), Deutsch vorbereitet, Umschalter im Header.
6. **Retrieval:** Client gegen `POST /ask` laut Vertrag. Ohne `NEXT_PUBLIC_RETRIEVAL_AGENT_URL` oder wenn der Dienst nicht erreichbar ist, antwortet ein eingebauter Mock. Er kennt nur die Vignette; alle anderen Fragen bekommen "keine verlässliche Quelle". Das Frontend selbst ist nicht auf einen Use Case festgelegt. Fakten aus `mazed-integration/flows/vignette.md`.

## Konsequenzen

- Mock-Fakten (`frontend/lib/retrieval.ts`) und das Flow-Dokument gemeinsam pflegen, bis der Retrieval-Agent läuft.
- Die Übergabe an die Extension ist noch offen (siehe `open-questions.md`).
