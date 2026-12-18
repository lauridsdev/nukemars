# Nutzerabläufe

## Demo-Use-Case: Reisepass

> **Achtung, fachlich prüfen:** Ein österreichischer Reisepass kann nicht vollständig online beantragt werden. Für Fingerabdrücke und Unterschrift muss man persönlich zur Passbehörde (Bezirkshauptmannschaft, Magistrat oder in Wien das Bezirksamt). Online gehen Informationen, Terminbuchung bei vielen Behörden und Dienste mit ID Austria auf oesterreich.gv.at. Für die Demo müssen wir genau festlegen, welcher Teil online passiert. Alle Fakten hier vor der Demo mit den offiziellen Quellen abgleichen.

### Ablauf

1. **Einstieg**: Die Person öffnet unsere Seite und schreibt: "Mein Pass ist abgelaufen, was muss ich tun?"
2. **Antwort**: Der Retrieval-Agent antwortet:
   - was man braucht (z. B. Foto, alter Pass)
   - was es kostet
   - wo man hin muss
   - Quellen mit Links (oesterreich.gv.at, bmi.gv.at)
   - Button "Jetzt mit Begleitung erledigen"
3. **Übergabe**: Klick auf den Button öffnet das Mazed-Gespräch. Der Agent begrüßt die Person und kennt den Kontext ("Du willst einen neuen Reisepass. Ich helfe dir, einen Termin zu buchen.").
4. **Bildschirmfreigabe**: Der Agent bittet um Bildschirmfreigabe und erklärt, wie das geht.
5. **Begleitung**: Die Person öffnet die offizielle Seite. Der Agent sieht sie und führt:
   - "Klick oben rechts auf *Anmelden*."
   - "Jetzt fragt die Seite nach ID Austria. Hast du die App am Handy?"
   - Fehlerfall: "Du bist auf der Seite für den Personalausweis gelandet. Geh einen Schritt zurück."
6. **Abschluss**: Termin gebucht oder nächster Schritt klar. Der Agent fasst zusammen, was die Person zum Termin mitnehmen muss.

## Weitere Kandidaten (nach dem Hackathon)

| Use Case | Warum interessant |
| --- | --- |
| Wohnsitz anmelden (Meldezettel) | Häufig, besonders für Zugezogene |
| ID Austria einrichten | Voraussetzung für fast alle Online-Amtswege |
| Arbeitnehmerveranlagung auf FinanzOnline | Viele Formularfelder, Begleitung hilft stark |
| Familienbeihilfe beantragen | Viele Unterlagen, oft unklar |
| Strafregisterbescheinigung | Kurz und gut für einen schnellen Demo-Durchlauf |

## Datenschutz im Ablauf

- Der Agent fordert die Person auf, sensible Felder (Passnummer, SV-Nummer) selbst auszufüllen, und fragt nicht danach.
- Vor der Bildschirmfreigabe sagen wir klar, was der Agent sieht. Am besten nur einen Tab teilen, nicht den ganzen Bildschirm.
