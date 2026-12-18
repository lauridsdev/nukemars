"""Local HTTP + WebSocket bridge between the LiveKit agent and the Chrome extension.

Runs as a single local process on 127.0.0.1 so multiple LiveKit job subprocesses
can trigger browser overlay animations and visible page interactions via fast
HTTP POSTs without port conflicts.
"""

from __future__ import annotations

import asyncio
import json
import logging
import os
import uuid
from typing import Any, Literal, get_args

from aiohttp import WSMsgType, web
from pydantic import BaseModel, ConfigDict, Field, ValidationError

logger = logging.getLogger("nukemars.overlay_bridge")

DEFAULT_BRIDGE_HOST = "127.0.0.1"
DEFAULT_BRIDGE_PORT = 8765
DEFAULT_ACK_TIMEOUT_SECONDS = 2.0

OverlayAction = Literal["click", "type_here", "look_here"]
ScrollDirection = Literal["up", "down", "top", "bottom"]
OverlayCommandType = Literal[
    "highlight",
    "click",
    "fill",
    "scroll",
    "navigate",
    "clear",
    "set_active",
    "quest_advance",
    "quest_set_level",
    "quest_reset",
]

# Quest progress events the extension reports (api-contracts.md, section 4). IDs only.
QuestEventType = Literal["quest_started", "level_completed", "help_requested", "quest_finished"]
QUEST_EVENT_TYPES: frozenset[str] = frozenset(get_args(QuestEventType))


class OverlayCommand(BaseModel):
    """Validated command sent from the LiveKit agent to the Chrome extension."""

    model_config = ConfigDict(frozen=True)

    type: OverlayCommandType
    label: str = Field(default="", max_length=200)
    action: OverlayAction = "click"
    hint: str = Field(default="", max_length=240)
    value: str = Field(default="", max_length=2000)
    submit: bool = False
    direction: ScrollDirection = "down"
    url: str = Field(default="", max_length=2000)
    active: bool = True
    guide_label: str = Field(default="f* with bureaucracy", max_length=80)
    level_id: str = Field(default="", max_length=40)


class OverlayBridge:
    """Routes overlay commands from HTTP POSTs to connected Chrome extension sockets."""

    def __init__(self, *, ack_timeout: float = DEFAULT_ACK_TIMEOUT_SECONDS) -> None:
        self._ack_timeout = ack_timeout
        self._clients: set[web.WebSocketResponse] = set()
        self._pending_acks: dict[str, asyncio.Future[dict[str, Any]]] = {}

    @property
    def connected_count(self) -> int:
        return len(self._clients)

    def create_app(self) -> web.Application:
        app = web.Application()
        app.router.add_get("/health", self._handle_health)
        app.router.add_get("/ws", self._handle_ws)
        app.router.add_post("/command", self._handle_command)
        return app

    async def _handle_health(self, _request: web.Request) -> web.Response:
        return web.json_response(
            {
                "ok": True,
                "extensions_connected": len(self._clients),
            }
        )

    async def _handle_ws(self, request: web.Request) -> web.WebSocketResponse:
        ws = web.WebSocketResponse(heartbeat=20.0)
        await ws.prepare(request)
        self._clients.add(ws)
        logger.info("Chrome extension connected (total=%d)", len(self._clients))
        try:
            async for msg in ws:
                if msg.type != WSMsgType.TEXT:
                    continue
                try:
                    data = json.loads(msg.data)
                except json.JSONDecodeError:
                    continue
                if not isinstance(data, dict):
                    continue
                msg_type = data.get("type")
                if msg_type == "ping":
                    await ws.send_json({"type": "pong"})
                elif msg_type == "ack":
                    request_id = data.get("request_id")
                    if isinstance(request_id, str):
                        fut = self._pending_acks.get(request_id)
                        if fut is not None and not fut.done():
                            fut.set_result(data)
                elif msg_type in QUEST_EVENT_TYPES:
                    # Not forwarded to the worker yet; logged so the demo shows progress.
                    logger.info(
                        "Quest event %s level=%s next=%s",
                        msg_type,
                        data.get("level_id"),
                        data.get("next_level_id"),
                    )
        finally:
            self._clients.discard(ws)
            logger.info("Chrome extension disconnected (total=%d)", len(self._clients))
        return ws

    async def _handle_command(self, request: web.Request) -> web.Response:
        try:
            raw = await request.json()
        except json.JSONDecodeError:
            return web.json_response({"error": "invalid_json"}, status=400)

        try:
            command = OverlayCommand.model_validate(raw)
        except ValidationError as exc:
            return web.json_response(
                {"error": "validation_error", "details": exc.errors()},
                status=400,
            )

        if not self._clients:
            return web.json_response(
                {"delivered": False, "reason": "no_extension_connected"}
            )

        request_id = uuid.uuid4().hex
        payload = {"request_id": request_id, **command.model_dump()}
        loop = asyncio.get_running_loop()
        ack_future: asyncio.Future[dict[str, Any]] = loop.create_future()
        self._pending_acks[request_id] = ack_future

        dead_clients: list[web.WebSocketResponse] = []
        sent_count = 0
        for client in list(self._clients):
            if client.closed:
                dead_clients.append(client)
                continue
            try:
                await client.send_json(payload)
                sent_count += 1
            except (ConnectionResetError, RuntimeError):
                dead_clients.append(client)

        for client in dead_clients:
            self._clients.discard(client)

        if sent_count == 0:
            self._pending_acks.pop(request_id, None)
            return web.json_response(
                {"delivered": False, "reason": "no_extension_connected"}
            )

        try:
            ack = await asyncio.wait_for(ack_future, timeout=self._ack_timeout)
            return web.json_response({"delivered": True, "ack": ack})
        except TimeoutError:
            return web.json_response({"delivered": True, "ack": None})
        finally:
            self._pending_acks.pop(request_id, None)


def get_bridge_port() -> int:
    raw = os.environ.get("OVERLAY_BRIDGE_PORT", str(DEFAULT_BRIDGE_PORT)).strip()
    try:
        port = int(raw)
    except ValueError:
        return DEFAULT_BRIDGE_PORT
    return port if 1 <= port <= 65535 else DEFAULT_BRIDGE_PORT


def main() -> None:
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s %(levelname)s %(name)s: %(message)s",
    )
    port = get_bridge_port()
    bridge = OverlayBridge()
    logger.info("Starting overlay bridge on http://%s:%d", DEFAULT_BRIDGE_HOST, port)
    web.run_app(bridge.create_app(), host=DEFAULT_BRIDGE_HOST, port=port, print=None)


if __name__ == "__main__":
    main()
