# LiveKit agent

The voice and screen guide. It joins a LiveKit room and uses Mazed Percept-1 as its realtime model. Percept-1 hears the person, sees a shared browser tab, and speaks. Tools, if we add them later, run in this process.

Team runbook, in German: [docs/livekit-agent.md](../docs/livekit-agent.md).

Percept-1 is in private beta and speaks **English only**.

## What you need

The repository root `.env` already has the four values this process reads:

- `MAZED_API_KEY`
- `LIVEKIT_URL`
- `LIVEKIT_API_KEY`
- `LIVEKIT_API_SECRET`

Percept-1 does not use a Mazed agent id, workspace id, or replication setting. The dispatch name of this worker is `nukemars`.

## Run

The whole demo, worker plus playground plus the page to share, is one command from the repo root: `./scripts/demo.sh`. An optional URL is opened in the browser and passed to the worker as `NUKEMARS_TARGET_URL`. Without one, the page is `https://shop.asfinag.at/` and the spoken quest is the digital vignette. The playground must dispatch the agent name `nukemars` when it connects. Steps are in [docs/livekit-agent.md](../docs/livekit-agent.md).

Worker only:

```bash
cd livekit-agent
uv sync
uv run agent.py dev
```

The log is healthy when it contains `plugin registered` for `livekit.plugins.mazed` and `registered worker` with `"agent_name": "nukemars"`. LiveKit prints that `agent.py dev` will later be replaced by `lk agent dev`. The first command works with the current plugin.

Then open the LiveKit Cloud agent console for the project in `LIVEKIT_URL`, or any LiveKit frontend pointed at that URL, and join a room. Ask to share **one browser tab** (the official site), not the whole screen. One running worker is enough. Extra `dev` processes under the name `nukemars` share jobs.

`uv run agent.py console` will not work. Percept-1 has to join a real room, and `LIVEKIT_URL` has to be reachable from the internet. The LiveKit Cloud URL in `.env` is.

## Checks

```bash
uv run pytest
uv run ruff check .
uv run ty check
uv run bandit -r nukemars_agent agent.py -q
```
