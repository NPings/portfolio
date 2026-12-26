/* Copy and data for the Passions waypoint (GitHub issue #4, card t_022bc17b). Two passions: game design and homelab.
   Facts come from Nick's own project files. Public page: no addresses, ports or hostnames,
   and the roster is a selection, not the full list. */
window.TOPO = window.TOPO || {};
TOPO.passions = {
  games: {
    kicker: 'Standard Bear Games',
    title: 'game design',
    paragraphs: [
      'Standard Bear Games is my own studio. I direct a team of AI agents across four games: Rift Tactics, Coin Flick, Shuffle Shelf and Easel. I set the direction and answer the design questions, and the agents build. The bear in the logo is my own drawing.',
      'I play every build on my own phone and write down what bothers me. Those notes turn into the next round of design decisions.'
    ],
    clip: {
      kicker: 'My own game, in progress',
      text: 'Rift Tactics is a turn-based tactics game. What you’re watching is one real mission, start to finish.',
      meta: 'Mission 02 · Seal the Anchor · won in 9 turns',
      video: 'assets/passions/rift-tactics/mission.mp4',
      poster: 'assets/passions/rift-tactics/poster.jpg',
      label: 'Rift Tactics gameplay, silent'
    },
    casesTitle: 'How I design them'
  },
  homelab: {
    kicker: 'Built and run at home',
    title: 'homelab',
    paragraphs: [
      'My homelab is two machines on a private network. A Mac mini runs the day-to-day: a team of AI agents, the kanban board they work from, and a small dashboard I check from my phone. A Linux server with an RTX 3080 runs Strata, my own AI model server.'
    ],
    projects: [
      { name: 'The launch board', tag: 'Running',
        text: 'One page that shows whether every service is up, next to the live kanban board. It’s read-only except for one action, archiving a card, and that one asks you to confirm. It only answers on my private network.' },
      { name: 'Strata', tag: 'Running',
        text: 'An open Qwen model on my own graphics card. It’s slower than the paid models, so it gets the housekeeping jobs that need to be cheap, not fast.' },
      { name: 'Agent Town', tag: 'Retired',
        text: 'A pixel-art town where every agent was a character and real cards got picked up, worked on and delivered. I ran it for a week. It was a fun experiment but ultimately not worth running, so I took it down.' }
    ],
    snake: {
      kicker: 'Made on my homelab',
      text: 'I didn’t code this. I gave one prompt to Pi, a coding agent, running on Strata. This is what it built. Click or tap the board to play.',
      src: 'assets/passions/snake.html',
      title: 'Snake, built by Pi and Strata'
    }
  },
  roster: {
    title: 'The worker roster',
    intro: 'These are the agents that do the work. I talk to one of them, and the rest pick up cards from a shared board. No app or game gets built until I approve the plan, and nothing counts as done until a different agent has checked it.',
    /* The main route, top to bottom. kind: 'me' | 'agent' | 'gate'. A step with several agents is a fork. */
    flow: [
      { kind: 'me', items: [ { name: 'Me', does: 'I ask for something, in plain words.' } ] },
      { kind: 'agent', items: [ { name: 'Maestro', does: 'Coordinates. Answers small things and turns the rest into cards.' } ] },
      { kind: 'agent', label: 'Plan', items: [
        { name: 'Product', does: 'Writes the spec for an app or a tool.' },
        { name: 'Game Dev', does: 'Writes the design document for a game.' } ] },
      { kind: 'gate', items: [ { name: 'I approve the plan', does: '' } ] },
      { kind: 'agent', items: [ { name: 'PMO', does: 'Cuts the plan into cards, one requirement at a time.' } ] },
      { kind: 'agent', label: 'Make', items: [
        { name: 'Design', does: 'Makes clickable prototypes.' },
        { name: 'Archimedes', does: 'Drives the coding agents, each one in its own sandbox.' } ] },
      { kind: 'agent', label: 'Check', items: [ { name: 'Minotaur', does: 'Reviews the work against the card. Never edits it. Sends it back if it falls short.' } ] }
    ],
    loop: 'Falls short? Back to the maker.',
    asideTitle: 'On call',
    aside: [
      { name: 'Troubleshooter', does: 'Finds the root cause when something breaks. Doesn’t fix it.' },
      { name: 'Daedalus', does: 'Looks after the agents themselves: their instructions, models and skills.' },
      { name: 'Icarus', does: 'Runs evaluations on the other agents.' },
      { name: 'Janitor', does: 'Cleans up after everyone.', local: true },
      { name: 'KB', does: 'Files my notes.', local: true }
    ],
    localNote: 'Runs on Strata, at home'
  }
};
