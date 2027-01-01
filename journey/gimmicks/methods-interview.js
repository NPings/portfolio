/* Research Methods interview: "Tell me what's going on." The questions I'd ask a stakeholder, and from the answers, what I'd run.
   A second view lists every method (the inventory), built from TOPO.methodGroups and TOPO.methods. It is the whole Research Methods page.
   Every method name, in the result and in the inventory, is a button that opens that method's detail inline, in a slot right beside it
   (opts.detail builds the card). Several slots can be open at once.
   Everything about the questions comes from TOPO.methodsTree (data/methods-tree.js); nothing about them is hard-coded here.
   TOPO.methodsInterview.mount(host, { reducedMotion, detail(id, domId, bare) -> html, hasCase(id) -> bool })
   `bare` is true in the inventory, where the row already shows the method's name, so the card leaves out its group, name and tags.
   returns { unmount, closeAll }.
   Data fields it reads, on top of the basics (all documented in data/methods-tree.js): node.area, node.why, node.role, node.hint,
   option.note, option.frame, option.reword, option.timePhrases, option.strand (a later one wins), option.qualFirst (lists the qualitative lead first)
   and option.as (per option method wording).
   Also option.ctx (an earlier answer that later picks depend on), option.variants (the first one whose contexts all hold
   replaces the option's picks; resolve() builds that effective option), option.cautions
   ("Before I'd run it", only for methods among the picks), option.effect (gloss under Design), option.analysis and tree.analysis
   (the inferred analysis sentence and the "Analysis" picks).
   Method field `mixed` (data/methods.js) adds a line to the lead methods gloss; `adds` feeds the supplement gloss;
   an empty `focus` means no participants (shown in the last line). TOPO.methodTerms gives the definitions in the last line. */
window.TOPO = window.TOPO || {};
TOPO.methodsInterview = {
  mount: function (host, opts) {
    opts = opts || {};
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    var tree = TOPO.methodsTree;
    if (!tree || !tree.nodes || !tree.start) {
      console.warn('[methods-interview] no TOPO.methodsTree, interview not mounted');
      return { unmount: function () {}, closeAll: function () {} };
    }
    var nodes = tree.nodes, methods = TOPO.methods || [];
    var answers = [];       // [{ n: nodeId, o: optionId }]
    var view = 'quiz';      // 'quiz' | 'inventory'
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
    // How a method reads for one option: the option's `as` override when it has one, else the method's own wording.
    function asOf(o, id) { return o && o.as && id && o.as[id] ? o.as[id] : null; }
    function sayFor(id, o) { var a = asOf(o, id); return a && a.say ? a.say : sayOf(id); }
    function optOf(n, oid) {
      var os = (n && n.options) || [];
      for (var i = 0; i < os.length; i++) if (os[i].id === oid) return os[i];
      return null;
    }
    function nextOf(o) { return o && o.next != null ? o.next : null; }
    // `next` may be a map from side to node id. Where an answer leads, given the side chosen so far. A map without an entry for the side gives undefined.
    function nextFor(o, side) {
      var x = nextOf(o);
      if (x != null && typeof x === 'object') return x[side] != null ? x[side] : undefined;
      return x;
    }

    // ---- variants: an earlier answer (a context) changes the picks of a technique option ----
    // The contexts of a path: every `ctx` of its chosen options, as a map.
    function ctxsOf(path) {
      var c = {};
      path.forEach(function (p) { if (p.opt.ctx) c[p.opt.ctx] = 1; });
      return c;
    }
    // A copy of option o with variant v applied. quant, qual and supplements fall back to the option's; as and cautions do not.
    function applyVariant(o, v) {
      var r = {}, k;
      for (k in o) if (k !== 'variants') r[k] = o[k];
      ['quant', 'qual', 'supplements'].forEach(function (f) { if (v[f] != null) r[f] = v[f]; });
      r.as = v.as; r.cautions = v.cautions; r.effect = v.effect;
      return r;
    }
    // The effective option: the first variant whose `when` are all in ctxs wins. Without a match, the option itself.
    function resolve(o, ctxs) {
      var vs = (o && o.variants) || [], i;
      for (i = 0; i < vs.length; i++) {
        var w = vs[i].when || [];
        if (w.every(function (c) { return ctxs && ctxs[c]; })) return applyVariant(o, vs[i]);
      }
      return o;
    }

    // Walk the answers from the start node. Stale or unknown answers are dropped. cur === null means a result.
    function walk() {
      var cur = tree.start, ok = [], side = null;
      for (var i = 0; i < answers.length; i++) {
        var n = node(cur), o = n && answers[i].n === cur ? optOf(n, answers[i].o) : null;
        if (!o) break;
        ok.push({ n: cur, o: o.id, node: n, opt: o });
        if (o.side) side = o.side;
        cur = nextFor(o, side);
        if (cur === undefined) { warn('no next for side "' + side + '" at "' + ok[ok.length - 1].n + '", skipped'); cur = null; break; }
        if (cur != null && !node(cur)) { cur = null; break; }
      }
      answers = answers.slice(0, ok.length);
      return { cur: cur, path: ok };
    }

    // ---- sentence ----
    function strong(s) { return '<strong>' + esc(s) + '</strong>'; }
    // Fill a template. Known {slots} come from vals and print in bold. Any other brace, or a missing value, returns null.
    function fillHTML(tpl, keys, vals) {
      var bad = false;
      var out = String(tpl).split(new RegExp('(\\{(?:' + keys.join('|') + ')\\})')).map(function (part) {
        var m = new RegExp('^\\{(' + keys.join('|') + ')\\}$').exec(part);
        if (!m) { if (/[{}]/.test(part)) bad = true; return esc(part); }
        if (vals[m[1]] == null || vals[m[1]] === '') { bad = true; return ''; }
        return strong(vals[m[1]]);
      }).join('');
      return bad ? null : out;
    }
    function strandHTML(tpl, vals) { return fillHTML(tpl, ['design', 'quant', 'qual'], vals); }
    function frameHTML(tpl, aboutText) { return fillHTML(tpl, ['about'], { about: aboutText }); }
    function timePhrase(id) {
      var t = null;
      Object.keys(nodes).forEach(function (k) {
        (nodes[k].options || []).forEach(function (o) { if (!t && o.method === id && o.phrase) t = o.phrase; });
      });
      return t;
    }
    function collect(path) {
      var r = { supp: [], cautions: [], ctx: ctxsOf(path), picks: { design: [], lead: [], supp: [], time: [], analysis: [] } };
      path.forEach(function (p) {
        var o = p.opt, n = p.node, isTech = !!(o.quant || o.qual), eff = isTech ? resolve(o, r.ctx) : o;
        if (eff.cautions) Object.keys(eff.cautions).forEach(function (k) { r.cautions.push({ m: k, t: eff.cautions[k] }); });
        if (o.design) { r.design = o; }
        if (o.strand) r.strand = o.strand;
        if (o.qualFirst) r.qualFirst = true;
        if (isTech) { r.tech = eff; r.techNode = n; }
        if (o.method) r.timeOpt = o;
        if (o.analysis) r.analysisKey = o.analysis;
      });
      return r;
    }
    // The inferred analysis: `full`, unless a chosen option asked for `describe`. Never asked of the visitor.
    function analysisOf(r) {
      var a = tree.analysis, d = a && a[r.analysisKey || 'full'];
      if (!d) warn('no analysis "' + (r.analysisKey || 'full') + '", skipped');
      return d || null;
    }
    function resultHTML(path) {
      var r = collect(path), parts = [], i;
      var designSay = r.design ? sayOf(r.design.design) : null;
      var vals = { design: designSay, quant: r.tech ? sayFor(r.tech.quant, r.tech) : null, qual: r.tech ? sayFor(r.tech.qual, r.tech) : null };
      var study = r.techNode && r.techNode.study ? strong(r.techNode.study) : null;
      var about = r.tech && r.tech.about ? strong(r.tech.about) : null;
      var framed = about && r.design && r.design.frame ? frameHTML(r.design.frame, r.tech.about) : null;
      var strand = r.strand ? strandHTML(r.strand, vals) : null;
      if (!strand && designSay) strand = strong(designSay);
      var s1 = 'For a study' + (study ? ' of ' + study : '') + (about ? ', ' + (framed || 'where I need to know ' + about) : '');
      s1 += strand ? ', <span class="mi-nb">I\'d</span> run ' + strand : '';
      var sup = ((r.tech && r.tech.supplements) || []).map(function (id) { return sayFor(id, r.tech); }).filter(Boolean).map(strong);
      if (sup.length) s1 += ', and supplement with ' + sup.join(' and ');
      s1 += '.';
      parts.push(s1);
      var tid = r.tech && (r.tech.time || (r.techNode && r.techNode.time)) || (r.timeOpt && r.timeOpt.method);
      var tps = r.design && r.design.timePhrases;
      var tp = tid ? (tps && tps[tid] ? tps[tid] : timePhrase(tid)) : null;
      if (tp) parts.push('<span class="mi-nb">I\'d</span> ' + strong(tp) + '.');
      var an = analysisOf(r);
      var anHTML = an ? fillHTML(an.say, ['themes', 'describe', 'test', 'quant'],
        { themes: sayOf('thematic-coding'), describe: sayOf('descriptive-statistics'), test: sayOf('inferential-statistics'), quant: vals.quant }) : null;
      if (anHTML) parts.push(anHTML.replace('I&#39;d', '<span class="mi-nb">I\'d</span>') + '.');
      var picks = r.picks;
      if (r.design) picks.design.push(r.design.design);
      if (r.tech) { if (r.qualFirst) picks.lead.push(r.tech.qual, r.tech.quant); else picks.lead.push(r.tech.quant, r.tech.qual); picks.supp = (r.tech.supplements || []).slice(); }
      if (tid) picks.time.push(tid);
      if (an) picks.analysis = (an.methods || []).slice();
      return { sentence: parts.join(' '), picks: picks, techNode: r.techNode, tech: r.tech, qualFirst: !!r.qualFirst,
        ctx: r.ctx, cautions: r.cautions, designOpt: r.design, analysis: an };
    }
    // One button per method; it opens that method's detail in the slot with id slotId. Unknown ids are skipped.
    function methodBtn(id, slotId, o) {
      var a = asOf(o, id), nm = a && a.name ? a.name : nameOf(id); if (!nm) return '';
      var dot = typeof opts.hasCase === 'function' && opts.hasCase(id)
        ? '<span class="mi-dot" aria-hidden="true"></span><span class="mi-sr">, has a case study</span>' : '';
      return '<button type="button" class="mi-m" data-act="method" data-m="' + esc(id) + '" aria-expanded="false" aria-controls="' + esc(slotId) + '">' +
        '<span class="mi-mname">' + esc(nm) + '</span>' + dot + '</button>';
    }
    function slotHTML(slotId) { return '<div class="mi-slot" id="' + esc(slotId) + '" hidden></div>'; }
    function pickGroup(key, label, ids, gloss, o) {
      var seen = {}, items = [], slotId = 'mi-slot-r-' + key;
      ids.forEach(function (id) {
        if (!id || seen[id]) return; seen[id] = 1;
        var b = methodBtn(id, slotId, o);
        if (b) items.push('<li>' + b + '</li>');
      });
      if (!items.length) return '';
      return '<div class="mi-pg"><p class="mi-pl">' + esc(label) + '</p>' + (gloss ? '<p class="mi-gloss">' + gloss + '</p>' : '') + '<ul class="mi-picks">' + items.join('') + '</ul>' + slotHTML(slotId) + '</div>';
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

    // The chosen design option may reword the question for a node with a `role`.
    function questionText(n, path) {
      var i, rw;
      for (i = 0; i < path.length; i++) {
        rw = path[i].opt.reword;
        if (n.role && rw && typeof rw[n.role] === 'string' && rw[n.role]) return rw[n.role];
      }
      return n.q;
    }
    function questionHTML(w) {
      var n = w.node, num = w.path.length + 1;
      var os = (n.options || []).map(function (o) {
        return '<li><button type="button" class="mi-ans" data-act="answer" data-opt="' + esc(n.id) + ':' + esc(o.id) + '">' +
          '<span class="mi-alabel">' + esc(o.label) + '</span>' + (o.note ? '<span class="mi-anote">' + esc(o.note) + '</span>' : '') + '</button></li>';
      }).join('');
      return '<div class="mi-card" data-node="' + esc(n.id) + '">' +
        '<p class="mi-meta">Question ' + num + (n.area ? ' \u00B7 ' + esc(n.area) : '') + '</p>' +
        '<h4 class="mi-h" tabindex="-1">' + esc(questionText(n, w.path)) + '</h4>' + (n.why ? '<p class="mi-gloss">' + esc(n.why) + '</p>' : '') + (n.hint ? '<p class="mi-hint">' + esc(n.hint) + '</p>' : '') +
        '<ul class="mi-answers">' + os + '</ul></div>' + controls(w.path, w.cur);
    }

    var PAIR_NOTE = 'I always show a pair here. In practice I\'d run just one method when the second isn\'t earning its keep.';
    // The last line of the result: what kind of methods these are, in the user's own terms.
    function lastLine(res) {
      var cell = res.techNode && res.techNode.cell;
      if (!cell || !cell.focus || !cell.approach) return '';
      var T = TOPO.methodTerms || {}, pk = res.picks, s;
      function t(v) { return esc(v) + (T[v] ? ' (' + esc(T[v]) + ')' : ''); }
      if (res.ctx && res.ctx.explain) {
        s = cell.focus === 'both'
          ? 'Your number covers both ' + t('attitudinal') + ' and ' + t('behavioral') + ', and so do the methods that explain it.'
          : 'Your number is ' + t(cell.focus) + '. The methods that explain it can cross over, because what people think and what they do explain each other.';
      } else if (cell.focus === 'both' || cell.approach === 'both') {
        s = 'Your answers pointed me to methods that cover both ' + t('attitudinal') + ' and ' + t('behavioral') + ', and are ' + t(cell.approach) + '.';
      } else {
        s = 'Your answers pointed me to methods that are ' + t(cell.focus) + ' and ' + t(cell.approach) + '.';
      }
      var seen = {};
      pk.lead.concat(pk.supp).forEach(function (id) {
        var m = id && !seen[id] ? method(id) : null; seen[id] = 1;
        if (m && m.name && Array.isArray(m.focus) && !m.focus.length) s += ' ' + esc(m.name) + ' is the exception: an expert review, with no participants.';
      });
      return '<p class="mi-note">' + s + '</p>';
    }
    function resultView(w) {
      var res = resultHTML(w.path), pk = res.picks;
      var line = lastLine(res) + '<p class="mi-note">' + esc(PAIR_NOTE) + '</p>';
      var suppGloss = 'A second look that backs up the leads or fills in what they miss.', sd = {};
      pk.supp.forEach(function (id) {
        var m = id && !sd[id] ? method(id) : null; sd[id] = 1;
        if (m && m.adds && m.name) suppGloss += ' ' + m.name + ' ' + m.adds + '.';
      });
      var inPicks = {}, seenC = {}, cl = [];
      ['design', 'lead', 'supp', 'time', 'analysis'].forEach(function (k) { pk[k].forEach(function (id) { if (id) inPicks[id] = 1; }); });
      res.cautions.forEach(function (c) {
        if (!inPicks[c.m] || seenC[c.t]) return;
        seenC[c.t] = 1; cl.push('<li>' + esc(c.t) + '</li>');
      });
      var cautions = cl.length ? '<div class="mi-pg mi-cautions"><p class="mi-pl">Before I\'d run it</p><ul class="mi-clist">' + cl.join('') + '</ul></div>' : '';
      var leadGloss = res.qualFirst
        ? 'Where I start, and the main evidence: one method where I watch or talk to people, one for the numbers.'
        : 'Where I start, and the main evidence: one method for the numbers, one where I watch or talk to people.';
      [pk.lead[0], pk.lead[1]].forEach(function (id, i) {
        var m = id && (i === 0 || id !== pk.lead[0]) ? method(id) : null;
        if (m && m.mixed && m.name) leadGloss += ' ' + m.name + ' gives numbers too, but here it\'s the one where I watch people.';
      });
      var o = res.tech;
      return '<div class="mi-card mi-result">' +
        '<h4 class="mi-h mi-kick" tabindex="-1">What I\'d run</h4>' +
        '<p class="mi-sentence">' + res.sentence + '</p>' +
        '<p class="mi-note">Open any of these to see what it is. A dot means there\'s a case study to go with it.</p>' +
        pickGroup('design', 'Design', pk.design, (o && o.effect) || (res.designOpt && res.designOpt.effect) ? esc((o && o.effect) || res.designOpt.effect) : '') + pickGroup('lead', 'Lead methods', pk.lead, esc(leadGloss), o) +
        pickGroup('supp', 'Supplement with', pk.supp, esc(suppGloss), o) + cautions +
        pickGroup('time', 'Time', pk.time) + pickGroup('analysis', 'Analysis', pk.analysis, res.analysis && res.analysis.note ? esc(res.analysis.note) : '') + line + '</div>' + controls(w.path, null);
    }

    // ---- inventory: every method, one row each, grouped and sorted by name ----
    function inventoryHTML() {
      var out = '';
      (TOPO.methodGroups || []).forEach(function (g) {
        var ms = methods.filter(function (m) { return m.group === g.id && m.name; })
          .sort(function (a, b) { return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }); });
        var items = ms.map(function (m) {
          var slotId = 'mi-slot-i-' + m.id;
          return '<li class="mi-ir">' + methodBtn(m.id, slotId) + slotHTML(slotId) + '</li>';
        }).join('');
        if (items) out += '<section class="mi-ig"><h5 class="mi-igh">' + esc(g.label) + '</h5><ul class="mi-il">' + items + '</ul></section>';
      });
      return '<div class="mi-inv"><h4 class="mi-h" tabindex="-1">Every method</h4>' +
        '<p class="mi-note">Open one to see what it is, when it\'s appropriate, and what the output looks like. A dot means there\'s a case study to go with it.</p>' + out + '</div>';
    }

    // ---- shell ----
    host.innerHTML = '<div class="mi">' +
      '<p class="mi-lead">Tell me what\'s going on. These are the questions I\'d ask a stakeholder, and your answers tell me what I\'d run.</p>' +
      '<div class="mi-top"><button type="button" class="mi-toggle" data-act="toggle"></button></div>' +
      '<div class="mi-body"></div></div>';
    var root = host.querySelector('.mi'), body = host.querySelector('.mi-body'), toggle = host.querySelector('.mi-toggle');
    var opened = [];        // method buttons opened, most recent last
    if (opts.reducedMotion) root.classList.add('is-rm');

    function reducedMotion() {
      if (opts.reducedMotion) return true;
      try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; }
    }
    function render(moveFocus) {
      var w = walk();
      opened = [];
      toggle.textContent = view === 'inventory' ? 'Back to the interview' : 'Browse every method';
      if (view === 'inventory') body.innerHTML = inventoryHTML();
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
    // ---- inline details ----
    function slotBtns(slot) {
      var all = host.querySelectorAll('.mi-m'), r = [], i;
      for (i = 0; i < all.length; i++) if (all[i].getAttribute('aria-controls') === slot.id) r.push(all[i]);
      return r;
    }
    function closeSlot(slot) {
      var bs = slotBtns(slot), i, k;
      for (i = 0; i < bs.length; i++) {
        bs[i].setAttribute('aria-expanded', 'false'); bs[i].classList.remove('is-open');
        k = opened.indexOf(bs[i]); if (k >= 0) opened.splice(k, 1);
      }
      slot.innerHTML = ''; slot.hidden = true;
    }
    function closeAll() {
      var slots = host.querySelectorAll('.mi-slot'), i;
      for (i = 0; i < slots.length; i++) if (!slots[i].hidden) closeSlot(slots[i]);
      opened = [];
    }
    function openMethod(btn) {
      var slot = document.getElementById(btn.getAttribute('aria-controls'));
      if (!slot || !host.contains(slot)) return;
      if (btn.classList.contains('is-open')) { closeSlot(slot); btn.focus(); return; }
      var id = btn.getAttribute('data-m');
      var html = typeof opts.detail === 'function' ? opts.detail(id, slot.id + '-' + id, view === 'inventory') : '';
      if (!html) { warn('no detail for method "' + id + '"'); return; }
      closeSlot(slot);
      slot.innerHTML = html; slot.hidden = false;
      btn.setAttribute('aria-expanded', 'true'); btn.classList.add('is-open');
      opened.push(btn);
      // Scroll the slot, not the card: the card is still mid-animation, so its own box is off by a few pixels.
      if (slot.scrollIntoView) {
        try { slot.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' }); } catch (e) { slot.scrollIntoView(false); }
      }
    }
    function onKey(e) {
      if (e.key !== 'Escape' || !host.querySelector('.mi-m.is-open')) return;
      var last = null, i;
      for (i = opened.length - 1; i >= 0; i--) if (host.contains(opened[i])) { last = opened[i]; break; }
      e.stopPropagation(); e.preventDefault();
      closeAll();
      if (last) last.focus();
    }

    function onClick(e) {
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
      else if (act === 'toggle') { view = view === 'inventory' ? 'quiz' : 'inventory'; render(true); }
      else if (act === 'method') { openMethod(t); }
      else if (act === 'close') {
        var slot = t.closest('.mi-slot');
        if (!slot) return;
        var bs = slotBtns(slot), ob = null, q;
        for (q = 0; q < bs.length; q++) if (bs[q].classList.contains('is-open')) ob = bs[q];
        closeSlot(slot);
        if (ob) ob.focus();
      }
    }
    host.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey, true);
    render(false);
    return {
      closeAll: closeAll,
      unmount: function () {
        host.removeEventListener('click', onClick);
        document.removeEventListener('keydown', onKey, true);
        host.innerHTML = '';
      }
    };
  }
};
