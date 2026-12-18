# 004: Quest-Roadmap als schmaler Streifen im Tab

Stand: 18.12.2026

## Entscheidung

Die Roadmap (Wizard, Levels, Fog of War) liegt als 88 px breites iframe am rechten Rand des gepinnten Tabs. Sie gehört zur bestehenden `chrome-extension/` und nutzt nicht die Chrome Side Panel API.

## Warum

- **Percept-1 sieht nur den geteilten Tab.** Ein Side Panel ist nicht Teil der Tab-Freigabe. Den Streifen im Tab sehen Agent und Demo-Publikum.
- **Dünn.** Ein Side Panel ist mindestens etwa 320 px breit. Der Streifen braucht 88 px.
- **Isoliert.** Das iframe ist eine Extension-Seite. Das CSS des Shops wirkt nicht hinein, und es liest keine Inhalte der Seite.

## Folgen

- Der Streifen deckt die rechten 88 px der Seite ab. Der ASFINAG-Shop ist zentriert, deshalb geht dort nichts verloren. Auf anderen Seiten prüfen.
- Die Level-Liste ist vorerst eine Kopie in `chrome-extension/quest-trail/quest-vignette.json`. Sobald `mazed-integration/quests/vignette.json` existiert, die Liste daraus übernehmen.
- Das Konzept in `extension/` (Side Panel mit LiveKit-Client) bleibt offen. Wenn das Panel kommt, kann es dieselbe Seite `trail.html` einbetten.
