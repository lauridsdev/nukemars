# Recherche: Demo-Use-Case für die Quest

Stand: 18.12.2026. Ziel: **eine** echte Behörden-Seite mit mehreren Schritten und Feldern, um die wir die Demo bauen ("Demo First"). Konzept dazu: [../gamification.md](../gamification.md).

> **Stand der Auswahl:** Wir bauen die Demo um die **Digitale Vignette** (Shop-Durchlauf: [vignette-shop-durchlauf.md](vignette-shop-durchlauf.md)). Plan B ist der Hochzeitstermin.

## Kriterien

1. **Ohne ID Austria / Login** nutzbar. Sonst bricht die Demo am Login ab.
2. **Mehrere Schritte mit Feldern**, damit es genug Levels gibt.
3. **Gute Story**, mit der man sich identifiziert.
4. **Demo-sicher**: Man kann vor dem Absenden aufhören, ohne echten Schaden.
5. Möglichst **stabile Seite** (Selektoren für die Extension).

## Ergebnis auf einen Blick

| # | Use Case | Login nötig? | Schritte | Story | Bewertung |
| --- | --- | --- | --- | --- | --- |
| 1 | **Hochzeitstermin am Standesamt Wien reservieren** | Nein (laut Seiten) | 5 (Monat → Tag/Uhrzeit → Daten → Kontrolle → Abschluss) | "Wir heiraten!" Sehr emotional | ⭐ Favorit |
| 2 | **Digitale Vignette kaufen** (ASFINAG-Shop) | Nein für Einzelkauf (Konto nur für Abo) | Fahrzeugtyp → Produkt → Kennzeichen/Staat → Beginn → E-Mail → Zahlung | "Roadtrip nach Italien" + Falle 18-Tage-Regel | ⭐ Stark |
| 3 | Reisepass-Termin Wien (Online-Terminvergabe) | Unklar | 4 (Wizard) | Passt zum alten Konzept | Gut, aber Felder unbekannt (JS-Formular) |
| 4 | Verlustmeldung im Fundamt (fundamt.gv.at) | Vermutlich nein, E-Mail-Link | Unbekannt | "Geldbörse verloren" | Risiko: Dienst war beim Test nicht erreichbar |
| 5 | Geräte-Retter-Prämie (Reparaturbonus) | Unklar | 3 | "Waschmaschine kaputt" | Endet am 31.12.2026, fragt Bankdaten ab |

## Ausgeschlossen (brauchen ID Austria oder passen gerade nicht)

| Use Case | Grund |
| --- | --- |
| Wohnsitz anmelden (Meldezettel online) | ID Austria oder EU Login nötig |
| Hund in der Heimtierdatenbank registrieren | ID Austria nötig |
| Online-Diebstahlsanzeige (Polizei) | ID Austria nötig; eine Anzeige kann man nicht zurücknehmen |
| Studienbeihilfe | ID Austria nötig |
| Wahlkarte | Nur rund um Wahlen; oft ID Austria; politisch heikel |
| Parkpickerl Wien | Ohne ID Austria nur, wenn man jemanden vertritt oder Diplomat ist |
| Kinderbetreuungsgeld | ID Austria oder FinanzOnline nötig |
| AMS (MeinAMS) | Konto nötig, Freischaltung per Brief möglich |

---

## 1. Hochzeitstermin am Standesamt Wien ⭐

**Story:** "Lisa und Tom wollen heiraten. Sie haben keine Ahnung, wie das am Amt läuft." Die Quest: einen Termin am Standesamt reservieren. Danach kommen Bonus-Quests: Unterlagen sammeln, später der neue Name im Reisepass (Brücke zum alten Reisepass-Use-Case).

**Formular:** Online-Terminreservierung, eigene Seite pro Standesamt:
- Alsergrund: `https://stp.wien.gv.at/SAW/SAW.cgi?SA=SA03`
- Simmering `SA04`, Hietzing `SA05`, Ottakring `SA06`, Donaustadt `SA10` (die englische Seite nennt zusätzlich Landstraße `SA02`)
- Einstieg: https://www.wien.gv.at/zusammenleben/standesamt-hochzeit-verpartnerung-termin-reservieren

**Schritte (Fortschrittsanzeige auf der Seite):** 1 Monat → 2 Tag/Uhrzeit → 3 Ihre Daten → 4 Kontrolle → 5 Abschluss.
- Klassisches, serverseitig gerendertes CGI mit einfachen GET-Links. **Gut für stabile Selektoren.**
- Kalender zeigt "Kein Termin frei" und "Kein Online-Termin frei" (Termine nur telefonisch). Das ist ein schöner "Hindernis"-Moment für Mazed.
- Am 18.12.2026 war der Dezember voll; im Jänner 2027 gab es freie Tage (Alsergrund).

**Fakten (Quelle: wien.gv.at, ohne Stand-Datum auf der Seite):**
- Reservieren frühestens 29 Tage und höchstens 6 Monate vor dem Termin.
- Kein Online-Termin, wenn beide Partner nicht in Österreich wohnen (dann: Touristenhochzeit-Referat der MA 63).
- Nach der Reservierung kommt eine Bestätigung per E-Mail. **Fix ist der Termin erst** nach der Anmeldung mit Dokumenten am Standesamt. Laut englischer Seite wird der Termin dafür 14 Tage gehalten.
- Anmeldung zur Eheschließung: 193 Euro Bundesabgabe (https://www.wien.gv.at/amtswege/eheschliessung-anmeldung). Welche Unterlagen nötig sind, ermittelt der Online-Assistent `/assistent/eheschliessung`.

**Quest-Entwurf:**

| Level | Ziel |
| --- | --- |
| 1 | Standesamt wählen |
| 2 | Monat wählen (mind. 29 Tage voraus) |
| 3 | Freien Tag und Uhrzeit finden |
| 4 | Eure Daten eintragen (Felder noch im Browser prüfen!) |
| 5 | Kontrolle: Alles richtig? |
| 🏁 | Absenden (in der Demo: hier stoppen) |
| Bonus | Unterlagen-Assistent: Was bringt ihr zur Anmeldung mit? |

**Offen:** Die Felder in Schritt 3 konnten wir ohne Browser nicht sehen. Einmal manuell durchklicken (nicht absenden).

**Demo-Risiko:** Ein abgeschickter Termin ist eine echte Reservierung und blockiert einen Slot. **In der Live-Demo bei "Kontrolle" aufhören.**

---

## 2. Digitale Vignette kaufen ⭐

**Story:** "Max fährt im Jänner mit dem Auto nach Italien und braucht eine Vignette." Ab dem Vignettenjahr 2027 gibt es **nur noch die digitale Vignette**, die Klebevignette fällt weg. Viele müssen das also gerade zum ersten Mal online machen. Sehr aktuell.

**Formular:** https://shop.asfinag.at/de/maut-produkte/digitale-vignette/
- Hinweis: Die ASFINAG ist eine Gesellschaft des Bundes, keine Behörde. Das Mautrecht ist aber Bundesrecht und oesterreich.gv.at beschreibt den Ablauf.

**Schritte und Angaben (laut oesterreich.gv.at und Shop):** Fahrzeugtyp (Auto bis 3,5 t / Motorrad) → Produkt (1-Tag, 10-Tage, 2-Monate, Jahr) → Kundentyp (Konsument:in / Unternehmer:in) → **Kennzeichen** → **Zulassungsstaat** → Gültigkeitsbeginn → **E-Mail** → Zahlung (Karte, PayPal, eps, SEPA …).

**Fakten (oesterreich.gv.at, letzte Aktualisierung 01.01.2026; Preise "Vignette 2026, seit 1. Dezember 2025"):**
- Pkw: Jahr 106,80 €, 2 Monate 32,00 €, 10 Tage 12,80 €, 1 Tag 9,60 €. Preise für 2027 nicht gefunden.
- **18-Tage-Falle:** Jahres- und 2-Monats-Vignette, online als Konsument gekauft, gelten erst **18 Tage nach dem Kauf** (Rücktrittsrecht). Der Shop zeigte am 18.12.2026: "gelten frühestens ab 05.01.2027".
- Falsches Kennzeichen ist eine Verwaltungsübertretung. Umschreiben nach Gültigkeitsbeginn kostet 18 €.

**Warum gut:** Klare Felder, klares Ziel, und die 18-Tage-Regel ist der perfekte "Mazed rettet dich"-Moment ("Achtung, wenn du morgen fährst, gilt die Jahresvignette noch nicht!").

**Demo-Risiko:** Am Ende kommt die Zahlung. **Vor der Zahlung stoppen.** Kein Behörden-Antrag, eher ein Kauf.

---

## 3. Reisepass-Termin Wien

- Online-Terminvergabe für die Magistratischen Bezirksämter auf `mein.wien.gv.at` (Formularserver, Titel "Reisepass, Personalausweis, ID Austria – Online Terminvergabe"), Wizard mit 4 Schritten.
- Felder und Login nicht prüfbar (Formular wird per JavaScript aufgebaut).
- Gebühren laut oesterreich.gv.at (letzte Aktualisierung 19.01.2026): Reisepass 112 €, Expresspass 148 €, Ein-Tages-Expresspass 326 €.
- Antrag selbst nur persönlich; online gibt es nur den Termin.
- Übersicht: https://www.wien.gv.at/verwaltung/reisepass-personalausweis-ueberblick

## 4. Verlustmeldung im Fundamt

- https://www.fundamt.gv.at/etwas-verloren/ – "24/7 eine Verlustmeldung erstellen", Deaktivieren per E-Mail-Link, also vermutlich ohne Konto.
- Beim Test am 18.12.2026: "Der Online-Fundservice ist gerade nicht erreichbar." Für eine Live-Demo riskant.
- Achtung Story: Ein **verlorener Reisepass** wird der Passbehörde gemeldet, nicht nur dem Fundamt. Führerschein und Kennzeichen gehen an die Polizei.

## 5. Geräte-Retter-Prämie

- Bon online in 3 Schritten, mit persönlichen Daten und Bankdaten. 50 % der Reparatur, max. 130 €.
- Bons nur bis 31.12.2026. Nach dem Hackathon tot; die IBAN ist ein sensibles Feld.

## Empfehlung

**Hochzeit als Hauptstory**: emotional, kein Login, 5 klare Schritte, einfache Seite und die Bonus-Kette bis zum Reisepass.
**Vignette als Plan B** (oder zweite kurze Demo): super aktuell, klare Felder, eingebauter "Aha"-Moment.

Für beide gilt: **In der Demo vor dem Absenden oder Bezahlen aufhören.** Vorher die Formulare einmal im echten Browser durchklicken und die Feld-Selektoren notieren.

## Quellen

- [Standesamt Wien – Termin reservieren](https://www.wien.gv.at/zusammenleben/standesamt-hochzeit-verpartnerung-termin-reservieren)
- [Standesamt Wien – Übersicht](https://www.wien.gv.at/verwaltung/personenwesen/ehe/standesamt/)
- [Online reservation (EN)](https://wien.gv.at/english/administration/civilstatus/wedding/registry-office/online-reservation.html)
- [Eheschließung – Anmeldung](https://www.wien.gv.at/amtswege/eheschliessung-anmeldung)
- [ASFINAG-Shop Digitale Vignette](https://shop.asfinag.at/de/maut-produkte/digitale-vignette/)
- [oesterreich.gv.at – Vignette bis 3,5 t](https://www.oesterreich.gv.at/themen/mobilitaet/kfz/10/Vignette-und-Maut/Vignette-fuer-Fahrzeuge-bis-3,5-t.html)
- [oesterreich.gv.at – Reisepass Neuausstellung](https://www.oesterreich.gv.at/themen/persoenliche_dokumente_und_bestaetigungen/reisepass/Seite.020100.html)
- [oesterreich.gv.at – Reisepass verloren](https://www.oesterreich.gv.at/themen/persoenliche_dokumente_und_bestaetigungen/reisepass/Seite.020600.html)
- [Wien – Pass-Servicestellen](http://www.wien.gv.at/verwaltung/passservice/stellen.html)
- [Wien – Reisepass/Personalausweis Überblick](https://www.wien.gv.at/verwaltung/reisepass-personalausweis-ueberblick)
- [Fundamt Österreich](https://www.fundamt.gv.at/etwas-verloren/)
- [oesterreich.gv.at – Verlust melden](https://www.oesterreich.gv.at/themen/notfaelle_unfaelle_und_kriminalitaet/verloren_gefunden/Seite.628000.html)
- [oesterreich.gv.at – Wohnsitz anmelden](https://www.oesterreich.gv.at/themen/persoenliche_dokumente_und_bestaetigungen/an__abmeldung_des_wohnsitzes/Seite.1180200.html)
- [oesterreich.gv.at – Heimtierdatenbank](https://www.oesterreich.gv.at/themen/reisen_und_freizeit/haustiere/1/Seite.741000.html)
- [oesterreich.gv.at – Fahrraddiebstahl / Online-Anzeige](https://www.oesterreich.gv.at/de/themen/notfaelle_unfaelle_und_kriminalitaet/verloren_gefunden/Seite.629000)
- [oesterreich.gv.at – Wahlkarte](https://www.oesterreich.gv.at/landingpages/wahlkarte/Wahlkarte-beantragen--Schritt-f%C3%BCr-Schritt-Anleitung.html)
- [Wien – Parkpickerl (EN)](https://www.wien.gv.at/en/e-government/parking-permit-residents-parkpickerl)
- [Bundeskanzleramt – Kinderbetreuungsgeld](https://www.bundeskanzleramt.gv.at/agenda/familie/kinderbetreuungsgeld/antragstellung-formulare-kinderbetreuungsgeld.html)
- [AMS – MeinAMS](https://www.ams.at/arbeitsuchende/arbeitslos-was-tun/meinams-alle-infos)
- [stipendium.at – Folder 2026](https://www.stipendium.at/fileadmin/Download/Dokumente/Folder_Wie_finanziere_ich_mein_Studium_2026_online.pdf)
- [oesterreich.gv.at – Geräte-Retter-Prämie](https://www.oesterreich.gv.at/de/themen/umwelt_und_klima/energie_und_ressourcen_sparen/geraete-retter-praemie)
