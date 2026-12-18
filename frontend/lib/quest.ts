export type QuestHandoff = {
  use_case: string;
  language: string;
  chat_summary: string;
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
