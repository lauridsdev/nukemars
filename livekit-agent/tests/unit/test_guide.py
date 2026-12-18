from nukemars_agent.guide import passport_guide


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
