/* BOARD gimmick: User Research list. Ported from /reference/intro.html #research. */
window.TOPO = window.TOPO || {}; TOPO.gimmicks = TOPO.gimmicks || {};
TOPO.gimmicks.board = {
  mount: function (el, ctx) {
    el.classList.add('g-board');
    var cases = ctx.cases || [];
    var R = [-1.2, .8, -.6, 1.2, .6, -1, 1, -.8, -.5, 1.1, -1.1, .5], ro = null;
    var reduce = ctx.reducedMotion;
    var board, threads, clusters, noteEls = [], heads = [], endT = null, st = 'list', cur = null, rzT = null, notesHandle = null, listWrap;
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
    function rng(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
    function pos(n) { var x = 0, y = 0; while (n && n !== board) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return { x: x, y: y }; }

    var total = cases.reduce(function (a, c) { return a + (c.tags || []).length; }, 0);
    listWrap = document.createElement('div');
    el.appendChild(listWrap);
    var html = '<div class="board"><div class="board-head"><span class="board-meta" aria-hidden="true">Synthesis · ' + total + ' notes · ' + cases.length + ' themes</span>' +
      '<h2 class="board-title" tabindex="-1">User Research, sorted<span class="dot">.</span></h2></div><div class="clusters" role="group">';
    cases.forEach(function (c, i) {
      var label = c.title, sub = c.subtitle || c.oneLiner, th = (c.theme && c.theme.board && c.theme.board.cluster) || '';
      html += '<button type="button" class="cluster" data-id="' + esc(c.id) + '"><span class="c-head"><span class="c-theme" aria-hidden="true">Study ' + String(i + 1).padStart(2, '0') + (th ? ' · ' + esc(th) : '') + '</span>' +
        '<span class="c-label"><span>' + esc(label) + '</span><span class="c-arrow" aria-hidden="true">&rarr;</span></span>' + (sub ? '<span class="c-subtitle">' + esc(sub) + '</span>' : '') + '</span><span class="c-notes" aria-hidden="true">';
      (c.tags || []).forEach(function (t) { html += '<span class="note"><span class="note-face">' + esc(t) + '</span></span>'; });
      html += '</span><span class="c-cap">' + esc(c.org) + ' · ' + esc(c.timeframe) + '</span>' + '</button>';
    });
    html += '</div><p class="board-status">Pick a study to read the session notes.</p>' +
      '<svg class="threads" aria-hidden="true" focusable="false">' +  + '</svg></div>';
    listWrap.innerHTML = html;
    board = listWrap.querySelector('.board'); threads = listWrap.querySelector('.threads'); clusters = listWrap.querySelector('.clusters');
    Array.prototype.forEach.call(clusters.querySelectorAll('.cluster'), function (b) { b.addEventListener('click', function () { cur = b; ctx.openCase(b.getAttribute('data-id')); }); });

    function layout() {
      if (listWrap.hidden) return;
      var W = board.clientWidth, H = board.clientHeight, r = rng(5);
      var cols = 4, rows = 3, ns = board.querySelectorAll('.note'), padX = 20, cw = (W - 2 * padX) / cols, ch = H * .76 / rows;
      var cells = []; for (var k = 0; k < cols * rows; k++) cells.push(k);
      var q = rng(11); for (k = cells.length - 1; k > 0; k--) { var j = Math.floor(q() * (k + 1)), tmp = cells[k]; cells[k] = cells[j]; cells[j] = tmp; }
      Array.prototype.forEach.call(ns, function (n, i) {
        var p = pos(n), cx = p.x + n.offsetWidth / 2, cy = p.y + n.offsetHeight / 2, cell = cells[i % cells.length], c = cell % cols, rw = Math.floor(cell / cols);
        var tx = padX + cw * (c + .5) + (r() - .5) * .8 * cw, ty = H * .12 + ch * (rw + .5) + (r() - .5) * .8 * ch;
        var dx = tx - W / 2, dy = ty - H / 2, d = Math.max(1, Math.hypot(dx, dy)), kk = .8 * Math.max(W, H), s = n.style, f = n.firstElementChild.style;
        s.setProperty('--r', R[i % R.length] + 'deg'); s.setProperty('--ox', (((i * 7) % 5) - 2) + 'px'); s.setProperty('--oy', (((i * 3) % 4) - 1.5) * 1.3 + 'px');
        s.setProperty('--sx', (tx - cx).toFixed(1) + 'px'); s.setProperty('--sy', (ty - cy).toFixed(1) + 'px');
        s.setProperty('--sr', (r() * 16 - 8).toFixed(1) + 'deg'); s.setProperty('--sd', (1100 + i * 40) + 'ms');
        f.setProperty('--dx', (dx / d * kk).toFixed(1) + 'px'); f.setProperty('--dy', (dy / d * kk).toFixed(1) + 'px');
        f.setProperty('--dr', (r() * 24 - 12).toFixed(1) + 'deg'); f.setProperty('--dd', (150 + i * 45) + 'ms');
      });
      var hs = board.querySelectorAll('.c-head'), cl = board.querySelectorAll('.cluster'), n = hs.length, ds = [], NS = 'http://www.w3.org/2000/svg';
      var stk = n > 1 && Math.abs(pos(hs[0]).x - pos(hs[1]).x) < 10; board.classList.toggle('is-stacked', stk);
      Array.prototype.forEach.call(cl, function (b, c) { b.style.setProperty('--hd', (1600 + c * 110) + 'ms'); });
      if (n > 1) {
        if (stk) {
          for (k = 0; k < n - 1; k++) {
            var cp = pos(cl[k]), cap = cl[k].querySelector('.c-cap'), cq = pos(cap), np = pos(hs[k + 1]);
            var y1 = cq.y + cap.offsetHeight + 8, y2 = np.y - 8, x = np.x + hs[k + 1].offsetWidth / 2;
            if (y2 > y1) ds.push('M' + x + ',' + y1 + ' L' + x + ',' + y2);
          }
        } else {
          var p0 = pos(hs[0]), p1 = pos(hs[1]), gx = (p0.x + hs[0].offsetWidth + p1.x) / 2, top = null, bot = null;
          Array.prototype.forEach.call(hs, function (h) {
            var p = pos(h), my = p.y + h.offsetHeight / 2, left = p.x < gx, ex = left ? p.x + h.offsetWidth : p.x;
            if (top === null || my < top) top = my; if (bot === null || my > bot) bot = my;
            ds.push('M' + gx + ',' + my + ' L' + ex + ',' + my);
          });
          if (bot > top) ds.unshift('M' + gx + ',' + top + ' L' + gx + ',' + bot);
        }
      }
      threads.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      while (threads.firstChild) threads.removeChild(threads.firstChild);
      ds.forEach(function (d, i) {
        var path = document.createElementNS(NS, 'path'); path.setAttribute('pathLength', '1'); path.setAttribute('d', d);
        path.style.setProperty('--td', (1800 + i * 120) + 'ms'); threads.appendChild(path);
      });
    }
    function end() {
      if (st !== 'entering') return; clearTimeout(endT); st = 'list';
      board.classList.remove('is-entering'); board.removeEventListener('pointerdown', end);
    }
    function play() {
      layout();
      if (reduce) return;
      st = 'entering'; board.classList.add('is-entering'); board.addEventListener('pointerdown', end);
      endT = setTimeout(end, 2900);
    }
    function onKey(e) {
      if (st === 'entering') { end(); }
      if (e.key === 'Escape' && notesHandle) { e.stopPropagation(); e.preventDefault(); ctx.listCases(); }
    }
    document.addEventListener('keydown', onKey, true);
    function onResize() { clearTimeout(rzT); rzT = setTimeout(layout, 150); }
    if (window.ResizeObserver) { ro = new ResizeObserver(onResize); ro.observe(board); } else window.addEventListener('resize', onResize);

    function clearNotes() { if (notesHandle) { notesHandle.unmount && notesHandle.unmount(); notesHandle = null; } var n = el.querySelector('.notes-host'); if (n) n.remove(); }
    var handle = {
      showCase: function (id) {
        var c = cases.filter(function (x) { return x.id === id; })[0]; if (!c) return handle.showList();
        clearNotes(); end(); listWrap.hidden = true;
        var host = document.createElement('div'); host.className = 'notes-host'; el.appendChild(host);
        notesHandle = TOPO.gimmicks.notes.render(host, c, { onBack: function () { ctx.listCases(); }, reducedMotion: reduce });
        var sc = el.closest('[data-sheet-body],.sheet-body') || el.parentNode; if (sc) sc.scrollTop = 0;
      },
      showList: function () {
        var had = !!notesHandle; clearNotes(); listWrap.hidden = false;
        layout(); if (had) { st = 'list'; if (cur) cur.focus({ preventScroll: true }); }
      },
      unmount: function () {
        clearTimeout(endT); clearTimeout(rzT); clearNotes();
        document.removeEventListener('keydown', onKey, true); window.removeEventListener('resize', onResize); if (ro) { ro.disconnect(); ro = null; }
        el.innerHTML = ''; el.classList.remove('g-board');
      }
    };
    if (ctx.initialCase) { handle.showCase(ctx.initialCase); } else { play(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { layout(); }); }
    return handle;
  }
};
