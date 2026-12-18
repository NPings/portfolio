/* SESSION NOTES gimmick: case view. Ported look of /reference/index.html aside.observer. */
window.TOPO = window.TOPO || {}; TOPO.gimmicks = TOPO.gimmicks || {};
TOPO.gimmicks.notes = {
  render: function (el, c, opts) {
    opts = opts || {}; el.classList.add('g-notes');
    var reduce = !!opts.reducedMotion, timers = [], sec = 4;
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (x) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x]; }); }
    function stamp() { var m = Math.floor(sec / 60), s = sec % 60; sec += 3 + Math.floor(Math.random() * 0 ) + (rows.length % 3); return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0'); }
    var rows = [];
    function row(cls, text, html) { rows.push({ t: stamp(), cls: cls, text: text, html: html }); }
    (c.sections || []).forEach(function (s) {
      row('note-head', s.heading);
      (s.paragraphs || []).forEach(function (p) { row('', p); });
      (s.bullets || []).forEach(function (b) { row('note-key', b); });
    });
    if (c.quote && c.quote.text) row('note-quote', '', '“' + esc(c.quote.text) + '”' + (c.quote.who ? '<span class="who">— ' + esc(c.quote.who) + '</span>' : ''));
    rows.push({ t: stamp(), cls: 'note-head', text: 'Session ends' });
    var part = (c.theme && c.theme.notes && c.theme.notes.participant) || 'Study';
    var full = c.source ? '<a class="n-full" href="../' + esc(c.source) + '" target="_blank" rel="noopener">Full write-up &rarr;</a>' : '';
    var back = '<button type="button" class="n-back">&larr; Back to the board</button>';
    el.innerHTML = '<div class="n-top">' + back + '</div><article class="n-panel"><div class="n-bar"><span class="rec-dot" aria-hidden="true"></span><span class="n-title">' + esc(part) + ' · Session Notes</span><span class="n-count">0 notes</span></div>' +
      '<header class="n-intro"><h2 class="n-h" tabindex="-1">' + esc(c.title) + '</h2><p class="n-meta">' + esc([c.role, c.org, c.timeframe].filter(Boolean).join(' · ')) + '</p>' +
      '<p class="n-one">' + esc(c.oneLiner) + '</p>' +
      ((c.methods || []).length ? '<ul class="n-methods">' + c.methods.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul>' : '') + '</header>' +
      '<ul class="n-log" aria-live="off"></ul>' +
      '<section class="n-debrief"><h3>Debrief</h3>' + ((c.outcomes || []).length ? '<ul>' + c.outcomes.map(function (o) { return '<li>' + esc(o) + '</li>'; }).join('') + '</ul>' : '') + full + '</section></article>' +
      '<div class="n-bottom">' + back + '</div>';
    var log = el.querySelector('.n-log'), count = el.querySelector('.n-count'), deb = el.querySelector('.n-debrief');
    Array.prototype.forEach.call(el.querySelectorAll('.n-back'), function (b) { b.addEventListener('click', function () { opts.onBack && opts.onBack(); }); });
    var i = 0;
    function add(r) {
      var li = document.createElement('li'); if (r.cls) li.className = r.cls;
      li.innerHTML = '<span class="note-t">' + r.t + '</span><span></span>';
      if (r.html) li.lastChild.innerHTML = r.html; else li.lastChild.textContent = r.text;
      log.appendChild(li); i++; count.textContent = i + (i === 1 ? ' note' : ' notes');
    }
    function finish() { timers.forEach(clearTimeout); timers = []; while (i < rows.length) add(rows[i]); deb.hidden = false; el.removeEventListener('pointerdown', finish); document.removeEventListener('keydown', finish, true); }
    if (reduce) { finish(); }
    else {
      deb.hidden = true;
      var gap = Math.max(25, Math.min(110, 2200 / rows.length));
      rows.forEach(function (r, k) { timers.push(setTimeout(function () { add(r); if (k === rows.length - 1) { deb.hidden = false; } }, 200 + k * gap)); });
      el.addEventListener('pointerdown', finish); document.addEventListener('keydown', finish, true);
    }
    var h = el.querySelector('.n-h'); try { h.focus({ preventScroll: true }); } catch (e) {}
    return { unmount: function () { timers.forEach(clearTimeout); document.removeEventListener('keydown', finish, true); el.innerHTML = ''; el.classList.remove('g-notes'); } };
  }
};
