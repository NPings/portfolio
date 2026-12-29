/* Copy and data for the Passions waypoint (GitHub issue #4, card t_022bc17b). Two passions: game design and homelab.
   Facts come from Nick's own project files. Public page: no addresses, ports or hostnames,
   and deprecated agents are left out of the roster. Checked against the live profile list on 2026-12-29 (GitHub issues #22 and #23, card t_844bd24d). */
window.TOPO = window.TOPO || {};
TOPO.passions = {
  games: {
    kicker: 'Standard Bear Games',
    title: 'game design',
    paragraphs: [
      'I’m building my own autonomous workflow for making video games. A team of AI agents takes a game from a rough idea to something I can play. I use the same workflow across genres and platforms: puzzle games for phones, a drawing game for the browser, and a magic sandbox on the Mac.',
      'I decide what each game should be, answer the design questions and play the builds. In between, the agents plan, build, test and check each other’s work.'
    ],
    workflow: {
      title: 'How a game gets made',
      steps: [
        { who: 'Me', name: 'I bring an idea', text: 'Usually a few plain sentences, or my notes from playing the last build.' },
        { who: 'Agents', name: 'Game Dev writes the plan', text: 'A design document with numbered requirements. Each one says what to try in the game and what should happen.' },
        { who: 'Me', name: 'I approve it', text: 'Nothing gets built until I say yes.' },
        { who: 'Agents', name: 'Coding agents build it', text: 'The plan is cut into cards, and several agents work at once, each in its own sandbox. A run can go for hours without me.' },
        { who: 'Agents', name: 'Other agents check it', text: 'Automated tests and simulations play against the game’s real rules. A separate reviewer sends work back if it falls short.' },
        { who: 'Me', name: 'I play it', text: 'I write down what bothers me, and those notes start the next round.' }
      ],
      note: 'The process stays the same from game to game. The tools change: Flutter for the phone games, Godot and Rust for the sandbox, and web code for the drawing game.'
    },
    showcaseTitle: 'What it’s working on now',
    showcase: [
      { name: 'Shuffle Shelf', tag: 'Logic puzzle · Phones',
        text: 'You own a small bookstore at closing time. Take the top book from the stack and shelve it by that shelf’s rules: one color, A to Z, short to tall. No ads, and a cat asleep on the bookcase.',
        image: 'assets/sbg/shuffle-shelf.jpg', imageAlt: 'Shuffle Shelf level 62: a bookcase with a rule on each shelf and a cat asleep on top' },
      { name: 'Coin Flick', tag: 'Physics puzzle · Phones',
        text: 'A working title. It’s a calm puzzle inspired by Ohajiki, the Japanese children’s coin-flicking game. Flick a coin into exactly one other coin to clear it.',
        image: 'assets/sbg/coin-flick.jpg', imageAlt: 'A Coin Flick table: coins with penguins on them on an icy board' },
      { name: 'Spear Maiden', tag: 'Magic sandbox · Mac',
        text: 'Write a line of glyphs, call out “Lux!” and the light around you takes that shape: something solid you can climb, throw, spin or blind with. It’s only a sandbox for now. I want to make sure the mechanic is fun before building anything else.' }
    ],
    topicsTitle: 'What I’ve worked through so far',
    topics: [
      { title: 'Interaction and interface', items: [
        { name: 'Replacing controls that didn’t work', game: 'Coin Flick',
          text: 'You aim by dragging back from a coin. The first option for people who can’t drag was a panel of buttons. I tried it and wrote: “I don’t know what our accessibility solution is, but that ain’t it.” The design review found nine specific failures and compared five options against the WCAG rule on dragging. Tap to aim won: tap a coin, tap where to send it, then fine-tune. It has replaced the button panel.' },
        { name: 'Making it hard to restart by accident', game: 'Shuffle Shelf',
          text: 'Restarting takes two taps, with a confirmation in between. The confirm sheet ignores taps for its first 0.3 seconds, so a double tap can’t wipe the board.' },
        { name: 'Leaving room for skill', game: 'Coin Flick',
          text: 'The first aim guide showed exactly where a coin would stop, and that made it too easy. Now it shows direction and power but not distance, so judging the reach is part of the game.' }
      ] },
      { title: 'Gameplay systems', items: [
        { name: 'Pacing new ideas', game: 'Coin Flick',
          text: 'I noticed a long stretch of tables with nothing new, and then several new pieces all at once. The fix gave each 20-table chapter one new piece near its start. The longest stretch with nothing new went from 100 tables to 23.' },
        { name: 'Keeping losses fair', game: 'Shuffle Shelf',
          text: 'My wife and I each failed level 4 three times out of three. One early mistake could play on for 41 moves before the shelf jammed. The level generator now limits how long a mistake can run, so you can still remember what went wrong.' },
        { name: 'Letting the numbers settle it', game: 'Coin Flick',
          text: 'After a playtest I said the stop shot “didn’t seem to have much purpose.” An agent simulated 276,817 flicks and found it was needed on about 1 table in 100, so I parked it.' }
      ] }
    ]
  },
  homelab: {
    kicker: 'Built and run at home',
    title: 'homelab',
    paragraphs: [
      'My homelab is two machines on a private network. A Mac mini runs the day-to-day: a team of AI agents, the kanban board they work from, and a small dashboard I check from my phone. A Linux server with an RTX 3080 runs Strata, my own AI model server.'
    ],
    projects: [
      { name: 'The launch board', status: 'Running',
        text: 'My agents keep working when I’m away from my desk, and this is how I keep an eye on them from my phone. Every job is a card, so I can see what’s running, what’s waiting for review and what’s stuck. It also shows which services are up and how the Linux server is doing. It only answers on my private network.' },
      { name: 'Strata', status: 'Running',
        text: 'An open Qwen model on my own graphics card. It’s slower than the paid models, so it gets the housekeeping jobs that need to be cheap, not fast.' },
      { name: 'Media server', status: 'Running',
        text: 'We host our own media server with Jellyfin. The Mac mini runs it, and the library lives on the Linux server.' }
    ],
    snake: {
      kicker: 'Local AI capability test',
      text: 'This game was generated with local AI, to test what my own system can do. It came from one prompt to Pi, a coding agent, with Strata as the model. Click or tap the board to play.',
      src: 'assets/passions/snake.html',
      title: 'Snake, generated by local AI'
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
      { name: 'KB', does: 'Files my notes.', local: true },
      { name: 'Daemon', does: 'Reads my Gmail and sends me a recap twice a day.', local: true },
      { name: 'Money Man', does: 'Tracks my spending and budgets.', local: true },
      { name: 'Plexi', does: 'Handles requests for the media server.', local: true },
      { name: 'Sourcer', does: 'Finds free, legal copies of paywalled articles.', local: true }
    ],
    localNote: 'Runs on Strata, at home'
  }
};
