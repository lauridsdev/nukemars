#!/usr/bin/env bash
# Start the Percept-1 worker and a playground that dispatches the agent nukemars.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DEMO="$ROOT/.demo"
PLAYGROUND="$DEMO/agents-playground"
# Isolate local demo sessions per user so another worker registered as
# `nukemars` on the shared LiveKit Cloud project cannot hijack this room.
if [[ -z "${NUKEMARS_AGENT_NAME:-}" ]]; then
  local_user="$(printf '%s' "${USER:-local}" | tr '[:upper:]' '[:lower:]' | tr -cd 'a-z0-9_-')"
  NUKEMARS_AGENT_NAME="nukemars-${local_user:-local}"
fi
export NUKEMARS_AGENT_NAME
PLAYGROUND_URL="http://127.0.0.1:3000/#agent=${NUKEMARS_AGENT_NAME}&autoconnect=1&mic=1&screen=1&audio=1&video=1&chat=1"
FRONTEND="$ROOT/frontend"
FRONTEND_URL="http://127.0.0.1:3001"
FALLBACK_URL="https://shop.asfinag.at/"
TARGET_URL="$FALLBACK_URL"
CHROME_PROFILE="$DEMO/chrome-profile"
started_bridge=0
started_worker=0
started_playground=0
started_frontend=0
started_chrome=0

usage() {
  cat <<EOF
Usage: ./scripts/demo.sh [URL]
       ./scripts/demo.sh --url URL

Startet Overlay-Bridge, LiveKit-Worker, Playground und die Seite, die der
Agent sehen soll. Ohne URL wird ${FALLBACK_URL} geöffnet.
Ein eigenes Chrome-Fenster gibt diesen Tab automatisch an den Playground weiter.
Der Worker liest die Adresse aus NUKEMARS_TARGET_URL.
Die Instructions bleiben die Quest Digitale Vignette.
EOF
}

seen_url=0
while [[ $# -gt 0 ]]; do
  case "$1" in
    -h|--help)
      usage
      exit 0
      ;;
    --url)
      if [[ $# -lt 2 || -z "${2:-}" ]]; then
        echo "Bei --url fehlt die Adresse."
        exit 1
      fi
      if [[ "$seen_url" == 1 ]]; then
        echo "Nur eine URL ist erlaubt."
        exit 1
      fi
      TARGET_URL="$2"
      seen_url=1
      shift 2
      ;;
    --url=*)
      if [[ "$seen_url" == 1 ]]; then
        echo "Nur eine URL ist erlaubt."
        exit 1
      fi
      TARGET_URL="${1#--url=}"
      seen_url=1
      shift
      ;;
    http://*|https://*)
      if [[ "$seen_url" == 1 ]]; then
        echo "Nur eine URL ist erlaubt."
        exit 1
      fi
      TARGET_URL="$1"
      seen_url=1
      shift
      ;;
    *)
      echo "Unbekanntes Argument: $1"
      echo "Erwartet wird eine http(s)-URL oder --url."
      exit 1
      ;;
  esac
done

if [[ -z "$TARGET_URL" || ! "$TARGET_URL" =~ ^https?:// ]]; then
  echo "Die URL muss mit http:// oder https:// beginnen."
  exit 1
fi

# The worker reads this when it imports the guide. A worker that is already
# running keeps the URL from its own start.
export NUKEMARS_TARGET_URL="$TARGET_URL"

cleanup() {
  if [[ "$started_frontend" == 1 && -f "$DEMO/frontend.pid" ]]; then
    kill "$(cat "$DEMO/frontend.pid")" >/dev/null 2>&1 || true
  fi
  if [[ "$started_playground" == 1 && -f "$DEMO/playground.pid" ]]; then
    kill "$(cat "$DEMO/playground.pid")" >/dev/null 2>&1 || true
  fi
  if [[ "$started_worker" == 1 && -f "$DEMO/worker.pid" ]]; then
    kill "$(cat "$DEMO/worker.pid")" >/dev/null 2>&1 || true
  fi
  if [[ "$started_bridge" == 1 && -f "$DEMO/bridge.pid" ]]; then
    kill "$(cat "$DEMO/bridge.pid")" >/dev/null 2>&1 || true
  fi
  if [[ "$started_chrome" == 1 ]]; then
    # Only the demo profile. The personal Chrome window stays open.
    pkill -f "${CHROME_PROFILE//./\\.}" >/dev/null 2>&1 || true
  fi
}

open_demo_browser() {
  local title_hint="" chrome_bin="" candidate=""
  title_hint="$(python3 "$ROOT/scripts/demo_support.py" capture-title "$TARGET_URL")"
  for candidate in \
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
    "/Applications/Chromium.app/Contents/MacOS/Chromium" \
    "/Applications/Google Chrome Canary.app/Contents/MacOS/Google Chrome Canary"
  do
    if [[ -x "$candidate" ]]; then
      chrome_bin="$candidate"
      break
    fi
  done

  if [[ -z "$chrome_bin" ]]; then
    echo "Google Chrome fehlt. Der Tab kann nicht automatisch geteilt werden."
    if command -v open >/dev/null 2>&1; then
      if [[ "$seen_url" == 0 && -f "$FRONTEND/package.json" ]]; then
        open "$FRONTEND_URL" || true
      else
        open "$PLAYGROUND_URL" || true
        open "$TARGET_URL" || true
      fi
    fi
    return
  fi

  mkdir -p "$CHROME_PROFILE"
  if pgrep -f "${CHROME_PROFILE//./\\.}" >/dev/null 2>&1; then
    pkill -f "${CHROME_PROFILE//./\\.}" >/dev/null 2>&1 || true
    sleep 0.5
  fi

  # Chrome caches an unpacked MV3 service worker across restarts as long as
  # manifest.json keeps the same version. Clearing only the demo profile's SW
  # folder forces Chromium's VerifyRegistration to reload service-worker.js
  # from disk without touching Secure Preferences, cookies, or mic grants.
  rm -rf "$CHROME_PROFILE/Default/Service Worker"

  echo "Starte Chrome. Der Tab mit „${title_hint}“ im Titel wird automatisch geteilt."
  # A normal page cannot share itself. This switch accepts the matching tab
  # when the playground calls getDisplayMedia. It only applies to the Chrome
  # process that was started with it, so the demo uses its own profile.
  if [[ "$seen_url" == 0 && -f "$FRONTEND/package.json" ]]; then
    "$chrome_bin" \
      --user-data-dir="$CHROME_PROFILE" \
      --no-first-run \
      --no-default-browser-check \
      --disable-sync \
      --new-window \
      --disable-features=DisableLoadExtensionCommandLineSwitch,GetDisplayMediaRequiresUserActivation \
      --load-extension="$ROOT/chrome-extension" \
      --auto-select-tab-capture-source-by-title="$title_hint" \
      "$FRONTEND_URL" \
      >/dev/null 2>&1 &
    started_chrome=1
    return
  fi

  "$chrome_bin" \
    --user-data-dir="$CHROME_PROFILE" \
    --no-first-run \
    --no-default-browser-check \
    --disable-sync \
    --new-window \
    --disable-features=DisableLoadExtensionCommandLineSwitch,GetDisplayMediaRequiresUserActivation \
    --load-extension="$ROOT/chrome-extension" \
    --auto-select-tab-capture-source-by-title="$title_hint" \
    "$TARGET_URL" \
    >/dev/null 2>&1 &
  started_chrome=1

  # The shop tab needs its title before the playground asks to share.
  sleep 1.5

  "$chrome_bin" \
    --user-data-dir="$CHROME_PROFILE" \
    "$PLAYGROUND_URL" \
    >/dev/null 2>&1 &
}
trap cleanup EXIT INT TERM

for cmd in uv pnpm node git python3; do
  if ! command -v "$cmd" >/dev/null 2>&1; then
    echo "Fehlt: $cmd"
    exit 1
  fi
done

python3 "$ROOT/scripts/demo_support.py" check-env
mkdir -p "$DEMO"

# Sync Python dependencies once only when the virtualenv is missing or stale.
VENV_STAMP="$ROOT/livekit-agent/.venv/.nukemars-synced"
if [[ ! -f "$VENV_STAMP" || "$ROOT/livekit-agent/uv.lock" -nt "$VENV_STAMP" || "$ROOT/livekit-agent/pyproject.toml" -nt "$VENV_STAMP" ]]; then
  echo "Synchronisiere Python-Umgebung …"
  (cd "$ROOT/livekit-agent" && uv sync --quiet)
  touch "$VENV_STAMP"
fi

if [[ ! -f "$PLAYGROUND/package.json" ]]; then
  echo "Lade Agents Playground …"
  git clone --depth 1 https://github.com/livekit/agents-playground.git "$PLAYGROUND"
fi
python3 "$ROOT/scripts/demo_support.py" prepare-playground "$PLAYGROUND"

if [[ ! -d "$PLAYGROUND/node_modules" ]]; then
  echo "Installiere Playground-Abhängigkeiten …"
  (cd "$PLAYGROUND" && pnpm install)
fi

if [[ "$seen_url" == 0 && -f "$FRONTEND/package.json" && ! -d "$FRONTEND/node_modules" ]]; then
  echo "Installiere Frontend-Abhängigkeiten …"
  (cd "$FRONTEND" && npm install --no-audit --no-fund)
fi

# Start bridge, worker, playground, and frontend in parallel so startup takes a few seconds.
if curl -sf -o /dev/null "http://127.0.0.1:8765/health"; then
  echo "Overlay-Bridge läuft schon auf http://127.0.0.1:8765."
else
  echo "Starte Overlay-Bridge. Log: $DEMO/bridge.log"
  (
    cd "$ROOT/livekit-agent"
    exec uv run --no-sync python -m nukemars_agent.overlay_bridge
  ) >"$DEMO/bridge.log" 2>&1 &
  echo $! >"$DEMO/bridge.pid"
  started_bridge=1
fi

if pgrep -f "agent.py dev" >/dev/null 2>&1; then
  echo "Worker läuft schon. Es bleibt bei diesem Prozess."
  echo "Die URL gilt erst nach einem Neustart des Workers: $TARGET_URL"
else
  echo "Starte Worker (${NUKEMARS_AGENT_NAME}). Log: $DEMO/worker.log"
  (
    cd "$ROOT/livekit-agent"
    exec uv run --no-sync agent.py dev
  ) >"$DEMO/worker.log" 2>&1 &
  echo $! >"$DEMO/worker.pid"
  started_worker=1
fi

if command -v lsof >/dev/null 2>&1 && lsof -nP -iTCP:3000 -sTCP:LISTEN >/dev/null 2>&1; then
  echo "Port 3000 ist schon belegt. Diesen Playground beenden und ./scripts/demo.sh noch einmal starten,"
  echo "damit Agent name ${NUKEMARS_AGENT_NAME} schon eingetragen ist."
else
  echo "Starte Playground. Log: $DEMO/playground.log"
  (cd "$PLAYGROUND" && exec pnpm dev --port 3000) >"$DEMO/playground.log" 2>&1 &
  echo $! >"$DEMO/playground.pid"
  started_playground=1
fi

if [[ "$seen_url" == 0 && -f "$FRONTEND/package.json" ]]; then
  if command -v lsof >/dev/null 2>&1 && lsof -nP -iTCP:3001 -sTCP:LISTEN >/dev/null 2>&1; then
    echo "Frontend läuft schon auf $FRONTEND_URL."
  else
    echo "Starte Frontend. Log: $DEMO/frontend.log"
    (cd "$FRONTEND" && exec ./node_modules/.bin/next dev --port 3001) >"$DEMO/frontend.log" 2>&1 &
    echo $! >"$DEMO/frontend.pid"
    started_frontend=1
  fi
fi

if [[ "$started_bridge" == 1 ]]; then
  ready=0
  for _ in $(seq 1 100); do
    if curl -sf -o /dev/null "http://127.0.0.1:8765/health"; then
      ready=1
      break
    fi
    if ! kill -0 "$(cat "$DEMO/bridge.pid")" >/dev/null 2>&1; then
      echo "Overlay-Bridge ist abgebrochen. Letzte Zeilen:"
      tail -n 40 "$DEMO/bridge.log"
      exit 1
    fi
    sleep 0.2
  done
  if [[ "$ready" != 1 ]]; then
    echo "Overlay-Bridge antwortet nicht. Letzte Zeilen:"
    tail -n 40 "$DEMO/bridge.log"
    exit 1
  fi
fi

if [[ "$started_worker" == 1 ]]; then
  ready=0
  for _ in $(seq 1 300); do
    if grep -q "registered worker" "$DEMO/worker.log"; then
      ready=1
      break
    fi
    if ! kill -0 "$(cat "$DEMO/worker.pid")" >/dev/null 2>&1; then
      echo "Worker ist abgebrochen. Letzte Zeilen:"
      tail -n 40 "$DEMO/worker.log"
      exit 1
    fi
    sleep 0.2
  done
  if [[ "$ready" != 1 ]]; then
    echo "Worker hat sich nicht angemeldet. Letzte Zeilen:"
    tail -n 40 "$DEMO/worker.log"
    exit 1
  fi
fi

if [[ "$started_playground" == 1 ]]; then
  ready=0
  for _ in $(seq 1 300); do
    if curl -sf -o /dev/null "http://127.0.0.1:3000/"; then
      ready=1
      break
    fi
    if ! kill -0 "$(cat "$DEMO/playground.pid")" >/dev/null 2>&1; then
      echo "Playground ist abgebrochen. Letzte Zeilen:"
      tail -n 40 "$DEMO/playground.log"
      exit 1
    fi
    sleep 0.2
  done
  if [[ "$ready" != 1 ]]; then
    echo "Playground antwortet nicht. Letzte Zeilen:"
    tail -n 40 "$DEMO/playground.log"
    exit 1
  fi
fi

if [[ "$started_frontend" == 1 ]]; then
  ready=0
  for _ in $(seq 1 300); do
    if curl -sf -o /dev/null "$FRONTEND_URL/"; then
      ready=1
      break
    fi
    if ! kill -0 "$(cat "$DEMO/frontend.pid")" >/dev/null 2>&1; then
      echo "Frontend ist abgebrochen. Letzte Zeilen:"
      tail -n 40 "$DEMO/frontend.log"
      exit 1
    fi
    sleep 0.2
  done
  if [[ "$ready" != 1 ]]; then
    echo "Frontend antwortet nicht. Letzte Zeilen:"
    tail -n 40 "$DEMO/frontend.log"
    exit 1
  fi
fi

open_demo_browser

echo
if [[ "$seen_url" == 0 && -f "$FRONTEND/package.json" ]]; then
  echo "Frontend: $FRONTEND_URL"
fi
echo "Seite für den Agenten: $TARGET_URL"
echo "Agent-Name: $NUKEMARS_AGENT_NAME"
echo "Instructions: Digitale Vignette (ASFINAG)."
echo "Playground: $PLAYGROUND_URL"
echo "Overlay-Bridge: http://127.0.0.1:8765/health"
if [[ "$started_chrome" == 1 ]]; then
  echo "Der Shop-Tab geht in diesem Chrome-Fenster automatisch an den Playground."
  echo "Beim ersten Mal Mikrofon erlauben. Bildschirmaufnahme für Google Chrome muss an sein."
  echo "Nie den ganzen Bildschirm teilen. Nie bestellen."
else
  echo "Diesen Tab im Playground manuell teilen: $TARGET_URL"
fi
echo "Englisch sprechen. Im Worker-Log müssen received job request und Percept-1 ready stehen."
if [[ "$started_worker" == 1 ]]; then
  echo "Worker-Log: $DEMO/worker.log"
else
  echo "Worker-Log: das Terminal, in dem agent.py dev schon läuft."
fi

if [[ "$started_bridge" == 1 || "$started_worker" == 1 || "$started_playground" == 1 || "$started_frontend" == 1 || "$started_chrome" == 1 ]]; then
  echo "Beenden mit Ctrl-C."
  wait
fi
