/* Scorely core: games, players, rounds and the rules that decide who wins.
   No access to the page, so it can be tested in Node.
   A "side" is whoever scores together: one player, or a team of two or more. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ScorelyCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var VERSION = 1;
  var MODES = ['high', 'low'];                       // who wins: the most points, or the fewest
  var ENDS = ['target', 'rounds', 'elimination', 'free'];
  var ENTRIES = ['each', 'winner'];                  // type a score for every side, or pick who won the round
  var COLORS = ['#e11d48', '#2563eb', '#16a34a', '#d97706', '#7c3aed', '#0891b2', '#db2777', '#65a30d', '#ea580c', '#475569'];
  var MAX_SIDES = 10;

  // Ready-made games. Names live in the translations (preset_<id>). Every number can be changed before starting.
  var PRESETS = [
    { id: 'dominoes', mode: 'high', ends: 'target', target: 101, entry: 'winner', countOthers: true, teams: false, min: 2, max: 4 },
    { id: 'dominoes151', mode: 'high', ends: 'target', target: 151, entry: 'winner', countOthers: true, teams: false, min: 2, max: 4 },
    { id: 'belote', mode: 'high', ends: 'target', target: 1001, entry: 'each', roundTotal: 162, teams: true, teamSize: 2, min: 2, max: 2 },
    { id: 'tarneeb', mode: 'high', ends: 'target', target: 41, entry: 'each', teams: true, teamSize: 2, min: 2, max: 2 },
    { id: 'chkobba', mode: 'high', ends: 'target', target: 21, entry: 'each', teams: false, min: 2, max: 4 },
    { id: 'rummy', mode: 'low', ends: 'elimination', target: 101, entry: 'each', teams: false, min: 2, max: 6 },
    { id: 'hearts', mode: 'low', ends: 'target', target: 100, entry: 'each', roundTotal: 26, teams: false, min: 3, max: 6 },
    { id: 'minigolf', mode: 'low', ends: 'rounds', rounds: 18, entry: 'each', teams: false, min: 1, max: 8 },
    { id: 'quiz', mode: 'high', ends: 'rounds', rounds: 5, entry: 'each', teams: true, teamSize: 0, min: 2, max: 8 },
    { id: 'custom', mode: 'high', ends: 'target', target: 100, entry: 'each', teams: false, min: 1, max: MAX_SIDES }
  ];

  function preset(id) {
    for (var i = 0; i < PRESETS.length; i++) if (PRESETS[i].id === id) return PRESETS[i];
    return PRESETS[PRESETS.length - 1];
  }

  /* ---------- Small helpers ---------- */

  var counter = 0;
  function uid(prefix) {
    counter = (counter + 1) % 1679616;
    return (prefix || 'x') + Date.now().toString(36) + Math.floor(Math.random() * 1679616).toString(36) + counter.toString(36);
  }
  function clone(v) { return JSON.parse(JSON.stringify(v)); }
  function isNum(n) { return typeof n === 'number' && isFinite(n); }
  function round2(n) { return Math.round(n * 100) / 100; }
  function sum(list) { var s = 0; for (var i = 0; i < list.length; i++) s += list[i]; return round2(s); }

  // Reads a score the way people type it: "12", "-20", "−5", "+7", "٣٥", "1 001", "2,5". Returns a number, or null.
  function parseScore(text) {
    if (isNum(text)) return round2(text);
    var s = String(text == null ? '' : text).trim();
    s = s.replace(/[\u0660-\u0669]/g, function (c) { return String(c.charCodeAt(0) - 0x0660); })
      .replace(/[\u06F0-\u06F9]/g, function (c) { return String(c.charCodeAt(0) - 0x06F0); })
      .replace(/[\u2212\u2012\u2013\u2014\uFE63\uFF0D]/g, '-')
      .replace(/[\u066B,]/g, '.')
      .replace(/[\s\u00A0\u202F\u066C']/g, '');
    if (!/^[+-]?(\d+(\.\d+)?|\.\d+)$/.test(s)) return null;
    var n = Number(s);
    return isFinite(n) && Math.abs(n) < 1e9 ? round2(n) : null;
  }

  /* ---------- Rules ---------- */

  function makeRules(presetId, over) {
    var p = preset(presetId), o = over || {};
    var r = {
      preset: p.id,
      mode: MODES.indexOf(o.mode) >= 0 ? o.mode : p.mode,
      ends: ENDS.indexOf(o.ends) >= 0 ? o.ends : p.ends,
      target: o.target !== undefined ? o.target : (p.target || 100),
      rounds: o.rounds !== undefined ? o.rounds : (p.rounds || 10),
      entry: ENTRIES.indexOf(o.entry) >= 0 ? o.entry : p.entry,
      countOthers: o.countOthers !== undefined ? !!o.countOthers : !!p.countOthers,
      roundTotal: o.roundTotal !== undefined ? o.roundTotal : (p.roundTotal || null)
    };
    if (r.ends !== 'target' && r.ends !== 'elimination') r.target = null;
    if (r.ends !== 'rounds') r.rounds = null;
    if (r.entry !== 'winner') r.countOthers = false;
    if (!r.roundTotal) r.roundTotal = null;
    // "Knocked out" only makes sense when fewer points is better.
    if (r.ends === 'elimination') r.mode = 'low';
    return r;
  }

  // Returns a list of problems (translation keys), empty when the game can start.
  function checkSetup(setup) {
    var errs = [];
    var r = setup.rules || {};
    var sides = setup.sides || [];
    if (sides.length < 1) errs.push('needPlayers');
    if (sides.length > MAX_SIDES) errs.push('tooMany');
    if (r.ends === 'elimination' && sides.length < 2) errs.push('needTwo');
    var names = {};
    sides.forEach(function (s) {
      var n = String(s.name || '').trim().toLowerCase();
      if (!n) errs.push('needName');
      else if (names[n]) errs.push('sameName');
      names[n] = true;
      if (!s.members || !s.members.length) errs.push('emptyTeam');
      if (s.start != null && !isNum(s.start)) errs.push('badStart');
    });
    var seen = {};
    sides.forEach(function (s) { (s.members || []).forEach(function (m) { if (seen[m]) errs.push('twice'); seen[m] = true; }); });
    if (r.ends === 'target' || r.ends === 'elimination') {
      if (!isNum(r.target) || r.target <= 0) errs.push('badTarget');
    }
    if (r.ends === 'rounds' && (!isNum(r.rounds) || r.rounds < 1 || r.rounds > 200 || Math.floor(r.rounds) !== r.rounds)) errs.push('badRounds');
    if (r.roundTotal != null && (!isNum(r.roundTotal) || r.roundTotal <= 0)) errs.push('badRoundTotal');
    return errs.filter(function (e, i, a) { return a.indexOf(e) === i; });
  }

  function newGame(setup, now) {
    var at = now || Date.now();
    return {
      id: uid('g'),
      title: String(setup.title || '').trim(),
      rules: clone(setup.rules),
      sides: setup.sides.map(function (s, i) {
        return { id: s.id || uid('s'), name: String(s.name).trim(), color: s.color || COLORS[i % COLORS.length], members: s.members.slice(), start: isNum(s.start) ? s.start : 0 };
      }),
      rounds: [],
      dealer: Math.max(0, setup.dealer | 0),
      created: at, updated: at, endedAt: null, winners: [], manual: false
    };
  }

  function sideById(game, id) {
    for (var i = 0; i < game.sides.length; i++) if (game.sides[i].id === id) return game.sides[i];
    return null;
  }

  /* ---------- Totals ---------- */

  // Running totals: [start, after round 1, after round 2, ...], each { sideId: total }.
  function running(game) {
    var cur = {};
    game.sides.forEach(function (s) { cur[s.id] = s.start || 0; });
    var out = [clone(cur)];
    game.rounds.forEach(function (r) {
      game.sides.forEach(function (s) { if (isNum(r.scores[s.id])) cur[s.id] = round2(cur[s.id] + r.scores[s.id]); });
      out.push(clone(cur));
    });
    return out;
  }
  function totals(game) { var r = running(game); return r[r.length - 1]; }

  // In a knock-out game: which side went out, and after which round (1-based).
  function knockedOut(game, run) {
    var out = {};
    if (game.rules.ends !== 'elimination') return out;
    run = run || running(game);
    for (var i = 1; i < run.length; i++) {
      var alive = game.sides.filter(function (s) { return !(s.id in out); });
      if (alive.length <= 1) break;
      alive.forEach(function (s) { if (run[i][s.id] >= game.rules.target) out[s.id] = i; });
    }
    return out;
  }

  function better(mode, a, b) { return mode === 'low' ? a < b : a > b; }

  function bestOf(mode, ids, tot) {
    var best = null, list = [];
    ids.forEach(function (id) {
      var v = tot[id];
      if (best === null || better(mode, v, best)) { best = v; list = [id]; }
      else if (v === best) list.push(id);
    });
    return list;
  }

  // Is the game over, and who won? Ties at the top of a target game mean one more round.
  function evaluate(game) {
    var r = game.rules, run = running(game), tot = run[run.length - 1];
    var ids = game.sides.map(function (s) { return s.id; });
    var played = game.rounds.length;
    if (!played) return { over: false, winners: [], tie: false };
    if (r.ends === 'target') {
      var reached = ids.filter(function (id) { return tot[id] >= r.target; });
      if (!reached.length) return { over: false, winners: [], tie: false };
      // Most points: the best of those who reached it. Fewest points: someone hit the limit, so the lowest of everyone wins.
      var pool = r.mode === 'high' ? reached : ids;
      var w = bestOf(r.mode, pool, tot);
      if (w.length > 1 && ids.length > 1) return { over: false, winners: [], tie: true, tied: w };
      return { over: true, winners: w, tie: false, reason: 'target' };
    }
    if (r.ends === 'rounds') {
      if (played < r.rounds) return { over: false, winners: [], tie: false };
      return { over: true, winners: bestOf(r.mode, ids, tot), tie: false, reason: 'rounds' };
    }
    if (r.ends === 'elimination') {
      var ko = knockedOut(game, run);
      var alive = ids.filter(function (id) { return !(id in ko); });
      if (alive.length === 1 && ids.length > 1) return { over: true, winners: alive, tie: false, reason: 'elimination', out: ko };
      if (alive.length === 0) {
        // Everyone left went over in the same round: the lowest of them wins.
        var last = Math.max.apply(null, ids.map(function (id) { return ko[id]; }));
        var lastOut = ids.filter(function (id) { return ko[id] === last; });
        return { over: true, winners: bestOf('low', lastOut, tot), tie: false, reason: 'elimination', out: ko };
      }
      return { over: false, winners: [], tie: false, out: ko };
    }
    return { over: false, winners: [], tie: false };
  }

  // Keeps endedAt and winners in step with the rounds. A game finished by hand stays finished until reopened.
  function settle(game, now) {
    if (game.manual) return game;
    var e = evaluate(game);
    if (e.over) {
      if (!game.endedAt) game.endedAt = now || Date.now();
      game.winners = e.winners;
    } else {
      game.endedAt = null;
      game.winners = [];
    }
    return game;
  }

  function finishNow(game, now) {
    var tot = totals(game), ids = game.sides.map(function (s) { return s.id; });
    var ko = knockedOut(game);
    var alive = ids.filter(function (id) { return !(id in ko); });
    game.manual = true;
    game.endedAt = now || Date.now();
    game.winners = game.rounds.length ? bestOf(game.rules.mode, alive.length ? alive : ids, tot) : [];
    return game;
  }

  function reopen(game) { game.manual = false; game.endedAt = null; game.winners = []; return game; }

  function isOver(game) { return !!game.endedAt; }

  /* ---------- Entering a round ---------- */

  // Scores for a round where one side won: they get the points, everyone else 0.
  // With countOthers, the points are what the others still hold (dominoes), passed as { sideId: left }.
  function winnerScores(game, winnerId, points, leftovers) {
    var scores = {};
    var pts = points;
    if (game.rules.countOthers && leftovers) {
      pts = sum(game.sides.filter(function (s) { return s.id !== winnerId; }).map(function (s) { return leftovers[s.id] || 0; }));
    }
    game.sides.forEach(function (s) { scores[s.id] = s.id === winnerId ? pts : 0; });
    return scores;
  }

  // With a fixed total per round and two sides, typing one side's points gives the other's.
  function otherShare(game, typedId, value) {
    var r = game.rules;
    if (!r.roundTotal || game.sides.length !== 2 || !isNum(value)) return null;
    var other = game.sides[0].id === typedId ? game.sides[1].id : game.sides[0].id;
    return { id: other, value: round2(r.roundTotal - value) };
  }

  // Sides that still score this round (in a knock-out game, those who are out sit it out).
  function activeSides(game, beforeRound) {
    var g = game;
    if (beforeRound != null) { g = clone(game); g.rounds = g.rounds.slice(0, beforeRound); }
    var ko = knockedOut(g);
    return game.sides.filter(function (s) { return !(s.id in ko); });
  }

  function checkRound(game, scores) {
    var errs = [];
    var active = activeSides(game);
    var any = false;
    active.forEach(function (s) {
      if (scores[s.id] === undefined || scores[s.id] === null || scores[s.id] === '') return;
      if (!isNum(scores[s.id])) errs.push('badScore');
      else any = true;
    });
    if (!any) errs.push('emptyRound');
    return errs.filter(function (e, i, a) { return a.indexOf(e) === i; });
  }

  function addRound(game, scores, now, note) {
    var clean = {};
    activeSides(game).forEach(function (s) { clean[s.id] = isNum(scores[s.id]) ? scores[s.id] : 0; });
    game.rounds.push({ id: uid('r'), scores: clean, at: now || Date.now(), note: note ? String(note).slice(0, 120) : '' });
    game.updated = now || Date.now();
    return settle(game, now);
  }

  function editRound(game, roundId, scores, now) {
    game.rounds.forEach(function (r) {
      if (r.id !== roundId) return;
      Object.keys(r.scores).forEach(function (id) { if (isNum(scores[id])) r.scores[id] = scores[id]; });
    });
    game.updated = now || Date.now();
    if (game.manual && evaluate(game).over) game.manual = false;
    return settle(game, now);
  }

  function deleteRound(game, roundId, now) {
    game.rounds = game.rounds.filter(function (r) { return r.id !== roundId; });
    game.updated = now || Date.now();
    return settle(game, now);
  }

  /* ---------- Reading the board ---------- */

  // Who deals or starts each round: everyone in seat order, teams taking turns (A1, B1, A2, B2...).
  function seating(game) {
    var seats = [], most = 0;
    game.sides.forEach(function (s) { most = Math.max(most, s.members.length); });
    for (var i = 0; i < most; i++) {
      game.sides.forEach(function (s) { if (s.members[i]) seats.push({ player: s.members[i], side: s.id }); });
    }
    return seats;
  }
  function dealerFor(game, roundIndex) {
    var seats = seating(game);
    if (!seats.length) return null;
    var alive = activeSides(game, roundIndex).map(function (s) { return s.id; });
    var live = seats.filter(function (x) { return alive.indexOf(x.side) >= 0; });
    if (!live.length) live = seats;
    var i = ((game.dealer + roundIndex) % seats.length + seats.length) % seats.length;
    // Skip anyone who is out, keeping the turn moving forward.
    for (var k = 0; k < seats.length; k++) {
      var cand = seats[(i + k) % seats.length];
      if (alive.indexOf(cand.side) >= 0) return cand;
    }
    return live[0];
  }

  function roundWinners(game, round) {
    var ids = Object.keys(round.scores);
    if (ids.length < 2) return [];
    var w = bestOf(game.rules.mode, ids, round.scores);
    return w.length === ids.length ? [] : w;
  }

  // The board, best first: total, rank (shared on ties), gap to the leader, last round, how the rank moved,
  // and for target games what each side still needs (to win, or before going over).
  function standings(game) {
    var r = game.rules, run = running(game), tot = run[run.length - 1];
    var prev = run.length > 1 ? run[run.length - 2] : null;
    var ko = knockedOut(game, run);
    var order = function (tt) {
      return game.sides.slice().sort(function (a, b) {
        var ao = a.id in ko ? ko[a.id] : Infinity, bo = b.id in ko ? ko[b.id] : Infinity;
        if (ao !== bo) return bo - ao; // still in first, then whoever went out last
        if (tt[a.id] !== tt[b.id]) return r.mode === 'low' ? tt[a.id] - tt[b.id] : tt[b.id] - tt[a.id];
        return game.sides.indexOf(a) - game.sides.indexOf(b);
      });
    };
    var now = order(tot);
    var rankOf = function (sorted, tt) {
      var ranks = {}, rank = 0, last = null, lastOut = null;
      sorted.forEach(function (s, i) {
        var o = s.id in ko ? ko[s.id] : null;
        if (i === 0 || tt[s.id] !== last || o !== lastOut) rank = i + 1;
        ranks[s.id] = rank; last = tt[s.id]; lastOut = o;
      });
      return ranks;
    };
    var ranks = rankOf(now, tot);
    var prevRanks = prev ? rankOf(order(prev), prev) : null;
    var lead = tot[now[0].id];
    var played = game.rounds.length;
    return now.map(function (s) {
      var t = tot[s.id];
      var row = {
        id: s.id, name: s.name, color: s.color, members: s.members, total: t, rank: ranks[s.id],
        gap: round2(Math.abs(lead - t)), last: played ? (game.rounds[played - 1].scores[s.id]) : null,
        move: prevRanks && played > 1 ? prevRanks[s.id] - ranks[s.id] : 0,
        out: s.id in ko, outRound: s.id in ko ? ko[s.id] : null,
        average: played ? round2((t - (s.start || 0)) / Math.max(1, roundsPlayedBy(game, s.id))) : null,
        need: null, room: null
      };
      if (r.ends === 'target' && r.mode === 'high') row.need = Math.max(0, round2(r.target - t));
      if ((r.ends === 'target' || r.ends === 'elimination') && r.mode === 'low') row.room = round2(r.target - t);
      return row;
    });
  }

  function roundsPlayedBy(game, sideId) {
    var n = 0;
    game.rounds.forEach(function (r) { if (sideId in r.scores) n++; });
    return n;
  }

  // A rough "about N more rounds" for the leader of a most-points target game, from their pace so far.
  function roundsLeft(game) {
    var r = game.rules;
    if (r.ends === 'rounds') return Math.max(0, r.rounds - game.rounds.length);
    if (r.ends !== 'target' || r.mode !== 'high' || game.rounds.length < 2 || isOver(game)) return null;
    var best = null;
    standings(game).forEach(function (row) {
      if (!(row.average > 0)) return;
      var n = Math.ceil(row.need / row.average);
      if (best === null || n < best) best = n;
    });
    return best;
  }

  // The biggest deficit the winner came back from, over the course of the game.
  function comeback(game) {
    if (!game.winners || game.winners.length !== 1) return 0;
    var w = game.winners[0], run = running(game), mode = game.rules.mode, most = 0;
    run.forEach(function (tt, i) {
      if (i === 0) return;
      game.sides.forEach(function (s) {
        if (s.id === w) return;
        var behind = mode === 'low' ? tt[w] - tt[s.id] : tt[s.id] - tt[w];
        if (behind > most) most = behind;
      });
    });
    return round2(most);
  }

  /* ---------- Players and stats ---------- */

  function emptyState() {
    return { version: VERSION, players: [], games: [], settings: { keepAwake: true, sound: true, big: false } };
  }

  function addPlayer(state, name, now) {
    var clean = String(name || '').trim().slice(0, 40);
    if (!clean) return null;
    var found = findPlayer(state, clean);
    if (found) return found;
    var p = { id: uid('p'), name: clean, color: COLORS[state.players.length % COLORS.length], created: now || Date.now() };
    state.players.push(p);
    return p;
  }
  function findPlayer(state, name) {
    var key = String(name || '').trim().toLowerCase();
    for (var i = 0; i < state.players.length; i++) if (state.players[i].name.toLowerCase() === key) return state.players[i];
    return null;
  }
  function playerById(state, id) {
    for (var i = 0; i < state.players.length; i++) if (state.players[i].id === id) return state.players[i];
    return null;
  }

  // Players who played recently come first in the setup screen.
  function recentPlayers(state) {
    var last = {};
    state.games.forEach(function (g) { g.sides.forEach(function (s) { s.members.forEach(function (m) { last[m] = Math.max(last[m] || 0, g.updated); }); }); });
    return state.players.slice().sort(function (a, b) { return (last[b.id] || b.created) - (last[a.id] || a.created); });
  }

  function sideOfPlayer(game, pid) {
    for (var i = 0; i < game.sides.length; i++) if (game.sides[i].members.indexOf(pid) >= 0) return game.sides[i];
    return null;
  }

  // Wins, streaks and records across finished games. presetId narrows to one kind of game.
  function stats(state, presetId) {
    var games = state.games.filter(function (g) { return g.endedAt && g.rounds.length && (!presetId || g.rules.preset === presetId); })
      .sort(function (a, b) { return a.endedAt - b.endedAt; });
    var per = {};
    state.players.forEach(function (p) { per[p.id] = { id: p.id, name: p.name, color: p.color, played: 0, wins: 0, streak: 0, best: 0, rounds: 0, roundWins: 0, rate: 0 }; });
    var records = { bestRound: null, comeback: null, longest: null, closest: null };
    var kinds = {};
    games.forEach(function (g) {
      kinds[g.rules.preset] = (kinds[g.rules.preset] || 0) + 1;
      var winSides = g.winners;
      g.sides.forEach(function (s) {
        var won = winSides.indexOf(s.id) >= 0;
        var rw = 0;
        g.rounds.forEach(function (r) { if (roundWinners(g, r).indexOf(s.id) >= 0) rw++; });
        s.members.forEach(function (m) {
          var p = per[m];
          if (!p) return;
          p.played++; p.rounds += roundsPlayedBy(g, s.id); p.roundWins += rw;
          if (won) { p.wins++; p.streak++; p.best = Math.max(p.best, p.streak); } else p.streak = 0;
        });
      });
      g.rounds.forEach(function (r) {
        Object.keys(r.scores).forEach(function (sid) {
          var v = r.scores[sid];
          var good = g.rules.mode === 'high';
          if (!good) return; // "best round" only means something when more is better
          if (!records.bestRound || v > records.bestRound.value) records.bestRound = { value: v, side: sid, game: g.id };
        });
      });
      var cb = comeback(g);
      if (cb > 0 && (!records.comeback || cb > records.comeback.value)) records.comeback = { value: cb, side: g.winners[0], game: g.id };
      if (!records.longest || g.rounds.length > records.longest.value) records.longest = { value: g.rounds.length, game: g.id };
      var st = standings(g);
      if (st.length > 1 && g.winners.length === 1 && !st[1].out) {
        var gap = round2(Math.abs(st[0].total - st[1].total));
        if (!records.closest || gap < records.closest.value) records.closest = { value: gap, game: g.id };
      }
    });
    var players = Object.keys(per).map(function (k) { return per[k]; }).filter(function (p) { return p.played; });
    players.forEach(function (p) { p.rate = p.played ? Math.round((p.wins / p.played) * 100) : 0; });
    players.sort(function (a, b) { return b.wins - a.wins || b.rate - a.rate || a.name.localeCompare(b.name); });
    return { games: games.length, players: players, records: records, kinds: kinds };
  }

  // How two players did when they played against each other (not on the same team).
  function headToHead(state, a, b) {
    var res = { games: 0, a: 0, b: 0, draws: 0 };
    state.games.forEach(function (g) {
      if (!g.endedAt || !g.rounds.length) return;
      var sa = sideOfPlayer(g, a), sb = sideOfPlayer(g, b);
      if (!sa || !sb || sa === sb) return;
      res.games++;
      var wa = g.winners.indexOf(sa.id) >= 0, wb = g.winners.indexOf(sb.id) >= 0;
      if (wa && !wb) res.a++; else if (wb && !wa) res.b++; else res.draws++;
    });
    return res;
  }

  // Rematch: same people, same rules, the deal moves on one seat.
  function rematch(game, now) {
    var g = newGame({
      title: game.title, rules: game.rules,
      sides: game.sides.map(function (s) { return { name: s.name, color: s.color, members: s.members, start: s.start }; }),
      dealer: (game.dealer + 1) % Math.max(1, seating(game).length)
    }, now);
    return g;
  }

  /* ---------- Sharing and files ---------- */

  // Plain text summary. labels: { title, round(n), winner, out, date } supplied by the page in its language.
  function shareText(game, labels) {
    var lines = [labels.title + (labels.date ? ' · ' + labels.date : '')];
    standings(game).forEach(function (row) {
      var won = game.winners.indexOf(row.id) >= 0;
      lines.push(row.rank + '. ' + row.name + ': ' + labels.num(row.total) + (row.out ? ' (' + labels.out + ')' : '') + (won ? ' ' + labels.winner : ''));
    });
    lines.push(labels.rounds);
    return lines.join('\n');
  }

  function csvCell(v) {
    var s = String(v == null ? '' : v);
    if (/^[=+\-@\t\r]/.test(s) && !/^-?\d/.test(s)) s = "'" + s;
    return /[",\n;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  // One line per side per round, for a spreadsheet.
  function toCSV(state, head) {
    var rows = [head];
    state.games.slice().sort(function (a, b) { return a.created - b.created; }).forEach(function (g) {
      var run = running(g);
      g.rounds.forEach(function (r, i) {
        g.sides.forEach(function (s) {
          if (!(s.id in r.scores)) return;
          rows.push([new Date(r.at).toISOString().slice(0, 10), g.title, g.rules.preset, i + 1, s.name, r.scores[s.id], run[i + 1][s.id], g.winners.indexOf(s.id) >= 0 ? 1 : 0]);
        });
      });
    });
    return rows.map(function (r) { return r.map(csvCell).join(','); }).join('\r\n') + '\r\n';
  }

  // Reads saved data or a backup, keeping what is sound and dropping what is not.
  function loadState(raw) {
    var st = emptyState();
    if (!raw || typeof raw !== 'object') return st;
    var ids = {};
    (Array.isArray(raw.players) ? raw.players : []).forEach(function (p) {
      if (!p || typeof p.id !== 'string' || ids[p.id]) return;
      var name = String(p.name || '').trim().slice(0, 40);
      if (!name) return;
      ids[p.id] = true;
      st.players.push({ id: p.id, name: name, color: /^#[0-9a-f]{6}$/i.test(p.color) ? p.color : COLORS[st.players.length % COLORS.length], created: isNum(p.created) ? p.created : 0 });
    });
    var gids = {};
    (Array.isArray(raw.games) ? raw.games : []).forEach(function (g) {
      if (!g || typeof g.id !== 'string' || gids[g.id] || !Array.isArray(g.sides) || !g.sides.length) return;
      var sides = [], sids = {};
      g.sides.forEach(function (s, i) {
        if (!s || typeof s.id !== 'string' || sids[s.id]) return;
        var members = (Array.isArray(s.members) ? s.members : []).filter(function (m) { return ids[m]; });
        if (!members.length) return;
        sids[s.id] = true;
        sides.push({ id: s.id, name: String(s.name || '').trim().slice(0, 60) || '?', color: /^#[0-9a-f]{6}$/i.test(s.color) ? s.color : COLORS[i % COLORS.length], members: members, start: isNum(s.start) ? s.start : 0 });
      });
      if (!sides.length) return;
      var rules = makeRules(g.rules && g.rules.preset, g.rules || {});
      var rounds = (Array.isArray(g.rounds) ? g.rounds : []).map(function (r) {
        if (!r || typeof r.scores !== 'object' || !r.scores) return null;
        var sc = {};
        Object.keys(r.scores).forEach(function (k) { if (sids[k] && isNum(r.scores[k])) sc[k] = r.scores[k]; });
        if (!Object.keys(sc).length) return null;
        return { id: typeof r.id === 'string' ? r.id : uid('r'), scores: sc, at: isNum(r.at) ? r.at : 0, note: typeof r.note === 'string' ? r.note.slice(0, 120) : '' };
      }).filter(Boolean);
      gids[g.id] = true;
      var game = {
        id: g.id, title: String(g.title || '').slice(0, 60), rules: rules, sides: sides, rounds: rounds,
        dealer: Math.max(0, g.dealer | 0), created: isNum(g.created) ? g.created : 0, updated: isNum(g.updated) ? g.updated : 0,
        endedAt: isNum(g.endedAt) ? g.endedAt : null, winners: [], manual: !!g.manual
      };
      if (game.manual) game.winners = (Array.isArray(g.winners) ? g.winners : []).filter(function (w) { return sids[w]; });
      else settle(game, game.endedAt || game.updated);
      st.games.push(game);
    });
    var s = raw.settings || {};
    st.settings.keepAwake = s.keepAwake !== false;
    st.settings.sound = s.sound !== false;
    st.settings.big = !!s.big;
    return st;
  }

  /* ---------- Little table tools ---------- */

  function rollDice(n, sides, rnd) {
    var r = rnd || Math.random, out = [];
    for (var i = 0; i < n; i++) out.push(1 + Math.floor(r() * sides));
    return out;
  }
  function pickOne(list, rnd) { return list.length ? list[Math.floor((rnd || Math.random)() * list.length)] : null; }

  return {
    VERSION: VERSION, MODES: MODES, ENDS: ENDS, ENTRIES: ENTRIES, COLORS: COLORS, PRESETS: PRESETS, MAX_SIDES: MAX_SIDES,
    preset: preset, uid: uid, clone: clone, parseScore: parseScore,
    makeRules: makeRules, checkSetup: checkSetup, newGame: newGame, sideById: sideById,
    running: running, totals: totals, knockedOut: knockedOut, evaluate: evaluate, settle: settle,
    finishNow: finishNow, reopen: reopen, isOver: isOver,
    winnerScores: winnerScores, otherShare: otherShare, activeSides: activeSides, checkRound: checkRound,
    addRound: addRound, editRound: editRound, deleteRound: deleteRound,
    seating: seating, dealerFor: dealerFor, roundWinners: roundWinners, standings: standings, roundsLeft: roundsLeft, comeback: comeback,
    emptyState: emptyState, addPlayer: addPlayer, findPlayer: findPlayer, playerById: playerById, recentPlayers: recentPlayers, sideOfPlayer: sideOfPlayer,
    stats: stats, headToHead: headToHead, rematch: rematch,
    shareText: shareText, toCSV: toCSV, loadState: loadState, rollDice: rollDice, pickOne: pickOne
  };
});
