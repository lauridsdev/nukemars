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

[uv](https://docs.astral.sh/uv/) muss installiert sein. Die Python-Version zieht uv aus `livekit-agent/.python-version` (3.12).

```bash
git pull
cd livekit-agent
uv sync
uv run agent.py dev
```

Im Log müssen diese beiden Zeilen stehen:

- `plugin registered` mit `livekit.plugins.mazed`
- `registered worker` mit `"agent_name": "nukemars"`

LiveKit weist darauf hin, dass `agent.py dev` später durch `lk agent dev` ersetzt wird. Mit dem aktuellen Plugin funktioniert der erste Befehl.

`uv run agent.py console` funktioniert nicht. Percept-1 braucht einen echten Raum, und `LIVEKIT_URL` muss aus dem Internet erreichbar sein. Die LiveKit-Cloud-URL erfüllt das.

Ein laufender Worker reicht. Weitere `dev`-Prozesse mit dem Namen `nukemars` teilen sich die Jobs.

## Daran reden

Im LiveKit-Cloud-Projekt aus `LIVEKIT_URL` die Agent Console oder den Playground öffnen und einen Raum joinen. Nur den Browser-Tab mit der offiziellen Seite teilen, nicht den ganzen Bildschirm.

Der Agent führt auf Englisch durch den Reisepass-Ablauf. Er klickt nichts, erfindet keine Gebühren und fragt nicht nach Passnummer, Passwort oder ID-Austria-Code. Der Text dafür steht in `livekit-agent/nukemars_agent/guide.py`.

## Checks

```bash
cd livekit-agent
uv run pytest
uv run ruff check .
uv run ty check
uv run bandit -r nukemars_agent agent.py -q
```
