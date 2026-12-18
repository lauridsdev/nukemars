const assert = require("node:assert/strict");
const test = require("node:test");

const { normalizeText, labelScore } = require("./matcher.js");

const VIEWPORT_BONUS = 8;

test("buy link prefers the visible words over the long tooltip", () => {
  const query = normalizeText("Jetzt kaufen");
  const buy = labelScore(
    query,
    "Jetzt kaufen",
    "Hier geht's zum Kauf der Digitalen Vignette, Streckenmaut und slowenischen E-Vignette",
  );

  assert.equal(buy, 130);
});

test("product link beats the news banner even when the banner is on screen", () => {
  const query = normalizeText("Digitale Vignette");
  const product = labelScore(
    query,
    "Digitale Vignette",
    "Mehr Infos zur Digitalen Vignette",
  );
  const banner = labelScore(
    query,
    "Digitale Jahres-Vignette 2027 ab sofort erhältlich",
    "",
  );

  assert.ok(product > banner + VIEWPORT_BONUS);
});

test("tooltip-only match stays below a visible exact label", () => {
  const query = normalizeText("Akzeptieren");
  const visible = labelScore(query, "Akzeptieren", "Alle akzeptieren");
  const tooltipOnly = labelScore(query, "", "Alle akzeptieren");

  assert.ok(visible > tooltipOnly);
  assert.ok(tooltipOnly > 0);
});
