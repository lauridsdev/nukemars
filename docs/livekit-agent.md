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

Das startet drei Prozesse:

1. Die lokale Overlay-Bridge `uv run python -m nukemars_agent.overlay_bridge` auf `http://127.0.0.1:8765` (für die Chrome-Extension).
2. Den Worker `uv run agent.py dev` in `livekit-agent/`.
3. Den [Agents Playground](https://github.com/livekit/agents-playground) auf [http://127.0.0.1:3000](http://127.0.0.1:3000), mit dem Agent-Namen `nukemars`.

Für visuelle Klick- und Highlight-Animationen auf dem geteilten Behörden-Tab zusätzlich einmalig den Ordner [`chrome-extension/`](../chrome-extension/README.md) über `chrome://extensions` (Entwicklermodus → „Entpackte Erweiterung laden“) in Chrome laden. Ohne Extension funktioniert die Sprachbegleitung unverändert weiter.

Der Checkout und die Logs liegen in `.demo/` und werden nicht committet. Beenden mit Ctrl-C. Ein Worker für das ganze Team reicht. Ein zweiter `agent.py dev` nimmt dieselben Jobs entgegen.

Im Worker-Log müssen zuerst diese Zeilen stehen:

- `plugin registered` mit `livekit.plugins.mazed`
- `registered worker` mit `"agent_name": "nukemars"`

`uv run agent.py console` funktioniert nicht. Percept-1 braucht einen echten Raum, und `LIVEKIT_URL` muss aus dem Internet erreichbar sein. Die LiveKit-Cloud-URL erfüllt das. LiveKit weist darauf hin, dass `agent.py dev` später durch `lk agent dev` ersetzt wird. Der erste Befehl funktioniert mit dem aktuellen Plugin.

## Daran reden

1. Playground öffnet sich automatisch mit `agent=nukemars&autoconnect=1` und verbindet sich selbstständig, sobald der Agent-Name gesetzt ist. Falls Chrome beim ersten Mal fragt, Mikrofon erlauben (und ggf. Audio-Autoplay mit einem Klick freigeben).
2. Nur den Browser-Tab mit der offiziellen Seite teilen, nicht den ganzen Bildschirm. Für die Demo: https://shop.asfinag.at/de/fahrzeugtypauswahl/ (nie bestellen).
3. Im Worker-Log müssen `received job request` und danach `Percept-1 ready` stehen.
4. Optional: Ein Klick auf das Extension-Icon auf der Behördenseite pinnt den Tab und öffnet bzw. fokussiert den Playground automatisch.

Der Agent führt noch auf Englisch durch den alten Reisepass-Ablauf. Er wird auf die Vignetten-Quest umgestellt (siehe [gamification.md](gamification.md) und [`mazed-integration/flows/vignette.md`](../mazed-integration/flows/vignette.md)). Er klickt nichts, erfindet keine Gebühren und fragt nicht nach Passnummer, Passwort oder ID-Austria-Code. Der Text dafür steht in `livekit-agent/nukemars_agent/guide.py`.

## Checks

```bash
cd livekit-agent
uv run pytest
uv run ruff check .
uv run ty check
uv run bandit -r nukemars_agent agent.py -q
```
