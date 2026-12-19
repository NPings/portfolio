/* ARCADE gimmick: Game Design (slug standard-bear-games). "Level select" list of design disciplines + per-entry "devlog" view. */
window.TOPO = window.TOPO || {}; TOPO.gimmicks = TOPO.gimmicks || {};
TOPO.gimmicks.arcade = {
  mount: function (el, ctx) {
    el.classList.add('g-arcade');
    var cases = ctx.cases || [];
    var reduce = !!ctx.reducedMotion || !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var ACC = ['pine', 'moss', 'copper', 'leaf'];
    var cur = null, inCase = false, listWrap, caseWrap, title, entT = null;
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    function ar(c) { return (c && c.theme && c.theme.arcade) || {}; }
    function find(id) { return cases.filter(function (x) { return x.id === id; })[0]; }
    function statusKey(s) { return String(s || '').toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, ''); }

    listWrap = document.createElement('div'); listWrap.className = 'a-list';
    caseWrap = document.createElement('div'); caseWrap.className = 'a-case'; caseWrap.hidden = true;
    el.appendChild(listWrap); el.appendChild(caseWrap);

    var wp = ctx.waypoint || {};
    var html = '<div class="a-head"><span class="a-eyebrow">' + esc(wp.label || 'Game Design') + '</span>' +
      '<h2 class="a-title" tabindex="-1">Pick a discipline<span class="dot">.</span></h2>' +
      (wp.intro ? '<p class="a-intro">' + esc(wp.intro) + '</p>' : '') + '</div>' +
      '<div class="a-grid" role="list" aria-label="Design disciplines">';
    cases.forEach(function (c, i) {
      var a = ar(c), meta = [];
      if (a.genre) meta.push('<span class="a-genre">' + esc(a.genre) + '</span>');
      if (a.year) meta.push('<span class="a-year">' + esc(a.year) + '</span>');
      html += '<div class="a-cell" style="--i:' + i + '"><button type="button" class="a-card a-' + ACC[i % ACC.length] + '" data-id="' + esc(c.id) + '">' +
        '<span class="a-slot" aria-hidden="true">P1 · ' + pad(i + 1) + '</span>' +
        (a.status ? '<span class="a-badge a-st-' + esc(statusKey(a.status)) + '">' + esc(a.status) + '</span>' : '') +
        '<span class="a-name">' + esc(c.title) + '</span>' +
        (meta.length ? '<span class="a-meta">' + meta.join('<span class="a-sep" aria-hidden="true"> / </span>') + '</span>' : '') +
        (c.oneLiner ? '<span class="a-one">' + esc(c.oneLiner) + '</span>' : '');
      if (c.tags && c.tags.length) {
        html += '<span class="a-tags">' + c.tags.map(function (t) { return '<span class="a-chip">' + esc(t) + '</span>'; }).join('') + '</span>';
      }
      html += '<span class="a-go" aria-hidden="true">Start &rarr;</span></button></div>';
    });
    html += '</div><p class="a-hint"><span class="a-blink" aria-hidden="true">&#9654;</span> Press start. Arrow keys to choose, Enter to play.</p>';
    listWrap.innerHTML = html;
    html = null;
    Array.prototype.forEach.call(listWrap.querySelectorAll('.a-cell'), function (d) { d.setAttribute('role', 'listitem'); });
    title = listWrap.querySelector('.a-title');
    var grid = listWrap.querySelector('.a-grid');
    function cards() { return Array.prototype.slice.call(grid.querySelectorAll('.a-card')); }
    Array.prototype.forEach.call(cards(), function (b) { b.addEventListener('click', function () { cur = b; ctx.openCase(b.getAttribute('data-id')); }); });

    function cols(list) {
      if (!list.length) return 1; var top = list[0].offsetTop, n = 0;
      for (var i = 0; i < list.length; i++) { if (Math.abs(list[i].offsetTop - top) < 4) n++; else break; }
      return Math.max(1, n);
    }
    grid.addEventListener('keydown', function (e) {
      var k = e.key, list = cards(), i = list.indexOf(document.activeElement), d = 0;
      if (i < 0) return;
      if (k === 'ArrowRight') d = 1; else if (k === 'ArrowLeft') d = -1;
      else if (k === 'ArrowDown') d = cols(list); else if (k === 'ArrowUp') d = -cols(list);
      else if (k === 'Home') d = -i; else if (k === 'End') d = list.length - 1 - i;
      else return;
      e.preventDefault();
      var n = i + d; if (n < 0 || n >= list.length) return;
      list[n].focus();
    });

    function play() {
      if (reduce) return;
      listWrap.classList.add('is-entering');
      clearTimeout(entT);
      entT = setTimeout(function () { listWrap.classList.remove('is-entering'); }, 400 + cases.length * 70 + 300);
    }

    function renderCase(c) {
      var a = ar(c), h = '<button type="button" class="a-back"><span aria-hidden="true">&larr;</span> ' + esc(ctx.backLabel || 'Back to level select') + '</button>';
      if (a.image) h += '<figure class="a-shot"><img src="' + esc(a.image) + '" alt="' + esc(a.imageAlt || (c.title + ' screenshot')) + '" loading="eager"></figure>';
      h += '<header class="a-ttl"><span class="a-eyebrow">' + esc(a.genre || 'Game Design') + (a.status ? ' · ' + esc(a.status) : '') + '</span>' +
        '<h2 class="a-big" tabindex="-1">' + esc(c.title) + '</h2>';
      if (c.short) h += '<p class="a-sub">' + esc(c.short) + '</p>';
      var m = [['Role', c.role], ['Studio', c.org], ['Timeframe', c.timeframe]].filter(function (x) { return x[1]; });
      if (m.length) h += '<dl class="a-metas">' + m.map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + esc(x[1]) + '</dd></div>'; }).join('') + '</dl>';
      if (c.methods && c.methods.length) h += '<p class="a-built"><b>Built with:</b> ' + c.methods.map(esc).join(' &middot; ') + '</p>';
      h += '</header>';
      (c.sections || []).forEach(function (s, i) {
        h += '<section class="a-log"><div class="a-logno" aria-hidden="true">LOG ' + pad(i + 1) + '</div><h3 class="a-logh">' + esc(s.heading) + '</h3>';
        (s.paragraphs || []).forEach(function (p) { h += '<p>' + esc(p) + '</p>'; });
        if (s.bullets && s.bullets.length) h += '<ul class="a-bul">' + s.bullets.map(function (b) { return '<li><span class="a-plus" aria-hidden="true">+ </span>' + esc(b) + '</li>'; }).join('') + '</ul>';
        h += '</section>';
      });
      if (c.quote && c.quote.text) {
        h += '<figure class="a-dialog"><figcaption class="a-tag">' + esc(c.quote.who || 'Nick') + '</figcaption><blockquote>' + esc(c.quote.text) + '</blockquote><span class="a-next" aria-hidden="true">&#9660;</span></figure>';
      }
      if (c.outcomes && c.outcomes.length) {
        h += '<section class="a-ach"><h3 class="a-achh">Achievements</h3><ul>' + c.outcomes.map(function (o) {
          return '<li><svg class="a-star" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z"/></svg><span>' + esc(o) + '</span></li>';
        }).join('') + '</ul></section>';
      }
      caseWrap.innerHTML = h;
      caseWrap.querySelector('.a-back').addEventListener('click', function () { ctx.listCases(); });
    }

    function onKey(e) {
      if (e.key === 'Escape' && inCase) { e.stopPropagation(); e.preventDefault(); ctx.listCases(); }
    }
    document.addEventListener('keydown', onKey, true);

    function top() { var sc = el.closest('[data-sheet-body],.sheet-body') || el.parentNode; if (sc) sc.scrollTop = 0; }
    var handle = {
      showCase: function (id) {
        var c = find(id); if (!c) return handle.showList();
        renderCase(c); inCase = true; listWrap.hidden = true; caseWrap.hidden = false;
        top(); caseWrap.querySelector('.a-back').focus({ preventScroll: true });
      },
      showList: function () {
        var had = inCase; inCase = false; caseWrap.hidden = true; caseWrap.innerHTML = ''; listWrap.hidden = false;
        top();
        if (had) { if (title) title.focus({ preventScroll: true }); if (cur && el.contains(cur)) cur.focus({ preventScroll: true }); }
      },
      unmount: function () {
        clearTimeout(entT); document.removeEventListener('keydown', onKey, true);
        el.innerHTML = ''; el.classList.remove('g-arcade');
      }
    };
    if (ctx.initialCase && find(ctx.initialCase)) handle.showCase(ctx.initialCase); else play();
    return handle;
  }
};
