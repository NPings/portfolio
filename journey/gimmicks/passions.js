/* passions gimmick: port of /reference/intro.html section.act4#passions + <script id="passions-js">.
   Differences: lives inside the sheet body; sizes from the mount element (cqw in CSS, --vh + ResizeObserver here);
   the act's own scroller is the nearest scrolling ancestor; "Pause motion" lives in a sticky in-sheet nav. */
(function(){
window.TOPO = window.TOPO || {}; TOPO.gimmicks = TOPO.gimmicks || {};
var MARKUP = `  <section class="passion techie" id="passions-techie" aria-labelledby="pt-title">
    <div class="p-bg" aria-hidden="true"><svg class="circuit" id="circuit" focusable="false"></svg></div>
    <div class="p-fore">
      <h2 class="p-title" id="pt-title" tabindex="-1">techie</h2>
      <p class="p-copy" data-placeholder-copy>More on this soon.</p>
    </div>
    
    <figure class="t-demo" aria-labelledby="t-cap">
      <figcaption class="t-cap" id="t-cap"><span class="t-kick">made on my homelab<span class="vh">.</span></span> I didn't code this. I gave one prompt to Pi, a coding agent, running on Strata, the AI model server in my homelab. This is what it built. Click or tap the board to play.</figcaption>
      <iframe class="t-snake" id="t-snake" src="../assets/passions/techie/snake.html" title="Snake, built by Pi and Strata" loading="lazy"></iframe>
    </figure>
  </section>

  <section class="passion gamer" id="passions-gamer" aria-labelledby="pg-title">
    <div class="p-bg" aria-hidden="true">
      <div class="g-posters" id="g-posters"></div>
      <video class="g-clip" muted loop playsinline preload="none" disablepictureinpicture></video>
      <video class="g-clip" muted loop playsinline preload="none" disablepictureinpicture></video>
      <div class="g-dim"></div>
    </div>
    <div class="p-fore">
      <h2 class="p-title" id="pg-title" tabindex="-1">gamer</h2>
      <p class="p-copy" data-placeholder-copy>More on this soon.</p>
    </div>
    
    <figure class="g-demo" aria-labelledby="g-cap">
      <figcaption class="g-cap" id="g-cap"><span class="g-kick">my own game, in progress<span class="vh">.</span></span> The clips behind this box are from games I love. This one is mine. Rift Tactics is a turn-based tactics game I'm building on the side, and I'm aiming to put it on the App Store before the end of the year. What you're watching is one real mission from the current build, start to finish.<span class="g-meta">Mission 02 &middot; Seal the Anchor &middot; won in 9 turns</span></figcaption>
      <div class="g-screen"><video class="g-mine" id="g-mine" muted loop playsinline preload="none" disablepictureinpicture poster="../assets/passions/gamer/rift-tactics/poster.jpg" aria-label="Rift Tactics gameplay, silent"></video></div>
    </figure>
    <p class="g-note" id="g-note">Game footage shown for fun. I don't own any of it. All rights belong to the games' developers and publishers.<span class="g-credit" id="g-credit" aria-hidden="true"></span><span class="vh" id="g-credits"></span></p>
  </section>

  <section class="passion photographer" id="passions-photographer" aria-labelledby="pp-title">
    <div class="p-bg" aria-hidden="true"><div class="ph-box" id="ph-box"></div></div>
    <div class="p-fore">
      <h2 class="p-title" id="pp-title" tabindex="-1">photographer</h2>
      <p class="p-copy" data-placeholder-copy>More on this soon.</p>
    </div>
  </section>`;

TOPO.gimmicks.passions = {
  mount: function(el, ctx){
    el.classList.add('g-passions');
    el.innerHTML = '<nav class="p-nav" aria-label="Passions sections"><a href="#passions-techie" data-p="techie">techie</a><span class="sep" aria-hidden="true">\u00b7</span><a href="#passions-gamer" data-p="gamer">gamer</a><span class="sep" aria-hidden="true">\u00b7</span><a href="#passions-photographer" data-p="photographer">photographer</a><button type="button" class="p-motion" id="passions-motion">Pause motion</button></nav>' + MARKUP;

    /* Standard Bear Games block (card t_89472d41): games are one of the passions. Sits right after the gamer section;
       its cards open the game-design case studies, which render through the arcade gimmick's case view. */
    var wp = (ctx && ctx.waypoint) || {}, gcases = (ctx && ctx.cases) || [];
    function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
    var games = document.createElement('section');
    games.className = 'p-games'; games.id = 'passions-games'; games.setAttribute('aria-labelledby', 'pgm-title');
    games.innerHTML = '<div class="pg-inner"><span class="pg-kick">gamer &middot; the games I make</span>' +
      '<h2 class="pg-title" id="pgm-title" tabindex="-1">Standard Bear Games</h2>' +
      (wp.studio ? '<p class="pg-studio">' + esc(wp.studio) + '</p>' : '') +
      '<figure class="pg-site"><img src="assets/sbg/studio-site.jpg" alt="The Standard Bear Games website" loading="lazy" decoding="async" width="900" height="414"></figure>' +
      (gcases.length ? '<ul class="pg-cards" aria-label="Game design case studies">' + gcases.map(function(c){
        var a = (c.theme && c.theme.arcade) || {};
        return '<li><button type="button" class="pg-card" data-id="' + esc(c.id) + '">' +
          (a.image ? '<span class="pg-shot"><img src="' + esc(a.image) + '" alt="" loading="lazy" decoding="async"></span>' : '') +
          '<span class="pg-name">' + esc(c.title) + '</span>' +
          '<span class="pg-one">' + esc(c.subtitle || c.oneLiner || '') + '</span>' +
          '<span class="pg-go">Read the case study <span aria-hidden="true">&rarr;</span></span></button></li>';
      }).join('') + '</ul>' : '') + '</div>';
    el.querySelector('#passions-gamer').insertAdjacentElement('afterend', games);
    var caseHost = document.createElement('div'); caseHost.className = 'p-casehost'; caseHost.hidden = true; el.appendChild(caseHost);
    var arc = null, inCase = false, lastCard = null;
    Array.prototype.forEach.call(games.querySelectorAll('.pg-card'), function(b){
      b.addEventListener('click', function(){ lastCard = b.getAttribute('data-id'); ctx.openCase(lastCard); });
    });
    function findCase(id){ return gcases.filter(function(c){ return c.id === id; })[0]; }

    var $ = function(id){ return el.querySelector('#' + id); };
    var toggle = $('passions-motion'), svg = $('circuit'), tech = $('passions-techie'), nav = el.querySelector('.p-nav');
    var posters = $('g-posters'), credit = $('g-credit'), vids = el.querySelectorAll('.g-clip'), phBox = $('ph-box');
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    var saveData = !!(navigator.connection && navigator.connection.saveData);
    var SECS = {techie:tech, gamer:$('passions-gamer'), photographer:$('passions-photographer')};
    var DIR = '../assets/passions/gamer/';

    /* nearest scrolling ancestor (the sheet body); null = the page */
    function findScroller(){
      for(var n = el.parentElement; n && n !== document.body && n !== document.documentElement; n = n.parentElement){
        var o = getComputedStyle(n).overflowY; if(o === 'auto' || o === 'scroll') return n;
      }
      return null;
    }
    var scroller = findScroller(), root = scroller, demoIO = null;
    var VH = 720;
    function measure(){
      var h = scroller ? scroller.clientHeight : window.innerHeight;
      VH = Math.max(Math.round(h - nav.offsetHeight), 420);
      el.style.setProperty('--vh', VH + 'px');
    }
    measure();
    var CLIPS = [
      {slug:'borderlands',  title:'Borderlands 3',              credit:'Gearbox Software / 2K'},
      {slug:'pokemon',      title:'Pok\u00e9mon Legends: Z-A',  credit:'Game Freak / Nintendo, The Pok\u00e9mon Company'},
      {slug:'fire-emblem',  title:'Fire Emblem Engage',         credit:'Intelligent Systems / Nintendo'},
      {slug:'smash-bros',   title:'Super Smash Bros. Ultimate', credit:'Bandai Namco Studios, Sora Ltd. / Nintendo'},
      {slug:'destiny',      title:'Destiny 2: Beyond Light',    credit:'Bungie'},
      {slug:'baldurs-gate', title:"Baldur's Gate 3",            credit:'Larian Studios'}
    ];
    var PHOTOS = ['01','02','03','04','05','06','07','08','09','10'].map(function(n){ return '../assets/passions/photos/' + n + '.jpg'; });
    var open = true, paused = false, optIn = false, io = null, active = {}, near = {};

  function rng(s){ return function(){ s|=0; s=s+0x6D2B79F5|0; var t=Math.imul(s^s>>>15,1|s);
    t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }   // mulberry32

  /* ---------- techie: generated board (PRD 27.2), drawn once per open by CSS ---------- */
  var bw = 0, bh = 0, bvh = 0, drawState = 'idle', drawT = null, drawLeft = 0;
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
        dir = (dir + (r()<.5 ? 1 : 7)) % 8; if (r()<.5) dir = (dir + (r()<.5 ? 1 : 7)) % 8;   // 45° or 90° bend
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
    bw = el.clientWidth; bvh = VH; bh = Math.max(bvh, tech.offsetHeight);   // stacked Snake demo can make techie taller than one screen
    performance.mark('circuit-gen-start'); buildCircuit(svg, bw, bh); performance.measure('circuit-gen', 'circuit-gen-start');
    drawLeft = svg.childElementCount;
  }
  function finishDraw(){
    clearTimeout(drawT); drawState = 'drawn';
    tech.classList.remove('is-drawing'); tech.classList.add('is-drawn');
  }
  function startTechie(){
    if(drawState !== 'idle') return;
    if(paused || reduce.matches){ finishDraw(); return; }
    drawState = 'drawing'; tech.classList.add('is-drawing');
    drawT = setTimeout(finishDraw, 4500);                     // safety net if an animationend is lost
  }
  svg.addEventListener('animationend', function(){ if(drawState === 'drawing' && --drawLeft <= 0) finishDraw(); });

  /* ---------- gamer: A/B video rotation over a poster, 7s per game (PRD 28.2-28.3) ---------- */
  var cur = 0, on = null, gPrepT = null, gSwapT = null, blocked = false, alive = CLIPS.map(function(){ return true; });
  /* Rift Tactics box (card t_e7a41e17): Nick's own clip rides the same switches as the rotation. It loads when gamer is
     near, plays while gamer is active in 'video' mode, shows its poster in 'grid'/'posters' mode, goes through play()
     (so a blocked autoplay flips the whole section to posters) and through gUnlock (so one gesture brings it back). */
  var mine = $('g-mine'), MINE = '../assets/passions/gamer/rift-tactics/mission.mp4';
  function mLoad(){ if(!mine.getAttribute('src')) mine.src = MINE; }
  function mPlay(){ if(gMode() !== 'video') return; mLoad(); mine.preload = 'auto'; play(mine); }
  var tiles = CLIPS.map(function(c){ var d = document.createElement('div'); d.className = 'g-tile'; posters.appendChild(d); return d; });
  $('g-credits').textContent = 'Clips from: ' + CLIPS.map(function(c){ return c.title + ' (' + c.credit + ')'; }).join(', ') + '.';
  function gMode(){ return (reduce.matches && !optIn) ? 'grid' : ((saveData || blocked) ? 'posters' : 'video'); }
  function nextAlive(i){ for(var k = 1; k <= CLIPS.length; k++){ var j = (i + k) % CLIPS.length; if(alive[j]) return j; } return -1; }
  function setPoster(i){ posters.style.backgroundImage = alive[i] || gMode() !== 'video' ? 'url("' + DIR + CLIPS[i].slug + '.jpg")' : 'none'; }
  function setCredit(i){ credit.textContent = 'Now showing: ' + CLIPS[i].title + ' \u00b7 ' + CLIPS[i].credit; }
  function setSrc(v, i){ if(v.dataset.i === String(i) && v.getAttribute('src')) return; v.dataset.i = i; v.preload = 'auto'; v.src = DIR + CLIPS[i].slug + '.mp4'; }
  function play(v){
    var p = v.play();
    if(p && p.catch) p.catch(function(e){ if(e && e.name === 'NotAllowedError' && !blocked){ blocked = true; gStop(); gShow(); if(active.gamer && !paused) gStart(); } });
  }
  function gShow(){                                   // poster grid (reduced motion) or single full-bleed poster
    var grid = gMode() === 'grid';
    posters.classList.toggle('is-grid', grid);
    if(grid){ tiles.forEach(function(t, i){ t.style.backgroundImage = 'url("' + DIR + CLIPS[i].slug + '.jpg")'; }); }
    if(gMode() !== 'video'){ for(var k = 0; k < vids.length; k++){ vids[k].classList.remove('is-on'); vids[k].pause(); } on = null; mine.pause(); }
    setPoster(cur); setCredit(cur);
  }
  function gNear(){ gShow(); if(gMode() === 'video'){ if(alive[cur]) setSrc(on || vids[0], cur); mine.preload = 'metadata'; mLoad(); } }
  /* The 7s clock never waits on a video. iOS WebKit (Safari and Firefox iOS) will not buffer a paused, never-played
     <video> past HAVE_METADATA (readyState 1), so the old "swap only when the next clip reports readyState >= 3"
     gate never opened on iPhone and the rotation sat on Borderlands forever. Now: the next clip is started muted and
     hidden 1.5s early (playing is the only thing that makes iOS buffer it), the game always advances on time, and a
     clip is only faded in once its frames are actually moving (reveal). Until then the game's poster shows. */
  function idleOf(){ return on === vids[0] ? vids[1] : vids[0]; }
  function reveal(v){
    if(v !== on || !open || gMode() !== 'video' || v.paused || !(v.currentTime > 0)) return;
    if(!v.classList.contains('is-on')){ v.classList.add('is-on'); idleOf().classList.remove('is-on'); }
  }
  function gSchedule(){
    clearTimeout(gPrepT); clearTimeout(gSwapT);
    gPrepT = setTimeout(function(){
      var n = nextAlive(cur); if(n < 0 || n === cur || gMode() !== 'video') return;
      var idle = idleOf(); setSrc(idle, n); play(idle);        // hidden (opacity 0) warm-up
    }, 5500);
    gSwapT = setTimeout(gSwap, 7000);
  }
  function gStart(){
    if(!open || paused || !active.gamer) return;
    gShow(); if(gMode() === 'grid') return;
    mPlay();
    if(!alive[cur]){ var a = nextAlive(cur); if(a < 0){ posters.style.backgroundImage = 'none'; return; } cur = a; gShow(); }
    if(gMode() === 'video'){ on = on || vids[0]; setSrc(on, cur); play(on); reveal(on); }
    gSchedule();
  }
  function gSwap(){
    var n = nextAlive(cur);
    if(n < 0 || n === cur){ gSchedule(); return; }
    if(gMode() === 'video'){
      var idle = idleOf(), old = on;
      setSrc(idle, n); if(idle.paused) play(idle);
      on = idle; old.classList.remove('is-on'); reveal(idle);  // crossfade if rolling, else poster until it rolls
      setTimeout(function(){ if(old !== on) old.pause(); }, 800);
    }
    cur = n; setPoster(n); setCredit(n); gSchedule();
  }
  function gStop(){ clearTimeout(gPrepT); clearTimeout(gSwapT); for(var k = 0; k < vids.length; k++) vids[k].pause(); mine.pause(); }
  function gEmpty(){
    gStop(); on = null; cur = nextAlive(-1) < 0 ? 0 : nextAlive(-1);
    for(var k = 0; k < vids.length; k++){ var v = vids[k]; v.classList.remove('is-on'); v.removeAttribute('src'); v.removeAttribute('data-i'); v.load(); }
    mine.removeAttribute('src'); mine.preload = 'none'; mine.load();   // back to its poster
  }
  Array.prototype.forEach.call(vids, function(v){
    v.addEventListener('playing', function(){ reveal(v); });
    v.addEventListener('timeupdate', function(){ reveal(v); });
    v.addEventListener('error', function(){
      if(!v.getAttribute('src')) return;
      var i = +v.dataset.i; alive[i] = false; v.removeAttribute('src'); v.removeAttribute('data-i');
      if(v === on){ v.classList.remove('is-on'); on = null; var n = nextAlive(i); if(n >= 0){ cur = n; gStart(); } else { gStop(); posters.style.backgroundImage = 'none'; } }
    });
  });
  /* Autoplay blocked (Firefox "Block Audio and Video", iOS Low Power Mode, a cold load straight onto #passions-gamer)
     used to mean posters for good. A real tap/click/key is what those browsers wait for, so on the visitor's next one
     both clips get play() inside the gesture (iOS unlocks per element), and video takes over again if that worked. */
  function gUnlock(){
    if(!blocked || !open || gMode() === 'grid' || saveData) return;
    var tries = Array.prototype.slice.call(vids).concat(mine).map(function(v, k){   // both rotation clips + the Rift Tactics box
      if(v === mine) mLoad(); else if(!v.getAttribute('src')) setSrc(v, k ? Math.max(nextAlive(cur), 0) : cur);
      var p = v.play(); return p && p.then ? p.then(function(){ v.pause(); }) : Promise.resolve();
    });
    Promise.all(tries).then(function(){ if(!blocked) return; blocked = false; on = null; gStop(); gShow(); if(active.gamer && !paused) gStart(); }, function(){});
  }
  ['click', 'touchend', 'keydown'].forEach(function(t){ document.addEventListener(t, gUnlock, true); });

  /* ---------- photographer: Nick's photos as polaroids, jittered grid, idle swaps (PRD 29) ---------- */
  var frames = [], cellOf = [], cols = 0, rows = 0, cw = 0, ch = 0, fw = 0, z = 1, pr = rng(11), shufT = null;
  function grid(){ var W = el.clientWidth; return VH <= 500 ? [5,2] : (W >= 900 ? [5,3] : (W >= 560 ? [4,3] : [3,4])); }
  function place(f, cell, messy){
    var cx = (cell % cols + .5) * cw, cy = (Math.floor(cell / cols) + .5) * ch, w = messy ? fw : Math.min(cw, ch * .8) * .9;
    var dx = messy ? (pr() * 2 - 1) * .2 * cw : 0, dy = messy ? (pr() * 2 - 1) * .2 * ch : 0;
    var a = messy ? (pr() < .5 ? -1 : 1) * (1.5 + pr() * 6.5) : 0;
    f.style.setProperty('--w', w.toFixed(1) + 'px');
    f.style.transform = 'translate(' + (cx + dx - w / 2).toFixed(1) + 'px,' + (cy + dy - w * .625).toFixed(1) + 'px) rotate(' + a.toFixed(2) + 'deg)';
  }
  function layoutPhotos(){
    var g = grid(), n = g[0] * g[1], messy = !reduce.matches;
    cols = g[0]; rows = g[1]; cw = el.clientWidth / cols; ch = Math.max(phBox.clientHeight, VH) / rows; fw = Math.min(cw * 1.1, ch * .92); pr = rng(11);
    if(frames.length !== n){
      phBox.textContent = ''; frames = []; cellOf = [];
      for(var i = 0; i < n; i++){
        var f = document.createElement('div'), fill = document.createElement('div'), img = document.createElement('img');
        f.className = 'ph'; fill.className = 'ph-fill';
        img.alt = ''; img.decoding = 'async'; img.setAttribute('data-src', PHOTOS[i % PHOTOS.length]);   // fewer photos than frames: repeat in order
        img.addEventListener('error', function(){ this.style.visibility = 'hidden'; });                 // a bad file leaves the card color
        fill.appendChild(img); f.appendChild(fill); phBox.appendChild(f); frames.push(f);
      }
      if(near.photographer) phNear();
    }
    for(var j = 0; j < n; j++){ cellOf[j] = j; frames[j].style.zIndex = ''; place(frames[j], j, messy); }
  }
  function shuffle(){
    var a = Math.floor(Math.random() * frames.length), b = Math.floor(Math.random() * (frames.length - 1)); if(b >= a) b++;
    var t = cellOf[a]; cellOf[a] = cellOf[b]; cellOf[b] = t;
    [a, b].forEach(function(i){ frames[i].style.zIndex = ++z; place(frames[i], cellOf[i], true); });
  }
  function phNear(){ Array.prototype.forEach.call(phBox.querySelectorAll('img[data-src]'), function(im){ im.src = im.getAttribute('data-src'); im.removeAttribute('data-src'); }); }   // src only once near (26.3)
  function phStart(){ if(!shufT && open && active.photographer && !paused && !reduce.matches) shufT = setInterval(shuffle, 3200); }
  function phStop(){ clearInterval(shufT); shufT = null; }

  /* ---------- activation: near loads, active runs (PRD 26.3) ---------- */
  /* ---------- techie: Snake demo in an iframe (card t_24928e8b) ---------- */
  var demo = $('t-snake');
  function demoGame(){ try { return demo.contentWindow && demo.contentWindow.snake; } catch(e){ return null; } }
  function demoPause(){ var g = demoGame(); if(g) g.pause(); }
  function demoFit(){   // CSS sets the height up front; match the frame's real content if fonts differ
    try { var h = demo.contentDocument.querySelector('.stage').offsetHeight; if(h) demo.style.height = h + 'px'; } catch(e){}
  }
  var sideMQ = window.matchMedia('(hover:none) and (pointer:coarse) and (orientation:landscape) and (max-height:560px)');
  function demoSide(){ try { demo.contentDocument.documentElement.classList.toggle('side', sideMQ.matches); } catch(e){} demoFit(); }
  sideMQ.addEventListener('change', demoSide);
  demo.addEventListener('load', function(){
    demoSide();
    try { new demo.contentWindow.ResizeObserver(demoFit).observe(demo.contentDocument.querySelector('.stage')); } catch(e){}
  });
  // scrolled away: pause, and hand the keys back to the page so arrows scroll again
  demoIO = new IntersectionObserver(function(es){
    if(es[0].intersectionRatio < .5){ demoPause(); if(document.activeElement === demo) $('pt-title').focus({preventScroll:true}); }
  }, {root:root, threshold:[0, .5]}); demoIO.observe(demo);
  var START = {techie:startTechie, gamer:gStart, photographer:phStart}, STOP = {techie:demoPause, gamer:gStop, photographer:phStop};
  function observe(){
    io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        var p = e.target.id.slice(9), r = e.intersectionRatio;
        if(r > 0 && !near[p]){ near[p] = true; if(p === 'gamer') gNear(); if(p === 'photographer') phNear(); }
        var on2 = r >= .4;
        if(on2 && !active[p]){ active[p] = true; if(!document.hidden) START[p](); }
        else if(!on2 && active[p]){ active[p] = false; STOP[p](); }
      });
    }, {root:root, threshold:[0, .01, .4]});
    Object.keys(SECS).forEach(function(p){ io.observe(SECS[p]); });
  }

  function setToggle(){ toggle.textContent = paused ? 'Play motion' : 'Pause motion'; }
  function runAll(){ Object.keys(active).forEach(function(p){ if(active[p]) START[p](); }); }
  function stopAll(){ gStop(); phStop(); demoPause(); }

  function scrollTo(p, smooth){
    var s = p === 'games' ? games : SECS[p]; if(!s) return;
    var base = scroller ? scroller.getBoundingClientRect().top - scroller.scrollTop : -window.scrollY;
    var top = s.getBoundingClientRect().top - base - nav.offsetHeight;
    var sm = smooth && !(ctx && ctx.reducedMotion) && !reduce.matches;
    (scroller || window).scrollTo({top: top, behavior: sm ? 'smooth' : 'auto'});
    var t = s.querySelector('.p-title,.pg-title'); if(t) t.focus({preventScroll:true});
  }
  Array.prototype.forEach.call(nav.querySelectorAll('a[data-p]'), function(a){
    a.addEventListener('click', function(e){ e.preventDefault(); scrollTo(a.getAttribute('data-p'), true); });
  });
  var curIO = new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ var p = e.target.id.slice(9);
      Array.prototype.forEach.call(nav.querySelectorAll('a[data-p]'), function(a){ a.classList.toggle('is-cur', a.getAttribute('data-p') === p); }); } });
  }, {root:root, rootMargin:'-45% 0px -50% 0px'});
  Object.keys(SECS).forEach(function(p){ curIO.observe(SECS[p]); });

  toggle.addEventListener('click', function(){
    paused = !paused; setToggle();
    if(paused){ if(drawState === 'drawing') finishDraw(); stopAll(); }
    else { if(reduce.matches) optIn = true; runAll(); }
  });
  function onVis(){ if(!open) return; if(document.hidden) stopAll(); else if(!paused) runAll(); }
  document.addEventListener('visibilitychange', onVis);
  function onReduce(){
    paused = reduce.matches; optIn = false; setToggle();
    if(reduce.matches){ finishDraw(); stopAll(); }
    gShow(); layoutPhotos(); if(!paused) runAll();
  }
  reduce.addEventListener('change', onReduce);
  var rzT = null, ro = new ResizeObserver(function(){
    clearTimeout(rzT);
    rzT = setTimeout(function(){
      if(!open || inCase) return;
      measure();
      if(Math.abs(el.clientWidth - bw) > 80 || Math.abs(VH - bvh) > 80){
        var was = drawState; genBoard(); if(was !== 'idle') finishDraw();
      }
      layoutPhotos();
    }, 200);
  });
  ro.observe(el); if(scroller) ro.observe(scroller);

  /* open: initial state, then start observing */
  paused = reduce.matches || !!(ctx && ctx.reducedMotion); setToggle();
  genBoard(); layoutPhotos(); observe();
  // skippable: any click/key finishes the circuit draw
  function skip(){ if(drawState === 'drawing') finishDraw(); }
  el.addEventListener('pointerdown', skip); el.addEventListener('keydown', skip);
  /* case view: hide the passions page, mount the arcade gimmick's case renderer in caseHost. Esc and its back button
     call ctx.listCases (arcade's own capture-phase Esc handler), same as the board/notes pattern. */
  function mainKids(){ return Array.prototype.filter.call(el.children, function(n){ return n !== caseHost; }); }
  function showCase(id){
    if(SECS[id] || id === 'games'){ if(inCase) showList(); scrollTo(id, true); return; }
    var c = findCase(id); if(!c){ showList(); return; }
    lastCard = id; inCase = true; stopAll(); if(drawState === 'drawing') finishDraw();
    mainKids().forEach(function(n){ n.hidden = true; });
    caseHost.hidden = false;
    if(arc){ arc.showCase(id); return; }
    arc = TOPO.gimmicks.arcade.mount(caseHost, {
      waypoint: wp, cases: gcases, initialCase: id, reducedMotion: !!(ctx && ctx.reducedMotion), backLabel: 'Back to Passions',
      openCase: ctx.openCase, listCases: ctx.listCases, close: ctx.close
    });
  }
  function showList(){
    if(!inCase) return;
    inCase = false;
    if(arc){ try { arc.unmount(); } catch(e){ console.error(e); } arc = null; }
    caseHost.hidden = true; caseHost.className = 'p-casehost';
    mainKids().forEach(function(n){ n.hidden = false; });
    measure(); layoutPhotos();
    setTimeout(function(){   // after the shell's synchronous body.scrollTop = 0
      if(!open || inCase) return;
      scrollTo('games', false);
      var b = lastCard && games.querySelector('.pg-card[data-id="' + lastCard + '"]'); if(b) b.focus({preventScroll:true});
    }, 0);
  }

  var first = ctx && ctx.initialCase;
  if(first && SECS[first]) requestAnimationFrame(function(){ scrollTo(first, false); });
  else if(first && findCase(first)) showCase(first);

  return {
    unmount: function(){
      if(arc){ try { arc.unmount(); } catch(e){} arc = null; }
      open = false; if(io) io.disconnect(); curIO.disconnect(); if(demoIO) demoIO.disconnect(); ro.disconnect();
      clearTimeout(drawT); clearTimeout(rzT); stopAll(); gEmpty();
      document.removeEventListener('visibilitychange', onVis); reduce.removeEventListener('change', onReduce);
      sideMQ.removeEventListener('change', demoSide);
      ['click', 'touchend', 'keydown'].forEach(function(t){ document.removeEventListener(t, gUnlock, true); });
      el.innerHTML = ''; el.classList.remove('g-passions');
    },
    showCase: showCase,
    showList: showList
  };
  }
};
})();
