(function(){
window.TOPO = window.TOPO || {}; TOPO.gimmicks = TOPO.gimmicks || {};
var BOOT = [
  'resolving dependencies...',
  '  + research-workflow <span class="b-dim">......</span> ok',
  '  + agentic-workflows <span class="b-dim">......</span> ok',
  '  + prompt-library <span class="b-dim">.........</span> ok',
  '  + human-in-the-loop <span class="b-dim">......</span> ok',
  'mounting ~/case-studies <span class="b-dim">....</span> ok',
  'indexing write-ups <span class="b-dim">.........</span> ok',
  'checking for hype <span class="b-dim">..........</span> <span class="b-warn">none</span>',
  'starting interface <span class="b-dim">.........</span> ok'
];
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
var PROMPT='<span class="b-dim">nick@mac ~ % </span>';

TOPO.gimmicks.terminal = {
  mount: function(el, ctx){
    el.classList.add('g-terminal');
    var cases = ctx.cases || [], timers = [], view = 'list', sel = -1, booted = false;
    var coarse = window.matchMedia && matchMedia('(hover:none) and (pointer:coarse)').matches;
    var tc = function(f,ms){ var t=setTimeout(f,ms); timers.push(t); return t; };
    var clear = function(){ timers.forEach(clearTimeout); timers = []; };
    var cmdOf = function(c,def){ return (c.theme && c.theme.cli && c.theme.cli.cmd) || c.id; };

    // ---- list view ----
    function menuHTML(){
      return cases.map(function(c,i){
        return '<a class="tui-opt" href="#" data-id="'+esc(c.id)+'"><span class="t-mark" aria-hidden="true"></span><span class="t-key" aria-hidden="true">['+(i+1)+']</span><span class="t-label">'+esc(c.title)+'</span><span class="t-arrow" aria-hidden="true">&rarr;</span><span class="t-desc">'+esc(c.subtitle||c.oneLiner)+'</span></a>';
      }).join('');
    }
    function treeHTML(n){
      if(!n || !n.label) return '';
      var kids = Array.isArray(n.children) ? n.children.filter(Boolean) : [];
      return '<li><span class="w-lab">'+esc(n.label)+(n.text?':':'')+'</span>'+(n.text?' <span class="w-txt">'+esc(n.text)+'</span>':'')+
        (kids.length?'<ul>'+kids.map(treeHTML).join('')+'</ul>':'')+'</li>';
    }
    function waysHTML(){
      var w = TOPO.ways;
      if(!w || !Array.isArray(w.sections)) return '';
      return w.sections.map(function(s,si){
        if(!s || !Array.isArray(s.groups) || !s.groups.length) return '';
        var sid = 'ways-'+(s.id||('s'+si));
        var h = '<section class="ways"'+(s.title?' aria-labelledby="'+esc(sid)+'"':'')+' hidden>'+
          (s.id?'<p class="ways-bar" aria-hidden="true">[ '+esc(s.id)+' ]</p>':'')+
          (s.title?'<h3 class="ways-title" id="'+esc(sid)+'">'+esc(s.title)+'<span class="dot">.</span></h3>':'')+
          (s.intro?'<p class="ways-intro">'+esc(s.intro)+'</p>':'');
        s.groups.forEach(function(g){
          if(!g || !Array.isArray(g.items) || !g.items.length) return;
          h += '<div class="ways-group'+(g.label?' has-label':'')+'">'+(g.label?'<h4><span aria-hidden="true">## </span>'+esc(g.label)+'</h4>':'')+'<ul class="ways-list">';
          var nh = g.label ? 'h5' : 'h4';
          g.items.forEach(function(it){
            if(!it) return;
            h += '<li class="ways-item">'+(it.name?'<'+nh+' class="ways-name">'+esc(it.name)+'</'+nh+'>':'')+(it.what?'<p class="w-what">'+esc(it.what)+'</p>':'');
            if(it.tree && it.tree.label) h += '<ul class="ways-tree" aria-label="Shape of an Opportunity Solution Tree">'+treeHTML(it.tree)+'</ul>';
            h += (it.helps?'<p class="w-helps">'+esc(it.helps)+'</p>':'')+'</li>';
          });
          h += '</ul></div>';
        });
        return h+'</section>';
      }).join('');
    }
    function renderList(opts){
      opts = opts || {};
      clear(); view = 'list'; sel = -1;
      var n = cases.length;
      el.innerHTML = '<pre class="boot" aria-hidden="true"></pre>'+
        '<div class="tui'+(opts.paint?' is-paint':'')+'" hidden>'+
        '<p class="tui-bar" aria-hidden="true">[ research-ops ]</p>'+
        '<h2 class="tui-title" tabindex="-1">Research Ops and AI Enablement, loaded<span class="dot">.</span></h2>'+
        '<p class="tui-sub" aria-hidden="true">Select a case study:</p>'+
        '<div class="tui-menu" role="group">'+menuHTML()+'</div>'+
        '<p class="tui-keys" aria-hidden="true"><span class="k-keys">&uarr;&darr; move &middot; enter or 1-'+n+' open</span><span class="k-touch">tap a case study to open it</span></p></div>'+waysHTML();
      var boot = el.querySelector('.boot'), tui = el.querySelector('.tui'), ways = el.querySelectorAll('.ways');
      function showTui(focus){
        boot.hidden = !!opts.hideBoot;
        tui.hidden = false; booted = true; Array.prototype.forEach.call(ways,function(s){ s.hidden = false; });
        if(focus){ var t = tui.querySelector('.tui-title'); try{t.focus({preventScroll:true});}catch(e){} }
      }
      if(opts.instant || ctx.reducedMotion){
        boot.innerHTML = PROMPT+'<span class="b-cmd">boot research-ops</span>';
        showTui(true); return;
      }
      var cmd='boot research-ops', i=0;
      boot.innerHTML = PROMPT+'<span class="b-cmd"></span><span class="b-cur"></span>';
      var cmdEl = boot.querySelector('.b-cmd');
      function type(){
        cmdEl.textContent = cmd.slice(0,++i);
        if(i<cmd.length) tc(type,28); else { tc(lines,150); }
      }
      var li = 0;
      function lines(){
        var cur = boot.querySelector('.b-cur'); if(cur) cur.remove();
        if(li===0) boot.insertAdjacentHTML('beforeend','\n');
        var s = document.createElement('span'); s.className='b-ln'; s.innerHTML = BOOT[li++];
        boot.appendChild(s);
        if(li<BOOT.length) tc(lines,85); else tc(function(){ finish(); },200);
      }
      function finish(){
        detachSkip(); clear();
        boot.innerHTML = PROMPT+'<span class="b-cmd">boot research-ops</span>';
        tui.classList.add('is-paint'); showTui(true);
      }
      tc(type,350);
      // skip
      function skip(e){
        if(e.type==='keydown' && (e.key==='Tab'||e.key==='Shift')) return;
        if(e.type==='keydown') e.preventDefault();
        finish();
      }
      function detachSkip(){ document.removeEventListener('keydown',skip,true); el.removeEventListener('pointerdown',skip,true); }
      document.addEventListener('keydown',skip,true); el.addEventListener('pointerdown',skip,true);
      skipCleanup = detachSkip;
    }
    var skipCleanup = null;

    // ---- section helpers (supports the 7-part shape) ----
    function lst(a){ return Array.isArray(a) ? a.filter(function(x){return x!=null && String(x).trim()!=='';}) : []; }
    function st(x){ return typeof x==='string' && x.trim()!=='' ? x : ''; }
    function ps(a){ return lst(a).map(function(p){return '<p>'+esc(p)+'</p>';}).join(''); }
    function ul(a,cls){ a = lst(a); return a.length ? '<ul class="c-list'+(cls||'')+'">'+a.map(function(b){return '<li>'+esc(b)+'</li>';}).join('')+'</ul>' : ''; }
    function sub(t){ return '<h4>### '+esc(t)+'</h4>'; }
    function quote(q){ return (q && q.text) ? '<blockquote class="c-quote">&gt; '+esc(q.text)+(q.who?'<cite>&mdash; '+esc(q.who)+'</cite>':'')+'</blockquote>' : ''; }
    function sectionHTML(s){
      if(s.appendix===true){
        var body = (Array.isArray(s.parts)?s.parts:[]).map(function(p){
          return p ? (st(p.heading)?sub(p.heading):'')+ps(p.paragraphs)+ul(p.bullets) : '';
        }).join('');
        if(!body) return '';
        return '<div class="c-sec"><details class="c-appx"><summary>## '+esc(s.heading)+'</summary>'+body+'</details></div>';
      }
      var figs = (Array.isArray(s.figures)?s.figures:[]).filter(function(f){return f && st(f.src);});
      var body = ps(s.paragraphs)+(TOPO.sequenceHTML ? TOPO.sequenceHTML(s.sequence) : '')+ul(s.bullets);
      (Array.isArray(s.findings)?s.findings:[]).forEach(function(f,n){
        if(!f) return;
        if(st(f.claim)) body += sub((n+1)+'. '+f.claim);
        body += ps(f.evidence)+ul(f.bullets)+quote(f.quote);
      });
      if(lst(s.delivered).length) body += sub('What I delivered')+ul(s.delivered);
      if(lst(s.changed).length) body += sub('What changed')+ul(s.changed);
      if(st(s.learned)) body += sub('What I learned')+'<p>'+esc(s.learned)+'</p>';
      if(st(s.differently)) body += sub('What I\'d do differently')+'<p>'+esc(s.differently)+'</p>';
      if(st(s.note)) body += '<p>'+esc(s.note)+'</p>';
      body += figs.map(function(f){
        var dim = (+f.width>0?' width="'+(+f.width)+'"':'')+(+f.height>0?' height="'+(+f.height)+'"':'');
        return '<figure class="c-fig"><img src="'+esc(f.src)+'" alt="'+esc(f.alt||'')+'"'+dim+' loading="lazy" decoding="async">'+(st(f.caption)?'<figcaption>'+esc(f.caption)+'</figcaption>':'')+'</figure>';
      }).join('');
      if(!body) return '';
      return '<div class="c-sec">'+(st(s.heading)?'<h3>## '+esc(s.heading)+'</h3>':'')+body+'</div>';
    }

    // ---- case view ----
    function renderCase(id){
      var c = cases.filter(function(x){return x.id===id;})[0];
      if(!c){ ctx.listCases(); return; }
      clear(); if(skipCleanup) skipCleanup(); view='case';
      var h = '<div class="case"><p class="prompt">'+PROMPT.replace('b-dim','b-dim')+'<b>open '+esc(cmdOf(c))+'</b></p>';
      h += '<h2 class="c-title" tabindex="-1">'+esc(c.title)+'</h2>';
      h += '<p class="c-meta">'+esc([c.role,c.org,c.timeframe].filter(Boolean).join(' \u00b7 '))+'</p>';
      if(c.methods && c.methods.length) h += '<p class="c-flags">'+c.methods.map(function(m){return '--'+esc(String(m).toLowerCase().replace(/\s+/g,'-'));}).join(' ')+'</p>';
      if(c.subtitle||c.oneLiner) h += '<p class="c-one">'+esc(c.subtitle||c.oneLiner)+'</p>';
      (c.sections||[]).forEach(function(s){ h += sectionHTML(s); });
      if(c.outcomes && c.outcomes.length){
        h += '<div class="c-sec"><h3>## Outcomes</h3><ul class="c-list c-out">'+c.outcomes.map(function(o){return '<li>'+esc(o)+'</li>';}).join('')+'</ul></div>';
      }
      if(c.quote && c.quote.text) h += '<blockquote class="c-quote">&gt; '+esc(c.quote.text)+(c.quote.who?'<cite>&mdash; '+esc(c.quote.who)+'</cite>':'')+'</blockquote>';
      h += '<div class="c-end"><button type="button" data-back><span class="t-key">[b]</span> back to menu</button>';
      h += '</div></div>';
      el.innerHTML = h;
      var host = el.closest('.sheet-body,[data-sheet-body]') || el.parentNode;
      if(host && host.scrollTo) host.scrollTo(0,0);
      var t = el.querySelector('.c-title'); try{t.focus({preventScroll:true});}catch(e){}
    }

    // ---- events ----
    function opts(){ return [].slice.call(el.querySelectorAll('.tui-opt')); }
    function pick(i){ var c = cases[i]; if(c) ctx.openCase(c.id); }
    function onClick(e){
      var a = e.target.closest && e.target.closest('.tui-opt');
      if(a){ e.preventDefault(); a.classList.add('is-picked'); ctx.openCase(a.getAttribute('data-id')); return; }
      if(e.target.closest && e.target.closest('[data-back]')) ctx.listCases();
    }
    function onKey(e){
      if(e.ctrlKey||e.metaKey||e.altKey) return;
      var tag = e.target && e.target.tagName;
      if(tag==='INPUT'||tag==='TEXTAREA') return;
      if(view==='case'){
        if(e.key==='Escape'||e.key==='b'||e.key==='B'){ e.stopPropagation(); e.preventDefault(); ctx.listCases(); }
        return;
      }
      if(!booted) return;
      var o = opts();
      if(/^[1-9]$/.test(e.key)){ var i=+e.key-1; if(i<cases.length){ e.preventDefault(); pick(i);} return; }
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){
        e.preventDefault();
        var cur = o.indexOf(document.activeElement); if(cur>-1) sel=cur;
        sel = e.key==='ArrowDown' ? (sel+1)%o.length : (sel<=0 ? o.length-1 : sel-1);
        o[sel].focus();
      } else if(e.key==='Enter' && o.indexOf(document.activeElement)<0 && sel>=0){ pick(sel); }
    }
    el.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);

    if(ctx.initialCase) renderCase(ctx.initialCase); else renderList();

    return {
      unmount: function(){
        clear(); if(skipCleanup) skipCleanup();
        document.removeEventListener('keydown', onKey);
        el.removeEventListener('click', onClick);
        el.classList.remove('g-terminal'); el.innerHTML='';
      },
      showCase: function(id){ renderCase(id); },
      showList: function(){ renderList({instant:true}); }
    };
  }
};
})();
