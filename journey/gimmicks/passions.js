/* passions gimmick: two passions, game design and homelab. Copy comes from TOPO.passions (data/passions.js).
   Lives inside the sheet; the nearest scrolling ancestor is the sheet body; "Pause motion" lives in a sticky in-sheet nav. */
(function(){
window.TOPO = window.TOPO || {}; TOPO.gimmicks = TOPO.gimmicks || {};
function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function paras(a){ return (a || []).map(function(t){
  // Link replace runs on the already-escaped string and only accepts https URLs.
  var h = esc(t).replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g, '<a href="$2" style="color:var(--leaf)">$1</a>');
  return '<p class="p-copy">' + h + '</p>'; }).join(''); }

function showcaseHTML(a){
  a = Array.isArray(a) ? a.filter(function(x){ return x && x.name; }) : [];
  if(!a.length) return '';
  return '<ul class="h-projects p-show">' + a.map(function(g){
    var shot = g.image
      ? '<span class="h-shot"><img src="' + esc(g.image) + '" alt="' + esc(g.imageAlt || '') + '" loading="lazy" decoding="async"></span>'
      : '<span class="h-shot is-blank" aria-hidden="true"><span class="h-initial">' + esc(String(g.name).charAt(0)) + '</span></span>';
    return '<li class="h-proj">' + shot + '<div class="h-head"><h4 class="h-name">' + esc(g.name) + '</h4>' +
      (g.tag ? '<span class="h-tag">' + esc(g.tag) + '</span>' : '') + '</div><p class="h-text">' + esc(g.text) + '</p></li>';
  }).join('') + '</ul>';
}

function workflowHTML(w){
  if(!w) return '';
  var steps = (w.steps || []).map(function(s, i){
    var me = s.who === 'Me';
    return '<li class="pf-step ' + (me ? 'is-me' : 'is-agents') + '"><div class="pf-top"><span class="pf-num">' + (i + 1) + '</span>' +
      '<span class="pf-who">' + esc(s.who) + '</span></div><span class="pf-name">' + esc(s.name) + '</span>' +
      '<p class="pf-text">' + esc(s.text) + '</p></li>';
  }).join('');
  return '<div class="p-flow"><h3 class="p-sub" id="pf-title">' + esc(w.title) + '</h3>' +
    '<ol class="pf-steps" role="list" aria-labelledby="pf-title">' + steps + '</ol>' +
    (w.note ? '<p class="pf-note">' + esc(w.note) + '</p>' : '') + '</div>';
}

function topicsHTML(G){
  if(!Array.isArray(G.topics) || !G.topics.length) return '';
  var groups = (G.topics || []).map(function(g){
    return '<div class="pg-group"><h4 class="pg-gtitle">' + esc(g.title) + '</h4><ul class="pg-items">' +
      (g.items || []).map(function(it){
        return '<li class="pg-item"><h5 class="pg-iname">' + esc(it.name) + '</h5><span class="pg-game">' + esc(it.game) + '</span>' +
          '<p class="pg-text">' + esc(it.text) + '</p></li>';
      }).join('') + '</ul></div>';
  }).join('');
  return '<div class="p-games" id="p-games"><div class="pg-inner"><h3 class="pg-title" id="pg-topics">' + esc(G.topicsTitle) + '</h3>' +
    '<div class="pg-topics">' + groups + '</div></div></div>';
}

function rosterHTML(r){
  if(!r) return '';
  var flow = r.flow || [];
  var steps = flow.map(function(s, i){
    var n = (s.items || []).length, pn = i ? flow[i - 1].items.length : 0;
    var conn = !i ? '' : '<span class="r-conn ' + (pn > 1 ? 'is-join' : (n > 1 ? 'is-split' : 'is-one')) + '" aria-hidden="true"></span>';
    var boxes = (s.items || []).map(function(it){
      return '<div class="r-cell"><div class="r-box r-' + esc(s.kind) + '"><span class="r-name">' + esc(it.name) + '</span>' +
        (it.does ? '<span class="r-does">' + esc(it.does) + '</span>' : '') + '</div></div>';
    }).join('');
    return '<li class="r-step' + (n > 1 ? ' is-fork' : '') + '">' + conn +
      (s.label ? '<span class="r-label">' + esc(s.label) + '</span>' : '') +
      '<div class="r-row">' + boxes + '</div></li>';
  }).join('');
  var aside = (r.aside || []).map(function(a){
    return '<li class="r-mini"><span class="r-name">' + esc(a.name) + '</span><span class="r-does">' + esc(a.does) + '</span>' +
      (a.local ? '<span class="r-chip">' + esc(r.localNote) + '</span>' : '') + '</li>';
  }).join('');
  return '<section class="r-card" aria-labelledby="r-title"><h3 class="r-title" id="r-title">' + esc(r.title) + '</h3>' +
    '<p class="r-intro">' + esc(r.intro) + '</p>' +
    '<div class="r-wrap"><ol class="r-flow">' + steps + '</ol>' +
    (r.loop ? '<p class="r-loop"><span class="r-up" aria-hidden="true">\u2191</span><span class="r-looptxt">' + esc(r.loop) + '</span></p>' : '') + '</div>' +
    (aside ? '<h4 class="r-asidetitle">' + esc(r.asideTitle) + '</h4><ul class="r-aside">' + aside + '</ul>' : '') + '</section>';
}

TOPO.gimmicks.passions = {
  mount: function(el, ctx){
    var P = TOPO.passions || {}, G = P.games || {}, H = P.homelab || {}, sn = H.snake || {};
    var wp = (ctx && ctx.waypoint) || {}, gcases = (ctx && ctx.cases) || [];
    el.classList.add('g-passions');
    el.innerHTML =
      '<nav class="p-nav" aria-label="Personal Projects sections"><a href="#passions-game-design" data-p="game-design">' + esc(G.title) + '</a>' +
      '<span class="sep" aria-hidden="true">\u00b7</span><a href="#passions-homelab" data-p="homelab">' + esc(H.title) + '</a>' +
      '<button type="button" class="p-motion" id="passions-motion">Pause motion</button></nav>' +

      '<section class="passion p-game" id="passions-game-design" aria-labelledby="pgd-title"><div class="p-wide">' +
        '<div class="p-fore"><span class="p-kick">' + esc(G.kicker) + '</span><h2 class="p-title" id="pgd-title" tabindex="-1">' + esc(G.title) + '</h2>' + paras(G.paragraphs) + '</div>' +
        workflowHTML(G.workflow) +
        (G.showcaseTitle ? '<h3 class="p-sub p-showtitle">' + esc(G.showcaseTitle) + '</h3>' : '') +
        showcaseHTML(G.showcase) + '</div>' +
        topicsHTML(G) + '</section>' +

      '<section class="passion homelab" id="passions-homelab" aria-labelledby="ph-title">' +
        '<div class="p-bg" aria-hidden="true"><svg class="circuit" id="circuit" focusable="false"></svg></div>' +
        '<div class="h-inner"><div class="p-fore"><span class="p-kick">' + esc(H.kicker) + '</span><h2 class="p-title" id="ph-title" tabindex="-1">' + esc(H.title) + '</h2>' + paras(H.paragraphs) + '</div>' +
        '<ul class="h-projects">' + (H.projects || []).map(function(p){
          return '<li class="h-proj"><div class="h-head' + (p.status ? ' has-status' : '') + '"><h3 class="h-name">' + esc(p.name) + '</h3>' +
            (p.status ? '<span class="h-status" role="img" aria-label="' + esc(p.status) + '" title="' + esc(p.status) + '"></span>' : (p.tag ? '<span class="h-tag">' + esc(p.tag) + '</span>' : '')) + '</div><p class="h-text">' + esc(p.text) + '</p></li>';
        }).join('') + '</ul>' +
        rosterHTML(P.roster) +
        '<figure class="t-demo" aria-labelledby="t-cap"><figcaption class="t-cap" id="t-cap"><span class="t-kick">' + esc(sn.kicker) + '</span>' + esc(sn.text) + '</figcaption>' +
          '<iframe class="t-snake" id="t-snake" src="' + esc(sn.src) + '" title="' + esc(sn.title) + '" loading="lazy"></iframe></figure></div>' +
      '</section>';

    var caseHost = document.createElement('div'); caseHost.className = 'p-casehost'; caseHost.hidden = true; el.appendChild(caseHost);
    var $ = function(id){ return el.querySelector('#' + id); };
    var toggle = $('passions-motion'), svg = $('circuit'), lab = $('passions-homelab'), nav = el.querySelector('.p-nav');
    var gameSec = $('passions-game-design');
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    var arc = null, inCase = false, open = true, paused = false;
    var SECS = {'game-design': gameSec, 'homelab': lab};
    var ALIAS = {'game-design':'game-design', gamer:'game-design', games:'game-design', homelab:'homelab', techie:'homelab', photographer:'top'};
    function findCase(id){ return gcases.filter(function(c){ return c.id === id; })[0]; }

    /* nearest scrolling ancestor (the sheet body); null = the page */
    function findScroller(){
      for(var n = el.parentElement; n && n !== document.body && n !== document.documentElement; n = n.parentElement){
        var o = getComputedStyle(n).overflowY; if(o === 'auto' || o === 'scroll') return n;
      }
      return null;
    }
    var scroller = findScroller(), root = scroller;
    var VH = 720;
    function measure(){
      var h = scroller ? scroller.clientHeight : window.innerHeight;
      VH = Math.max(Math.round(h - nav.offsetHeight), 420);
      el.style.setProperty('--vh', VH + 'px');
    }
    measure();

    /* ---------- homelab: generated board, drawn once by CSS ---------- */
    function rng(s){ return function(){ s|=0; s=s+0x6D2B79F5|0; var t=Math.imul(s^s>>>15,1|s);
      t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }   // mulberry32
    var bw = 0, bh = 0, drawState = 'idle', drawT = null, drawLeft = 0;
    function buildCircuit(svg, W, H){
      var c = W < 560 ? 22 : 28, cols = Math.ceil(W/c)+1, rows = Math.ceil(H/c)+1, r = rng(7), occ = {},
          N = Math.max(36, Math.min(140, Math.round(W*H/12000))), made = 0, tries = 0, out = [],
          D = [[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      while (made < N && tries++ < 4*N){
        var x = Math.floor(r()*cols), y = Math.floor(r()*rows); if (occ[x+','+y]) continue;
        var dir = Math.floor(r()*4)*2, pts = [[x,y]], segs = 3 + Math.floor(r()*5); occ[x+','+y] = 1;
        for (var s = 0; s < segs; s++){
          var len = 2 + Math.floor(r()*5), ok = 0;
          for (var k = 0; k < len; k++){ var nx = x+D[dir][0], ny = y+D[dir][1];
            if (nx<0 || ny<0 || nx>=cols || ny>=rows || occ[nx+','+ny]) break; x = nx; y = ny; occ[x+','+y] = 1; ok = 1; }
          if (!ok) break; pts.push([x,y]);
          dir = (dir + (r()<.5 ? 1 : 7)) % 8; if (r()<.5) dir = (dir + (r()<.5 ? 1 : 7)) % 8;
        }
        if (pts.length < 2) continue; made++;
        var d0 = Math.round(pts[0][0]*c/W*2200), t = 900 + Math.round(r()*600), e = pts[pts.length-1];
        out.push('<path pathLength="1" d="M' + pts.map(function(p){ return p[0]*c + ',' + p[1]*c; }).join('L') +
                 '" style="--d:' + d0 + 'ms;--t:' + t + 'ms"/>');
        out.push('<circle r="3.5" cx="' + pts[0][0]*c + '" cy="' + pts[0][1]*c + '" style="--d:' + d0 + 'ms"/>');
        out.push('<circle r="3.5" cx="' + e[0]*c + '" cy="' + e[1]*c + '" style="--d:' + (d0+t-120) + 'ms"/>');
      }
      svg.innerHTML = out.join('');
    }
    function genBoard(){
      bw = el.clientWidth; bh = Math.max(lab.offsetHeight, 300);
      buildCircuit(svg, bw, bh); drawLeft = svg.childElementCount;
    }
    function finishDraw(){ clearTimeout(drawT); drawState = 'drawn'; lab.classList.remove('is-drawing'); lab.classList.add('is-drawn'); }
    function startDraw(){
      if(drawState !== 'idle') return;
      if(paused || reduce.matches){ finishDraw(); return; }
      drawState = 'drawing'; lab.classList.add('is-drawing');
      drawT = setTimeout(finishDraw, 4500);
    }
    svg.addEventListener('animationend', function(){ if(drawState === 'drawing' && --drawLeft <= 0) finishDraw(); });

    /* ---------- homelab: Snake demo in an iframe ---------- */
    var demo = $('t-snake');
    function demoGame(){ try { return demo.contentWindow && demo.contentWindow.snake; } catch(e){ return null; } }
    function demoPause(){ var g = demoGame(); if(g) g.pause(); }
    function demoFit(){
      try { var h = demo.contentDocument.querySelector('.stage').offsetHeight; if(h) demo.style.height = h + 'px'; } catch(e){}
    }
    var sideMQ = window.matchMedia('(hover:none) and (pointer:coarse) and (orientation:landscape) and (max-height:560px)');
    function demoSide(){ try { demo.contentDocument.documentElement.classList.toggle('side', sideMQ.matches); } catch(e){} demoFit(); }
    sideMQ.addEventListener('change', demoSide);
    demo.addEventListener('load', function(){
      demoSide();
      try { new demo.contentWindow.ResizeObserver(demoFit).observe(demo.contentDocument.querySelector('.stage')); } catch(e){}
    });
    var demoIO = new IntersectionObserver(function(es){
      if(es[0].intersectionRatio < .5){ demoPause(); if(document.activeElement === demo) $('ph-title').focus({preventScroll:true}); }
    }, {root:root, threshold:[0, .5]});
    demoIO.observe(demo);
    var labIO = new IntersectionObserver(function(es){ if(es[0].isIntersecting) startDraw(); }, {root:root, threshold:[0, .05]});
    labIO.observe(lab);

    /* ---------- roster: measure the review loop's side line ---------- */
    var wrap = el.querySelector('.r-wrap');
    function layoutLoop(){
      if(!wrap) return;
      var steps = wrap.querySelectorAll('.r-step'), loop = wrap.querySelector('.r-loop'), r = (P.roster && P.roster.flow) || [], mk = -1;
      for(var i = 0; i < r.length; i++){ if(r[i].label === 'Make') mk = i; }
      if(mk < 0 || !steps.length || !loop) return;
      var mkBoxes = steps[mk].querySelectorAll('.r-box'), lastBoxes = steps[steps.length - 1].querySelectorAll('.r-box');
      if(!mkBoxes.length || !lastBoxes.length) return;
      /* the maker box is the right-most box of the Make row; the checker is the last box of the last row */
      var a = mkBoxes[0].getBoundingClientRect(), b = lastBoxes[0].getBoundingClientRect();
      Array.prototype.forEach.call(mkBoxes, function(x){ var q = x.getBoundingClientRect(); if(q.right > a.right) a = q; });
      Array.prototype.forEach.call(lastBoxes, function(x){ var q = x.getBoundingClientRect(); if(q.right > b.right) b = q; });
      var w = wrap.getBoundingClientRect(), lx = loop.getBoundingClientRect().left, f = function(n){ return (Math.round(n * 100) / 100) + 'px'; };
      var ay = a.top + a.height / 2, by = b.top + b.height / 2;
      wrap.style.setProperty('--lt', f(ay - w.top));
      wrap.style.setProperty('--lh', f(Math.max(0, by - ay)));
      /* x offsets from the loop's left edge: arrow tip at the maker box edge, bottom dash at the checker box edge */
      wrap.style.setProperty('--la', f(a.right - lx));
      wrap.style.setProperty('--lb', f(b.right - lx));
    }

    function setToggle(){ toggle.textContent = paused ? 'Play motion' : 'Pause motion'; }
    function stopAll(){ demoPause(); }
    function scrollToEl(s, smooth, focusSel){
      if(!s) return;
      var base = scroller ? scroller.getBoundingClientRect().top - scroller.scrollTop : -window.scrollY;
      var top = s === 'top' ? 0 : s.getBoundingClientRect().top - base - nav.offsetHeight;
      var sm = smooth && !(ctx && ctx.reducedMotion) && !reduce.matches;
      (scroller || window).scrollTo({top: top, behavior: sm ? 'smooth' : 'auto'});
      var t = s !== 'top' && s.querySelector(focusSel || '.p-title'); if(t) t.focus({preventScroll:true});
    }
    function scrollTo(p, smooth){ var k = ALIAS[p]; scrollToEl(k === 'top' ? 'top' : SECS[k], smooth); }
    Array.prototype.forEach.call(nav.querySelectorAll('a[data-p]'), function(a){
      a.addEventListener('click', function(e){ e.preventDefault(); scrollTo(a.getAttribute('data-p'), true); });
    });
    var curIO = new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){ var p = e.target.id.slice(9);
        Array.prototype.forEach.call(nav.querySelectorAll('a[data-p]'), function(a){ a.classList.toggle('is-cur', a.getAttribute('data-p') === p); }); } });
    }, {root:root, rootMargin:'-45% 0px -50% 0px'});
    curIO.observe(gameSec); curIO.observe(lab);

    toggle.addEventListener('click', function(){
      paused = !paused; setToggle();
      if(paused){ if(drawState === 'drawing') finishDraw(); stopAll(); }
    });
    function onVis(){ if(open && document.hidden) stopAll(); }
    document.addEventListener('visibilitychange', onVis);
    function onReduce(){
      paused = reduce.matches; setToggle();
      if(reduce.matches){ finishDraw(); stopAll(); }
    }
    reduce.addEventListener('change', onReduce);
    var rzT = null, ro = new ResizeObserver(function(){
      clearTimeout(rzT);
      rzT = setTimeout(function(){
        if(!open || inCase) return;
        measure(); layoutLoop();
        if(Math.abs(el.clientWidth - bw) > 80 || Math.abs(lab.offsetHeight - bh) > 80){
          var was = drawState; genBoard(); if(was !== 'idle') finishDraw();
        }
      }, 200);
    });
    ro.observe(el); if(scroller) ro.observe(scroller);
    if(wrap) ro.observe(wrap);

    paused = reduce.matches || !!(ctx && ctx.reducedMotion); setToggle();
    genBoard(); layoutLoop();
    function skip(){ if(drawState === 'drawing') finishDraw(); }
    el.addEventListener('pointerdown', skip); el.addEventListener('keydown', skip);

    /* ---------- case view ---------- */
    function mainKids(){ return Array.prototype.filter.call(el.children, function(n){ return n !== caseHost; }); }
    function showCase(id){
      if(ALIAS[id]){ if(inCase) showList(); scrollTo(id, true); return; }
      var c = findCase(id); if(!c){ showList(); return; }
      inCase = true; stopAll(); if(drawState === 'drawing') finishDraw();
      mainKids().forEach(function(n){ n.hidden = true; });
      caseHost.hidden = false;
      if(arc){ arc.showCase(id); return; }
      arc = TOPO.gimmicks.arcade.mount(caseHost, {
        waypoint: wp, cases: gcases, initialCase: id, reducedMotion: !!(ctx && ctx.reducedMotion), backLabel: 'Back to Personal Projects',
        openCase: ctx.openCase, listCases: ctx.listCases, close: ctx.close
      });
    }
    function showList(){
      if(!inCase) return;
      inCase = false;
      if(arc){ try { arc.unmount(); } catch(e){ console.error(e); } arc = null; }
      caseHost.hidden = true; caseHost.className = 'p-casehost';
      mainKids().forEach(function(n){ n.hidden = false; });
      measure(); layoutLoop();
      setTimeout(function(){
        if(!open || inCase) return;
        scrollToEl(gameSec, false, '.p-title');
      }, 0);
    }

    var first = ctx && ctx.initialCase;
    if(first && ALIAS[first]) requestAnimationFrame(function(){ scrollTo(first, false); });
    else if(first && findCase(first)) showCase(first);

    return {
      unmount: function(){
        if(arc){ try { arc.unmount(); } catch(e){} arc = null; }
        open = false; demoIO.disconnect(); labIO.disconnect(); curIO.disconnect(); ro.disconnect();
        clearTimeout(drawT); clearTimeout(rzT); stopAll();
        document.removeEventListener('visibilitychange', onVis); reduce.removeEventListener('change', onReduce);
        sideMQ.removeEventListener('change', demoSide);
        el.innerHTML = ''; el.classList.remove('g-passions');
      },
      showCase: showCase,
      showList: showList
    };
  }
};
})();
