/* Flowing stack hero: cards pile, then fan out; tilt toward the pointer; drift apart on scroll.
   Without JS the cards sit in a gentle fan set by the inline fallback below. */
(function () {
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  [].slice.call(document.querySelectorAll('[data-fs]')).forEach(function (band) {
    var scene = band.querySelector('.fs-scene'), rig = band.querySelector('.fs-rig');
    var items = [].slice.call(rig.children), n = items.length, mid = (n - 1) / 2, open = false;
    function place() {
      var w = scene.clientWidth, cw = items[0].offsetWidth;
      var gap = Math.min(cw * 0.66, (w - cw) / Math.max(1, n - 1));
      items.forEach(function (li, i) {
        var k = i - mid, x, y, z, r;
        if (open) { x = k * gap; y = Math.abs(k) * 12; z = -Math.abs(k) * 26; r = k * 4; }
        else { x = k * 12; y = k * -9; z = i * 34; r = k * 2.5; }
        li.style.setProperty('--x', x.toFixed(1) + 'px'); li.style.setProperty('--y', y.toFixed(1) + 'px');
        li.style.setProperty('--z', z.toFixed(1) + 'px'); li.style.setProperty('--r', r.toFixed(1) + 'deg');
      });
    }
    if (still) { open = true; place(); window.addEventListener('resize', place); return; }
    place();
    setTimeout(function () { open = true; place(); }, 450);
    window.addEventListener('resize', place);
    var ticking = false;
    function drift() {
      ticking = false;
      var r = band.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height)));
      items.forEach(function (li, i) { var k = i - mid; li.style.setProperty('--dy', (-p * (40 + Math.abs(k) * 50)).toFixed(1) + 'px'); });
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(drift); } }, { passive: true });
    if (fine) {
      band.addEventListener('pointermove', function (e) {
        var b = band.getBoundingClientRect(), nx = (e.clientX - b.left) / b.width - .5, ny = (e.clientY - b.top) / b.height - .5;
        rig.style.setProperty('--ry', (-10 + nx * 16).toFixed(2) + 'deg'); rig.style.setProperty('--rx', (6 - ny * 10).toFixed(2) + 'deg');
      });
      band.addEventListener('pointerleave', function () { rig.style.removeProperty('--ry'); rig.style.removeProperty('--rx'); });
    }
  });
})();
