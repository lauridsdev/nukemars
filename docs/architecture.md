# Architektur

Das System hat drei Teile. Jeder Teil hat einen eigenen Ordner im Repository.

| Teil | Ordner | Aufgabe |
| --- | --- | --- |
| Frontend | [`frontend/`](../frontend/README.md) | Chat-Oberfläche, Antworten mit Quellen, Start der Mazed-Session |
| Retrieval-Agent | [`retrieval-agent/`](../retrieval-agent/README.md) | Sucht in österreichischen Behördenquellen, antwortet mit Quellen und dem nächsten Schritt |
| Mazed-Integration | [`mazed-integration/`](../mazed-integration/README.md) | Konfiguration des Mazed-Agents, der den Bildschirm sieht und live führt |

## Überblick

```
┌──────────────────────────── Browser der Person ────────────────────────────┐
│                                                                             │
│  ┌───────────── Unser Frontend ─────────────┐    ┌── Offizielle Seite ───┐  │
│  │  Chat: "Ich brauche einen neuen Pass"    │    │  oesterreich.gv.at    │  │
│  │  Antwort + Quellen + "Jetzt erledigen"   │    │  (Formular, Termin)   │  │
│  │  [Mazed-Widget: Sprache/Video]           │    └──────────▲────────────┘  │
│  └──────┬──────────────────────┬────────────┘               │ Bildschirm-   │
│         │ (1) Frage            │ (3) Session starten        │ freigabe      │
└─────────┼──────────────────────┼────────────────────────────┼──────────────┘
          ▼                      ▼                            │
┌──────────────────────┐   ┌──────────────────────────────────┴──┐
│  Retrieval-Agent     │   │  Mazed-Agent                         │
│  - Index der Quellen │◄──┤  - sieht den Bildschirm              │
│  - Suche + Antwort   │(4)│  - spricht mit der Person            │
│  - Quellen + Links   │   │  - holt Fakten vom Retrieval-Agent   │
└──────────┬───────────┘   └──────────────────────────────────────┘
           │ (2) Antwort mit Quellen und "Use Case"-Kontext
           ▼
        Frontend
```

## Datenfluss

1. **Frage**: Das Frontend schickt die Frage an den Retrieval-Agent.
2. **Antwort**: Der Retrieval-Agent gibt eine Antwort mit Quellen, Voraussetzungen und einem `next_step` zurück (z. B. Ziel-URL und erkannter Use Case `reisepass`).
3. **Übergabe**: Klickt die Person auf "Jetzt mit Begleitung erledigen", startet das Frontend eine Mazed-Session und gibt ihr den Kontext mit (Use Case, Ziel-URL, Sprache, Zusammenfassung des Chats).
4. **Begleitung**: Die Person teilt den Bildschirm. Der Mazed-Agent sieht die offizielle Seite und führt Schritt für Schritt. Braucht er Fakten (Gebühren, Unterlagen), fragt er den Retrieval-Agent per API-Aufruf ("Native Actions" in Mazed) oder nutzt eine Mazed-Wissensbasis.

## Schnittstellen (Entwurf, noch kein Code)

Die Verträge zwischen den Teilen stehen in [api-contracts.md](api-contracts.md). Sie sind der wichtigste Punkt, an dem sich das Team abstimmen muss, damit alle parallel arbeiten können.

## Offene Architekturfragen

Siehe [open-questions.md](open-questions.md). Die Einbindung ist ein LiveKit-Raum: der Worker in [`livekit-agent/`](../livekit-agent/README.md) nutzt Mazed Percept-1, die Person teilt einen Browser-Tab. So startet ihr ihn: [livekit-agent.md](livekit-agent.md). Offen ist noch, wie das Frontend den Use-Case-Kontext an den Job übergibt.

Entscheidungen halten wir kurz in [`decisions/`](decisions/) fest (eine Datei pro Entscheidung, z. B. `001-tech-stack.md`).
