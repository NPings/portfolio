/* Resume gimmick: one level, content ported from /reference/resume.html */
window.TOPO = window.TOPO || {}; TOPO.gimmicks = TOPO.gimmicks || {};
TOPO.gimmicks.resume = {
  mount: function (el, ctx) {
    el.classList.add('g-resume');
    el.innerHTML =
'<article class="r-sheet">' +
'<header class="r-mast"><h3 class="r-name">Nicholas Pings Rodriguez<span class="dot">.</span></h3>' +
'<p class="r-role">Multi-Disciplinary Researcher &middot; Consumer Research, AI Evaluations, &amp; Research Operations</p>' +
'<p class="r-contact">Rancho Cordova, CA 95742 &middot; (626) 399-8161 &middot; <a href="mailto:NicholasPings@gmail.com">NicholasPings@gmail.com</a></p></header>' +
'<p class="r-lede">Research has been my passion for my entire academic and professional career. Unearthing insights that <mark>drive real decisions</mark> is the core of my work. I\u2019ve planned, designed, executed, synthesized, and evangelized research across a wide span of industries and disciplines, from understanding the point where trust breaks down in an onboarding flow to finding the weaknesses and inconsistencies in agentic experiences. At the core is a simple principle: deliver clear and transparent insights to inform important business decisions.</p>' +
'<section><h4 class="r-label">Experience</h4>' +
'<div class="r-job"><div class="r-head"><h5>Sr. User Experience Researcher</h5><span>2021 &mdash; Present</span></div><p class="r-org">Experian Consumer Services &middot; Remote</p><ul>' +
'<li><b>Consumer research.</b> Research partner across the full consumer product portfolio, matching method and rigor to each stage of the life cycle, and translating findings into roadmaps and design decisions.</li>' +
'<li><b>Generative AI research.</b> Led research on integrating generative AI into the consumer experience, including usability studies of Experian\u2019s virtual assistant across live builds, competitor products, and prototypes.</li>' +
'<li><b>AI evaluation.</b> Designed and built an LLM-as-a-judge gate for the research knowledge base, with researcher sign-off, manager approval, and a person stepping in whenever the judge can\u2019t make a safe call.</li>' +
'<li><b>Research operations.</b> Rebuilt research operations over about two years: self-service access to insight, research standards, onboarding, and mentoring. The knowledge base cut cross-team topic review from weeks to hours.</li>' +
'<li><b>Applied AI.</b> Helped define Experian\u2019s internal Applied AI practices and pilots: a research knowledge base, a PMO agent, and skill kits. Also built PII-stripping preprocessing tools and competitor monitoring.</li></ul></div>' +
'<div class="r-job"><div class="r-head"><h5>User Experience Researcher</h5><span>May &mdash; Nov 2021</span></div><p class="r-org">HP Inc. &middot; Contract &middot; Personal Systems Software Design</p><ul>' +
'<li>Ran launch-aligned studies across HP Wolf Security, including VPN and antivirus protection, plus webcam utilities and HP Dev One.</li>' +
'<li>Facilitated design thinking workshops that aligned cross-disciplinary teams around emerging concepts.</li>' +
'<li>Worked with a global cross-functional team to map user needs across business units and touchpoints.</li></ul></div>' +
'<div class="r-job"><div class="r-head"><h5>Principal User Experience Researcher</h5><span>2018 &mdash; 2021</span></div><p class="r-org">Freelance &middot; San Francisco, CA</p><ul>' +
'<li>Scoped, recruited, and ran end-to-end research for clients across travel, health and wellness, and personal organization.</li>' +
'<li>Delivered executive readouts, personas, journey maps, NPS and statistical analysis, and prioritized recommendations.</li></ul></div></section>' +
'<section><h4 class="r-label">Education</h4><div class="r-edu">' +
'<div><h5>M.S. Information Design &amp; Strategy</h5><p>Northwestern University &middot; Evanston, IL<br>GPA 4.0</p></div>' +
'<div><h5>B.A. Sociology</h5><p>Chapman University &middot; Orange, CA<br>Minor in Applied Psychology &middot; GPA 3.65 &middot; Chancellor\u2019s List &middot; Dean\u2019s Scholarship</p></div></div></section>' +
'<section><h4 class="r-label">Skills</h4><dl class="r-skills">' +
'<div><dt>Generative</dt><dd>In-depth interviews &middot; Ethnography &middot; Contextual inquiry &middot; Diary studies &middot; Card sorting &middot; Personas &middot; Journey mapping</dd></div>' +
'<div><dt>Evaluative</dt><dd>Usability testing &middot; Rapid iterative testing &middot; Concept validation &middot; Heuristic analysis &middot; Comparative testing</dd></div>' +
'<div><dt>Quantitative</dt><dd>Survey design &middot; Statistical analysis &middot; Experimental design &middot; NPS &middot; Longitudinal studies</dd></div>' +
'<div><dt>AI evaluation</dt><dd>LLM-as-a-judge &middot; Model-graded &amp; deterministic rubrics &middot; Regression suites &middot; Tool-call trace review &middot; Human-in-the-loop review</dd></div>' +
'<div><dt>Operations</dt><dd>Participant recruitment &middot; Research repositories &middot; Self-service enablement &middot; Research standards &middot; Onboarding &amp; mentorship &middot; Stakeholder management</dd></div>' +
'<div><dt>Tools</dt><dd>Condens &middot; Dovetail &middot; Great Question &middot; UserTesting &middot; dscout &middot; Optimal Workshop &middot; Qualtrics &middot; SPSS &middot; Tableau &middot; Python &middot; Promptfoo &middot; LangSmith &middot; Figma &middot; Miro &middot; Jira</dd></div>' +
'</dl></section>' +
'<p class="r-full"><a href="../resume.html">Open the full resume &rarr;</a></p></article>';
    return { unmount: function () { el.innerHTML = ''; }, showCase: function () {}, showList: function () {} };
  }
};
