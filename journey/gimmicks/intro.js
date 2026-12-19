/* Intro gimmick: a welcome + map legend, like the box printed on the corner of a trail map. */
window.TOPO = window.TOPO || {}; TOPO.gimmicks = TOPO.gimmicks || {};
TOPO.gimmicks.intro = {
  mount: function (el, ctx) {
    el.classList.add('g-intro');
    var ic = 'width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"';
    var doc = '<svg ' + ic + ' aria-hidden="true"><path d="M3.5 1.5h6l3 3v10h-9z"/><path d="M9.5 1.5v3h3M5.5 8h5M5.5 10.5h5"/></svg>';
    var env = '<svg ' + ic + ' aria-hidden="true"><rect x="1.5" y="3.5" width="13" height="9" rx="1"/><path d="M2 4.5l6 4.5 6-4.5"/></svg>';
    function row(href, mark, cls, title, line) {
      return '<li><a class="i-row" href="' + href + '"><span class="i-mark ' + cls + '" aria-hidden="true">' + mark + '</span>' +
        '<span class="i-txt"><span class="i-t">' + title + '</span><span class="i-l">' + line + '</span></span></a></li>';
    }
    el.innerHTML =
'<div class="i-wrap"><p class="i-kick">Stop 01 \u00B7 Trailhead notes</p>' +
'<h3 class="i-lead">Start here<span class="dot">.</span></h3>' +
'<p class="i-p">This site is my work, laid out as a map. Each waypoint is a different part of what I do.</p>' +
'<p class="i-p">The dashed line is one way through, but there\'s no wrong order. Click whatever looks interesting, and come back to the map any time.</p>' +
'<section class="i-legend" aria-labelledby="iLegend"><h4 class="i-label" id="iLegend"><span>Legend</span></h4><ul class="i-rows">' +
row('#w/user-research', '02', 'is-stop', 'User Research', 'Studies I\'ve run with real people, and what came out of them.') +
row('#w/agentic-ops', '03', 'is-stop', 'Research Ops and AI Enablement', 'How I\'ve rebuilt research operations with AI agents.') +
row('#w/standard-bear-games', '04', 'is-stop', 'Game Design', 'Interface and systems design from my own game studio.') +
row('#w/methods', '05', 'is-stop', 'Research Methods', 'The same work, sorted by how it was done.') +
row('#w/resume', doc, 'is-camp', 'Resume', 'The one-page version of my background.') +
row('#w/contact', env, 'is-camp', 'Contact', 'Email, phone, and where I\'m based.') +
'</ul></section>' +
'<blockquote class="i-note"><p>Thanks for taking the time to look through my work. I really do appreciate it. If you think I\'d be a good fit for your team, I\'d love to hear from you.</p></blockquote>' +
'<div class="i-cta"><a class="i-mail" href="mailto:NicholasPings@gmail.com">NicholasPings@gmail.com <span aria-hidden="true">&rarr;</span></a>' +
'<a class="i-more" href="#w/resume">See my resume &rarr;</a></div>' +
'<p class="i-sign">Nick<span class="dot">.</span></p></div>';
    return { unmount: function () { el.innerHTML = ''; }, showCase: function () {}, showList: function () {} };
  }
};
