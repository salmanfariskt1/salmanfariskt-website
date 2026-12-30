/* How I learn: search, topic filters and "Show more" so the page stays easy to browse as visuals pile up.
   Cards are listed newest first in the HTML. */
(function () {
  var grid = document.querySelector('.ln-grid');
  if (!grid) return;
  var PAGE = 12;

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
