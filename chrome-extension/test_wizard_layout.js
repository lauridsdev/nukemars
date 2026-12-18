const assert = require("node:assert/strict");
const test = require("node:test");

const {
  DEFAULT_WIZARD_SIZE,
  computeDockPosition,
  computeWizardPlacement,
  pickWizardQuip,
} = require("./wizard_layout.js");

const VIEWPORT = { width: 1280, height: 800 };

function overlaps(pos, size, rect) {
  const right = rect.left + rect.width;
  const bottom = rect.top + rect.height;
  return (
    pos.x < right &&
    pos.x + size.width > rect.left &&
    pos.y < bottom &&
    pos.y + size.height > rect.top
  );
}

function insideViewport(pos, size, viewport, pad = 12) {
  return (
    pos.x >= pad &&
    pos.y >= pad &&
    pos.x + size.width <= viewport.width - pad &&
    pos.y + size.height <= viewport.height - pad
  );
}

test("dock position rests in the bottom-right corner facing left", () => {
  const pos = computeDockPosition(VIEWPORT, DEFAULT_WIZARD_SIZE);

  assert.equal(pos.side, "dock");
  assert.equal(pos.facing, "left");
  assert.equal(pos.bubblePlacement, "above");
  assert.ok(insideViewport(pos, DEFAULT_WIZARD_SIZE, VIEWPORT));
  assert.ok(pos.x > VIEWPORT.width * 0.75);
  assert.ok(pos.y > VIEWPORT.height * 0.65);
});

test("places wizard to the right of a centered field facing left without overlap", () => {
  const field = { left: 420, top: 320, width: 260, height: 48 };

  const pos = computeWizardPlacement(field, VIEWPORT, DEFAULT_WIZARD_SIZE);

  assert.equal(pos.side, "right");
  assert.equal(pos.facing, "left");
  assert.equal(overlaps(pos, DEFAULT_WIZARD_SIZE, field), false);
  assert.ok(insideViewport(pos, DEFAULT_WIZARD_SIZE, VIEWPORT));
});

test("flips wizard to the left side facing right when target is near the right edge", () => {
  const rightButton = { left: 1080, top: 340, width: 170, height: 44 };

  const pos = computeWizardPlacement(rightButton, VIEWPORT, DEFAULT_WIZARD_SIZE);

  assert.equal(pos.side, "left");
  assert.equal(pos.facing, "right");
  assert.equal(overlaps(pos, DEFAULT_WIZARD_SIZE, rightButton), false);
  assert.ok(insideViewport(pos, DEFAULT_WIZARD_SIZE, VIEWPORT));
});

test("places wizard above a full-width lower banner without overlap", () => {
  const wideBar = { left: 20, top: 560, width: 1240, height: 80 };

  const pos = computeWizardPlacement(wideBar, VIEWPORT, DEFAULT_WIZARD_SIZE);

  assert.equal(pos.side, "above");
  assert.equal(overlaps(pos, DEFAULT_WIZARD_SIZE, wideBar), false);
  assert.ok(insideViewport(pos, DEFAULT_WIZARD_SIZE, VIEWPORT));
});

test("places wizard below a full-width top header and keeps bubble visible", () => {
  const headerBar = { left: 20, top: 10, width: 1240, height: 70 };

  const pos = computeWizardPlacement(headerBar, VIEWPORT, DEFAULT_WIZARD_SIZE);

  assert.equal(pos.side, "below");
  assert.equal(overlaps(pos, DEFAULT_WIZARD_SIZE, headerBar), false);
  assert.ok(insideViewport(pos, DEFAULT_WIZARD_SIZE, VIEWPORT));
});

test("moves speech bubble below wizard when anchored near top of viewport", () => {
  const topButton = { left: 300, top: 12, width: 180, height: 36 };

  const pos = computeWizardPlacement(topButton, VIEWPORT, DEFAULT_WIZARD_SIZE);

  assert.equal(pos.bubblePlacement, "below");
  assert.ok(insideViewport(pos, DEFAULT_WIZARD_SIZE, VIEWPORT));
});

test("falls back inside viewport when target fills the entire screen", () => {
  const giantContainer = { left: 0, top: 0, width: 1280, height: 800 };

  const pos = computeWizardPlacement(giantContainer, VIEWPORT, DEFAULT_WIZARD_SIZE);

  assert.equal(pos.side, "fallback");
  assert.ok(insideViewport(pos, DEFAULT_WIZARD_SIZE, VIEWPORT));
});

test("null target returns dock placement", () => {
  const pos = computeWizardPlacement(null, VIEWPORT, DEFAULT_WIZARD_SIZE);

  assert.equal(pos.side, "dock");
});

test("pickWizardQuip returns non-empty varied lines across events and actions", () => {
  const a = pickWizardQuip("highlight", "click", 0);
  const b = pickWizardQuip("highlight", "click", 1);
  const typeQuip = pickWizardQuip("highlight", "type_here", 0);
  const pokeQuip = pickWizardQuip("poke", "click", 2);
  const confirmQuip = pickWizardQuip("confirmed", "click", 0);
  const scrollUpQuip = pickWizardQuip("scroll", "up", 0);

  assert.ok(a.length > 0);
  assert.notEqual(a, b);
  assert.ok(typeQuip.length > 0);
  assert.ok(pokeQuip.length > 0);
  assert.ok(confirmQuip.length > 0);
  assert.ok(scrollUpQuip.length > 0);
});
