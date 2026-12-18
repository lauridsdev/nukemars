# Vision: f* with bureaucracy — Amtswege als Quest

## Die Idee in einem Satz

**f* with bureaucracy** macht aus langweiligen, komplizierten Amtswegen ein Spiel: Die Person fragt, was sie erledigen will, bekommt einen kurzen Guide und spielt den Antrag dann auf der echten offiziellen Seite als **Quest mit Levels**. Ein Sprach-Agent (Mazed Percept-1) sieht ihren Browser-Tab, zeigt visuell die nächsten Schritte und begleitet sie; eine Seitenleiste zeigt die Roadmap im Fog of War. Er klickt nicht selbst.

## Warum

- Formulare von Ämtern schrecken ab: viele Felder, unklare Fehlermeldungen, man weiß nie, wie viel noch fehlt.
- Kleine Schritte mit sichtbarem Fortschritt senken die Hürde. Jedes erledigte Feld ist ein **Level-up**.
- Bestehende Angebote hören bei der Information auf. America.gov zum Beispiel sucht und leitet weiter, aber auf der Formularseite ist man allein ([research/america-gov.md](research/america-gov.md)). Wir begleiten genau dort.

## Der Ablauf

1. **Fragen**: Auf unserer Seite fragt die Person per Text oder Sprache, z. B. "I need a vignette for my trip to Italy."
2. **Guide**: Der Retrieval-Agent antwortet mit Schritten, Kosten (mit Stand der Quelle) und Quellen. Im selben Schritt steht darunter die Karte **"Quest starten"** mit dem Link zur offiziellen Seite.
3. **Quest spielen**: Die offizielle Seite öffnet sich, rechts die Seitenleiste (Chrome Extension) mit der Roadmap. Die Person teilt den Tab, Mazed begrüßt sie: "Your quest: get your vignette. Six levels. Level 1: pick your vehicle."
4. **Level-ups**: Füllt die Person ein Feld aus, wird das nächste Level aufgedeckt. Steckt sie fest, fragt sie Mazed: "What do I type here?"
5. **Quest geschafft**: Zusammenfassung, was jetzt passiert und worauf man achten muss.

Details: [gamification.md](gamification.md), Demo-Ablauf: [user-flows.md](user-flows.md).

## Demo-Use-Case: Digitale Vignette

Ab dem Vignettenjahr 2027 gibt es in Österreich nur noch die **digitale Vignette** (laut oesterreich.gv.at, letzte Aktualisierung 01.01.2026). Viele kaufen sie also bald zum ersten Mal online. Der ASFINAG-Mautshop hat 6 Seiten, 8 Pflichtangaben, kein Login und mehrere Fallen (Kennzeichen-Format, 18-Tage-Regel). Durchlauf: [research/vignette-shop-durchlauf.md](research/vignette-shop-durchlauf.md).

Plan B: Hochzeitstermin am Standesamt Wien reservieren. Vergleich aller Kandidaten: [research/demo-use-cases.md](research/demo-use-cases.md).

**Demo First:** Wir bauen für diesen einen Ablauf, nicht für alle Amtswege. Flexibilität kommt nach dem Hackathon.

## Zielgruppe

- Menschen, die Online-Formulare von Ämtern scheuen oder selten nutzen
- Ältere Menschen und Personen mit wenig digitaler Erfahrung
- Zugezogene und Reisende mit wenig Deutschkenntnissen (Percept-1 spricht in der Beta nur Englisch)

## Was wir bewusst NICHT tun

- Wir füllen nichts aus und klicken nichts. Der Agent zeigt und erklärt, die Person tippt und klickt selbst.
- Wir lesen keine Feldinhalte aus und speichern keine Ausweis-, Login- oder Zahlungsdaten.
- Kein Druck durch das Spiel: keine Zeitlimits, kein "verloren".
- Wir geben uns nicht als offizielle Seite aus. Kein Bundesadler, kein Look von oesterreich.gv.at.
