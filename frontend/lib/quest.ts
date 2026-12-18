export type QuestHandoff = {
  use_case: string;
  language: string;
  chat_summary: string;
  target_url?: string;
};

type ChromeRuntime = {
  sendMessage: (
    extensionId: string,
    message: QuestHandoff,
    callback: () => void,
  ) => void;
  lastError?: { message?: string };
};

export function handoffToExtension(message: QuestHandoff): boolean {
  // The demo Chrome extension injects a content script on localhost pages and
  // listens for this postMessage so no per-machine extension ID is needed.
  if (document.documentElement.dataset.nukemarsExtension === "ready") {
    window.postMessage(
      { type: "nukemars:start_quest", ...message },
      window.location.origin,
    );
    return true;
  }

  const extensionId = process.env.NEXT_PUBLIC_EXTENSION_ID;
  const runtime = (
    window as Window & { chrome?: { runtime?: ChromeRuntime } }
  ).chrome?.runtime;
  if (!extensionId || !runtime?.sendMessage) {
    return false;
  }
  runtime.sendMessage(extensionId, message, () => {
    void runtime.lastError;
  });
  return true;
}
