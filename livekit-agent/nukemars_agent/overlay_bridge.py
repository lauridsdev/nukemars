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
from dataclasses import dataclass
from typing import Any, Literal

from aiohttp import WSMsgType, web
from pydantic import BaseModel, ConfigDict, Field, ValidationError

from nukemars_agent.guide import resolve_agent_name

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
]


class UserPageEvent(BaseModel):
    """A click or navigation on the shared tab. No field values, no query string."""

    model_config = ConfigDict(frozen=True)

    type: Literal["user_event"] = "user_event"
    kind: Literal["clicked", "page"]
    label: str = Field(default="", max_length=80)
    path: str = Field(default="", max_length=200)


def parse_user_event(data: dict[str, Any]) -> UserPageEvent | None:
    """Accept a progress event, or drop it when it could carry page data."""
    if data.get("type") != "user_event":
        return None
    try:
        event = UserPageEvent.model_validate(data)
    except ValidationError:
        return None
    path_is_unsafe = (
        not event.path.startswith("/")
        or "?" in event.path
        or "#" in event.path
        or " " in event.path
    )
    if event.path and path_is_unsafe:
        return None
    if event.kind == "clicked" and not event.label.strip():
        return None
    if event.kind == "page" and not event.path:
        return None
    return event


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


@dataclass
class _PendingAck:
    """Tracks acks across all connected extension profiles for one command."""

    future: asyncio.Future[dict[str, Any]]
    remaining: int
    last_miss: dict[str, Any] | None = None


class OverlayBridge:
    """Routes overlay commands from HTTP POSTs to connected Chrome extension sockets."""

    def __init__(self, *, ack_timeout: float = DEFAULT_ACK_TIMEOUT_SECONDS) -> None:
        self._ack_timeout = ack_timeout
        self._clients: set[web.WebSocketResponse] = set()
        self._event_subscribers: set[web.WebSocketResponse] = set()
        self._pending_acks: dict[str, _PendingAck] = {}

    @property
    def connected_count(self) -> int:
        return len(self._clients)

    def create_app(self) -> web.Application:
        app = web.Application()
        app.router.add_get("/health", self._handle_health)
        app.router.add_get("/config", self._handle_config)
        app.router.add_get("/ws", self._handle_ws)
        app.router.add_get("/events", self._handle_events)
        app.router.add_post("/command", self._handle_command)
        return app

    async def _handle_config(self, _request: web.Request) -> web.Response:
        return web.json_response({"agent_name": resolve_agent_name()})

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
                        self._record_ack(request_id, data)
                elif msg_type == "user_event":
                    await self._publish_user_event(data)
        finally:
            self._clients.discard(ws)
            logger.info("Chrome extension disconnected (total=%d)", len(self._clients))
        return ws

    async def _handle_events(self, request: web.Request) -> web.WebSocketResponse:
        """Push click and navigation events to the LiveKit worker."""
        ws = web.WebSocketResponse(heartbeat=20.0)
        await ws.prepare(request)
        self._event_subscribers.add(ws)
        try:
            async for msg in ws:
                if msg.type in (WSMsgType.CLOSE, WSMsgType.CLOSED, WSMsgType.ERROR):
                    break
        finally:
            self._event_subscribers.discard(ws)
        return ws

    async def _publish_user_event(self, data: dict[str, Any]) -> None:
        event = parse_user_event(data)
        if event is None:
            logger.info("Dropped user event that was empty or not a page path")
            return
        logger.info("User event %s", event.kind)
        payload = event.model_dump()
        dead: list[web.WebSocketResponse] = []
        for subscriber in list(self._event_subscribers):
            if subscriber.closed:
                dead.append(subscriber)
                continue
            try:
                await subscriber.send_json(payload)
            except (ConnectionResetError, RuntimeError):
                dead.append(subscriber)
        for subscriber in dead:
            self._event_subscribers.discard(subscriber)

    def _record_ack(self, request_id: str, data: dict[str, Any]) -> None:
        pending = self._pending_acks.get(request_id)
        if pending is None or pending.future.done():
            return
        # When both a personal Chrome and the demo Chrome are connected,
        # let a match win immediately instead of letting the other browser's
        # miss short-circuit the command.
        if data.get("found") is True:
            pending.future.set_result(data)
            return
        pending.last_miss = data
        pending.remaining -= 1
        if pending.remaining <= 0:
            pending.future.set_result(data)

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

        targets = [client for client in list(self._clients) if not client.closed]
        for client in list(self._clients):
            if client.closed:
                self._clients.discard(client)

        if not targets:
            return web.json_response(
                {"delivered": False, "reason": "no_extension_connected"}
            )

        request_id = uuid.uuid4().hex
        payload = {"request_id": request_id, **command.model_dump()}
        loop = asyncio.get_running_loop()
        ack_future: asyncio.Future[dict[str, Any]] = loop.create_future()
        pending = _PendingAck(future=ack_future, remaining=len(targets))
        self._pending_acks[request_id] = pending

        dead_clients: list[web.WebSocketResponse] = []
        sent_count = 0
        for client in targets:
            try:
                await client.send_json(payload)
                sent_count += 1
            except (ConnectionResetError, RuntimeError):
                dead_clients.append(client)
                pending.remaining -= 1

        for client in dead_clients:
            self._clients.discard(client)

        if sent_count == 0:
            self._pending_acks.pop(request_id, None)
            return web.json_response(
                {"delivered": False, "reason": "no_extension_connected"}
            )

        if pending.remaining <= 0 and not ack_future.done() and pending.last_miss is not None:
            ack_future.set_result(pending.last_miss)

        try:
            ack = await asyncio.wait_for(ack_future, timeout=self._ack_timeout)
            return web.json_response({"delivered": True, "ack": ack})
        except TimeoutError:
            return web.json_response({"delivered": True, "ack": pending.last_miss})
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
