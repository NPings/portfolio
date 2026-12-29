/* SESSION NOTES gimmick: case view. Ported look of /reference/index.html aside.observer. */
window.TOPO = window.TOPO || {}; TOPO.gimmicks = TOPO.gimmicks || {};
/* Shared step diagram (used by notes.js and terminal.js). seq = { title, steps: [ { group, phase, name, meta, detail, next } ] }.
   Returns an HTML string, or '' when there is no step with a name. Styling lives in notes.css and terminal.css (class prefix sq-). */
TOPO.sequenceHTML = function (seq) {
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (x) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x]; }); }
  function str(x) { return typeof x === 'string' && x.trim() !== '' ? x : ''; }
  var steps = (seq && Array.isArray(seq.steps) ? seq.steps : []).filter(function (s) { return s && str(s.name); });
  if (!steps.length) return '';
  var prev = '', h = '';
  steps.forEach(function (s, n) {
    var last = n === steps.length - 1, g = str(s.group);
    h += '<li class="sq-step' + (n === 0 ? ' is-first' : '') + (last ? ' is-last' : '') + '">';
    if (g && g !== prev) h += '<div class="sq-group">' + esc(g) + '</div>';
    if (g) prev = g;
    h += '<div class="sq-row"><span class="sq-node" aria-hidden="true">' + (n + 1) + '</span><div class="sq-body">' +
      (str(s.phase) ? '<span class="sq-phase">' + esc(s.phase) + '</span>' : '') +
      '<span class="sq-name">' + esc(s.name) + '</span>' +
      (str(s.meta) ? '<span class="sq-meta">' + esc(s.meta) + '</span>' : '') +
      (str(s.detail) ? '<span class="sq-detail">' + esc(s.detail) + '</span>' : '') + '</div></div>';
    if (!last && str(s.next)) h += '<div class="sq-next"><span class="sq-arrow" aria-hidden="true">\u2193</span><span class="sq-next-text">' + esc(s.next) + '</span></div>';
    h += '</li>';
  });
  return '<figure class="sq">' + (seq && str(seq.title) ? '<figcaption class="sq-title">' + esc(seq.title) + '</figcaption>' : '') +
    '<ol class="sq-list" role="list">' + h + '</ol></figure>';
};
TOPO.gimmicks.notes = {
  render: function (el, c, opts) {
    opts = opts || {}; el.classList.add('g-notes');
    var reduce = !!opts.reducedMotion, timers = [], sec = 4;
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (x) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x]; }); }
    function stamp() { var m = Math.floor(sec / 60), s = sec % 60; sec += 3 + Math.floor(Math.random() * 0 ) + (rows.length % 3); return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0'); }
    var rows = [];
    function row(cls, text, html) { rows.push({ t: stamp(), cls: cls, text: text, html: html }); }
    function list(a) { return Array.isArray(a) ? a.filter(function (x) { return x != null && String(x).trim() !== ''; }) : []; }
    function str(x) { return typeof x === 'string' && x.trim() !== '' ? x : ''; }
    function quoteHTML(q) { return '\u201c' + esc(q.text) + '\u201d' + (q.who ? '<span class="who">\u2014 ' + esc(q.who) + '</span>' : ''); }
    function figList(a) { return Array.isArray(a) ? a.filter(function (f) { return f && str(f.src); }) : []; }
    function figHTML(f) {
      var dim = (+f.width > 0 ? ' width="' + (+f.width) + '"' : '') + (+f.height > 0 ? ' height="' + (+f.height) + '"' : '');
      return '<figure class="n-fig"><img src="' + esc(f.src) + '" alt="' + esc(f.alt || '') + '"' + dim + ' loading="lazy" decoding="async">' + (str(f.caption) ? '<figcaption>' + esc(f.caption) + '</figcaption>' : '') + '</figure>';
    }
    var appx = [];
    (c.sections || []).forEach(function (s) {
      if (s.appendix === true) { appx.push(s); return; }
      var figs = figList(s.figures);
      var seqHTML = TOPO.sequenceHTML(s.sequence);
      var has = list(s.paragraphs).length || seqHTML || list(s.bullets).length || figs.length || list(s.delivered).length || list(s.changed).length || str(s.learned) || str(s.differently) || str(s.note) ||
        (Array.isArray(s.findings) ? s.findings : []).some(function (f) { return f && (str(f.claim) || list(f.evidence).length || list(f.bullets).length || (f.quote && f.quote.text)); });
      if (!has) return;
      if (str(s.heading)) row('note-head', s.heading);
      list(s.paragraphs).forEach(function (p) { row('', p); });
      if (seqHTML) row('note-seq', '', seqHTML);
      list(s.bullets).forEach(function (b) { row('note-key', b); });
      (Array.isArray(s.findings) ? s.findings : []).forEach(function (f, n) {
        if (!f) return;
        if (str(f.claim)) row('note-claim', (n + 1) + '. ' + f.claim);
        list(f.evidence).forEach(function (p) { row('', p); });
        list(f.bullets).forEach(function (b) { row('note-key', b); });
        if (f.quote && f.quote.text) row('note-quote', '', quoteHTML(f.quote));
      });
      if (list(s.delivered).length) { row('note-sub', 'What I delivered'); list(s.delivered).forEach(function (b) { row('note-key', b); }); }
      if (list(s.changed).length) { row('note-sub', 'What changed'); list(s.changed).forEach(function (b) { row('note-key', b); }); }
      if (str(s.learned)) { row('note-sub', 'What I learned'); row('', s.learned); }
      if (str(s.differently)) { row('note-sub', 'What I\'d do differently'); row('', s.differently); }
      if (str(s.note)) row('', s.note);
      figs.forEach(function (f) { row('note-fig', '', figHTML(f)); });
    });
    var appxHTML = appx.map(function (s) {
      var parts = (Array.isArray(s.parts) ? s.parts : []).map(function (p) {
        if (!p) return '';
        var b = (str(p.heading) ? '<h4 class="n-appx-sub">' + esc(p.heading) + '</h4>' : '') +
          list(p.paragraphs).map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') +
          (list(p.bullets).length ? '<ul>' + list(p.bullets).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' : '');
        return b ? '<div class="n-appx-part">' + b + '</div>' : '';
      }).join('');
      return parts ? '<details class="n-appx" hidden><summary>' + esc(s.heading) + '</summary>' + parts + '</details>' : '';
    }).join('');
    if (c.quote && c.quote.text) row('note-quote', '', quoteHTML(c.quote));
    rows.push({ t: stamp(), cls: 'note-head', text: 'Session ends' });
    var part = (c.theme && c.theme.notes && c.theme.notes.participant) || 'Study';
    var hasDeb = !!(c.outcomes || []).length;
    var back = '<button type="button" class="n-back">&larr; Back to the board</button>';
    el.innerHTML = '<div class="n-top">' + back + '</div><article class="n-panel"><div class="n-bar"><span class="rec-dot" aria-hidden="true"></span><span class="n-title">' + esc(part) + ' · Session Notes</span><span class="n-count">0 notes</span></div>' +
      '<header class="n-intro"><h2 class="n-h" tabindex="-1">' + esc(c.title) + '</h2>' + (c.subtitle ? '<p class="n-sub">' + esc(c.subtitle) + '</p>' : '') + '<p class="n-meta">' + esc([c.role, c.org, c.timeframe].filter(Boolean).join(' · ')) + '</p>' +
      (c.subtitle ? '' : '<p class="n-one">' + esc(c.oneLiner) + '</p>') +
      ((c.methods || []).length ? '<ul class="n-methods">' + c.methods.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul>' : '') + '</header>' +
      '<ul class="n-log" aria-live="off"></ul>' +
      appxHTML +
      (hasDeb ? '<section class="n-debrief"><h3>Debrief</h3>' + ((c.outcomes || []).length ? '<ul>' + c.outcomes.map(function (o) { return '<li>' + esc(o) + '</li>'; }).join('') + '</ul>' : '') + '</section>' : '') + '</article>' +
      '<div class="n-bottom">' + back + '</div>';
    var log = el.querySelector('.n-log'), count = el.querySelector('.n-count'), deb = el.querySelector('.n-debrief'), tail = Array.prototype.slice.call(el.querySelectorAll('.n-appx')).concat(deb ? [deb] : []);
    function reveal(v) { tail.forEach(function (n) { n.hidden = !v; }); }
    Array.prototype.forEach.call(el.querySelectorAll('.n-back'), function (b) { b.addEventListener('click', function () { opts.onBack && opts.onBack(); }); });
    var i = 0;
    function add(r) {
      var li = document.createElement('li'); if (r.cls) li.className = r.cls;
      li.innerHTML = '<span class="note-t">' + r.t + '</span><span></span>';
      if (r.html) li.lastChild.innerHTML = r.html; else li.lastChild.textContent = r.text;
      log.appendChild(li); i++; count.textContent = i + (i === 1 ? ' note' : ' notes');
    }
    function finish() { timers.forEach(clearTimeout); timers = []; while (i < rows.length) add(rows[i]); reveal(true); el.removeEventListener('pointerdown', finish); document.removeEventListener('keydown', finish, true); }
    if (reduce) { finish(); }
    else {
      reveal(false);
      var gap = Math.max(25, Math.min(110, 2200 / rows.length));
      rows.forEach(function (r, k) { timers.push(setTimeout(function () { add(r); if (k === rows.length - 1) { reveal(true); } }, 200 + k * gap)); });
      el.addEventListener('pointerdown', finish); document.addEventListener('keydown', finish, true);
    }
    var h = el.querySelector('.n-h'); try { h.focus({ preventScroll: true }); } catch (e) {}
    return { unmount: function () { timers.forEach(clearTimeout); document.removeEventListener('keydown', finish, true); el.innerHTML = ''; el.classList.remove('g-notes'); } };
  }
};
