"""Checks for the demo and prepares a local Agents Playground checkout.

The playground only calls our worker when the join token names `nukemars`.
Its first render used to drop that name, so Connect opened an empty room.
"""

from __future__ import annotations

import html
import os
import re
import sys
import urllib.error
import urllib.request
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
REQUIRED_ENV = (
    "MAZED_API_KEY",
    "LIVEKIT_URL",
    "LIVEKIT_API_KEY",
    "LIVEKIT_API_SECRET",
)

DEFAULT_AGENT_NAME = "nukemars"
_AGENT_NAME_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$")

# Chrome matches this as a case-sensitive substring of the tab title.
# It must not also match the playground tab, or the wrong tab is shared.
_PLAYGROUND_TITLES = (
    "f* with bureaucracy",
    "Agents Playground",
    "LiveKit Agents Playground",
)
_TITLE_TOKEN = re.compile(r"[A-Za-z0-9][A-Za-z0-9._-]{3,}")


def _env_values() -> dict[str, str]:
    values: dict[str, str] = {}
    env_path = ROOT / ".env"
    if not env_path.is_file():
        raise SystemExit("Die Datei .env im Repo-Root fehlt. Vorlage: .env.example")
    for line in env_path.read_text().splitlines():
        raw = line.split("#", 1)[0].strip()
        if not raw or "=" not in raw:
            continue
        key, value = raw.split("=", 1)
        values[key.strip()] = value.strip().strip('"').strip("'")
    return values


def check_env() -> None:
    values = _env_values()
    missing = [key for key in REQUIRED_ENV if not values.get(key)]
    if missing:
        raise SystemExit(
            "In .env fehlen Werte: " + ", ".join(missing) + ". Nichts davon ins Repo schreiben."
        )


def _replace_once(path: Path, old: str, new: str, marker: str) -> None:
    text = path.read_text()
    if marker in text:
        return
    if old not in text:
        raise SystemExit(f"Playground-Datei hat sich geändert, Patch passt nicht: {path}")
    path.write_text(text.replace(old, new, 1))


def resolve_agent_name() -> str:
    candidate = os.environ.get("NUKEMARS_AGENT_NAME", "").strip()
    if _AGENT_NAME_RE.fullmatch(candidate):
        return candidate
    return DEFAULT_AGENT_NAME


def _write_env_local(playground: Path, values: dict[str, str]) -> None:
    agent_name = resolve_agent_name()
    config = f"""title: 'f* with bureaucracy'
description: 'Help through a boring, complicated government website. English only.'
video_fit: 'contain'
settings:
  editable: true
  theme_color: 'cyan'
  chat: true
  agent: {agent_name}
  inputs:
    mic: true
    camera: false
    screen: true
  outputs:
    audio: true
    video: true
"""
    contents = (
        f"LIVEKIT_API_KEY={values['LIVEKIT_API_KEY']}\n"
        f"LIVEKIT_API_SECRET={values['LIVEKIT_API_SECRET']}\n"
        f"NEXT_PUBLIC_LIVEKIT_URL={values['LIVEKIT_URL']}\n"
        f'NEXT_PUBLIC_APP_CONFIG="{config}"\n'
    )
    (playground / ".env.local").write_text(contents)


def _patch_playground(playground: Path) -> None:
    config_hook = playground / "src/hooks/useConfig.tsx"
    playground_view = playground / "src/components/playground/Playground.tsx"
    index_page = playground / "src/pages/index.tsx"
    _replace_once(
        config_hook,
        "  const [config, _setConfig] = useState<AppConfig>(defaultConfig);",
        (
            "  const [config, _setConfig] = useState<AppConfig>(appConfig);"
            " // nukemars: keep env agent on first paint"
        ),
        "nukemars: keep env agent on first paint",
    )
    _replace_once(
        config_hook,
        """    const cookieSettigs = await getSettingsFromCookies();
    const urlSettings = getSettingsFromUrl();
    if (!cookieSettigs) {""",
        """    const cookieSettigs = await getSettingsFromCookies();
    const urlSettings = getSettingsFromUrl();
    // nukemars: url agent wins over a cookie saved before the name was set
    if (urlSettings?.agent) {
      const merged = {
        ...(cookieSettigs ?? appConfigFromSettings.settings),
        ...urlSettings,
        agent: urlSettings.agent,
      };
      setCookieSettings(merged);
      appConfigFromSettings.settings = merged;
      return { ...appConfigFromSettings };
    }
    if (!cookieSettigs) {""",
        "nukemars: url agent wins",
    )
    _replace_once(
        playground_view,
        """      return opts;
    });

  // Store attributes as an array with stable IDs to prevent disappearing while editing""",
        """      return opts;
    });

  // nukemars: the agent name often arrives after the first render
  useEffect(() => {
    const agentName = initialAgentOptions?.agentName;
    if (!agentName) {
      return;
    }
    setTokenFetchOptions((prev) =>
      prev.agentName === agentName ? prev : { ...prev, agentName },
    );
  }, [initialAgentOptions?.agentName]);

  // Store attributes as an array with stable IDs to prevent disappearing while editing""",
        "nukemars: the agent name often arrives after the first render",
    )
    _replace_once(
        playground_view,
        """  useEffect(() => {
    if (autoConnect && !hasConnected) {
      startSession();
    }
  }, [autoConnect, hasConnected, startSession]);""",
        """  // nukemars: wait until agentName is set before auto-connecting
  useEffect(() => {
    if (autoConnect && !hasConnected && tokenFetchOptions.agentName) {
      startSession();
    }
  }, [autoConnect, hasConnected, startSession, tokenFetchOptions.agentName]);""",
        "nukemars: wait until agentName is set before auto-connecting",
    )
    _replace_once(
        playground_view,
        """      session.room.localParticipant.setMicrophoneEnabled(
        config.settings.inputs.mic,
      );
    }
  }, [
    config.settings.inputs.camera,
    config.settings.inputs.mic,
    session.room.localParticipant,""",
        """      session.room.localParticipant.setMicrophoneEnabled(
        config.settings.inputs.mic,
      );
      // nukemars: start the tab share on connect. The demo Chrome accepts it
      // without a click and picks the shop tab by title.
      if (config.settings.inputs.screen) {
        session.room.localParticipant.setScreenShareEnabled(true).catch((error) => {
          console.warn("nukemars: tab share did not start", error);
        });
      }
    }
  }, [
    config.settings.inputs.camera,
    config.settings.inputs.mic,
    config.settings.inputs.screen,
    session.room.localParticipant,""",
        "nukemars: start the tab share on connect",
    )
    _replace_once(
        index_page,
        'import { useState } from "react";',
        'import { useEffect, useState } from "react"; // nukemars: autoconnect from url',
        "nukemars: autoconnect from url",
    )
    _replace_once(
        index_page,
        "  const [autoConnect, setAutoConnect] = useState(false);",
        """  const [autoConnect, setAutoConnect] = useState(false);

  // nukemars: honor autoconnect=1 in hash or query params
  useEffect(() => {
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const searchParams = new URLSearchParams(window.location.search);
    if (hashParams.get("autoconnect") === "1" || searchParams.get("autoconnect") === "1") {
      setAutoConnect(true);
    }
  }, []);""",
        "nukemars: honor autoconnect=1 in hash or query params",
    )


def capture_title_hint(page_title: str, page_url: str) -> str:
    """Substring Chrome can use to auto-share this tab and not the playground.

    The shop title is branded ASFINAG in capitals. Chrome's match is
    case-sensitive, so the hostname "asfinag" would not hit that tab.
    """
    host = (urlparse(page_url).hostname or "").lower()
    if host == "asfinag.at" or host.endswith(".asfinag.at"):
        return "ASFINAG"

    title = re.sub(r"\s+", " ", page_title).strip()
    tokens = sorted(_TITLE_TOKEN.findall(title), key=len, reverse=True)
    for token in tokens:
        if any(token in playground_title for playground_title in _PLAYGROUND_TITLES):
            continue
        return token

    label = host.removeprefix("www.").split(".")[0]
    if re.fullmatch(r"[a-z0-9-]{4,}", label):
        return label
    return "browser-tab"


def fetch_capture_title(page_url: str, timeout_seconds: float = 8.0) -> str:
    """Read the page title, then turn it into a Chrome tab-match hint."""
    # Avoid a live network fetch for the ASFINAG shop where the hint is fixed.
    host = (urlparse(page_url).hostname or "").lower()
    if host == "asfinag.at" or host.endswith(".asfinag.at"):
        return "ASFINAG"

    title = ""
    try:
        request = urllib.request.Request(
            page_url,
            headers={"User-Agent": "nukemars-demo"},
        )
        with urllib.request.urlopen(request, timeout=timeout_seconds) as response:
            raw = response.read(200_000)
        text = raw.decode("utf-8", errors="replace")
        match = re.search(r"<title[^>]*>(.*?)</title>", text, flags=re.IGNORECASE | re.DOTALL)
        if match:
            title = html.unescape(re.sub(r"\s+", " ", match.group(1)).strip())
    except (OSError, urllib.error.URLError, TimeoutError, ValueError):
        title = ""
    return capture_title_hint(title, page_url)


def prepare_playground(playground: Path) -> None:
    if not (playground / "package.json").is_file():
        raise SystemExit(f"Kein Agents-Playground-Checkout: {playground}")
    _write_env_local(playground, _env_values())
    _patch_playground(playground)


def main() -> None:
    if len(sys.argv) < 2:
        raise SystemExit(
            "Aufruf: demo_support.py check-env | prepare-playground <pfad> | capture-title <url>"
        )
    command = sys.argv[1]
    if command == "check-env":
        check_env()
        return
    if command == "capture-title":
        if len(sys.argv) != 3:
            raise SystemExit("capture-title braucht die URL")
        sys.stdout.write(fetch_capture_title(sys.argv[2]))
        return
    if command == "prepare-playground":
        if len(sys.argv) != 3:
            raise SystemExit("prepare-playground braucht den Checkout-Pfad")
        prepare_playground(Path(sys.argv[2]))
        return
    raise SystemExit(f"Unbekannter Befehl: {command}")


if __name__ == "__main__":
    main()
