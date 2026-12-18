/* Contact gimmick: one level. Details from /reference/index.html footer. */
window.TOPO = window.TOPO || {}; TOPO.gimmicks = TOPO.gimmicks || {};
TOPO.gimmicks.contact = {
  mount: function (el, ctx) {
    el.classList.add('g-contact');
    el.innerHTML =
'<div class="k-wrap"><p class="k-kick">Base camp</p>' +
'<h3 class="k-lead">Say hello<span class="dot">.</span></h3>' +
'<p class="k-sub">The fastest way to reach me is email. I read everything.</p>' +
'<a class="k-mail" href="mailto:NicholasPings@gmail.com">NicholasPings@gmail.com <span aria-hidden="true">&rarr;</span></a>' +
'<dl class="k-grid">' +
'<div><dt>Email</dt><dd><a href="mailto:NicholasPings@gmail.com">NicholasPings@gmail.com</a></dd></div>' +
'<div><dt>Phone</dt><dd><a href="tel:+16263998161">(626) 399-8161</a></dd></div>' +
'<div><dt>Based</dt><dd><em>Rancho Cordova, CA</em></dd></div>' +
'<div><dt>Document</dt><dd><a href="../resume.html">Resume &rarr;</a></dd></div></dl>' +
'<p class="k-foot">M.S. Information Design &amp; Strategy, Northwestern University &middot; B.A. Sociology (minor, Applied Psychology), Chapman University</p></div>';
    return { unmount: function () { el.innerHTML = ''; }, showCase: function () {}, showList: function () {} };
  }
};
