"""Turn a Grok web-search reply into the POST /ask contract."""

from __future__ import annotations

import json
import re
from typing import Any
from urllib.parse import urlparse

NO_SOURCE_DE = "Dazu habe ich keine verlässliche Quelle gefunden."
NO_SOURCE_EN = "I could not find a reliable source for that."

_SLUG = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")


def no_source_message(language: str) -> str:
    if language.lower().startswith("en"):
        return NO_SOURCE_EN
    return NO_SOURCE_DE


def https_url(value: Any) -> str | None:
    if not isinstance(value, str):
        return None
    candidate = value.strip()
    parsed = urlparse(candidate)
    if parsed.scheme not in {"http", "https"} or not parsed.netloc:
        return None
    if any(char in candidate for char in (" ", "\n", "\r", "\t")):
        return None
    return candidate


def extract_output_text(payload: dict[str, Any]) -> str:
    chunks: list[str] = []
    for item in payload.get("output") or []:
        if not isinstance(item, dict) or item.get("type") != "message":
            continue
        for block in item.get("content") or []:
            if not isinstance(block, dict):
                continue
            text = block.get("text")
            if isinstance(text, str) and block.get("type") in {"output_text", "text"}:
                chunks.append(text)
    if chunks:
        return "\n".join(chunks)
    output_text = payload.get("output_text")
    if isinstance(output_text, str):
        return output_text
    return ""


def citation_urls(payload: dict[str, Any]) -> list[str]:
    found: list[str] = []
    raw = payload.get("citations")
    if not isinstance(raw, list):
        return found
    for item in raw:
        url = https_url(item if isinstance(item, str) else _citation_url(item))
        if url and url not in found:
            found.append(url)
    return found


def _citation_url(item: Any) -> Any:
    if isinstance(item, dict):
        return item.get("url")
    return None


def parse_model_json(text: str) -> dict[str, Any]:
    cleaned = text.strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
        cleaned = re.sub(r"\s*```$", "", cleaned)
    try:
        value = json.loads(cleaned)
    except json.JSONDecodeError:
        start = cleaned.find("{")
        end = cleaned.rfind("}")
        if start < 0 or end <= start:
            raise ValueError("model reply did not contain a JSON object") from None
        value = json.loads(cleaned[start : end + 1])
    if not isinstance(value, dict):
        raise ValueError("model reply JSON was not an object")
    return value


def to_ask_response(
    model_json: dict[str, Any],
    *,
    language: str,
    extra_urls: list[str] | None = None,
) -> dict[str, Any]:
    sources = _sources(model_json.get("sources"), extra_urls or [])
    use_case = _use_case(model_json.get("use_case"))
    next_step = _next_step(model_json.get("next_step"))
    answer = model_json.get("answer") if isinstance(model_json.get("answer"), str) else ""
    answer = answer.strip()
    confidence = _confidence(model_json.get("confidence"))

    if not sources:
        next_step = None
        confidence = 0
        if not _is_clarifying_question(answer):
            answer = no_source_message(language)
    elif not answer:
        answer = no_source_message(language)
        sources = []
        next_step = None
        confidence = 0

    return {
        "answer": answer,
        "sources": sources,
        "use_case": use_case,
        "next_step": next_step,
        "confidence": confidence if sources else 0,
    }


def _is_clarifying_question(answer: str) -> bool:
    return bool(answer) and "?" in answer and len(answer) <= 500 and "€" not in answer


def _sources(raw: Any, extra_urls: list[str]) -> list[dict[str, str]]:
    sources: list[dict[str, str]] = []
    seen: set[str] = set()
    if isinstance(raw, list):
        for item in raw:
            if not isinstance(item, dict):
                continue
            url = https_url(item.get("url"))
            if not url or url in seen:
                continue
            title = item.get("title") if isinstance(item.get("title"), str) else ""
            excerpt = item.get("excerpt") if isinstance(item.get("excerpt"), str) else ""
            source = {
                "title": title.strip() or _hostname(url),
                "url": url,
                "excerpt": excerpt.strip(),
            }
            retrieved_at = _retrieved_at(item.get("retrieved_at"))
            if retrieved_at:
                source["retrieved_at"] = retrieved_at
            sources.append(source)
            seen.add(url)
    for url in extra_urls:
        if url in seen:
            continue
        sources.append({"title": _hostname(url), "url": url, "excerpt": ""})
        seen.add(url)
    return sources[:8]


def _next_step(raw: Any) -> dict[str, Any] | None:
    if not isinstance(raw, dict):
        return None
    url = https_url(raw.get("target_url"))
    if not url:
        return None
    label = raw.get("label") if isinstance(raw.get("label"), str) else ""
    label = label.strip() or "Start quest"
    return {
        "label": label[:80],
        "target_url": url,
        "requires_id_austria": bool(raw.get("requires_id_austria")),
        "quest_available": bool(raw.get("quest_available")),
    }


def _use_case(value: Any) -> str:
    if not isinstance(value, str):
        return ""
    slug = value.strip().lower()
    if _SLUG.fullmatch(slug) and len(slug) <= 40:
        return slug
    return ""


def _confidence(value: Any) -> float:
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        return 0
    return max(0.0, min(1.0, float(value)))


def _hostname(url: str) -> str:
    return urlparse(url).netloc or url


def _retrieved_at(value: Any) -> str:
    if isinstance(value, str) and re.fullmatch(r"\d{4}-\d{2}-\d{2}", value.strip()):
        return value.strip()
    return ""
