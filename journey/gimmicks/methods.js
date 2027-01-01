/* Research Methods gimmick: a toolbox. One tray per method group, one tool per method.
   Pick a tool to pull it out (detail card + links to the cases); Esc or "Close" returns it. */
window.TOPO = window.TOPO || {}; TOPO.gimmicks = TOPO.gimmicks || {};
TOPO.gimmicks.methods = {
  mount: function (el, ctx) {
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
    el.classList.add('g-methods');
    if (ctx && ctx.reducedMotion) el.classList.add('is-rm');
    var groups = TOPO.methodGroups || [], cases = TOPO.cases || [], redir = (TOPO.redirects && TOPO.redirects.cases) || {};
    var out = null; // id of the method currently pulled out
    function byId(id) {
      if (redir[id]) id = redir[id];
      for (var i = 0; i < cases.length; i++) if (cases[i].id === id) return cases[i];
      return null;
    }
    function link(c) { return '#w/' + esc(c.waypoint) + '/' + esc(c.id); }
    // Resolve each method's `cases` ids once: redirect lookup, unknown ids warned and skipped, duplicates dropped.
    var methods = (TOPO.methods || []).map(function (m) {
      var seen = {}, found = [];
      (Array.isArray(m.cases) ? m.cases : []).forEach(function (id) {
        var c = byId(id);
        if (!c) { console.warn('[methods] "' + m.id + '": unknown case id "' + id + '", skipped'); return; }
        if (seen[c.id]) return;
        seen[c.id] = 1; found.push(c);
      });
      var r = {}; for (var k in m) r[k] = m[k]; r.found = found; return r;
    });
    // "In-depth interviews" -> "in-depth interviews"; "AI-assisted synthesis" and "LLM-as-a-judge" keep their capitals.
    function lowerFirst(n) {
      n = String(n == null ? '' : n);
      var second = n.charAt(1);
      if (second && second !== second.toLowerCase() && second === second.toUpperCase()) return n;
      return n.charAt(0).toLowerCase() + n.slice(1);
    }
    function find(id) { for (var i = 0; i < methods.length; i++) if (methods[i].id === id) return methods[i]; return null; }

    // One small line icon per tray, drawn as a tool shape. Decorative only.
    var ICONS = {
      generative:      '<path d="M4 5h16v10H10l-4 4v-4H4z"/>',
      evaluative:      '<circle cx="10" cy="10" r="6"/><path d="M14.5 14.5 21 21"/>',
      quantitative:    '<rect x="2" y="8" width="20" height="8" rx="1"/><path d="M6 8v3M10 8v4M14 8v3M18 8v4"/>',
      'ai-evaluation': '<path d="M14.5 4.5a4 4 0 0 0 4.9 4.9L10 18.8a2.1 2.1 0 1 1-3-3l9.4-9.4a4 4 0 0 1-1.9-1.9z"/>',
      operations:      '<path d="M12 3 21 8 12 13 3 8z"/><path d="M3 12l9 5 9-5M3 16l9 5 9-5"/>',
      analysis:        '<path d="M3 20h18"/><path d="M6 20v-7M11 20V6M16 20v-10M21 20v-4"/>',
      'mixed-methods': '<circle cx="9" cy="12" r="6"/><circle cx="15" cy="12" r="6"/>',
      'ways-of-working': '<path d="M12 3v18M8 21h8"/><path d="M12 4.5H18l2.5 2.5L18 9.5H12z"/><path d="M12 12H6L3.5 14.5 6 17h6z"/>'
    };
    function icon(g) {
      return '<svg class="m-ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (ICONS[g] || '<circle cx="12" cy="12" r="7"/>') + '</svg>';
    }

    function tagRow(label, vals) {
      if (!Array.isArray(vals) || !vals.length) return '';
      return '<div class="m-tagrow"><dt class="m-tagk">' + esc(label) + '</dt><dd class="m-tagv"><span class="m-pill">' + esc(vals.join(' and ')) + '</span></dd></div>';
    }
    function tags(m) {
      var rows = tagRow('Generative or evaluative', m.approach) + tagRow('Attitudinal or behavioral', m.focus);
      if (!rows && !m.tagNote) return '';
      return (rows ? '<dl class="m-tags">' + rows + '</dl>' : '') + (m.tagNote ? '<p class="m-tagnote">' + esc(m.tagNote) + '</p>' : '');
    }
    // Optional nested { label, text, children } diagram. Escapes everything, skips missing fields, never prints "undefined".
    function treeItem(n) {
      if (!n || typeof n !== 'object') return '';
      var kids = Array.isArray(n.children) ? n.children.map(treeItem).join('') : '';
      var lab = n.label != null && n.label !== '' ? '<span class="m-tlab">' + esc(n.label) + ':</span>' : '';
      var txt = n.text != null && n.text !== '' ? '<span class="m-ttxt">' + esc(n.text) + '</span>' : '';
      if (!lab && !txt && !kids) return '';
      return '<li>' + lab + (lab && txt ? ' ' : '') + txt + (kids ? '<ul>' + kids + '</ul>' : '') + '</li>';
    }
    function treeHtml(t) {
      var li = treeItem(t);
      return li ? '<ul class="m-tree" aria-label="Shape of an Opportunity Solution Tree">' + li + '</ul>' : '';
    }
    function card(m) {
      var f = m.found;
      return '<div class="m-card" id="m-card-' + esc(m.id) + '" role="region" aria-label="' + esc(m.name) + '">' +
        '<h5 class="m-name">' + esc(m.name) + '</h5>' +
        '<p class="m-what">' + esc(m.what) + '</p>' + tags(m) +
        treeHtml(m.tree) +
        (m.helps ? '<p class="m-helps">' + esc(m.helps) + '</p>' : '') +
        (f.length ? '<p class="m-cases-lead" id="m-lead-' + esc(m.id) + '">See case studies that included ' + esc(lowerFirst(m.name)) + ':</p>' +
          '<ol class="m-cases" aria-labelledby="m-lead-' + esc(m.id) + '">' + f.map(function (c) { return '<li><a href="' + link(c) + '">' + esc(c.title) + '</a></li>'; }).join('') + '</ol>' : '') +
        '<button type="button" class="m-back">Close</button>' +
        '</div>';
    }
    function tool(m) {
      return '<li><button type="button" class="m-tool" data-m="' + esc(m.id) + '" aria-expanded="false" aria-controls="m-slot-' + esc(m.group) + '">' +
        icon(m.group) + '<span class="m-tname">' + esc(m.name) + '</span>' +
        (m.found.length ? '<span class="m-dot" aria-hidden="true"></span><span class="m-sr">, has a case study</span>' : '') + '</button></li>';
    }
    // One list for a tray; a tray whose entries have `sub` gets one heading + list per sub, in data order.
    function toolLists(g, ms) {
      var hasSub = ms.some(function (m) { return m.sub; });
      if (!hasSub) return '<ul class="m-tools">' + ms.map(tool).join('') + '</ul>';
      var order = [], by = {};
      ms.forEach(function (m) {
        var k = m.sub ? String(m.sub) : '';
        if (!by[k]) { by[k] = []; order.push(k); }
        by[k].push(m);
      });
      return order.map(function (k, i) {
        var id = 'm-sub-' + esc(g.id) + '-' + i;
        return (k ? '<h5 class="m-sub" id="' + id + '">' + esc(k) + '</h5>' : '') +
          '<ul class="m-tools"' + (k ? ' aria-labelledby="' + id + '"' : '') + '>' + by[k].map(tool).join('') + '</ul>';
      }).join('');
    }
    function trays() {
      var n = 0;
      return groups.map(function (g) {
        var ms = methods.filter(function (m) { return m.group === g.id; });
        if (!ms.length) return '';
        n++;
        return '<section class="m-tray" data-g="' + esc(g.id) + '" aria-labelledby="m-plate-' + esc(g.id) + '">' +
          '<h4 class="m-plate" id="m-plate-' + esc(g.id) + '"><span class="m-no" aria-hidden="true">' + n + '</span>' + esc(g.label) + '</h4>' +
          (g.note ? '<p class="m-note">' + esc(g.note) + '</p>' : '') +
          toolLists(g, ms) +
          '<div class="m-slot" id="m-slot-' + esc(g.id) + '" hidden></div>' +
          '</section>';
      }).join('');
    }
    // Open toolbox, drawn as inline SVG: raised lid, handle, latch. Decorative.
    var BOX = '<svg class="m-box" viewBox="0 0 320 150" aria-hidden="true" focusable="false">' +
      '<path class="m-lid" d="M36 70 58 8h204l22 62z"/>' +
      '<path class="m-lid-in" d="M56 64 72 20h176l16 44z"/>' +
      '<path class="m-handle" d="M136 8V2h48v6"/>' +
      // tools sticking out of the open box: pencil, magnifier, ruler, wrench
      '<path class="m-t1" d="M70 82 88 36l9 3-18 46z"/><path class="m-t1tip" d="M88 36l3-9 6 12z"/>' +
      '<circle class="m-t2" cx="138" cy="44" r="14"/><path class="m-t2h" d="M144 57l10 26"/>' +
      '<rect class="m-t3" x="184" y="28" width="16" height="58" rx="1" transform="rotate(10 192 57)"/>' +
      '<path class="m-tick" d="M190 38h7M189 46h5M188 54h7M187 62h5M186 70h7" transform="rotate(10 192 57)"/>' +
      '<path class="m-t4" d="M246 86 232 44a10 10 0 1 1 10-4l14 42z"/>' +
      '<rect class="m-body" x="20" y="76" width="280" height="70" rx="4"/>' +
      '<path class="m-seam" d="M20 98h280"/>' +
      '<rect class="m-latch" x="148" y="88" width="24" height="18" rx="2"/>' +
      '<path class="m-seam" d="M60 120h70M190 120h70"/>' +
      '</svg>';

    el.innerHTML = '<div class="m-wrap is-in"><p class="m-kick">Stop 04 \u00B7 Field guide</p>' +
      '<h3 class="m-lead">Browse by method<span class="dot">.</span></h3>' +
      '<figure class="m-chest">' + BOX +
      '<figcaption class="m-p">The methods I choose from. A dot means there\'s a case study to go with it.</figcaption></figure>' +
      '<div class="m-interview"></div>' +
      '<div class="m-trays">' + trays() + '</div></div>';
    var traysEl = el.querySelector('.m-trays');
    var interview = null;

    function putBack(focusTool) {
      if (!out) return;
      var id = out; out = null;
      var b = el.querySelector('.m-tool[data-m="' + id + '"]');
      if (b) { b.setAttribute('aria-expanded', 'false'); b.classList.remove('is-out'); }
      var slots = el.querySelectorAll('.m-slot');
      for (var i = 0; i < slots.length; i++) { slots[i].innerHTML = ''; slots[i].hidden = true; }
      traysEl.classList.remove('has-out');
      if (focusTool && b) b.focus();
    }
    function pull(id) {
      var m = find(id); if (!m) return;
      if (out === id) { putBack(true); return; }
      putBack(false);
      out = id;
      var b = el.querySelector('.m-tool[data-m="' + id + '"]');
      b.setAttribute('aria-expanded', 'true'); b.classList.add('is-out');
      traysEl.classList.add('has-out');
      var slot = el.querySelector('#m-slot-' + m.group);
      slot.innerHTML = card(m); slot.hidden = false;
      var c = slot.querySelector('.m-card');
      if (c && c.scrollIntoView) {
        try { c.scrollIntoView({ block: 'nearest', behavior: ctx && ctx.reducedMotion ? 'auto' : 'smooth' }); } catch (e) { c.scrollIntoView(false); }
      }
    }
    // The interview's result buttons: open that method's card (never close it on a repeat click), then focus it.
    function onPick(id) {
      var m = find(id);
      if (!m) { console.warn('[methods] interview pick: unknown method "' + id + '", skipped'); return; }
      if (out !== id) pull(id);
      var c = el.querySelector('#m-card-' + id);
      if (!c) return;
      c.setAttribute('tabindex', '-1');
      try { c.focus({ preventScroll: true }); } catch (e) { c.focus(); }
      try { c.scrollIntoView({ block: 'nearest', behavior: ctx && ctx.reducedMotion ? 'auto' : 'smooth' }); } catch (e2) { c.scrollIntoView(false); }
    }
    var ihost = el.querySelector('.m-interview');
    if (TOPO.methodsInterview && ihost) interview = TOPO.methodsInterview.mount(ihost, { reducedMotion: !!(ctx && ctx.reducedMotion), onPick: onPick });
    function onClick(e) {
      var t = e.target.closest && e.target.closest('.m-tool, .m-back');
      if (!t || !el.contains(t)) return;
      if (t.classList.contains('m-back')) putBack(true);
      else pull(t.getAttribute('data-m'));
    }
    function onKey(e) {
      if (e.key === 'Escape' && out) { e.stopPropagation(); e.preventDefault(); putBack(true); }
    }
    el.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey, true);
    return {
      unmount: function () {
        el.removeEventListener('click', onClick);
        document.removeEventListener('keydown', onKey, true);
        if (interview) { interview.unmount(); interview = null; }
        el.classList.remove('g-methods', 'is-rm'); el.innerHTML = '';
      },
      showCase: function () {},
      showList: function () { putBack(false); }
    };
  }
};
