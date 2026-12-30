/* How I learn: search, topic filters and "Show more" so the page stays easy to browse as visuals pile up.
   Cards are listed newest first in the HTML. Add ?test (or #test) to the URL to preview the page with many test entries. */
(function () {
  var grid = document.querySelector('.ln-grid');
  if (!grid) return;
  var PAGE = 12;

  if (/[?&]test\b/.test(location.search) || location.hash === "#test") {
    var topics = ['Technology', 'Product management', 'Business', 'Strategy', 'Data', 'Leadership', 'Design', 'Finance', 'Marketing', 'Health'];
    var names = ['Pricing models', 'How payments work', 'North star metrics', 'A/B testing', 'Running a discovery sprint', 'How search engines rank', 'Unit economics', 'Writing a PRD',
      'Marketplaces', 'Stakeholder maps', 'Data pipelines', 'How LLMs are trained', 'Go-to-market plans', 'Design systems', 'Retention curves', 'Cloud costs', 'OKRs',
      'How banks move money', 'Product-led growth', 'Hiring a PM team', 'Supply chains', 'Mobile app release', 'Fraud detection', 'How maps work', 'Negotiation', 'APIs explained',
      'Subscription businesses', 'Sleep science', 'Brand building', 'Roadmapping'];
    var real = grid.querySelectorAll('.ln-card');
    var frag = document.createDocumentFragment();
    names.forEach(function (n, i) {
      var c = real[i % real.length].cloneNode(true);
      var t = topics[(i * 7) % topics.length];
      c.id = ''; c.setAttribute('data-topic', t); c.setAttribute('data-test', '');
      c.querySelector('strong').textContent = n;
      c.querySelector('.ln-what').textContent = 'Test entry to show how the page looks with many visuals.';
      c.querySelector('.ln-shelf').textContent = t;
      c.querySelector('.ln-shelf').className = 'ln-shelf ln-t' + (topics.indexOf(t) % 5);
      var sh = c.querySelector('.ln-sh'), tag = sh.querySelector('.ln-new, .ln-samp');
      if (tag) tag.remove();
      sh.insertAdjacentHTML('beforeend', '<span class="ln-samp">Test</span>');
      c.querySelector('.ln-sheet').setAttribute('href', '#');
      frag.appendChild(c);
    });
    grid.insertBefore(frag, grid.firstChild);
    document.querySelector('.ln-sample').innerHTML = '<b>Test mode.</b> Cards marked Test are fake, to show how the page looks with many visuals.';
  }

  var cards = Array.prototype.slice.call(grid.querySelectorAll('.ln-card'));
  var input = document.querySelector('.ln-search input');
  var chipBox = document.querySelector('.ln-chips');
  var more = document.querySelector('.ln-more');
  var count = document.querySelector('.ln-count');
  var empty = document.querySelector('.ln-empty');
  var state = { q: '', topic: 'all', limit: PAGE };

  // Topic chips come from the cards, so a new topic gets a chip as soon as a card uses it. Biggest topics first.
  var tally = {};
  cards.forEach(function (c) { var t = c.getAttribute('data-topic'); tally[t] = (tally[t] || 0) + 1; });
  var names2 = Object.keys(tally).sort(function (a, b) { return tally[b] - tally[a] || a.localeCompare(b); });
  chipBox.innerHTML = '<button class="ln-chip" type="button" data-filter="all" aria-pressed="true">All <b>' + cards.length + '</b></button>' +
    names2.map(function (t) { return '<button class="ln-chip" type="button" data-filter="' + t + '" aria-pressed="false">' + t + ' <b>' + tally[t] + '</b></button>'; }).join('');

  function text(c) { return (c.getAttribute('data-topic') + ' ' + c.textContent).toLowerCase(); }
  function apply() {
    var q = state.q.trim().toLowerCase(), shown = 0, matched = 0;
    cards.forEach(function (c) {
      var ok = (state.topic === 'all' || c.getAttribute('data-topic') === state.topic) && (!q || text(c).indexOf(q) !== -1);
      if (ok) matched++;
      var show = ok && matched <= state.limit;
      c.hidden = !show;
      if (show) shown++;
    });
    count.textContent = matched === cards.length && shown === matched ? cards.length + ' visuals' : 'Showing ' + shown + ' of ' + matched;
    empty.hidden = matched !== 0;
    var left = matched - shown;
    more.hidden = left <= 0;
    more.textContent = 'Show ' + Math.min(left, PAGE) + ' more';
  }
  chipBox.addEventListener('click', function (e) {
    var b = e.target.closest('.ln-chip'); if (!b) return;
    state.topic = b.getAttribute('data-filter'); state.limit = PAGE;
    chipBox.querySelectorAll('.ln-chip').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    apply();
  });
  input.addEventListener('input', function () { state.q = input.value; state.limit = PAGE; apply(); });
  more.addEventListener('click', function () { state.limit += PAGE; apply(); });
  document.querySelector('.ln-clear').addEventListener('click', function () {
    input.value = ''; state.q = ''; state.topic = 'all'; state.limit = PAGE;
    chipBox.querySelector('[data-filter="all"]').click();
  });
  apply();
})();
