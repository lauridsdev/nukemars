"""LiveKit function tools that trigger visual overlays on the shared Chrome tab."""

from __future__ import annotations

import logging
import os
from typing import Any

import aiohttp
from livekit.agents import function_tool

from nukemars_agent.overlay_bridge import (
    DEFAULT_BRIDGE_HOST,
    DEFAULT_BRIDGE_PORT,
    OverlayAction,
    OverlayCommand,
)

logger = logging.getLogger("nukemars.overlay_tools")

DEFAULT_BRIDGE_URL = f"http://{DEFAULT_BRIDGE_HOST}:{DEFAULT_BRIDGE_PORT}"
DEFAULT_REQUEST_TIMEOUT_SECONDS = 0.8


class OverlayClient:
    """Thin async HTTP client for sending commands to the local overlay bridge."""

    def __init__(
        self,
        *,
        base_url: str | None = None,
        timeout_seconds: float = DEFAULT_REQUEST_TIMEOUT_SECONDS,
    ) -> None:
        resolved = base_url or os.environ.get("OVERLAY_BRIDGE_URL") or DEFAULT_BRIDGE_URL
        self._command_url = f"{resolved.rstrip('/')}/command"
        self._timeout = aiohttp.ClientTimeout(total=timeout_seconds)

    async def send_command(self, command: OverlayCommand) -> dict[str, Any]:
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
        if ack.get("sensitive"):
            return (
                f"Highlighted sensitive input '{matched}' with a privacy reminder. "
                "Remind the user to type it themselves and never read it aloud."
            )
        return f"Highlighted '{matched}' on the shared browser tab."

    candidates = ack.get("candidates")
    if isinstance(candidates, list) and candidates:
        sample = ", ".join(str(item) for item in candidates[:6])
        return (
            f"Could not find a visible element matching '{label}'. "
            f"Nearby visible labels: {sample}. "
            "Try one of those labels or describe the element verbally."
        )

    return (
        f"Could not find a visible element matching '{label}' on the active tab. "
        "Describe where to look verbally instead."
    )


def build_overlay_tools(client: OverlayClient | None = None) -> list[Any]:
    """Build LiveKit function tools wired to the local overlay bridge."""
    overlay_client = client or OverlayClient()

    @function_tool
    async def highlight_element(
        label: str,
        action: OverlayAction = "click",
        hint: str = "",
    ) -> str:
        """Visually highlight a button, link, input, or section on the user's shared tab.

        Call this whenever you tell the user to click, look at, or type into a specific
        control that you can see on the shared page. Always pass the exact visible text
        label of the control (for example 'Reisepass', 'Suche', or 'Termin vereinbaren').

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
        """Remove active visual highlights from the user's shared browser tab.

        Call this after the user has completed a step, navigated to a new page, or when
        a highlight is no longer relevant.
        """
        result = await overlay_client.send_command(OverlayCommand(type="clear"))
        if not result.get("delivered"):
            return "Overlay extension is not connected."
        return "Cleared visual highlights on the shared tab."

    @function_tool
    async def set_guide_active(active: bool) -> str:
        """Toggle the subtle page-border glow that shows the NukeMars guide is active.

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

    return [highlight_element, clear_highlights, set_guide_active]
