(function(){
window.TOPO = window.TOPO || {}; TOPO.gimmicks = TOPO.gimmicks || {};
var BOOT = [
  'resolving dependencies...',
  '  + research-ops <span class="b-dim">...........</span> ok',
  '  + agent-evals <span class="b-dim">............</span> ok',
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
    var cases = ctx.cases || [], timers = [], view = 'list', sel = -1, booted = false, fullLink = null;
    var coarse = window.matchMedia && matchMedia('(hover:none) and (pointer:coarse)').matches;
    var tc = function(f,ms){ var t=setTimeout(f,ms); timers.push(t); return t; };
    var clear = function(){ timers.forEach(clearTimeout); timers = []; };
    var cmdOf = function(c,def){ return (c.theme && c.theme.cli && c.theme.cli.cmd) || c.id; };

    // ---- list view ----
    function menuHTML(){
      return cases.map(function(c,i){
        return '<a class="tui-opt" href="#" data-id="'+esc(c.id)+'"><span class="t-mark" aria-hidden="true"></span><span class="t-key" aria-hidden="true">['+(i+1)+']</span><span class="t-label">'+esc(c.title)+'</span><span class="t-arrow" aria-hidden="true">&rarr;</span><span class="t-desc">'+esc(c.oneLiner)+'</span></a>';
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
        '<p class="tui-keys" aria-hidden="true"><span class="k-keys">&uarr;&darr; move &middot; enter or 1-'+n+' open</span><span class="k-touch">tap a case study to open it</span></p></div>';
      var boot = el.querySelector('.boot'), tui = el.querySelector('.tui');
      function showTui(focus){
        boot.hidden = !!opts.hideBoot;
        tui.hidden = false; booted = true;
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

    // ---- case view ----
    function renderCase(id){
      var c = cases.filter(function(x){return x.id===id;})[0];
      if(!c){ ctx.listCases(); return; }
      clear(); if(skipCleanup) skipCleanup(); view='case';
      var h = '<div class="case"><p class="prompt">'+PROMPT.replace('b-dim','b-dim')+'<b>open '+esc(cmdOf(c))+'</b></p>';
      h += '<h2 class="c-title" tabindex="-1">'+esc(c.title)+'</h2>';
      h += '<p class="c-meta">'+esc([c.role,c.org,c.timeframe].filter(Boolean).join(' \u00b7 '))+'</p>';
      if(c.methods && c.methods.length) h += '<p class="c-flags">'+c.methods.map(function(m){return '--'+esc(String(m).toLowerCase().replace(/\s+/g,'-'));}).join(' ')+'</p>';
      if(c.oneLiner) h += '<p class="c-one">'+esc(c.oneLiner)+'</p>';
      (c.sections||[]).forEach(function(s){
        h += '<div class="c-sec"><h3>## '+esc(s.heading)+'</h3>';
        (s.paragraphs||[]).forEach(function(p){ h += '<p>'+esc(p)+'</p>'; });
        if(s.bullets && s.bullets.length) h += '<ul class="c-list">'+s.bullets.map(function(b){return '<li>'+esc(b)+'</li>';}).join('')+'</ul>';
        h += '</div>';
      });
      if(c.outcomes && c.outcomes.length){
        h += '<div class="c-sec"><h3>## Outcomes</h3><ul class="c-list c-out">'+c.outcomes.map(function(o){return '<li>'+esc(o)+'</li>';}).join('')+'</ul></div>';
      }
      if(c.quote && c.quote.text) h += '<blockquote class="c-quote">&gt; '+esc(c.quote.text)+(c.quote.who?'<cite>&mdash; '+esc(c.quote.who)+'</cite>':'')+'</blockquote>';
      h += '<div class="c-end"><button type="button" data-back><span class="t-key">[b]</span> back to menu</button>';
      h += '<a data-full hidden target="_blank" rel="noopener" href="../'+esc(c.source||'')+'"><span class="t-key">[o]</span> full write-up</a></div></div>';
      el.innerHTML = h;
      fullLink = el.querySelector('[data-full]');
      if(c.source){
        fetch('../'+c.source,{method:'HEAD'}).then(function(r){ if(r.ok && fullLink) fullLink.hidden=false; }).catch(function(){});
      }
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
        else if((e.key==='o'||e.key==='O') && fullLink && !fullLink.hidden){ window.open(fullLink.href,'_blank','noopener'); }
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
