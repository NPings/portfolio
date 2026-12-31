/* Research Methods interview: "Which method would I pick?" A short decision-tree quiz, plus a view of the whole tree.
   It is a scoped module on the Research Methods waypoint, not a new waypoint, because it shares the trays' data
   (TOPO.methods) and opens their cards through opts.onPick.
   Everything about the tree comes from TOPO.methodsTree (data/methods-tree.js); nothing about it is hard-coded here.
   TOPO.methodsInterview.mount(host, { reducedMotion, onPick(id) }) returns { unmount }. */
window.TOPO = window.TOPO || {};
TOPO.methodsInterview = {
  mount: function (host, opts) {
    opts = opts || {};
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    var tree = TOPO.methodsTree;
    if (!tree || !tree.nodes || !tree.start) {
      console.warn('[methods-interview] no TOPO.methodsTree, interview not mounted');
      return { unmount: function () {} };
    }
    var nodes = tree.nodes, methods = TOPO.methods || [];
    var answers = [];       // [{ n: nodeId, o: optionId }]
    var view = 'quiz';      // 'quiz' | 'tree'
    var timer = null;
    var warned = {};

    function warn(msg) { if (!warned[msg]) { warned[msg] = 1; console.warn('[methods-interview] ' + msg); } }
    function node(id) {
      var n = id != null ? nodes[id] : null;
      if (!n) warn('unknown node "' + id + '", skipped');
      return n || null;
    }
    function method(id) {
      for (var i = 0; i < methods.length; i++) if (methods[i].id === id) return methods[i];
      warn('unknown method "' + id + '", skipped');
      return null;
    }
    function nameOf(id) { var m = method(id); return m && m.name ? m.name : null; }
    function sayOf(id) {
      var m = method(id); if (!m) return null;
      if (m.say) return m.say;
      warn('method "' + id + '" has no say, using its name');
      return m.name ? String(m.name).toLowerCase() : null;
    }
    function optOf(n, oid) {
      var os = (n && n.options) || [];
      for (var i = 0; i < os.length; i++) if (os[i].id === oid) return os[i];
      return null;
    }
    function nextOf(o) { return o && o.next != null ? o.next : null; }

    // Walk the answers from the start node. Stale or unknown answers are dropped. cur === null means a result.
    function walk() {
      var cur = tree.start, ok = [];
      for (var i = 0; i < answers.length; i++) {
        var n = node(cur), o = n && answers[i].n === cur ? optOf(n, answers[i].o) : null;
        if (!o) break;
        ok.push({ n: cur, o: o.id, node: n, opt: o });
        cur = nextOf(o);
        if (cur != null && !node(cur)) { cur = null; break; }
      }
      answers = answers.slice(0, ok.length);
      return { cur: cur, path: ok };
    }

    // ---- sentence ----
    function strong(s) { return '<strong>' + esc(s) + '</strong>'; }
    function strandHTML(tpl, vals) {
      var bad = false;
      var out = String(tpl).split(/(\{design\}|\{quant\}|\{qual\})/).map(function (part) {
        var m = /^\{(design|quant|qual)\}$/.exec(part);
        if (!m) return esc(part);
        if (vals[m[1]] == null) { bad = true; return ''; }
        return strong(vals[m[1]]);
      }).join('');
      return bad ? null : out;
    }
    function timePhrase(id) {
      var t = null;
      Object.keys(nodes).forEach(function (k) {
        (nodes[k].options || []).forEach(function (o) { if (!t && o.method === id && o.phrase) t = o.phrase; });
      });
      return t;
    }
    function collect(path) {
      var r = { supp: [], picks: { design: [], lead: [], supp: [], time: [], depth: [] } };
      path.forEach(function (p) {
        var o = p.opt, n = p.node;
        if (o.design) { r.design = o; }
        if (o.quant || o.qual) { r.tech = o; r.techNode = n; }
        if (o.method) r.timeOpt = o;
        if (o.methods) r.depth = o;
      });
      return r;
    }
    function resultHTML(path) {
      var r = collect(path), parts = [], i;
      var designSay = r.design ? sayOf(r.design.design) : null;
      var vals = { design: designSay, quant: r.tech ? sayOf(r.tech.quant) : null, qual: r.tech ? sayOf(r.tech.qual) : null };
      var study = r.techNode && r.techNode.study ? strong(r.techNode.study) : null;
      var about = r.tech && r.tech.about ? strong(r.tech.about) : null;
      var strand = r.design && r.design.strand ? strandHTML(r.design.strand, vals) : null;
      if (!strand && designSay) strand = strong(designSay);
      var s1 = 'For a study' + (study ? ' of ' + study : '') + (about ? ', where I need to know ' + about : '');
      s1 += strand ? ', <span class="mi-nb">I\'d</span> run ' + strand : '';
      var sup = ((r.tech && r.tech.supplements) || []).map(sayOf).filter(Boolean).map(strong);
      if (sup.length) s1 += ', and supplement with ' + sup.join(' and ');
      s1 += '.';
      parts.push(s1);
      var tid = r.tech && (r.tech.time || (r.techNode && r.techNode.time)) || (r.timeOpt && r.timeOpt.method);
      var tp = tid ? timePhrase(tid) : null;
      var dm = r.depth && r.depth.methods && r.depth.methods[0] ? sayOf(r.depth.methods[0]) : null;
      var s2 = [];
      if (tp) s2.push('<span class="mi-nb">I\'d</span> ' + strong(tp));
      if (dm) s2.push((tp ? 'and lean' : '<span class="mi-nb">I\'d</span> lean') + ' on ' + strong(dm) + ' in the analysis');
      if (s2.length) parts.push(s2.join(' ') + '.');
      var picks = r.picks;
      if (r.design) picks.design.push(r.design.design);
      if (r.tech) { picks.lead.push(r.tech.quant, r.tech.qual); picks.supp = (r.tech.supplements || []).slice(); }
      if (tid) picks.time.push(tid);
      if (r.depth) picks.depth = (r.depth.methods || []).slice();
      return { sentence: parts.join(' '), picks: picks, techNode: r.techNode };
    }
    function pickGroup(label, ids) {
      var seen = {}, items = [];
      ids.forEach(function (id) {
        if (!id || seen[id]) return; seen[id] = 1;
        var nm = nameOf(id); if (!nm) return;
        items.push('<li><button type="button" class="mi-pick" data-act="pick" data-pick="' + esc(id) + '"><span class="mi-pname">' + esc(nm) + '</span></button></li>');
      });
      if (!items.length) return '';
      return '<div class="mi-pg"><p class="mi-pl">' + esc(label) + '</p><ul class="mi-picks">' + items.join('') + '</ul></div>';
    }

    // ---- shared bits ----
    function controls(path, cur) {
      var trail = path.length ? '<ol class="mi-trail" aria-label="Your answers">' + path.map(function (p, i) {
        return '<li><button type="button" class="mi-chip" data-act="trail" data-i="' + i + '"><span class="mi-sr">Change answer: </span>' + esc(p.opt.label) + '</button></li>';
      }).join('') + '</ol>' : '';
      var btns = path.length ? '<div class="mi-btns"><button type="button" class="mi-ghost" data-act="back">Back</button>' +
        '<button type="button" class="mi-ghost" data-act="reset">Start over</button></div>' : '';
      return trail + btns;
    }

    function questionHTML(w) {
      var n = w.node, num = w.path.length + 1;
      var os = (n.options || []).map(function (o) {
        return '<li><button type="button" class="mi-ans" data-act="answer" data-opt="' + esc(n.id) + ':' + esc(o.id) + '">' +
          '<span class="mi-alabel">' + esc(o.label) + '</span>' + (o.note ? '<span class="mi-anote">' + esc(o.note) + '</span>' : '') + '</button></li>';
      }).join('');
      return '<div class="mi-card" data-node="' + esc(n.id) + '">' +
        '<p class="mi-meta">Question ' + num + (n.area ? ' \u00B7 ' + esc(n.area) : '') + '</p>' +
        '<h5 class="mi-h" tabindex="-1">' + esc(n.q) + '</h5>' + (n.hint ? '<p class="mi-hint">' + esc(n.hint) + '</p>' : '') +
        '<ul class="mi-answers">' + os + '</ul></div>' + controls(w.path, w.cur);
    }

    function resultView(w) {
      var res = resultHTML(w.path), pk = res.picks;
      var cell = res.techNode && res.techNode.cell;
      var line = cell && cell.focus && cell.approach ? '<p class="mi-note">Your answers pointed me to ' + esc(cell.focus) + ', ' + esc(cell.approach) + ' methods.</p>' : '';
      return '<div class="mi-card mi-result">' +
        '<h5 class="mi-h mi-kick" tabindex="-1">What I\'d run</h5>' +
        '<p class="mi-sentence">' + res.sentence + '</p>' +
        pickGroup('Design', pk.design) + pickGroup('Lead methods', pk.lead) + pickGroup('Supplement with', pk.supp) +
        pickGroup('Time', pk.time) + pickGroup('Analysis', pk.depth) + line + '</div>' + controls(w.path, null);
    }

    // ---- full tree ----
    function graph() {
      var parents = {}, depth = {}, order = [];
      function dfs(id, stack) {
        var n = nodes[id]; if (!n || stack[id]) return 0;
        stack[id] = 1;
        var best = 0;
        (n.options || []).forEach(function (o) {
          var nx = nextOf(o); if (nx == null || !nodes[nx]) return;
          (parents[nx] = parents[nx] || {})[id] = 1;
          best = Math.max(best, 1 + dfs(nx, stack));
        });
        stack[id] = 0;
        depth[id] = Math.max(depth[id] || 0, best);
        return best;
      }
      dfs(tree.start, {});
      var shared = Object.keys(parents).filter(function (k) { return Object.keys(parents[k]).length > 1; });
      // longest remaining distance first would put the end nodes first; reverse so earlier questions come first
      shared.sort(function (a, b) { return depth[b] - depth[a]; });
      return { shared: shared, isShared: function (id) { return shared.indexOf(id) >= 0; } };
    }
    // The first option of the time question is the default (a snapshot); any other preset needs time.
    function presetNote(id) {
      var def = null;
      Object.keys(nodes).forEach(function (k) { var o = (nodes[k].options || [])[0]; if (!def && o && o.method) def = o.method; });
      return id === def ? 'Snapshot by default, so I skip the time question.' : 'This one needs time, so I skip the time question.';
    }
    function names(ids) { return (ids || []).map(nameOf).filter(Boolean).map(esc); }
    function optExtras(o) {
      var x = [];
      if (o.design) { var d = nameOf(o.design); if (d) x.push('<span class="mi-x">Design: ' + esc(d) + '</span>'); }
      if (o.quant || o.qual) {
        var lead = names([o.quant, o.qual]), sup = names(o.supplements);
        if (lead.length) x.push('<span class="mi-x">Lead: ' + lead.join(' and ') + '</span>');
        if (sup.length) x.push('<span class="mi-x">Supplement: ' + sup.join(', ') + '</span>');
      }
      if (o.method) { var t = nameOf(o.method); if (t) x.push('<span class="mi-x">Sets: ' + esc(t) + '</span>'); }
      if (o.methods) {
        var ms = names(o.methods);
        if (ms.length) x.push('<span class="mi-x">Sets: ' + ms.join(', ') + '</span>');
        if (o.note) x.push('<span class="mi-x">' + esc(o.note) + '</span>');
      }
      return x.join('');
    }
    function treeHTML(w, collapsed) {
      var g = graph(), chosen = {}, drawn = {};
      w.path.forEach(function (p) { chosen[p.n] = p.o; });
      function fork(id) {
        var n = node(id); if (!n || drawn[id]) return '';
        drawn[id] = 1;
        var os = n.options || [], nexts = os.map(nextOf);
        var same = os.length > 0 && nexts.every(function (x) { return x != null && x === nexts[0]; });
        var isTech = !!n.cell;
        var preset = n.time ? '<p class="mi-pre">' + esc(presetNote(n.time)) + '</p>' : '';
        var lis = os.map(function (o) {
          var on = chosen[id] === o.id, nx = nextOf(o), inner = '';
          if (o.time) inner += '<p class="mi-pre">' + esc(presetNote(o.time)) + '</p>';
          if (nx != null && node(nx)) {
            if (g.isShared(nx)) inner += '<p class="mi-then-q">Then: ' + esc(nodes[nx].q) + '</p>';
            else if (!same) inner += fork(nx);
          }
          return '<li class="mi-o' + (on ? ' is-chosen' : '') + '" data-opt="' + esc(id) + ':' + esc(o.id) + '">' +
            '<div class="mi-obody"><span class="mi-olabel">' + esc(o.label) + '</span>' + (on ? '<span class="mi-sr"> (your answer)</span>' : '') + optExtras(o) + '</div>' + inner + '</li>';
        }).join('');
        var head = '<span class="mi-area">' + esc(n.area || '') + '</span><span class="mi-q">' + esc(n.q) + '</span>';
        var body = preset + '<ul class="mi-tl">' + lis + '</ul>';
        var html = isTech
          ? '<details class="mi-fork" data-node="' + esc(id) + '"' + (collapsed ? '' : ' open') + '><summary class="mi-fhead">' + head + '</summary>' + body + '</details>'
          : '<div class="mi-fork" data-node="' + esc(id) + '"><div class="mi-fhead">' + head + '</div>' + body + '</div>';
        if (same && !g.isShared(nexts[0]) && node(nexts[0])) {
          html += '<div class="mi-then"><p class="mi-then-q">Then, whichever you pick</p>' + fork(nexts[0]) + '</div>';
        }
        return html;
      }
      var main = fork(tree.start);
      var rest = g.shared.map(function (id) { return fork(id); }).join('');
      return '<div class="mi-treewrap"><h5 class="mi-h" tabindex="-1">The full decision tree</h5>' +
        '<div class="mi-btns"><button type="button" class="mi-ghost" data-act="collapse">' + (collapsed ? 'Expand all' : 'Collapse all') + '</button></div>' +
        '<div class="mi-tree">' + main + (rest ? '<div class="mi-shared">' + rest + '</div>' : '') + '</div></div>';
    }

    // ---- shell ----
    host.innerHTML = '<div class="mi"><div class="mi-tray">' +
      '<h4 class="mi-plate"><span class="mi-no" aria-hidden="true">?</span>Which method would I pick?</h4>' +
      '<p class="mi-lead">Tell me about your study. A few quick questions, and I\'ll tell you what I\'d run.</p>' +
      '<div class="mi-top"><button type="button" class="mi-toggle" data-act="toggle"></button></div>' +
      '<div class="mi-body"></div></div></div>';
    var root = host.querySelector('.mi'), body = host.querySelector('.mi-body'), toggle = host.querySelector('.mi-toggle');
    var collapsed = false;
    if (opts.reducedMotion) root.classList.add('is-rm');

    function reducedMotion() {
      if (opts.reducedMotion) return true;
      try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; }
    }
    function render(moveFocus) {
      var w = walk();
      toggle.textContent = view === 'tree' ? 'Back to the interview' : 'See the full decision tree';
      if (view === 'tree') body.innerHTML = treeHTML(w, collapsed);
      else if (w.cur == null) body.innerHTML = resultView(w);
      else { w.node = node(w.cur); body.innerHTML = w.node ? questionHTML(w) : ''; }
      if (!moveFocus) return;
      var h = body.querySelector('.mi-h');
      if (h) {
        try { h.focus({ preventScroll: true }); } catch (e) { h.focus(); }
      }
      // Compare against the nearest scrollable ancestor (#sheetBody sits below a header bar), not the window.
      var sc = root.parentNode, top = 0, bot = window.innerHeight || document.documentElement.clientHeight;
      while (sc && sc.nodeType === 1) {
        var oy = '';
        try { oy = window.getComputedStyle(sc).overflowY; } catch (e) {}
        if ((oy === 'auto' || oy === 'scroll') && sc.scrollHeight > sc.clientHeight) break;
        sc = sc.parentNode;
      }
      if (sc && sc.nodeType === 1) { var sr = sc.getBoundingClientRect(); top = sr.top; bot = sr.bottom; }
      var r = root.getBoundingClientRect();
      if (r.top < top || r.top > bot) {
        try { root.scrollIntoView({ block: 'start', behavior: reducedMotion() ? 'auto' : 'smooth' }); } catch (e) { root.scrollIntoView(true); }
      }
    }
    function syncCollapse() {
      var all = body.querySelectorAll('details.mi-fork'), open = 0, i;
      for (i = 0; i < all.length; i++) if (all[i].open) open++;
      collapsed = all.length > 0 && open === 0;
      var b = body.querySelector('[data-act="collapse"]');
      if (b) b.textContent = open === all.length ? 'Collapse all' : 'Expand all';
    }

    function onClick(e) {
      var sum = e.target.closest && e.target.closest('summary');
      if (sum && host.contains(sum)) { clearTimeout(timer); timer = setTimeout(syncCollapse, 0); return; }
      var t = e.target.closest && e.target.closest('[data-act]');
      if (!t || !host.contains(t)) return;
      var act = t.getAttribute('data-act');
      if (act === 'answer') {
        var v = String(t.getAttribute('data-opt') || ''), k = v.indexOf(':');
        var w = walk();
        if (k < 0 || w.cur == null || v.slice(0, k) !== w.cur) return;
        answers.push({ n: v.slice(0, k), o: v.slice(k + 1) });
        render(true);
      } else if (act === 'trail') {
        var i = parseInt(t.getAttribute('data-i'), 10);
        if (isNaN(i)) return;
        answers = answers.slice(0, i); render(true);
      } else if (act === 'back') { answers.pop(); render(true); }
      else if (act === 'reset') { answers = []; render(true); }
      else if (act === 'toggle') { view = view === 'tree' ? 'quiz' : 'tree'; render(true); }
      else if (act === 'collapse') {
        var all = body.querySelectorAll('details.mi-fork'), open = 0, j;
        for (j = 0; j < all.length; j++) if (all[j].open) open++;
        var want = open !== all.length; // anything closed: open everything, otherwise close everything
        for (j = 0; j < all.length; j++) all[j].open = want;
        syncCollapse();
      } else if (act === 'pick') {
        var id = t.getAttribute('data-pick');
        if (id && typeof opts.onPick === 'function') opts.onPick(id);
      }
    }
    host.addEventListener('click', onClick);
    render(false);
    return {
      unmount: function () {
        host.removeEventListener('click', onClick);
        clearTimeout(timer);
        host.innerHTML = '';
      }
    };
  }
};
