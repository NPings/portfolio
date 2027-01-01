/* Research Methods sheet: a thin shell around the methods interview (methods-interview.js).
   It resolves each method's case ids (redirects, unknown ids warned and skipped, duplicates dropped), builds the detail
   card for a method (name, group, description, tags, links to the cases), and hands that to the interview, which shows
   the card inline wherever a method button is opened. The interview and its full tree are the whole page. */
window.TOPO = window.TOPO || {}; TOPO.gimmicks = TOPO.gimmicks || {};
TOPO.gimmicks.methods = {
  mount: function (el, ctx) {
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
    el.classList.add('g-methods');
    if (ctx && ctx.reducedMotion) el.classList.add('is-rm');
    var groups = TOPO.methodGroups || [], cases = TOPO.cases || [], redir = (TOPO.redirects && TOPO.redirects.cases) || {};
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

    // Under the pill: each value with its definition from TOPO.methodTerms, for example "Generative: looking for an idea."
    function defs(vals) {
      var terms = TOPO.methodTerms || {};
      var out = vals.filter(function (v) { return terms[v]; }).map(function (v) { return v.charAt(0).toUpperCase() + v.slice(1) + ': ' + terms[v] + '.'; });
      return out.length ? '<span class="m-tagdef">' + esc(out.join(' ')) + '</span>' : '';
    }
    function tagRow(label, vals, emptyLabel) {
      var pill;
      if (Array.isArray(vals) && vals.length) pill = '<span class="m-pill">' + esc(vals.join(' and ')) + '</span>' + defs(vals);
      else if (Array.isArray(vals) && emptyLabel) pill = '<span class="m-pill">' + esc(emptyLabel) + '</span>';
      else return '';
      return '<div class="m-tagrow"><dt class="m-tagk">' + esc(label) + '</dt><dd class="m-tagv">' + pill + '</dd></div>';
    }
    function tags(m) {
      var rows = tagRow('Generative or evaluative', m.approach) + tagRow('Attitudinal or behavioral', m.focus, m.focusLabel);
      if (!rows && !m.tagNote) return '';
      return (rows ? '<dl class="m-tags">' + rows + '</dl>' : '') + (m.tagNote ? '<p class="m-tagnote">' + esc(m.tagNote) + '</p>' : '');
    }
    function groupLabel(id) {
      for (var i = 0; i < groups.length; i++) if (groups[i].id === id) return groups[i].label;
      return '';
    }
    function card(m, domId) {
      var f = m.found, d = esc(domId);
      return '<div class="m-card" id="m-card-' + d + '" role="region" aria-label="' + esc(m.name) + '">' +
        '<p class="m-group">' + esc(groupLabel(m.group)) + '</p>' +
        '<h5 class="m-name">' + esc(m.name) + '</h5>' +
        '<p class="m-what">' + esc(m.what) + '</p>' + tags(m) +
        (f.length ? '<p class="m-cases-lead" id="m-lead-' + d + '">See case studies that included ' + esc(lowerFirst(m.name)) + ':</p>' +
          '<ol class="m-cases" aria-labelledby="m-lead-' + d + '">' + f.map(function (c) { return '<li><a href="' + link(c) + '">' + esc(c.title) + '</a></li>'; }).join('') + '</ol>' : '') +
        '<button type="button" class="m-back" data-act="close">Close</button>' +
        '</div>';
    }
    function detail(id, domId) {
      var m = find(id);
      return m ? card(m, domId) : '';
    }
    function hasCase(id) { var m = find(id); return !!(m && m.found.length); }

    el.innerHTML = '<div class="m-wrap is-in"><p class="m-kick">Stop 04 \u00B7 Field guide</p>' +
      '<h3 class="m-lead">Which method would I pick<span class="dot">?</span></h3>' +
      '<div class="m-interview"></div></div>';
    var interview = null;
    var ihost = el.querySelector('.m-interview');
    if (TOPO.methodsInterview && ihost) {
      interview = TOPO.methodsInterview.mount(ihost, { reducedMotion: !!(ctx && ctx.reducedMotion), detail: detail, hasCase: hasCase });
    }
    return {
      unmount: function () {
        if (interview) { interview.unmount(); interview = null; }
        el.classList.remove('g-methods', 'is-rm'); el.innerHTML = '';
      },
      showCase: function () {},
      showList: function () { if (interview && interview.closeAll) interview.closeAll(); }
    };
  }
};
