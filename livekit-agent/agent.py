"""LiveKit worker that joins a room and lets Percept-1 guide the passport flow.

Run from this directory with `uv run agent.py dev`. Credentials are read from
the repository root `.env`, which already has the Mazed key and the LiveKit
project. Percept-1 joins that cloud room, so `console` mode cannot be used.
"""

import asyncio
import logging
from pathlib import Path

from dotenv import load_dotenv
from livekit.agents import Agent, AgentServer, AgentSession, JobContext, cli
from livekit.plugins import mazed

from nukemars_agent.guide import passport_guide
from nukemars_agent.overlay_bridge import OverlayCommand
from nukemars_agent.overlay_tools import OverlayClient, build_overlay_tools

logger = logging.getLogger("nukemars.agent")

# The worker re-imports this module in a child process. Credentials have to be
# loaded at import time, before `cli.run_app` reads them.
_REPO_ROOT = Path(__file__).resolve().parents[1]
load_dotenv(_REPO_ROOT / ".env")
load_dotenv(_REPO_ROOT / ".env.local", override=True)

_guide = passport_guide()
server = AgentServer()


@server.rtc_session(agent_name=_guide.agent_name)
async def entrypoint(ctx: JobContext) -> None:
    await ctx.connect()

    overlay_client = OverlayClient()
    background_tasks: set[asyncio.Task[object]] = set()

    def _spawn_overlay_cleanup() -> None:
        async def _cleanup() -> None:
            await overlay_client.send_command(OverlayCommand(type="clear"))
            await overlay_client.send_command(OverlayCommand(type="set_active", active=False))

        task: asyncio.Task[object] = asyncio.create_task(_cleanup())
        background_tasks.add(task)
        task.add_done_callback(background_tasks.discard)

    session = AgentSession(
        llm=mazed.realtime.RealtimeModel(
            voice=_guide.voice,
            keyterms=list(_guide.keyterms),
        )
    )

    @session.on("error")
    def on_error(ev: object) -> None:
        logger.error("session error: %s", getattr(ev, "error", ev))

    @session.on("close")
    def on_close(ev: object) -> None:
        logger.info("session closed: %s", getattr(ev, "reason", ev))
        _spawn_overlay_cleanup()

    await session.start(
        agent=Agent(
            instructions=_guide.instructions,
            tools=build_overlay_tools(overlay_client),
        ),
        room=ctx.room,
    )
    await overlay_client.send_command(OverlayCommand(type="set_active", active=True))
    await session.generate_reply(instructions=_guide.greeting)


if __name__ == "__main__":
    cli.run_app(server)
