/* Menu previews: full-screen menu (dialog + hover peek) and card menu (fan out). */
(function () {
  var fm = document.getElementById('fm'), fmBtn = document.querySelector('.fm-btn');
  if (fm && fmBtn && typeof fm.showModal === 'function') {
    fmBtn.addEventListener('click', function () { fm.showModal(); fmBtn.setAttribute('aria-expanded', 'true'); var c = [].indexOf.call(fm.querySelectorAll('.fm-list a'), fm.querySelector('.fm-list a[aria-current]')); fm.querySelectorAll('.fm-peek .fs-card').forEach(function (k, j) { k.classList.toggle('on', j === c); }); });
    fm.addEventListener('close', function () { fmBtn.setAttribute('aria-expanded', 'false'); });
    fm.querySelector('.fm-close').addEventListener('click', function () { fm.close(); });
    var cards = fm.querySelectorAll('.fm-peek .fs-card');
    fm.querySelectorAll('.fm-list a').forEach(function (a, i) {
      function on() { cards.forEach(function (c, j) { c.classList.toggle('on', i === j); }); }
      a.addEventListener('pointerenter', on); a.addEventListener('focus', on);
    });
  }
  var cm = document.querySelector('.cm');
  if (cm) {
    var btn = cm.querySelector('.cm-btn'), shade = document.querySelector('.cm-shade'), links = cm.querySelectorAll('.cm-fan a');
    function set(open) {
      cm.classList.toggle('open', open); shade.classList.toggle('on', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      links.forEach(function (a) { a.tabIndex = open ? 0 : -1; });
      if (open) links[0].focus({ preventScroll: true });
    }
    set(false);
    btn.addEventListener('click', function () { set(!cm.classList.contains('open')); });
    shade.addEventListener('click', function () { set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && cm.classList.contains('open')) { set(false); btn.focus(); } });
  }
})();
