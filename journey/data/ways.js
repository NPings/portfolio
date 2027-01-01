/* Ways of working: frameworks Nick knows and draws on when they fit. This is not a claim that he ran each one at a
   given company. Do not add projects, clients or metrics here (card t_ae3201e1).
   Exception: the "Running a participant panel" section IS Nick's own experience (source: his site annotation, and the
   research workflow case in data/cases.js). It must carry no numbers.
   The other two sections ("How product teams work", "Framing and prioritizing") are frameworks he knows, not claims that he
   ran each one at a company.
   Shape: sections[] of { id (also the bar text), title, intro, groups[] of { label?, items } }. */
window.TOPO = window.TOPO || {};
TOPO.ways = {
  sections: [
  { id: "participant-panels", title: "Running a participant panel", intro: "Panel work I've done myself.", groups: [
    { items: [
      { id: "panel-recruiting", name: "Recruiting and scheduling",
        what: "Finding the right people for a study, getting them booked, and keeping track of them. I've managed panels in User Interviews and Great Question.",
        helps: "Helps you get a study moving without starting recruiting from scratch each time." },
      { id: "panel-health", name: "Panel health",
        what: "Retention exercises so people stay, and cycling so the same few don't get asked every time.",
        helps: "Helps you trust who you're hearing from." },
      { id: "panel-spend", name: "Panel spend",
        what: "Owning the panel budget and forecasting what it will need.",
        helps: "Helps you plan how much research the budget can cover." }
    ] }
  ] },
  { id: "how-product-teams-work", title: "How product teams work", intro: "Frameworks I know and draw on when they fit. They help connect research to how work gets decided and prioritized.", groups: [
    { items: [
      { id: "product-operating-model", name: "Product Operating Model (POM)",
        what: "How a product org actually runs: who does what, where people and budget go, and how research, design and engineering connect along the way.",
        helps: "Helps you figure out where research plugs in, and who needs a finding before a decision gets made." },
      { id: "ai-pdlc", name: "AI-PDLC",
        what: "A product development life cycle sped up with AI. Research, decisions and evidence keep feeding the build, instead of requirements being frozen up front.",
        helps: "Helps you decide what evidence the build needs now, and what can still change." },
      { id: "continuous-discovery", name: "Continuous discovery and dual-track agile",
        what: "Research and delivery run as two connected tracks at the same time, instead of research first and a handoff after.",
        helps: "Helps you decide what to learn next while the current work is being built." },
      { id: "double-diamond", name: "Double Diamond",
        what: "Discover, define, develop, deliver. You open up the problem and narrow it, then do the same with the solution. Most design processes map onto it.",
        helps: "Helps you figure out whether the team should be exploring right now or narrowing down." }
    ] }
  ] },
  { id: "framing-and-prioritizing", title: "Framing and prioritizing", intro: "More frameworks I draw on when they fit.", groups: [
    { label: "Framing the problem", items: [
      { id: "jobs-to-be-done", name: "Jobs-to-be-Done (JTBD)",
        what: "Framing a problem by the job a customer is hiring a product to do, not by their demographics or by the solution itself.",
        helps: "Helps you figure out what people are trying to get done, and what else they could use to do it." },
      { id: "opportunity-solution-tree", name: "Opportunity Solution Tree",
        what: "A way of mapping one desired outcome down to opportunities (the real unmet needs and problems), then to solutions, then to tests.",
        helps: "Helps you decide which need to work on first, and check that every idea traces back to one. Findings stay tied to an outcome instead of floating on their own.",
        tree: { label: "Outcome", text: "the result the team wants to change", children: [
          { label: "Opportunity", text: "an unmet need or problem from the research", children: [
            { label: "Solution", text: "one idea that could meet that need", children: [
              { label: "Test", text: "a small check on whether the idea holds up" }
            ] },
            { label: "Solution", text: "another idea for the same need", children: [
              { label: "Test", text: "its own small check" }
            ] }
          ] },
          { label: "Opportunity", text: "a different need, weighed against the first" }
        ] } },
      { id: "how-might-we", name: "How Might We (HMW) statements",
        what: "Rewriting a problem as an open, optimistic question that starts with \"How might we\" to kick off ideas.",
        helps: "Helps you get from a problem you've identified to solutions worth exploring. It's the step between an opportunity and its solutions on the tree, and between the two halves of the Double Diamond." }
    ] },
    { label: "Deciding what comes first", items: [
      { id: "rice", name: "RICE",
        what: "A score for each idea: Reach times Impact times Confidence, divided by Effort.",
        helps: "Helps you decide what goes first when ideas reach very different numbers of people. Research is a good source for the confidence part." },
      { id: "ice", name: "ICE",
        what: "The simpler version: Impact, Confidence and Ease. Ease is effort flipped around, so less work scores higher. There's no reach.",
        helps: "Helps you get to a rough order quickly, when reach is about the same for everything or nobody knows it yet." }
    ] }
  ] }
  ]
};
