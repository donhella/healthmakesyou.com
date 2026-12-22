(function () {
  var PER_PAGE = 12;
  var q = document.getElementById('q'), none = document.getElementById('none'), pager = document.getElementById('pager');
  var grid = document.getElementById('grid'), section = grid.closest('section'), sub = document.getElementById('subcard');
  var ads = [].slice.call(grid.querySelectorAll('.gad'));
  var cards = [].slice.call(grid.querySelectorAll('[data-topics]'));
  var chips = [].slice.call(section.querySelectorAll('.chip'));
  var topic = 'all', page = 1;

  function matches() {
    var term = (q.value || '').trim().toLowerCase();
    return cards.filter(function (c) {
      return (topic === 'all' || c.getAttribute('data-topics').split(' ').indexOf(topic) > -1) &&
             (!term || c.getAttribute('data-title').indexOf(term) > -1);
    });
  }

  function button(label, target, opts) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    if (opts && opts.html) b.innerHTML = opts.html;
    if (opts && opts.on) { b.className = 'on'; b.setAttribute('aria-current', 'page'); }
    if (opts && opts.disabled) b.disabled = true;
    if (opts && opts.aria) b.setAttribute('aria-label', opts.aria);
    b.addEventListener('click', function () {
      page = target; render();
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    return b;
  }

  function render() {
    var list = matches(), pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    if (page > pages) page = pages;
    var start = (page - 1) * PER_PAGE, show = list.slice(start, start + PER_PAGE);
    cards.forEach(function (c) { c.hidden = show.indexOf(c) === -1; });
    // ad rows (Jude 2026-12-07): after the 3rd and 9th card shown; an extra slot with no room sits after the last card
    ads.forEach(function (ad, k) {
      var at = k === 0 ? 3 : 9, ref = show[Math.min(at, show.length) - 1];
      if (ref) ref.parentNode.insertBefore(ad, ref.nextSibling);
      ad.hidden = show.length <= at;
    });
    if (sub) {
      if (show.length > 6) { show[5].parentNode.insertBefore(sub, show[5].nextSibling); sub.hidden = false; }
      else sub.hidden = true;
    }
    none.hidden = list.length > 0;
    pager.innerHTML = '';
    if (pages > 1) {
      pager.appendChild(button('', page - 1, { html: '‹<span class="w"> Previous</span>', disabled: page === 1, aria: 'Previous page' }));
      // one row only: first, current, last + dots (Jude 2026-12-22)
      var L = [], i;
      if (pages <= 5) for (i = 1; i <= pages; i++) L.push(i);
      else if (page <= 2) L = [1, 2, 3, 0, pages];
      else if (page >= pages - 1) L = [1, 0, pages - 2, pages - 1, pages];
      else L = [1, 0, page, 0, pages];
      L.forEach(function (i) {
        if (i) { pager.appendChild(button(String(i), i, { on: i === page, aria: 'Page ' + i })); return; }
        var d = document.createElement('span');
        d.className = 'dots'; d.setAttribute('aria-hidden', 'true'); d.textContent = '…';
        pager.appendChild(d);
      });
      pager.appendChild(button('', page + 1, { html: '<span class="w">Next </span>›', disabled: page === pages, aria: 'Next page' }));
    }
  }

  q.addEventListener('input', function () { page = 1; render(); });
  chips.forEach(function (ch) {
    ch.addEventListener('click', function () {
      chips.forEach(function (x) { x.classList.remove('on'); });
      ch.classList.add('on'); topic = ch.getAttribute('data-topic'); page = 1; render();
    });
  });
  render();
})();
