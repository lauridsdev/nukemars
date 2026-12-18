/* f* with bureaucracy — Shadow DOM overlay, semantic DOM matcher & visible agent cursor actions.
 *
 * Renders visual guidance (page-border glow, spotlight frame, animated SVG pointer,
 * click ripples, and short hint pills) and performs visible agent-driven clicks,
 * form fills, and scrolling so the user always sees every step live on screen.
 */

(() => {
  if (window.__nukemarsOverlayInstalled) {
    return;
  }
  window.__nukemarsOverlayInstalled = true;

  const HOST_ID = "nukemars-overlay-host";
  const EDITABLE_SELECTOR = [
    "input:not([type='hidden']):not([type='submit']):not([type='button']):not([type='reset'])",
    "textarea",
    "select",
    "[contenteditable='true']",
    "[contenteditable='']",
  ].join(", ");

  const INTERACTIVE_SELECTOR = [
    "a[href]",
    "button",
    "input:not([type='hidden'])",
    "select",
    "textarea",
    "summary",
    "[role='button']",
    "[role='link']",
    "[role='tab']",
    "[role='menuitem']",
    "[role='checkbox']",
    "[role='radio']",
    "[contenteditable='true']",
    "label",
  ].join(", ");

  const LOOK_SELECTOR = `${INTERACTIVE_SELECTOR}, h1, h2, h3, h4, [aria-label]`;

  let shadowRoot = null;
  let borderGlowEl = null;
  let statusPillEl = null;
  let statusTextEl = null;
  let ringEl = null;
  let rippleEl = null;
  let pointerEl = null;
  let hintEl = null;

  let activeTargetEl = null;
  let activeAction = "click";
  let rafTrackingId = null;
  let clearTimerId = null;
  let isAgentActing = false;
  let actionSequenceId = 0;
  let lastPointerPos = {
    x: Math.round(window.innerWidth * 0.72),
    y: Math.round(window.innerHeight * 0.24),
  };

  const OVERLAY_CSS = `
    :host {
      all: initial;
      position: fixed;
      inset: 0;
      z-index: 2147483647;
      pointer-events: none;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }

    .nm-border-glow {
      position: fixed;
      inset: 0;
      pointer-events: none;
      opacity: 0;
      transition: opacity 280ms ease;
      box-shadow:
        inset 0 0 0 3px rgba(14, 165, 233, 0.75),
        inset 0 0 28px 4px rgba(14, 165, 233, 0.28);
    }

    .nm-border-glow.is-active {
      opacity: 1;
      animation: nm-breathe 3s ease-in-out infinite;
    }

    .nm-status-pill {
      position: fixed;
      top: 14px;
      right: 16px;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 6px 12px;
      border-radius: 999px;
      background: rgba(15, 23, 42, 0.88);
      color: #f8fafc;
      font-size: 12px;
      font-weight: 600;
      letter-spacing: 0.01em;
      box-shadow: 0 8px 24px rgba(15, 23, 42, 0.25), 0 0 0 1px rgba(56, 189, 248, 0.45);
      backdrop-filter: blur(8px);
      opacity: 0;
      transform: translateY(-8px);
      transition: opacity 220ms ease, transform 220ms ease;
    }

    .nm-status-pill.is-active {
      opacity: 1;
      transform: translateY(0);
    }

    .nm-status-dot {
      width: 8px;
      height: 8px;
      border-radius: 999px;
      background: #38bdf8;
      box-shadow: 0 0 0 0 rgba(56, 189, 248, 0.7);
      animation: nm-dot-pulse 1.8s ease-out infinite;
    }

    .nm-ring {
      position: fixed;
      top: 0;
      left: 0;
      opacity: 0;
      border-radius: 10px;
      border: 2.5px solid #0284c7;
      background: rgba(56, 189, 248, 0.12);
      box-shadow:
        0 0 0 4px rgba(56, 189, 248, 0.24),
        0 10px 28px rgba(2, 132, 199, 0.26);
      transition:
        opacity 180ms ease,
        transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
        width 220ms cubic-bezier(0.22, 1, 0.36, 1),
        height 220ms cubic-bezier(0.22, 1, 0.36, 1);
      box-sizing: border-box;
    }

    .nm-ring.is-visible {
      opacity: 1;
      animation: nm-ring-pulse 1.7s ease-in-out infinite;
    }

    .nm-ring.is-type {
      border-color: #0d9488;
      background: rgba(20, 184, 166, 0.12);
      box-shadow: 0 0 0 4px rgba(20, 184, 166, 0.22), 0 10px 28px rgba(13, 148, 136, 0.22);
    }

    .nm-ring.is-look {
      border-color: #d97706;
      background: rgba(245, 158, 11, 0.12);
      box-shadow: 0 0 0 4px rgba(245, 158, 11, 0.22), 0 10px 28px rgba(217, 119, 6, 0.2);
    }

    .nm-ring.is-confirmed {
      border-color: #16a34a;
      background: rgba(34, 197, 94, 0.22);
      box-shadow: 0 0 0 8px rgba(34, 197, 94, 0.25);
      animation: none;
    }

    .nm-ripple {
      position: fixed;
      top: 0;
      left: 0;
      width: 24px;
      height: 24px;
      margin-left: -12px;
      margin-top: -12px;
      border-radius: 999px;
      border: 2.5px solid #0284c7;
      opacity: 0;
    }

    .nm-ripple.is-clicking {
      animation: nm-ripple-wave 1.5s cubic-bezier(0.16, 1, 0.3, 1) infinite;
    }

    .nm-ripple.is-burst {
      border-color: #16a34a;
      animation: nm-ripple-wave 480ms cubic-bezier(0.16, 1, 0.3, 1) 1 forwards;
    }

    .nm-pointer {
      position: fixed;
      top: 0;
      left: 0;
      width: 30px;
      height: 30px;
      opacity: 0;
      filter: drop-shadow(0 4px 10px rgba(15, 23, 42, 0.35));
      transition:
        opacity 180ms ease,
        transform 380ms cubic-bezier(0.22, 1, 0.36, 1);
      transform-origin: 4px 4px;
    }

    .nm-pointer.is-visible {
      opacity: 1;
    }

    .nm-pointer-inner {
      width: 100%;
      height: 100%;
      transition: transform 110ms ease;
    }

    .nm-pointer.is-clicking .nm-pointer-inner {
      animation: nm-click-bob 1.5s ease-in-out infinite;
    }

    .nm-pointer.is-pressing .nm-pointer-inner {
      animation: none;
      transform: scale(0.8) translate(-2px, -2px);
    }

    .nm-hint {
      position: fixed;
      top: 0;
      left: 0;
      max-width: 300px;
      padding: 7px 12px;
      border-radius: 10px;
      background: rgba(15, 23, 42, 0.94);
      color: #f8fafc;
      font-size: 13px;
      font-weight: 600;
      line-height: 1.3;
      box-shadow: 0 10px 26px rgba(15, 23, 42, 0.28), 0 0 0 1px rgba(56, 189, 248, 0.5);
      opacity: 0;
      transition: opacity 180ms ease, transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .nm-hint.is-visible {
      opacity: 1;
    }

    @keyframes nm-breathe {
      0%, 100% {
        box-shadow:
          inset 0 0 0 3px rgba(14, 165, 233, 0.72),
          inset 0 0 24px 3px rgba(14, 165, 233, 0.22);
      }
      50% {
        box-shadow:
          inset 0 0 0 3px rgba(56, 189, 248, 0.95),
          inset 0 0 34px 6px rgba(56, 189, 248, 0.34);
      }
    }

    @keyframes nm-dot-pulse {
      0% { box-shadow: 0 0 0 0 rgba(56, 189, 248, 0.75); }
      70% { box-shadow: 0 0 0 8px rgba(56, 189, 248, 0); }
      100% { box-shadow: 0 0 0 0 rgba(56, 189, 248, 0); }
    }

    @keyframes nm-ring-pulse {
      0%, 100% { filter: brightness(1); }
      50% { filter: brightness(1.12); }
    }

    @keyframes nm-ripple-wave {
      0% {
        opacity: 0.9;
        transform: translate3d(var(--nm-rx), var(--nm-ry), 0) scale(0.5);
      }
      75% {
        opacity: 0;
        transform: translate3d(var(--nm-rx), var(--nm-ry), 0) scale(2.8);
      }
      100% {
        opacity: 0;
        transform: translate3d(var(--nm-rx), var(--nm-ry), 0) scale(2.8);
      }
    }

    @keyframes nm-click-bob {
      0%, 100% { transform: scale(1) translate(0, 0); }
      25% { transform: scale(0.86) translate(-2px, -2px); }
      45% { transform: scale(1) translate(0, 0); }
    }
  `;

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function ensureOverlay() {
    if (shadowRoot && document.getElementById(HOST_ID)) {
      return;
    }

    const host = document.createElement("div");
    host.id = HOST_ID;
    shadowRoot = host.attachShadow({ mode: "open" });

    const style = document.createElement("style");
    style.textContent = OVERLAY_CSS;
    shadowRoot.appendChild(style);

    borderGlowEl = document.createElement("div");
    borderGlowEl.className = "nm-border-glow";

    statusPillEl = document.createElement("div");
    statusPillEl.className = "nm-status-pill";
    const statusDot = document.createElement("span");
    statusDot.className = "nm-status-dot";
    statusTextEl = document.createElement("span");
    statusTextEl.textContent = "f* with bureaucracy";
    statusPillEl.appendChild(statusDot);
    statusPillEl.appendChild(statusTextEl);

    ringEl = document.createElement("div");
    ringEl.className = "nm-ring";

    rippleEl = document.createElement("div");
    rippleEl.className = "nm-ripple";

    pointerEl = document.createElement("div");
    pointerEl.className = "nm-pointer";
    const pointerInner = document.createElement("div");
    pointerInner.className = "nm-pointer-inner";
    pointerInner.innerHTML = `
      <svg viewBox="0 0 28 28" width="30" height="30" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M4.5 3.5L22.5 12.2L14.3 14.9L11.2 23.2L4.5 3.5Z"
              fill="#0284c7" stroke="#ffffff" stroke-width="2.2" stroke-linejoin="round"/>
      </svg>
    `;
    pointerEl.appendChild(pointerInner);

    hintEl = document.createElement("div");
    hintEl.className = "nm-hint";

    shadowRoot.appendChild(borderGlowEl);
    shadowRoot.appendChild(statusPillEl);
    shadowRoot.appendChild(ringEl);
    shadowRoot.appendChild(rippleEl);
    shadowRoot.appendChild(pointerEl);
    shadowRoot.appendChild(hintEl);

    (document.documentElement || document.body).appendChild(host);
  }

  function normalizeText(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/ä/g, "ae")
      .replace(/ö/g, "oe")
      .replace(/ü/g, "ue")
      .replace(/ß/g, "ss")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  function isElementVisible(el) {
    if (!el || !(el instanceof Element)) return false;
    const style = window.getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) {
      return false;
    }
    const rect = el.getBoundingClientRect();
    return rect.width >= 4 && rect.height >= 4;
  }

  function isInViewport(rect) {
    return (
      rect.bottom > 0 &&
      rect.right > 0 &&
      rect.top < window.innerHeight &&
      rect.left < window.innerWidth
    );
  }

  function getAriaLabelledByText(el) {
    const ids = (el.getAttribute("aria-labelledby") || "").trim();
    if (!ids) return "";
    return ids
      .split(/\s+/)
      .map((id) => document.getElementById(id)?.textContent?.trim() || "")
      .filter(Boolean)
      .join(" ");
  }

  function getAssociatedLabelText(el) {
    if (!(el instanceof HTMLElement)) return "";
    if (el.id) {
      const explicitLabel = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
      if (explicitLabel && explicitLabel.textContent) {
        return explicitLabel.textContent.trim();
      }
    }
    const wrappingLabel = el.closest("label");
    if (wrappingLabel && wrappingLabel.textContent) {
      return wrappingLabel.textContent.trim();
    }
    return "";
  }

  function extractElementLabel(el) {
    const parts = [];
    const ariaLabel = el.getAttribute("aria-label");
    if (ariaLabel) parts.push(ariaLabel);
    const labelledBy = getAriaLabelledByText(el);
    if (labelledBy) parts.push(labelledBy);
    if (el.getAttribute("title")) parts.push(el.getAttribute("title"));
    if (
      el instanceof HTMLInputElement ||
      el instanceof HTMLTextAreaElement ||
      el instanceof HTMLSelectElement
    ) {
      if ("placeholder" in el && el.placeholder) parts.push(el.placeholder);
      if (
        el instanceof HTMLInputElement &&
        (el.type === "submit" || el.type === "button") &&
        el.value
      ) {
        parts.push(el.value);
      }
      const assoc = getAssociatedLabelText(el);
      if (assoc) parts.push(assoc);
      if (el.name) parts.push(el.name.replace(/[_-]+/g, " "));
      if (el.id) parts.push(el.id.replace(/[_-]+/g, " "));
    }
    const imgWithAlt = el.querySelector && el.querySelector("img[alt]");
    if (imgWithAlt && imgWithAlt.getAttribute("alt")) {
      parts.push(imgWithAlt.getAttribute("alt"));
    }
    const text = (el.innerText || el.textContent || "").replace(/\s+/g, " ").trim();
    if (text && text.length <= 160 && !(el instanceof HTMLSelectElement)) {
      parts.push(text);
    }
    const primary = parts.find((p) => p && p.trim().length > 0) || "";
    return {
      display: primary.slice(0, 80),
      searchable: parts.join(" "),
    };
  }

  function scoreMatch(queryNorm, candidateNorm, rect, isInteractive, isEditable, mode) {
    if (!queryNorm || !candidateNorm) return 0;

    let score = 0;
    if (candidateNorm === queryNorm) {
      score = 100;
    } else if (candidateNorm.startsWith(queryNorm)) {
      score = 86;
    } else if (` ${candidateNorm} `.includes(` ${queryNorm} `)) {
      score = 78;
    } else if (candidateNorm.includes(queryNorm)) {
      score = 66;
    } else if (queryNorm.includes(candidateNorm) && candidateNorm.length >= 3) {
      score = 54;
    } else {
      const qTokens = queryNorm.split(" ").filter((t) => t.length >= 2);
      const cTokens = new Set(candidateNorm.split(" ").filter((t) => t.length >= 2));
      if (qTokens.length > 0) {
        const hits = qTokens.filter((t) => cTokens.has(t)).length;
        const ratio = hits / qTokens.length;
        if (ratio >= 0.5) {
          score = Math.round(42 + ratio * 24);
        }
      }
    }

    if (score === 0) return 0;
    if (isInViewport(rect)) score += 14;
    if (mode === "fill") {
      if (isEditable) score += 28;
    } else if (isInteractive && mode !== "look_here") {
      score += 10;
    }
    // Prefer compact specific controls over huge container wrappers.
    if (rect.width * rect.height > window.innerWidth * window.innerHeight * 0.45) {
      score -= 22;
    }
    return score;
  }

  function findTargetElement(label, mode) {
    const queryNorm = normalizeText(label);
    const selector = mode === "look_here" ? LOOK_SELECTOR : INTERACTIVE_SELECTOR;
    const nodes = Array.from(document.querySelectorAll(selector));

    let best = null;
    let bestScore = 0;
    const visibleCandidates = [];

    for (const el of nodes) {
      if (el.id === HOST_ID || !isElementVisible(el)) continue;
      const rect = el.getBoundingClientRect();
      const { display, searchable } = extractElementLabel(el);
      if (!searchable) continue;

      if (isInViewport(rect) && display && visibleCandidates.length < 12) {
        if (!visibleCandidates.includes(display)) {
          visibleCandidates.push(display);
        }
      }

      const candidateNorm = normalizeText(searchable);
      const interactive = el.matches(INTERACTIVE_SELECTOR);
      const editable =
        el.matches(EDITABLE_SELECTOR) ||
        (el instanceof HTMLLabelElement && Boolean(el.control));
      const score = scoreMatch(queryNorm, candidateNorm, rect, interactive, editable, mode);
      if (score > bestScore) {
        bestScore = score;
        best = { el, display: display || label };
      }
    }

    if (best && bestScore >= 48) {
      let resolvedEl = best.el;
      if (mode === "fill" && resolvedEl instanceof HTMLLabelElement && resolvedEl.control) {
        resolvedEl = resolvedEl.control;
      }
      return {
        found: true,
        el: resolvedEl,
        matchedText: best.display,
        candidates: visibleCandidates,
      };
    }
    return { found: false, el: null, matchedText: "", candidates: visibleCandidates.slice(0, 6) };
  }

  function positionOverlayForTarget(el, action, hintText) {
    if (!el || !ringEl || !pointerEl || !rippleEl || !hintEl) return null;

    const rect = el.getBoundingClientRect();
    const pad = 6;
    const left = Math.max(2, rect.left - pad);
    const top = Math.max(2, rect.top - pad);
    const width = Math.max(20, rect.width + pad * 2);
    const height = Math.max(20, rect.height + pad * 2);

    ringEl.style.transform = `translate3d(${left}px, ${top}px, 0)`;
    ringEl.style.width = `${width}px`;
    ringEl.style.height = `${height}px`;

    const centerX = Math.round(rect.left + rect.width * 0.5);
    const centerY = Math.round(rect.top + rect.height * 0.5);

    rippleEl.style.setProperty("--nm-rx", `${centerX}px`);
    rippleEl.style.setProperty("--nm-ry", `${centerY}px`);

    pointerEl.style.transform = `translate3d(${centerX}px, ${centerY}px, 0)`;
    lastPointerPos = { x: centerX, y: centerY };

    const label =
      hintText ||
      (action === "type_here" ? "Type here" : action === "look_here" ? "Look here" : "Click here");
    hintEl.textContent = label;

    const placeAbove = top > 48;
    const hintY = placeAbove
      ? Math.max(8, top - 38)
      : Math.min(window.innerHeight - 40, top + height + 10);
    const hintX = Math.max(10, Math.min(window.innerWidth - 260, left));
    hintEl.style.transform = `translate3d(${hintX}px, ${hintY}px, 0)`;

    return { centerX, centerY };
  }

  function stopTracking() {
    if (rafTrackingId !== null) {
      cancelAnimationFrame(rafTrackingId);
      rafTrackingId = null;
    }
    if (clearTimerId !== null) {
      clearTimeout(clearTimerId);
      clearTimerId = null;
    }
  }

  function clearHighlight(immediate = true) {
    stopTracking();
    activeTargetEl = null;
    if (!ringEl || !pointerEl || !rippleEl || !hintEl) return;

    if (immediate) {
      ringEl.classList.remove("is-visible", "is-type", "is-look", "is-confirmed");
      rippleEl.classList.remove("is-clicking", "is-burst");
      pointerEl.classList.remove("is-visible", "is-clicking", "is-pressing");
      hintEl.classList.remove("is-visible");
    }
  }

  function primePointerGlide() {
    pointerEl.style.transition = "none";
    pointerEl.style.transform = `translate3d(${lastPointerPos.x}px, ${lastPointerPos.y}px, 0)`;
    pointerEl.getBoundingClientRect();
    pointerEl.style.transition = "";
  }

  function triggerRippleBurst() {
    rippleEl.classList.remove("is-clicking", "is-burst");
    rippleEl.getBoundingClientRect();
    rippleEl.classList.add("is-burst");
  }

  function startTrackingTarget(el, action, hint) {
    const track = () => {
      if (!activeTargetEl || activeTargetEl !== el || !document.contains(el)) {
        return;
      }
      positionOverlayForTarget(el, action, hint);
      rafTrackingId = requestAnimationFrame(track);
    };
    rafTrackingId = requestAnimationFrame(track);
  }

  function highlightElement(command) {
    ensureOverlay();
    const { label = "", action = "click", hint = "" } = command;
    const result = findTargetElement(label, action);

    if (!result.found || !result.el) {
      return {
        found: false,
        matched_text: "",
        candidates: result.candidates,
      };
    }

    actionSequenceId += 1;
    stopTracking();
    activeTargetEl = result.el;
    activeAction = action;

    const rect = result.el.getBoundingClientRect();
    if (!isInViewport(rect)) {
      result.el.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    primePointerGlide();

    ringEl.classList.remove("is-type", "is-look", "is-confirmed");
    if (action === "type_here") {
      ringEl.classList.add("is-type");
    } else if (action === "look_here") {
      ringEl.classList.add("is-look");
    }

    positionOverlayForTarget(result.el, action, hint);
    ringEl.classList.add("is-visible");
    hintEl.classList.add("is-visible");

    const showClickAnimation = action === "click";
    pointerEl.classList.remove("is-pressing");
    pointerEl.classList.add("is-visible");
    pointerEl.classList.toggle("is-clicking", showClickAnimation);
    rippleEl.classList.remove("is-burst");
    rippleEl.classList.toggle("is-clicking", showClickAnimation);

    startTrackingTarget(result.el, action, hint);

    return {
      found: true,
      matched_text: result.matchedText,
      candidates: [],
    };
  }

  function dispatchMouseSequence(el) {
    const rect = el.getBoundingClientRect();
    const clientX = Math.round(rect.left + rect.width * 0.5);
    const clientY = Math.round(rect.top + rect.height * 0.5);
    const common = {
      bubbles: true,
      cancelable: true,
      view: window,
      clientX,
      clientY,
      button: 0,
    };

    try {
      el.dispatchEvent(new PointerEvent("pointerdown", { ...common, pointerId: 1, isPrimary: true }));
    } catch {
      // Ignore environments without PointerEvent constructor support.
    }
    el.dispatchEvent(new MouseEvent("mousedown", common));
    if (el instanceof HTMLElement) {
      el.focus({ preventScroll: true });
    }
    try {
      el.dispatchEvent(new PointerEvent("pointerup", { ...common, pointerId: 1, isPrimary: true }));
    } catch {
      // Ignore.
    }
    el.dispatchEvent(new MouseEvent("mouseup", common));
    if (el instanceof HTMLElement) {
      el.click();
    } else {
      el.dispatchEvent(new MouseEvent("click", common));
    }
  }

  function setNativeValue(el, value) {
    const proto =
      el instanceof HTMLTextAreaElement
        ? HTMLTextAreaElement.prototype
        : el instanceof HTMLSelectElement
          ? HTMLSelectElement.prototype
          : HTMLInputElement.prototype;
    const descriptor = Object.getOwnPropertyDescriptor(proto, "value");
    if (descriptor && typeof descriptor.set === "function") {
      descriptor.set.call(el, value);
    } else {
      el.value = value;
    }
  }

  function submitField(el) {
    const keyOpts = { key: "Enter", code: "Enter", keyCode: 13, which: 13, bubbles: true, cancelable: true };
    el.dispatchEvent(new KeyboardEvent("keydown", keyOpts));
    el.dispatchEvent(new KeyboardEvent("keypress", keyOpts));
    el.dispatchEvent(new KeyboardEvent("keyup", keyOpts));

    const form = el instanceof HTMLElement ? el.closest("form") : null;
    if (form instanceof HTMLFormElement) {
      if (typeof form.requestSubmit === "function") {
        try {
          form.requestSubmit();
          return;
        } catch {
          // Fall back to submit button click or form.submit().
        }
      }
      const submitBtn = form.querySelector("button[type='submit'], input[type='submit'], button:not([type])");
      if (submitBtn instanceof HTMLElement) {
        submitBtn.click();
      } else {
        form.submit();
      }
    }
  }

  async function performClickCommand(command, sendResponse) {
    ensureOverlay();
    const { label = "", hint = "" } = command;
    const result = findTargetElement(label, "click");
    if (!result.found || !result.el) {
      sendResponse({ found: false, matched_text: "", candidates: result.candidates });
      return;
    }

    const seq = ++actionSequenceId;
    stopTracking();
    activeTargetEl = result.el;
    activeAction = "click";

    const rect = result.el.getBoundingClientRect();
    if (!isInViewport(rect)) {
      result.el.scrollIntoView({ behavior: "smooth", block: "center" });
      await sleep(260);
    }
    if (seq !== actionSequenceId) {
      sendResponse({ found: true, matched_text: result.matchedText, clicked: false });
      return;
    }

    const displayHint = hint || `Clicking "${result.matchedText.slice(0, 32)}"`;
    primePointerGlide();
    ringEl.classList.remove("is-type", "is-look", "is-confirmed");
    positionOverlayForTarget(result.el, "click", displayHint);
    ringEl.classList.add("is-visible");
    hintEl.classList.add("is-visible");
    pointerEl.classList.remove("is-clicking", "is-pressing");
    pointerEl.classList.add("is-visible");
    rippleEl.classList.remove("is-clicking", "is-burst");

    // Wait for cursor glide to reach the target cleanly.
    await sleep(390);
    if (seq !== actionSequenceId || !document.contains(result.el)) {
      sendResponse({ found: true, matched_text: result.matchedText, clicked: false });
      return;
    }

    // Visible click press + ripple burst + green confirmation flash.
    positionOverlayForTarget(result.el, "click", displayHint);
    pointerEl.classList.add("is-pressing");
    triggerRippleBurst();
    ringEl.classList.add("is-confirmed");
    await sleep(140);
    pointerEl.classList.remove("is-pressing");

    // Ack right before clicking so link navigation cannot drop the response.
    sendResponse({ found: true, matched_text: result.matchedText, clicked: true });

    setTimeout(() => {
      if (!document.contains(result.el)) return;
      isAgentActing = true;
      try {
        dispatchMouseSequence(result.el);
      } finally {
        isAgentActing = false;
      }
      clearTimerId = setTimeout(() => {
        if (seq === actionSequenceId) {
          clearHighlight(true);
        }
      }, 420);
    }, 20);
  }

  async function performFillCommand(command, sendResponse) {
    ensureOverlay();
    const { label = "", value = "", submit = false, hint = "" } = command;
    const result = findTargetElement(label, "fill");
    if (!result.found || !result.el) {
      sendResponse({ found: false, matched_text: "", candidates: result.candidates });
      return;
    }

    const el = result.el;
    const seq = ++actionSequenceId;
    stopTracking();
    activeTargetEl = el;
    activeAction = "type_here";

    const rect = el.getBoundingClientRect();
    if (!isInViewport(rect)) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      await sleep(260);
    }
    if (seq !== actionSequenceId) {
      sendResponse({ found: true, matched_text: result.matchedText, filled: false });
      return;
    }

    const displayHint = hint || `Filling "${result.matchedText.slice(0, 28)}"`;
    primePointerGlide();
    ringEl.classList.remove("is-look", "is-confirmed");
    ringEl.classList.add("is-type");
    positionOverlayForTarget(el, "type_here", displayHint);
    ringEl.classList.add("is-visible");
    hintEl.classList.add("is-visible");
    pointerEl.classList.remove("is-clicking", "is-pressing");
    pointerEl.classList.add("is-visible");
    rippleEl.classList.remove("is-clicking", "is-burst");

    // Glide cursor to input and visibly click into it.
    await sleep(360);
    if (seq !== actionSequenceId || !document.contains(el)) {
      sendResponse({ found: true, matched_text: result.matchedText, filled: false });
      return;
    }

    positionOverlayForTarget(el, "type_here", displayHint);
    pointerEl.classList.add("is-pressing");
    triggerRippleBurst();
    await sleep(110);
    pointerEl.classList.remove("is-pressing");

    isAgentActing = true;
    try {
      if (el instanceof HTMLElement) {
        el.focus({ preventScroll: true });
      }

      if (el instanceof HTMLSelectElement) {
        const wantNorm = normalizeText(value);
        const options = Array.from(el.options);
        const match =
          options.find((opt) => normalizeText(opt.text) === wantNorm || normalizeText(opt.value) === wantNorm) ||
          options.find((opt) => normalizeText(opt.text).includes(wantNorm));
        if (!match) {
          sendResponse({
            found: true,
            matched_text: result.matchedText,
            error: `option '${value}' not found`,
          });
          return;
        }
        setNativeValue(el, match.value);
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
      } else if (el instanceof HTMLInputElement && (el.type === "checkbox" || el.type === "radio")) {
        const wantChecked = !["false", "0", "no", "off", "unchecked"].includes(
          String(value).trim().toLowerCase()
        );
        if (el.checked !== wantChecked) {
          el.click();
        }
      } else if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
        // Visible step-by-step typing animation (capped at ~420ms so voice stays snappy).
        const text = String(value);
        const steps = Math.min(Math.max(text.length, 1), 14);
        const stepDelay = steps > 1 ? Math.min(34, Math.floor(380 / steps)) : 0;
        for (let i = 1; i <= steps; i += 1) {
          const endIdx = Math.ceil((text.length * i) / steps);
          setNativeValue(el, text.slice(0, endIdx));
          el.dispatchEvent(new Event("input", { bubbles: true }));
          if (i < steps && stepDelay > 0) {
            await sleep(stepDelay);
          }
        }
        el.dispatchEvent(new Event("change", { bubbles: true }));
      } else if (el instanceof HTMLElement && el.isContentEditable) {
        el.textContent = String(value);
        el.dispatchEvent(new Event("input", { bubbles: true }));
      } else {
        sendResponse({
          found: true,
          matched_text: result.matchedText,
          error: "element is not editable",
        });
        return;
      }
    } finally {
      isAgentActing = false;
    }

    ringEl.classList.add("is-confirmed");

    // Ack before optional form submit so navigation does not drop the response.
    sendResponse({ found: true, matched_text: result.matchedText, filled: true });

    if (submit) {
      setTimeout(() => {
        if (!document.contains(el)) return;
        isAgentActing = true;
        try {
          submitField(el);
        } finally {
          isAgentActing = false;
        }
      }, 60);
    }

    clearTimerId = setTimeout(() => {
      if (seq === actionSequenceId) {
        clearHighlight(true);
      }
    }, 520);
  }

  function performScrollCommand(command) {
    ensureOverlay();
    const direction = command.direction || "down";
    const delta = Math.round(window.innerHeight * 0.72);
    if (direction === "up") {
      window.scrollBy({ top: -delta, behavior: "smooth" });
    } else if (direction === "top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (direction === "bottom") {
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "smooth" });
    } else {
      window.scrollBy({ top: delta, behavior: "smooth" });
    }
    return { found: true, direction };
  }

  function setGuideActive(active, guideLabel) {
    ensureOverlay();
    if (guideLabel && statusTextEl) {
      statusTextEl.textContent = guideLabel;
    }
    borderGlowEl.classList.toggle("is-active", Boolean(active));
    statusPillEl.classList.toggle("is-active", Boolean(active));
    if (!active) {
      clearHighlight(true);
    }
    return { found: true, active: Boolean(active) };
  }

  // Auto-dismiss with a brief green confirmation flash when the person manually clicks the highlighted target.
  document.addEventListener(
    "click",
    (event) => {
      if (isAgentActing || !activeTargetEl || !ringEl) return;
      const target = event.target;
      if (target instanceof Node && (target === activeTargetEl || activeTargetEl.contains(target))) {
        stopTracking();
        ringEl.classList.add("is-confirmed");
        rippleEl.classList.remove("is-clicking");
        pointerEl.classList.remove("is-clicking");
        clearTimerId = setTimeout(() => clearHighlight(true), 320);
      }
    },
    true
  );

  // ---------- Quest trail: thin roadmap strip on the right edge ----------
  const TRAIL_ID = "nukemars-quest-trail";
  const TRAIL_WIDTH = 88;

  function setQuestTrail(visible) {
    let frame = document.getElementById(TRAIL_ID);
    if (!visible) {
      if (frame) frame.remove();
      return { found: true, visible: false };
    }
    if (!frame) {
      frame = document.createElement("iframe");
      frame.id = TRAIL_ID;
      frame.src = chrome.runtime.getURL("quest-trail/trail.html");
      frame.title = "Quest roadmap";
      frame.setAttribute("allowtransparency", "true");
      frame.style.cssText = [
        "position:fixed",
        "top:0",
        "right:0",
        `width:${TRAIL_WIDTH}px`,
        "height:100vh",
        "border:0",
        "margin:0",
        "padding:0",
        "z-index:2147483646",
        "box-shadow:-4px 0 0 rgba(0,0,0,.25)",
        "color-scheme:normal",
      ].join(";");
      (document.body || document.documentElement).appendChild(frame);
    }
    return { found: true, visible: true };
  }

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (!message || typeof message !== "object") {
      return false;
    }
    if (message.type === "quest_trail") {
      sendResponse(setQuestTrail(Boolean(message.visible)));
      return false;
    }
    if (message.type === "highlight") {
      sendResponse(highlightElement(message));
      return false;
    }
    if (message.type === "click") {
      performClickCommand(message, sendResponse);
      return true;
    }
    if (message.type === "fill") {
      performFillCommand(message, sendResponse);
      return true;
    }
    if (message.type === "scroll") {
      sendResponse(performScrollCommand(message));
      return false;
    }
    if (message.type === "clear") {
      clearHighlight(true);
      sendResponse({ found: true });
      return false;
    }
    if (message.type === "set_active") {
      sendResponse(setGuideActive(message.active, message.guide_label));
      return false;
    }
    return false;
  });
})();
