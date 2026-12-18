"""Turn a click on the shared tab into the next spoken step.

Percept-1 sees the tab, but a realtime session only speaks when someone talks
or when we ask it to. The extension reports the click so the guide can continue
without the person announcing it.
"""

from collections.abc import Sequence

from nukemars_agent.overlay_bridge import UserPageEvent


def progress_reply_instructions(events: Sequence[UserPageEvent]) -> str:
    """Instructions for one proactive reply. Empty when the batch says nothing."""
    label = ""
    path = ""
    for event in events:
        if event.kind == "clicked" and event.label.strip():
            label = event.label.strip()
        if event.path:
            path = event.path
    if not label and not path:
        return ""

    clicked = f'They clicked "{label}".' if label else "They moved to another page."
    where = f" The page path is now {path}." if path else ""
    return (
        "The person already acted on the shared tab. Do not ask them to tell you. "
        f"{clicked}{where} "
        "Look carefully at what is actually visible on the shared tab right now. "
        "Do not jump ahead to steps that are not on this screen. "
        "In one short English sentence, react to the current page: if this screen "
        "asks the person to make a choice (such as Digital Vignette vs. Streckenmaut, "
        "car vs. motorcycle, vignette duration, start date, or payment method), "
        "ask them which option they want and wait for their answer before calling "
        "highlight_element. Otherwise, name the single next visible control and "
        "call highlight_element with its exact visible label. "
        "If Zahlungspflichtig bestellen is on screen, stop and say the quest ends "
        "before ordering. Do not ask them to click it. "
        "Do not read a license plate, email address, or payment detail."
    )
