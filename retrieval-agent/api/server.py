"""POST /ask for the start page.

This is the first retrieval slice: Grok searches the web and the reply is
shaped to docs/api-contracts.md. A fixed source index can replace the search
call later. The API key stays in the repo-root .env and never goes to the browser.
"""

from __future__ import annotations

import json
import os
import ssl
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

try:
    import certifi
except ImportError:  # pragma: no cover - fallback for a Python without certifi
    certifi = None

from contract import (
    citation_urls,
    extract_output_text,
    no_source_message,
    parse_model_json,
    to_ask_response,
)

ROOT_ENV = Path(__file__).resolve().parents[2] / ".env"
MAX_QUESTION = 2000
TIMEOUT_SECONDS = 110


def _ssl_context() -> ssl.SSLContext:
    if certifi is not None:
        return ssl.create_default_context(cafile=certifi.where())
    return ssl.create_default_context()


def load_env(path: Path) -> None:
    if not path.exists():
        return
    for raw_line in path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip().strip('"').strip("'")
        if " #" in value:
            value = value.split(" #", 1)[0].strip()
        if key and key not in os.environ and value and not value.startswith("#"):
            os.environ[key] = value


SYSTEM_PROMPT = """You answer questions about getting something done in Austria.
Search the web and prefer official pages. NukeMars is an independent project, not a government site.
Reply with one JSON object only, in language {language}, no markdown fence:
{{
  "answer": "short plain-language answer",
  "sources": [{{"title": "", "url": "https://...", "excerpt": "", "retrieved_at": "YYYY-MM-DD"}}],
  "use_case": "short-slug-or-empty",
  "next_step": {{
    "label": "Open ASFINAG",
    "target_url": "https://shop.asfinag.at/de/fahrzeugtypauswahl/",
    "requires_id_austria": false,
    "quest_available": true
  }},
  "confidence": 0.0
}}
Rules:
- Every fact in answer needs a source. If you find none, sources is [], next_step is null, confidence is 0, and answer is exactly {fallback}.
- Do not invent fees or deadlines. Name the source date when you state one.
- next_step.target_url stays the ASFINAG shop link above. label is "Open ASFINAG".
- Never ask for a plate number, email, password, or payment details.
- No legal advice.
"""


def build_prompt(language: str) -> str:
    return SYSTEM_PROMPT.format(
        language=language,
        fallback=json.dumps(no_source_message(language), ensure_ascii=False),
    )


def ask_grok(question: str, language: str) -> dict:
    if os.environ.get("RETRIEVAL_MOCK") == "1":
        return _mock_answer(question, language)

    api_key = os.environ.get("LLM_RETRIEVAL_KEY", "").strip()
    if not api_key:
        raise RuntimeError("LLM_RETRIEVAL_KEY is not set. Add it to the repo-root .env.")

    base = os.environ.get("LLM_RETRIEVAL_URL", "").strip() or "https://api.grok.com/v1"
    base = base.rstrip("/")
    endpoint = base if base.endswith("/responses") else f"{base}/responses"
    model = os.environ.get("LLM_RETRIEVAL_MODEL", "").strip() or "grok-4.7"
    body = {
        "model": model,
        "input": [
            {"role": "system", "content": build_prompt(language)},
            {"role": "user", "content": question},
        ],
        "tools": [
            {
                "type": "web_search",
                "user_location": {
                    "type": "approximate",
                    "country": "AT",
                    "timezone": "Europe/Vienna",
                },
            }
        ],
    }
    request = Request(
        endpoint,
        data=json.dumps(body).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    try:
        with urlopen(request, timeout=TIMEOUT_SECONDS, context=_ssl_context()) as response:
            payload = json.loads(response.read().decode("utf-8"))
    except HTTPError as error:
        detail = error.read().decode("utf-8", errors="replace")[:500]
        raise RuntimeError(f"Grok request failed ({error.code}). {detail}") from error
    except (URLError, TimeoutError) as error:
        reason = getattr(error, "reason", error)
        raise RuntimeError(f"Grok request failed. {reason}") from error

    text = extract_output_text(payload)
    try:
        model_json = parse_model_json(text)
    except (ValueError, json.JSONDecodeError) as error:
        raise RuntimeError("Grok replied without the expected JSON object.") from error
    result = to_ask_response(
        model_json,
        language=language,
        extra_urls=citation_urls(payload),
    )
    return result


def _mock_answer(question: str, language: str) -> dict:
    """Fixed vignette reply for local UI checks. Not used unless RETRIEVAL_MOCK=1."""
    text = question.lower()
    if not any(word in text for word in ("vignette", "vignett", "maut", "highway", "autobahn")):
        return {
            "answer": no_source_message(language),
            "sources": [],
            "use_case": "",
            "next_step": None,
            "confidence": 0,
        }
    english = language.lower().startswith("en")
    if english:
        answer = (
            "For motorways and expressways in Austria you need a vignette. "
            "From the 2027 vignette year it is digital only. "
            "You can buy it in the official shop. A 1-day or 10-day vignette fits a trip in the next few days. "
            "A 2-month or annual vignette bought online starts at least 18 days later. "
            "You place the order yourself. This guide stops before the paid order button."
        )
    else:
        answer = (
            "Für Autobahnen und Schnellstraßen brauchst du eine Vignette. "
            "Ab dem Vignettenjahr 2027 gibt es sie nur noch digital. "
            "Du kannst sie im offiziellen Shop kaufen. Für eine Reise in den nächsten Tagen passt die 1-Tages- oder 10-Tages-Vignette. "
            "Eine 2-Monats- oder Jahresvignette gilt online gekauft frühestens 18 Tage später. "
            "Bestellen tust du selbst. Dieser Guide hört vor dem Button Zahlungspflichtig bestellen auf."
        )
    return {
        "answer": answer,
        "sources": [
            {
                "title": "Vignette für Fahrzeuge bis 3,5 t",
                "url": "https://www.oesterreich.gv.at/themen/mobilitaet/kfz/10/Vignette-und-Maut/Vignette-fuer-Fahrzeuge-bis-3,5-t.html",
                "excerpt": "From the 2027 vignette year, only the digital vignette remains.",
                "retrieved_at": "2026-01-01",
            }
        ],
        "use_case": "vignette",
        "next_step": {
            "label": "Start quest",
            "target_url": "https://shop.asfinag.at/de/fahrzeugtypauswahl/",
            "requires_id_austria": False,
            "quest_available": True,
        },
        "confidence": 0.7,
    }


class AskHandler(BaseHTTPRequestHandler):
    server_version = "nukemars-retrieval/0.1"

    def do_GET(self) -> None:  # noqa: N802
        if self.path.rstrip("/") == "/health":
            self._send(200, {"ok": True})
            return
        self._send(404, {"error": "Not found"})

    def do_POST(self) -> None:  # noqa: N802
        if self.path.rstrip("/") != "/ask":
            self._send(404, {"error": "Not found"})
            return
        length = int(self.headers.get("Content-Length", "0") or "0")
        if length > 20_000:
            self._send(413, {"error": "Request is too large."})
            return
        try:
            raw = json.loads(self.rfile.read(length).decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError):
            self._send(400, {"error": "Send a JSON object."})
            return
        question = raw.get("question") if isinstance(raw, dict) else None
        language = raw.get("language") if isinstance(raw, dict) else None
        if not isinstance(question, str) or not question.strip():
            self._send(400, {"error": "question is required."})
            return
        if len(question) > MAX_QUESTION:
            self._send(400, {"error": "question is too long."})
            return
        if not isinstance(language, str) or not language.strip():
            language = "de"
        try:
            body = ask_grok(question.strip(), language.strip()[:12])
        except RuntimeError as error:
            self._send(503, {"error": str(error)})
            return
        self._send(200, body)

    def log_message(self, fmt: str, *args: object) -> None:
        sys.stderr.write("%s %s\n" % (self.address_string(), fmt % args))

    def _send(self, status: int, body: dict) -> None:
        encoded = json.dumps(body, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(encoded)))
        self.end_headers()
        self.wfile.write(encoded)


def main() -> None:
    load_env(ROOT_ENV)
    port = int(os.environ.get("RETRIEVAL_PORT", "8000"))
    server = ThreadingHTTPServer(("127.0.0.1", port), AskHandler)
    print(f"Retrieval agent on http://127.0.0.1:{port}", flush=True)
    server.serve_forever()


if __name__ == "__main__":
    main()
