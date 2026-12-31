/* Research Methods decision tree. One data structure: the interview (gimmicks/methods-interview.js) renders both the
   quiz and the full tree view from it, and nothing about the tree is hard-coded there.
   Method ids point into TOPO.methods (data/methods.js); the sentence uses each method's `say`.
   Node: { id, area, q, hint?, options }. Option: { id, label, note?, next, ... }. `next` is a node id, or null for a result.
   Design options carry `design` (a method id) and `strand` (a sentence template).
   Technique nodes carry `study` and `cell` (the focus and approach every pick there must have), and their options carry
   `about`, `quant`, `qual` and `supplements`. A technique node or option may preset `time` (a method id); then `next` is
   "depth" and the time question is skipped.
   Time options carry `method` and `phrase`; depth options carry `methods` and `note`. */
window.TOPO = window.TOPO || {};
(function () {
  var nodes = {};
  function add(n) { nodes[n.id] = n; }

  add({ id: "unknown", area: "Design shape", q: "What do you not know yet?", options: [
    { id: "why-number", label: "Why a number looks the way it does", design: "explanatory-sequential", next: "focus",
      strand: "{design}, with {quant} first and {qual} to explain it" },
    { id: "what-to-measure", label: "What I should even be measuring", design: "exploratory-sequential", next: "focus",
      strand: "{design}, with {qual} first and {quant} to test it at scale" },
    { id: "two-reads", label: "Whether two independent reads agree", design: "convergent-design", next: "focus",
      strand: "{design}, with {quant} and {qual} side by side" },
    { id: "side-question", label: "A side question inside a bigger study", design: "embedded-design", next: "focus",
      strand: "{design}, with {qual} nested inside {quant}" },
    { id: "program", label: "How it plays out across a whole program", design: "multiphase-design", next: "focus",
      strand: "{design}, with {qual} and {quant} as connected studies toward one goal" }
  ] });

  add({ id: "focus", area: "Attitudinal or behavioral", q: "Are you after what people think, or what they do?", options: [
    { id: "attitudinal", label: "What they think and feel", next: "approach-a" },
    { id: "behavioral", label: "What they actually do", next: "approach-b" }
  ] });

  ["a", "b"].forEach(function (s) {
    add({ id: "approach-" + s, area: "Generative or evaluative", q: "Are you coming up with an idea, or checking one?", options: [
      { id: "generative", label: "Coming up with one", next: "tech-" + s + "-gen" },
      { id: "evaluative", label: "Checking one", next: "fidelity-" + s }
    ] });
    add({ id: "fidelity-" + s, area: "Fidelity", q: "How real is the thing you're checking?", options: [
      { id: "idea", label: "Just an idea", next: "tech-" + s + "-idea" },
      { id: "rough", label: "A rough prototype", next: "tech-" + s + "-rough" },
      { id: "ready", label: "A prototype that's ready for dev", next: "tech-" + s + "-ready" },
      { id: "live", label: "A live product", next: "tech-" + s + "-live" }
    ] });
  });

  // rows: [label, about, quant, qual, [supp1, supp2], optionTime?]
  function tech(id, q, study, cell, nodeTime, rows) {
    add({ id: id, area: "Technique", q: q, study: study, cell: cell, time: nodeTime || undefined,
      options: rows.map(function (r, i) {
        var t = r[5] || nodeTime;
        return { id: "o" + (i + 1), label: r[0], about: r[1], quant: r[2], qual: r[3], supplements: r[4],
          time: r[5] || undefined, next: t ? "depth" : "time" };
      }) });
  }
  var A = "attitudinal", B = "behavioral", G = "generative", E = "evaluative", CS = "cross-sectional-studies", LS = "longitudinal-studies";

  tech("tech-a-gen", "What kind of direction do you need?", "what people think and feel before there's an idea", { focus: A, approach: G }, null, [
    ["What people need, and why", "what people need and why", "survey-design", "in-depth-interviews", ["generative-workshops", "persona-creation"]],
    ["What matters most to them", "what matters most to them", "maxdiff", "focus-groups", ["kano-model", "turf-analysis"]],
    ["How they'd organize it", "how they'd organize it", "survey-design", "card-sorting", ["in-depth-interviews", "journey-mapping"]]
  ]);
  tech("tech-b-gen", "Where would you see it happen?", "what people actually do before there's an idea", { focus: B, approach: G }, null, [
    ["On a normal day, in their own world", "what a normal day looks like", "product-analytics", "ethnography", ["contextual-inquiry", "persona-creation"]],
    ["While they work through a task", "how they work through a task today", "survey-design", "contextual-inquiry", ["journey-mapping", "product-analytics"]],
    ["Spread over days or weeks", "what they do over days or weeks", "product-analytics", "diary-studies", ["survey-design", "journey-mapping"], LS]
  ]);
  tech("tech-a-idea", "What do you need to know about the idea?", "reactions to a bare idea", { focus: A, approach: E }, CS, [
    ["Whether the premise holds up", "whether the premise holds up", "survey-design", "concept-validation", ["focus-groups", "in-depth-interviews"]],
    ["Which features earn their place", "which features earn their place", "kano-model", "in-depth-interviews", ["maxdiff", "turf-analysis"]],
    ["What mix and price would work", "what mix and price would work", "conjoint-analysis", "in-depth-interviews", ["van-westendorp", "turf-analysis"]]
  ]);
  tech("tech-b-idea", "What do you need to know about the idea?", "behavior around a bare idea", { focus: B, approach: E }, CS, [
    ["Whether the problem is real today", "whether the problem is real today", "product-analytics", "contextual-inquiry", ["journey-mapping", "survey-design"]],
    ["Whether people would go for it", "whether people would go for it", "experimental-design", "contextual-inquiry", ["comparative-testing", "survey-design"]],
    ["Whether the structure makes sense", "whether the structure makes sense", "tree-testing", "rapid-iterative-testing", ["first-click-testing", "comparative-testing"]]
  ]);
  tech("tech-a-rough", "What reaction are you looking for?", "reactions to a rough prototype", { focus: A, approach: E }, CS, [
    ["The first impression", "what the first impression is", "desirability-studies", "five-second-test", ["focus-groups", "survey-design"]],
    ["Which version they prefer", "which version they prefer", "maxdiff", "comparative-testing", ["desirability-studies", "in-depth-interviews"]],
    ["Whether the labels make sense", "whether the labels make sense", "survey-design", "card-sorting", ["in-depth-interviews", "five-second-test"]]
  ]);
  tech("tech-b-rough", "What behavior are you looking for?", "how people use a rough prototype", { focus: B, approach: E }, CS, [
    ["Whether they start in the right place", "whether they start in the right place", "unmoderated-remote-testing", "first-click-testing", ["tree-testing", "heuristic-analysis"]],
    ["Where it breaks down", "where it breaks down", "unmoderated-remote-testing", "rapid-iterative-testing", ["usability-testing", "heuristic-analysis"]],
    ["Which version works better", "which version works better", "unmoderated-remote-testing", "comparative-testing", ["first-click-testing", "usability-testing"]]
  ]);
  tech("tech-a-ready", "What reaction are you looking for?", "reactions to a dev-ready prototype", { focus: A, approach: E }, CS, [
    ["Whether it feels right", "whether it feels right", "desirability-studies", "in-depth-interviews", ["five-second-test", "survey-design"]],
    ["Whether it felt easy", "whether it felt easy", "csat-ces", "in-depth-interviews", ["unmoderated-remote-testing", "comparative-testing"]],
    ["What they'd pay for it", "what they'd pay for it", "van-westendorp", "in-depth-interviews", ["conjoint-analysis", "focus-groups"]]
  ]);
  tech("tech-b-ready", "What behavior are you looking for?", "how people use a dev-ready prototype", { focus: B, approach: E }, CS, [
    ["Whether they can get through it", "whether they can get through it", "unmoderated-remote-testing", "usability-testing", ["heuristic-analysis", "rapid-iterative-testing"]],
    ["What they notice and miss", "what they notice and miss", "eye-tracking", "usability-testing", ["first-click-testing", "heuristic-analysis"]],
    ["Whether it beats the alternative", "whether it beats the alternative", "experimental-design", "comparative-testing", ["unmoderated-remote-testing", "usability-testing"]]
  ]);
  tech("tech-a-live", "What do you need to hear from people?", "how people feel about a live product", { focus: A, approach: E }, null, [
    ["Whether they're loyal", "whether they're loyal", "net-promoter-score", "in-depth-interviews", ["survey-design", "csat-ces"]],
    ["Whether that experience was any good", "whether the experience was any good", "csat-ces", "in-depth-interviews", ["survey-design", "focus-groups"]],
    ["What to improve next", "what to improve next", "kano-model", "focus-groups", ["maxdiff", "diary-studies"]]
  ]);
  tech("tech-b-live", "What do you need to see in the usage?", "how people use a live product", { focus: B, approach: E }, null, [
    ["Whether a change made the difference", "whether a change made the difference", "experimental-design", "usability-testing", ["product-analytics", "comparative-testing"]],
    ["Where people drop off", "where people drop off", "product-analytics", "usability-testing", ["eye-tracking", "heuristic-analysis"]],
    ["Whether they find it, use it, and keep it", "whether they find it, use it, and keep it", "adoption-studies", "diary-studies", ["product-analytics", "contextual-inquiry"], LS]
  ]);

  add({ id: "time", area: "Time", q: "One snapshot, or change over time?", options: [
    { id: "snapshot", label: "One snapshot", method: "cross-sectional-studies", phrase: "keep it to one cross-sectional snapshot", next: "depth" },
    { id: "over-time", label: "Change over time", method: "longitudinal-studies", phrase: "repeat it with the same people as a longitudinal study", next: "depth" }
  ] });
  add({ id: "depth", area: "Analysis depth", q: "What does the analysis have to do?", options: [
    { id: "describe", label: "Show me the pattern", methods: ["descriptive-statistics"], note: "Counts, averages, and spread", next: null },
    { id: "infer", label: "Tell me if a difference is real", methods: ["inferential-statistics", "statistical-analysis"],
      note: "t-tests, ANOVA, chi-square, correlation, regression, confidence intervals, effect size", next: null },
    { id: "themes", label: "Make sense of what people said and did", methods: ["thematic-coding"], note: "Coding and clustering", next: null }
  ] });

  TOPO.methodsTree = { start: "unknown", nodes: nodes };
})();
