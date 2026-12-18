"""Tests for LiveKit overlay function tools and Percept-1 schema compatibility."""

from __future__ import annotations

import asyncio
from typing import Any

from livekit.plugins.mazed._tools import tool_schemas

from nukemars_agent.overlay_bridge import OverlayCommand
from nukemars_agent.overlay_tools import OverlayClient, build_overlay_tools


class _StubOverlayClient(OverlayClient):
    def __init__(self, response: dict[str, Any]) -> None:
        super().__init__(base_url="http://127.0.0.1:9")
        self.response = response
        self.commands: list[OverlayCommand] = []

    async def send_command(self, command: OverlayCommand) -> dict[str, Any]:
        self.commands.append(command)
        return self.response


def test_overlay_tools_match_mazed_percept_tool_schema() -> None:
    tools = build_overlay_tools(_StubOverlayClient({"delivered": True}))
    schemas = tool_schemas(tools)
    names = {schema["name"] for schema in schemas}
    assert names == {"highlight_element", "clear_highlights", "set_guide_active"}
    for schema in schemas:
        assert schema["description"]
        assert schema["parameters"]["type"] == "object"


def test_highlight_element_reports_match_and_sensitive_reminder() -> None:
    stub = _StubOverlayClient(
        {
            "delivered": True,
            "ack": {"found": True, "matched_text": "ID Austria Passwort", "sensitive": True},
        }
    )
    highlight_element, _, _ = build_overlay_tools(stub)

    result = asyncio.run(
        highlight_element(label="ID Austria Passwort", action="type_here", hint="Enter privately")
    )
    assert "sensitive input" in result
    assert len(stub.commands) == 1
    assert stub.commands[0] == OverlayCommand(
        type="highlight",
        label="ID Austria Passwort",
        action="type_here",
        hint="Enter privately",
    )


def test_highlight_element_reports_candidates_when_not_found() -> None:
    stub = _StubOverlayClient(
        {
            "delivered": True,
            "ack": {"found": False, "candidates": ["Suche", "Reisepass", "Anmelden"]},
        }
    )
    highlight_element, _, _ = build_overlay_tools(stub)

    result = asyncio.run(highlight_element(label="Unknown Button"))
    assert "Could not find" in result
    assert "Reisepass" in result


def test_overlay_tools_degrade_gracefully_when_bridge_unreachable() -> None:
    # Port 1 on loopback is unused; short timeout ensures quick graceful fallback.
    client = OverlayClient(base_url="http://127.0.0.1:1", timeout_seconds=0.2)
    highlight_element, clear_highlights, set_guide_active = build_overlay_tools(client)

    highlight_msg = asyncio.run(highlight_element(label="Reisepass"))
    clear_msg = asyncio.run(clear_highlights())
    active_msg = asyncio.run(set_guide_active(active=True))

    assert "not connected" in highlight_msg
    assert "not connected" in clear_msg
    assert "not connected" in active_msg
