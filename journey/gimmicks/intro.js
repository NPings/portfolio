/* Intro gimmick: trailhead welcome with a prominent resume link near the top. */
window.TOPO = window.TOPO || {}; TOPO.gimmicks = TOPO.gimmicks || {};
TOPO.gimmicks.intro = {
  mount: function (el, ctx) {
    el.classList.add('g-intro');
    el.innerHTML =
'<div class="i-wrap"><p class="i-kick">Stop 01 \u00B7 Trailhead notes</p>' +
'<h3 class="i-lead">Start here<span class="dot">.</span></h3>' +
'<p class="i-p i-main">I\'ve written up some of my most relevant and impactful projects, but if you\'d just like to see my resume, it\'s available here.</p>' +
'<p class="i-res"><a class="i-resume" href="#w/resume">See my resume <span aria-hidden="true">&rarr;</span></a></p>' +
'<p class="i-p">This site is my work, laid out as a map. Each waypoint is a different part of what I do.</p>' +
'<p class="i-p">The dashed line is one way through, but there\'s no wrong order. Click whatever looks interesting, and come back to the map any time.</p>' +
'<blockquote class="i-note"><p>Thanks for taking the time to look through my work. I really do appreciate it. If you think I\'d be a good fit for your team, I\'d love to hear from you.</p></blockquote>' +
'<div class="i-cta"><a class="i-mail" href="mailto:NicholasPings@gmail.com">NicholasPings@gmail.com <span aria-hidden="true">&rarr;</span></a></div>' +
'<p class="i-sign">Nick<span class="dot">.</span></p></div>';
    return { unmount: function () { el.innerHTML = ''; }, showCase: function () {}, showList: function () {} };
  }
};
