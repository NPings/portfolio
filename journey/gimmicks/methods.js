/* Research Methods sheet: a thin shell around the methods interview (methods-interview.js).
   It resolves each method's case ids (redirects, unknown ids warned and skipped, duplicates dropped), builds the detail
   card for a method, and hands that to the interview, which shows the card inline wherever a method button is opened.
   The card shows four labelled parts in this order: What it is, When it's appropriate, What the output looks like, Case studies.
   In the interview result it also keeps the group label, the name, and the tags (after the third part). In the inventory
   ("Every method") the row already shows the name, so detail(id, domId, bare) passes bare = true and the card leaves out
   the group label, name and tags. The interview is the whole page: its questions and the inventory of every method. */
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
    // A labelled part of the card. A missing field is skipped, label and all.
    function part(label, text) {
      return text ? '<p class="m-label">' + esc(label) + '</p><p class="m-what">' + esc(text) + '</p>' : '';
    }
    function card(m, domId, bare) {
      var f = m.found, d = esc(domId);
      return '<div class="m-card" id="m-card-' + d + '" role="region" aria-label="' + esc(m.name) + '">' +
        (bare ? '' : '<p class="m-group">' + esc(groupLabel(m.group)) + '</p><h5 class="m-name">' + esc(m.name) + '</h5>') +
        part('What it is', m.what) + part("When it's appropriate", m.when) + part('What the output looks like', m.output) +
        (bare ? '' : tags(m)) +
        '<p class="m-label"' + (f.length ? ' id="m-lead-' + d + '"' : '') + '>Case studies</p>' +
        (f.length ? '<ol class="m-cases" aria-labelledby="m-lead-' + d + '">' + f.map(function (c) { return '<li><a href="' + link(c) + '">' + esc(c.title) + '</a></li>'; }).join('') + '</ol>'
          : '<p class="m-none">None on this site yet.</p>') +
        '<button type="button" class="m-back" data-act="close">Close</button>' +
        '</div>';
    }
    function detail(id, domId, bare) {
      var m = find(id);
      return m ? card(m, domId, !!bare) : '';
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
