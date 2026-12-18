# LiveKit-Agent starten

Der Worker in [`livekit-agent/`](../livekit-agent/) holt [Mazed Percept-1](https://percept.mazed.ai/) in einen LiveKit-Raum. Percept-1 hört zu, sieht einen geteilten Browser-Tab und spricht. Die private Beta versteht und spricht nur Englisch.

Es gibt keine Mazed Agent-ID, keine Workspace-ID und keine Replication. Der Dispatch-Name des Workers ist `nukemars`.

## Zugangsdaten

In der `.env` im Repo-Root, nicht committen. Vorlage: [`.env.example`](../.env.example).

- `MAZED_API_KEY`
- `LIVEKIT_URL`
- `LIVEKIT_API_KEY`
- `LIVEKIT_API_SECRET`

`.env` steht in `.gitignore`. Wer die Werte noch nicht hat, holt sie bei jemandem, der den Worker schon starten konnte, und schreibt sie nur lokal in die `.env`.

## Start

Ein Befehl, im Repo-Root. Er braucht [uv](https://docs.astral.sh/uv/), Node und pnpm.

```bash
git pull
./scripts/demo.sh
```

Optional eine Seite, die der Agent sehen soll. Ohne Argument öffnet das Skript https://shop.asfinag.at/ und der Worker bekommt die Quest Digitale Vignette.

```bash
./scripts/demo.sh https://shop.asfinag.at/de/fahrzeugtypauswahl/
./scripts/demo.sh --url https://shop.asfinag.at/de/fahrzeugtypauswahl/
```

Die Adresse landet in `NUKEMARS_TARGET_URL` und wird beim Start des Workers in die Instructions geschrieben. Ein Worker, der schon läuft, behält die URL von seinem eigenen Start. Ohne gültige http(s)-Adresse fällt der Worker auf https://shop.asfinag.at/ und dieselbe Vignetten-Quest zurück.

Das öffnet Shop und Playground in einem eigenen Chrome-Fenster. Eine normale Webseite darf sich nicht selbst freigeben. Der Playground startet die Tab-Freigabe beim Verbinden. Chrome nimmt sie in diesem Demo-Prozess ohne extra Klick an und wählt mit `--auto-select-tab-capture-source-by-title` den Shop-Tab. Ohne diese Freigabe hört der Agent nur das Mikrofon. Das Fenster nutzt das Profil `.demo/chrome-profile`, damit das schon offene private Chrome unangetastet bleibt. Dazu kommen drei Prozesse:

1. Die lokale Overlay-Bridge `uv run python -m nukemars_agent.overlay_bridge` auf `http://127.0.0.1:8765` (für die Chrome-Extension).
2. Den Worker `uv run agent.py dev` in `livekit-agent/`.
3. Den [Agents Playground](https://github.com/livekit/agents-playground) auf [http://127.0.0.1:3000](http://127.0.0.1:3000), mit dem Agent-Namen `nukemars`.

Das Demo-Chrome lädt [`chrome-extension/`](../chrome-extension/README.md) beim Start. Ignoriert diese Chrome-Version das, den Ordner einmalig über `chrome://extensions` (Entwicklermodus → „Entpackte Erweiterung laden“) in das Demo-Profil laden. Ohne Extension funktioniert die Sprachbegleitung unverändert weiter.

Der Checkout und die Logs liegen in `.demo/` und werden nicht committet. Beenden mit Ctrl-C. Ein Worker für das ganze Team reicht. Ein zweiter `agent.py dev` nimmt dieselben Jobs entgegen.

Im Worker-Log müssen zuerst diese Zeilen stehen:

- `plugin registered` mit `livekit.plugins.mazed`
- `registered worker` mit `"agent_name": "nukemars"`

`uv run agent.py console` funktioniert nicht. Percept-1 braucht einen echten Raum, und `LIVEKIT_URL` muss aus dem Internet erreichbar sein. Die LiveKit-Cloud-URL erfüllt das. LiveKit weist darauf hin, dass `agent.py dev` später durch `lk agent dev` ersetzt wird. Der erste Befehl funktioniert mit dem aktuellen Plugin.

## Daran reden

1. Playground öffnet sich im Demo-Chrome mit `agent=nukemars&autoconnect=1` und verbindet sich selbstständig, sobald der Agent-Name gesetzt ist. Beim ersten Mal Mikrofon erlauben. Bildschirmaufnahme für Google Chrome muss in den Systemeinstellungen an sein.
2. Der Shop-Tab wird in diesem Fenster automatisch geteilt. Ohne eigene URL ist das https://shop.asfinag.at/ (nie bestellen). Erscheint der Auswahldialog trotzdem, nur diesen Tab wählen, nicht den ganzen Bildschirm. Klickt die Person das markierte Element, spricht der Agent von selbst weiter.
3. Im Worker-Log müssen `received job request` und danach `Percept-1 ready` stehen.
4. Optional: Ein Klick auf das Extension-Icon auf der Behördenseite pinnt den Tab und öffnet bzw. fokussiert den Playground automatisch.

Der Agent führt auf Englisch durch die Vignetten-Quest (siehe [gamification.md](gamification.md) und [`mazed-integration/flows/vignette.md`](../mazed-integration/flows/vignette.md)). Er klickt nichts, tippt nichts, erfindet keine Gebühren und fragt Kennzeichen, E-Mail und Zahlungsdaten nicht ab. Preise und die 18-Tage-Regel nennt er mit dem Stand aus der Quest. Der Text dafür steht in `livekit-agent/nukemars_agent/guide.py`. Zusätzlich lädt der Guide das Demo-Skript [`mazed-integration/agent-config/vignette-demo.md`](../mazed-integration/agent-config/vignette-demo.md): Witze, wahrscheinliche Antworten, Stopp vor der Bezahlung. Weicht die sichtbare Seite vom Skript ab, gilt die Seite.

## Checks

```bash
cd livekit-agent
uv run pytest
uv run ruff check .
uv run ty check
uv run bandit -r nukemars_agent agent.py -q
```
