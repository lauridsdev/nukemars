# 003 Look der Startseite: 8-Bit, Rot-Weiß-Rot, Aufbau wie america.gov

**Datum:** 2026-12-18
**Status:** Akzeptiert

## Kontext

Die erste Startseite (`frontend/`) war funktional, sah aber beliebig aus. Gewünscht: professioneller, inspiriert von america.gov, dazu klar spielerisch (Retro-Videospiel, 8-Bit) und klar österreichisch.

## Entscheidung

1. **Aufbau wie america.gov, aber kürzer:** große Begrüßung („Servus, Austria.“ / „Servus, Österreich.“) und ein Eingabefeld über einem Bild mit rotierenden Beispielfragen. Mehr steht nicht auf der Startseite: keine Abschnitte darunter, kein Footer, keine Hinweisleiste oben. Nach der ersten Frage wird die Seite zum Chat mit festem Eingabefeld unten.
2. **8-Bit-Look:** Pixel-Rahmen (Box-Shadows mit offenen Ecken), gestufte Ecken, harte Schatten, Pixel-Icons als SVG im Code (`frontend/components/pixel/`). Keine Bilddateien, keine fremden Grafiken.
3. **Schriften (Google Fonts, über `next/font` selbst gehostet):** Pixelify Sans für Überschriften und Buttons, Silkscreen für Wortmarke und kleine Labels, IBM Plex Sans für Fließtext. Lange Texte bleiben in einer gut lesbaren Schrift.
4. **Österreich-Branding:** Farben Rot-Weiß-Rot plus Tinte und Gold, ein schmaler rot-weiß-roter Streifen am oberen Rand. Pixel-Szene mit Alpen, Stephansdom, Riesenrad und rot-weiß-rotem Auto auf der Autobahn. Amtsvokabular als Spielelemente im Chat: Wartenummer beim Laden, Stempel „Genehmigt“ beim Freischalten der Quest, Stand-Angaben als Stempel.
5. **Gamification auf der Startseite:** Fortschritt Fragen → Guide → Quest im Header, Quest-Karte mit Levels im Nebel (Fog of War) und Ziel-Flagge. Roadmap, Level-ups und Fortschritt während der Quest bleiben in der Extension (siehe Decision 001).
6. **Wortmarke:** „F* with Bureaucracy“, der Stern als rotes Pixel-Feld mit weißem Stern.

## Leitplanken (unverändert)

- Kein Bundesadler, kein Staatswappen, kein Look von oesterreich.gv.at oder ASFINAG. Die Flaggenfarben sind erlaubt, Hoheitszeichen nicht.
- Kein Druck: keine Zeitlimits, kein „verloren“. Animationen lassen sich anhalten und fallen bei `prefers-reduced-motion` weg.
- Fakten nur mit Quelle und Stand.
