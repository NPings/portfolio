# Intro stub copy: draft for Nick to edit and send back

Draft copy for the three unfinished spots in `intro.html`: the research deep-dives, the technology deep-dives (plus the boot script), and the three passion panels. Spec and rules: PRD addendum 7, sections 47 to 52 (`docs/intro-experience-PRD.md`).

**How to edit.** Change any text after the colon. Keep the key (the part before the colon) as it is, and keep each entry on one line. Delete a line if you don't want it on the page. Every fact here comes from your resume, your case studies or the intro's own assets; the source table under each block says where. Anything I couldn't ground is in the open questions at the bottom, not invented in the copy. When you send it back, the build ships your version word for word.

**Rules the checker holds every line to** (`python3 docs/tools/introcopycheck.py`): no em or en dashes; none of "pivot", "reps", "practice project" or other new-to-this wording; no "now / used to / no longer / moved into" style before-and-after story on the research and technology lines; nothing that judges the reader; boot lines 32 characters or fewer with the status at column 29.

---

## 1. Research deep-dives (`#findings`: Education, Philosophy, Practice)

One page behind the "Research, sorted." board. Each cluster opens its own section. Each section has a lede and four points (a short label and one or two sentences). `links` are optional "read the case study" links to pages already on the site.

```copy
research.findings.label: Findings
research.education.title: Education
research.education.lede: Research has been my passion through my whole academic and professional career, and that training is still in every study I run.
research.education.p1.label: B.A. Sociology, Chapman University
research.education.p1.text: With a minor in applied psychology. It gave me the habit of seeing people through the groups and systems around them.
research.education.p2.label: National survey research
research.education.p2.text: In academia, I helped design and launch national surveys on social issues, from writing the questions to getting them into the field.
research.education.p3.label: M.S. Information Design and Strategy, Northwestern University
research.education.p3.text: A master's in how information gets structured, shown and put to work in decisions. It's why I care as much about the readout as the research.
research.education.p4.label: Still in session
research.education.p4.text: Education runs both ways on my team. I mentor researchers through study design review and onboarding, and I ground my AI evaluation work in published methods like MT-Bench and OpenAI's evals framework.
research.philosophy.title: Philosophy
research.philosophy.lede: One principle sits under all of my work: deliver clear and transparent insights that inform important business decisions. These are the beliefs that keep me honest about it.
research.philosophy.p1.label: Stakeholders are users too
research.philosophy.p1.text: We have a saying on my team: users don't read. That goes for the people we report to as much as the people we study, so I build findings to be found, asked about and reused.
research.philosophy.p2.label: An impression isn't a finding
research.philosophy.p2.text: If I can't show my work, with a method someone could repeat and data they could check, it stays a hunch.
research.philosophy.p3.label: Sounding right isn't being right
research.philosophy.p3.text: Same for a confident participant, a polished dashboard and an AI agent that writes a perfect reply while calling a tool it shouldn't. I dig underneath.
research.philosophy.p4.label: Challenge the assumption first
research.philosophy.p4.text: I'd much prefer to find the hole in a plan during research than after launch, so every study starts with what we think we already know.
research.practice.title: Practice
research.practice.lede: I work across three research disciplines that share one method: consumer research, AI evaluation and research operations. Same rigor, different subjects.
research.practice.p1.label: Consumer research
research.practice.p1.text: At Experian I partner across the consumer product portfolio, from flagship experiences to narrow edge cases, like finding where people get stuck reviewing recent changes to their credit report.
research.practice.p2.label: AI evaluation
research.practice.p2.text: I test AI products built for consumers, including Experian's virtual assistant across live builds, competitors and prototypes, and I evaluate internal AI systems for reliability with rubrics, regression suites and tool-call trace review.
research.practice.p3.label: Research operations
research.practice.p3.text: I rebuilt how research gets done and where it goes after the readout: self-service insight for stakeholders, research standards, and a knowledge base that cut cross-team topic review from weeks to hours.
research.practice.p4.label: Before Experian
research.practice.p4.text: Contract research at HP across Wolf Security, webcam utilities and the Dev One, and three years of freelance studies for clients in travel, health and wellness, and personal organization.
research.practice.links: experian-eva.html, research-knowledge-base.html, evaluating-my-agent.html
```

| Key | Source |
|---|---|
| education p1, p3 | `resume.html` Education block (degrees, schools, minor) |
| education lede | your `resume.lede` ("Research has been my passion for my entire academic and professional career") |
| education p2 | your `homepage.intro` ("In academia, I helped design and launch national surveys on social issues") |
| education p4 | `resume.html` Experian research operations bullet (mentoring, onboarding); `evaluating-my-agent.html` Approach (MT-Bench, OpenAI evals) |
| philosophy lede | your `resume.lede` ("deliver clear and transparent insights in order to inform important business decisions") |
| philosophy p1 | `research-knowledge-base.html` ("users don't read", "stakeholders turned out to be users too") |
| philosophy p2 | `evaluating-my-agent.html` ("an impression, not a finding", "a result I could show my work on") |
| philosophy p3 | your `lede.ai-evaluations` (the agent that writes a reasonable reply while calling the wrong tool) |
| philosophy p4 | your `homepage.intro` ("challenging assumptions") |
| practice lede | your `resume.headline` (the three disciplines) |
| practice p1 | `resume.html` Experian consumer research bullet; your `lede.consumer-research` (credit report changes) |
| practice p2 | `resume.html` Generative AI and AI evaluation bullets; `index.html` AI evaluation methods |
| practice p3 | `resume.html` research operations bullet (weeks to hours) |
| practice p4 | `resume.html` HP and Freelance roles |
| practice links | case studies already on `main` |

### Research board sticky notes (Flag D3)

Optional. The twelve sticky notes on the board are generic placeholder words today. These swap them for words from your own work. Same 4 per theme, same order. Each fits a note at phone size (15 characters or fewer).

```copy
research.notes.education: sociology, applied psych, info design, survey design
research.notes.philosophy: ask why, evidence first, show my work, plain words
research.notes.practice: usability tests, eval rubrics, trace review, knowledge base
```

---

## 2. Technology deep-dives (`#toolkit`: AI in Research, Remote Practices, Knowledge Management)

One page behind the "Technology, loaded." terminal, same shape as research: a lede and four points per topic, optional case-study links.

```copy
technology.toolkit.label: Toolkit
technology.ai.title: AI in Research
technology.ai.lede: I use AI to take the manual work out of research, and I hold it to the same standard as any other method: show me the evidence.
technology.ai.p1.label: The researcher decides
technology.ai.p1.text: I built a shared skills library so each researcher on my team chooses which parts of a qualitative study get AI input.
technology.ai.p2.label: Clean data first
technology.ai.p2.text: I built PII-stripping preprocessing tools, so participant data is scrubbed before it reaches a model.
technology.ai.p3.label: LLM-as-a-judge, with a person behind it
technology.ai.p3.text: Our research knowledge base uses an LLM-as-a-judge to approve new findings when it safely can. Researcher sign-off and manager approval are fixed checkpoints, and a person steps in whenever the judge can't make a safe call.
technology.ai.p4.label: Evaluating the AI itself
technology.ai.p4.text: I evaluate the AI products we put in front of consumers and the internal agents we rely on, with Promptfoo, LangSmith, rubric scoring and tool-call traces.
technology.ai.links: skill-kits.html, evaluating-my-agent.html
technology.remote.title: Remote Practices
technology.remote.lede: I've worked remotely at Experian since 2021, and most of my studies run remotely too. Distance changes the logistics, so I plan the work around it.
technology.remote.p1.label: Remote studies, end to end
technology.remote.p1.text: Moderated sessions over video, unmoderated tests, diary studies and surveys, run in tools like UserTesting, dscout, Lookback and Lyssna, with recruiting through User Interviews and Great Question.
technology.remote.p2.label: Synthesis in the open
technology.remote.p2.text: My affinity maps live in FigJam or Miro, where the whole team can watch the themes form, comment, and add to them between sessions.
technology.remote.p3.label: Async by design
technology.remote.p3.text: Research jobs pass through many hands, so I built a PMO agent that tracks each job and tells each person when it's their turn.
technology.remote.p4.label: Global teams
technology.remote.p4.text: At HP I worked with a global cross functional team to map user needs across business units and touchpoints.
technology.remote.links: research-pmo-agent.html
technology.knowledge.title: Knowledge Management
technology.knowledge.lede: Research only pays off if people can find it and use it after the readout. A lot of my operations work comes down to that.
technology.knowledge.p1.label: Three systems to get it right
technology.knowledge.p1.text: First ChatGPT agents, then Condens plus Slack, then an internally hosted knowledge base. Each one solved what the last one couldn't.
technology.knowledge.p2.label: Ask it like a colleague
technology.knowledge.p2.text: Stakeholders can question our consumer research in their own words and get an answer tailored to their role and the task at hand.
technology.knowledge.p3.label: Weeks to hours
technology.knowledge.p3.text: The knowledge base cut cross-team topic review from weeks to hours.
technology.knowledge.p4.label: Repositories that get used
technology.knowledge.p4.text: I've run research repositories in Condens and Dovetail, and I set the research standards for what goes in and who signs off before it's released.
technology.knowledge.links: research-knowledge-base.html
```

| Key | Source |
|---|---|
| ai p1 | `skill-kits.html` (shared skills library, researcher chooses where AI input goes) |
| ai p2 | `resume.html` Applied AI bullet (PII-stripping preprocessing tools) |
| ai p3 | `research-knowledge-base.html` pipeline; `resume.html` AI evaluation bullet |
| ai p4 | `resume.html` AI evaluation tools; `evaluating-my-agent.html`; your `homepage.row.ai-evaluations` (consumer and internal) |
| remote lede | `resume.html` ("Experian Consumer Services · Remote", 2021 to present) |
| remote p1 | `resume.html` Methods (diary studies) and Tools (research and recruiting) |
| remote p2 | `resume.html` Tools (FigJam, Miro) |
| remote p3 | `research-pmo-agent.html` ("tells each person when it's their turn") |
| remote p4 | `resume.html` HP bullet |
| knowledge lede | `research-knowledge-base.html` (findings unreferenced past the readout) |
| knowledge p1, p2 | `research-knowledge-base.html` (three systems; questions in their own words, tailored to role and task) |
| knowledge p3 | `resume.html` research operations bullet |
| knowledge p4 | `resume.html` Tools (Condens, Dovetail) and Operations (research repositories, research standards); knowledge base sign-off flow |

### Boot script (Flag T3)

The ten lines that print before the menu. Each stays 32 characters or fewer, with the status (`ok`, `none`) starting at column 29, so it fits a phone. Three of them hint at the three topics: `llm-as-a-judge` (AI in Research), `remote-first` (Remote Practices), `indexing knowledge base` (Knowledge Management). The typed command above them stays `boot technology`.

```copy
boot.l01: resolving dependencies...
boot.l02:   + curiosity ............. ok
boot.l03:   + mixed-methods ......... ok
boot.l04:   + llm-as-a-judge ........ ok
boot.l05:   + remote-first .......... ok
boot.l06:   + pii-scrubber .......... ok
boot.l07: brewing coffee ............ ok
boot.l08: indexing knowledge base ... ok
boot.l09: checking for hype ......... none
boot.l10: starting interface ........ ok
```

| Line | Source |
|---|---|
| mixed-methods | `resume.html` Methods; your restructure brief ("traditional consumer research (mixed methods UXR basically)") |
| llm-as-a-judge, pii-scrubber | `resume.html` AI evaluation and Applied AI bullets |
| remote-first | `resume.html` (remote role since 2021) |
| brewing coffee | your own descriptor word "coffee snob" (the act three word wall) |
| indexing knowledge base, checking for hype, starting interface | kept from today's script |

---

## 3. Passion panels (`#passions`: techie, gamer, photographer)

The short paragraph on each panel, replacing "More on this soon." Two or three sentences each, so it sits beside the Snake and Rift Tactics boxes without crowding them.

```copy
passions.techie.copy: I'm a tinkerer and an engineering enthusiast. At home that means a homelab with its own AI model server, and a small team of AI agents that plan, build and review my side projects with me. The Snake game here is one of the things it made.
passions.gamer.copy: The clips behind this are my rotation: Fire Emblem, Smash, Destiny, Borderlands, Pokémon and Baldur's Gate 3. Off screen I'm a tabletop gamer, a lore nerd and a certified dice goblin, which is probably how I ended up building a tactics game of my own.
passions.photographer.copy: I mostly photograph animals: a hawk up close, a swallow on a reed, a swan, a red panda, a cougar. I'm a backyard birder too, so a lot of my photography is patience with a camera in hand.
```

| Key | Source |
|---|---|
| techie | your descriptor words "tinkerer", "engineering enthusiast"; Snake demo provenance (`assets/passions/techie/SOURCES.md`: Pi on Strata, your homelab model server); `evaluating-my-agent.html` (your team of specialist agents) |
| gamer | the six games you listed (`assets/passions/gamer/SOURCES.md`); descriptor words "tabletop gamer", "lore nerd", "dice goblin"; Rift Tactics (the box beside the panel) |
| photographer | your ten photos (`assets/passions/photos/SOURCES.md`: hawk, swallow, swan, red panda, cougar and more); descriptor word "backyard birder" |

---

## Open questions for Nick

These are the places where I didn't have enough to write something specific, so the draft stays general instead of guessing. Answer any of them and I'll tighten the matching lines.

1. **Education "what it gave me" lines** (`research.education.p1.text`, `p3.text`). The degrees, schools and minor are from your resume. The second sentence of each (what sociology and the Northwestern program gave you) is my read, not something you've said. Tell me what each one actually changed for you.
2. **The national surveys** (`research.education.p2.text`). Is there a program, institution or topic you'd like to name? I only have "national surveys on social issues".
3. **Your own reading list or influences** (Education). The board note says "reading list" today. If there are books, researchers or courses that shaped how you work, they'd make a strong fifth point. I have none on record, so I left it out.
4. **What "Remote Practices" means to you.** I drafted it as remote research (studies, synthesis, async coordination). If you meant how you work on a distributed team (rituals, writing habits, how you run a remote readout), tell me and I'll rewrite that section. I also don't know if your whole Experian team is remote or just you, so the lede only claims your own role.
5. **Personal knowledge system** (Knowledge Management). The boot script used to mount `~/notes` and install `second-brain`. If you keep your own notes system (Obsidian, Notion, paper), it could be a fifth point. I have nothing on record, so it's not in the draft.
6. **PMO agent link** (`technology.remote.links`). `research-pmo-agent.html` still has "[Nick to add]" gaps on `main`. Keep the link or drop it until that page is finished.
7. **Case-study links from the intro at all** (`research.practice.links`, `technology.*.links`). The intro links out only to the main site today. Keep them, or delete the `links` lines and the sections stay self-contained.
8. **Photography details** (`passions.photographer.copy`). Where you shoot, what you shoot with, or whether any of these were taken somewhere specific (the red panda and cougar read like a zoo or sanctuary; I didn't say where). Add anything you like.
9. **Gamer copy and Rift Tactics.** The box beside the gamer panel already talks about Rift Tactics (its caption is still a draft too). My panel line only nods to it. Say if you want the panel to say more, or less.
10. **"remote-first" and "brewing coffee" in the boot script.** Both are my picks from your own words (remote role, "coffee snob"). Swap in any habit you'd rather show; keep it to the column rule above.
