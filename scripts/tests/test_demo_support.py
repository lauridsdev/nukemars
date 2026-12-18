import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from demo_support import capture_title_hint


def test_capture_title_hint_uses_the_shop_brand_in_chrome_title_case() -> None:
    hint = capture_title_hint(
        "ASFINAG-Mautshop für Digitale Vignette",
        "https://shop.asfinag.at/de/fahrzeugtypauswahl/",
    )

    assert hint == "ASFINAG"


def test_capture_title_hint_picks_the_longest_ascii_token() -> None:
    hint = capture_title_hint(
        "Wedding appointment | Standesamt Wien",
        "https://example.com/termin",
    )

    assert hint == "appointment"


def test_capture_title_hint_skips_tokens_shared_with_the_playground() -> None:
    hint = capture_title_hint(
        "Playground bureaucracy portal",
        "https://example.com/form",
    )

    assert hint == "portal"


def test_capture_title_hint_uses_the_host_when_the_title_only_matches_the_playground() -> None:
    hint = capture_title_hint("Agents Playground", "https://service.gv.at/form")

    assert hint == "service"
