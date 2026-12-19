/* Waypoints on the topology map. Owned by the planner (Archimedes). Do not edit in workers.
   order: position on the journey line (1 = first). Waypoints with journey:false sit below the
   map's main route ("base camp") and are not on the journey line.
   gimmick: which module in window.TOPO.gimmicks renders the sheet.
   ids are internal slugs used in URLs (#w/<id>). 'agentic-ops' keeps its old slug on purpose so
   existing links keep working; only its label changed. 'standard-bear-games' (Game Design) was folded into 'passions' (t_89472d41); old links redirect via TOPO.redirects. */
window.TOPO = window.TOPO || {};
TOPO.waypoints = [
  { id: 'intro', label: 'Intro', order: 1, journey: true, blurb: 'Start here: what this is and how to get around.', gimmick: 'intro', elevation: '880 ft' },
  { id: 'user-research', label: 'User Research',      order: 2, journey: true,
    blurb: 'Studies with real people, sorted on the board.', gimmick: 'board', elevation: '1,240 ft' },
  { id: 'agentic-ops',   label: 'Research Ops and AI Enablement', order: 3, journey: true,
    blurb: 'Research operations, rebuilt with agents.', gimmick: 'terminal', elevation: '1,610 ft' },
  { id: 'methods', label: 'Research Methods', order: 4, journey: true, blurb: 'Browse the work by how it was done.', gimmick: 'methods', elevation: '2,030 ft' },
  { id: 'passions', label: 'Passions', order: 5, journey: true,
    blurb: 'Techie, gamer, photographer, and the games I make.', gimmick: 'passions', elevation: '2,280 ft',
    studio: 'All of this comes from Standard Bear Games, my own studio. I direct a team of AI agents across four games: Rift Tactics, Coin Flick, Shuffle Shelf and Easel. I set the direction and answer the design questions, and the agents build. The bear in the logo is my own drawing.' },
  { id: 'resume',        label: 'Resume',             order: 6, journey: false,
    blurb: 'The one-page version.', gimmick: 'resume' },
  { id: 'contact',       label: 'Contact',            order: 7, journey: false,
    blurb: 'Say hello.', gimmick: 'contact' }
];
/* Old URLs that must keep working (t_89472d41). The shell rewrites these before routing.
   waypoint: old waypoint id -> new waypoint id. cases: old case id -> the case it was merged into. */
TOPO.redirects = {
  waypoint: { 'standard-bear-games': 'passions' },
  cases: { 'maestro': 'skill-kits', 'evaluating-my-agent': 'skill-kits', 'research-knowledge-base': 'research-automation-coordinator' }
};
