"""LiveKit function tools for visual overlays and visible browser actions on the shared tab."""

from __future__ import annotations

import asyncio
import json
import logging
import os
import time
from collections.abc import AsyncIterator
from typing import Any

import aiohttp
from livekit.agents import function_tool

from nukemars_agent.overlay_bridge import (
    DEFAULT_BRIDGE_HOST,
    DEFAULT_BRIDGE_PORT,
    OverlayAction,
    OverlayCommand,
    ScrollDirection,
    UserPageEvent,
    parse_user_event,
)

logger = logging.getLogger("nukemars.overlay_tools")

DEFAULT_BRIDGE_URL = f"http://{DEFAULT_BRIDGE_HOST}:{DEFAULT_BRIDGE_PORT}"
DEFAULT_REQUEST_TIMEOUT_SECONDS = 3.0
# Percept often calls clear_highlights in the same breath as highlight_element.
# The clear used to land a few milliseconds later and wipe the pointer.
_POINT_COMMANDS = frozenset({"highlight", "click", "fill"})
_CLEAR_HOLD_SECONDS = 2.0
# Binding order / payment buttons may never be clicked by the agent, even if asked.
_BLOCKED_CLICK_FRAGMENTS = (
    "zahlungspflichtig",
    "kostenpflichtig",
    "verbindlich bestellen",
    "jetzt bezahlen",
    "pay now",
    "place order",
    "complete purchase",
)


def _is_blocked_binding_click(label: str) -> bool:
    normalized = " ".join(label.lower().split())
    return any(fragment in normalized for fragment in _BLOCKED_CLICK_FRAGMENTS)


class OverlayClient:
    """Thin async HTTP client for sending commands to the local overlay bridge."""

    def __init__(
        self,
        *,
        base_url: str | None = None,
        timeout_seconds: float = DEFAULT_REQUEST_TIMEOUT_SECONDS,
    ) -> None:
        resolved = base_url or os.environ.get("OVERLAY_BRIDGE_URL") or DEFAULT_BRIDGE_URL
        self._base_url = resolved.rstrip("/")
        self._command_url = f"{self._base_url}/command"
        self._timeout = aiohttp.ClientTimeout(total=timeout_seconds)
        self._stopped = asyncio.Event()
        self._send_lock = asyncio.Lock()
        self._last_point_at = 0.0
        self._clear_hold_seconds = _CLEAR_HOLD_SECONDS

    async def send_command(self, command: OverlayCommand) -> dict[str, Any]:
        async with self._send_lock:
            pointed_recently = (
                command.type == "clear"
                and self._last_point_at > 0
                and time.monotonic() - self._last_point_at < self._clear_hold_seconds
            )
            if pointed_recently:
                logger.info(
                    "Kept the highlight up; a clear arrived while the pointer was still needed"
                )
                return {"delivered": True, "ack": {"found": True, "kept": True}}
            result = await self._post_command(command)
            ack = result.get("ack")
            pointed = (
                command.type in _POINT_COMMANDS
                and result.get("delivered") is True
                and isinstance(ack, dict)
                and ack.get("found") is True
            )
            if pointed:
                self._last_point_at = time.monotonic()
            elif command.type == "clear" and result.get("delivered") is True:
                self._last_point_at = 0.0
            return result

    async def _post_command(self, command: OverlayCommand) -> dict[str, Any]:
        try:
            async with aiohttp.ClientSession(timeout=self._timeout) as session:
                async with session.post(
                    self._command_url,
                    json=command.model_dump(),
                ) as response:
                    if response.status >= 400:
                        logger.warning("Overlay bridge rejected command (%d)", response.status)
                        return {"delivered": False, "reason": f"http_{response.status}"}
                    data = await response.json()
                    return data if isinstance(data, dict) else {"delivered": True}
        except (aiohttp.ClientError, TimeoutError, OSError) as exc:
            logger.debug("Overlay bridge unavailable: %s", exc)
            return {"delivered": False, "reason": "bridge_unreachable"}

    def close(self) -> None:
        """Stop listening for clicks. Command posts still work."""
        self._stopped.set()

    def _events_ws_url(self) -> str:
        if self._base_url.startswith("https://"):
            return "wss://" + self._base_url.removeprefix("https://") + "/events"
        return "ws://" + self._base_url.removeprefix("http://") + "/events"

    async def iter_user_events(self) -> AsyncIterator[UserPageEvent]:
        """Yield click and navigation events until close()."""
        while not self._stopped.is_set():
            try:
                async with aiohttp.ClientSession() as session:
                    async with session.ws_connect(self._events_ws_url()) as ws:
                        async for msg in ws:
                            if self._stopped.is_set():
                                return
                            if msg.type != aiohttp.WSMsgType.TEXT:
                                continue
                            try:
                                data = json.loads(msg.data)
                            except json.JSONDecodeError:
                                continue
                            if not isinstance(data, dict):
                                continue
                            event = parse_user_event(data)
                            if event is not None:
                                yield event
            except asyncio.CancelledError:
                raise
            except (aiohttp.ClientError, TimeoutError, OSError) as exc:
                logger.debug("Overlay event stream unavailable: %s", exc)
            if self._stopped.is_set():
                return
            try:
                await asyncio.wait_for(self._stopped.wait(), timeout=1.0)
            except TimeoutError:
                continue


def _format_not_found(label: str, ack: dict[str, Any]) -> str:
    candidates = ack.get("candidates")
    if isinstance(candidates, list) and candidates:
        sample = ", ".join(str(item) for item in candidates[:6])
        return (
            f"Could not find a visible element matching '{label}'. "
            f"Nearby visible labels: {sample}. "
            "Try one of those exact labels or describe the element verbally."
        )
    return (
        f"Could not find a visible element matching '{label}' on the active tab. "
        "Describe where to look verbally instead."
    )


def _format_highlight_result(label: str, result: dict[str, Any]) -> str:
    if not result.get("delivered"):
        return (
            "Overlay extension is not connected right now. "
            "Describe the control's position verbally instead."
        )

    ack = result.get("ack")
    if not isinstance(ack, dict):
        return f"Sent visual highlight for '{label}'."

    if ack.get("found"):
        matched = str(ack.get("matched_text") or label)
        return f"Highlighted '{matched}' on the shared browser tab."

    return _format_not_found(label, ack)


def _format_action_result(verb: str, label: str, result: dict[str, Any]) -> str:
    if not result.get("delivered"):
        return (
            "Browser extension is not connected right now. "
            "Ask the user to perform this step verbally instead."
        )

    ack = result.get("ack")
    if not isinstance(ack, dict):
        return f"Sent {verb} action for '{label}'."

    if ack.get("found"):
        matched = str(ack.get("matched_text") or label)
        if ack.get("error"):
            return f"Matched '{matched}' but could not complete {verb}: {ack['error']}."
        return f"Visibly completed {verb} on '{matched}' on the shared browser tab."

    return _format_not_found(label, ack)


def build_overlay_tools(client: OverlayClient | None = None) -> list[Any]:
    """Build LiveKit function tools wired to the local overlay bridge."""
    overlay_client = client or OverlayClient()

    @function_tool
    async def click_element(label: str, hint: str = "") -> str:
        """Move the visible animated cursor to a button, link, checkbox, or tab and click it.

        Only call this when the user explicitly asks you to click a control for them
        (for example "click it for me" or "press that for me") after the choice is
        clear or already highlighted. Never click binding order or payment buttons.

        Args:
            label: The exact visible text label, aria-label, or title of the control to click.
            hint: Optional short English status shown next to the cursor
                (for example 'Opening Digital Vignette').
        """
        cleaned_label = label.strip()
        if not cleaned_label:
            return "Provide the visible text label of the control to click."
        if _is_blocked_binding_click(cleaned_label):
            return (
                f"Refused to click '{cleaned_label}': binding order and payment "
                "buttons must always be clicked by the person, never by the agent."
            )

        result = await overlay_client.send_command(
            OverlayCommand(
                type="click",
                label=cleaned_label[:200],
                action="click",
                hint=hint.strip()[:240],
            )
        )
        return _format_action_result("click", cleaned_label, result)

    @function_tool
    async def fill_field(
        label: str,
        value: str,
        submit: bool = False,
        hint: str = "",
    ) -> str:
        """Move the visible animated cursor to an input, textarea, or select field and fill it.

        Use this to type text into search bars or form fields, or pick an option in a dropdown,
        visibly in front of the user. Set submit=True to press Enter / submit after filling.

        Args:
            label: Visible label, placeholder, or aria-label of the form field.
            value: Exact text to type or option text/value to select.
            submit: If True, submits the field/form with Enter after typing.
            hint: Optional short English status shown next to the cursor.
        """
        cleaned_label = label.strip()
        if not cleaned_label:
            return "Provide the visible label or placeholder of the field to fill."

        result = await overlay_client.send_command(
            OverlayCommand(
                type="fill",
                label=cleaned_label[:200],
                action="type_here",
                value=value[:2000],
                submit=submit,
                hint=hint.strip()[:240],
            )
        )
        return _format_action_result("fill", cleaned_label, result)

    @function_tool
    async def scroll_page(direction: ScrollDirection = "down") -> str:
        """Smoothly scroll the shared browser tab so more of the page is visible.

        Args:
            direction: One of 'down', 'up', 'top', or 'bottom'.
        """
        result = await overlay_client.send_command(
            OverlayCommand(type="scroll", direction=direction)
        )
        if not result.get("delivered"):
            return "Browser extension is not connected right now."
        return f"Scrolled the shared tab {direction}."

    @function_tool
    async def navigate_to(url: str) -> str:
        """Navigate the shared browser tab directly to an http(s) URL.

        Args:
            url: Full URL starting with https:// or http://.
        """
        cleaned_url = url.strip()
        if not (cleaned_url.startswith("https://") or cleaned_url.startswith("http://")):
            return "Only http:// or https:// URLs are supported."

        result = await overlay_client.send_command(
            OverlayCommand(type="navigate", url=cleaned_url[:2000])
        )
        if not result.get("delivered"):
            return "Browser extension is not connected right now."
        ack = result.get("ack")
        if isinstance(ack, dict) and ack.get("found") is False:
            return f"Could not navigate tab: {ack.get('reason', 'unknown_error')}."
        return f"Navigated the shared browser tab to {cleaned_url}."

    @function_tool
    async def highlight_element(
        label: str,
        action: OverlayAction = "click",
        hint: str = "",
    ) -> str:
        """Visually highlight a button, link, input, or section without clicking it.

        Use this when you only want to point something out for the user to inspect or
        handle themselves. A new highlight replaces the previous pointer. Do not call
        clear_highlights in the same step.

        Args:
            label: The exact visible text label or placeholder of the control on screen.
            action: Visual style — 'click' for buttons/links, 'type_here' for text inputs,
                or 'look_here' to draw attention to an info section.
            hint: Optional short English hint shown next to the highlight (max ~6 words).
        """
        cleaned_label = label.strip()
        if not cleaned_label:
            return "Provide the visible text label of the control to highlight."

        result = await overlay_client.send_command(
            OverlayCommand(
                type="highlight",
                label=cleaned_label[:200],
                action=action,
                hint=hint.strip()[:240],
            )
        )
        return _format_highlight_result(cleaned_label, result)

    @function_tool
    async def clear_highlights() -> str:
        """Remove the pointer only after this quest step is finished.

        Do not call this together with highlight_element. A new highlight already
        replaces the previous pointer, and clearing in the same step removes the
        animation before the person can see it.
        """
        result = await overlay_client.send_command(OverlayCommand(type="clear"))
        if not result.get("delivered"):
            return "Overlay extension is not connected."
        ack = result.get("ack")
        if isinstance(ack, dict) and ack.get("kept") is True:
            return (
                "The pointer stays on the control. "
                "Leave it there until the person clicks."
            )
        return "Cleared visual highlights on the shared tab."

    @function_tool
    async def set_guide_active(active: bool) -> str:
        """Toggle the subtle page-border glow that shows the guide is active.

        Args:
            active: True while actively guiding on the shared tab, False when finished.
        """
        result = await overlay_client.send_command(
            OverlayCommand(type="set_active", active=active)
        )
        if not result.get("delivered"):
            return "Overlay extension is not connected."
        state = "enabled" if active else "disabled"
        return f"Guide border glow {state}."

    return [
        click_element,
        fill_field,
        scroll_page,
        navigate_to,
        highlight_element,
        clear_highlights,
        set_guide_active,
    ]
