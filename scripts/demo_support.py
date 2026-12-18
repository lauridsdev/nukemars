"""Checks for the demo and prepares a local Agents Playground checkout.

The playground only calls our worker when the join token names `nukemars`.
Its first render used to drop that name, so Connect opened an empty room.
"""

from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REQUIRED_ENV = (
    "MAZED_API_KEY",
    "LIVEKIT_URL",
    "LIVEKIT_API_KEY",
    "LIVEKIT_API_SECRET",
)

AGENT_NAME = "nukemars"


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


def _write_env_local(playground: Path, values: dict[str, str]) -> None:
    config = f"""title: 'f* with bureaucracy'
description: 'Help through a boring, complicated government website. English only.'
video_fit: 'contain'
settings:
  editable: true
  theme_color: 'cyan'
  chat: true
  agent: {AGENT_NAME}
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


def prepare_playground(playground: Path) -> None:
    if not (playground / "package.json").is_file():
        raise SystemExit(f"Kein Agents-Playground-Checkout: {playground}")
    _write_env_local(playground, _env_values())
    _patch_playground(playground)


def main() -> None:
    if len(sys.argv) < 2:
        raise SystemExit("Aufruf: demo_support.py check-env | prepare-playground <pfad>")
    command = sys.argv[1]
    if command == "check-env":
        check_env()
        return
    if command == "prepare-playground":
        if len(sys.argv) != 3:
            raise SystemExit("prepare-playground braucht den Checkout-Pfad")
        prepare_playground(Path(sys.argv[2]))
        return
    raise SystemExit(f"Unbekannter Befehl: {command}")


if __name__ == "__main__":
    main()
