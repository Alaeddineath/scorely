<p align="center"><img src="docs/banner.svg" alt="Scorely: the score sheet for game night" width="100%"></p>

# Scorely

A score keeper for card, domino and board games at the table. Pick the game, add the players, and type each round's points. Scorely adds them up, shows who is ahead and by how much, says who deals next, and tells you when someone has won.

No account, no server, no tracking. Everything stays in your browser, and it works offline.

## Features

- **Ready-made games.** Dominoes to 101 or 151, belote to 1001, tarneeb to 41, chkobba to 21, rummy with knock-out at 101, hearts, mini golf over 18 holes, a quiz night in teams, or your own rules. Every number can be changed before you start.
- **Any rules.** Highest or lowest score wins. The game ends at a target score, after a set number of rounds, when only one player is left under the knock-out score, or whenever you say. Head starts for anyone who joins late or needs a handicap.
- **Teams.** Two to six teams with their own names, players assigned by hand or shuffled, and seats set so team-mates sit apart.
- **Fast round entry.** Type every score, or for games like dominoes just pick who won the round and type what the others still hold. In belote and hearts, the last box fills itself from the round's total. A ± button for minus scores, Arabic digits accepted, and a preview of the new totals as you type.
- **The board.** Standings with rank, the gap to the leader, what each player needs to win or how much room they have before going out, arrows when someone moves up or down, and a progress bar to the target. A big view that can be read from across the table.
- **Who deals.** The dealer moves round the table each round and skips anyone knocked out. Pick the first dealer or let Scorely pick at random.
- **Score sheet and chart.** Every round in a table you can tap to fix or delete, and a line chart of how the game went.
- **The end.** A winner banner with the number of rounds, how long the game took and any comeback, a little confetti, then a rematch with the next dealer or a new game with the same players.
- **Stats.** Games played, wins and win rate for every player, current and best winning streaks, records (best round, biggest comeback, longest and closest game), head to head between any two people, and which games you play most. Filter by game.
- **Table tools.** Dice (one to six), pick who starts with a spin, a turn timer with a ring and a beep, and a coin.
- **Share.** Send the final scores as text, or copy them.
- **Undo.** Every change can be undone from the message that appears.
- **Your data, your files.** Save a backup as JSON and restore it on another device, or export every round as CSV.
- **Keeps the screen on** during a game, if you want it to.
- **Three languages.** English, French and Arabic, with right-to-left layout and Arabic plural forms.
- **Light and dark.** Follows your device, or pick one.
- **Offline and installable.** A service worker caches the app; add it to your home screen and it opens like an app.

Want to look around first? On the first screen, tap **Try with examples**.

## Keyboard

| Key | Action |
| --- | --- |
| N | New game |
| G | Games (home) |
| S | Stats |
| T | Table tools |
| R | Roll the dice (on Table tools) |
| Z | Undo |
| Esc | Close a dialog |

## Run it

It's a static site with no build step and no dependencies.

```sh
npm start          # serves on http://localhost:8000
```

Or open `index.html` directly (the offline cache needs a server).

## Tests

```sh
npm test
```

The tests cover reading typed scores, the ready-made rules and checking a new game's setup, totals with head starts, targets, set rounds and knock-outs, ties at the top, finishing and reopening, winner-only rounds, adding, fixing and deleting rounds, seating and who deals, standings with gaps and moves, comebacks, stats, streaks, records and head to head, rematches, sharing and CSV, loading saved data, dice, the offline cache, and that every language has every string.

## How it's built

Plain HTML, CSS and JavaScript, with no framework and no build step.

- `core.js` has every rule and number: games, rounds, totals, winners, dealers, standings and stats. It has no DOM code, so the tests run it in Node.
- `i18n.js` has the text in English, French and Arabic, with plural forms from `Intl.PluralRules`.
- `app.js` draws the screens and handles taps, keys and saving to `localStorage`.
- `sw.js` and `manifest.webmanifest` make it work offline and installable.

## License

MIT
