import pytest

from nukemars_agent.guide import ASFINAG_SHOP_URL, passport_guide, vignette_guide


def test_passport_guide_asks_to_share_one_browser_tab() -> None:
    instructions = passport_guide().instructions.lower()

    assert "share only the browser tab" in instructions


def test_passport_guide_refuses_to_ask_for_secrets() -> None:
    instructions = passport_guide().instructions.lower()

    assert "never ask for a passport number" in instructions
    assert "password" in instructions
    assert "id austria code" in instructions


def test_passport_guide_points_at_the_official_portal() -> None:
    guide = passport_guide()

    assert guide.target_url == "https://www.oesterreich.gv.at"
    assert guide.target_url in guide.instructions


def test_passport_guide_does_not_state_a_fee() -> None:
    instructions = passport_guide().instructions.lower()

    assert "€" not in instructions
    assert "euro" not in instructions


def test_passport_guide_uses_a_stable_dispatch_name_and_beta_voice() -> None:
    guide = passport_guide()

    assert guide.agent_name == "nukemars"
    assert guide.voice == "sophie"


def test_vignette_guide_uses_the_asfinag_shop_when_no_url_is_set(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.delenv("NUKEMARS_TARGET_URL", raising=False)

    guide = vignette_guide()

    assert guide.target_url == ASFINAG_SHOP_URL
    assert guide.target_url in guide.instructions
    assert "digital vignette" in guide.instructions.lower()


def test_vignette_guide_embeds_an_explicit_session_url(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setenv("NUKEMARS_TARGET_URL", "https://example.com/ignored")
    session_url = "https://shop.asfinag.at/de/fahrzeugtypauswahl/"

    guide = vignette_guide(session_url)

    assert guide.target_url == session_url
    assert session_url in guide.instructions
    assert session_url in guide.greeting


def test_vignette_guide_falls_back_when_the_url_has_no_scheme() -> None:
    guide = vignette_guide("shop.asfinag.at")

    assert guide.target_url == ASFINAG_SHOP_URL


def test_vignette_guide_reads_the_session_url_from_the_environment(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    session_url = "https://example.com/quest"

    monkeypatch.setenv("NUKEMARS_TARGET_URL", session_url)

    assert vignette_guide().target_url == session_url


def test_vignette_guide_stops_before_the_paid_order() -> None:
    instructions = vignette_guide().instructions.lower()

    assert "zahlungspflichtig bestellen" in instructions
    assert "stop when that button is on screen" in instructions
    assert "do not call fill_field" in instructions
    assert "never click on your own without being asked" in instructions
    assert "do not ask them to tell you that they clicked" in instructions
    assert "do not ask if they are still there" in instructions


def test_vignette_guide_does_not_ask_for_plate_email_or_payment() -> None:
    instructions = vignette_guide().instructions.lower()

    assert "never ask them to speak a license plate" in instructions
    assert "email address" in instructions
    assert "card number" in instructions
    assert "never read those values back" in instructions


def test_vignette_guide_quotes_the_eighteen_day_rule_with_a_source_date() -> None:
    instructions = vignette_guide().instructions

    assert "18 days after purchase" in instructions
    assert "01.01.2026" in instructions
    assert "18.12.2026" in instructions


def test_vignette_guide_asks_to_share_only_the_session_tab() -> None:
    guide = vignette_guide()

    assert "share only the browser tab" in guide.instructions.lower()
    assert guide.target_url in guide.instructions


def test_vignette_guide_uses_a_stable_dispatch_name_and_beta_voice(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.delenv("NUKEMARS_AGENT_NAME", raising=False)
    guide = vignette_guide()

    assert guide.agent_name == "nukemars"
    assert guide.voice == "sophie"


def test_vignette_guide_reads_agent_name_override_from_environment(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setenv("NUKEMARS_AGENT_NAME", "nukemars-laurids")

    assert vignette_guide().agent_name == "nukemars-laurids"


def test_vignette_guide_falls_back_when_agent_name_override_is_invalid(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setenv("NUKEMARS_AGENT_NAME", "bad name!")

    assert vignette_guide().agent_name == "nukemars"


def test_vignette_guide_asks_before_highlighting_user_choices() -> None:
    guide = vignette_guide()
    instructions = guide.instructions.lower()

    assert "digitale streckenmaut" in instructions
    assert "ask whether they are driving a car" in instructions
    assert "always follow the live screen" in instructions
    assert "this story uses the car" not in instructions
    assert "very short" in guide.greeting.lower()


def test_vignette_guide_loads_the_demo_script_without_overriding_the_screen() -> None:
    instructions = vignette_guide().instructions.lower()

    assert "demo script: yearly digital vignette" in instructions
    assert "if the screen and the script disagree, the screen wins" in instructions
    assert "always follow the live screen" in instructions
    assert "this story uses the car" not in instructions
