/* NukeMars Visual Guide — MV3 background service worker.
 *
 * Maintains a WebSocket connection to the local overlay bridge (ws://127.0.0.1:8765/ws),
 * routes agent highlight commands to the pinned/active government-site tab, and sends
 * DOM match acknowledgments back to the bridge.
 */

const BRIDGE_HTTP_URL = "http://127.0.0.1:8765";
const BRIDGE_WS_URL = "ws://127.0.0.1:8765/ws";
const PLAYGROUND_ORIGIN = "http://127.0.0.1:3000";
const RECONNECT_ALARM = "nukemars-bridge-reconnect";
const KEEPALIVE_INTERVAL_MS = 20000;
const STORAGE_KEYS = {
  PINNED_TAB_ID: "nukemarsPinnedTabId",
  GUIDE_ACTIVE: "nukemarsGuideActive",
  GROUP_ID: "nukemarsTabGroupId",
};

let socket = null;
let keepaliveTimer = null;

function isWebUrl(url) {
  return typeof url === "string" && (url.startsWith("http://") || url.startsWith("https://"));
}

function isPlaygroundUrl(url) {
  if (!isWebUrl(url)) return false;
  try {
    const parsed = new URL(url);
    return (
      (parsed.hostname === "127.0.0.1" || parsed.hostname === "localhost") &&
      parsed.port === "3000"
    );
  } catch {
    return false;
  }
}

function isFrontendUrl(url) {
  if (!isWebUrl(url)) return false;
  try {
    const parsed = new URL(url);
    return (
      (parsed.hostname === "127.0.0.1" || parsed.hostname === "localhost") &&
      parsed.port === "3001"
    );
  } catch {
    return false;
  }
}

function isLocalAppUrl(url) {
  return isPlaygroundUrl(url) || isFrontendUrl(url);
}

async function getSessionState() {
  const area = chrome.storage.session || chrome.storage.local;
  const data = await area.get([
    STORAGE_KEYS.PINNED_TAB_ID,
    STORAGE_KEYS.GUIDE_ACTIVE,
    STORAGE_KEYS.GROUP_ID,
  ]);
  return {
    pinnedTabId: typeof data[STORAGE_KEYS.PINNED_TAB_ID] === "number" ? data[STORAGE_KEYS.PINNED_TAB_ID] : null,
    guideActive: Boolean(data[STORAGE_KEYS.GUIDE_ACTIVE]),
    groupId: typeof data[STORAGE_KEYS.GROUP_ID] === "number" ? data[STORAGE_KEYS.GROUP_ID] : null,
  };
}

async function setSessionState(patch) {
  const area = chrome.storage.session || chrome.storage.local;
  await area.set(patch);
}

async function updateBadge() {
  const connected = socket !== null && socket.readyState === WebSocket.OPEN;
  const { guideActive, pinnedTabId } = await getSessionState();

  if (!connected) {
    await chrome.action.setBadgeText({ text: "OFF" });
    await chrome.action.setBadgeBackgroundColor({ color: "#64748b" });
    return;
  }
  if (guideActive) {
    await chrome.action.setBadgeText({ text: "LIVE" });
    await chrome.action.setBadgeBackgroundColor({ color: "#0284c7" });
    return;
  }
  if (pinnedTabId !== null) {
    await chrome.action.setBadgeText({ text: "PIN" });
    await chrome.action.setBadgeBackgroundColor({ color: "#0d9488" });
    return;
  }
  await chrome.action.setBadgeText({ text: "ON" });
  await chrome.action.setBadgeBackgroundColor({ color: "#16a34a" });
}

async function findTargetTab() {
  const { pinnedTabId } = await getSessionState();
  if (pinnedTabId !== null) {
    try {
      const pinned = await chrome.tabs.get(pinnedTabId);
      if (pinned && isWebUrl(pinned.url)) {
        return pinned;
      }
    } catch {
      await setSessionState({ [STORAGE_KEYS.PINNED_TAB_ID]: null });
    }
  }

  const allTabs = await chrome.tabs.query({});
  const candidateTabs = allTabs.filter((tab) => isWebUrl(tab.url) && !isLocalAppUrl(tab.url));
  if (candidateTabs.length === 0) {
    return null;
  }

  // Prefer active non-playground tab, then Austrian government portal tabs, then most recently accessed.
  const activeCandidate = candidateTabs.find((tab) => tab.active);
  if (activeCandidate) {
    return activeCandidate;
  }

  const govTab = candidateTabs.find(
    (tab) => typeof tab.url === "string" && tab.url.includes(".gv.at")
  );
  if (govTab) {
    return govTab;
  }

  candidateTabs.sort((a, b) => (b.lastAccessed || 0) - (a.lastAccessed || 0));
  return candidateTabs[0];
}

async function ensureTabGroup(tab, title) {
  if (!chrome.tabs.group || !chrome.tabGroups || !tab || typeof tab.id !== "number") {
    return;
  }
  try {
    const groupId = await chrome.tabs.group({ tabIds: [tab.id] });
    await chrome.tabGroups.update(groupId, {
      title: title || "f* with bureaucracy",
      color: "cyan",
    });
    await setSessionState({ [STORAGE_KEYS.GROUP_ID]: groupId });
  } catch {
    // Tab grouping can fail on certain window types; overlay still works without it.
  }
}

async function sendAck(requestId, payload) {
  if (!requestId || !socket || socket.readyState !== WebSocket.OPEN) {
    return;
  }
  try {
    socket.send(
      JSON.stringify({
        type: "ack",
        request_id: requestId,
        ...payload,
      })
    );
  } catch {
    // Ignore transient socket close during ack.
  }
}

async function handleBridgeCommand(command) {
  const requestId = command.request_id;
  if (command.type === "set_active") {
    await setSessionState({ [STORAGE_KEYS.GUIDE_ACTIVE]: Boolean(command.active) });
    await updateBadge();
  }

  const targetTab = await findTargetTab();
  if (!targetTab || typeof targetTab.id !== "number") {
    await sendAck(requestId, { found: false, reason: "no_target_tab" });
    return;
  }

  if (command.type === "set_active" && command.active) {
    await ensureTabGroup(targetTab, command.guide_label);
  }

  if (command.type === "navigate") {
    if (!isWebUrl(command.url)) {
      await sendAck(requestId, { found: false, reason: "invalid_url" });
      return;
    }
    try {
      await chrome.tabs.update(targetTab.id, { url: command.url });
      await sendAck(requestId, { found: true, url: command.url });
    } catch {
      await sendAck(requestId, { found: false, reason: "navigation_failed" });
    }
    return;
  }

  try {
    const response = await chrome.tabs.sendMessage(targetTab.id, command);
    await sendAck(requestId, response || { found: true });
  } catch {
    await sendAck(requestId, { found: false, reason: "content_script_unavailable" });
  }
}

function stopKeepalive() {
  if (keepaliveTimer !== null) {
    clearInterval(keepaliveTimer);
    keepaliveTimer = null;
  }
}

function connectBridge() {
  if (socket && (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING)) {
    return;
  }

  try {
    const ws = new WebSocket(BRIDGE_WS_URL);
    socket = ws;

    ws.addEventListener("open", async () => {
      await rememberOpenPages();
      stopKeepalive();
      keepaliveTimer = setInterval(() => {
        if (socket && socket.readyState === WebSocket.OPEN) {
          try {
            socket.send(JSON.stringify({ type: "ping" }));
          } catch {
            // Reconnect alarm will recover.
          }
        }
      }, KEEPALIVE_INTERVAL_MS);
      await updateBadge();
    });

    ws.addEventListener("message", async (event) => {
      try {
        const message = JSON.parse(event.data);
        if (!message || typeof message !== "object") return;
        if (message.type === "pong") return;
        await handleBridgeCommand(message);
      } catch {
        // Ignore malformed messages.
      }
    });

    ws.addEventListener("close", async () => {
      if (socket === ws) {
        socket = null;
      }
      stopKeepalive();
      await updateBadge();
    });

    ws.addEventListener("error", () => {
      try {
        ws.close();
      } catch {
        // Ignore.
      }
    });
  } catch {
    socket = null;
  }
}

async function scheduleReconnectWatchdog() {
  const existing = await chrome.alarms.get(RECONNECT_ALARM);
  if (!existing) {
    await chrome.alarms.create(RECONNECT_ALARM, { periodInMinutes: 0.5 });
  }
}

chrome.runtime.onInstalled.addListener(async () => {
  await scheduleReconnectWatchdog();
  connectBridge();
  await updateBadge();
});

chrome.runtime.onStartup.addListener(async () => {
  await scheduleReconnectWatchdog();
  connectBridge();
  await updateBadge();
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === RECONNECT_ALARM) {
    connectBridge();
  }
});

const seenPagePaths = new Map();

function pagePath(url) {
  if (!isWebUrl(url) || isLocalAppUrl(url)) return "";
  try {
    const path = new URL(url).pathname;
    if (!path.startsWith("/") || path.includes("?") || path.includes("#")) return "";
    return path.slice(0, 200);
  } catch {
    return "";
  }
}

function sendUserEvent(event) {
  if (!socket || socket.readyState !== WebSocket.OPEN) return;
  try {
    socket.send(JSON.stringify({ type: "user_event", ...event }));
  } catch {
    // The bridge reconnects on the alarm. This click is not retried.
  }
}

async function rememberOpenPages() {
  // The shop is already open when this worker starts. Record that path so the
  // next navigation is a change, not the first sight of the tab.
  const tabs = await chrome.tabs.query({});
  for (const tab of tabs) {
    if (typeof tab.id !== "number" || typeof tab.url !== "string") continue;
    const path = pagePath(tab.url);
    if (!path || seenPagePaths.has(tab.id)) continue;
    seenPagePaths.set(tab.id, path);
  }
}

function notePage(tabId, url) {
  const path = pagePath(url);
  if (!path) return;
  const previous = seenPagePaths.get(tabId);
  seenPagePaths.set(tabId, path);
  // The first path is the page already open. Only a later change means they moved on.
  if (previous === undefined || previous === path) return;
  sendUserEvent({ kind: "page", label: "", path });
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || typeof message !== "object") return false;
  if (message.type === "get_guide_state") {
    getSessionState()
      .then(({ guideActive, pinnedTabId }) => {
        const tabId = sender.tab && typeof sender.tab.id === "number" ? sender.tab.id : null;
        const tabAllowed = pinnedTabId === null || (tabId !== null && pinnedTabId === tabId);
        sendResponse({
          active: Boolean(guideActive && tabAllowed),
          guide_label: "f* with bureaucracy",
        });
      })
      .catch(() => sendResponse({ active: false }));
    return true;
  }
  if (message.type === "start_quest") {
    void handleStartQuest(typeof message.target_url === "string" ? message.target_url : "");
    return false;
  }
  if (message.type !== "user_clicked") return false;
  const label = typeof message.label === "string" ? message.label.trim().slice(0, 80) : "";
  if (!label) return false;
  const path = sender.tab && sender.tab.url ? pagePath(sender.tab.url) : "";
  sendUserEvent({ kind: "clicked", label, path });
  return false;
});

chrome.tabs.onRemoved.addListener(async (tabId) => {
  const { pinnedTabId } = await getSessionState();
  if (pinnedTabId === tabId) {
    await setSessionState({ [STORAGE_KEYS.PINNED_TAB_ID]: null });
    await updateBadge();
  }
  seenPagePaths.delete(tabId);
});

// Keep the active border glow visible across page navigations on the guided tab.
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  // Emit page changes only once the tab is complete so the new page is rendered
  // and content.js is ready when the agent reacts. SPA pushState updates arrive
  // with changeInfo.url while tab.status is already "complete".
  if (tab && tab.status === "complete" && (changeInfo.status === "complete" || typeof changeInfo.url === "string")) {
    notePage(tabId, changeInfo.url || tab.url);
  }
  if (changeInfo.status !== "complete" || !isWebUrl(tab.url) || isLocalAppUrl(tab.url)) {
    return;
  }
  const { pinnedTabId, guideActive } = await getSessionState();
  if (!guideActive) {
    return;
  }
  if (pinnedTabId !== null && pinnedTabId !== tabId) {
    return;
  }
  try {
    await chrome.tabs.sendMessage(tabId, {
      type: "set_active",
      active: true,
      guide_label: "f* with bureaucracy",
    });
  } catch {
    // Content script may not be ready on restricted pages.
  }
});

async function fetchAgentName() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 800);
  try {
    const resp = await fetch(`${BRIDGE_HTTP_URL}/config`, { signal: controller.signal });
    if (resp.ok) {
      const data = await resp.json();
      if (data && typeof data.agent_name === "string" && data.agent_name.trim()) {
        return data.agent_name.trim();
      }
    }
  } catch {
    // Fall back to the default dispatch name when the bridge is unreachable.
  } finally {
    clearTimeout(timeout);
  }
  return "nukemars";
}

async function playgroundAutoUrl() {
  const agentName = encodeURIComponent(await fetchAgentName());
  return `${PLAYGROUND_ORIGIN}/#agent=${agentName}&autoconnect=1&mic=1&screen=1&audio=1&video=1&chat=1`;
}

async function waitForQuestTab(targetUrl) {
  let targetHost = "";
  try {
    targetHost = new URL(targetUrl).hostname.toLowerCase();
  } catch {
    targetHost = "";
  }
  for (let attempt = 0; attempt < 15; attempt += 1) {
    const tabs = await chrome.tabs.query({});
    const match = tabs.find((tab) => {
      if (!isWebUrl(tab.url) || isLocalAppUrl(tab.url)) return false;
      if (!targetHost) return true;
      try {
        return new URL(tab.url).hostname.toLowerCase() === targetHost;
      } catch {
        return false;
      }
    });
    if (match && typeof match.id === "number") {
      // Wait until the shop tab has its title so Chrome's auto-share switch matches it.
      const hasTitle = typeof match.title === "string" && match.title.trim().length > 0 && !match.title.startsWith("http");
      if (match.status === "complete" || (hasTitle && attempt >= 4)) {
        return match;
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  return null;
}

async function handleStartQuest(targetUrl) {
  connectBridge();
  const questTab = await waitForQuestTab(targetUrl);
  if (questTab && typeof questTab.id === "number") {
    await setSessionState({ [STORAGE_KEYS.PINNED_TAB_ID]: questTab.id });
    const path = pagePath(questTab.url);
    if (path) {
      seenPagePaths.set(questTab.id, path);
    }
    await updateBadge();
  }
  await ensurePlaygroundOpen();
}

async function ensurePlaygroundOpen() {
  const targetUrl = await playgroundAutoUrl();
  const allTabs = await chrome.tabs.query({});
  const existing = allTabs.find((t) => isPlaygroundUrl(t.url));
  if (existing && typeof existing.id === "number") {
    await chrome.tabs.update(existing.id, { url: targetUrl, active: true });
    return;
  }

  // Only open the local Playground if it is actually running on port 3000.
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 800);
  try {
    const resp = await fetch(`${PLAYGROUND_ORIGIN}/`, {
      method: "HEAD",
      signal: controller.signal,
    });
    if (resp.ok || resp.status < 500) {
      await chrome.tabs.create({ url: targetUrl, active: true });
    }
  } catch {
    // Playground is not running locally; keep the pinned tab focused.
  } finally {
    clearTimeout(timeout);
  }
}

chrome.action.onClicked.addListener(async (tab) => {
  connectBridge();
  if (!tab || typeof tab.id !== "number" || !isWebUrl(tab.url)) {
    return;
  }

  if (isPlaygroundUrl(tab.url)) {
    await updateBadge();
    return;
  }

  const { pinnedTabId } = await getSessionState();
  if (pinnedTabId === tab.id) {
    await setSessionState({
      [STORAGE_KEYS.PINNED_TAB_ID]: null,
      [STORAGE_KEYS.GUIDE_ACTIVE]: false,
    });
    try {
      await chrome.tabs.sendMessage(tab.id, { type: "clear" });
      await chrome.tabs.sendMessage(tab.id, { type: "set_active", active: false });
    } catch {
      // Ignore if tab cannot receive messages.
    }
  } else {
    await setSessionState({ [STORAGE_KEYS.PINNED_TAB_ID]: tab.id });
    await ensureTabGroup(tab, "f* with bureaucracy");
    try {
      await chrome.tabs.sendMessage(tab.id, {
        type: "set_active",
        active: true,
        guide_label: "f* with bureaucracy",
      });
    } catch {
      // Ignore if content script not ready yet.
    }
    await ensurePlaygroundOpen();
  }
  await updateBadge();
});

// Connect immediately when the service worker wakes up.
scheduleReconnectWatchdog();
connectBridge();
rememberOpenPages();
updateBadge();
