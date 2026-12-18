/* Label scoring for the overlay.

The ASFINAG shop puts a long tooltip in `title` (for example the buy link's
title is a full sentence, while the visible words are "Jetzt kaufen").
Scoring that tooltip together with the visible text made a news banner beat
the real control. Visible words decide the match. A tooltip is only a fallback.
*/

(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.NukemarsMatch = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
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

  function textMatchScore(queryNorm, candidateNorm) {
    if (!queryNorm || !candidateNorm) return 0;
    if (candidateNorm === queryNorm) return 100;
    if (candidateNorm.startsWith(queryNorm)) return 86;
    if (` ${candidateNorm} `.includes(` ${queryNorm} `)) return 78;
    if (candidateNorm.includes(queryNorm)) return 66;

    const queryTokens = queryNorm.split(" ").filter((token) => token.length >= 2);
    const candidateTokens = new Set(
      candidateNorm.split(" ").filter((token) => token.length >= 2),
    );
    if (queryTokens.length === 0) return 0;
    const hits = queryTokens.filter((token) => candidateTokens.has(token)).length;
    const ratio = hits / queryTokens.length;
    if (ratio >= 0.5) return Math.round(42 + ratio * 24);
    return 0;
  }

  function labelScore(queryNorm, visibleText, accessibleText) {
    const visibleNorm = normalizeText(visibleText);
    const accessibleNorm = normalizeText(accessibleText);
    const visibleScore = textMatchScore(queryNorm, visibleNorm);
    let score = 0;
    if (visibleScore >= 78) {
      // Exact or whole-phrase text on screen outranks a longer tooltip.
      score = visibleScore + 30;
    } else if (visibleScore > 0) {
      score = visibleScore;
    } else {
      const accessScore = textMatchScore(queryNorm, accessibleNorm);
      score = accessScore > 0 ? Math.min(accessScore, 64) : 0;
    }
    if (score === 0) return 0;
    if (visibleNorm && visibleNorm.length > queryNorm.length + 16) {
      const extra = visibleNorm.length - queryNorm.length;
      score -= Math.min(28, Math.round(extra / 3));
    }
    return score;
  }

  return { normalizeText, textMatchScore, labelScore };
});
