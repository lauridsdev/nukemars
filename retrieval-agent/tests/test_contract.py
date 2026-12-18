import json
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "api"))

from contract import (  # noqa: E402
    NO_SOURCE_DE,
    citation_urls,
    extract_output_text,
    parse_model_json,
    to_ask_response,
)


class ContractTests(unittest.TestCase):
    def test_reads_response_text_and_citations(self) -> None:
        payload = {
            "output": [
                {"type": "web_search_call"},
                {
                    "type": "message",
                    "content": [{"type": "output_text", "text": '{"answer":"ok"}'}],
                },
            ],
            "citations": ["https://www.oesterreich.gv.at/reisepass", {"url": "not a url"}],
        }
        self.assertEqual(extract_output_text(payload), '{"answer":"ok"}')
        self.assertEqual(
            citation_urls(payload),
            ["https://www.oesterreich.gv.at/reisepass"],
        )

    def test_strips_a_json_fence(self) -> None:
        parsed = parse_model_json('```json\n{"answer":"Hallo"}\n```')
        self.assertEqual(parsed["answer"], "Hallo")

    def test_drops_answers_that_have_no_source(self) -> None:
        result = to_ask_response(
            {
                "answer": "Der Pass kostet 75 Euro.",
                "sources": [],
                "use_case": "reisepass",
                "next_step": {
                    "label": "Öffnen",
                    "target_url": "https://www.oesterreich.gv.at",
                    "requires_id_austria": True,
                    "quest_available": True,
                },
                "confidence": 0.9,
            },
            language="de",
        )
        self.assertEqual(result["answer"], NO_SOURCE_DE)
        self.assertEqual(result["sources"], [])
        self.assertIsNone(result["next_step"])
        self.assertEqual(result["confidence"], 0)

    def test_keeps_a_sourced_next_step_and_rejects_bad_urls(self) -> None:
        result = to_ask_response(
            {
                "answer": "Öffne die offizielle Seite und suche nach Reisepass.",
                "sources": [
                    {
                        "title": "Portal",
                        "url": "javascript:alert(1)",
                        "excerpt": "no",
                    },
                    {
                        "title": "oesterreich.gv.at",
                        "url": "https://www.oesterreich.gv.at",
                        "excerpt": "Amtswege",
                        "retrieved_at": "2026-12-18",
                    },
                ],
                "use_case": "not a slug",
                "next_step": {
                    "label": "Offizielle Seite öffnen",
                    "target_url": "https://www.oesterreich.gv.at",
                    "requires_id_austria": False,
                    "quest_available": True,
                },
                "confidence": 2,
            },
            language="de",
        )
        self.assertEqual(len(result["sources"]), 1)
        self.assertEqual(result["use_case"], "")
        self.assertEqual(result["next_step"]["target_url"], "https://www.oesterreich.gv.at")
        self.assertTrue(result["next_step"]["quest_available"])
        self.assertEqual(result["sources"][0]["retrieved_at"], "2026-12-18")
        self.assertEqual(result["confidence"], 1)

    def test_server_mock_vignette_shape(self) -> None:
        from server import ask_grok
        import os

        os.environ["RETRIEVAL_MOCK"] = "1"
        body = ask_grok("I'm driving to Italy. Do I need a vignette?", "en")
        json.dumps(body)
        self.assertEqual(body["use_case"], "vignette")
        self.assertTrue(body["next_step"]["quest_available"])
        self.assertEqual(
            body["next_step"]["target_url"],
            "https://shop.asfinag.at/de/fahrzeugtypauswahl/",
        )


if __name__ == "__main__":
    unittest.main()
