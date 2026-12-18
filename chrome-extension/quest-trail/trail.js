/* Quest trail: renders the roadmap strip and walks the wizard from level to level.
 *
 * State lives in chrome.storage.session under QUEST_KEY = { level: <index> }.
 * The service worker owns writes (page reached, bridge command, Done button);
 * this page only reads and animates. level === levels.length means the finish flag.
 *
 * Opened outside the extension (e.g. file:// preview) it runs in a local mode
 * where the buttons change the state directly.
 */
(function () {
  const QUEST_KEY = "nukemarsQuest";
  const QUEST_URL = "quest-vignette.json";
  const ASSETS = "wizard/assets/";
  const PAD_TOP = 118; // room for the wizard above the first node
  const PAD_BOTTOM = 30;
  const LANES = [34, 54]; // zig-zag x positions of the path
  const FEET_X = 34; // wizard feet relative to its 72px box
  const FEET_Y = 112; // feet rest just above the tile, so its number stays visible
  const CELEBRATE_MS = 1800;

  const hasExtensionApi = typeof chrome !== "undefined" && chrome.storage && chrome.storage.session;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const el = {
    map: document.getElementById("map"),
    path: document.getElementById("path"),
    nodes: document.getElementById("nodes"),
    fog: document.getElementById("fog"),
    hero: document.getElementById("hero"),
    levelup: document.getElementById("levelup"),
    hudNum: document.getElementById("hud-num"),
    hudTotal: document.getElementById("hud-total"),
    hudTitle: document.getElementById("hud-title"),
    live: document.getElementById("live"),
    done: document.getElementById("btn-done"),
    reset: document.getElementById("btn-reset"),
  };

  let quest = null;
  let shown = 0; // node the wizard currently stands on
  let target = 0; // node the state says he should be on
  let walking = false;
  let pose = "";
  let celebrateTimer = null;

  // ---------- Wizard markup (from frontend/public/wizard-animations/snippets) ----------
  const img = (cls, name) => `<img class="L ${cls}" src="${ASSETS}${name}.png" alt="">`;
  const WIZARD = {
    idle:
      `<div class="wz wz-idle"><div style="position:relative;width:288px;height:416px">` +
      img("shadow", "shadow") +
      `<div class="g bodyg">${img("pack", "pack")}${img("", "body")}${img("", "arm")}</div>` +
      img("", "legs") +
      `<div class="g staffg">${img("", "staff")}</div>` +
      `<div class="g headg">${img("", "head")}${img("blink", "blink")}${img("hat", "hat")}</div>` +
      `</div></div>`,
    wave:
      `<div class="wz wz-wave"><div class="wave" style="position:relative;width:288px;height:416px">` +
      img("shadow", "shadow") +
      `<div class="g fig"><div class="g sq"><div class="g swy">` +
      `<div class="g bodyg">${img("pack", "pack")}${img("", "body")}${img("", "patch")}</div>` +
      img("legL", "leg-left") + img("legR", "leg-right") +
      `<div class="g staffg">${img("", "staff-planted")}</div>` +
      `<div class="g headg">${img("", "head")}${img("", "happy")}${img("hat", "hat")}</div>` +
      `<div class="arm8 armL"></div><div class="arm8 armR"></div>` +
      `</div></div></div></div></div>`,
  };

  function setPose(name) {
    if (pose === name) return;
    pose = name;
    el.hero.innerHTML = WIZARD[name];
  }

  // ---------- Layout ----------
  const nodeCount = () => quest.levels.length + 1; // + finish flag
  const isFinish = (i) => i === quest.levels.length;

  function nodePos(i) {
    const h = el.map.clientHeight;
    const span = Math.max(h - PAD_TOP - PAD_BOTTOM, 1);
    const y = Math.round(PAD_TOP + (span * i) / (nodeCount() - 1));
    return { x: LANES[i % 2], y };
  }

  const FLAG_SVG =
    '<svg viewBox="0 0 12 12" aria-hidden="true" shape-rendering="crispEdges">' +
    '<rect x="2" y="1" width="1" height="11" fill="#1b1424"/>' +
    '<rect x="3" y="1" width="7" height="5" fill="#1b1424"/>' +
    '<rect x="3" y="2" width="2" height="1" fill="#fff"/><rect x="7" y="2" width="2" height="1" fill="#fff"/>' +
    '<rect x="5" y="3" width="2" height="1" fill="#fff"/><rect x="3" y="4" width="2" height="1" fill="#fff"/>' +
    '<rect x="7" y="4" width="2" height="1" fill="#fff"/>' +
    '<rect x="0" y="11" width="6" height="1" fill="#1b1424"/></svg>';

  function buildMap() {
    el.nodes.innerHTML = "";
    for (let i = 0; i < nodeCount(); i++) {
      const li = document.createElement("li");
      li.className = "node" + (isFinish(i) ? " flag" : "");
      li.dataset.index = String(i);
      el.nodes.appendChild(li);
    }
    el.hudTotal.textContent = String(quest.levels.length);
    layout();
  }

  function layout() {
    const pts = [];
    el.nodes.querySelectorAll(".node").forEach((node, i) => {
      const { x, y } = nodePos(i);
      node.style.left = `${x}px`;
      node.style.top = `${y}px`;
      pts.push(`${x},${y}`);
    });
    // Path starts above the first node so it looks like the road continues.
    const first = nodePos(0);
    const points = `${first.x},${first.y - 60} ${pts.join(" ")}`;
    el.path.innerHTML =
      `<polyline class="road-edge" points="${points}"/>` +
      `<polyline class="road" points="${points}"/>` +
      `<polyline class="road-dash" points="${points}"/>`;
    placeHero(shown, false);
    updateFog(shown);
  }

  function placeHero(i, animate) {
    const { x, y } = nodePos(i);
    if (!animate) el.hero.style.transition = "none";
    el.hero.style.left = `${x - FEET_X}px`;
    el.hero.style.top = `${y - FEET_Y}px`;
    if (!animate) {
      void el.hero.offsetWidth;
      el.hero.style.transition = "";
    }
  }

  // ---------- State rendering ----------
  function nodeLabel(i) {
    return isFinish(i) ? quest.finish.title : quest.levels[i].title;
  }

  function renderNodes(current) {
    el.nodes.querySelectorAll(".node").forEach((node, i) => {
      let state = "fog";
      if (i < current) state = "done";
      else if (i === current) state = "current";
      else if (i === current + 1) state = "next";
      node.dataset.state = state;

      const fogged = state === "fog";
      // Fog of war: count stays visible, names stay hidden.
      if (!isFinish(i)) node.textContent = state === "done" ? "✓" : fogged ? "?" : String(i + 1);
      else node.innerHTML = FLAG_SVG;
      const name = fogged ? "hidden" : nodeLabel(i);
      const step = isFinish(i) ? "Finish" : `Level ${i + 1}`;
      node.title = `${step}: ${name}`;
      node.setAttribute("aria-label", `${step}: ${name}${state === "done" ? ", done" : ""}`);
      if (state === "current") node.setAttribute("aria-current", "step");
      else node.removeAttribute("aria-current");
    });

    const finished = isFinish(current);
    el.hudNum.textContent = finished ? "★" : String(current + 1);
    el.hudTitle.textContent = nodeLabel(current);
    el.done.disabled = finished;
    updateFog(current);
  }

  function updateFog(current) {
    if (current + 1 >= nodeCount()) {
      el.fog.style.setProperty("--fog-top", "110%");
      return;
    }
    const next = nodePos(current + 1);
    el.fog.style.setProperty("--fog-top", `${next.y + 16}px`);
  }

  // ---------- Walking ----------
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const stepMs = () =>
    reducedMotion ? 0 : parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--step")) * 1000;

  function celebrate(i) {
    const { y } = nodePos(i);
    el.levelup.style.top = `${y - 150}px`;
    el.levelup.innerHTML = isFinish(i) ? "QUEST<br>DONE!" : "LEVEL<br>UP!";
    el.levelup.classList.remove("show");
    void el.levelup.offsetWidth;
    el.levelup.classList.add("show");

    setPose("wave");
    clearTimeout(celebrateTimer);
    if (!isFinish(i)) celebrateTimer = setTimeout(() => setPose("idle"), CELEBRATE_MS);
  }

  async function walk() {
    if (walking) return; // the running loop picks up the new target
    walking = true;
    try {
      while (shown !== target) {
        if (target < shown) {
          // Start over: no walking back, just reappear at the start.
          shown = target;
          clearTimeout(celebrateTimer);
          setPose("idle");
          placeHero(shown, false);
          renderNodes(shown);
          continue;
        }
        clearTimeout(celebrateTimer);
        setPose("idle");
        el.hero.classList.add("walking");
        shown += 1;
        placeHero(shown, true);
        await sleep(stepMs());
        el.hero.classList.remove("walking");
        renderNodes(shown);
        announce(shown);
        celebrate(shown);
        if (shown !== target) await sleep(reducedMotion ? 0 : 600);
      }
    } finally {
      walking = false;
    }
  }

  function announce(i) {
    el.live.textContent = isFinish(i)
      ? `Quest complete. ${quest.finish.title}.`
      : `Level up! Level ${i + 1} of ${quest.levels.length}: ${quest.levels[i].title}.`;
  }

  function applyState(state) {
    const level = Number(state && state.level);
    target = Number.isInteger(level) ? Math.min(Math.max(level, 0), nodeCount() - 1) : 0;
    walk();
  }

  // ---------- Wiring ----------
  async function init() {
    quest = await fetch(QUEST_URL).then((r) => r.json());
    buildMap();
    setPose("idle");

    // Preview mode accepts ?level=N to jump to a level.
    let initial = { level: Number(new URLSearchParams(location.search).get("level")) || 0 };
    if (hasExtensionApi) {
      const data = await chrome.storage.session.get(QUEST_KEY);
      initial = data[QUEST_KEY] || initial;
      chrome.storage.onChanged.addListener((changes, area) => {
        if (area === "session" && changes[QUEST_KEY]) applyState(changes[QUEST_KEY].newValue);
      });
    }
    // First paint: stand on the saved level without replaying the walk.
    shown = target = Math.min(Math.max(Number(initial.level) || 0, 0), nodeCount() - 1);
    placeHero(shown, false);
    renderNodes(shown);
    if (isFinish(shown)) setPose("wave");
    // Let the first paint settle before transitions switch on.
    requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.remove("no-anim")));

    el.done.addEventListener("click", () => send({ type: "quest_advance", source: "manual" }));
    el.reset.addEventListener("click", () => send({ type: "quest_reset" }));
    window.addEventListener("resize", layout);
  }

  function send(message) {
    if (hasExtensionApi) {
      chrome.runtime.sendMessage(message).catch(() => {});
      return;
    }
    // Local preview mode.
    if (message.type === "quest_advance") applyState({ level: target + 1 });
    if (message.type === "quest_reset") applyState({ level: 0 });
  }

  init();
})();
