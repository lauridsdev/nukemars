# Quest: Digitale Vignette kaufen

Stand: 18.12.2026. Grundlage: Durchlauf im ASFINAG-Mautshop als Gast und Konsument:in, siehe [docs/research/vignette-shop-durchlauf.md](../../docs/research/vignette-shop-durchlauf.md). Maschinenlesbare Fassung (geplant): `mazed-integration/quests/vignette.json`, Format in [docs/api-contracts.md](../../docs/api-contracts.md).

## Ziel und Stelle

- **Ziel:** Digitale Vignette für ein Auto bis 3,5 t kaufen.
- **Anbieter:** ASFINAG (Autobahnen- und Schnellstraßen-Finanzierungs-AG, Gesellschaft des Bundes).
- **Einstieg:** https://shop.asfinag.at/de/fahrzeugtypauswahl/
- **Login:** keiner nötig (Kauf als Gast). ASFINAG-Konto nur für das Abo.

## Fakten mit Quelle

| Fakt | Quelle, Stand |
| --- | --- |
| Ab Vignettenjahr 2027 nur noch digitale Vignette | oesterreich.gv.at, letzte Aktualisierung 01.01.2026 |
| Preise Pkw: 1 Tag € 9,60, 10 Tage € 12,80, 2 Monate € 32,00, Jahr € 106,80 | ASFINAG-Shop, abgerufen 18.12.2026; oesterreich.gv.at "Vignette 2026, seit 1. Dezember 2025" |
| Jahres- und 2-Monats-Vignette online als Konsument:in: frühestens 18 Tage nach Kauf gültig (Rücktrittsrecht) | oesterreich.gv.at, 01.01.2026; Shop zeigte am 18.12.2026 "frühestens ab 05.01.2027" |
| Vignette hängt am Kennzeichen; falsches Kennzeichen ist eine Verwaltungsübertretung | oesterreich.gv.at, 01.01.2026 |
| Auf sechs Abschnitten fällt zusätzlich Streckenmaut an | Shop-Popup, 18.12.2026 |

Quellen:
- https://www.oesterreich.gv.at/themen/mobilitaet/kfz/10/Vignette-und-Maut/Vignette-fuer-Fahrzeuge-bis-3,5-t.html
- https://shop.asfinag.at/de/maut-produkte/digitale-vignette/

## Levels

| Level | Seite (URL enthält) | Ziel | Check | Falle / Tipp von Mazed |
| --- | --- | --- | --- | --- |
| 1 Choose your vehicle | `/fahrzeugtypauswahl/` | Auto oder Motorrad wählen | `page_reached` Produktauswahl | – |
| 2 Pick your vignette | `/maut-produkte/digitale-vignette/` | Dauer passend zur Reise wählen | Produkt im Warenkorb (Popup sichtbar) | Jahres-/2-Monats-Vignette gilt erst 18 Tage später. Für eine Reise in den nächsten Tagen: 1- oder 10-Tages-Vignette |
| 3 Check your cart | `/produktkauf/warenkorb/` | "Jetzt konfigurieren und bestellen" | `page_reached` Konfiguration | Popup und Warenkorb sind nur Zwischenstopps |
| 4 Your plate number | `/produktkauf/produktkonfiguration/` | Zulassungsstaat, Kennzeichen 2×, Startdatum | `all_filled` | Bindestrich statt Wappen (`W-12345X`). Die zweite Fehlermeldung ("stimmen nicht überein") kommt vom Format, nicht vom Tippfehler. Popup "Kennzeichen prüfen" bei untypischen Kennzeichen |
| 5 Your email | `/zahlungsinformation/` | E-Mail 2×, Zahlungsmittel wählen | `all_filled` + Auswahl | Kartendaten kommen erst später. Rechnungsadresse und Konto sind optional |
| 6 Final check | `/bestellubersicht/` | Kennzeichen, Zeitraum, Preis prüfen | `page_reached` | Kennzeichen genau prüfen: Es lässt sich später nur gegen Gebühr ändern |
| 🏁 | – | **Die Person** klickt "Zahlungspflichtig bestellen" | `manual` | Demo: hier stoppen |

Sensible Felder: Zahlungsdaten (nach Level 6, nicht Teil der Demo). Kennzeichen und E-Mail tippt die Person selbst; Mazed liest sie nicht vor.

## Selektoren

Noch offen. Im echten Shop mit den DevTools ermitteln und hier eintragen, dann in `quests/vignette.json` übernehmen.

| Level | Feld | Selektor |
| --- | --- | --- |
| 4 | Zulassungsstaat | |
| 4 | Kennzeichen | |
| 4 | Kennzeichen (Wiederholung) | |
| 4 | Startdatum | |
| 5 | E-Mail | |
| 5 | E-Mail (Wiederholung) | |
| 5 | Zahlungsmittel | |
