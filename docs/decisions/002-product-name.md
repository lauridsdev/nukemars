# Decision 002: Produktname f* with bureaucracy

**Datum:** 2026-12-18
**Status:** Akzeptiert

## Kontext

Das Repo und der gesprochene Agent hießen NukeMars. Der Zweck war ein Amtsweg-Agent für Österreich, mit dem Reisepass als einzigem gebautem Ablauf.

## Entscheidung

1. Der Produktname ist **f* with bureaucracy**. Gesprochen: „F star with bureaucracy“.
2. Der Zweck: Menschen durch langweilige, komplizierte Behörden-Webseiten führen, einen Schritt nach dem anderen, damit der Prozess leichter wird. Die Person klickt selbst.
3. Der LiveKit-Dispatch-Name, das Python-Paket und der Ordner bleiben `nukemars`. Der Playground findet den Worker nur unter diesem Namen.
4. Der gebaute Ablauf bleibt der österreichische Reisepass. Weitere Prozesse bekommen später eigene Guides. Der Agent stellt sich mit dem Produktnamen vor und sagt, welcher Prozess in dieser Session läuft.

## Konsequenzen

- Sichtbare Texte (Guide, Playground-Titel, Chrome-Extension, Status-Pill) nutzen den Produktnamen.
- `agent_name` in `guide.py` bleibt `nukemars`.
