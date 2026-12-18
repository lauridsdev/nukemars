/* Wizard animations helper: poke reaction + replay. No dependencies. */
(function () {
  function poke(btn) {
    btn.classList.remove('on');
    void btn.offsetWidth; // restart the CSS animation
    btn.classList.add('on');
    clearTimeout(btn._wzTimer);
    btn._wzTimer = setTimeout(function () { btn.classList.remove('on'); }, 1550);
  }
  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('[data-wz-poke]');
    if (btn) poke(btn);
  });
  window.WizardAnimations = {
    poke: poke,
    // Restart every animation inside an element (e.g. replay the entrance or exit).
    replay: function (el) {
      var copy = el.cloneNode(true);
      el.parentNode.replaceChild(copy, el);
      return copy;
    }
  };
})();
