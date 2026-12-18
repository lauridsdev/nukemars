"""Tests for LiveKit overlay & visible browser control tools."""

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


def _tools_by_name(client: OverlayClient) -> dict[str, Any]:
    return {tool.info.name: tool for tool in build_overlay_tools(client)}


def test_overlay_tools_match_mazed_percept_tool_schema() -> None:
    tools = build_overlay_tools(_StubOverlayClient({"delivered": True}))
    schemas = tool_schemas(tools)
    names = {schema["name"] for schema in schemas}
    assert names == {
        "click_element",
        "fill_field",
        "scroll_page",
        "navigate_to",
        "highlight_element",
        "clear_highlights",
        "set_guide_active",
    }
    for schema in schemas:
        assert schema["description"]
        assert schema["parameters"]["type"] == "object"


def test_click_element_and_fill_field_send_expected_commands() -> None:
    stub = _StubOverlayClient(
        {
            "delivered": True,
            "ack": {"found": True, "matched_text": "Suche"},
        }
    )
    tools = _tools_by_name(stub)

    fill_res = asyncio.run(
        tools["fill_field"](label="Suche", value="Reisepass", submit=True, hint="Searching")
    )
    click_res = asyncio.run(tools["click_element"](label="Reisepass", hint="Opening"))

    assert "Visibly completed fill on 'Suche'" in fill_res
    assert "Visibly completed click on 'Suche'" in click_res
    assert stub.commands[0] == OverlayCommand(
        type="fill",
        label="Suche",
        action="type_here",
        value="Reisepass",
        submit=True,
        hint="Searching",
    )
    assert stub.commands[1] == OverlayCommand(
        type="click",
        label="Reisepass",
        action="click",
        hint="Opening",
    )


def test_navigate_to_rejects_non_http_schemes_and_scroll_works() -> None:
    stub = _StubOverlayClient({"delivered": True, "ack": {"found": True}})
    tools = _tools_by_name(stub)

    bad = asyncio.run(tools["navigate_to"](url="javascript:alert(1)"))
    good = asyncio.run(tools["navigate_to"](url="https://www.oesterreich.gv.at"))
    scrolled = asyncio.run(tools["scroll_page"](direction="down"))

    assert "Only http:// or https://" in bad
    assert "Navigated" in good
    assert "Scrolled" in scrolled
    assert len(stub.commands) == 2
    assert stub.commands[0].type == "navigate"
    assert stub.commands[0].url == "https://www.oesterreich.gv.at"
    assert stub.commands[1].type == "scroll"
    assert stub.commands[1].direction == "down"


def test_highlight_element_reports_candidates_when_not_found() -> None:
    stub = _StubOverlayClient(
        {
            "delivered": True,
            "ack": {"found": False, "candidates": ["Suche", "Reisepass", "Anmelden"]},
        }
    )
    tools = _tools_by_name(stub)

    result = asyncio.run(tools["highlight_element"](label="Unknown Button"))
    assert "Could not find" in result
    assert "Reisepass" in result


def test_overlay_tools_degrade_gracefully_when_bridge_unreachable() -> None:
    client = OverlayClient(base_url="http://127.0.0.1:1", timeout_seconds=0.2)
    tools = _tools_by_name(client)

    click_msg = asyncio.run(tools["click_element"](label="Reisepass"))
    fill_msg = asyncio.run(tools["fill_field"](label="Suche", value="Reisepass"))
    highlight_msg = asyncio.run(tools["highlight_element"](label="Reisepass"))
    clear_msg = asyncio.run(tools["clear_highlights"]())
    active_msg = asyncio.run(tools["set_guide_active"](active=True))

    assert "not connected" in click_msg
    assert "not connected" in fill_msg
    assert "not connected" in highlight_msg
    assert "not connected" in clear_msg
    assert "not connected" in active_msg
