/* Research Methods interview: "Tell me what's going on." One statement with blanks, always visible, that builds up as the blanks are
   filled in ("If we want to understand [...], because [...], ... then we should probably run: ..."). Under it, the recommendation
   updates live: the design, and once the answers are complete, the methods.
   The recommendation is one readout, not a paragraph: the design as a headline (h4.mi-head, whose button opens the design's method),
   one line of why, then a key line (p.mi-key: a sample orange dot and "means there's a case study" when the headline or plan has a dot,
   else just "Open any method to see what it is."), then the plan, drawn as a research plan: a vertical stepper (ol.mi-plan, one li.mi-row per stop on the rail). Each numbered stop has a
   round node (the step number, aria-hidden, with hidden text "Step N: " before the label) and a card with the label (.mi-pl), the method
   buttons, a short note after them (.mi-use) and its own slot, which opens inside the card. A CSS rail with arrowheads joins the nodes.
   The numbered steps are the design's fieldwork steps, then Analysis last. "Potentially supplement with" sits on the rail between them
   but is optional, so it has no number (a small dashed node with a "+", a dashed card). Timing applies to the whole study, so it is
   not a step: it comes after the list, off the rail, as a quiet strip (div.mi-row.mi-timing).
   A step's `kind` (data/methods-tree.js) changes how it is drawn: "parallel" and "linked" draw one numbered step whose card holds two
   equal boxes with a "+" or a two-way arrow between them (stacked when narrow; with a single method, a plain card), and "nested" draws
   an inset box (with its own label, button and slot) inside the card of the step before it, not as a step of its own.
   Below the plan comes
   "Before I'd run it" (a tinted block), and a closed <details> "Why I'd pick these" that holds the long explanations.
   With the design known but the answers incomplete, only the headline, the why (and the key line, if the headline itself has a dot)
   and a line asking for the rest show.
   A multi blank that is still empty shows "(pick any that apply)" (span.mi-any) after its placeholder, and in its aria-label.
   A second view lists every method (the inventory), built from TOPO.methodGroups and TOPO.methods. It is the whole Research Methods page.
   Every method name, in the result and in the inventory, is a button that opens that method's detail inline, in a slot right beside it
   (opts.detail builds the card). Several slots can be open at once.
   The blanks and the decision rules come from TOPO.methodsTree (data/methods-tree.js); nothing about them is hard-coded here.
   Each blank is a button; it opens its options in a panel directly under its line. The tree's nodes are the rule engine: a walk from
   tree.start asks each node's blank for its answer and stops at the first node without one. A walk that ends on a null `next` is
   complete, and the recommendation is complete when the walk is complete and the `have` blank has a value. That strict walk (and
   nothing else) decides completeness and the picks.
   The blanks themselves (which show, their options, whether technique is ready) use a lenient walk. It passes through an unanswered node
   whose options all lead to the same place (equal `next`), because its answer can't change what comes after it. The node still counts as
   missing. Only a node whose answer changes the path (a blocker) stops the lenient walk.
   A lenient walk with the focus side assumed to be "a" finds which conditional blanks (stage, output, time) apply and what they offer;
   technique options use the lenient walk with the real side.
   TOPO.methodsInterview.mount(host, { reducedMotion, detail(id, domId, bare) -> html, hasCase(id) -> bool })
   `bare` is true in the inventory, where the row already shows the method's name, so the card leaves out its group, name and tags.
   returns { unmount, closeAll }.
   Data fields it reads, on top of the basics (all documented in data/methods-tree.js): tree.blanks, node.blank, option.label,
   option.timePhrases, option.head and option.why (the headline and its line), option.steps (the plan's steps for the lead methods, with their optional `kind`;
   a later one wins), option.qualFirst (lists the qualitative lead first)
   and option.as (per option method wording) and tree.haveNotes.
   Also option.ctx (an earlier answer that later picks depend on; the evaluative data-*-idea nodes set "greenfield" like start-*),
   option.variants (of those whose contexts all hold, the one with the most contexts wins, a tie going to the first listed; its fields
   replace the option's picks; resolve() builds that effective option), option.cautions
   ("Before I'd run it", only for methods among the picks; inherited: the option's own, then every other matching variant's, then the
   winner's, per method id, and a null in a more specific one removes that caution), option.effect (gloss under "The design." in "Why I'd pick these"), option.analysis and tree.analysis
   (the inferred "Analysis" picks, each with its line, `uses`; an analysis `caution` is the last item of "Before I'd run it").
   Method field `mixed` (data/methods.js) adds a line to the lead methods gloss; `adds` feeds the supplement gloss;
   an empty `focus` means no participants (shown in the last line of "Why I'd pick these").
   The screen reader status is a plain string built next to the markup (not read back from the page), e.g. "Explanatory sequential
   design. Step 1, Start with: Product analytics. Step 2, Then: Usability testing. Potentially supplement with: A, B. Step 3, Analysis: D, E, F.
   Timing: C." (a nested box adds "Nested inside it: Y." right after its main step).
   It is announced only when it changes. TOPO.methodTerms gives the definitions in the last line. */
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
    var blanks = tree.blanks || [], HAVE = 'have';
    var vals = {};          // blank id -> [option ids] (multi blank) or { v: option id, n: node id } (single)
    var openB = null;       // id of the blank whose panel is open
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
    // A copy of option o with variant v applied, and the effective cautions given. quant, qual and supplements fall back to the option's;
    // as and effect do not.
    function applyVariant(o, v, cautions) {
      var r = {}, k;
      for (k in o) if (k !== 'variants') r[k] = o[k];
      ['quant', 'qual', 'supplements'].forEach(function (f) { if (v[f] != null) r[f] = v[f]; });
      r.as = v.as; r.effect = v.effect; r.cautions = cautions;
      return r;
    }
    // The variants of o whose `when` are all in ctxs, most specific (most contexts) first, a tie in listed order.
    function matching(o, ctxs) {
      var vs = (o && o.variants) || [], r = [];
      vs.forEach(function (v, i) {
        var w = v.when || [];
        if (w.every(function (c) { return ctxs && ctxs[c]; })) r.push({ v: v, i: i, n: w.length });
      });
      return r.sort(function (a, b) { return (b.n - a.n) || (a.i - b.i); });
    }
    // The effective cautions: per method id, the winner's entry, else the most specific other matching variant's, else the option's own.
    // A null entry removes the caution. Nothing is changed in the data; with nothing left, undefined.
    function mergeCautions(o, ms) {
      var srcs = ms.map(function (m) { return m.v.cautions; }), out = {}, seen = {}, any = false;
      srcs.push(o.cautions);
      srcs.forEach(function (c) {
        if (!c) return;
        Object.keys(c).forEach(function (k) {
          if (seen[k]) return;
          seen[k] = 1;
          if (c[k] != null) { out[k] = c[k]; any = true; }
        });
      });
      return any ? out : undefined;
    }
    // The effective option: of the variants whose `when` are all in ctxs, the one with the most contexts wins (a tie goes to the first
    // listed). Without a match, the option itself.
    function resolve(o, ctxs) {
      var ms = matching(o, ctxs);
      return ms.length ? applyVariant(o, ms[0].v, mergeCautions(o, ms)) : o;
    }

    // ---- blanks and the walk ----
    function blankById(id) {
      for (var i = 0; i < blanks.length; i++) if (blanks[i].id === id) return blanks[i];
      return null;
    }
    function sideOpt(n, side) {
      var os = (n && n.options) || [];
      for (var i = 0; i < os.length; i++) if (os[i].side === side) return os[i];
      return null;
    }
    function textOf(o) { return o.label != null ? o.label : o.about; }
    function hasOpt(os, id) {
      for (var i = 0; i < os.length; i++) if (os[i].id === id) return os[i];
      return null;
    }
    // The option of node n that blank b's answer stands for, or null. A single blank's value is the option id, kept only for the node it
    // was picked at when the blank is perNode (a mismatch is dropped when drop is set). A multi blank turns its picked values into an option id by its rules.
    function answerOpt(b, n, drop) {
      var st = vals[b.id], ids, i, r;
      if (!st) return null;
      if (b.multi) {
        ids = st.filter(function (id) { return !b.options || hasOpt(b.options, id); });
        if (!ids.length) return null;
        for (i = 0; i < (b.rules || []).length; i++) {
          r = b.rules[i];
          if (!r.all || r.all.every(function (id) { return ids.indexOf(id) >= 0; })) return optOf(n, r.opt);
        }
        return null;
      }
      if (b.perNode && st.n !== n.id) { if (drop) delete vals[b.id]; return null; }
      return optOf(n, st.v);
    }
    // Do two `next` values lead to the same place? The same string, both null, or maps with equal entries.
    function sameNext(a, b) {
      var ka, kb, i;
      a = a == null ? null : a; b = b == null ? null : b;
      if (a !== null && b !== null && typeof a === 'object' && typeof b === 'object') {
        ka = Object.keys(a); kb = Object.keys(b);
        if (ka.length !== kb.length) return false;
        for (i = 0; i < ka.length; i++) if (!Object.prototype.hasOwnProperty.call(b, ka[i]) || a[ka[i]] !== b[ka[i]]) return false;
        return true;
      }
      return a === b;
    }
    // Do all options of node n lead to the same place? Then its answer can't change what comes after it. Two kinds never qualify: a node
    // whose options pick the side (that changes where later `next` maps go), and one whose options choose the methods (quant/qual),
    // because what follows it (time) is read from that choice.
    function uniformNode(n) {
      var os = (n && n.options) || [], i;
      if (!os.length) return false;
      for (i = 0; i < os.length; i++) if (os[i].side || os[i].quant || os[i].qual) return false;
      for (i = 1; i < os.length; i++) if (!sameNext(os[0].next, os[i].next)) return false;
      return true;
    }
    // Walk from the start node, asking each node's blank for its answer. path: the answered options, visited: every node reached (the one
    // it stopped at too), missing: the blanks that had no answer, needs: the blanks the walk cannot do without (the one it stopped at, and
    // any whose side was assumed). With prov, an unanswered node that has a side "a" option is passed through with that side assumed, only
    // to learn the shape of the path. With lenient, an unanswered node whose options all lead to the same place is passed through too
    // (it stays in missing, and never in path), unless the path is already unsure of its side (bold ignores that, to list what a blank really needs). A node reached under an assumed side is not trusted to drop answers.
    function walk(prov, lenient, bold) {
      var cur = tree.start, path = [], visited = [], missing = [], needs = [], side = null, assumed = false, unsure = false, stop = false, guard = 0;
      while (cur != null) {
        var n = node(cur), b = n ? blankById(n.blank) : null, o, fake = false, thru = false, nx;
        if (!n) break;
        if (++guard > 100) { warn('tree walk did not end, stopped'); stop = true; break; }
        visited.push(n);
        if (!b) { warn('node "' + n.id + '" has no known blank, stopped'); stop = true; break; }
        o = answerOpt(b, n, !unsure);
        if (!o && prov && side == null) { o = sideOpt(n, 'a'); fake = !!o; }
        if (!o || fake) missing.push(b.id);
        if (!o && lenient && (!unsure || bold) && uniformNode(n)) { o = n.options[0]; thru = true; }
        else if (!o) { needs.push(b.id); stop = true; break; }
        else if (fake) needs.push(b.id);
        if (fake) { side = 'a'; assumed = true; }
        else if (thru) { /* passed through: not answered, so not in the path and no side taken */ }
        else { path.push({ n: n.id, o: o.id, node: n, opt: o }); if (o.side) side = o.side; }
        if (assumed && o.next != null && typeof o.next === 'object') unsure = true;
        nx = nextFor(o, side);
        if (nx === undefined) { warn('no next for side "' + side + '" at "' + n.id + '", skipped'); break; }
        cur = nx;
      }
      return { path: path, visited: visited, missing: missing, needs: needs, complete: !stop, side: side };
    }

    // ---- the recommendation ----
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
        if (o.steps) r.steps = o.steps;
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
      var r = collect(path);
      var quantSay = r.tech ? sayFor(r.tech.quant, r.tech) : null;
      var tid = r.tech && (r.tech.time || (r.techNode && r.techNode.time)) || (r.timeOpt && r.timeOpt.method);
      var tps = r.design && r.design.timePhrases;
      var tp = tid ? (tps && tps[tid] ? tps[tid] : timePhrase(tid)) : null;
      var an = analysisOf(r), uses = {};
      // The line after each analysis method. {quant} is the lead numbers method as it reads mid-sentence; without one, a line that needs it is left out.
      if (an && an.uses) Object.keys(an.uses).forEach(function (id) {
        var t = String(an.uses[id]);
        if (t.indexOf('{quant}') >= 0) { if (!quantSay) return; t = t.split('{quant}').join(quantSay); }
        uses[id] = t;
      });
      var picks = r.picks;
      if (r.design) picks.design.push(r.design.design);
      if (r.tech) { if (r.qualFirst) picks.lead.push(r.tech.qual, r.tech.quant); else picks.lead.push(r.tech.quant, r.tech.qual); picks.supp = (r.tech.supplements || []).slice(); }
      if (tid) picks.time.push(tid);
      if (an) picks.analysis = (an.methods || []).slice();
      return { picks: picks, techNode: r.techNode, tech: r.tech, qualFirst: !!r.qualFirst, steps: r.steps, uses: uses, timeNote: tp,
        ctx: r.ctx, cautions: r.cautions, designOpt: r.design, analysis: an };
    }
    function nameFor(id, o) { var a = asOf(o, id); return a && a.name ? a.name : nameOf(id); }
    // The button itself: nm is its text, cls an extra class (the headline's).
    function btnHTML(id, slotId, nm, cls) {
      var dot = typeof opts.hasCase === 'function' && opts.hasCase(id)
        ? '<span class="mi-dot" aria-hidden="true"></span><span class="mi-sr">, has a case study</span>' : '';
      return '<button type="button" class="mi-m' + (cls ? ' ' + cls : '') + '" data-act="method" data-m="' + esc(id) + '" aria-expanded="false" aria-controls="' + esc(slotId) + '">' +
        '<span class="mi-mname">' + esc(nm) + '</span>' + dot + '</button>';
    }
    // One button per method; it opens that method's detail in the slot with id slotId. Unknown ids are skipped.
    function methodBtn(id, slotId, o) {
      var nm = nameFor(id, o); if (!nm) return '';
      return btnHTML(id, slotId, nm);
    }
    function slotHTML(slotId) { return '<div class="mi-slot" id="' + esc(slotId) + '" hidden></div>'; }
    var DESIGN_SLOT = 'mi-slot-r-design';
    function headText(d) { return (d && (d.head || nameOf(d.design))) || ''; }
    function hasDot(html) { return html.indexOf('class="mi-dot"') >= 0; }
    // The key line above the plan. With a dot on screen it explains the dot; otherwise it only says methods open.
    function keyHTML(dot) {
      return '<p class="mi-note mi-key">' + (dot
        ? '<span class="mi-sr">An orange dot</span><span class="mi-dot" aria-hidden="true"></span> means there\'s a case study. Open any method to see what it is.'
        : 'Open any method to see what it is.') + '</p>';
    }
    // The headline: the design's method button (text = its head), the one line of why, and the button's slot.
    function headHTML(d) {
      var t = headText(d), b = d && d.design && method(d.design) ? btnHTML(d.design, DESIGN_SLOT, t, 'mi-headbtn') : esc(t);
      return '<h4 class="mi-head">' + b + '</h4>' + (d && d.why ? '<p class="mi-why">' + esc(d.why) + '</p>' : '') + slotHTML(DESIGN_SLOT);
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
      return s;
    }
    // The recommendation groups for a complete result. haveIds: the options picked in the have blank.
    function resultView(res, haveIds) {
      var pk = res.picks;
      var ll = lastLine(res);
      var suppGloss = 'A second look that backs up the leads or fills in what they miss.', sd = {};
      pk.supp.forEach(function (id) {
        var m = id && !sd[id] ? method(id) : null; sd[id] = 1;
        if (m && m.adds && m.name) suppGloss += ' ' + m.name + ' ' + m.adds + '.';
      });
      var inPicks = {}, seenC = {}, cl = [];
      ['design', 'lead', 'supp', 'time', 'analysis'].forEach(function (k) { pk[k].forEach(function (id) { if (id) inPicks[id] = 1; }); });
      function addC(t) {
        if (seenC[t]) return;
        seenC[t] = 1; cl.push('<li>' + esc(t) + '</li>');
      }
      // Notes from what existing data we have: a `first` one goes ahead of the cautions, the rest after them.
      var notes = (tree.haveNotes || []).filter(function (nt) {
        if (nt.has && haveIds.indexOf(nt.has) < 0) return false;
        if (nt.lacks && haveIds.indexOf(nt.lacks) >= 0) return false;
        if (nt.method && !inPicks[nt.method]) return false;
        return true;
      });
      notes.forEach(function (nt) { if (nt.first) addC(nt.text); });
      res.cautions.forEach(function (c) {
        if (!inPicks[c.m]) return;
        addC(c.t);
      });
      notes.forEach(function (nt) { if (!nt.first) addC(nt.text); });
      if (res.analysis && res.analysis.caution) addC(res.analysis.caution);
      var cautions = cl.length ? '<div class="mi-cautions"><p class="mi-pl">Before I\'d run it</p><ul class="mi-clist">' + cl.join('') + '</ul></div>' : '';
      var leadGloss = res.qualFirst
        ? 'Where I start, and the main evidence: one method where I watch or talk to people, one for the numbers.'
        : 'Where I start, and the main evidence: one method for the numbers, one where I watch or talk to people.';
      [pk.lead[0], pk.lead[1]].forEach(function (id, i) {
        var m = id && (i === 0 || id !== pk.lead[0]) ? method(id) : null;
        if (m && m.mixed && m.name) leadGloss += ' ' + m.name + ' gives numbers too, but here it\'s the one where I watch people.';
      });
      var o = res.tech, d = res.designOpt, shown = {}, stat = [], more = '', eff = (o && o.effect) || (d && d.effect), on = {};
      if (headText(d)) stat.push(headText(d) + '.');
      function rslot(key) { return 'mi-slot-r-' + key; }
      function li(inner, note) { return '<li>' + inner + (note ? '<span class="mi-use">' + esc(note) + '</span>' : '') + '</li>'; }
      // One item per method, each with its own note (noteOf) if any.
      function singles(key, ids, oo, noteOf) {
        var seen = {}, x = { lis: [], names: [] };
        ids.forEach(function (id) {
          if (!id || seen[id]) return; seen[id] = 1;
          var b = methodBtn(id, rslot(key), oo);
          if (!b) return;
          x.lis.push(li(b, noteOf && noteOf(id))); x.names.push(nameFor(id, oo));
        });
        return x;
      }
      function labelHTML(label, n) { return '<p class="mi-pl">' + (n ? '<span class="mi-sr">Step ' + n + ': </span>' : '') + esc(label) + '</p>'; }
      function picksHTML(x, stack) { return '<ul class="mi-picks' + (stack && x.lis.length > 1 ? ' is-stack' : '') + '">' + x.lis.join('') + '</ul>'; }
      // One stop on the rail: its node and its card. cls is "" (numbered) or " is-opt" (the optional supplement stop).
      function stopHTML(cls, nodeText, inner) {
        return '<li class="mi-row' + cls + '"><span class="mi-node" aria-hidden="true">' + nodeText + '</span><div class="mi-pcard">' + inner + '</div></li>';
      }
      // The steps of the design: the lead methods of each, in the order the picks list them. A step with no buttons is left out.
      var steps = res.steps && res.steps.length ? res.steps : [{ label: 'Lead methods', use: ['quant', 'qual'] }];
      var cores = [], stops = [], items = '', num = 0;
      steps.forEach(function (st, i) {
        var ids = [], seen = {}, bs = [], names = [];
        (st.use || []).forEach(function (u) {
          var id = o && o[u];
          if (id && !seen[id] && !shown[id] && pk.lead.indexOf(id) >= 0) { seen[id] = 1; ids.push(id); }
        });
        ids.sort(function (p, q) { return pk.lead.indexOf(p) - pk.lead.indexOf(q); });
        ids.forEach(function (id) {
          var b = methodBtn(id, rslot('step' + i), o);
          if (b) { bs.push(b); names.push(nameFor(id, o)); shown[id] = 1; }
        });
        if (bs.length) cores.push({ key: 'step' + i, label: st.label, note: st.note, kind: st.kind, bs: bs, names: names });
      });
      // A nested step goes inside the step before it. Without one before it, it is a step of its own.
      cores.forEach(function (c) {
        var prev = stops[stops.length - 1];
        if (c.kind === 'nested' && prev && !prev.nest) prev.nest = c; else stops.push(c);
      });
      // The body of a step's card: a plain list, or two equal boxes for a parallel or linked step (with two methods).
      function coreBody(c) {
        var two = (c.kind === 'parallel' || c.kind === 'linked') && c.bs.length === 2;
        if (!two) return '<ul class="mi-picks">' + li(c.bs.join(''), c.note) + '</ul>';
        var join = c.kind === 'linked' ? '<span class="mi-jh">\u2194</span><span class="mi-jv">\u2195</span>' : '+';
        return '<div class="mi-duo"><div class="mi-box">' + c.bs[0] + '</div><span class="mi-join" aria-hidden="true">' + join + '</span><div class="mi-box">' + c.bs[1] + '</div></div>' +
          (c.note ? '<p class="mi-use">' + esc(c.note) + '</p>' : '');
      }
      stops.forEach(function (c) {
        num++; on[c.key] = 1;
        items += stopHTML('', num, labelHTML(c.label, num) + coreBody(c) + slotHTML(rslot(c.key)) + (c.nest
          ? '<div class="mi-row mi-nest">' + labelHTML(c.nest.label) + coreBody(c.nest) + slotHTML(rslot(c.nest.key)) + '</div>' : ''));
        stat.push('Step ' + num + ', ' + c.label + ': ' + c.names.join(', ') + '.');
        if (c.nest) { on[c.nest.key] = 1; stat.push(c.nest.label + ': ' + c.nest.names.join(', ') + '.'); }
      });
      var sx = singles('supp', pk.supp, o), ax = singles('analysis', pk.analysis, null, function (id) { return res.uses[id]; }), tx = singles('time', pk.time, null, function () { return res.timeNote; });
      if (sx.lis.length) {
        on.supp = 1;
        items += stopHTML(' is-opt', '+', labelHTML('Potentially supplement with') + picksHTML(sx) + slotHTML(rslot('supp')));
        stat.push('Potentially supplement with: ' + sx.names.join(', ') + '.');
      }
      if (ax.lis.length) {
        num++; on.analysis = 1;
        items += stopHTML('', num, labelHTML('Analysis', num) + picksHTML(ax, true) + slotHTML(rslot('analysis')));
        stat.push('Step ' + num + ', Analysis: ' + ax.names.join(', ') + '.');
      }
      // Timing applies to the whole study: after the list, off the rail.
      var timing = '';
      if (tx.lis.length) {
        timing = '<div class="mi-row mi-timing">' + labelHTML('Timing') + picksHTML(tx) + slotHTML(rslot('time')) + '</div>';
        stat.push('Timing: ' + tx.names.join(', ') + '.');
      }
      function para(lead, text) { return '<p><strong>' + esc(lead) + '</strong> ' + text + '</p>'; }
      if (eff) more += para('The design.', esc(eff));
      if (Object.keys(on).some(function (k) { return /^step/.test(k); })) more += para('The lead methods.', esc(leadGloss));
      if (on.supp) more += para('The supplements.', esc(suppGloss));
      if (on.analysis && res.analysis && res.analysis.note) more += para('The analysis.', esc(res.analysis.note));
      if (ll) more += '<p>' + ll + '</p>';
      more += '<p>' + esc(PAIR_NOTE) + '</p>';
      var hd = headHTML(d);
      return { status: stat.join(' '), html: '<div class="mi-result">' + hd + keyHTML(hasDot(hd + items + timing)) + '<ol class="mi-plan" role="list">' + items + '</ol>' + timing + cautions +
        '<details class="mi-more"><summary>Why I\'d pick these</summary>' + more + '</details></div>' };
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

    // ---- the statement: blanks, their panels, and the recommendation under them ----
    // For one blank: the node it answers (found by walking), the options it offers, and which of them are picked.
    // Both walks are lenient. Blanks that depend on the side use the real walk w; the others use p, which assumes side "a" until the focus is picked.
    function blankInfo(b, w, p) {
      var src = b.realSide ? w : p, n = null, i, os, st = vals[b.id], sel = [];
      for (i = 0; i < src.visited.length; i++) if (src.visited[i].blank === b.id) { n = src.visited[i]; break; }
      os = b.options || (n ? n.options || [] : null);
      if (os && st) {
        if (b.multi) sel = os.filter(function (o) { return st.indexOf(o.id) >= 0; }).map(function (o) { return o.id; });
        else if ((!b.perNode || (n && st.n === n.id)) && hasOpt(os, st.v)) sel = [st.v];
      }
      return { b: b, n: n, options: os, sel: sel, show: !b.conditional || !!n };
    }
    function compute() {
      var w = walk(false), l = walk(false, true), p = walk(true, true), q = walk(true, true, true), byId = {}, list = [];
      blanks.forEach(function (b) {
        var inf = blankInfo(b, l, p);
        byId[b.id] = inf;
        if (inf.show) list.push(inf);
      });
      return { w: w, l: l, p: p, q: q, byId: byId, list: list };
    }
    function valueText(inf) {
      return inf.options.filter(function (o) { return inf.sel.indexOf(o.id) >= 0; }).map(textOf).join(inf.b.joiner || ' and ');
    }
    // The first blank, in statement order, that a blank which isn't ready is really waiting for: only those that block the lenient walk
    // (or whose side was assumed), never one the walk passes through.
    function firstMissing(b, st) {
      var i;
      for (i = 0; i < blanks.length; i++) if (blanks[i].id !== b.id && st.q.needs.indexOf(blanks[i].id) >= 0) return blanks[i];
      return null;
    }
    function optionHTML(b, o, on) {
      return '<li><button type="button" class="mi-opt' + (b.multi ? ' is-multi' : '') + (on ? ' is-on' : '') + '" data-act="opt" data-b="' + esc(b.id) + '" data-v="' + esc(o.id) +
        '" aria-pressed="' + (on ? 'true' : 'false') + '"><span class="mi-mark" aria-hidden="true"></span><span class="mi-otext">' +
        '<span class="mi-alabel">' + esc(textOf(o)) + '</span>' + '</span></button></li>';
    }
    function panelInner(inf, st) {
      var b = inf.b, m;
      if (!inf.options) {
        m = firstMissing(b, st);
        return m ? '<p class="mi-hint">Fill in \u201C' + esc(m.ask) + '\u201D first.</p>' : '';
      }
      return (b.hint ? '<p class="mi-hint">' + esc(b.hint) + '</p>' : '') + '<ul class="mi-opts">' +
        inf.options.map(function (o) { return optionHTML(b, o, inf.sel.indexOf(o.id) >= 0); }).join('') + '</ul>' +
        (b.multi ? '<button type="button" class="mi-ghost mi-done" data-act="done" data-b="' + esc(b.id) + '">Done</button>' : '');
    }
    // One clause: the lead text, the blank (a button) wrapped with its comma so the comma stays right after the button, and under them the blank's panel (in flow, only filled while open).
    function clauseHTML(inf, isNext, st) {
      var b = inf.b, id = esc(b.id), open = openB === b.id, text = inf.sel.length ? valueText(inf) : null;
      var any = b.multi && !text, name = b.lead + ' ' + (text || 'blank: ' + b.ask + (any ? ' (pick any that apply)' : ''));
      return '<div class="mi-cl" data-cl="' + id + '"><p class="mi-line"><span class="mi-lt">' + esc(b.lead) + '</span> ' +
        '<span class="mi-bw"><button type="button" class="mi-blank ' + (text ? 'is-on' : 'is-empty') + (isNext ? ' is-next' : '') + (open ? ' is-open' : '') + '" id="mi-b-' + id +
        '" data-act="blank" data-b="' + id + '" aria-expanded="' + (open ? 'true' : 'false') + '" aria-controls="mi-panel-' + id + '" aria-label="' + esc(name) + '">' +
        '<span class="mi-bt">' + esc(text || b.ask) + (any ? ' <span class="mi-any">(pick any that apply)</span>' : '') + '</span><span class="mi-caret" aria-hidden="true"></span></button><span class="mi-cm">,</span></span></p>' +
        '<div class="mi-panel" id="mi-panel-' + id + '" role="group" aria-labelledby="mi-b-' + id + '"' + (open ? '' : ' hidden') + '>' + (open ? panelInner(inf, st) : '') + '</div></div>';
    }
    // The last clause and the recommendation: nothing known, the design only, or (complete) the methods as well.
    function recHTML(st) {
      var d = null, i, hv = st.byId[HAVE], haveIds = hv ? hv.sel : [], res, rv, ask = 'Fill in the rest and I can name the methods.', none = 'Fill in the blanks and I\'ll tell you.';
      var head = '<p class="mi-then">then we should probably run:</p>';
      for (i = 0; i < st.p.path.length; i++) if (st.p.path[i].opt.design) d = st.p.path[i].opt;
      if (!d) return { html: head + '<p class="mi-sentence">' + esc(none) + '</p>', status: none };
      if (!st.w.complete || !haveIds.length) {
        var hd = headHTML(d);
        return { html: head + hd + (hasDot(hd) ? keyHTML(true) : '') + '<p class="mi-sentence">' + esc(ask) + '</p>', status: (headText(d) ? headText(d) + '. ' : '') + ask };
      }
      res = resultHTML(st.w.path);
      rv = resultView(res, haveIds);
      return { html: head + rv.html, status: rv.status };
    }

    // ---- shell ----
    host.innerHTML = '<div class="mi">' +
      '<p class="mi-lead">Tell me what\'s going on. Fill in the blanks, and I\'ll tell you what I\'d run.</p>' +
      '<div class="mi-top"><button type="button" class="mi-toggle" data-act="toggle"></button></div>' +
      '<p class="mi-sr" role="status"></p>' +
      '<div class="mi-body"></div></div>';
    var root = host.querySelector('.mi'), body = host.querySelector('.mi-body'), toggle = host.querySelector('.mi-toggle'), statusEl = host.querySelector('.mi-sr');
    var opened = [];        // method buttons opened, most recent last
    var clausesEl = null, recEl = null, footEl = null;   // the statement card's parts, while the interview view is showing
    var clauseEls = [];     // [{ id, html, el }] the clauses on screen
    var lastRec = null, lastStatus = null, footOn = false;
    if (opts.reducedMotion) root.classList.add('is-rm');

    function reducedMotion() {
      if (opts.reducedMotion) return true;
      try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; }
    }
    function focusEl(el) {
      if (!el) return;
      try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); }
    }
    function focusBlank(id) { focusEl(host.querySelector('.mi-blank[data-b="' + id + '"]')); }
    // Show the clauses, replacing only the ones that changed, and put focus back if the focused control was replaced.
    function reconcile(items) {
      var ae = document.activeElement, key = null, i, x, tmp, el;
      if (ae && clausesEl.contains(ae)) key = { act: ae.getAttribute('data-act'), b: ae.getAttribute('data-b'), v: ae.getAttribute('data-v') };
      for (i = 0; i < items.length; i++) {
        x = clauseEls[i];
        if (x && x.id === items[i].id && x.html === items[i].html) continue;
        tmp = document.createElement('div'); tmp.innerHTML = items[i].html; el = tmp.firstChild;
        if (x) clausesEl.replaceChild(el, x.el); else clausesEl.appendChild(el);
        clauseEls[i] = { id: items[i].id, html: items[i].html, el: el };
      }
      while (clauseEls.length > items.length) clausesEl.removeChild(clauseEls.pop().el);
      if (key && !clausesEl.contains(document.activeElement)) {
        focusEl(clausesEl.querySelector('[data-act="' + key.act + '"][data-b="' + key.b + '"]' + (key.v ? '[data-v="' + key.v + '"]' : '')) ||
          clausesEl.querySelector('.mi-blank[data-b="' + key.b + '"]'));
      }
    }
    // Bring the statement up to date with the answers. The recommendation is replaced only when it changed, so open method details stay open.
    function update() {
      if (view !== 'quiz' || !clausesEl) return;
      var st = compute(), nextSet = false, rec, html, s, k, any = false;
      if (openB && !(st.byId[openB] && st.byId[openB].show)) openB = null;
      reconcile(st.list.map(function (inf) {
        var isNext = !nextSet && !inf.sel.length;
        if (isNext) nextSet = true;
        return { id: inf.b.id, html: clauseHTML(inf, isNext, st) };
      }));
      rec = recHTML(st); html = rec.html;
      if (html !== lastRec) { recEl.innerHTML = html; lastRec = html; opened = []; }
      s = rec.status;
      if (lastStatus !== null && s !== lastStatus) statusEl.textContent = s;
      lastStatus = s;
      for (k in vals) if (Object.prototype.hasOwnProperty.call(vals, k)) any = true;
      if (any !== footOn) {
        footEl.innerHTML = any ? '<div class="mi-btns"><button type="button" class="mi-ghost" data-act="reset">Start over</button></div>' : '';
        footOn = any;
      }
    }
    // Pick (or toggle) an option of a blank. A single closes its panel and returns focus to the blank; a multi stays open.
    function pick(bid, vid) {
      var b = blankById(bid), st = compute(), inf = b ? st.byId[bid] : null, o, cur, i;
      if (!inf || !inf.show || !inf.options) return;
      o = hasOpt(inf.options, vid);
      if (!o) return;
      if (b.multi) {
        cur = inf.sel.slice(); i = cur.indexOf(vid);
        if (i >= 0) cur.splice(i, 1);
        else if (o.exclusive) cur = [vid];
        else {
          cur = cur.filter(function (id) { var x = hasOpt(inf.options, id); return !(x && x.exclusive); });
          cur.push(vid);
        }
        if (cur.length) vals[bid] = cur; else delete vals[bid];
        update();
      } else {
        if (inf.sel[0] !== vid) vals[bid] = { v: vid, n: inf.n ? inf.n.id : null };
        openB = null; update(); focusBlank(bid);
      }
    }
    function buildQuiz() {
      body.innerHTML = '<div class="mi-card mi-statement"><div class="mi-clauses"></div><div class="mi-rec"></div></div><div class="mi-foot"></div>';
      clausesEl = body.querySelector('.mi-clauses'); recEl = body.querySelector('.mi-rec'); footEl = body.querySelector('.mi-foot');
      clauseEls = []; lastRec = null; footOn = false;
    }
    function render(moveFocus) {
      opened = [];
      toggle.textContent = view === 'inventory' ? 'Back to the interview' : 'Browse every method';
      if (view === 'inventory') { clausesEl = null; body.innerHTML = inventoryHTML(); }
      else { buildQuiz(); update(); }
      if (!moveFocus) return;
      var h = view === 'inventory' ? body.querySelector('.mi-h') : null;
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
      // Scroll the slot, not its card, so the whole detail comes into view.
      if (slot.scrollIntoView) {
        try { slot.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' }); } catch (e) { slot.scrollIntoView(false); }
      }
    }
    function onKey(e) {
      if (e.key !== 'Escape') return;
      if (view === 'quiz' && openB) {
        var ob = openB;
        e.stopPropagation(); e.preventDefault();
        openB = null; update(); focusBlank(ob);
        return;
      }
      if (!host.querySelector('.mi-m.is-open')) return;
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
      if (act === 'blank') {
        var bid = t.getAttribute('data-b');
        openB = openB === bid ? null : bid;
        update();
      } else if (act === 'opt') { pick(t.getAttribute('data-b'), t.getAttribute('data-v')); }
      else if (act === 'done') { var db = t.getAttribute('data-b'); openB = null; update(); focusBlank(db); }
      else if (act === 'reset') {
        vals = {}; openB = null; update();
        var fb = clausesEl && clausesEl.querySelector('.mi-blank');
        if (fb) fb.focus();
      }
      else if (act === 'toggle') { view = view === 'inventory' ? 'quiz' : 'inventory'; openB = null; render(true); }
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
