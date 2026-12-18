# Quest: Digitale Vignette kaufen

Stand: 18.12.2026. Grundlage: Durchlauf im ASFINAG-Mautshop als Gast und Konsument:in, siehe [docs/research/vignette-shop-durchlauf.md](../../docs/research/vignette-shop-durchlauf.md). Maschinenlesbare Fassung (geplant): `mazed-integration/quests/vignette.json`, Format in [docs/api-contracts.md](../../docs/api-contracts.md).

## Ziel und Stelle

- **Ziel:** Digitale Vignette für ein Auto bis 3,5 t kaufen.
- **Anbieter:** ASFINAG (Autobahnen- und Schnellstraßen-Finanzierungs-AG, Gesellschaft des Bundes).
- **Einstieg der Quest:** https://shop.asfinag.at/de/fahrzeugtypauswahl/ (Deep Link)
- **Login:** keiner nötig (Kauf als Gast). ASFINAG-Konto nur für das Abo.

## Weg durch den Shop

Der echte Weg beginnt auf der Startseite. Die Quest springt per Deep Link direkt zur Fahrzeugtypauswahl und überspringt zwei Seiten ohne Eingabe.

| Nr. | Seite | URL | Weiter mit | In der Quest |
| --- | --- | --- | --- | --- |
| 1 | Startseite | `/de/` | Jetzt kaufen | übersprungen |
| 2 | Mautprodukte | `/de/maut-produkte/` | Digitale Vignette | übersprungen |
| 3 | Fahrzeugtypauswahl | `/de/fahrzeugtypauswahl/?source=Vignette` | Auto (bis 3,5t) | Level 1 |
| 4 | Produktauswahl | `/de/maut-produkte/digitale-vignette/?type=car` | Warenkorb-Symbol beim Produkt | Level 2 |
| 4a | Popup: im Warenkorb abgelegt | bleibt auf Produktauswahl | Zum Warenkorb | Level 2 |
| 5 | Warenkorb | `/de/produktkauf/warenkorb/` | Jetzt konfigurieren und bestellen | Level 3 |
| 6 | Konfiguration (Shop: 1 von 5) | `/de/produktkauf/produktkonfiguration/` | Weiter | Level 4 |
| 6a | Popup: Kennzeichen prüfen (nur bei untypischem Kennzeichen) | `/de/produktkauf/produktkonfiguration/Submit/` | Checkbox, dann Weiter | Level 4 |
| 7 | Zahlungsinformation (Shop: 2 von 5) | `/de/produktkauf/produktkonfiguration/zahlungsinformation/` | Weiter | Level 5 |
| 8 | Bestellübersicht (Shop: 3 von 5) | `/de/produktkauf/produktkonfiguration/bestellubersicht/` | Zahlungspflichtig bestellen | Level 6, 🏁 |
| 9 | Zahlung und Bestätigung (Shop: 4 und 5 von 5) | nicht geöffnet | – | nicht Teil der Demo |

Pflichtangaben (8): Zulassungsstaat, Kennzeichen, Kennzeichen-Wiederholung, Startdatum, E-Mail, E-Mail-Wiederholung, Zahlungsmittel, Nutzungsbedingungen.

## Fakten mit Quelle

| Fakt | Quelle, Stand |
| --- | --- |
| Ab Vignettenjahr 2027 nur noch digitale Vignette | oesterreich.gv.at, letzte Aktualisierung 01.01.2026 |
| Preise Pkw: 1 Tag € 9,60, 10 Tage € 12,80, 2 Monate € 32,00, Jahr € 106,80 | ASFINAG-Shop, abgerufen 18.12.2026; oesterreich.gv.at "Vignette 2026, seit 1. Dezember 2025" |
| Jahres- und 2-Monats-Vignette online als Konsument:in: frühestens 18 Tage nach Kauf gültig (Rücktrittsrecht) | oesterreich.gv.at, 01.01.2026; Shop zeigte am 18.12.2026 "frühestens ab 05.01.2027" |
| 1- und 10-Tages-Vignette: sofortige Gültigkeit möglich | ASFINAG-Shop, 18.12.2026 |
| Vignette hängt am Kennzeichen; falsches Kennzeichen ist eine Verwaltungsübertretung | oesterreich.gv.at, 01.01.2026 |
| Auf sechs Abschnitten fällt zusätzlich Streckenmaut an | Shop-Popup, 18.12.2026 |

Quellen:
- https://www.oesterreich.gv.at/themen/mobilitaet/kfz/10/Vignette-und-Maut/Vignette-fuer-Fahrzeuge-bis-3,5-t.html
- https://shop.asfinag.at/de/maut-produkte/digitale-vignette/

## Levels

| Level (`id`) | Seite (Pfad) | Ziel | Check | Falle / Tipp von Mazed |
| --- | --- | --- | --- | --- |
| 1 Choose your vehicle (`vehicle`) | `/fahrzeugtypauswahl/` | Kachel "Auto (bis 3,5t)" wählen | `page_reached` `/maut-produkte/digitale-vignette/` | – |
| 2 Pick your vignette (`product`) | `/maut-produkte/digitale-vignette/` | Dauer passend zur Reise wählen, Warenkorb-Symbol beim Produkt, im Popup "Zum Warenkorb" | `page_reached` `/produktkauf/warenkorb/` | Jahres-/2-Monats-Vignette gilt erst 18 Tage später. Für eine Reise in den nächsten Tagen: 1- oder 10-Tages-Vignette. Konsument:in ist voreingestellt. Der Streckenmaut-Hinweis im Popup betrifft nur sechs Abschnitte |
| 3 Check your cart (`cart`) | `/produktkauf/warenkorb/` | Produkt und Summe prüfen, "Jetzt konfigurieren und bestellen" | `page_reached` Konfiguration | Popup und Warenkorb sind nur Zwischenstopps, hier ist nichts einzugeben |
| 4 Your plate number (`plate`) | `/produktkauf/produktkonfiguration/` (genau dieser Pfad oder `/Submit/`) | Zulassungsstaat, Kennzeichen 2×, Startdatum | `all_filled`, dann `page_reached` Zahlungsinformation | Zuerst den Staat wählen, erst dann gehen die Kennzeichenfelder auf. Bindestrich statt Wappen (`W-12345X`). Die zweite Fehlermeldung ("stimmen nicht überein") kommt vom Format, nicht vom Tippfehler. Popup "Kennzeichen prüfen" bei untypischen Kennzeichen: Eingabe prüfen, dann Checkbox und Weiter. Bei einem Startdatum in den nächsten Tagen erscheint eine Checkbox, mit der das Rücktrittsrecht erlischt: Mazed erklärt, die Person entscheidet. "Erinnerung vor Ablauf" ist optional |
| 5 Your email (`email`) | `/zahlungsinformation/` | E-Mail 2×, Zahlungsmittel wählen | `all_filled` + `any_checked` | Kartendaten kommen erst später. Rechnungsadresse, ASFINAG-Konto und Wallet-Datei sind optional |
| 6 Final check (`review`) | `/bestellubersicht/` | Produkt, Kennzeichen, Gültigkeitszeitraum, Preis prüfen | `page_reached` | Kennzeichen genau prüfen: Es lässt sich später nur gegen Gebühr ändern |
| 🏁 | `/bestellubersicht/` | **Die Person** akzeptiert die Nutzungsbedingungen und klickt "Zahlungspflichtig bestellen" | `manual` | Demo: hier stoppen, Checkbox nicht setzen, nicht klicken |

Hinweis für `page.url_contains`: Zahlungsinformation und Bestellübersicht liegen unter `/produktkauf/produktkonfiguration/`. Level 4 darf deshalb nicht nur mit `url_contains: "/produktkauf/produktkonfiguration/"` erkannt werden, sonst greift es auch auf Level 5 und 6. Die Extension prüft die spezifischeren Pfade zuerst.

Sensible Felder: Zahlungsdaten (nach Level 6, nicht Teil der Demo). Kennzeichen und E-Mail tippt die Person selbst; Mazed liest sie nicht vor.

Testeingaben für die Demo: Österreich, `W-TEST1` (löst das Popup "Kennzeichen prüfen" aus), Startdatum `15.01.2027`, `test@example.com`, Kartenzahlung.

## Selektoren

Noch offen. Im echten Shop mit den DevTools ermitteln und hier eintragen, dann in `quests/vignette.json` übernehmen.

| Level | Feld | Selektor |
| --- | --- | --- |
| 4 | Zulassungsstaat | |
| 4 | Kennzeichen | |
| 4 | Kennzeichen (Wiederholung) | |
| 4 | Startdatum | |
| 4 | Popup "Kennzeichen prüfen" (Checkbox) | |
| 5 | E-Mail | |
| 5 | E-Mail (Wiederholung) | |
| 5 | Zahlungsmittel | |
