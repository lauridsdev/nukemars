# Vision: f* with bureaucracy

## Die Idee in einem Satz

**f* with bureaucracy** hilft Menschen durch langweilige, komplizierte Behörden-Webseiten. Der Agent begleitet live auf der offiziellen Seite, einen Schritt nach dem anderen, damit der Prozess leichter wird. Er klickt nicht selbst.

## Vorbild: America.gov

Am 29.09.2026 hat die US-Regierung America.gov gestartet. Die Seite ist ein KI-Chatbot als "Eingangstür" zu Bundesleistungen:

- Man stellt eine Frage in natürlicher Sprache (z. B. "Wie ersetze ich meine Social-Security-Karte?").
- Der Agent sucht über rund 29.000 Regierungs-Webseiten und antwortet mit Quellen.
- Danach verweist er auf die zuständige offizielle Seite.
- Betrieben von der GSA, gebaut vom National Design Studio mit Google als Technologiepartner.

**Die Schwäche von America.gov:** Die Seite ist vor allem Suche und Weiterleitung, kein Assistent für die eigentliche Transaktion. Sobald man auf der Formularseite der Behörde ist, ist man allein. Details: [research/america-gov.md](research/america-gov.md).

## Unser Twist: Mazed

Genau dort setzen wir an. Mit [Mazed](research/mazed.md) kann ein Agent per Bildschirmfreigabe sehen, was die Person sieht, und sie per Sprache oder Video Schritt für Schritt führen.

Unser Ablauf:

1. **Fragen**: Die Person fragt auf unserer Seite, z. B. "Ich brauche einen neuen Reisepass."
2. **Finden**: Der Retrieval-Agent sucht in österreichischen Behördenquellen und antwortet mit Quellen, Voraussetzungen, Kosten und dem richtigen Online-Einstieg.
3. **Begleiten**: Auf Wunsch startet eine Mazed-Session. Die Person teilt ihren Bildschirm, öffnet die offizielle Seite (z. B. oesterreich.gv.at), und der Agent führt sie durch jeden Schritt: "Klick jetzt rechts oben auf Anmelden mit ID Austria."

## Zielgruppe

- Menschen, die selten Amtswege erledigen und das System nicht kennen
- Ältere Menschen und Personen mit wenig digitaler Erfahrung
- Zugezogene mit wenig Deutschkenntnissen (mehrsprachige Begleitung)

## Was wir bewusst NICHT tun

- Wir füllen keine Formulare für die Person aus und loggen uns nicht in ihrem Namen ein. Der Agent zeigt und erklärt, die Person klickt.
- Wir speichern keine Ausweis- oder Login-Daten.
- Wir geben uns nicht als offizielle Seite der Republik Österreich aus. Name, Logo und Design müssen klar machen, dass es ein unabhängiges Projekt ist.

## Demo-Ziel für den Hackathon

Ein durchgehender Ablauf für **einen** Use Case (Vorschlag: Reisepass), siehe [user-flows.md](user-flows.md):
Frage stellen → Antwort mit Quellen → Mazed-Session starten → Agent führt live durch die offizielle Seite.
