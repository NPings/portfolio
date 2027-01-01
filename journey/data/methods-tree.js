/* Research Methods decision tree. One data structure: the interview (gimmicks/methods-interview.js) renders both the
   quiz and the full tree view from it, and nothing about the tree is hard-coded there.
   Method ids point into TOPO.methods (data/methods.js); the sentence uses each method's `say`.
   Node: { id, area, q, hint?, role?, branch?, options }. Option: { id, label, note?, side?, next, ... }. `next` is a node id, or null for a result.
   The questions come in this order: focus (attitudinal or behavioral), approach (generative or evaluative), design shape, main study
   (only for an embedded design), then starting point (generative) or fidelity (evaluative), technique, time and analysis depth.
   Option `side` ("a" attitudinal, "b" behavioral, "c" both): the side that answer picks. It is set on the focus options.
   `next` may also be a map from side to node id, like { a: "start-a", b: "start-b", c: "start-c" }. The entry for the `side` of the
   answer already given on this path is used. A map with no entry for that side is treated like an unknown node.
   `role`: "fidelity" or "technique", the key a design option's `reword` uses to change the node's question.
   `branch`: short label (for example "what they think") that tells apart forks reached from several parents. Only the full tree shows it.
   TOPO.methodsTree also carries `glossary`: area name -> one-sentence meaning, shown under that area's questions and in the full tree
   (in the order the keys are written), and `contexts`: context id -> the phrase the full tree uses for it ("If you start from a number").
   Design options carry `design` (a method id) and `strand` (a sentence template with {design}, {quant}, {qual}).
   They may also carry `frame` (template with {about}, replaces "where I need to know {about}"), `reword` (role -> question text
   that replaces the node's `q`) and `timePhrases` (method id -> phrase that replaces the default time phrase).
   A `strand` on a later option wins over the one on the design option.
   A design option may carry `effect`: a sentence on whether the design changes the methods or only the order and weight.
   It shows under "Design" in the result and under the option in the full tree.
   Any option may carry `as`: method id -> { say, name }, how that method reads for that option only (sentence and buttons).
   Any option may carry `ctx`: a string. The contexts of a path are the `ctx` of all its chosen options ("explain", "explore", "greenfield").
   Any option may carry `cautions`: method id -> one sentence. It shows in the result ("Before I'd run it") only when that method
   is among the picks. Two cautions for the same method both show.
   Technique nodes carry `study` and `cell` (the focus and approach the option's own picks have), and their options carry
   `about`, `quant`, `qual` and `supplements` (and optionally `as`, `cautions`). A technique node or option may preset `time` (a method id);
   then `next` is "depth" and the time question is skipped.
   A technique option may carry `variants`: an ordered array of { when: [ctx, ...], quant?, qual?, supplements?, as?, cautions?, effect? }.
   The FIRST variant whose `when` are all among the path's contexts wins. Its fields replace the option's own. `quant`, `qual` and
   `supplements` fall back to the option's; `as` and `cautions` do not (a matching variant without them has none).
   A variant may carry `effect`: a sentence shown under "Design" in the result INSTEAD of the design option's effect (no fallback
   from the variant; a variant without one leaves the design option's effect showing), and under that variant's rows in the full tree.
   Used where the design doesn't change the methods (SAME).
   resolve(option, ctxs) in the interview returns that effective option. Label, about, time and next always stay the option's.
   So a variant can cross the cell: an `explain` variant may pick a method from the other side, and a variant can swap the numbers method.
   (The tech() helper below reads the `explain` variant from a compact last-row element.)
   `qualFirst` lists the qualitative lead first in the result.
   Depth options may carry `lean`: a template with {depth} and {quant} that replaces the plain method name in the analysis phrase.
   Time options carry `method` and `phrase`; depth options carry `methods` and `note`. */
window.TOPO = window.TOPO || {};
(function () {
  var nodes = {};
  function add(n) { nodes[n.id] = n; }

  // Where a path goes after an answer depends on the side (a, b, c) chosen at the focus question.
  function toSide(prefix) { return { a: prefix + "-a", b: prefix + "-b", c: prefix + "-c" }; }
  var BRANCH = { a: "what they think", b: "what they do", c: "both" };

  add({ id: "focus", area: "Attitudinal or behavioral", q: "Are you after what people think, or what they do?", options: [
    { id: "attitudinal", label: "What they think and feel", side: "a", next: "approach" },
    { id: "behavioral", label: "What they actually do", side: "b", next: "approach" },
    { id: "both", label: "Both, and how they connect", note: "Some methods cover both, like contextual inquiry and diary studies", side: "c", next: "approach" }
  ] });

  add({ id: "approach", area: "Generative or evaluative", q: "Are you coming up with an idea, or checking one?", options: [
    { id: "generative", label: "Coming up with one", note: "Or working out what to measure in the first place", next: "shape-gen" },
    { id: "evaluative", label: "Checking one", note: "An idea, a prototype, something live, or a number I need to explain", next: "shape-eval" }
  ] });

  // The design options, shared by the two "Design shape" questions. Only label, note and next differ between them.
  function sameMethods(own, others) {
    return own + " changes the order and the weight, not the methods. With the same answers, I'd pick the same ones for " + others + ".";
  }
  var SHAPE = {
    "why-number": { design: "explanatory-sequential", ctx: "explain",
      strand: "{design}, starting with the number from {quant}, then {qual} with people from that same group to explain it",
      frame: "where I have a number on {about} and need to know why",
      effect: "Starting from a number changes the methods. Everything after the number is there to explain it, not to count again.",
      reword: { fidelity: "How real is the thing your number is about?", technique: "What is your number about?" } },
    "what-to-measure": { design: "exploratory-sequential", ctx: "explore",
      strand: "{design}, with {qual} first, then {quant} built from what I learn to test it at scale",
      frame: "where I don't know what to measure yet and need to learn {about}", qualFirst: true,
      effect: "Not knowing what to measure changes the methods. I talk to people and watch first, so the lead numbers method has to be one I can build from what I learn." },
    "two-reads": { design: "convergent-design",
      strand: "{design}, with {quant} and {qual} side by side", effect: sameMethods("A convergent design", "an embedded or multiphase design") },
    "side-question": { design: "embedded-design", effect: sameMethods("An embedded design", "a convergent or multiphase design") },
    "program": { design: "multiphase-design",
      strand: "{design}, with {qual} and {quant} as connected studies toward one goal", effect: sameMethods("A multiphase design", "a convergent or embedded design"),
      timePhrases: { "cross-sectional-studies": "keep each study to its own cross-sectional snapshot" } }
  };
  function shapeOpt(id, label, note, next) {
    var o = { id: id, label: label }, src = SHAPE[id], k;
    if (note) o.note = note;
    for (k in src) o[k] = src[k];
    o.next = next;
    return o;
  }
  var TWO_READS = "None yet, but I know what I want to ask";
  var TWO_READS_NOTE = "I'd collect numbers and conversations at the same time, then see if they agree";
  var SIDE_QUESTION = "One big study, and a small extra question to add to it";
  var SIDE_QUESTION_NOTE = "Like a big survey where I also sit down with a few people";
  var PROGRAM = "A string of studies that all feed one goal";
  var PROGRAM_NOTE = "Like a year of research, where each study builds on the last";
  function shapeNode(id, branch, first, to, core) {
    add({ id: id, area: "Design shape", branch: branch, q: "What research do you have so far?", options: [
      first,
      shapeOpt("two-reads", TWO_READS, TWO_READS_NOTE, to),
      shapeOpt("side-question", SIDE_QUESTION, SIDE_QUESTION_NOTE, core),
      shapeOpt("program", PROGRAM, PROGRAM_NOTE, to)
    ] });
  }
  shapeNode("shape-eval", "checking an idea",
    shapeOpt("why-number", "A number, and I need to know why it looks that way", null, toSide("fidelity")), toSide("fidelity"), "core-eval");
  shapeNode("shape-gen", "before an idea",
    shapeOpt("what-to-measure", "None yet, and I don't know what to measure", "I'd talk to people first, then build the numbers from what I hear", toSide("start")), toSide("start"), "core-gen");

  function coreNode(id, branch, prefix) {
    add({ id: id, area: "Main study", branch: branch, q: "Which one is the bigger study?", options: [
      { id: "mostly-numbers", label: "Mostly numbers", note: "The side question goes to conversations or observation", next: toSide(prefix),
        strand: "{design}, with {qual} nested inside {quant}" },
      { id: "mostly-stories", label: "Mostly conversations and observation", note: "The side question goes to something I can count", next: toSide(prefix),
        strand: "{design}, with {quant} nested inside {qual}", qualFirst: true,
        cautions: { "inferential-statistics": "The numbers are the small side of this study, so I'd check there are enough people before testing anything. If there aren't, I'd stick to descriptive statistics." } }
    ] });
  }
  coreNode("core-eval", "checking an idea", "fidelity");
  coreNode("core-gen", "before an idea", "start");

  ["a", "b", "c"].forEach(function (s) {
    add({ id: "start-" + s, area: "Starting point", branch: BRANCH[s], q: "Is there a live product to learn from?", options: [
      { id: "existing", label: "Yes, people use one today", note: "There's usage I can already measure", next: "tech-" + s + "-gen" },
      { id: "greenfield", label: "No, I'm starting from nothing", note: "There's no usage to measure, so the numbers have to come from asking", ctx: "greenfield", next: "tech-" + s + "-gen" }
    ] });
    add({ id: "fidelity-" + s, area: "Fidelity", role: "fidelity", branch: BRANCH[s], q: "How real is the thing you're checking?", options: [
      { id: "idea", label: "Just an idea", next: "tech-" + s + "-idea" },
      { id: "rough", label: "A rough prototype", next: "tech-" + s + "-rough" },
      { id: "ready", label: "A prototype that's ready for development", next: "tech-" + s + "-ready" },
      { id: "live", label: "A live product", next: "tech-" + s + "-live" }
    ] });
  });

  // rows: [label, about, quant, qual, [supp1, supp2], optionTime?, as?, explain?, cautions?, variants?]
  // explain: X(qual, supp1, supp2, cautions?), the compact `explain` variant (an evaluative row only; it keeps the row's `as`).
  // cautions: the option's own cautions. variants: more variants, already in full form (see W).
  // branch: the tree label for this fork, the focus and stage it belongs to.
  function tech(id, q, study, cell, nodeTime, rows, branch) {
    add({ id: id, area: "Technique", role: "technique", branch: branch, q: q, study: study, cell: cell, time: nodeTime || undefined,
      options: rows.map(function (r, i) {
        var t = r[5] || nodeTime, vs = [], o;
        o = { id: "o" + (i + 1), label: r[0], about: r[1], quant: r[2], qual: r[3], supplements: r[4],
          time: r[5] || undefined, as: r[6] || undefined, next: t ? "depth" : "time" };
        if (r[7]) {
          var x = { when: ["explain"], qual: r[7][0], supplements: [r[7][1], r[7][2]] };
          if (r[6]) x.as = r[6];
          if (r[7][3]) x.cautions = r[7][3];
          vs.push(x);
        }
        if (r[9]) vs = vs.concat(r[9]);
        if (vs.length) o.variants = vs;
        if (r[8]) o.cautions = r[8];
        return o;
      }) });
  }
  function X(qual, s1, s2, cautions) { return [qual, s1, s2, cautions]; }
  function W(when, fields) { fields.when = when; return fields; }
  // Only for the explore + greenfield variants, so it names the exploratory sequential design and no other.
  var SAME = "Nothing is live yet, so an exploratory sequential design doesn't change which methods I'd pick. It changes the order: conversations and observation come first, and I write the survey after, so it can ask about what I learned there.";
  var FAKE_DOOR = { "experimental-design": { say: "a fake-door test", name: "Experimental design (fake-door test)" } };
  var A = "attitudinal", B = "behavioral", G = "generative", E = "evaluative", CS = "cross-sectional-studies", LS = "longitudinal-studies";
  var PA_CAUTION = { "product-analytics": "Product analytics only works here if there's already a live product where the problem would show up. Without one, I'd ask about it in a survey." };
  var ET_CAUTION = { "eye-tracking": "Eye tracking often runs with a small group. That's fine for spotting patterns, but thin for testing whether a difference is real." };
  // A greenfield study has no usage to measure, so the survey can only ask about how people do it today.
  var GS = { "survey-design": { say: "a survey about how they do it today", name: "Survey design (how they do it today)" } };
  var GC = { "survey-design": "Nothing is live yet, and a survey can only ask about what I can already name. I'd keep it to how people do it today, and write the questions about needs after I've spent time with them." };

  tech("tech-a-gen", "What kind of direction do you need?", "what people think and feel before there's an idea", { focus: A, approach: G }, null, [
    ["What people need, and why", "what people need and why", "survey-design", "in-depth-interviews", ["generative-workshops", "persona-creation"], null, null, null, null, [
      W(["explore"], { supplements: ["generative-workshops", "maxdiff"] }),
      W(["greenfield"], { as: GS, cautions: GC })
    ]],
    ["What matters most to them", "what matters most to them", "maxdiff", "focus-groups", ["kano-model", "turf-analysis"], null, null, null, null, [
      W(["explore"], { supplements: ["in-depth-interviews", "generative-workshops"] }),
      W(["greenfield"], { quant: "survey-design", qual: "focus-groups", supplements: ["in-depth-interviews", "generative-workshops"],
        as: { "survey-design": { say: "an open-ended survey", name: "Survey design (open-ended)" } },
        cautions: { "survey-design": "MaxDiff, Kano, and TURF all need a list to choose from, and there isn't one yet. An open-ended survey lets people name what matters, and that becomes the list." } })
    ]],
    ["How they'd organize it", "how they'd organize it", "survey-design", "card-sorting", ["in-depth-interviews", "journey-mapping"], null, null, null, null, [
      W(["explore"], { supplements: ["in-depth-interviews", "generative-workshops"] }),
      W(["greenfield"], { as: GS, cautions: GC })
    ]]
  ], "what they think, before an idea");
  tech("tech-b-gen", "Where would you see it happen?", "what people actually do before there's an idea", { focus: B, approach: G }, null, [
    ["On a normal day, in their own world", "what a normal day looks like", "product-analytics", "ethnography", ["contextual-inquiry", "persona-creation"], null, null, null, null, [
      W(["explore", "greenfield"], { effect: SAME, quant: "survey-design", qual: "ethnography", supplements: ["contextual-inquiry", "persona-creation"] }),
      W(["explore"], { quant: "survey-design", qual: "ethnography", supplements: ["contextual-inquiry", "product-analytics"] }),
      W(["greenfield"], { quant: "survey-design", qual: "ethnography", supplements: ["contextual-inquiry", "persona-creation"], as: GS, cautions: GC })
    ]],
    ["While they work through a task", "how they work through a task today", "product-analytics", "contextual-inquiry", ["journey-mapping", "survey-design"], null, null, null, null, [
      W(["explore", "greenfield"], { effect: SAME, quant: "survey-design", qual: "contextual-inquiry", supplements: ["journey-mapping", "ethnography"] }),
      W(["explore"], { quant: "survey-design", qual: "contextual-inquiry", supplements: ["journey-mapping", "product-analytics"] }),
      W(["greenfield"], { quant: "survey-design", qual: "contextual-inquiry", supplements: ["journey-mapping", "ethnography"], as: GS, cautions: GC })
    ]],
    ["Spread over days or weeks", "what they do over days or weeks", "product-analytics", "diary-studies", ["survey-design", "journey-mapping"], LS, null, null, null, [
      W(["explore", "greenfield"], { effect: SAME, quant: "survey-design", qual: "diary-studies", supplements: ["journey-mapping", "contextual-inquiry"] }),
      W(["explore"], { quant: "survey-design", qual: "diary-studies", supplements: ["journey-mapping", "product-analytics"] }),
      W(["greenfield"], { quant: "survey-design", qual: "diary-studies", supplements: ["journey-mapping", "contextual-inquiry"], as: GS, cautions: GC })
    ]]
  ], "what they do, before an idea");
  tech("tech-a-idea", "What do you need to know about the idea?", "reactions to a bare idea", { focus: A, approach: E }, CS, [
    ["Whether the premise holds up", "whether the premise holds up", "survey-design", "concept-validation", ["focus-groups", "in-depth-interviews"], null, null, X("in-depth-interviews", "concept-validation", "focus-groups")],
    ["Which features earn their place", "which features earn their place", "kano-model", "in-depth-interviews", ["maxdiff", "turf-analysis"], null, null, X("in-depth-interviews", "focus-groups", "concept-validation")],
    ["What mix and price would work", "what mix and price would work", "conjoint-analysis", "in-depth-interviews", ["van-westendorp", "turf-analysis"], null, null, X("in-depth-interviews", "concept-validation", "focus-groups")]
  ], "what they think, just an idea");
  tech("tech-b-idea", "What do you need to know about the idea?", "behavior around a bare idea", { focus: B, approach: E }, CS, [
    ["Whether the problem is real today", "whether the problem is real today", "product-analytics", "contextual-inquiry", ["journey-mapping", "survey-design"], null, null, X("contextual-inquiry", "in-depth-interviews", "journey-mapping"), PA_CAUTION],
    ["Whether people would go for it", "whether people would go for it", "experimental-design", "contextual-inquiry", ["comparative-testing", "survey-design"], null, FAKE_DOOR, X("in-depth-interviews", "concept-validation", "contextual-inquiry")],
    ["Whether the structure makes sense", "whether the structure makes sense", "tree-testing", "rapid-iterative-testing", ["first-click-testing", "comparative-testing"], null, null, X("card-sorting", "in-depth-interviews", "rapid-iterative-testing")]
  ], "what they do, just an idea");
  tech("tech-a-rough", "What reaction are you looking for?", "reactions to a rough prototype", { focus: A, approach: E }, CS, [
    ["The first impression", "what the first impression is", "desirability-studies", "five-second-test", ["focus-groups", "survey-design"], null, null, X("in-depth-interviews", "five-second-test", "focus-groups")],
    ["Which version they prefer", "which version they prefer", "maxdiff", "comparative-testing", ["desirability-studies", "in-depth-interviews"], null, null, X("in-depth-interviews", "comparative-testing", "focus-groups")],
    ["Whether the labels make sense", "whether the labels make sense", "survey-design", "card-sorting", ["in-depth-interviews", "five-second-test"], null, null, X("in-depth-interviews", "card-sorting", "usability-testing")]
  ], "what they think, rough prototype");
  tech("tech-b-rough", "What behavior are you looking for?", "how people use a rough prototype", { focus: B, approach: E }, CS, [
    ["Whether they start in the right place", "whether they start in the right place", "unmoderated-remote-testing", "first-click-testing", ["tree-testing", "heuristic-analysis"], null, null, X("usability-testing", "card-sorting", "in-depth-interviews")],
    ["Where it breaks down", "where it breaks down", "unmoderated-remote-testing", "rapid-iterative-testing", ["usability-testing", "heuristic-analysis"], null, null, X("usability-testing", "in-depth-interviews", "heuristic-analysis")],
    ["Which version works better", "which version works better", "unmoderated-remote-testing", "comparative-testing", ["first-click-testing", "usability-testing"], null, null, X("usability-testing", "comparative-testing", "in-depth-interviews")]
  ], "what they do, rough prototype");
  tech("tech-a-ready", "What reaction are you looking for?", "reactions to a prototype that's ready for development", { focus: A, approach: E }, CS, [
    ["Whether it feels right", "whether it feels right", "desirability-studies", "in-depth-interviews", ["five-second-test", "survey-design"], null, null, X("in-depth-interviews", "focus-groups", "usability-testing")],
    ["Whether it felt easy", "whether it felt easy", "csat-ces", "in-depth-interviews", ["unmoderated-remote-testing", "comparative-testing"], null, null, X("usability-testing", "in-depth-interviews", "contextual-inquiry")],
    ["What they'd pay for it", "what they'd pay for it", "van-westendorp", "in-depth-interviews", ["conjoint-analysis", "focus-groups"], null, null, X("in-depth-interviews", "focus-groups", "concept-validation")]
  ], "what they think, ready for development");
  tech("tech-b-ready", "What behavior are you looking for?", "how people use a prototype that's ready for development", { focus: B, approach: E }, CS, [
    ["Whether they can get through it", "whether they can get through it", "unmoderated-remote-testing", "usability-testing", ["heuristic-analysis", "rapid-iterative-testing"], null, null, X("usability-testing", "in-depth-interviews", "heuristic-analysis")],
    ["What they notice and miss", "what they notice and miss", "eye-tracking", "usability-testing", ["first-click-testing", "heuristic-analysis"], null, null, X("in-depth-interviews", "usability-testing", "five-second-test", ET_CAUTION), ET_CAUTION],
    ["Whether it beats the alternative", "whether it beats the alternative", "experimental-design", "comparative-testing", ["unmoderated-remote-testing", "usability-testing"], null, null, X("usability-testing", "in-depth-interviews", "comparative-testing")]
  ], "what they do, ready for development");
  tech("tech-a-live", "What do you need to hear from people?", "how people feel about a live product", { focus: A, approach: E }, null, [
    ["Whether they're loyal", "whether they're loyal", "net-promoter-score", "in-depth-interviews", ["survey-design", "csat-ces"], null, null, X("in-depth-interviews", "contextual-inquiry", "journey-mapping")],
    ["Whether that experience was any good", "whether the experience was any good", "csat-ces", "in-depth-interviews", ["survey-design", "focus-groups"], null, null, X("in-depth-interviews", "usability-testing", "contextual-inquiry")],
    ["What to improve next", "what to improve next", "kano-model", "focus-groups", ["maxdiff", "diary-studies"], null, null, X("in-depth-interviews", "focus-groups", "contextual-inquiry")]
  ], "what they think, live product");
  tech("tech-b-live", "What do you need to see in the usage?", "how people use a live product", { focus: B, approach: E }, null, [
    ["Whether a change made the difference", "whether a change made the difference", "experimental-design", "usability-testing", ["product-analytics", "comparative-testing"], null, null, X("in-depth-interviews", "usability-testing", "contextual-inquiry")],
    ["Where people drop off", "where people drop off", "product-analytics", "usability-testing", ["eye-tracking", "heuristic-analysis"], null, null, X("usability-testing", "in-depth-interviews", "contextual-inquiry")],
    ["Whether they find it, use it, and keep it", "whether they find it, use it, and keep it", "adoption-studies", "diary-studies", ["product-analytics", "contextual-inquiry"], LS, null, X("in-depth-interviews", "diary-studies", "contextual-inquiry")]
  ], "what they do, live product");

  tech("tech-c-gen", "What do you need to see and hear?", "what people do and how they feel about it before there's an idea", { focus: "both", approach: G }, null, [
    ["The whole path they take, and where it gets hard", "what path they take and where it gets hard", "survey-design", "journey-mapping", ["product-analytics", "in-depth-interviews"], null, null, null, null, [
      W(["explore", "greenfield"], { effect: SAME, quant: "survey-design", qual: "journey-mapping", supplements: ["contextual-inquiry", "in-depth-interviews"] }),
      W(["explore"], { supplements: ["contextual-inquiry", "in-depth-interviews"] }),
      W(["greenfield"], { supplements: ["contextual-inquiry", "in-depth-interviews"], as: GS, cautions: GC })
    ]],
    ["A task, and what they think while they do it", "how they work through a task and what they think while they do it", "product-analytics", "contextual-inquiry", ["journey-mapping", "in-depth-interviews"], null, null, null, null, [
      W(["explore", "greenfield"], { effect: SAME, quant: "survey-design", qual: "contextual-inquiry", supplements: ["journey-mapping", "in-depth-interviews"] }),
      W(["explore"], { quant: "survey-design", qual: "contextual-inquiry", supplements: ["journey-mapping", "in-depth-interviews"] }),
      W(["greenfield"], { quant: "survey-design", qual: "contextual-inquiry", supplements: ["journey-mapping", "in-depth-interviews"], as: GS, cautions: GC })
    ]],
    ["How it shifts over days or weeks", "how behavior and feelings shift over days or weeks", "product-analytics", "diary-studies", ["in-depth-interviews", "survey-design"], LS, null, null, null, [
      W(["explore", "greenfield"], { effect: SAME, quant: "survey-design", qual: "diary-studies", supplements: ["in-depth-interviews", "journey-mapping"] }),
      W(["explore"], { quant: "survey-design", qual: "diary-studies", supplements: ["in-depth-interviews", "product-analytics"] }),
      W(["greenfield"], { quant: "survey-design", qual: "diary-studies", supplements: ["in-depth-interviews", "journey-mapping"], as: GS, cautions: GC })
    ]]
  ], "both, before an idea");
  tech("tech-c-idea", "What do you need to know about the idea?", "a bare idea and the behavior around it", { focus: "both", approach: E }, CS, [
    ["Whether the problem is real and the idea answers it", "whether the problem is real and the idea answers it", "survey-design", "contextual-inquiry", ["concept-validation", "product-analytics"], null, null, X("contextual-inquiry", "in-depth-interviews", "concept-validation"), PA_CAUTION],
    ["Whether they say they want it, and whether they'd go for it", "whether they say they want it and whether they'd go for it", "experimental-design", "concept-validation", ["survey-design", "in-depth-interviews"], null, FAKE_DOOR, X("in-depth-interviews", "concept-validation", "contextual-inquiry")]
  ], "both, just an idea");
  tech("tech-c-rough", "What are you looking for?", "how people use and react to a rough prototype", { focus: "both", approach: E }, CS, [
    ["Whether they can use it, and how it comes across", "whether they can use it and how it comes across", "unmoderated-remote-testing", "rapid-iterative-testing", ["five-second-test", "in-depth-interviews"], null, null, X("usability-testing", "in-depth-interviews", "five-second-test")],
    ["Which version works better, and which they prefer", "which version works better and which one they prefer", "unmoderated-remote-testing", "comparative-testing", ["first-click-testing", "desirability-studies"], null, null, X("usability-testing", "in-depth-interviews", "comparative-testing")]
  ], "both, rough prototype");
  tech("tech-c-ready", "What are you looking for?", "how people use and react to a prototype that's ready for development", { focus: "both", approach: E }, CS, [
    ["Whether they can get through it, and whether it felt easy", "whether they can get through it and whether it felt easy", "csat-ces", "usability-testing", ["unmoderated-remote-testing", "in-depth-interviews"], null, null, X("usability-testing", "in-depth-interviews", "contextual-inquiry")],
    ["Whether it beats the alternative, in use and in preference", "whether it beats the alternative in use and in preference", "unmoderated-remote-testing", "comparative-testing", ["usability-testing", "desirability-studies"], null, null, X("usability-testing", "in-depth-interviews", "comparative-testing")]
  ], "both, ready for development");
  tech("tech-c-live", "What do you need to see and hear?", "how people use and feel about a live product", { focus: "both", approach: E }, null, [
    ["Where they struggle, and how they feel about it", "where they struggle and how they feel about it", "product-analytics", "in-depth-interviews", ["usability-testing", "csat-ces"], null, null, X("in-depth-interviews", "usability-testing", "contextual-inquiry")],
    ["How the whole journey holds together", "how the whole journey holds together", "survey-design", "journey-mapping", ["product-analytics", "contextual-inquiry"], null, null, X("journey-mapping", "in-depth-interviews", "contextual-inquiry")],
    ["How use and opinion change over time", "how use and opinion change over time", "adoption-studies", "diary-studies", ["survey-design", "product-analytics"], LS, null, X("in-depth-interviews", "diary-studies", "contextual-inquiry")]
  ], "both, live product");

  add({ id: "time", area: "Time", q: "One snapshot, or change over time?", options: [
    { id: "snapshot", label: "One snapshot", method: "cross-sectional-studies", phrase: "keep it to one cross-sectional snapshot", next: "depth" },
    { id: "over-time", label: "Change over time", method: "longitudinal-studies", phrase: "repeat it with the same people as a longitudinal study", next: "depth" }
  ] });
  add({ id: "depth", area: "Analysis depth", q: "What does the analysis have to do?", options: [
    { id: "describe", label: "Show me the pattern", methods: ["descriptive-statistics"], note: "Counts, averages, and spread", next: null },
    { id: "infer", label: "Tell me if a difference is real", methods: ["inferential-statistics"],
      note: "Is it real or just noise, and how big is it? A t-test compares the averages of two groups, and ANOVA does the same for three or more. Chi-square compares counts, like how many people in each group said yes. Correlation shows whether two things move together. Regression estimates how much one changes when the other does. A confidence interval is a range around the answer, and a narrow one means it's more precise. Effect size is how big the difference is. It needs enough people, so not a handful of interviews.",
      lean: "{depth} for the numbers from {quant}",
      cautions: { "inferential-statistics": "These tests need enough people to tell a real difference from noise. I'd run them on the numbers from the lead method, never on a handful of interviews or sessions." },
      next: null },
    { id: "themes", label: "Make sense of what people said and did", methods: ["thematic-coding"], note: "Coding and clustering", next: null }
  ] });

  TOPO.methodsTree = { start: "focus", nodes: nodes,
    contexts: { explain: "you start from a number", explore: "you don't know what to measure yet", greenfield: "nothing is live yet" },
    glossary: {
    "Attitudinal or behavioral": "Attitudinal means what people think and feel. Behavioral means what they actually do. The two don't always match.",
    "Generative or evaluative": "Generative means looking for an idea. Evaluative means checking one you already have.",
    "Design shape": "Design shape means how the numbers and the conversations fit together. It always sets the order and the weight. It only changes the methods when one side depends on the other: when you start from a number, or don't know what to measure yet.",
    "Main study": "Main study means the side that carries the most weight. The other one sits inside it and answers a smaller question.",
    "Starting point": "Starting point means what's there to learn from before any research. With a live product I can read real usage. Without one, I can't.",
    "Fidelity": "Fidelity means how finished the thing is, from a bare idea to a live product.",
    "Technique": "Technique means the actual methods. What you need to learn decides which ones I'd use.",
    "Time": "Time means whether I measure once, or come back to see what changed.",
    "Analysis depth": "Analysis depth means how far I push the data, from describing it to testing it."
  } };
})();
