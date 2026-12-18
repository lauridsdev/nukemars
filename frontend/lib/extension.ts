import type { QuestStart } from "./types";

// Frontend → Extension handoff (docs/api-contracts.md, section 2).
// The transport is still open (docs/open-questions.md). This sends both candidates:
//   1. chrome.runtime.sendMessage to NEXT_PUBLIC_EXTENSION_ID (needs `externally_connectable`)
//   2. window.postMessage, which a content script on this page can pick up
// Then it opens the official site in a new tab. Only IDs and a short summary are sent.

const EXTENSION_ID = process.env.NEXT_PUBLIC_EXTENSION_ID;

type ChromeLike = {
  runtime?: { sendMessage?: (id: string, msg: unknown, cb?: (r: unknown) => void) => void };
};

export function startQuest(payload: QuestStart, targetUrl: string) {
  const message = { type: "fwb:start_quest", ...payload };

  const chrome = (globalThis as { chrome?: ChromeLike }).chrome;
  if (EXTENSION_ID && chrome?.runtime?.sendMessage) {
    try {
      chrome.runtime.sendMessage(EXTENSION_ID, message, () => void 0);
    } catch {
      /* extension not installed: the link still works */
    }
  }
  window.postMessage(message, window.location.origin);

  window.open(targetUrl, "_blank", "noopener");
}
