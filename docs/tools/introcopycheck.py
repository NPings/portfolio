#!/usr/bin/env python3
"""Check the intro stub copy handoff (PRD addendum 7, sections 47 to 52, R103).

Usage, from the repo root:
  python3 docs/tools/introcopycheck.py                      # checks docs/intro-stub-copy-handoff.md
  python3 docs/tools/introcopycheck.py path/to/returned.md  # checks the copy Nick sends back

The handoff holds the copy in ```copy blocks, one `key: text` per line. Every key in REQUIRED
must be present exactly once (Nick may delete OPTIONAL keys). Prints OK and exits 0, or prints
each problem and exits 1.

The rules reuse the two checkers on feature/portfolio-restructure so the intro speaks with the
same constraints as the discipline pages:
  1. Site voice: no em or en dashes (voicecheck.py / narrativecheck.py DASHES, verbatim).
  2. Established practitioner: none of the novice words the card bans in visible copy
     ("pivot", "reps", "practice project") or their cousins (NOVICE).
  3. No before-and-after story on the professional lines (research.* and technology.*):
     narrativecheck.py's PIVOT regex, verbatim; and any line naming an origin also carries a
     continuity marker (ORIGIN / CONTINUITY, verbatim).
  4. Never judge the reader: voicecheck.py's BANNED tone guard, verbatim, with one scoped
     allowance (TONE_ALLOWED): "judge" inside the method name "LLM-as-a-judge" / "the judge".
  5. Boot script: exactly ten lines, each 32 characters or fewer, every status line with its
     status at column 29 and a dot leader before it (PRD 42.3), and the R90 cliche guard.
  6. Housekeeping: no placeholder text, no brackets, no AI-cliche vocabulary, length caps.
"""
import re, sys

DEFAULT = "docs/intro-stub-copy-handoff.md"

RESEARCH = ["education", "philosophy", "practice"]
TECH = ["ai", "remote", "knowledge"]
REQUIRED = ["research.findings.label", "technology.toolkit.label"]
for s in RESEARCH:
    REQUIRED += ["research.%s.%s" % (s, k) for k in ("title", "lede")]
    REQUIRED += ["research.%s.p%d.%s" % (s, i, f) for i in range(1, 5) for f in ("label", "text")]
for s in TECH:
    REQUIRED += ["technology.%s.%s" % (s, k) for k in ("title", "lede")]
    REQUIRED += ["technology.%s.p%d.%s" % (s, i, f) for i in range(1, 5) for f in ("label", "text")]
REQUIRED += ["boot.l%02d" % i for i in range(1, 11)]
REQUIRED += ["passions.%s.copy" % p for p in ("techie", "gamer", "photographer")]
OPTIONAL_PREFIX = ("research.notes.", "research.practice.links", "technology.ai.links",
                   "technology.remote.links", "technology.knowledge.links")
TITLES = {"research.education.title": "Education", "research.philosophy.title": "Philosophy",
          "research.practice.title": "Practice", "technology.ai.title": "AI in Research",
          "technology.remote.title": "Remote Practices",
          "technology.knowledge.title": "Knowledge Management"}

# 1. verbatim from voicecheck.py and narrativecheck.py
DASHES = re.compile("[\u2014\u2013]|&mdash;|&ndash;| -- ")
# 2. card t_6001970d: present Nick as an established practitioner
NOVICE = re.compile(r"pivot|\breps\b|practice project|study guide|aspiring|breaking into|beginner|"
                    r"newbie|\bjunior\b|getting into|new to (ai|research|evaluat)|learning the ropes|"
                    r"career change|career switch|upskill", re.I)
# 3. verbatim from narrativecheck.py (Addendum B rule 2)
PIVOT = re.compile(
    r"pivot|transition|used to|no longer|former|previous|prior to|nowadays|these days|lately|"
    r"in recent years|recently|\bnow\b|moved (in)?to|moving (in)?to|move (in)?to|shift|switch|"
    r"away from|\bleft\b|leaving|beyond|then I\b|instead of(?! stopping at a readout)|rather than|"
    r"no more|anymore|once a|graduat|outgrew|retire", re.I)
ORIGIN = re.compile(r"\bstarted\b|\bbegan\b|\broots?\b|foundation|grew out|grow out|origin", re.I)
CONTINUITY = re.compile(r"\bstill\b|alongside|and counting|\bremains?\b|continu", re.I)
# 4. verbatim from voicecheck.py (R25 tone guard)
BANNED = re.compile(r"apparently|presumably|didn't|did not|fail|skipp|ignor|lazy|should have|missed|"
                    r"bounce|admired from|only skim|judg|wrong|lost you|gave up", re.I)
TONE_ALLOWED = ["LLM-as-a-judge", "llm-as-a-judge", "the judge"]
# 5. PRD 42.3 and R90
BOOT_MAX = 32
STATUS_COL = 29          # 1-indexed column where ok / none starts
BOOT_STATUS = {"ok", "none"}
CLICHE = re.compile(r"access granted|hack|mainframe|password|decrypt|matrix", re.I)
# 6. housekeeping
PLACEHOLDER = re.compile(r"coming soon|more on this soon|\btbd\b|\btodo\b|lorem|\[|\]|\{|\}|nick to add", re.I)
AI_VOCAB = re.compile(r"\bdelve|tapestry|testament|pivotal|\blandscape\b|seamless|leverag|synerg|"
                      r"game.changer|cutting.edge|world.class|passionate about|unlock", re.I)
CAPS = {".lede": 40, ".text": 45, ".copy": 60, ".label": 9}
NOTE_MAX = 15


def load(path):
    text = open(path, encoding="utf-8").read()
    blocks = re.findall(r"```copy\n(.*?)\n```", text, re.S)
    if not blocks:
        sys.exit("no ```copy block in %s" % path)
    copy, errs = {}, []
    for b in blocks:
        for line in b.splitlines():
            if not line.strip():
                continue
            k, sep, v = line.partition(": ")
            k = k.strip()
            if not sep:
                errs.append("not a `key: text` line: %r" % line)
                continue
            if k in copy:
                errs.append("%s: duplicate key" % k)
            copy[k] = v if k.startswith("boot.") else v.strip()
    return copy, errs, len(blocks)


def words(s):
    return len(re.findall(r"[A-Za-z0-9'\u2019.+-]+", s))


def check(copy):
    errs = []
    for k in REQUIRED:
        if k not in copy or not copy[k].strip():
            errs.append("%s: missing or empty" % k)
    for k in copy:
        if k not in REQUIRED and not k.startswith(OPTIONAL_PREFIX):
            errs.append("%s: unknown key" % k)
    for k, want in TITLES.items():
        if copy.get(k) not in (None, want):
            errs.append("%s: title must stay %r (the board and TUI labels link here)" % (k, want))
    for k, v in copy.items():
        if DASHES.search(v):
            errs.append("%s: dash in %r" % (k, v))
        if m := NOVICE.search(v):
            errs.append("%s: novice framing %r in %r" % (k, m.group(0), v))
        t = v
        for a in TONE_ALLOWED:
            t = t.replace(a, "")
        if m := BANNED.search(t):
            errs.append("%s: tone guard hit %r in %r" % (k, m.group(0), v))
        if m := PLACEHOLDER.search(v):
            errs.append("%s: placeholder text %r in %r" % (k, m.group(0), v))
        if m := AI_VOCAB.search(v):
            errs.append("%s: cliche %r in %r" % (k, m.group(0), v))
        if k.startswith(("research.", "technology.")) and not k.endswith(".links"):
            if m := PIVOT.search(v):
                errs.append("%s: before-and-after wording %r in %r" % (k, m.group(0), v))
            if (m := ORIGIN.search(v)) and not CONTINUITY.search(v):
                errs.append("%s: names an origin (%r) with no continuity marker" % (k, m.group(0)))
        for suffix, cap in CAPS.items():
            if k.endswith(suffix) and words(v) > cap:
                errs.append("%s: %d words, cap %d" % (k, words(v), cap))
        if k.endswith(".links"):
            for href in [h.strip() for h in v.split(",")]:
                if not re.fullmatch(r"[a-z0-9-]+\.html", href):
                    errs.append("%s: %r is not a same-site page" % (k, href))
        if k.startswith("research.notes."):
            notes = [n.strip() for n in v.split(",")]
            if len(notes) != 4:
                errs.append("%s: %d notes, need 4" % (k, len(notes)))
            for n in notes:
                if not n or len(n) > NOTE_MAX:
                    errs.append("%s: note %r empty or over %d characters" % (k, n, NOTE_MAX))
        if k.startswith("boot."):
            if len(v) > BOOT_MAX:
                errs.append("%s: %d characters, max %d: %r" % (k, len(v), BOOT_MAX, v))
            if m := CLICHE.search(v):
                errs.append("%s: cliche guard (R90) %r" % (k, m.group(0)))
            if k != "boot.l01":
                status = v[STATUS_COL - 1:]
                if status not in BOOT_STATUS or v[STATUS_COL - 2] != " " or not re.search(r"\.{3,} $", v[:STATUS_COL - 1]):
                    errs.append("%s: status must start at column %d after a dot leader: %r" % (k, STATUS_COL, v))
    return errs


def main():
    path = sys.argv[1] if len(sys.argv) > 1 else DEFAULT
    copy, errs, nblocks = load(path)
    errs += check(copy)
    for e in errs:
        print(e)
    if errs:
        sys.exit(1)
    opt = sum(1 for k in copy if k.startswith(OPTIONAL_PREFIX))
    print("OK: %d strings (%d required, %d optional) in %d copy blocks" % (len(copy), len(REQUIRED), opt, nblocks))


if __name__ == "__main__":
    main()
