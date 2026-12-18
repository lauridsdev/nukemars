# Nutzerablauf der Demo: Vignetten-Quest

Konzept: [gamification.md](gamification.md). Grundlage ist der echte Durchlauf durch den ASFINAG-Mautshop am 18.12.2026: [research/vignette-shop-durchlauf.md](research/vignette-shop-durchlauf.md). Die Level-Definition steht in [`mazed-integration/flows/vignette.md`](../mazed-integration/flows/vignette.md).

> Percept-1 spricht in der Beta nur Englisch. Die Demo läuft deshalb auf Englisch. Der Shop selbst ist auf Deutsch; Mazed erklärt die deutschen Begriffe.

## Die Story

Max fährt im Jänner mit dem Auto nach Italien und braucht eine Vignette. Ab 2027 gibt es nur noch die digitale. Er hat sie noch nie online gekauft.

## Ablauf

### 1. Frage und Guide (unsere Webseite)

1. Max öffnet unsere Seite und fragt: "I'm driving to Italy in January. Do I need a vignette?"
2. Der Retrieval-Agent antwortet mit Quellen:
   - Ja, für Autobahnen und Schnellstraßen; ab 2027 nur digital.
   - Preise mit Stand der Quelle (z. B. 10-Tages-Vignette € 12,80, Stand 18.12.2026 laut Shop).
   - Wichtig: Jahres- und 2-Monats-Vignette gelten online gekauft erst 18 Tage später.
3. Darunter die Karte: "You can do this right now on the official shop" mit Button **"Start quest"**.

### 2. Quest starten

4. Klick öffnet den Shop in einem neuen Tab, die Seitenleiste der Extension geht rechts auf.
5. Die Seitenleiste verbindet sich mit dem LiveKit-Raum. Max teilt **nur diesen Tab**. Vorher sagen wir klar, was der Agent sieht.
6. Mazed begrüßt: "Your quest: get your digital vignette. Six levels. Level 1: choose your vehicle."

### 3. Quest spielen

| Level | Seite im Shop | Ziel | Typischer Hänger, bei dem Mazed hilft |
| --- | --- | --- | --- |
| 1 | Fahrzeugtypauswahl | Auto oder Motorrad wählen | – |
| 2 | Produktauswahl | Passende Vignette wählen | Welche Dauer? 18-Tage-Regel bei Jahres- und 2-Monats-Vignette |
| 3 | Popup + Warenkorb | Weiter zur Konfiguration | Zwei Zwischenstopps ohne neue Eingabe |
| 4 | Konfiguration | Land, Kennzeichen (2×), Startdatum | Bindestrich statt Wappen (`W-12345X`), irreführende Fehlermeldung beim zweiten Feld |
| 5 | Zahlungsinformation | E-Mail (2×), Zahlungsmittel wählen | Kartendaten kommen erst später |
| 6 | Bestellübersicht | Alles prüfen, Bedingungen lesen | – |
| 🏁 | "Zahlungspflichtig bestellen" | **Person klickt selbst**. In der Demo hier stoppen. | – |

Bei jedem Level-up: Animation in der Seitenleiste, das nächste Level kommt aus dem Fog of War, Mazed sagt einen kurzen Satz ("Nice, plate number done. Level 5: your email.").

### 4. Quest geschafft

7. Abschluss-Screen: Was ist gekauft, ab wann gilt es, Erinnerung vor Ablauf. Quellen verlinkt.

## Demo-Regeln

- **Nie bestellen.** Die Live-Demo endet vor "Zahlungspflichtig bestellen". Testkennzeichen und `test@example.com` benutzen.
- Keine echten Zahlungsdaten auf dem Bildschirm.
- Vor der Demo den Shop einmal durchklicken: Hat sich etwas an Seiten oder Feldern geändert?
- Fallback, falls der Shop nicht erreichbar ist: aufgezeichneter Durchlauf (Video).

## Datenschutz im Ablauf

- Die Extension prüft nur, **ob** ein Feld ausgefüllt ist, nie **was** drinsteht.
- Mazed fragt nicht nach Kennzeichen, E-Mail oder Zahlungsdaten und liest sie nicht vor. Die Person tippt selbst.
- Nur einen Tab teilen, nicht den ganzen Bildschirm.

## Plan B: Hochzeitstermin am Standesamt Wien

Falls der Shop für die Demo nicht taugt: Online-Terminreservierung des Standesamts Wien, kein Login, 5 Schritte (Monat → Tag/Uhrzeit → Daten → Kontrolle → Abschluss). Details: [research/demo-use-cases.md](research/demo-use-cases.md).

## Weitere Quests (nach dem Hackathon)

| Quest | Warum interessant |
| --- | --- |
| Hochzeitstermin reservieren | Emotionale Story, kein Login |
| Reisepass-Termin in Wien | Häufig, Termin online |
| Wohnsitz anmelden | Häufig für Zugezogene, braucht aber ID Austria |
| Arbeitnehmerveranlagung | Viele Felder, Begleitung hilft stark (ID Austria nötig) |
