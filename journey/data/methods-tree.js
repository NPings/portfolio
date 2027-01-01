/* Research Methods interview data: the decision rules behind the fill-in-the-blank statement. The interview
   (gimmicks/methods-interview.js) draws the statement from TOPO.methodsTree.blanks and feeds the blanks' answers to the nodes below;
   nothing about the blanks or the rules is hard-coded there.
   Method ids point into TOPO.methods (data/methods.js); the recommendation uses each method's `say` (for the analysis lines) and its name.
   Blank: { id, lead, ask, hint, multi?, joiner?, options?, rules?, conditional?, perNode?, realSide? }, in statement order.
   `lead` is the text before the blank, `ask` the placeholder in an empty blank, `hint` the line in its open panel.
   A multi blank lets the visitor pick several options; the values read in option order, joined with `joiner` (default " and ").
   A blank with `options` carries its own ({ id, label, note?, exclusive? }; picking an `exclusive` one clears the others and the
   other way round). Any other blank takes its options from the node it answers, as found by walking the tree.
   `rules` (multi blanks) turn the picked values into one option id of the node: the first rule whose `all` values are all picked wins,
   and a rule without `all` always matches.
   `conditional`: shown only when the walk reaches a node it answers. `perNode`: the same option id means different things at
   different nodes, so the answer is kept with its node id and dropped when another node asks. `realSide`: the options depend on the
   side picked at the focus blank, so it is only ready once that is known.
   Node: { id, blank, options }. `blank` is the id of the blank that answers the node. The walk starts at `start`, asks each node's
   blank for its answer, and stops at the first node with none. A walk that reaches a null `next` is complete. That strict walk decides
   completeness and the picks. The blanks (which show, their options, whether technique is ready) use a lenient walk that also passes
   through an unanswered node whose options all have an equal `next` (same string, both null, or maps with equal entries), since its
   answer can't change what comes after it. Such a node still counts as missing, so the recommendation waits for it.
   Option: { id, label?, note?, side?, next, ... }. `next` is a node id, or null for the end. `label` and `note` are the option's text in
   its blank (a technique option's text is its `about`).
   The nodes come in this order: focus (attitudinal or behavioral), approach (generative or evaluative), where we are starting from,
   main study (only for an embedded design), then starting point (generative), fidelity (evaluative) or nothing (something just went live),
   technique, and time. The generative `start-*` nodes and the evaluative `data-*-idea` nodes (after "just an idea") both ask the `have`
   blank: "existing" when live user data is among what we have, else "greenfield" (ctx "greenfield"). The other evaluative stages don't ask. Analysis is never asked. It is inferred (see `analysis` below).
   Option `side` ("a" attitudinal, "b" behavioral, "c" both): the side that answer picks. It is set on the focus options.
   `next` may also be a map from side to node id, like { a: "start-a", b: "start-b", c: "start-c" }. The entry for the `side` of the
   answer already given on this path is used. A map with no entry for that side is treated like an unknown node.
   Design options carry `design` (a method id), `head` (the design's name as the headline of the result, and the text of its
   method button) and `why` (one line under the headline), and usually `steps`: the rows of the readout, in order, each
   { label, use, note? }. `use` is ["quant"], ["qual"] or ["quant", "qual"]: which of the lead methods the row shows. `note` is a short
   phrase after the buttons. `steps` on a later option wins over the one on the design option (the embedded design gets its steps
   from the output answer).
   They may also carry `timePhrases` (method id -> phrase that replaces the default time phrase).
   A design option may carry `effect`: a sentence on whether the design changes the methods or only the order and weight.
   It shows under "Why I'd pick these" in the result, after "The design.".
   Any option may carry `as`: method id -> { say, name }, how that method reads for that option only (`say` mid-sentence, `name` on buttons).
   Any option may carry `ctx`: a string. The contexts of a path are the `ctx` of all its chosen options ("explain", "explore", "greenfield").
   Any option may carry `cautions`: method id -> one sentence. It shows in the result ("Before I'd run it") only when that method
   is among the picks. Two cautions for the same method both show.
   An option's `cautions` entry may be null, but only inside a variant (see below): it means "no longer relevant" and removes that caution.
   Any option may carry `analysis`: "describe", which makes the path use TOPO.methodsTree.analysis.describe instead of `full`.
   Technique nodes carry `cell` (the focus and approach the option's own picks have), and their options carry
   `about`, `quant`, `qual` and `supplements` (and optionally `as`, `cautions`). A technique node or option may preset `time` (a method id);
   then `next` is null and the time question is skipped.
   TOPO.methodsTree.haveNotes: extra lines under "Before I'd run it", judged from what existing data the visitor has (the `have` blank)
   and the picks. Each { text, first?, has?, lacks?, method? }: it shows when every condition it names holds. `has` and
   `lacks` are `have` option ids and `method` must be among the picks. A `first` note goes ahead of the cautions, the rest after them.
   A technique option may carry `variants`: an ordered array of { when: [ctx, ...], quant?, qual?, supplements?, as?, cautions?, effect? }.
   Among the variants whose `when` are all among the path's contexts, the one with the MOST contexts in `when` wins; a tie goes to the
   first listed. So the listing order never hides a more specific variant. The winner's fields replace the option's own. `quant`, `qual`
   and `supplements` fall back to the option's; `as` and `effect` are NOT inherited (a winner without them has none).
   `cautions` ARE inherited. The effective cautions start from the option's own, then every other matching variant's, then the winner's.
   For each method id the winner's entry is used, else the most specific other matching variant's (tie: the first listed), else the
   option's own. An entry set to null in a more specific one removes that caution. Nulls never reach the result, and if nothing is
   left there are no cautions. The data is never changed.
   A variant may carry `effect`: a sentence shown under "The design." in the result INSTEAD of the design option's effect (no fallback
   from the variant; a variant without one leaves the design option's effect showing). Used where the design doesn't change the methods (SAME).
   resolve(option, ctxs) in the interview returns that effective option. Label, about, time and next always stay the option's.
   So a variant can cross the cell: an `explain` variant may pick a method from the other side, and a variant can swap the numbers method.
   (The tech() helper below reads the `explain` variant from a compact row element.)
   `qualFirst` lists the qualitative lead first in the result.
   Time options carry `method` and `phrase`.
   TOPO.methodsTree.analysis: key ("full" or "describe") -> { methods, uses, note, caution? }. `methods` are method ids, `uses` maps each of them to
   the line shown after its button, where {quant} is the lead numbers method (its `say`, with the `as` wording), `note` is the gloss
   under "The analysis." in the result, and `caution` (optional) is a line added as the LAST item of "Before I'd run it" whenever that
   analysis is in use. A path uses `full` unless one of its chosen options carries `analysis: "describe"`. */
window.TOPO = window.TOPO || {};
(function () {
  var nodes = {};
  function add(n) { nodes[n.id] = n; }

  // Where a path goes after an answer depends on the side (a, b, c) chosen at the focus question.
  function toSide(prefix) { return { a: prefix + "-a", b: prefix + "-b", c: prefix + "-c" }; }

  // The focus blank has the options (attitudinal, behavioral, or both at once); these only say which side each one picks.
  add({ id: "focus", blank: "focus", options: [
    { id: "attitudinal", side: "a", next: "approach" },
    { id: "behavioral", side: "b", next: "approach" },
    { id: "both", side: "c", next: "approach" }
  ] });

  add({ id: "approach", blank: "approach", options: [
    { id: "generative", label: "what the problem is or what to do about it", note: "There's nothing to test yet", next: "shape-gen" },
    { id: "evaluative", label: "how well our solution fits", note: "An idea, a prototype, or something live, including when it isn't doing as well as we hoped", next: "shape-eval" }
  ] });

  // The design options, shared by the two situation nodes. Only label, note and next differ between them.
  function sameMethods(own, others) {
    return own + " changes the order and the weight, not the methods. With the same answers, I'd pick the same ones for " + others + ".";
  }
  var SHAPE = {
    "why-number": { design: "explanatory-sequential", ctx: "explain",
      head: "Explanatory sequential design", why: "We have a number. Now we need to know why.",
      steps: [{ label: "Start with", use: ["quant"] },
        { label: "Then", use: ["qual"], note: "with people from that same group, to explain it" }],
      effect: "A number can show that something's off, but not why. So everything after the number is there to explain it, not to count again. That changes which methods I'd pick." },
    "what-to-measure": { design: "exploratory-sequential", ctx: "explore",
      head: "Exploratory sequential design", why: "We don't know what to ask yet, so I talk to people and watch first.",
      steps: [{ label: "Start with", use: ["qual"] },
        { label: "Then", use: ["quant"], note: "built from what I learn, to test it at scale" }],
      qualFirst: true,
      effect: "The lead numbers method has to be one I can build from what I learn. That changes which methods I'd pick." },
    "two-reads": { design: "convergent-design",
      head: "Convergent design", why: "I'd collect numbers and conversations at the same time, then see if they agree.",
      steps: [{ label: "Side by side", use: ["quant", "qual"] }],
      effect: sameMethods("A convergent design", "an embedded or multiphase design") },
    "side-question": { design: "embedded-design",
      head: "Embedded design", why: "One main study carries the decision, and a smaller one fills in what it can't.",
      effect: sameMethods("An embedded design", "a convergent or multiphase design") },
    "program": { design: "multiphase-design",
      head: "Multiphase design", why: "Each study builds on the last one.",
      steps: [{ label: "Connected studies", use: ["quant", "qual"], note: "toward one goal" }],
      effect: sameMethods("A multiphase design", "a convergent or embedded design"),
      timePhrases: { "cross-sectional-studies": "keep each study to its own snapshot" } }
  };
  // src: the SHAPE entry the option takes its design data from (defaults to its own id).
  function shapeOpt(id, label, note, next, src) {
    var o = { id: id, label: label }, data = SHAPE[src || id], k;
    if (note) o.note = note;
    for (k in data) o[k] = data[k];
    o.next = next;
    return o;
  }
  var PROGRAM = "we're at the start of something big with a lot to figure out";
  var PROGRAM_NOTE = "Like a new product or a goal for the year, where each answer shapes the next question";
  var TWO_READS = "we're getting mixed signals and don't know what to believe";
  var SIDE_QUESTION_NOTE = "We want to find them before our customers do";
  add({ id: "shape-eval", blank: "situation", options: [
    shapeOpt("why-number", "something's off and we don't know why", "NPS is dropping, conversion is down, or cancellations are rising", toSide("fidelity")),
    shapeOpt("side-question", "we have something to launch and don't know if it has problems", SIDE_QUESTION_NOTE, "core-eval"),
    shapeOpt("just-out", "something just went live and we don't know how it's landing", "No alarms yet, but nobody can say if it's working", "core-live", "side-question"),
    shapeOpt("program", PROGRAM, PROGRAM_NOTE, toSide("fidelity")),
    shapeOpt("two-reads", TWO_READS, "Like the numbers looking fine while customers keep complaining", toSide("fidelity"))
  ] });
  add({ id: "shape-gen", blank: "situation", options: [
    shapeOpt("what-to-measure", "this is new to us and we don't know what to ask yet", "A new audience, a new market, or a problem nobody has looked into", toSide("start")),
    shapeOpt("side-question", "we know the problem but not what to do about it", "We need enough to pick a direction", "core-gen"),
    shapeOpt("program", PROGRAM, PROGRAM_NOTE, toSide("start")),
    shapeOpt("two-reads", TWO_READS, "Like sales saying one thing and support saying another", toSide("start"))
  ] });

  function coreNode(id, next) {
    add({ id: id, blank: "output", options: [
      { id: "mostly-numbers", label: "mostly numbers", note: "How many and how often, with a few conversations to explain them", next: next,
        steps: [{ label: "Main study", use: ["quant"] }, { label: "Nested inside it", use: ["qual"] }] },
      { id: "mostly-stories", label: "mostly stories", note: "What happened and why, with something we can count", next: next,
        steps: [{ label: "Main study", use: ["qual"] }, { label: "Nested inside it", use: ["quant"] }], qualFirst: true, analysis: "describe" }
    ] });
  }
  coreNode("core-eval", toSide("fidelity"));
  coreNode("core-gen", toSide("start"));
  // Something is already live, so the fidelity question is skipped.
  coreNode("core-live", { a: "tech-a-live", b: "tech-b-live", c: "tech-c-live" });

  ["a", "b", "c"].forEach(function (s) {
    // The have blank has the options; it answers "existing" when live user data is among them, else "greenfield" (see its `rules`).
    add({ id: "start-" + s, blank: "have", options: [
      { id: "existing", next: "tech-" + s + "-gen" },
      { id: "greenfield", ctx: "greenfield", next: "tech-" + s + "-gen" }
    ] });
    // The same question for an evaluative idea: without live data there is nothing to look at, and the caution says so.
    add({ id: "data-" + s + "-idea", blank: "have", options: [
      { id: "existing", next: "tech-" + s + "-idea" },
      { id: "greenfield", ctx: "greenfield", next: "tech-" + s + "-idea" }
    ] });
    add({ id: "fidelity-" + s, blank: "stage", options: [
      { id: "idea", label: "just an idea", next: "data-" + s + "-idea" },
      { id: "rough", label: "a rough prototype", next: "tech-" + s + "-rough" },
      { id: "ready", label: "a prototype that's ready for development", next: "tech-" + s + "-ready" },
      { id: "live", label: "a live product", next: "tech-" + s + "-live" }
    ] });
  });

  // rows: [about, quant, qual, [supp1, supp2], optionTime?, as?, explain?, cautions?, variants?]
  // about: the row's text in the technique blank.
  // explain: X(qual, supp1, supp2), the compact `explain` variant (an evaluative row only; it keeps the row's `as`).
  // cautions: the option's own cautions. variants: more variants, already in full form (see W).
  function tech(id, cell, nodeTime, rows) {
    add({ id: id, blank: "technique", cell: cell, time: nodeTime || undefined,
      options: rows.map(function (r, i) {
        var t = r[4] || nodeTime, vs = [], o;
        o = { id: "o" + (i + 1), about: r[0], quant: r[1], qual: r[2], supplements: r[3],
          time: r[4] || undefined, as: r[5] || undefined, next: t ? null : "time" };
        if (r[6]) {
          var x = { when: ["explain"], qual: r[6][0], supplements: [r[6][1], r[6][2]] };
          if (r[5]) x.as = r[5];
          vs.push(x);
        }
        if (r[8]) vs = vs.concat(r[8]);
        if (vs.length) o.variants = vs;
        if (r[7]) o.cautions = r[7];
        return o;
      }) });
  }
  function X(qual, s1, s2) { return [qual, s1, s2]; }
  function W(when, fields) { fields.when = when; return fields; }
  // Only for the explore + greenfield variants, so it names the exploratory sequential design and no other.
  var SAME = "There's no live user data yet, so an exploratory sequential design doesn't change which methods I'd pick. It changes the order: conversations and observation come first, and I write the survey after, so it can ask about what I learned there.";
  var FAKE_DOOR = { "experimental-design": { say: "a fake-door test", name: "Experimental design (fake-door test)" } };
  var A = "attitudinal", B = "behavioral", G = "generative", E = "evaluative", CS = "cross-sectional-studies", LS = "longitudinal-studies";
  var ET_CAUTION = { "eye-tracking": "Eye tracking often runs with a small group. That's fine for spotting patterns, but thin for testing whether a difference is real." };
  // A greenfield study has no usage to measure, so the survey can only ask about how people do it today.
  var GS = { "survey-design": { say: "a survey about how they do it today", name: "Survey design (how they do it today)" } };
  var GC = { "survey-design": "There's no live user data yet, and a survey can only ask about what I can already name. I'd keep it to how people do it today, and write the questions about needs after I've spent time with them." };
  // GC restated for explore + greenfield. There the survey comes second, so GC's "keep it to how people do it today" would
  // contradict the design. That is why GX is its own text and not inherited from GC.
  var GX = { "survey-design": "There's no live user data yet, and a survey can only ask about what I can already name. It can't ask about needs until I've spent time with people, so I'd write those questions after that. Before then, it could only cover how people do it today." };
  // An evaluative idea with no live data: nothing to look at in real usage, so the survey only reports what people say.
  var GE = { "survey-design": "There's no live user data yet, so I can't look for the problem in real usage. A survey tells me how often people say it happens, which isn't always how often it does." };

  tech("tech-a-gen", { focus: A, approach: G }, null, [
    ["what people need and why", "survey-design", "in-depth-interviews", ["generative-workshops", "persona-creation"], null, null, null, null, [
      W(["explore"], { supplements: ["generative-workshops", "maxdiff"] }),
      W(["greenfield"], { as: GS, cautions: GC }),
      W(["explore", "greenfield"], { supplements: ["generative-workshops", "maxdiff"], cautions: GX })
    ]],
    // Row 2 needs no explore + greenfield variant: explore wins the tie with MaxDiff, whose list comes from the conversations first,
    // and the greenfield caution is keyed to a survey that isn't picked.
    ["what matters most to them", "maxdiff", "focus-groups", ["kano-model", "turf-analysis"], null, null, null, null, [
      W(["explore"], { supplements: ["in-depth-interviews", "generative-workshops"] }),
      W(["greenfield"], { quant: "survey-design", qual: "focus-groups", supplements: ["in-depth-interviews", "generative-workshops"],
        as: { "survey-design": { say: "an open-ended survey", name: "Survey design (open-ended)" } },
        cautions: { "survey-design": "MaxDiff, Kano, and TURF all need a list to choose from, and there isn't one yet. An open-ended survey lets people name what matters, and that becomes the list." } })
    ]],
    ["how they'd organize it", "survey-design", "card-sorting", ["in-depth-interviews", "journey-mapping"], null, null, null, null, [
      W(["explore"], { supplements: ["in-depth-interviews", "generative-workshops"] }),
      W(["greenfield"], { as: GS, cautions: GC }),
      W(["explore", "greenfield"], { supplements: ["in-depth-interviews", "generative-workshops"], cautions: GX })
    ]]
  ]);
  tech("tech-b-gen", { focus: B, approach: G }, null, [
    ["what a normal day looks like", "product-analytics", "ethnography", ["contextual-inquiry", "persona-creation"], null, null, null, null, [
      W(["explore", "greenfield"], { effect: SAME, quant: "survey-design", qual: "ethnography", supplements: ["contextual-inquiry", "persona-creation"], cautions: GX }),
      W(["explore"], { quant: "survey-design", qual: "ethnography", supplements: ["contextual-inquiry", "product-analytics"] }),
      W(["greenfield"], { quant: "survey-design", qual: "ethnography", supplements: ["contextual-inquiry", "persona-creation"], as: GS, cautions: GC })
    ]],
    ["how they work through a task today", "product-analytics", "contextual-inquiry", ["journey-mapping", "survey-design"], null, null, null, null, [
      W(["explore", "greenfield"], { effect: SAME, quant: "survey-design", qual: "contextual-inquiry", supplements: ["journey-mapping", "ethnography"], cautions: GX }),
      W(["explore"], { quant: "survey-design", qual: "contextual-inquiry", supplements: ["journey-mapping", "product-analytics"] }),
      W(["greenfield"], { quant: "survey-design", qual: "contextual-inquiry", supplements: ["journey-mapping", "ethnography"], as: GS, cautions: GC })
    ]],
    ["what they do over days or weeks", "product-analytics", "diary-studies", ["survey-design", "journey-mapping"], LS, null, null, null, [
      W(["explore", "greenfield"], { effect: SAME, quant: "survey-design", qual: "diary-studies", supplements: ["journey-mapping", "contextual-inquiry"], cautions: GX }),
      W(["explore"], { quant: "survey-design", qual: "diary-studies", supplements: ["journey-mapping", "product-analytics"] }),
      W(["greenfield"], { quant: "survey-design", qual: "diary-studies", supplements: ["journey-mapping", "contextual-inquiry"], as: GS, cautions: GC })
    ]]
  ]);
  tech("tech-a-idea", { focus: A, approach: E }, CS, [
    ["whether the premise holds up", "survey-design", "concept-validation", ["focus-groups", "in-depth-interviews"], null, null, X("in-depth-interviews", "concept-validation", "focus-groups")],
    ["which features earn their place", "kano-model", "in-depth-interviews", ["maxdiff", "turf-analysis"], null, null, X("in-depth-interviews", "focus-groups", "concept-validation")],
    ["what mix and price would work", "conjoint-analysis", "in-depth-interviews", ["van-westendorp", "turf-analysis"], null, null, X("in-depth-interviews", "concept-validation", "focus-groups")]
  ]);
  tech("tech-b-idea", { focus: B, approach: E }, CS, [
    ["whether the problem is real today", "product-analytics", "contextual-inquiry", ["journey-mapping", "survey-design"], null, null, X("contextual-inquiry", "in-depth-interviews", "journey-mapping"), null, [
      W(["explain", "greenfield"], { quant: "survey-design", qual: "contextual-inquiry", supplements: ["in-depth-interviews", "journey-mapping"], as: GS }),
      W(["greenfield"], { quant: "survey-design", supplements: ["journey-mapping"], as: GS, cautions: GE })
    ]],
    ["whether people would go for it", "experimental-design", "contextual-inquiry", ["comparative-testing", "survey-design"], null, FAKE_DOOR, X("in-depth-interviews", "concept-validation", "contextual-inquiry")],
    ["whether the structure makes sense", "tree-testing", "rapid-iterative-testing", ["first-click-testing", "comparative-testing"], null, null, X("card-sorting", "in-depth-interviews", "rapid-iterative-testing")]
  ]);
  tech("tech-a-rough", { focus: A, approach: E }, CS, [
    ["what the first impression is", "desirability-studies", "five-second-test", ["focus-groups", "survey-design"], null, null, X("in-depth-interviews", "five-second-test", "focus-groups")],
    ["which version they prefer", "maxdiff", "comparative-testing", ["desirability-studies", "in-depth-interviews"], null, null, X("in-depth-interviews", "comparative-testing", "focus-groups")],
    ["whether the labels make sense", "survey-design", "card-sorting", ["in-depth-interviews", "five-second-test"], null, null, X("in-depth-interviews", "card-sorting", "usability-testing")]
  ]);
  tech("tech-b-rough", { focus: B, approach: E }, CS, [
    ["whether they start in the right place", "unmoderated-remote-testing", "first-click-testing", ["tree-testing", "heuristic-analysis"], null, null, X("usability-testing", "card-sorting", "in-depth-interviews")],
    ["where it breaks down", "unmoderated-remote-testing", "rapid-iterative-testing", ["usability-testing", "heuristic-analysis"], null, null, X("usability-testing", "in-depth-interviews", "heuristic-analysis")],
    ["which version works better", "unmoderated-remote-testing", "comparative-testing", ["first-click-testing", "usability-testing"], null, null, X("usability-testing", "comparative-testing", "in-depth-interviews")]
  ]);
  tech("tech-a-ready", { focus: A, approach: E }, CS, [
    ["whether it feels right", "desirability-studies", "in-depth-interviews", ["five-second-test", "survey-design"], null, null, X("in-depth-interviews", "focus-groups", "usability-testing")],
    ["whether it felt easy", "csat-ces", "in-depth-interviews", ["unmoderated-remote-testing", "comparative-testing"], null, null, X("usability-testing", "in-depth-interviews", "contextual-inquiry")],
    ["what they'd pay for it", "van-westendorp", "in-depth-interviews", ["conjoint-analysis", "focus-groups"], null, null, X("in-depth-interviews", "focus-groups", "concept-validation")]
  ]);
  tech("tech-b-ready", { focus: B, approach: E }, CS, [
    ["whether they can get through it", "unmoderated-remote-testing", "usability-testing", ["heuristic-analysis", "rapid-iterative-testing"], null, null, X("usability-testing", "in-depth-interviews", "heuristic-analysis")],
    ["what they notice and miss", "eye-tracking", "usability-testing", ["first-click-testing", "heuristic-analysis"], null, null, X("in-depth-interviews", "usability-testing", "five-second-test"), ET_CAUTION],
    ["whether it beats the alternative", "experimental-design", "comparative-testing", ["unmoderated-remote-testing", "usability-testing"], null, null, X("usability-testing", "in-depth-interviews", "comparative-testing")]
  ]);
  tech("tech-a-live", { focus: A, approach: E }, null, [
    ["whether they're loyal", "net-promoter-score", "in-depth-interviews", ["survey-design", "csat-ces"], null, null, X("in-depth-interviews", "contextual-inquiry", "journey-mapping")],
    ["whether the experience was any good", "csat-ces", "in-depth-interviews", ["survey-design", "focus-groups"], null, null, X("in-depth-interviews", "usability-testing", "contextual-inquiry")],
    ["what to improve next", "kano-model", "focus-groups", ["maxdiff", "diary-studies"], null, null, X("in-depth-interviews", "focus-groups", "contextual-inquiry")]
  ]);
  tech("tech-b-live", { focus: B, approach: E }, null, [
    ["whether a change made the difference", "experimental-design", "usability-testing", ["product-analytics", "comparative-testing"], null, null, X("in-depth-interviews", "usability-testing", "contextual-inquiry")],
    ["where people drop off", "product-analytics", "usability-testing", ["eye-tracking", "heuristic-analysis"], null, null, X("usability-testing", "in-depth-interviews", "contextual-inquiry")],
    ["whether they find it, use it, and keep it", "adoption-studies", "diary-studies", ["product-analytics", "contextual-inquiry"], LS, null, X("in-depth-interviews", "diary-studies", "contextual-inquiry")]
  ]);

  tech("tech-c-gen", { focus: "both", approach: G }, null, [
    ["what path they take and where it gets hard", "survey-design", "journey-mapping", ["product-analytics", "in-depth-interviews"], null, null, null, null, [
      W(["explore", "greenfield"], { effect: SAME, quant: "survey-design", qual: "journey-mapping", supplements: ["contextual-inquiry", "in-depth-interviews"], cautions: GX }),
      W(["explore"], { supplements: ["contextual-inquiry", "in-depth-interviews"] }),
      W(["greenfield"], { supplements: ["contextual-inquiry", "in-depth-interviews"], as: GS, cautions: GC })
    ]],
    ["how they work through a task and what they think while they do it", "product-analytics", "contextual-inquiry", ["journey-mapping", "in-depth-interviews"], null, null, null, null, [
      W(["explore", "greenfield"], { effect: SAME, quant: "survey-design", qual: "contextual-inquiry", supplements: ["journey-mapping", "in-depth-interviews"], cautions: GX }),
      W(["explore"], { quant: "survey-design", qual: "contextual-inquiry", supplements: ["journey-mapping", "in-depth-interviews"] }),
      W(["greenfield"], { quant: "survey-design", qual: "contextual-inquiry", supplements: ["journey-mapping", "in-depth-interviews"], as: GS, cautions: GC })
    ]],
    ["how behavior and feelings shift over days or weeks", "product-analytics", "diary-studies", ["in-depth-interviews", "survey-design"], LS, null, null, null, [
      W(["explore", "greenfield"], { effect: SAME, quant: "survey-design", qual: "diary-studies", supplements: ["in-depth-interviews", "journey-mapping"], cautions: GX }),
      W(["explore"], { quant: "survey-design", qual: "diary-studies", supplements: ["in-depth-interviews", "product-analytics"] }),
      W(["greenfield"], { quant: "survey-design", qual: "diary-studies", supplements: ["in-depth-interviews", "journey-mapping"], as: GS, cautions: GC })
    ]]
  ]);
  tech("tech-c-idea", { focus: "both", approach: E }, CS, [
    ["whether the problem is real and the idea answers it", "survey-design", "contextual-inquiry", ["concept-validation", "product-analytics"], null, null, X("contextual-inquiry", "in-depth-interviews", "concept-validation"), null, [
      W(["greenfield"], { supplements: ["concept-validation", "in-depth-interviews"], cautions: GE })
    ]],
    ["whether they say they want it and whether they'd go for it", "experimental-design", "concept-validation", ["survey-design", "in-depth-interviews"], null, FAKE_DOOR, X("in-depth-interviews", "concept-validation", "contextual-inquiry")]
  ]);
  tech("tech-c-rough", { focus: "both", approach: E }, CS, [
    ["whether they can use it and how it comes across", "unmoderated-remote-testing", "rapid-iterative-testing", ["five-second-test", "in-depth-interviews"], null, null, X("usability-testing", "in-depth-interviews", "five-second-test")],
    ["which version works better and which one they prefer", "unmoderated-remote-testing", "comparative-testing", ["first-click-testing", "desirability-studies"], null, null, X("usability-testing", "in-depth-interviews", "comparative-testing")]
  ]);
  tech("tech-c-ready", { focus: "both", approach: E }, CS, [
    ["whether they can get through it and whether it felt easy", "csat-ces", "usability-testing", ["unmoderated-remote-testing", "in-depth-interviews"], null, null, X("usability-testing", "in-depth-interviews", "contextual-inquiry")],
    ["whether it beats the alternative in use and in preference", "unmoderated-remote-testing", "comparative-testing", ["usability-testing", "desirability-studies"], null, null, X("usability-testing", "in-depth-interviews", "comparative-testing")]
  ]);
  tech("tech-c-live", { focus: "both", approach: E }, null, [
    ["where they struggle and how they feel about it", "product-analytics", "in-depth-interviews", ["usability-testing", "csat-ces"], null, null, X("in-depth-interviews", "usability-testing", "contextual-inquiry")],
    ["how the whole journey holds together", "survey-design", "journey-mapping", ["product-analytics", "contextual-inquiry"], null, null, X("journey-mapping", "in-depth-interviews", "contextual-inquiry")],
    ["how use and opinion change over time", "adoption-studies", "diary-studies", ["survey-design", "product-analytics"], LS, null, X("in-depth-interviews", "diary-studies", "contextual-inquiry")]
  ]);

  add({ id: "time", blank: "time", options: [
    { id: "snapshot", label: "where things stand now", method: "cross-sectional-studies", phrase: "keep it to one snapshot", next: null },
    { id: "over-time", label: "how things change over time", method: "longitudinal-studies", phrase: "repeat it with the same people", next: null }
  ] });

  TOPO.methodsTree = { start: "focus", nodes: nodes,
    blanks: [
      { id: "approach", lead: "If we want to understand", ask: "what we're after",
        hint: "Looking for an idea and testing one take different kinds of research." },
      { id: "situation", lead: "because", ask: "what's going on", perNode: true,
        hint: "I don't need a research plan from you, just the situation. It tells me what has to come first." },
      { id: "stage", lead: "and it's", ask: "how real it is", conditional: true,
        hint: "How finished it is, from a bare idea to a live product." },
      { id: "have", lead: "and we have", ask: "what data we have", multi: true,
        hint: "Pick all that apply. Real usage tells me a lot before I ask anyone anything.",
        options: [
          { id: "prior", label: "prior research results", note: "Past studies, surveys, or interviews" },
          { id: "live", label: "live user data", note: "Usage from something people have in their hands today" },
          { id: "none", label: "no existing data", note: "We're starting from nothing", exclusive: true }
        ],
        rules: [{ opt: "existing", all: ["live"] }, { opt: "greenfield" }] },
      { id: "focus", lead: "and we need to know", ask: "how they feel or what they do", multi: true,
        hint: "What people say and what they do don't always match. Pick both if we need to see how they connect.",
        options: [
          { id: "attitudinal", label: "what people think and feel" },
          { id: "behavioral", label: "what people actually do" }
        ],
        rules: [{ opt: "both", all: ["attitudinal", "behavioral"] }, { opt: "attitudinal", all: ["attitudinal"] }, { opt: "behavioral", all: ["behavioral"] }] },
      { id: "technique", lead: "most of all", ask: "which part", perNode: true, realSide: true,
        hint: "Each answer here points to different methods." },
      { id: "output", lead: "and the output we need is", ask: "numbers or stories", conditional: true,
        hint: "This decides which side of the study gets most of the time." },
      { id: "time", lead: "and we want to see", ask: "now or over time", conditional: true,
        hint: "Change takes longer to see, because I go back to the same people." }
    ],
    haveNotes: [
      { first: true, has: "prior", text: "We already have research, so I'd read it first and only ask what it doesn't answer." },
      { method: "product-analytics", lacks: "live",
        text: "Product analytics reads live user data, and we don't have any. I'd check what's being tracked before I count on it." },
      { method: "persona-creation", lacks: "prior",
        text: "Without research behind it, a persona is a guess. I'd build it from what this study finds, not before." }
    ],
    analysis: {
      full: { methods: ["thematic-coding", "descriptive-statistics", "inferential-statistics"],
        uses: { "thematic-coding": "for what people say and do", "descriptive-statistics": "for the numbers from {quant}",
          "inferential-statistics": "to see which differences are real, if enough people took part" },
        note: "I don't ask about this one. Once I describe the numbers, testing them usually follows.",
        caution: "I'd only test the numbers if enough people took part, and never a handful of interviews or sessions." },
      describe: { methods: ["thematic-coding", "descriptive-statistics"],
        uses: { "thematic-coding": "for what people say and do",
          "descriptive-statistics": "for the numbers from {quant}. I'd only test them if enough people took part" },
        note: "I don't ask about this one. The numbers are the small side of this study, so I'd describe them and only test them if enough people took part." }
    } };
})();
