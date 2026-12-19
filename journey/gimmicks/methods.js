/* Research Methods gimmick: a field-guide key to the work, sorted by method. */
window.TOPO = window.TOPO || {}; TOPO.gimmicks = TOPO.gimmicks || {};
TOPO.gimmicks.methods = {
  mount: function (el, ctx) {
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
    el.classList.add('g-methods');
    if (ctx && ctx.reducedMotion) el.classList.add('is-rm');
    var groups = TOPO.methodGroups || [], cases = TOPO.cases || [], active = 'all';
    function byId(id) { for (var i = 0; i < cases.length; i++) if (cases[i].id === id) return cases[i]; return null; }
    function link(c) { return '#w/' + esc(c.waypoint) + '/' + esc(c.id); }
    var methods = (TOPO.methods || []).filter(function (m) {
      if (byId(m.best)) return true;
      console.warn('[methods] skipped "' + m.id + '": unknown case id "' + m.best + '"'); return false;
    });
    function entry(m) {
      var b = byId(m.best);
      var also = (m.also || []).map(byId).filter(Boolean);
      return '<article class="m-entry" id="m-' + esc(m.id) + '"><h5 class="m-name">' + esc(m.name) + '</h5>' +
        '<p class="m-what">' + esc(m.what) + '</p>' +
        '<p class="m-proof"><b>From the study:</b>' + esc(m.proof) + '</p>' +
        '<a class="m-see" href="' + link(b) + '">See it in: ' + esc(b.title) + ' \u2192</a>' +
        (also.length ? '<p class="m-also"><span>Also in:</span>' + also.map(function (c) { return '<a href="' + link(c) + '">' + esc(c.title) + '</a>'; }).join(', ') + '</p>' : '') +
        '</article>';
    }
    function list() {
      return groups.map(function (g) {
        if (active !== 'all' && active !== g.id) return '';
        var ms = methods.filter(function (m) { return m.group === g.id; });
        if (!ms.length) return '';
        return '<section class="m-group" aria-label="' + esc(g.label) + '"><h4 class="m-gh">' + esc(g.label) + '</h4>' + ms.map(entry).join('') + '</section>';
      }).join('');
    }
    function chips() {
      var all = [{ id: 'all', label: 'All' }].concat(groups);
      return all.map(function (g) {
        return '<button type="button" class="m-chip" data-g="' + esc(g.id) + '" aria-pressed="' + (g.id === active) + '">' + esc(g.label) + '</button>';
      }).join('');
    }
    el.innerHTML = '<div class="m-wrap is-in"><p class="m-kick">Stop 05 \u00B7 Field guide</p>' +
      '<h3 class="m-lead">Browse by method<span class="dot">.</span></h3>' +
      '<p class="m-p">Each method links to the study that shows it best.</p>' +
      '<div class="m-chips" role="group" aria-label="Filter by group">' + chips() + '</div>' +
      '<div class="m-list">' + list() + '</div></div>';
    var chipBox = el.querySelector('.m-chips'), listBox = el.querySelector('.m-list');
    function onClick(e) {
      var b = e.target.closest && e.target.closest('.m-chip'); if (!b) return;
      active = b.getAttribute('data-g');
      chipBox.innerHTML = chips(); listBox.innerHTML = list();
      var nb = chipBox.querySelector('[data-g="' + active + '"]'); if (nb) nb.focus();
    }
    el.addEventListener('click', onClick);
    return {
      unmount: function () { el.removeEventListener('click', onClick); el.classList.remove('g-methods', 'is-rm'); el.innerHTML = ''; },
      showCase: function () {},
      showList: function () {}
    };
  }
};
