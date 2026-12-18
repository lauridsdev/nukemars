from nukemars_agent.overlay_bridge import UserPageEvent
from nukemars_agent.progress import progress_reply_instructions


def test_progress_reply_confirms_the_click_and_the_new_page() -> None:
    instructions = progress_reply_instructions(
        [
            UserPageEvent(kind="clicked", label="Jetzt kaufen", path="/de/"),
            UserPageEvent(kind="page", path="/de/maut-produkte/"),
        ]
    )

    assert 'They clicked "Jetzt kaufen".' in instructions
    assert "The page path is now /de/maut-produkte/." in instructions
    assert "Do not ask them to tell you." in instructions
    assert "ask them which option" in instructions
    assert "Zahlungspflichtig bestellen" in instructions


def test_progress_reply_is_empty_without_a_click_or_a_path() -> None:
    assert progress_reply_instructions([]) == ""
