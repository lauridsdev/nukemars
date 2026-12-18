# Frontend

Die Seite, auf der die Person ihre Frage stellt, die Antwort mit Quellen sieht und die begleitete Mazed-Session startet.

> Noch kein Code. Tech-Stack ist offen (Vorschlag: Next.js + React + Tailwind). Entscheidung in `docs/decisions/` festhalten.

## Aufgaben

1. **Startseite**: Ein großes Eingabefeld ("Was möchtest du erledigen?") mit Beispielfragen.
2. **Chat**: Fragen an den Retrieval-Agent schicken (`POST /ask`, siehe [api-contracts.md](../docs/api-contracts.md)) und Antworten darstellen.
3. **Quellen**: Jede Antwort zeigt ihre Quellen als Links mit Auszug.
4. **Nächster Schritt**: Wenn die Antwort einen `next_step` hat, eine Karte zeigen: Ziel-Link, "ID Austria nötig", Button "Jetzt mit Begleitung erledigen".
5. **Mazed-Übergabe**: Button startet die Mazed-Session mit Kontext (Use Case, Ziel-URL, Sprache, Chat-Zusammenfassung).
6. **Hinweise**: Vor der Bildschirmfreigabe erklären, was der Agent sieht. Am besten nur einen Tab teilen.

## Grundsätze

- Einfache Sprache, große Schrift, barrierefrei (Kontrast, Tastatur, Screenreader)
- Mehrsprachig vorbereiten (mindestens Deutsch und Englisch)
- Klar als unabhängiges Projekt erkennbar: kein Bundesadler, keine Kopie des offiziellen Designs von oesterreich.gv.at

## Geplante Struktur

```
frontend/
├── README.md        # diese Datei
├── app/             # Seiten (Startseite, Chat)
├── components/      # Chat, Quellenliste, Next-Step-Karte, Mazed-Button
└── lib/             # API-Client für den Retrieval-Agent, Mazed-Einbindung
```

## Abhängigkeiten zu anderen Teilen

- Retrieval-Agent: Antwortformat aus [api-contracts.md](../docs/api-contracts.md)
- Mazed: Einbindungsart noch offen, siehe [research/mazed.md](../docs/research/mazed.md)
