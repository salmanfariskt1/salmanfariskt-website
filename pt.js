/* Product Thinking: scroll-driven hero and card deck (wide screens, motion allowed), case tabs, slide viewer.
   Without JS the page reads top to bottom: hero, cards, method, and the first case with the tab list. */
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  var wide = window.matchMedia('(min-width: 1024px) and (prefers-reduced-motion: no-preference)');

  // ---- Scroll progress: each [data-scrub] section gets --p from 0 to 1 while its sticky stage is pinned
  var scrubs = Array.prototype.slice.call(document.querySelectorAll('[data-scrub]'));
  var deck = document.querySelector('.pt-deck');
  var cards = deck ? Array.prototype.slice.call(deck.querySelectorAll('.pt-card')) : [];
  var ticking = false;

  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function ease(t) { return 1 - Math.pow(1 - t, 3); }
  function mix(a, b, t) { return a + (b - a) * t; }

  function layoutDeck(p) {
    var n = cards.length, mid = (n - 1) / 2;
    var stageW = deck.clientWidth;
    var gap = 16, cw = Math.min(236, (stageW - 48 - gap * (n - 1)) / n);
    deck.style.setProperty('--cw', cw + 'px');
    var ch = cw * 4 / 3;
    var fan = ease(clamp(p / 0.5, 0, 1));          // pile -> arc
    var flat = ease(clamp((p - 0.55) / 0.35, 0, 1)); // arc -> row
    var R = cw * 3.4;
    cards.forEach(function (c, i) {
      var k = i - mid;
      // pile: stacked with a slight spread, like a deck in hand
      var px = k * 6, py = 40 + Math.abs(k) * 4, pr = k * 3;
      // arc: rotated around a point below the cards
      var a = k * 13 * Math.PI / 180;
      var ax = R * Math.sin(a), ay = R * (1 - Math.cos(a)), ar = k * 13;
      // row: flat and evenly spaced
      var rx = k * (cw + gap), ry = 0, rr = 0;
      var x = mix(mix(px, ax, fan), rx, flat);
      var y = mix(mix(py, ay, fan), ry, flat);
      var r = mix(mix(pr, ar, fan), rr, flat);
      c.style.transform = 'translate(' + (x - cw / 2) + 'px,' + (y - ch / 2) + 'px) rotate(' + r + 'deg)';
      c.style.zIndex = String(10 - Math.round(Math.abs(k)));
    });
  }

  function update() {
    ticking = false;
    var vh = window.innerHeight;
    scrubs.forEach(function (s) {
      var r = s.getBoundingClientRect();
      var span = r.height - vh;
      var p = span > 0 ? clamp(-r.top / span, 0, 1) : 0;
      s.style.setProperty('--p', p.toFixed(4));
      if (s === deck && wide.matches) layoutDeck(p);
    });
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  function reset() {
    if (!wide.matches) cards.forEach(function (c) { c.style.transform = ''; c.style.zIndex = ''; });
    update();
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  if (wide.addEventListener) wide.addEventListener('change', reset);
  reset();

  // ---- Case tabs (WAI-ARIA tabs with arrow keys)
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.pt-tab'));
  function select(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { select(t); });
    t.addEventListener('keydown', function (e) {
      var j = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (j === undefined) return;
      e.preventDefault();
      select(tabs[(j + tabs.length) % tabs.length], true);
    });
  });
  // Cards and #case-… links open their tab and bring the viewer into view
  function openCase(id, smooth) {
    var tab = document.getElementById('tab-' + id);
    if (!tab) return false;
    select(tab);
    var viewer = document.getElementById('cases');
    viewer.scrollIntoView({ behavior: smooth && !window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'auto', block: 'start' });
    document.getElementById('case-' + id).focus({ preventScroll: true });
    return true;
  }
  document.querySelectorAll('a[href^="#case-"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (openCase(a.getAttribute('href').slice(6), true)) { e.preventDefault(); history.replaceState(null, '', a.getAttribute('href')); }
    });
  });
  if (/^#case-/.test(location.hash)) openCase(location.hash.slice(6), false);

  // ---- Slides open in a dialog; the iframe loads only when asked
  var dlg = document.getElementById('pt-slides');
  if (dlg && dlg.showModal) {
    var frame = dlg.querySelector('iframe');
    var title = document.getElementById('pt-slides-t');
    var opener = null;
    document.querySelectorAll('[data-slides]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        opener = btn;
        var h = btn.closest('article') && btn.closest('article').querySelector('h3');
        var name = h ? h.textContent : 'Slide deck';
        title.textContent = name;
        frame.title = name + ', slides';
        frame.src = btn.getAttribute('data-slides');
        dlg.showModal();
      });
    });
    dlg.querySelector('[data-close]').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', function () { frame.src = 'about:blank'; if (opener) opener.focus(); });
  }
})();
