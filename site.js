document.querySelectorAll('[data-copy]').forEach(function (btn) {
  btn.addEventListener('click', function () {
    var text = btn.getAttribute('data-copy');
    var done = function () {
      btn.textContent = 'Copied';
      btn.setAttribute('data-done', '');
      setTimeout(function () { btn.textContent = 'Copy'; btn.removeAttribute('data-done'); }, 1800);
    };
    var fallback = function () {
      var el = document.querySelector('.email');
      var range = document.createRange();
      range.selectNodeContents(el);
      var sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      btn.textContent = 'Press ⌘C';
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else {
      fallback();
    }
  });
});

document.querySelectorAll('.proj .toggle').forEach(function (btn) {
  btn.addEventListener('click', function () {
    var card = btn.closest('.proj');
    var panel = document.getElementById(btn.getAttribute('aria-controls'));
    var open = card.classList.toggle('open');
    panel.hidden = !open;
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
});

/* Research: load the latest 5 Medium posts live. The hand-written list in the HTML stays if the feed can't be reached. */
(function () {
  var list = document.getElementById('posts');
  if (!list || !window.fetch) return;
  var feed = list.getAttribute('data-feed');
  var api = 'https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent(feed);

  // Keep the hand-written key ideas for posts already on the page, matched by link.
  var known = {};
  list.querySelectorAll('li[data-link]').forEach(function (li) {
    var i = li.querySelector('.r-i');
    if (i) known[li.getAttribute('data-link').split('?')[0]] = i.textContent;
  });

  var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function fmtDate(s) {
    var d = new Date(String(s).replace(' ', 'T') + 'Z');
    return isNaN(d) ? '' : d.getUTCDate() + ' ' + months[d.getUTCMonth()] + ' ' + d.getUTCFullYear();
  }
  function label(tag) {
    var t = String(tag).replace(/-/g, ' ');
    t = t.charAt(0).toUpperCase() + t.slice(1);
    return t.replace(/\bai\b/gi, 'AI');
  }
  function plain(html) {
    var div = document.createElement('div');
    div.innerHTML = html || '';
    div.querySelectorAll('figure, img, h1, h2, h3, h4, pre').forEach(function (n) { n.remove(); });
    return (div.textContent || '').replace(/\s+/g, ' ').trim();
  }
  function twoSentences(text) {
    var parts = text.match(/[^.!?]+[.!?]+(\s|$)/g) || [text];
    var out = parts.slice(0, 2).join('').trim();
    return out.length > 320 ? out.slice(0, 317).replace(/\s+\S*$/, '') + '…' : out;
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function row(item) {
    var link = String(item.link || '').split('?')[0];
    var li = el('li', 'r');
    li.setAttribute('data-link', link);
    var meta = el('div', 'r-meta');
    meta.appendChild(el('span', 'r-tags', (item.categories || []).slice(0, 2).map(label).join(' · ')));
    var body = el('div', 'r-body');
    var h = el('h3', 'r-t');
    var a = el('a', null, item.title);
    a.href = link; a.target = '_blank'; a.rel = 'noopener';
    h.appendChild(a);
    body.appendChild(h);
    body.appendChild(el('p', 'r-i', known[link] || twoSentences(plain(item.content || item.description))));
    var more = el('a', 'r-link', 'Read on Medium ');
    more.href = link; more.target = '_blank'; more.rel = 'noopener';
    var i = el('i', null, '→'); i.setAttribute('aria-hidden', 'true');
    more.appendChild(i);
    body.appendChild(more);
    li.appendChild(meta);
    li.appendChild(body);
    return li;
  }

  var ctrl = window.AbortController ? new AbortController() : null;
  var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 8000);
  fetch(api, ctrl ? { signal: ctrl.signal } : {})
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (data) {
      clearTimeout(timer);
      var items = (data && data.status === 'ok' && data.items) || [];
      if (!items.length) return;
      var frag = document.createDocumentFragment();
      items.slice(0, 5).forEach(function (it) { frag.appendChild(row(it)); });
      list.replaceChildren(frag);
    })
    .catch(function () { clearTimeout(timer); });
})();

/* Resume: open the PDF in a popup with a download button. */
(function () {
  var dlg = document.getElementById('cv');
  if (!dlg || typeof dlg.showModal !== 'function') return;
  var frame = dlg.querySelector('.cv-frame');
  var empty = dlg.querySelector('.cv-empty');
  var src = 'resume.pdf';
  var checked = false;
  document.querySelectorAll('[data-resume]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      dlg.showModal();
      if (checked) return;
      checked = true;
      fetch(src, { method: 'HEAD' }).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        frame.src = src + '#view=FitH';
        frame.hidden = false;
      }).catch(function () { empty.hidden = false; });
    });
  });
  dlg.querySelector('[data-close]').addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
})();
