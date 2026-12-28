'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js');

// A small table: players p1..pN, one side each unless teams are given.
function table(presetId, names, over, teams) {
  const state = C.emptyState();
  const ps = names.map((n) => C.addPlayer(state, n, 1));
  const sides = teams
    ? teams.map((t, i) => ({ id: 's' + i, name: t.name, members: t.members.map((k) => ps[k].id) }))
    : ps.map((p, i) => ({ id: 's' + i, name: p.name, members: [p.id] }));
  const game = C.newGame({ rules: C.makeRules(presetId, over), sides }, 1000);
  state.games.push(game);
  return { state, game, ps };
}
const play = (g, ...rounds) => { rounds.forEach((r, i) => C.addRound(g, Object.fromEntries(r.map((v, k) => ['s' + k, v])), 2000 + i)); return g; };

test('scores are read the way people type them', () => {
  assert.equal(C.parseScore('12'), 12);
  assert.equal(C.parseScore('-20'), -20);
  assert.equal(C.parseScore('−5'), -5);
  assert.equal(C.parseScore('+7'), 7);
  assert.equal(C.parseScore('٣٥'), 35);
  assert.equal(C.parseScore('۱۲'), 12);
  assert.equal(C.parseScore('1 001'), 1001);
  assert.equal(C.parseScore('2,5'), 2.5);
  assert.equal(C.parseScore('٢٫٥'), 2.5);
  assert.equal(C.parseScore(''), null);
  assert.equal(C.parseScore('abc'), null);
  assert.equal(C.parseScore('1-2'), null);
});

test('presets give sensible rules, and knock-out games always count the fewest points', () => {
  const d = C.makeRules('dominoes');
  assert.deepEqual([d.mode, d.ends, d.target, d.entry, d.countOthers, d.rounds], ['high', 'target', 101, 'winner', true, null]);
  assert.equal(C.makeRules('belote').roundTotal, 162);
  assert.equal(C.makeRules('minigolf').rounds, 18);
  assert.equal(C.makeRules('minigolf').target, null);
  assert.equal(C.makeRules('custom', { ends: 'elimination', mode: 'high', target: 50 }).mode, 'low');
  assert.equal(C.makeRules('custom', { entry: 'each', countOthers: true }).countOthers, false);
  assert.equal(C.preset('nope').id, 'custom');
});

test('setup problems are caught before the game starts', () => {
  const rules = C.makeRules('custom');
  assert.deepEqual(C.checkSetup({ rules, sides: [] }), ['needPlayers']);
  assert.deepEqual(C.checkSetup({ rules, sides: [{ name: 'A', members: ['p1'] }, { name: 'a', members: ['p2'] }] }), ['sameName']);
  assert.deepEqual(C.checkSetup({ rules, sides: [{ name: 'A', members: ['p1'] }, { name: 'B', members: ['p1'] }] }), ['twice']);
  assert.deepEqual(C.checkSetup({ rules, sides: [{ name: 'Team', members: [] }] }), ['emptyTeam']);
  assert.deepEqual(C.checkSetup({ rules: C.makeRules('custom', { target: 0 }), sides: [{ name: 'A', members: ['p'] }] }), ['badTarget']);
  assert.deepEqual(C.checkSetup({ rules: C.makeRules('custom', { ends: 'rounds', rounds: 2.5 }), sides: [{ name: 'A', members: ['p'] }] }), ['badRounds']);
  assert.deepEqual(C.checkSetup({ rules: C.makeRules('rummy'), sides: [{ name: 'A', members: ['p'] }] }), ['needTwo']);
  assert.deepEqual(C.checkSetup({ rules: C.makeRules('minigolf'), sides: [{ name: 'Solo', members: ['p'] }] }), []);
});

test('first to the target wins, and a tie at the top means one more round', () => {
  const { game } = table('custom', ['Amine', 'Lina', 'Sam'], { target: 50 });
  play(game, [20, 10, 0], [20, 30, 5]);
  assert.equal(C.isOver(game), false);
  play(game, [15, 0, 0]);
  assert.ok(C.isOver(game));
  assert.deepEqual(game.winners, ['s0']);

  const tie = table('custom', ['A', 'B'], { target: 30 }).game;
  play(tie, [30, 30]);
  const e = C.evaluate(tie);
  assert.equal(e.over, false);
  assert.equal(e.tie, true);
  play(tie, [5, 2]);
  assert.deepEqual(tie.winners, ['s0']);
});

test('when both pass the target, the higher total wins', () => {
  const { game } = table('custom', ['A', 'B'], { target: 100 });
  play(game, [90, 95], [15, 30]);
  assert.deepEqual(game.winners, ['s1']);
});

test('fewest points: the game stops when someone reaches the limit and the lowest wins', () => {
  const { game } = table('hearts', ['A', 'B', 'C']);
  play(game, [10, 16, 0], [26, 0, 0], [70, 30, 5]);
  assert.ok(C.isOver(game));
  assert.deepEqual(game.winners, ['s2']);
  const st = C.standings(game);
  assert.deepEqual(st.map((r) => r.id), ['s2', 's1', 's0']);
  assert.equal(st[0].room, 95);
});

test('knock-out: players over the limit are out and sit out later rounds, the last one in wins', () => {
  const { game } = table('rummy', ['A', 'B', 'C'], { target: 50 });
  play(game, [20, 10, 30], [35, 5, 5]);
  assert.deepEqual(C.knockedOut(game), { s0: 2 });
  assert.deepEqual(C.activeSides(game).map((s) => s.id), ['s1', 's2']);
  C.addRound(game, { s0: 99, s1: 10, s2: 20 }, 3000);
  assert.equal(game.rounds[2].scores.s0, undefined, 'out players get nothing');
  assert.equal(C.isOver(game), true);
  assert.deepEqual(game.winners, ['s1']);
  const st = C.standings(game);
  assert.deepEqual(st.map((r) => [r.id, r.out]), [['s1', false], ['s2', true], ['s0', true]]);
});

test('knock-out: if everyone left goes over together, the lowest of them wins', () => {
  const { game } = table('rummy', ['A', 'B'], { target: 50 });
  play(game, [60, 55]);
  assert.deepEqual(game.winners, ['s1']);
});

test('a set number of rounds ends the game, ties are shared', () => {
  const { game } = table('minigolf', ['A', 'B'], { rounds: 3 });
  play(game, [3, 2], [4, 4]);
  assert.equal(C.isOver(game), false);
  assert.equal(C.roundsLeft(game), 1);
  play(game, [2, 3]);
  assert.deepEqual(game.winners.sort(), ['s0', 's1']);
});

test('editing or deleting a round reopens or closes the game', () => {
  const { game } = table('custom', ['A', 'B'], { target: 20 });
  play(game, [10, 5], [15, 0]);
  assert.ok(C.isOver(game));
  C.editRound(game, game.rounds[1].id, { s0: 5 }, 5000);
  assert.equal(C.isOver(game), false);
  C.editRound(game, game.rounds[1].id, { s0: 10 }, 5000);
  assert.ok(C.isOver(game));
  C.deleteRound(game, game.rounds[1].id, 6000);
  assert.equal(C.isOver(game), false);
  assert.equal(game.rounds.length, 1);
});

test('free play ends when you say so, and stays ended until reopened', () => {
  const { game } = table('custom', ['A', 'B'], { ends: 'free' });
  play(game, [3, 8]);
  assert.equal(C.isOver(game), false);
  C.finishNow(game, 9000);
  assert.deepEqual(game.winners, ['s1']);
  assert.equal(game.endedAt, 9000);
  play(game, [100, 0]);
  assert.deepEqual(game.winners, ['s1'], 'manual finish holds');
  C.reopen(game);
  assert.equal(C.isOver(game), false);
});

test('dominoes: the round winner scores what the others still hold', () => {
  const { game } = table('dominoes', ['A', 'B', 'C']);
  const sc = C.winnerScores(game, 's1', null, { s0: 12, s2: 7, s1: 99 });
  assert.deepEqual(sc, { s0: 0, s1: 19, s2: 0 });
  const plain = table('custom', ['A', 'B'], { entry: 'winner' }).game;
  assert.deepEqual(C.winnerScores(plain, 's0', 25), { s0: 25, s1: 0 });
});

test('a fixed round total fills in the other team', () => {
  const { game } = table('belote', ['A', 'B', 'C', 'D'], {}, [{ name: 'Us', members: [0, 2] }, { name: 'Them', members: [1, 3] }]);
  assert.deepEqual(C.otherShare(game, 's0', 100), { id: 's1', value: 62 });
  assert.deepEqual(C.otherShare(game, 's1', 162), { id: 's0', value: 0 });
  assert.equal(C.otherShare(table('custom', ['A', 'B']).game, 's0', 10), null);
});

test('rounds need at least one score, and bad numbers are refused', () => {
  const { game } = table('custom', ['A', 'B']);
  assert.deepEqual(C.checkRound(game, {}), ['emptyRound']);
  assert.deepEqual(C.checkRound(game, { s0: NaN }), ['badScore', 'emptyRound']);
  assert.deepEqual(C.checkRound(game, { s0: 0 }), []);
  C.addRound(game, { s0: 4 }, 1);
  assert.deepEqual(game.rounds[0].scores, { s0: 4, s1: 0 }, 'blank counts as 0');
});

test('the deal goes round the table, teams taking turns, skipping anyone who is out', () => {
  const { game, ps } = table('belote', ['A', 'B', 'C', 'D'], {}, [{ name: 'Us', members: [0, 2] }, { name: 'Them', members: [1, 3] }]);
  assert.deepEqual(C.seating(game).map((x) => x.player), [ps[0].id, ps[1].id, ps[2].id, ps[3].id]);
  assert.equal(C.dealerFor(game, 0).player, ps[0].id);
  assert.equal(C.dealerFor(game, 5).player, ps[1].id);
  const r = table('rummy', ['A', 'B', 'C'], { target: 50 });
  r.game.dealer = 0;
  play(r.game, [0, 60, 0]);
  assert.equal(C.dealerFor(r.game, 1).player, r.ps[2].id, 'B is out, so C deals');
});

test('standings show shared ranks, gaps, moves and what is still needed', () => {
  const { game } = table('custom', ['A', 'B', 'C'], { target: 100 });
  play(game, [30, 10, 10], [0, 40, 25]);
  const st = C.standings(game);
  assert.deepEqual(st.map((r) => [r.name, r.total, r.rank, r.gap, r.need, r.move, r.last]), [
    ['B', 50, 1, 0, 50, 1, 40],
    ['C', 35, 2, 15, 65, 0, 25],
    ['A', 30, 3, 20, 70, -2, 0]
  ]);
  assert.equal(st[0].average, 25);
  assert.equal(C.roundsLeft(game), 2);
  const tie = table('custom', ['A', 'B'], { target: 100 }).game;
  play(tie, [5, 5]);
  assert.deepEqual(C.standings(tie).map((r) => r.rank), [1, 1]);
});

test('head starts count from the first round', () => {
  const state = C.emptyState();
  const a = C.addPlayer(state, 'Kid'), b = C.addPlayer(state, 'Dad');
  const g = C.newGame({ rules: C.makeRules('custom', { target: 20 }), sides: [{ id: 'k', name: 'Kid', members: [a.id], start: 10 }, { id: 'd', name: 'Dad', members: [b.id] }] });
  assert.deepEqual(C.totals(g), { k: 10, d: 0 });
  C.addRound(g, { k: 10, d: 15 });
  assert.deepEqual(g.winners, ['k']);
  assert.equal(C.standings(g)[0].average, 10, 'the head start is not part of the pace');
});

test('round winners, comebacks and records', () => {
  const { state, game } = table('custom', ['A', 'B'], { target: 60 });
  play(game, [0, 40], [30, 0], [35, 5]);
  assert.deepEqual(C.roundWinners(game, game.rounds[0]), ['s1']);
  assert.deepEqual(C.roundWinners(game, { scores: { s0: 5, s1: 5 } }), []);
  assert.deepEqual(game.winners, ['s0']);
  assert.equal(C.comeback(game), 40);
  const st = C.stats(state);
  assert.equal(st.games, 1);
  assert.deepEqual(st.records.bestRound, { value: 40, side: 's1', game: game.id });
  assert.equal(st.records.comeback.value, 40);
  assert.equal(st.records.longest.value, 3);
  assert.equal(st.records.closest.value, 20);
});

test('stats count wins, win rate and streaks per player, teams included', () => {
  const state = C.emptyState();
  const [a, b, c, d] = ['A', 'B', 'C', 'D'].map((n) => C.addPlayer(state, n));
  const team = () => [{ id: 'x', name: 'X', members: [a.id, c.id] }, { id: 'y', name: 'Y', members: [b.id, d.id] }];
  const results = ['x', 'x', 'y', 'x'];
  results.forEach((w, i) => {
    const g = C.newGame({ rules: C.makeRules('tarneeb'), sides: team() }, i);
    C.addRound(g, w === 'x' ? { x: 41, y: 3 } : { x: 3, y: 41 }, 100 + i);
    state.games.push(g);
  });
  const unfinished = C.newGame({ rules: C.makeRules('tarneeb'), sides: team() });
  C.addRound(unfinished, { x: 5, y: 1 });
  state.games.push(unfinished);
  const st = C.stats(state);
  assert.equal(st.games, 4);
  const A = st.players.find((p) => p.name === 'A'), B = st.players.find((p) => p.name === 'B');
  assert.deepEqual([A.played, A.wins, A.rate, A.streak, A.best], [4, 3, 75, 1, 2]);
  assert.deepEqual([B.wins, B.rate, B.best], [1, 25, 1]);
  assert.equal(st.players[0].name, 'A');
  assert.equal(C.stats(state, 'belote').games, 0);
  assert.deepEqual(C.headToHead(state, a.id, b.id), { games: 4, a: 3, b: 1, draws: 0 });
  assert.equal(C.headToHead(state, a.id, c.id).games, 0, 'team-mates never face each other');
});

test('players are found by name and listed by who played last', () => {
  const state = C.emptyState();
  const a = C.addPlayer(state, ' Yasmine ', 1);
  assert.equal(C.addPlayer(state, 'yasmine'), a);
  assert.equal(C.addPlayer(state, '   '), null);
  const b = C.addPlayer(state, 'Omar', 2);
  const g = C.newGame({ rules: C.makeRules('custom'), sides: [{ name: 'Y', members: [a.id] }] }, 50);
  state.games.push(g);
  assert.deepEqual(C.recentPlayers(state).map((p) => p.name), ['Yasmine', 'Omar']);
  assert.equal(b.color, C.COLORS[1]);
});

test('a rematch keeps the people and rules and moves the deal on', () => {
  const { game } = table('dominoes', ['A', 'B', 'C']);
  play(game, [101, 0, 0]);
  const g2 = C.rematch(game, 7);
  assert.notEqual(g2.id, game.id);
  assert.deepEqual(g2.sides.map((s) => s.name), ['A', 'B', 'C']);
  assert.equal(g2.rules.target, 101);
  assert.equal(g2.dealer, 1);
  assert.equal(g2.rounds.length, 0);
});

test('share text and CSV', () => {
  const { state, game } = table('custom', ['Amine', 'Lina'], { target: 30 });
  game.title = '=Friday';
  play(game, [20, 10], [12, 5]);
  const text = C.shareText(game, { title: 'Friday', date: '28 Dec', winner: '🏆', out: 'out', rounds: '2 rounds', num: String });
  assert.equal(text, 'Friday · 28 Dec\n1. Amine: 32 🏆\n2. Lina: 15\n2 rounds');
  const csv = C.toCSV(state, ['date', 'game', 'kind', 'round', 'side', 'points', 'total', 'won']).split('\r\n');
  assert.equal(csv.length, 6);
  assert.match(csv[1], /^\d{4}-\d{2}-\d{2},'=Friday,custom,1,Amine,20,20,1$/);
  assert.match(csv[4], /,2,Lina,5,15,0$/);
});

test('saved data and backups are read safely', () => {
  const { state, game } = table('rummy', ['A', 'B'], { target: 50 });
  play(game, [10, 60]);
  const back = C.loadState(JSON.parse(JSON.stringify(state)));
  assert.equal(back.games.length, 1);
  assert.deepEqual(back.games[0].winners, ['s0']);
  assert.equal(back.games[0].rules.target, 50);
  const messy = C.loadState({
    players: [{ id: 'p1', name: 'Ok', color: 'red' }, { id: 'p1', name: 'Dup' }, { id: 'p2', name: '  ' }, null],
    games: [
      { id: 'g1', sides: [{ id: 'a', name: 'Ok', members: ['p1', 'ghost'] }, { id: 'b', members: ['ghost'] }], rounds: [{ scores: { a: 5, b: 3, z: 1 } }, { scores: {} }, 'x'] },
      { id: 'g2', sides: [] }, { sides: [{ id: 'a', members: ['p1'] }] }
    ],
    settings: { keepAwake: false, big: 1 }
  });
  assert.deepEqual(messy.players.map((p) => [p.id, p.name, p.color]), [['p1', 'Ok', C.COLORS[0]]]);
  assert.equal(messy.games.length, 1);
  assert.deepEqual(messy.games[0].sides.map((s) => [s.id, s.members]), [['a', ['p1']]]);
  assert.deepEqual(messy.games[0].rounds.map((r) => r.scores), [{ a: 5 }]);
  assert.deepEqual(messy.settings, { keepAwake: false, sound: true, big: true });
  assert.deepEqual(C.loadState(null), C.emptyState());
});

test('dice and picks stay in range', () => {
  let i = 0;
  const seq = [0, 0.999, 0.5];
  const rnd = () => seq[i++ % seq.length];
  assert.deepEqual(C.rollDice(3, 6, rnd), [1, 6, 4]);
  assert.equal(C.pickOne(['a', 'b'], () => 0.7), 'b');
  assert.equal(C.pickOne([]), null);
});
