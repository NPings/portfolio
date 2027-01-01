/* Research Methods interview: "Which method would I pick?" A short decision-tree quiz, plus a view of the whole tree.
   It is the whole Research Methods page. Every method name, in the result and in the tree, is a button that opens that
   method's detail inline, in a slot right beside it (opts.detail builds the card). Several slots can be open at once.
   Everything about the tree comes from TOPO.methodsTree (data/methods-tree.js); nothing about it is hard-coded here.
   TOPO.methodsInterview.mount(host, { reducedMotion, detail(id, domId) -> html, hasCase(id) -> bool })
   returns { unmount, closeAll }.
   Data fields it reads, on top of the basics (all documented in data/methods-tree.js): tree.glossary, node.role, node.branch, node.hint,
   option.note, option.frame, option.reword, option.timePhrases, option.strand (a later one wins), option.qualFirst (lists the qualitative lead first) and option.as (per option method wording).
   Also option.ctx and tree.contexts (an earlier answer that later picks depend on), option.variants (the first one whose contexts all hold
   replaces the option's picks; resolve() builds that effective option, and the result and the tree both use it), option.cautions
   ("Before I'd run it", only for methods among the picks), option.effect (gloss under Design) and depth option.lean.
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
    // How a method reads for one option: the option's `as` override when it has one, else the method's own wording.
    function asOf(o, id) { return o && o.as && id && o.as[id] ? o.as[id] : null; }
    function sayFor(id, o) { var a = asOf(o, id); return a && a.say ? a.say : sayOf(id); }
    function optOf(n, oid) {
      var os = (n && n.options) || [];
      for (var i = 0; i < os.length; i++) if (os[i].id === oid) return os[i];
      return null;
    }
    function nextOf(o) { return o && o.next != null ? o.next : null; }
    // `next` may be a map from side to node id. These give its single id, or every target of a map (unique, in key order).
    function isMap(o) { var x = nextOf(o); return x != null && typeof x === 'object'; }
    function singleOf(o) { var x = nextOf(o); return typeof x === 'string' ? x : null; }
    function targetsOf(o) {
      var x = nextOf(o), r = [];
      if (x == null) return r;
      if (typeof x !== 'object') return [x];
      Object.keys(x).forEach(function (k) { if (x[k] != null && r.indexOf(x[k]) < 0) r.push(x[k]); });
      return r;
    }
    // Where an answer leads, given the side chosen so far. A map without an entry for the side gives undefined.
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
      var r = { supp: [], cautions: [], ctx: ctxsOf(path), picks: { design: [], lead: [], supp: [], time: [], depth: [] } };
      path.forEach(function (p) {
        var o = p.opt, n = p.node, isTech = !!(o.quant || o.qual), eff = isTech ? resolve(o, r.ctx) : o;
        if (eff.cautions) Object.keys(eff.cautions).forEach(function (k) { r.cautions.push({ m: k, t: eff.cautions[k] }); });
        if (o.design) { r.design = o; }
        if (o.strand) r.strand = o.strand;
        if (o.qualFirst) r.qualFirst = true;
        if (isTech) { r.tech = eff; r.techNode = n; }
        if (o.method) r.timeOpt = o;
        if (o.methods) r.depth = o;
      });
      return r;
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
      var dm = r.depth && r.depth.methods && r.depth.methods[0] ? sayOf(r.depth.methods[0]) : null;
      var s2 = [];
      if (tp) s2.push('<span class="mi-nb">I\'d</span> ' + strong(tp));
      var lean = dm && r.depth.lean ? fillHTML(r.depth.lean, ['depth', 'quant'], { depth: dm, quant: vals.quant }) : null;
      if (dm) s2.push((tp ? 'and lean' : '<span class="mi-nb">I\'d</span> lean') + ' on ' + (lean || strong(dm) + ' in the analysis'));
      if (s2.length) parts.push(s2.join(' ') + '.');
      var picks = r.picks;
      if (r.design) picks.design.push(r.design.design);
      if (r.tech) { if (r.qualFirst) picks.lead.push(r.tech.qual, r.tech.quant); else picks.lead.push(r.tech.quant, r.tech.qual); picks.supp = (r.tech.supplements || []).slice(); }
      if (tid) picks.time.push(tid);
      if (r.depth) picks.depth = (r.depth.methods || []).slice();
      return { sentence: parts.join(' '), picks: picks, techNode: r.techNode, tech: r.tech, qualFirst: !!r.qualFirst,
        ctx: r.ctx, cautions: r.cautions, designOpt: r.design };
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
    function glossOf(area) {
      var g = tree.glossary;
      return g && area && typeof g[area] === 'string' && g[area] ? g[area] : '';
    }
    function questionHTML(w) {
      var n = w.node, num = w.path.length + 1, gl = glossOf(n.area);
      var os = (n.options || []).map(function (o) {
        return '<li><button type="button" class="mi-ans" data-act="answer" data-opt="' + esc(n.id) + ':' + esc(o.id) + '">' +
          '<span class="mi-alabel">' + esc(o.label) + '</span>' + (o.note ? '<span class="mi-anote">' + esc(o.note) + '</span>' : '') + '</button></li>';
      }).join('');
      return '<div class="mi-card" data-node="' + esc(n.id) + '">' +
        '<p class="mi-meta">Question ' + num + (n.area ? ' \u00B7 ' + esc(n.area) : '') + '</p>' +
        '<h4 class="mi-h" tabindex="-1">' + esc(questionText(n, w.path)) + '</h4>' + (gl ? '<p class="mi-gloss">' + esc(gl) + '</p>' : '') + (n.hint ? '<p class="mi-hint">' + esc(n.hint) + '</p>' : '') +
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
      ['design', 'lead', 'supp', 'time', 'depth'].forEach(function (k) { pk[k].forEach(function (id) { if (id) inPicks[id] = 1; }); });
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
        pickGroup('time', 'Time', pk.time) + pickGroup('depth', 'Analysis', pk.depth) + line + '</div>' + controls(w.path, null);
    }

    // ---- full tree ----
    function graph() {
      var parents = {}, depth = {}, order = [];
      function dfs(id, stack) {
        var n = nodes[id]; if (!n || stack[id]) return 0;
        stack[id] = 1;
        var best = 0;
        (n.options || []).forEach(function (o) {
          targetsOf(o).forEach(function (nx) {
            if (!nodes[nx]) return;
            (parents[nx] = parents[nx] || {})[id] = 1;
            best = Math.max(best, 1 + dfs(nx, stack));
          });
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
    function btns(ids, slotId, o) { return (ids || []).map(function (id) { return methodBtn(id, slotId, o); }).join(''); }
    function xrow(label, ids, slotId, o) {
      var b = btns(ids, slotId, o);
      return b ? '<div class="mi-xrow"><span class="mi-xl">' + esc(label) + '</span><span class="mi-xb">' + b + '</span></div>' : '';
    }
    function optExtras(o, slotId) {
      var x = [];
      if (o.design) x.push(xrow('Design', [o.design], slotId));
      if (o.quant || o.qual) {
        x.push(techRows(o, slotId));
        (o.variants || []).forEach(function (v) {
          var cs = tree.contexts || {};
          x.push('<p class="mi-pre mi-vlabel">If ' + (v.when || []).map(function (c) { return esc(cs[c] || c); }).join(' and ') + '</p>');
          x.push(techRows(applyVariant(o, v), slotId));
          if (v.effect) x.push('<span class="mi-x">' + esc(v.effect) + '</span>');
        });
      } else if (o.cautions) x.push(cautionsX(o.cautions));
      if (o.method) x.push(xrow('Sets', [o.method], slotId));
      if (o.methods) x.push(xrow('Sets', o.methods, slotId));
      if (o.note) x.push('<span class="mi-x">' + esc(o.note) + '</span>');
      if (o.effect) x.push('<span class="mi-x">' + esc(o.effect) + '</span>');
      return x.join('');
    }
    function cautionsX(c) {
      return c ? Object.keys(c).map(function (k) { return '<span class="mi-x">' + esc(c[k]) + '</span>'; }).join('') : '';
    }
    // Lead and Supplement rows, then the cautions, for one effective technique option.
    function techRows(e, slotId) {
      return xrow('Lead', [e.quant, e.qual], slotId, e) + xrow('Supplement', e.supplements, slotId, e) + cautionsX(e.cautions);
    }
    // Methods no option in the tree points to, grouped by TOPO.methodGroups. Computed from the data.
    function restHTML() {
      var used = {};
      function use(id) { if (id) used[id] = 1; }
      Object.keys(nodes).forEach(function (k) {
        var n = nodes[k]; use(n.time);
        (n.options || []).forEach(function (o) {
          use(o.design); use(o.quant); use(o.qual); use(o.method); use(o.time);
          (o.supplements || []).forEach(use); (o.methods || []).forEach(use);
          (o.variants || []).forEach(function (v) { use(v.quant); use(v.qual); (v.supplements || []).forEach(use); });
        });
      });
      var out = '';
      (TOPO.methodGroups || []).forEach(function (g) {
        var slotId = 'mi-slot-x-' + g.id;
        var items = methods.filter(function (m) { return m.group === g.id && !used[m.id]; })
          .map(function (m) { return methodBtn(m.id, slotId); }).filter(Boolean);
        if (!items.length) return;
        out += '<div class="mi-rg" data-g="' + esc(g.id) + '"><div class="mi-fhead"><span class="mi-q">' + esc(g.label) + '</span></div>' +
          '<div class="mi-rl">' + items.join('') + '</div>' + slotHTML(slotId) + '</div>';
      });
      if (!out) return '';
      return '<section class="mi-rest" aria-labelledby="mi-rest-h"><h5 class="mi-resth" id="mi-rest-h">Not in the interview</h5>' +
        '<p class="mi-note">The interview doesn\'t ask about these, but I use them too.</p>' + out + '</section>';
    }
    // "Area · branch" for a node that has a branch label, else just the area.
    function areaLabel(n) { return (n.area || '') + (n.branch ? ' \u00B7 ' + n.branch : ''); }
    function termsHTML() {
      var g = tree.glossary || {}, rows = [];
      Object.keys(g).forEach(function (k) {
        if (typeof g[k] === 'string' && g[k]) rows.push([k, g[k]]);
      });
      rows.push(['Lead', 'Where I start, and the main evidence.'], ['Supplement', 'A second look that backs up the leads or fills in what they miss.'],
        ['More than one fits', 'Where a method list depends on an earlier answer, the first one that fits wins.']);
      return '<dl class="mi-terms">' + rows.map(function (t) {
        return '<dt>' + esc(t[0]) + '</dt><dd>' + esc(t[1]) + '</dd>';
      }).join('') + '</dl>';
    }
    function treeHTML(w, collapsed) {
      var g = graph(), chosen = {}, drawn = {};
      w.path.forEach(function (p) { chosen[p.n] = p.o; });
      function fork(id) {
        var n = node(id); if (!n || drawn[id]) return '';
        drawn[id] = 1;
        var os = n.options || [], nexts = os.map(singleOf);
        var same = os.length > 0 && nexts.every(function (x) { return x != null && x === nexts[0]; });
        var isTech = !!n.cell;
        var hint = n.hint ? '<p class="mi-pre">' + esc(n.hint) + '</p>' : '';
        var preset = n.time ? '<p class="mi-pre">' + esc(presetNote(n.time)) + '</p>' : '';
        var lis = os.map(function (o) {
          var on = chosen[id] === o.id, nx = singleOf(o), inner = '', slotId = 'mi-slot-' + id + '-' + o.id;
          if (o.time) inner += '<p class="mi-pre">' + esc(presetNote(o.time)) + '</p>';
          if (isMap(o)) {
            var tns = targetsOf(o).map(node).filter(Boolean);
            if (tns.length && tns.every(function (t) { return g.isShared(t.id); })) {
              var labs = tns.map(function (t) { return t.branch; }).filter(Boolean);
              var list = labs.length > 2 ? labs.slice(0, -1).join(', ') + ', or ' + labs[labs.length - 1] : labs.join(' or ');
              inner += '<p class="mi-then-q">Then: ' + esc((tns[0].area || '') + (list ? ', for ' + list : '') + '. ' + tns[0].q) + '</p>';
            } else tns.forEach(function (t) { inner += fork(t.id); });
          } else if (nx != null && node(nx)) {
            if (g.isShared(nx)) {
              var tn = nodes[nx];
              inner += '<p class="mi-then-q">Then: ' + (tn.branch ? esc((tn.area || '') + ', ' + tn.branch + '. ' + tn.q) : esc(tn.q)) + '</p>';
            }
            else if (!same) inner += fork(nx);
          }
          return '<li class="mi-o' + (on ? ' is-chosen' : '') + '" data-opt="' + esc(id) + ':' + esc(o.id) + '">' +
            '<div class="mi-obody"><span class="mi-olabel">' + esc(o.label) + '</span>' + (on ? '<span class="mi-sr"> (your answer)</span>' : '') + optExtras(o, slotId) + '</div>' + slotHTML(slotId) + inner + '</li>';
        }).join('');
        var head = '<span class="mi-area">' + esc(areaLabel(n)) + '</span><span class="mi-q">' + esc(n.q) + '</span>';
        var body = hint + preset + '<ul class="mi-tl">' + lis + '</ul>';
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
      return '<div class="mi-treewrap"><h4 class="mi-h" tabindex="-1">The full decision tree</h4>' +
        '<p class="mi-note">Every question and every answer. Open a method to see what it is. A dot means there\'s a case study to go with it.</p>' + termsHTML() +
        '<p class="mi-note">' + esc(PAIR_NOTE) + '</p>' +
        '<div class="mi-btns"><button type="button" class="mi-ghost" data-act="collapse">' + (collapsed ? 'Expand all' : 'Collapse all') + '</button></div>' +
        '<div class="mi-tree">' + main + (rest ? '<div class="mi-shared">' + rest + '</div>' : '') + restHTML() + '</div></div>';
    }

    // ---- shell ----
    host.innerHTML = '<div class="mi">' +
      '<p class="mi-lead">Tell me about your study. A few quick questions, and I\'ll tell you what I\'d run.</p>' +
      '<div class="mi-top"><button type="button" class="mi-toggle" data-act="toggle"></button></div>' +
      '<div class="mi-body"></div></div>';
    var root = host.querySelector('.mi'), body = host.querySelector('.mi-body'), toggle = host.querySelector('.mi-toggle');
    var collapsed = false;
    var opened = [];        // method buttons opened, most recent last
    if (opts.reducedMotion) root.classList.add('is-rm');

    function reducedMotion() {
      if (opts.reducedMotion) return true;
      try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; }
    }
    function render(moveFocus) {
      var w = walk();
      opened = [];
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
      var html = typeof opts.detail === 'function' ? opts.detail(id, slot.id + '-' + id) : '';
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
      } else if (act === 'method') { openMethod(t); }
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
        clearTimeout(timer);
        host.innerHTML = '';
      }
    };
  }
};
