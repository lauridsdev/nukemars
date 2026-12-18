"""Tests for the local HTTP + WebSocket overlay bridge."""

from __future__ import annotations

import asyncio
import json
from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager

import aiohttp
from aiohttp import web

from nukemars_agent.overlay_bridge import OverlayBridge


@asynccontextmanager
async def _running_bridge(*, ack_timeout: float = 0.3) -> AsyncGenerator[str, None]:
    bridge = OverlayBridge(ack_timeout=ack_timeout)
    runner = web.AppRunner(bridge.create_app())
    await runner.setup()
    site = web.TCPSite(runner, "127.0.0.1", 0)
    await site.start()
    sockets = getattr(site._server, "sockets", ())
    assert sockets
    port = sockets[0].getsockname()[1]
    try:
        yield f"http://127.0.0.1:{port}"
    finally:
        await runner.cleanup()


def test_health_and_command_without_extension() -> None:
    async def _run() -> None:
        async with _running_bridge() as base_url:
            async with aiohttp.ClientSession() as session:
                async with session.get(f"{base_url}/health") as resp:
                    assert resp.status == 200
                    data = await resp.json()
                    assert data == {"ok": True, "extensions_connected": 0}

                async with session.post(
                    f"{base_url}/command",
                    json={"type": "highlight", "label": "Reisepass", "action": "click"},
                ) as resp:
                    assert resp.status == 200
                    body = await resp.json()
                    assert body == {"delivered": False, "reason": "no_extension_connected"}

    asyncio.run(_run())


def test_invalid_command_returns_400() -> None:
    async def _run() -> None:
        async with _running_bridge() as base_url:
            async with aiohttp.ClientSession() as session:
                async with session.post(
                    f"{base_url}/command",
                    json={"type": "click_everything"},
                ) as resp:
                    assert resp.status == 400
                    body = await resp.json()
                    assert body["error"] == "validation_error"

    asyncio.run(_run())


def test_command_roundtrip_with_websocket_ack_and_ping() -> None:
    async def _run() -> None:
        async with _running_bridge(ack_timeout=1.0) as base_url:
            ws_url = base_url.replace("http://", "ws://") + "/ws"
            async with aiohttp.ClientSession() as session:
                async with session.ws_connect(ws_url) as ws:
                    await ws.send_json({"type": "ping"})
                    pong = await ws.receive_json()
                    assert pong == {"type": "pong"}

                    async with session.get(f"{base_url}/health") as resp:
                        assert (await resp.json())["extensions_connected"] == 1

                    async def _respond_on_ws() -> dict[str, object]:
                        msg = await ws.receive()
                        received = json.loads(msg.data)
                        await ws.send_json(
                            {
                                "type": "ack",
                                "request_id": received["request_id"],
                                "found": True,
                                "matched_text": "Reisepass",
                                "sensitive": False,
                            }
                        )
                        return received

                    ws_task = asyncio.create_task(_respond_on_ws())
                    async with session.post(
                        f"{base_url}/command",
                        json={
                            "type": "fill",
                            "label": "Suche",
                            "action": "type_here",
                            "value": "Reisepass",
                            "submit": True,
                            "hint": "Searching passport service",
                        },
                    ) as resp:
                        assert resp.status == 200
                        body = await resp.json()

                    received = await ws_task
                    assert received["type"] == "fill"
                    assert received["label"] == "Suche"
                    assert received["value"] == "Reisepass"
                    assert received["submit"] is True
                    assert received["hint"] == "Searching passport service"
                    assert body["delivered"] is True
                    assert body["ack"]["found"] is True
                    assert body["ack"]["matched_text"] == "Reisepass"

    asyncio.run(_run())


def test_command_succeeds_even_when_ack_times_out() -> None:
    async def _run() -> None:
        async with _running_bridge(ack_timeout=0.05) as base_url:
            ws_url = base_url.replace("http://", "ws://") + "/ws"
            async with aiohttp.ClientSession() as session:
                async with session.ws_connect(ws_url) as ws:
                    async with session.post(
                        f"{base_url}/command",
                        json={"type": "clear"},
                    ) as resp:
                        assert resp.status == 200
                        body = await resp.json()
                        assert body == {"delivered": True, "ack": None}
                    msg = await ws.receive_json()
                    assert msg["type"] == "clear"

    asyncio.run(_run())


def test_user_click_is_forwarded_without_the_query_string() -> None:
    async def _run() -> None:
        async with _running_bridge() as base_url:
            extension_url = base_url.replace("http://", "ws://") + "/ws"
            events_url = base_url.replace("http://", "ws://") + "/events"
            async with aiohttp.ClientSession() as session:
                async with session.ws_connect(events_url) as events:
                    async with session.ws_connect(extension_url) as extension:
                        await extension.send_json(
                            {
                                "type": "user_event",
                                "kind": "clicked",
                                "label": "Jetzt kaufen",
                                "path": "/de/maut-produkte/",
                            }
                        )
                        event = await events.receive_json()
                        assert event == {
                            "type": "user_event",
                            "kind": "clicked",
                            "label": "Jetzt kaufen",
                            "path": "/de/maut-produkte/",
                        }

                        await extension.send_json(
                            {
                                "type": "user_event",
                                "kind": "page",
                                "label": "",
                                "path": "/de/produktkauf/?plate=W-TEST1",
                            }
                        )
                        try:
                            leaked = await asyncio.wait_for(events.receive_json(), timeout=0.2)
                        except TimeoutError:
                            leaked = None
                        assert leaked is None

    asyncio.run(_run())


def test_positive_ack_wins_over_negative_ack_from_second_browser() -> None:
    async def _run() -> None:
        async with _running_bridge(ack_timeout=1.0) as base_url:
            ws_url = base_url.replace("http://", "ws://") + "/ws"
            async with aiohttp.ClientSession() as session:
                async with (
                    session.ws_connect(ws_url) as other_browser,
                    session.ws_connect(ws_url) as demo_browser,
                ):
                    async def _respond_miss() -> None:
                        msg = await other_browser.receive_json()
                        await other_browser.send_json(
                            {
                                "type": "ack",
                                "request_id": msg["request_id"],
                                "found": False,
                                "reason": "no_target_tab",
                            }
                        )

                    async def _respond_hit() -> None:
                        msg = await demo_browser.receive_json()
                        await asyncio.sleep(0.02)
                        await demo_browser.send_json(
                            {
                                "type": "ack",
                                "request_id": msg["request_id"],
                                "found": True,
                                "matched_text": "Digitale Vignette",
                            }
                        )

                    miss_task = asyncio.create_task(_respond_miss())
                    hit_task = asyncio.create_task(_respond_hit())

                    async with session.post(
                        f"{base_url}/command",
                        json={"type": "highlight", "label": "Digitale Vignette"},
                    ) as resp:
                        assert resp.status == 200
                        body = await resp.json()

                    await asyncio.gather(miss_task, hit_task)
                    assert body["delivered"] is True
                    assert body["ack"]["found"] is True
                    assert body["ack"]["matched_text"] == "Digitale Vignette"

    asyncio.run(_run())
