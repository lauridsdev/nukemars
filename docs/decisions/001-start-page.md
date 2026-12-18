# 001 Start page is Next.js, answers come from POST /ask

The first page lives in `frontend/` as a Next.js app. The browser posts to `/api/ask` on that app. That route forwards to the retrieval agent at `RETRIEVAL_AGENT_URL` (default `http://127.0.0.1:8000`). The language-model key stays in `.env` as `LLM_RETRIEVAL_KEY`.

There is no source index yet, so `retrieval-agent/api/server.py` calls Grok with web search and returns the fields in `docs/api-contracts.md`. For the vignette demo it sets `use_case` to `vignette` and `next_step.quest_available` when the official shop is the next step. A fixed index can replace that call without changing the page.

**Start quest** opens `next_step.target_url` in a new tab. If `NEXT_PUBLIC_EXTENSION_ID` is set, the page also sends `use_case`, `language`, and `chat_summary` to the extension. The roadmap, fog of war, and level-ups belong in `extension/`, not on this page. The voice guide still starts with `./scripts/demo.sh`.

Port 3000 is also the Agents Playground. Run the start page and the playground at different times.
