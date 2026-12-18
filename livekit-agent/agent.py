"""LiveKit worker that joins a room and lets Percept-1 guide the vignette quest.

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

from nukemars_agent.guide import vignette_guide
from nukemars_agent.overlay_bridge import OverlayCommand, UserPageEvent
from nukemars_agent.overlay_tools import OverlayClient, build_overlay_tools
from nukemars_agent.progress import progress_reply_instructions

logger = logging.getLogger("nukemars.agent")

# The click and the URL change arrive a moment apart. One reply covers both.
_PROGRESS_COALESCE_SECONDS = 0.8

# The worker re-imports this module in a child process. Credentials have to be
# loaded at import time, before `cli.run_app` reads them.
_REPO_ROOT = Path(__file__).resolve().parents[1]
load_dotenv(_REPO_ROOT / ".env")
load_dotenv(_REPO_ROOT / ".env.local", override=True)

# Read at import time: the dev worker re-imports this module in a child process
# and inherits NUKEMARS_TARGET_URL from the shell that started it.
_guide = vignette_guide()
server = AgentServer()


async def _watch_page_progress(session: AgentSession, client: OverlayClient) -> None:
    """Speak the next step when the person clicks, without waiting for them to say so."""
    queue: asyncio.Queue[UserPageEvent] = asyncio.Queue()

    async def _listen() -> None:
        async for event in client.iter_user_events():
            queue.put_nowait(event)

    listen_task = asyncio.create_task(_listen())
    try:
        while True:
            event = await queue.get()
            batch = [event]
            await asyncio.sleep(_PROGRESS_COALESCE_SECONDS)
            while True:
                try:
                    batch.append(queue.get_nowait())
                except asyncio.QueueEmpty:
                    break
            instructions = progress_reply_instructions(batch)
            if not instructions:
                continue
            logger.info("Page progress from the shared tab, speaking the next step")
            try:
                session.generate_reply(instructions=instructions, allow_interruptions=True)
            except RuntimeError:
                logger.info("progress reply skipped, session is not running")
    finally:
        listen_task.cancel()
        client.close()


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

    progress_tasks: list[asyncio.Task[None]] = []

    @session.on("error")
    def on_error(ev: object) -> None:
        logger.error("session error: %s", getattr(ev, "error", ev))

    @session.on("close")
    def on_close(ev: object) -> None:
        logger.info("session closed: %s", getattr(ev, "reason", ev))
        for task in progress_tasks:
            task.cancel()
        _spawn_overlay_cleanup()

    await session.start(
        agent=Agent(
            instructions=_guide.instructions,
            tools=build_overlay_tools(overlay_client),
        ),
        room=ctx.room,
    )
    progress_task = asyncio.create_task(_watch_page_progress(session, overlay_client))
    progress_tasks.append(progress_task)
    background_tasks.add(progress_task)
    progress_task.add_done_callback(background_tasks.discard)

    await overlay_client.send_command(OverlayCommand(type="set_active", active=True))
    await session.generate_reply(instructions=_guide.greeting)


if __name__ == "__main__":
    cli.run_app(server)
