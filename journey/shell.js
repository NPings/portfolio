/* Shell: welcome -> gate -> topology map -> sheet frame + hash routing. Plain vanilla JS. */
(function () {
  'use strict';
  window.TOPO = window.TOPO || {};
  TOPO.gimmicks = TOPO.gimmicks || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mqMobile = window.matchMedia('(max-width:760px)');
  var WPS = (TOPO.waypoints || []).slice();
  var CASES = TOPO.cases || [];
  var NS = 'http://www.w3.org/2000/svg';

  var welcome = $('#welcome'), gate = $('#gate'), mapEl = $('#map'), terrain = $('#terrain');
  var layer = $('#wpLayer'), trailhead = $('#trailhead');
  var visited = {};
  try { visited = JSON.parse(sessionStorage.getItem('topo-visited') || '{}'); } catch (e) {}

  /* ================= 1. welcome ================= */
  var wState = 'scene1', t1, t2;
  function wScene2(fast) {
    clearTimeout(t1); clearTimeout(t2);
    welcome.dataset.scene = '2'; wState = 'scene2';
    t2 = setTimeout(wReady, fast ? 150 : 1500);
  }
  function wReady() { welcome.classList.add('is-ready'); wState = 'ready'; $('#welcomeGo').focus({ preventScroll: true }); }
  function wInput(e) {
    if (wState === 'done') return;
    if (e.type === 'keydown' && (e.key === 'Tab' || e.metaKey || e.ctrlKey || e.altKey || e.key === 'Shift')) return;
    if (wState === 'scene1') { wScene2(true); return; }
    if (wState === 'scene2') { clearTimeout(t2); wReady(); return; }
    if (wState === 'ready') toGate();
  }
  function startWelcome() {
    if (reduced) { welcome.dataset.scene = '2'; wReady(); }
    else { t1 = setTimeout(function () { wScene2(false); }, 2200); }
    ['click', 'keydown', 'wheel', 'touchstart'].forEach(function (ev) {
      window.addEventListener(ev, wDispatch, { passive: true });
    });
  }
  var lock = 0;
  function wDispatch(e) {
    if (wState === 'done') return;
    var now = Date.now(); if (now - lock < 450) return; lock = now;
    wInput(e);
  }
  function toGate() {
    wState = 'done';
    welcome.classList.add('is-leaving');
    gate.hidden = false;
    requestAnimationFrame(function () { requestAnimationFrame(function () { gate.classList.add('is-in'); }); });
    setTimeout(function () { welcome.hidden = true; $('#gatePw').focus({ preventScroll: true }); }, 600);
  }

  /* ================= 2. gate ================= */
  var gForm = $('#gateForm'), gPw = $('#gatePw'), gMsg = $('#gateMsg'), entering = false;
  function letIn(msg) {
    if (entering) return; entering = true;
    gMsg.textContent = msg; gForm.classList.add('is-open');
    setTimeout(function () { gate.classList.add('is-out'); }, 900);
    setTimeout(function () { gate.hidden = true; enterMap(); }, 1450);
  }
  gForm.addEventListener('submit', function (e) {
    e.preventDefault();
    if (gPw.value.trim()) letIn('Close enough. Come on in.');
    else {
      gMsg.textContent = 'Hint: there isn\u2019t one. Type anything.';
      gForm.classList.remove('is-shake'); void gForm.offsetWidth; gForm.classList.add('is-shake'); gPw.focus();
    }
  });
  $('#gateAlt').addEventListener('click', function () { letIn('No one does. Come on in.'); });

  /* ================= 3. map ================= */
  function rng(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function el(name, attrs, parent) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n); return n;
  }
  function ftToH(ft) { return (ft - 600) / 1430; }
  function ftNum(s) { return parseInt(String(s || '1200').replace(/[^0-9]/g, ''), 10); }

  /* Layout: returns pixel positions for each waypoint + trailhead. */
  function layout(W, H, mobile) {
    var P = {};
    if (!mobile) {
      P.trail = [.075 * W, .77 * H];
      var d = { 'intro': [.165, .585, 'r'], 'user-research': [.26, .37, 'r'], 'agentic-ops': [.50, .60, 'r'], 'methods': [.76, .32, 'r'], 'passions': [.90, .58, 'l'],
                'resume': [.37, .87, 'r'], 'contact': [.62, .86, 'r'] };
      // narrow desktop: ease the middle stop left so its card clears the Personal Projects card (0.44 at 761px -> 0.50 from 1000px)
      d['agentic-ops'][0] = .44 + .06 * Math.min(1, Math.max(0, (W - 760) / 240));
      for (var k in d) P[k] = [d[k][0] * W, d[k][1] * H, d[k][2]];
    } else {
      var t = [.18 * W, 190];
      P.trail = t;
      P['intro'] = [.26 * W, 380, 'r'];
      P['user-research'] = [.74 * W, 620, 'l'];
      P['agentic-ops'] = [.26 * W, 860, 'r'];
      P['methods'] = [.74 * W, 1100, 'l'];
      P['passions'] = [.26 * W, 1340, 'r'];
      P['resume'] = [.74 * W, 1580, 'l'];
      P['contact'] = [.3 * W, 1820, 'r'];
    }
    return P;
  }

  function bumpsFor(W, H, P, mobile) {
    var r = rng(20240611), b = [], s = mobile ? .62 : 1;
    WPS.forEach(function (w) {
      var p = P[w.id]; if (!p) return;
      var camp = w.journey === false;
      var h = camp ? .2 + r() * .06 : ftToH(ftNum(w.elevation));
      var bu = { x: p[0], y: p[1], sx: (camp ? 70 : 125 + r() * 30) * s * (mobile ? 1.15 : 1) * (W / 1440 > .8 || mobile ? 1 : .8),
               sy: (camp ? 55 : 100 + r() * 25) * s * (mobile ? 1.15 : 1), h: h, a: r() * 3 };
      // desktop journey stops: keep each hill under 0.32 of the gap to the nearest other stop, so neighbours
      // (04 and 05) don't merge into one summit. Height scales by sqrt so the ring spacing stays the same.
      if (!mobile && !camp) {
        var near = Infinity;
        WPS.forEach(function (o) {
          var q = P[o.id]; if (o === w || o.journey === false || !q) return;
          near = Math.min(near, Math.hypot(q[0] - p[0], q[1] - p[1]));
        });
        var c = .32 * near, big = Math.max(bu.sx, bu.sy);
        if (isFinite(c) && big > c) { var f = c / big; bu.sx *= f; bu.sy *= f; bu.h *= Math.pow(f, .5); }
      }
      b.push(bu);
    });
    // background hills
    var extra = mobile
      ? [[.85, 190, 90, 80, .42], [.1, 560, 80, 100, .5], [.92, 880, 70, 90, .38], [.5, 1150, 120, 70, .4], [.08, 1500, 90, 90, .45], [.9, 1600, 90, 70, .35], [.35, 1690, 110, 60, .38], [.8, 1840, 100, 80, .36], [.12, 1930, 90, 60, .34], [.6, 1920, 110, 60, .33], [.88, 1480, 80, 80, .33], [.55, 40, 80, 50, .3]]
      : [[.08, .22, 130, 110, .5], [.9, .72, 170, 120, .52], [.36, .62, 120, 80, .38], [.66, .08, 130, 80, .42],
         [.95, .12, 110, 90, .3], [.14, .55, 100, 120, .35], [.82, .93, 150, 70, .3], [.5, .26, 110, 70, .33]];
    extra.forEach(function (e) {
      // desktop: shrink background hills on smaller viewports so they don't swallow the stops
      var ex = mobile ? 1 : Math.min(1, W / 1440), ey = mobile ? 1 : Math.min(1, W / 1440, H / 900);
      b.push({ x: mobile ? e[0] * W : e[0] * W, y: mobile ? e[1] : e[1] * H, sx: e[2] * ex, sy: e[3] * ey, h: e[4] * .55, a: r() * 3 });
    });
    for (var i = 0; i < (mobile ? 16 : 22); i++)
      b.push({ x: r() * W, y: r() * H, sx: 30 + r() * 50, sy: 25 + r() * 45, h: .03 + r() * .07, a: r() * 3 });
    return b;
  }

  function field(W, H, bumps, cell) {
    var nx = Math.ceil(W / cell) + 1, ny = Math.ceil(H / cell) + 1, f = new Float32Array(nx * ny);
    for (var j = 0; j < ny; j++) for (var i = 0; i < nx; i++) {
      var x = i * cell, y = j * cell, v = .06 + .035 * Math.sin(x / 190 + 1) * Math.cos(y / 160) + .02 * Math.sin(x / 47 + y / 61);
      for (var q = 0; q < bumps.length; q++) {
        var b = bumps[q], dx = x - b.x, dy = y - b.y, ca = Math.cos(b.a), sa = Math.sin(b.a);
        var u = (dx * ca + dy * sa) / b.sx, w = (-dx * sa + dy * ca) / b.sy;
        // subtle edge wobble so the rings aren't perfect ellipses
        var wob = 1 + .12 * Math.sin(Math.atan2(dy, dx) * 3 + b.a * 5);
        v += b.h * Math.exp(-(u * u + w * w) * wob / 2);
      }
      f[j * nx + i] = v;
    }
    return { f: f, nx: nx, ny: ny, cell: cell };
  }

  function contour(F, T) {
    var f = F.f, nx = F.nx, ny = F.ny, c = F.cell, pts = new Map(), adj = new Map();
    function pt(key, a, b, i, j, horiz) {
      if (!pts.has(key)) {
        var t = (T - a) / (b - a);
        pts.set(key, horiz ? [(i + t) * c, j * c] : [i * c, (j + t) * c]);
      }
      return key;
    }
    function link(a, b) {
      if (!adj.has(a)) adj.set(a, []); if (!adj.has(b)) adj.set(b, []);
      adj.get(a).push(b); adj.get(b).push(a);
    }
    for (var j = 0; j < ny - 1; j++) for (var i = 0; i < nx - 1; i++) {
      var a = f[j * nx + i], b = f[j * nx + i + 1], cc = f[(j + 1) * nx + i + 1], d = f[(j + 1) * nx + i];
      var ci = (a >= T ? 1 : 0) | (b >= T ? 2 : 0) | (cc >= T ? 4 : 0) | (d >= T ? 8 : 0);
      if (ci === 0 || ci === 15) continue;
      var Tt = function () { return pt('h' + i + ',' + j, a, b, i, j, true); };
      var Rr = function () { return pt('v' + (i + 1) + ',' + j, b, cc, i + 1, j, false); };
      var Bb = function () { return pt('h' + i + ',' + (j + 1), d, cc, i, j + 1, true); };
      var Ll = function () { return pt('v' + i + ',' + j, a, d, i, j, false); };
      switch (ci) {
        case 1: case 14: link(Ll(), Tt()); break;
        case 2: case 13: link(Tt(), Rr()); break;
        case 3: case 12: link(Ll(), Rr()); break;
        case 4: case 11: link(Rr(), Bb()); break;
        case 5: link(Ll(), Tt()); link(Rr(), Bb()); break;
        case 6: case 9: link(Tt(), Bb()); break;
        case 7: case 8: link(Ll(), Bb()); break;
        case 10: link(Tt(), Rr()); link(Bb(), Ll()); break;
      }
    }
    var seen = new Set(), out = [];
    function walk(s) {
      var p = [s]; seen.add(s); var cur = s;
      for (;;) {
        var n = adj.get(cur).find(function (k) { return !seen.has(k); });
        if (n === undefined) break; seen.add(n); p.push(n); cur = n;
      }
      return p.map(function (k) { return pts.get(k); });
    }
    adj.forEach(function (v, k) { if (v.length === 1 && !seen.has(k)) out.push({ p: walk(k), closed: false }); });
    adj.forEach(function (v, k) { if (!seen.has(k)) out.push({ p: walk(k), closed: true }); });
    return out.filter(function (o) { return o.p.length > 5; });
  }
  function smooth(p, closed) {
    var r = function (n) { return Math.round(n * 10) / 10; }, n = p.length, d, mid = function (a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
    if (closed) {
      var m0 = mid(p[n - 1], p[0]); d = 'M' + r(m0[0]) + ' ' + r(m0[1]);
      for (var i = 0; i < n; i++) { var m = mid(p[i], p[(i + 1) % n]); d += 'Q' + r(p[i][0]) + ' ' + r(p[i][1]) + ' ' + r(m[0]) + ' ' + r(m[1]); }
      return d + 'Z';
    }
    d = 'M' + r(p[0][0]) + ' ' + r(p[0][1]);
    for (var k = 1; k < n - 1; k++) { var mm = mid(p[k], p[k + 1]); d += 'Q' + r(p[k][0]) + ' ' + r(p[k][1]) + ' ' + r(mm[0]) + ' ' + r(mm[1]); }
    return d + 'L' + r(p[n - 1][0]) + ' ' + r(p[n - 1][1]);
  }

  /* smooth cubic bezier through points (Catmull-Rom -> Bezier), with alternating meander between stops */
  function journeyPath(pts, W, mobile) {
    var P = [pts[0]];
    for (var i = 1; i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), sgn = i % 2 ? 1 : -1;
      var off = (mobile ? .0 : .14) * L * sgn;
      var mx = (a[0] + b[0]) / 2 - dy / L * off, my = (a[1] + b[1]) / 2 + dx / L * off;
      if (mobile) { mx = (a[0] + b[0]) / 2 + sgn * W * .14; my = (a[1] + b[1]) / 2; }
      mx = Math.max(24, Math.min(W - 24, mx));
      P.push([mx, my]); P.push(b);
    }
    var d = 'M' + P[0][0].toFixed(1) + ' ' + P[0][1].toFixed(1);
    for (var k = 0; k < P.length - 1; k++) {
      var p0 = P[k - 1] || P[k], p1 = P[k], p2 = P[k + 1], p3 = P[k + 2] || P[k + 1], t = 6;
      d += 'C' + (p1[0] + (p2[0] - p0[0]) / t).toFixed(1) + ' ' + (p1[1] + (p2[1] - p0[1]) / t).toFixed(1) + ' ' +
        (p2[0] - (p3[0] - p1[0]) / t).toFixed(1) + ' ' + (p2[1] - (p3[1] - p1[1]) / t).toFixed(1) + ' ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
    }
    return d;
  }

  var built = false, lastKey = '';
  function buildMap() {
    var mobile = mqMobile.matches, W = Math.round(mapEl.clientWidth || window.innerWidth);
    var H = mobile ? 1960 : Math.round(window.innerHeight);
    var key = [W, H, mobile].join('x'); if (key === lastKey) return; lastKey = key;
    if (mobile) mapEl.style.height = H + 'px'; else mapEl.style.height = '';
    terrain.setAttribute('viewBox', '0 0 ' + W + ' ' + H); terrain.setAttribute('width', W); terrain.setAttribute('height', H);
    terrain.innerHTML = '';
    var P = layout(W, H, mobile), bumps = bumpsFor(W, H, P, mobile), F = field(W, H, bumps, mobile ? 6 : 8);

    var grid = el('g', { 'class': 'grid' }, terrain), gs = 80, x, y;
    for (x = gs; x < W; x += gs) el('line', { x1: x, y1: 0, x2: x, y2: H }, grid);
    for (y = gs; y < H; y += gs) el('line', { x1: 0, y1: y, x2: W, y2: y }, grid);

    // contour lines only; elevation numbers are deliberately not printed (t_89472d41)
    var g = el('g', { 'class': 'contours' }, terrain), STEP = 50 / 1430;
    // 60 levels so a tall summit always has lines to its top instead of a blank patch
    for (var k = 1; k < 60; k++) {
      var T = k * STEP, ft = 600 + k * 50, ix = ft % 250 === 0;
      var ch = contour(F, T); if (!ch.length) continue;
      ch.forEach(function (c) {
        el('path', { d: smooth(c.p, c.closed), 'class': 'ct' + (ix ? ' ix' : ''), style: '--k:' + k }, g);
      });
    }
    el('rect', { 'class': 'frame', x: 8, y: 8, width: W - 16, height: H - 16 }, terrain);

    // journey line
    var js = WPS.filter(function (w) { return w.journey; }).sort(function (a, b) { return a.order - b.order; });
    var pts = [P.trail].concat(js.map(function (w) { return P[w.id]; }));
    var d = journeyPath(pts, W, mobile);
    var defs = el('defs', {}, terrain), mask = el('mask', { id: 'jm', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: W, height: H }, defs);
    el('path', { d: d, 'class': 'j-mask', pathLength: 1 }, mask);
    var jg = el('g', { mask: 'url(#jm)' }, terrain);
    el('path', { d: d, 'class': 'journey' }, jg);

    // spur trail: secondary dotted path to the base camps
    var ur = P['agentic-ops'], ps = P['passions'], rs = P['resume'], ct = P['contact'];
    if (rs && ct) {
      var sd = journeyPath([mobile ? P['passions'] : ur, rs, ct], W, mobile);
      el('path', { d: sd, 'class': 'spur' }, terrain);
    }

    // waypoint buttons: create once, reposition after
    if (!layer.children.length) {
      var ordered = js.concat(WPS.filter(function (w) { return !w.journey; }));
      ordered.forEach(function (w, i) {
        var b = document.createElement('button'); b.type = 'button';
        b.className = 'wp' + (w.journey ? '' : ' is-camp'); b.dataset.wp = w.id; b.style.setProperty('--i', i);
        b.innerHTML = '<span class="wp-mark" aria-hidden="true"><b>' + (w.journey ? ('0' + w.order).slice(-2) : campIcon(w.id)) + '</b>' +
          '<svg class="chk" width="18" height="18" viewBox="0 0 18 18"><path d="M4 9.5l3.3 3.3L14 5.8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' +
          '<span class="wp-card"><span class="wp-title"></span></span>';
        $('.wp-title', b).textContent = w.label;
        b.setAttribute('aria-label', w.label);
        if (visited[w.id]) b.classList.add('is-visited');
        b.addEventListener('click', function () { location.hash = '#w/' + w.id; });
        layer.appendChild(b);
      });
    }
    WPS.forEach(function (w) {
      var b = $('[data-wp="' + w.id + '"]', layer), p = P[w.id]; if (!b || !p) return;
      b.style.left = p[0].toFixed(1) + 'px'; b.style.top = p[1].toFixed(1) + 'px';
      b.dataset.side = (!mobile && p[0] > W * .68 && w.journey === false) ? 'l' : p[2];
    });
    trailhead.style.left = P.trail[0] + 'px'; trailhead.style.top = P.trail[1] + 'px';
    if (built) mapEl.classList.add('is-static');
    built = true;
  }
  function campIcon(id) {
    var a = 'width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"';
    return id === 'contact'
      ? '<svg ' + a + '><rect x="1.5" y="3.5" width="13" height="9" rx="1"/><path d="M2 4.5l6 4.5 6-4.5"/></svg>'
      : '<svg ' + a + '><path d="M3.5 1.5h6l3 3v10h-9z"/><path d="M9.5 1.5v3h3M5.5 8h5M5.5 10.5h5"/></svg>';
  }
  function tent() { return '<svg width="16" height="16" viewBox="0 0 16 16"><path d="M1.5 13.5L8 2.5l6.5 11zM8 6.5v7" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>'; }

  var rT; window.addEventListener('resize', function () { clearTimeout(rT); rT = setTimeout(function () { if (!mapEl.hidden) buildMap(); }, 120); });

  function enterMap() {
    welcome.hidden = true; gate.hidden = true; wState = 'done';
    mapEl.hidden = false; buildMap();
    requestAnimationFrame(function () { requestAnimationFrame(function () { mapEl.classList.add('is-live'); }); });
    if (location.hash === '' || location.hash === '#') history.replaceState(null, '', '#map');
    route();
  }

  /* ================= 4. sheet + routing ================= */
  var root = $('#sheetRoot'), sheet = $('#sheet'), body = $('#sheetBody'), titleEl = $('#sheetTitle');
  var cur = null, closeT, opener = null;

  function parse() {
    var m = /^#w\/([^\/]+)(?:\/([^\/]+))?/.exec(location.hash);
    return m ? { w: decodeURIComponent(m[1]), c: m[2] ? decodeURIComponent(m[2]) : null } : null;
  }
  function wpById(id) { return WPS.filter(function (w) { return w.id === id; })[0]; }

  function mountSheet(w, caseId) {
    var mount = document.createElement('div'); body.innerHTML = ''; body.appendChild(mount); body.scrollTop = 0;
    var st = { w: w, c: caseId || null, handle: null };
    var ctx = {
      waypoint: w,
      cases: CASES.filter(function (c) { return c.waypoint === w.id; }),
      initialCase: caseId || null,
      reducedMotion: reduced,
      openCase: function (id) { location.hash = '#w/' + w.id + '/' + id; },
      listCases: function () { location.hash = '#w/' + w.id; },
      close: closeSheet
    };
    var g = TOPO.gimmicks[w.gimmick];
    if (g && typeof g.mount === 'function') {
      try { st.handle = g.mount(mount, ctx) || {}; }
      catch (err) { console.error(err); mount.innerHTML = '<p class="sheet-missing">Something went sideways in this piece.</p>'; }
    } else mount.innerHTML = '<p class="sheet-missing">This piece is still being built.</p>';
    return st;
  }
  function unmountSheet() {
    if (!cur) return;
    try { cur.handle && cur.handle.unmount && cur.handle.unmount(); } catch (e) { console.error(e); }
    cur = null; body.innerHTML = '';
  }

  /* Old URLs keep working: rewrite via TOPO.redirects with replaceState (no extra history entry). */
  function applyRedirects() {
    var R = TOPO.redirects; if (!R) return;
    var r = parse(); if (!r) return;
    var w = r.w, c = r.c, wr = R.waypoint || {}, cr = R.cases || {}, rm = R.removed || {};
    if (wr[w]) w = wr[w];
    if (c && Object.prototype.hasOwnProperty.call(rm, c) && rm[c]) { w = rm[c]; c = null; }
    else if (c && cr[c]) {
      c = cr[c];
      var tc = CASES.filter(function (x) { return x.id === c; })[0];
      if (tc && tc.waypoint) w = tc.waypoint;
    }
    if (w !== r.w || c !== r.c) history.replaceState(null, '', '#w/' + encodeURIComponent(w) + (c ? '/' + encodeURIComponent(c) : ''));
  }
  function route() {
    if (mapEl.hidden) return;
    applyRedirects();
    var r = parse();
    if (!r || !wpById(r.w)) { if (cur || !root.hidden) hideSheet(); return; }
    var w = wpById(r.w);
    if (cur && cur.w.id === w.id) {
      if (r.c !== cur.c) {
        cur.c = r.c;
        var h = cur.handle || {};
        if (r.c) h.showCase && h.showCase(r.c); else h.showList && h.showList();
        body.scrollTop = 0;
      }
      return;
    }
    clearTimeout(closeT);
    var wasOpen = !root.hidden && root.classList.contains('is-open');
    unmountSheet();
    if (!opener) opener = $('[data-wp="' + w.id + '"]', layer);
    titleEl.textContent = w.label;
    cur = mountSheet(w, r.c);
    markVisited(w.id);
    if (!wasOpen) {
      root.hidden = false; void root.offsetWidth;
      root.classList.add('is-open');
      document.documentElement.classList.add('sheet-lock');
      mapEl.setAttribute('inert', ''); mapEl.style.pointerEvents = 'none';
    }
    sheet.focus({ preventScroll: true }); $('#sheetBack').focus({ preventScroll: true });
  }
  function hideSheet() {
    root.classList.remove('is-open');
    document.documentElement.classList.remove('sheet-lock');
    mapEl.removeAttribute('inert'); mapEl.style.pointerEvents = '';
    if (opener) { opener.focus({ preventScroll: true }); opener = null; }
    closeT = setTimeout(function () { unmountSheet(); root.hidden = true; }, reduced ? 20 : 420);
  }
  function closeSheet() { if (location.hash !== '#map') location.hash = '#map'; else hideSheet(); }
  function markVisited(id) {
    visited[id] = 1; try { sessionStorage.setItem('topo-visited', JSON.stringify(visited)); } catch (e) {}
    var b = $('[data-wp="' + id + '"]', layer); if (b) b.classList.add('is-visited');
  }

  $('#sheetBack').addEventListener('click', closeSheet);
  $('#scrim').addEventListener('click', closeSheet);
  window.addEventListener('hashchange', route);
  // window + bubble: gimmicks that handle Esc themselves (list <-> case) stopPropagation at document level
  window.addEventListener('keydown', function (e) {
    if (root.hidden || !root.classList.contains('is-open')) return;
    if (e.key === 'Escape') { e.preventDefault(); closeSheet(); }
    if (e.key === 'Tab') { // keep focus inside the sheet
      var f = [].slice.call(sheet.querySelectorAll('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])'))
        .filter(function (n) { return n.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === sheet)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ================= boot ================= */
  var skip = /[?&]skip\b/.test(location.search) || location.hash === '#map' || /^#w\//.test(location.hash);
  if (skip) enterMap(); else startWelcome();
})();
