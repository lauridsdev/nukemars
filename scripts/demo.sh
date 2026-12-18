#!/usr/bin/env bash
# Start the Percept-1 worker and a playground that dispatches the agent nukemars.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DEMO="$ROOT/.demo"
PLAYGROUND="$DEMO/agents-playground"
PLAYGROUND_URL="http://127.0.0.1:3000/#agent=nukemars&autoconnect=1&mic=1&screen=1&audio=1&video=1&chat=1"
started_bridge=0
started_worker=0
started_playground=0

cleanup() {
  if [[ "$started_playground" == 1 && -f "$DEMO/playground.pid" ]]; then
    kill "$(cat "$DEMO/playground.pid")" >/dev/null 2>&1 || true
  fi
  if [[ "$started_worker" == 1 && -f "$DEMO/worker.pid" ]]; then
    kill "$(cat "$DEMO/worker.pid")" >/dev/null 2>&1 || true
  fi
  if [[ "$started_bridge" == 1 && -f "$DEMO/bridge.pid" ]]; then
    kill "$(cat "$DEMO/bridge.pid")" >/dev/null 2>&1 || true
  fi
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

if curl -sf -o /dev/null "http://127.0.0.1:8765/health"; then
  echo "Overlay-Bridge läuft schon auf http://127.0.0.1:8765."
else
  echo "Starte Overlay-Bridge. Log: $DEMO/bridge.log"
  (
    cd "$ROOT/livekit-agent"
    uv sync
    exec uv run python -m nukemars_agent.overlay_bridge
  ) >"$DEMO/bridge.log" 2>&1 &
  echo $! >"$DEMO/bridge.pid"
  started_bridge=1
  ready=0
  for _ in $(seq 1 60); do
    if curl -sf -o /dev/null "http://127.0.0.1:8765/health"; then
      ready=1
      break
    fi
    if ! kill -0 "$(cat "$DEMO/bridge.pid")" >/dev/null 2>&1; then
      echo "Overlay-Bridge ist abgebrochen. Letzte Zeilen:"
      tail -n 40 "$DEMO/bridge.log"
      exit 1
    fi
    sleep 0.5
  done
  if [[ "$ready" != 1 ]]; then
    echo "Overlay-Bridge antwortet nicht. Letzte Zeilen:"
    tail -n 40 "$DEMO/bridge.log"
    exit 1
  fi
fi

if pgrep -f "agent.py dev" >/dev/null 2>&1; then
  echo "Worker läuft schon. Es bleibt bei einem Prozess mit dem Namen nukemars."
else
  echo "Starte Worker. Log: $DEMO/worker.log"
  (
    cd "$ROOT/livekit-agent"
    uv sync
    exec uv run agent.py dev
  ) >"$DEMO/worker.log" 2>&1 &
  echo $! >"$DEMO/worker.pid"
  started_worker=1
  ready=0
  for _ in $(seq 1 180); do
    if grep -q "registered worker" "$DEMO/worker.log"; then
      ready=1
      break
    fi
    if ! kill -0 "$(cat "$DEMO/worker.pid")" >/dev/null 2>&1; then
      echo "Worker ist abgebrochen. Letzte Zeilen:"
      tail -n 40 "$DEMO/worker.log"
      exit 1
    fi
    sleep 1
  done
  if [[ "$ready" != 1 ]]; then
    echo "Worker hat sich nicht angemeldet. Letzte Zeilen:"
    tail -n 40 "$DEMO/worker.log"
    exit 1
  fi
fi

if [[ ! -f "$PLAYGROUND/package.json" ]]; then
  echo "Lade Agents Playground …"
  git clone --depth 1 https://github.com/livekit/agents-playground.git "$PLAYGROUND"
fi
python3 "$ROOT/scripts/demo_support.py" prepare-playground "$PLAYGROUND"

if command -v lsof >/dev/null 2>&1 && lsof -nP -iTCP:3000 -sTCP:LISTEN >/dev/null 2>&1; then
  echo "Port 3000 ist schon belegt. Diesen Playground beenden und ./scripts/demo.sh noch einmal starten,"
  echo "damit Agent name nukemars schon eingetragen ist."
else
  if [[ ! -d "$PLAYGROUND/node_modules" ]]; then
    echo "Installiere Playground-Abhängigkeiten …"
    (cd "$PLAYGROUND" && pnpm install)
  fi
  echo "Starte Playground. Log: $DEMO/playground.log"
  (cd "$PLAYGROUND" && exec pnpm dev --port 3000) >"$DEMO/playground.log" 2>&1 &
  echo $! >"$DEMO/playground.pid"
  started_playground=1
  ready=0
  for _ in $(seq 1 90); do
    if curl -sf -o /dev/null "http://127.0.0.1:3000/"; then
      ready=1
      break
    fi
    if ! kill -0 "$(cat "$DEMO/playground.pid")" >/dev/null 2>&1; then
      echo "Playground ist abgebrochen. Letzte Zeilen:"
      tail -n 40 "$DEMO/playground.log"
      exit 1
    fi
    sleep 1
  done
  if [[ "$ready" != 1 ]]; then
    echo "Playground antwortet nicht. Letzte Zeilen:"
    tail -n 40 "$DEMO/playground.log"
    exit 1
  fi
  if command -v open >/dev/null 2>&1; then
    open "$PLAYGROUND_URL"
  fi
fi

echo
echo "Playground: $PLAYGROUND_URL"
echo "Overlay-Bridge: http://127.0.0.1:8765/health (Chrome-Extension aus chrome-extension/ laden)"
echo "Agent name muss nukemars sein. Dann Connect, Mikrofon erlauben, einen Browser-Tab teilen."
echo "Englisch sprechen. Im Worker-Log müssen received job request und Percept-1 ready stehen."
if [[ "$started_worker" == 1 ]]; then
  echo "Worker-Log: $DEMO/worker.log"
else
  echo "Worker-Log: das Terminal, in dem agent.py dev schon läuft."
fi

if [[ "$started_bridge" == 1 || "$started_worker" == 1 || "$started_playground" == 1 ]]; then
  echo "Beenden mit Ctrl-C."
  wait
fi
