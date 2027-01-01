/* Research Methods decision tree. One data structure: the interview (gimmicks/methods-interview.js) renders both the
   quiz and the full tree view from it, and nothing about the tree is hard-coded there.
   Method ids point into TOPO.methods (data/methods.js); the sentence uses each method's `say`.
   Node: { id, area, q, hint?, role?, branch?, options }. Option: { id, label, note?, next, ... }. `next` is a node id, or null for a result.
   `role`: "fidelity" or "technique", the key a design option's `reword` uses to change the node's question.
   `branch`: short label (for example "what they think") that tells apart forks reached from several parents. Only the full tree shows it.
   TOPO.methodsTree also carries `glossary`: area name -> one-sentence meaning, shown under that area's questions and in the full tree.
   Design options carry `design` (a method id) and `strand` (a sentence template with {design}, {quant}, {qual}).
   They may also carry `frame` (template with {about}, replaces "where I need to know {about}"), `reword` (role -> question text
   that replaces the node's `q`) and `timePhrases` (method id -> phrase that replaces the default time phrase).
   A `strand` on a later option wins over the one on the design option.
   Any option may carry `as`: method id -> { say, name }, how that method reads for that option only (sentence and buttons).
   Technique nodes carry `study` and `cell` (the focus and approach every pick there must have), and their options carry
   `about`, `quant`, `qual` and `supplements` (and optionally `as`). A technique node or option may preset `time` (a method id); then `next` is
   "depth" and the time question is skipped.
   `qualFirst` lists the qualitative lead first in the result.
   Time options carry `method` and `phrase`; depth options carry `methods` and `note`. */
window.TOPO = window.TOPO || {};
(function () {
  var nodes = {};
  function add(n) { nodes[n.id] = n; }

  add({ id: "unknown", area: "Design shape", q: "What do you not know yet?", options: [
    { id: "why-number", label: "Why a number looks the way it does", design: "explanatory-sequential", next: "focus-explain",
      strand: "{design}, starting with the number from {quant}, then {qual} to explain it",
      frame: "where I have a number on {about} and need to know why",
      reword: { fidelity: "How real is the thing your number is about?", technique: "What is your number about?" } },
    { id: "what-to-measure", label: "What I should even be measuring", design: "exploratory-sequential", next: "focus-explore",
      strand: "{design}, with {qual} first, then {quant} built from what I learn to test it at scale",
      frame: "where I don't know what to measure yet and need to learn {about}", qualFirst: true },
    { id: "two-reads", label: "Whether the numbers and the stories agree", note: "Collect both at the same time, then compare them", design: "convergent-design", next: "focus",
      strand: "{design}, with {quant} and {qual} side by side" },
    { id: "side-question", label: "A side question inside a bigger study", design: "embedded-design", next: "core" },
    { id: "program", label: "How it plays out across a whole program", design: "multiphase-design", next: "focus",
      strand: "{design}, with {qual} and {quant} as connected studies toward one goal",
      timePhrases: { "cross-sectional-studies": "keep each study to its own cross-sectional snapshot" } }
  ] });

  add({ id: "core", area: "Main study", q: "Which one is the bigger study?", options: [
    { id: "mostly-numbers", label: "Mostly numbers", note: "The side question goes to conversations or observation", next: "focus",
      strand: "{design}, with {qual} nested inside {quant}" },
    { id: "mostly-stories", label: "Mostly conversations and observation", note: "The side question goes to something I can count", next: "focus",
      strand: "{design}, with {quant} nested inside {qual}", qualFirst: true }
  ] });

  // The three focus questions differ only in wording and where they lead.
  function focusNode(id, q, hint, nexts) {
    var n = { id: id, area: "Attitudinal or behavioral", q: q, options: [
      { id: "attitudinal", label: "What they think and feel", next: nexts[0] },
      { id: "behavioral", label: "What they actually do", next: nexts[1] },
      { id: "both", label: "Both, and how they connect", note: "Some methods cover both, like contextual inquiry and diary studies", next: nexts[2] }
    ] };
    if (hint) n.hint = hint;
    add(n);
  }
  focusNode("focus", "Are you after what people think, or what they do?", null, ["approach-a", "approach-b", "approach-c"]);
  focusNode("focus-explain", "Is your number about what people think, or what they do?",
    "You already have a number, so there's something to check. I skip the question about coming up with an idea.", ["fidelity-a", "fidelity-b", "fidelity-c"]);
  focusNode("focus-explore", "Are you after what people think, or what they do?",
    "If you don't know what to measure yet, you're still looking for the idea. I skip the question about checking one.", ["tech-a-gen", "tech-b-explore", "tech-c-gen"]);

  var BRANCH = { a: "what they think", b: "what they do", c: "both" };
  ["a", "b", "c"].forEach(function (s) {
    add({ id: "approach-" + s, area: "Generative or evaluative", branch: BRANCH[s], q: "Are you coming up with an idea, or checking one?", options: [
      { id: "generative", label: "Coming up with one", next: "tech-" + s + "-gen" },
      { id: "evaluative", label: "Checking one", next: "fidelity-" + s }
    ] });
    add({ id: "fidelity-" + s, area: "Fidelity", role: "fidelity", branch: BRANCH[s], q: "How real is the thing you're checking?", options: [
      { id: "idea", label: "Just an idea", next: "tech-" + s + "-idea" },
      { id: "rough", label: "A rough prototype", next: "tech-" + s + "-rough" },
      { id: "ready", label: "A prototype that's ready for dev", next: "tech-" + s + "-ready" },
      { id: "live", label: "A live product", next: "tech-" + s + "-live" }
    ] });
  });

  // rows: [label, about, quant, qual, [supp1, supp2], optionTime?, as?]
  // branch: the tree label for this fork, the focus and stage it belongs to.
  function tech(id, q, study, cell, nodeTime, rows, branch) {
    add({ id: id, area: "Technique", role: "technique", branch: branch, q: q, study: study, cell: cell, time: nodeTime || undefined,
      options: rows.map(function (r, i) {
        var t = r[5] || nodeTime;
        return { id: "o" + (i + 1), label: r[0], about: r[1], quant: r[2], qual: r[3], supplements: r[4],
          time: r[5] || undefined, as: r[6] || undefined, next: t ? "depth" : "time" };
      }) });
  }
  var FAKE_DOOR = { "experimental-design": { say: "a fake-door test", name: "Experimental design (fake-door test)" } };
  var A = "attitudinal", B = "behavioral", G = "generative", E = "evaluative", CS = "cross-sectional-studies", LS = "longitudinal-studies";

  tech("tech-a-gen", "What kind of direction do you need?", "what people think and feel before there's an idea", { focus: A, approach: G }, null, [
    ["What people need, and why", "what people need and why", "survey-design", "in-depth-interviews", ["generative-workshops", "persona-creation"]],
    ["What matters most to them", "what matters most to them", "maxdiff", "focus-groups", ["kano-model", "turf-analysis"]],
    ["How they'd organize it", "how they'd organize it", "survey-design", "card-sorting", ["in-depth-interviews", "journey-mapping"]]
  ], "what they think, before an idea");
  tech("tech-b-gen", "Where would you see it happen?", "what people actually do before there's an idea", { focus: B, approach: G }, null, [
    ["On a normal day, in their own world", "what a normal day looks like", "product-analytics", "ethnography", ["contextual-inquiry", "persona-creation"]],
    ["While they work through a task", "how they work through a task today", "survey-design", "contextual-inquiry", ["journey-mapping", "product-analytics"]],
    ["Spread over days or weeks", "what they do over days or weeks", "product-analytics", "diary-studies", ["survey-design", "journey-mapping"], LS]
  ], "what they do, before an idea");
  tech("tech-a-idea", "What do you need to know about the idea?", "reactions to a bare idea", { focus: A, approach: E }, CS, [
    ["Whether the premise holds up", "whether the premise holds up", "survey-design", "concept-validation", ["focus-groups", "in-depth-interviews"]],
    ["Which features earn their place", "which features earn their place", "kano-model", "in-depth-interviews", ["maxdiff", "turf-analysis"]],
    ["What mix and price would work", "what mix and price would work", "conjoint-analysis", "in-depth-interviews", ["van-westendorp", "turf-analysis"]]
  ], "what they think, just an idea");
  tech("tech-b-idea", "What do you need to know about the idea?", "behavior around a bare idea", { focus: B, approach: E }, CS, [
    ["Whether the problem is real today", "whether the problem is real today", "product-analytics", "contextual-inquiry", ["journey-mapping", "survey-design"]],
    ["Whether people would go for it", "whether people would go for it", "experimental-design", "contextual-inquiry", ["comparative-testing", "survey-design"], null, FAKE_DOOR],
    ["Whether the structure makes sense", "whether the structure makes sense", "tree-testing", "rapid-iterative-testing", ["first-click-testing", "comparative-testing"]]
  ], "what they do, just an idea");
  tech("tech-a-rough", "What reaction are you looking for?", "reactions to a rough prototype", { focus: A, approach: E }, CS, [
    ["The first impression", "what the first impression is", "desirability-studies", "five-second-test", ["focus-groups", "survey-design"]],
    ["Which version they prefer", "which version they prefer", "maxdiff", "comparative-testing", ["desirability-studies", "in-depth-interviews"]],
    ["Whether the labels make sense", "whether the labels make sense", "survey-design", "card-sorting", ["in-depth-interviews", "five-second-test"]]
  ], "what they think, rough prototype");
  tech("tech-b-rough", "What behavior are you looking for?", "how people use a rough prototype", { focus: B, approach: E }, CS, [
    ["Whether they start in the right place", "whether they start in the right place", "unmoderated-remote-testing", "first-click-testing", ["tree-testing", "heuristic-analysis"]],
    ["Where it breaks down", "where it breaks down", "unmoderated-remote-testing", "rapid-iterative-testing", ["usability-testing", "heuristic-analysis"]],
    ["Which version works better", "which version works better", "unmoderated-remote-testing", "comparative-testing", ["first-click-testing", "usability-testing"]]
  ], "what they do, rough prototype");
  tech("tech-a-ready", "What reaction are you looking for?", "reactions to a dev-ready prototype", { focus: A, approach: E }, CS, [
    ["Whether it feels right", "whether it feels right", "desirability-studies", "in-depth-interviews", ["five-second-test", "survey-design"]],
    ["Whether it felt easy", "whether it felt easy", "csat-ces", "in-depth-interviews", ["unmoderated-remote-testing", "comparative-testing"]],
    ["What they'd pay for it", "what they'd pay for it", "van-westendorp", "in-depth-interviews", ["conjoint-analysis", "focus-groups"]]
  ], "what they think, dev-ready prototype");
  tech("tech-b-ready", "What behavior are you looking for?", "how people use a dev-ready prototype", { focus: B, approach: E }, CS, [
    ["Whether they can get through it", "whether they can get through it", "unmoderated-remote-testing", "usability-testing", ["heuristic-analysis", "rapid-iterative-testing"]],
    ["What they notice and miss", "what they notice and miss", "eye-tracking", "usability-testing", ["first-click-testing", "heuristic-analysis"]],
    ["Whether it beats the alternative", "whether it beats the alternative", "experimental-design", "comparative-testing", ["unmoderated-remote-testing", "usability-testing"]]
  ], "what they do, dev-ready prototype");
  tech("tech-a-live", "What do you need to hear from people?", "how people feel about a live product", { focus: A, approach: E }, null, [
    ["Whether they're loyal", "whether they're loyal", "net-promoter-score", "in-depth-interviews", ["survey-design", "csat-ces"]],
    ["Whether that experience was any good", "whether the experience was any good", "csat-ces", "in-depth-interviews", ["survey-design", "focus-groups"]],
    ["What to improve next", "what to improve next", "kano-model", "focus-groups", ["maxdiff", "diary-studies"]]
  ], "what they think, live product");
  tech("tech-b-live", "What do you need to see in the usage?", "how people use a live product", { focus: B, approach: E }, null, [
    ["Whether a change made the difference", "whether a change made the difference", "experimental-design", "usability-testing", ["product-analytics", "comparative-testing"]],
    ["Where people drop off", "where people drop off", "product-analytics", "usability-testing", ["eye-tracking", "heuristic-analysis"]],
    ["Whether they find it, use it, and keep it", "whether they find it, use it, and keep it", "adoption-studies", "diary-studies", ["product-analytics", "contextual-inquiry"], LS]
  ], "what they do, live product");

  tech("tech-b-explore", "Where would you see it happen?", "what people actually do before there's an idea", { focus: B, approach: G }, null, [
    ["On a normal day, in their own world", "what a normal day looks like", "survey-design", "ethnography", ["contextual-inquiry", "product-analytics"]],
    ["While they work through a task", "how they work through a task today", "survey-design", "contextual-inquiry", ["journey-mapping", "product-analytics"]],
    ["Spread over days or weeks", "what they do over days or weeks", "survey-design", "diary-studies", ["journey-mapping", "product-analytics"], LS]
  ], "what they do, before you know what to measure");
  tech("tech-c-gen", "What do you need to see and hear?", "what people do and how they feel about it before there's an idea", { focus: "both", approach: G }, null, [
    ["The whole path they take, and where it gets hard", "what path they take and where it gets hard", "survey-design", "journey-mapping", ["contextual-inquiry", "in-depth-interviews"]],
    ["A task, and what they think while they do it", "how they work through a task and what they think while they do it", "survey-design", "contextual-inquiry", ["journey-mapping", "in-depth-interviews"]],
    ["How it shifts over days or weeks", "how behavior and feelings shift over days or weeks", "survey-design", "diary-studies", ["in-depth-interviews", "product-analytics"], LS]
  ], "both, before an idea");
  tech("tech-c-idea", "What do you need to know about the idea?", "a bare idea and the behavior around it", { focus: "both", approach: E }, CS, [
    ["Whether the problem is real and the idea answers it", "whether the problem is real and the idea answers it", "survey-design", "contextual-inquiry", ["concept-validation", "product-analytics"]],
    ["Whether they say they want it, and whether they'd go for it", "whether they say they want it and whether they'd go for it", "experimental-design", "concept-validation", ["survey-design", "in-depth-interviews"], null, FAKE_DOOR]
  ], "both, just an idea");
  tech("tech-c-rough", "What are you looking for?", "how people use and react to a rough prototype", { focus: "both", approach: E }, CS, [
    ["Whether they can use it, and how it comes across", "whether they can use it and how it comes across", "unmoderated-remote-testing", "rapid-iterative-testing", ["five-second-test", "in-depth-interviews"]],
    ["Which version works better, and which they prefer", "which version works better and which one they prefer", "unmoderated-remote-testing", "comparative-testing", ["first-click-testing", "desirability-studies"]]
  ], "both, rough prototype");
  tech("tech-c-ready", "What are you looking for?", "how people use and react to a dev-ready prototype", { focus: "both", approach: E }, CS, [
    ["Whether they can get through it, and whether it felt easy", "whether they can get through it and whether it felt easy", "csat-ces", "usability-testing", ["unmoderated-remote-testing", "in-depth-interviews"]],
    ["Whether it beats the alternative, in use and in preference", "whether it beats the alternative in use and in preference", "unmoderated-remote-testing", "comparative-testing", ["usability-testing", "desirability-studies"]]
  ], "both, dev-ready prototype");
  tech("tech-c-live", "What do you need to see and hear?", "how people use and feel about a live product", { focus: "both", approach: E }, null, [
    ["Where they struggle, and how they feel about it", "where they struggle and how they feel about it", "product-analytics", "in-depth-interviews", ["usability-testing", "csat-ces"]],
    ["How the whole journey holds together", "how the whole journey holds together", "survey-design", "journey-mapping", ["product-analytics", "contextual-inquiry"]],
    ["How use and opinion change over time", "how use and opinion change over time", "adoption-studies", "diary-studies", ["survey-design", "product-analytics"], LS]
  ], "both, live product");

  add({ id: "time", area: "Time", q: "One snapshot, or change over time?", options: [
    { id: "snapshot", label: "One snapshot", method: "cross-sectional-studies", phrase: "keep it to one cross-sectional snapshot", next: "depth" },
    { id: "over-time", label: "Change over time", method: "longitudinal-studies", phrase: "repeat it with the same people as a longitudinal study", next: "depth" }
  ] });
  add({ id: "depth", area: "Analysis depth", q: "What does the analysis have to do?", options: [
    { id: "describe", label: "Show me the pattern", methods: ["descriptive-statistics"], note: "Counts, averages, and spread", next: null },
    { id: "infer", label: "Tell me if a difference is real", methods: ["inferential-statistics"],
      note: "Is it real or just noise, and how big is it? t-tests, ANOVA, chi-square, correlation, regression, confidence intervals, effect size", next: null },
    { id: "themes", label: "Make sense of what people said and did", methods: ["thematic-coding"], note: "Coding and clustering", next: null }
  ] });

  TOPO.methodsTree = { start: "unknown", nodes: nodes, glossary: {
    "Fidelity": "Fidelity means how finished the thing is, from a bare idea to a live product.",
    "Technique": "Technique means the actual methods. What you need to learn decides which ones I'd use."
  } };
})();
