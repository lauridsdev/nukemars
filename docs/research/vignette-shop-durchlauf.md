# ASFINAG-Vignette kaufen: Ablauf Schritt für Schritt

Dec 18, 2026 · @Jakob

## Überblick

Von der Startseite bis zum Bestellbutton sind es 8 Seiten, 9 Klicks zum Weiterkommen und 8 Pflichtangaben. Durchgespielt am 18.12.2026 im [ASFINAG-Mautshop](https://shop.asfinag.at/de/) als Gast und Konsument:in, mit einer 10-Tages-Vignette für ein Auto (€ 12,80).

| Nr. | Seite | Fortschrittsleiste im Shop | Was man tut | Weiter mit |
| --- | --- | --- | --- | --- |
| 1 | Startseite | keine | Kauf starten | Jetzt kaufen |
| 2 | Mautprodukte | keine | Produktart wählen | Digitale Vignette |
| 3 | Fahrzeugtypauswahl | keine | Auto oder Motorrad wählen | Auto (bis 3,5t) |
| 4 | Produktauswahl | keine | Gültigkeitsdauer wählen | Warenkorb-Symbol beim Produkt |
| 4a | Popup: im Warenkorb abgelegt | keine | Hinweis auf Streckenmaut lesen | Zum Warenkorb |
| 5 | Warenkorb | keine | Produkt und Summe prüfen | Jetzt konfigurieren und bestellen |
| 6 | Konfiguration | 1 von 5 | Land, Kennzeichen, Startdatum | Weiter |
| 6a | Popup: Kennzeichen prüfen | 1 von 5 | Nur bei untypischem Kennzeichen: Eingabe bestätigen | Weiter |
| 7 | Zahlungsinformation | 2 von 5 | E-Mail und Zahlungsmittel | Weiter |
| 8 | Bestellübersicht | 3 von 5 | Nutzungsbedingungen akzeptieren | Zahlungspflichtig bestellen |
| 9 | Nicht geöffnet | 4 und 5 von 5 | Vermutlich Zahlung und Bestätigung | offen |

Der Durchlauf endete vor „Zahlungspflichtig bestellen“. Es wurde nichts bestellt oder bezahlt, die Schritte 4 und 5 der Leiste sind daher nicht dokumentiert.

## Schritte im Detail

### 1. Startseite

- **URL:** `https://shop.asfinag.at/de/`
- **Überschrift:** Mautshop. Digital. Sicher. Einfach.
- **Buttons im Hauptbereich:** Mautplaner, Jetzt kaufen
- **Weitere Inhalte:** Vignette & Maut Österreich, Vignette verschenken (Weihnachtsdesign), Gültigkeit abfragen, Kennzeichen-Änderung
- **Testeingabe:** Jetzt kaufen

### 2. Mautprodukte

- **URL:** `https://shop.asfinag.at/de/maut-produkte/`
- **Überschriften:** Mautprodukte Österreich, Mautprodukte Slowenien
- **Auswahl:** Digitale Vignette (Autobahnen und Schnellstraßen), Digitale Streckenmaut (bestimmte Abschnitte), E-Vignette für Slowenien
- **Hilfe:** Der Mautplaner nennt nach Eingabe der Route die nötigen Produkte
- **Testeingabe:** Digitale Vignette

### 3. Fahrzeugtypauswahl

- **URL:** `https://shop.asfinag.at/de/fahrzeugtypauswahl/?source=Vignette`
- **Überschrift:** Bitte wählen Sie Ihr Fahrzeug
- **Auswahl:** zwei Kacheln, Auto (bis 3,5t) und Motorrad
- **Testeingabe:** Auto

### 4. Produktauswahl

- **URL:** `https://shop.asfinag.at/de/maut-produkte/digitale-vignette/?type=car`
- **Überschrift:** Digitale Vignette
- **Kundentyp:** Konsument:in ist voreingestellt, Wechsel über „Kundentyp ändern“
- **Testeingabe:** 10-Tages-Vignette

| Produkt (Auto) | Preis | Hinweis im Shop |
| --- | --- | --- |
| 1-Tages-Vignette | € 9,60 | Sofortige Gültigkeit möglich |
| 10-Tages-Vignette | € 12,80 | Sofortige Gültigkeit möglich |
| 2-Monats-Vignette | € 32,00 | Bei Kauf am 18.12.2026 frühestens ab 05.01.2027 gültig |
| Jahres-Vignette | € 106,80 | Bei Kauf am 18.12.2026 frühestens ab 05.01.2027 gültig; Rubbelkarte einlösbar |
| Abo Jahres-Vignette | nicht angezeigt | Nur mit ASFINAG-Konto |

Der spätere Gültigkeitsbeginn für Konsument:innen kommt vom Rücktrittsrecht beim Online-Kauf. Der Hinweis dazu steht nur im Menü.

### 4a. Popup „Produkt erfolgreich im Warenkorb abgelegt“

- **URL:** bleibt auf der Produktauswahl
- **Inhalt:** Produkt, Preis, Löschen-Symbol und ein Hinweis, dass auf sechs Abschnitten zusätzlich Streckenmaut anfällt
- **Buttons:** Weiter einkaufen, Zum Warenkorb

### 5. Warenkorb

- **URL:** `https://shop.asfinag.at/de/produktkauf/warenkorb/`
- **Überschrift:** Ihr Warenkorb
- **Inhalt:** Produkt, Gesamtsumme inkl. USt., Kundentyp; keine neue Eingabe nötig
- **Button:** Jetzt konfigurieren und bestellen

### 6. Konfiguration (Schritt 1 von 5)

- **URL:** `https://shop.asfinag.at/de/produktkauf/produktkonfiguration/`
- **Buttons:** Zurück, Weiter

| Feld | Typ | Pflicht | Verhalten | Testeingabe |
| --- | --- | --- | --- | --- |
| Zulassungsstaat | Dropdown, 46 Einträge plus „Sonstige Länder“ | ja | Schaltet die Kennzeichenfelder frei | Österreich |
| Kennzeichen | Text | ja | Bindestrich statt Wappen nötig, z. B. X-12345Y | W-TEST1 |
| Kennzeichen (Wiederholung) | Text | ja | Muss übereinstimmen, danach erscheint eine Vorschau als Nummerntafel | W-TEST1 |
| Startdatum | Datum | ja | Erlaubt 18.12.2026 bis 31.01.2027, zeigt sofort den Gültigkeitszeitraum | 15.01.2027 |
| Nutzung ab Startdatum verlangen, Rücktrittsrecht erlischt | Checkbox | nicht getestet | Erschien beim 20.12.2026, nicht beim 15.01.2027 | entfiel |
| Erinnerung vor Ablauf | Checkbox | nein | Keine weiteren Felder | aktiviert |

Beobachtete Fehlermeldungen bei der Eingabe `WTEST1` ohne Bindestrich:

- Am ersten Feld: Das Kennzeichen entspricht nicht den Vorgaben.
- Am zweiten Feld: Die Kennzeichen stimmen nicht überein, obwohl beide Eingaben gleich waren.

### 6a. Popup „ACHTUNG: Kennzeichen prüfen“

- **URL:** `https://shop.asfinag.at/de/produktkauf/produktkonfiguration/Submit/`
- **Auslöser:** Der Shop hält das Kennzeichen für ungültig, hier W-TEST1
- **Eingabe:** Checkbox, dass die Eingabe stimmt und der Kauf weitergehen soll
- **Buttons:** Kennzeichen bearbeiten, Weiter

### 7. Zahlungsinformation (Schritt 2 von 5)

- **URL:** `https://shop.asfinag.at/de/produktkauf/produktkonfiguration/zahlungsinformation/`
- **Buttons:** Zurück, Weiter

| Feld | Typ | Pflicht | Testeingabe |
| --- | --- | --- | --- |
| E-Mail-Adresse | Text | ja | test@example.com |
| E-Mail-Adresse (Wiederholung) | Text | ja | test@example.com |
| Zahlungsmittel | Auswahl: Karte (Amex, Diners, Mastercard, Visa), PayPal, eps, Amazon Pay, Google Pay, Apple Pay | ja | Kartenzahlung |
| Rechnungsadresse hinzufügen | Checkbox; Felder für Name, Straße, Adresszusatz (optional), PLZ, Stadt, Land | nein | leer |
| ASFINAG-Konto anlegen | Checkbox | nein | leer |
| Wallet-Datei erhalten | Checkbox | nein | leer |

Kartendaten werden auf dieser Seite noch nicht abgefragt.

### 8. Bestellübersicht (Schritt 3 von 5)

- **URL:** `https://shop.asfinag.at/de/produktkauf/produktkonfiguration/bestellubersicht/`
- **Inhalt:** Produkt, Preis, Gültigkeitszeitraum, Kennzeichen, Gesamtsumme € 12,80
- **Checkbox:** Allgemeine Nutzungsbedingungen und elektronische Rechnung per E-Mail akzeptieren
- **Buttons:** Zurück, Zahlungspflichtig bestellen
- **Stand:** Checkbox nicht gesetzt, Button nicht geklickt

## Ansatzpunkte für den Hackathon

Das größte Potenzial liegt beim Kennzeichen: Es braucht die meisten Eingaben und erzeugt die verwirrendsten Fehler. Die Ideen sind Vorschläge, die Beobachtungen stammen aus dem Durchlauf.

| Wo | Beobachtung | Idee |
| --- | --- | --- |
| Kennzeichen | Doppelt tippen, Bindestrich nötig, irreführende zweite Fehlermeldung | Foto der Nummerntafel statt Tippen; die Tafel-Vorschau groß und animiert zeigen |
| Produktauswahl | Man wählt Produkte, nicht die eigene Reise; der Mautplaner fragt die Route ab, ist aber ein eigener Weg neben dem Kauf | Frage „Wann fährst du wohin?“ und daraus die passende Vignette vorschlagen |
| Startdatum | Datum und Rücktrittsrecht hängen zusammen, das merkt man erst beim Ausfüllen | Reisedatum zuerst fragen und die Folge in einem Satz erklären |
| Popup und Warenkorb | Zwei Zwischenstopps ohne neue Eingabe | Beide weglassen und direkt zur Konfiguration |
| Fortschrittsleiste | Startet erst auf der sechsten Seite, zeigt nur Zahlen | Fortschritt als Autobahnfahrt, jede Angabe ist eine Ausfahrt |
| E-Mail | Ebenfalls doppelt einzugeben | Einmal eingeben und auf Tippfehler prüfen |
