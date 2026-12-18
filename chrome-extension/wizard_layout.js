/* Pure placement and quip helpers for the pixel wizard companion.
 *
 * Kept DOM-free so placement math and quip selection can be unit tested
 * directly in Node just like matcher.js.
 */

(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.NukemarsWizardLayout = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const DEFAULT_WIZARD_SIZE = Object.freeze({ width: 110, height: 158 });
  const DEFAULT_OPTIONS = Object.freeze({
    gap: 16,
    pad: 12,
    bubbleHeight: 54,
    dockRight: 20,
    dockBottom: 16,
  });

  const QUIPS = Object.freeze({
    entrance: Object.freeze([
      "Quest mode ON.",
      "Bureaucracy? Easy mode.",
      "Let's speedrun this form.",
    ]),
    click: Object.freeze([
      "Tap right here, boss.",
      "This button right here.",
      "Locked on. Click away.",
      "Your move, hero.",
    ]),
    type_here: Object.freeze([
      "Drop your info here.",
      "Type away, hero.",
      "Your turn on the keys.",
      "Fill this bad boy in.",
    ]),
    look_here: Object.freeze([
      "Peep this detail.",
      "Heads up right here.",
      "Worth a quick look.",
    ]),
    acting_click: Object.freeze([
      "Casting click spell...",
      "Zap! Clicking that.",
    ]),
    acting_fill: Object.freeze([
      "Typing magic...",
      "Summoning keystrokes...",
    ]),
    confirmed: Object.freeze([
      "Nice! +10 XP",
      "Clean click!",
      "Smooth move.",
      "Nailed it! +10 XP",
      "GG, next step.",
    ]),
    poke: Object.freeze([
      "Hey! Watch the hat!",
      "Whoa—ticklish!",
      "Careful, +5 wizard staff.",
      "Certified anti-bureaucracy.",
      "Deal with it.",
      "No form can stop us.",
    ]),
    scroll_down: Object.freeze([
      "Deeper into the dungeon...",
      "Scrolling down.",
    ]),
    scroll_up: Object.freeze([
      "Back up we go!",
      "Scrolling up.",
    ]),
    exit: Object.freeze([
      "Poof! GG.",
      "Quest wrap. Peace out.",
    ]),
  });

  function clamp(value, min, max) {
    if (max < min) return min;
    return Math.min(Math.max(value, min), max);
  }

  function normalizeRect(rect) {
    const left = Number(rect && rect.left) || 0;
    const top = Number(rect && rect.top) || 0;
    const width = Math.max(0, Number(rect && rect.width) || 0);
    const height = Math.max(0, Number(rect && rect.height) || 0);
    const right = Number.isFinite(rect && rect.right) ? rect.right : left + width;
    const bottom = Number.isFinite(rect && rect.bottom) ? rect.bottom : top + height;
    return { left, top, width, height, right, bottom };
  }

  function overlapArea(a, b) {
    const dx = Math.min(a.left + a.width, b.right) - Math.max(a.left, b.left);
    const dy = Math.min(a.top + a.height, b.bottom) - Math.max(a.top, b.top);
    return dx > 0 && dy > 0 ? dx * dy : 0;
  }

  function bubblePlacementFor(y, pad, bubbleHeight) {
    return y >= pad + bubbleHeight ? "above" : "below";
  }

  function computeDockPosition(viewport, wizardSize = DEFAULT_WIZARD_SIZE, options = {}) {
    const vpW = Math.max(1, Number(viewport && viewport.width) || 1280);
    const vpH = Math.max(1, Number(viewport && viewport.height) || 800);
    const wizW = Math.max(1, Number(wizardSize && wizardSize.width) || DEFAULT_WIZARD_SIZE.width);
    const wizH = Math.max(1, Number(wizardSize && wizardSize.height) || DEFAULT_WIZARD_SIZE.height);
    const pad = options.pad ?? DEFAULT_OPTIONS.pad;
    const bubbleHeight = options.bubbleHeight ?? DEFAULT_OPTIONS.bubbleHeight;
    const dockRight = options.dockRight ?? DEFAULT_OPTIONS.dockRight;
    const dockBottom = options.dockBottom ?? DEFAULT_OPTIONS.dockBottom;

    const x = Math.round(clamp(vpW - wizW - dockRight, pad, vpW - wizW - pad));
    const y = Math.round(clamp(vpH - wizH - dockBottom, pad, vpH - wizH - pad));

    return {
      x,
      y,
      side: "dock",
      facing: "left",
      bubblePlacement: bubblePlacementFor(y, pad, bubbleHeight),
    };
  }

  function computeWizardPlacement(
    targetRect,
    viewport,
    wizardSize = DEFAULT_WIZARD_SIZE,
    options = {},
  ) {
    const vpW = Math.max(1, Number(viewport && viewport.width) || 1280);
    const vpH = Math.max(1, Number(viewport && viewport.height) || 800);
    const wizW = Math.max(1, Number(wizardSize && wizardSize.width) || DEFAULT_WIZARD_SIZE.width);
    const wizH = Math.max(1, Number(wizardSize && wizardSize.height) || DEFAULT_WIZARD_SIZE.height);
    const gap = options.gap ?? DEFAULT_OPTIONS.gap;
    const pad = options.pad ?? DEFAULT_OPTIONS.pad;
    const bubbleHeight = options.bubbleHeight ?? DEFAULT_OPTIONS.bubbleHeight;

    if (!targetRect) {
      return computeDockPosition(viewport, { width: wizW, height: wizH }, options);
    }

    const rect = normalizeRect(targetRect);
    const centerX = rect.left + rect.width * 0.5;
    const centerY = rect.top + rect.height * 0.5;
    // Align the wizard's eyes/upper torso slightly above the field center so he
    // feels like he is standing beside it rather than floating away.
    const sideY = Math.round(clamp(centerY - wizH * 0.56, pad, vpH - wizH - pad));
    const horizX = Math.round(clamp(centerX - wizW * 0.5, pad, vpW - wizW - pad));

    // Natural sprite faces slightly left (staff on left), so standing on the
    // right side looks directly at the target without flipping.
    const rightX = Math.round(rect.right + gap);
    if (rightX + wizW <= vpW - pad && rightX >= pad) {
      return {
        x: rightX,
        y: sideY,
        side: "right",
        facing: "left",
        bubblePlacement: bubblePlacementFor(sideY, pad, bubbleHeight),
      };
    }

    const leftX = Math.round(rect.left - gap - wizW);
    if (leftX >= pad && leftX + wizW <= vpW - pad) {
      return {
        x: leftX,
        y: sideY,
        side: "left",
        facing: "right",
        bubblePlacement: bubblePlacementFor(sideY, pad, bubbleHeight),
      };
    }

    const aboveY = Math.round(rect.top - gap - wizH);
    if (aboveY >= pad && aboveY + wizH <= vpH - pad) {
      return {
        x: horizX,
        y: aboveY,
        side: "above",
        facing: centerX < vpW * 0.5 ? "right" : "left",
        bubblePlacement: bubblePlacementFor(aboveY, pad, bubbleHeight),
      };
    }

    const belowY = Math.round(rect.bottom + gap);
    if (belowY + wizH <= vpH - pad && belowY >= pad) {
      return {
        x: horizX,
        y: belowY,
        side: "below",
        facing: centerX < vpW * 0.5 ? "right" : "left",
        bubblePlacement: bubblePlacementFor(belowY, pad, bubbleHeight),
      };
    }

    // Target fills most of the viewport: pick the bottom corner with least overlap.
    const bottomY = Math.round(clamp(vpH - wizH - pad, pad, vpH - wizH - pad));
    const brBox = {
      left: Math.round(clamp(vpW - wizW - pad, pad, vpW - wizW - pad)),
      top: bottomY,
      width: wizW,
      height: wizH,
    };
    const blBox = {
      left: pad,
      top: bottomY,
      width: wizW,
      height: wizH,
    };
    const brOverlap = overlapArea(brBox, rect);
    const blOverlap = overlapArea(blBox, rect);
    const useLeft = blOverlap < brOverlap;
    const chosen = useLeft ? blBox : brBox;

    return {
      x: chosen.left,
      y: chosen.top,
      side: "fallback",
      facing: useLeft ? "right" : "left",
      bubblePlacement: bubblePlacementFor(chosen.top, pad, bubbleHeight),
    };
  }

  function pickWizardQuip(eventKind, action = "click", index = 0) {
    let bucketKey = eventKind;
    if (eventKind === "highlight") {
      if (action === "type_here") bucketKey = "type_here";
      else if (action === "look_here") bucketKey = "look_here";
      else bucketKey = "click";
    } else if (eventKind === "scroll") {
      bucketKey = action === "up" || action === "top" ? "scroll_up" : "scroll_down";
    }
    const list = QUIPS[bucketKey] || QUIPS.click;
    const safeIndex = Math.abs(Math.trunc(Number(index) || 0)) % list.length;
    return list[safeIndex];
  }

  return {
    DEFAULT_WIZARD_SIZE,
    computeDockPosition,
    computeWizardPlacement,
    pickWizardQuip,
  };
});
