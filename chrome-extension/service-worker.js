/* NukeMars Visual Guide — MV3 background service worker.
 *
 * Maintains a WebSocket connection to the local overlay bridge (ws://127.0.0.1:8765/ws),
 * routes agent highlight commands to the pinned/active government-site tab, and sends
 * DOM match acknowledgments back to the bridge.
 */

const BRIDGE_WS_URL = "ws://127.0.0.1:8765/ws";
const PLAYGROUND_ORIGIN = "http://127.0.0.1:3000";
const PLAYGROUND_AUTO_URL =
  `${PLAYGROUND_ORIGIN}/#agent=nukemars&autoconnect=1&mic=1&screen=1&audio=1&video=1&chat=1`;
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

// ---------- Quest trail (roadmap strip with the wizard) ----------
// State: chrome.storage.session[QUEST_KEY] = { level }, level === levels.length is the finish flag.
const QUEST_KEY = "nukemarsQuest";
const QUEST_URL = chrome.runtime.getURL("quest-trail/quest-vignette.json");
let questPromise = null;

function loadQuest() {
  if (!questPromise) {
    questPromise = fetch(QUEST_URL).then((r) => r.json()).catch((err) => {
      questPromise = null;
      throw err;
    });
  }
  return questPromise;
}

async function getQuestLevel() {
  const data = await chrome.storage.session.get(QUEST_KEY);
  const level = data[QUEST_KEY] && data[QUEST_KEY].level;
  return Number.isInteger(level) ? level : 0;
}

async function setQuestLevel(level, source) {
  const quest = await loadQuest();
  const max = quest.levels.length;
  const next = Math.min(Math.max(level, 0), max);
  const prev = await getQuestLevel();
  if (next === prev) return prev;
  await chrome.storage.session.set({ [QUEST_KEY]: { level: next, source, updated_at: Date.now() } });

  // Report progress to the bridge (contract section 4: IDs only, never field values).
  if (next > prev) {
    sendBridgeEvent(
      next === max
        ? { type: "quest_finished" }
        : { type: "level_completed", level_id: quest.levels[next - 1].id, next_level_id: quest.levels[next].id }
    );
  }
  return next;
}

/** Level the page belongs to: the last level whose path fragment is in the URL. */
async function levelFromUrl(url) {
  const quest = await loadQuest();
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return -1;
  }
  if (!quest.allowed_hosts.includes(parsed.hostname)) return -1;
  let found = -1;
  quest.levels.forEach((level, i) => {
    if (parsed.pathname.includes(level.page.url_contains)) found = i;
  });
  return found;
}

/** page_reached: reaching a later page moves the wizard forward, never back. */
async function advanceFromUrl(url) {
  const reached = await levelFromUrl(url);
  if (reached > (await getQuestLevel())) {
    await setQuestLevel(reached, "page_reached");
  }
}

async function setTrailVisible(tabId, visible) {
  try {
    await chrome.tabs.sendMessage(tabId, { type: "quest_trail", visible });
  } catch {
    // Content script not ready or restricted page.
  }
}

async function handleQuestCommand(command) {
  if (command.type === "quest_reset") return setQuestLevel(0, "reset");
  if (command.type === "quest_advance") return setQuestLevel((await getQuestLevel()) + 1, command.source || "advance");
  if (command.type === "quest_set_level") {
    const quest = await loadQuest();
    const index = command.level_id === "finish"
      ? quest.levels.length
      : quest.levels.findIndex((l) => l.id === command.level_id);
    if (index < 0) return null;
    return setQuestLevel(index, "bridge");
  }
  return null;
}

function sendBridgeEvent(event) {
  if (socket && socket.readyState === WebSocket.OPEN) {
    try {
      socket.send(JSON.stringify(event));
    } catch {
      // Bridge reconnects on its own; the trail still works offline.
    }
  }
}

// Buttons in the trail iframe ("Done", "Start over").
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (!message || typeof message.type !== "string" || !message.type.startsWith("quest_")) return false;
  handleQuestCommand(message)
    .then((level) => sendResponse({ ok: true, level }))
    .catch(() => sendResponse({ ok: false }));
  return true;
});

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
  const candidateTabs = allTabs.filter((tab) => isWebUrl(tab.url) && !isPlaygroundUrl(tab.url));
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
  if (typeof command.type === "string" && command.type.startsWith("quest_")) {
    const level = await handleQuestCommand(command);
    await sendAck(requestId, { found: level !== null, level });
    return;
  }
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

chrome.tabs.onRemoved.addListener(async (tabId) => {
  const { pinnedTabId } = await getSessionState();
  if (pinnedTabId === tabId) {
    await setSessionState({ [STORAGE_KEYS.PINNED_TAB_ID]: null });
    await updateBadge();
  }
});

// Quest trail on the pinned tab: re-mount after each load, move on when a later page is reached.
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  const { pinnedTabId } = await getSessionState();
  if (pinnedTabId !== tabId || !isWebUrl(tab.url)) return;
  if (changeInfo.url) await advanceFromUrl(changeInfo.url);
  if (changeInfo.status === "complete") {
    await setTrailVisible(tabId, true);
    await advanceFromUrl(tab.url);
  }
});

// Keep the active border glow visible across page navigations on the guided tab.
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status !== "complete" || !isWebUrl(tab.url) || isPlaygroundUrl(tab.url)) {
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

async function ensurePlaygroundOpen() {
  const allTabs = await chrome.tabs.query({});
  const existing = allTabs.find((t) => isPlaygroundUrl(t.url));
  if (existing && typeof existing.id === "number") {
    await chrome.tabs.update(existing.id, { active: true });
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
      await chrome.tabs.create({ url: PLAYGROUND_AUTO_URL, active: true });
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
    await setTrailVisible(tab.id, false);
  } else {
    await setSessionState({ [STORAGE_KEYS.PINNED_TAB_ID]: tab.id });
    await setTrailVisible(tab.id, true);
    await advanceFromUrl(tab.url);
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
updateBadge();
