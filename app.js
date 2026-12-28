/* Scorely: the page. Draws the games, the board and the stats, takes rounds, and keeps undo. */
(function () {
  'use strict';

  var C = window.ScorelyCore;
  var I = window.ScorelyI18n;
  var DATA_KEY = 'scorely.data';
  var PREFS_KEY = 'scorely.prefs';

  var state = C.emptyState();
  var prefs = { lang: null, theme: 'system' };
  var lang = 'en';
  var undoStack = [];
  var toastTimer = null;
  var lastFocus = null;
  var draft = null;                     // the game being set up
  var ui = { kind: '', showAll: false, entryEach: false, pick: null, h2h: ['', ''], statsKind: '' };
  var wake = null;
  var tools = { dice: 2, rolls: [], timer: 60, left: 60, running: false, tick: null, who: null, coin: null, starters: null };

  var $ = function (sel, el) { return (el || document).querySelector(sel); };
  var $$ = function (sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); };

  function t(key, vars) { return I.t(lang, key, vars); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function locale() { return I.LANGS[lang].locale; }
  function num(n) { return n == null ? '' : new Intl.NumberFormat(locale(), { maximumFractionDigits: 2 }).format(n); }
  function signed(n) { return n > 0 ? '+' + num(n) : n < 0 ? '\u2212' + num(-n) : num(0); }
  function fmtDate(ms) { return new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(ms)); }
  function fmtTime(ms) { return new Intl.DateTimeFormat(locale(), { hour: '2-digit', minute: '2-digit' }).format(new Date(ms)); }
  function when(ms) {
    var d = new Date(ms), n = new Date();
    if (d.toDateString() === n.toDateString()) return t('todayAt', { time: fmtTime(ms) });
    var y = new Date(n.getTime() - 86400000);
    if (d.toDateString() === y.toDateString()) return t('yesterdayAt', { time: fmtTime(ms) });
    return fmtDate(ms);
  }
  function duration(ms) {
    var min = Math.max(1, Math.round(ms / 60000));
    if (min < 60) return t('minutesN', { n: min });
    var h = Math.floor(min / 60), m = min % 60;
    return m ? t('hoursMinutes', { h: h, m: m }) : t('hoursN', { n: h });
  }
  function gameById(id) { for (var i = 0; i < state.games.length; i++) if (state.games[i].id === id) return state.games[i]; return null; }
  function presetName(id) { return t('preset_' + id); }
  function gameName(g) { return g.title || presetName(g.rules.preset); }
  function playerName(id) { var p = C.playerById(state, id); return p ? p.name : '?'; }

  // One line that says how this game is won.
  function ruleLine(r) {
    if (r.ends === 'target') return r.mode === 'high' ? t('rule_targetHigh', { n: num(r.target) }) : t('rule_targetLow', { n: num(r.target) });
    if (r.ends === 'elimination') return t('rule_elim', { n: num(r.target) });
    if (r.ends === 'rounds') return r.mode === 'high' ? t('rule_roundsHigh', { n: r.rounds }) : t('rule_roundsLow', { n: r.rounds });
    return r.mode === 'high' ? t('rule_freeHigh') : t('rule_freeLow');
  }

  /* ---------- Icons ---------- */

  var ICONS = {
    domino: '<rect x="7" y="2.5" width="10" height="19" rx="2.4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M7.5 12h9" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="7.2" r="1.3" fill="currentColor"/><circle cx="10" cy="15" r="1.2" fill="currentColor"/><circle cx="14" cy="18" r="1.2" fill="currentColor"/>',
    cards: '<rect x="3.5" y="5" width="11" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="1.8" transform="rotate(-10 9 12.5)"/><rect x="9.5" y="4" width="11" height="15" rx="2" fill="var(--card)" stroke="currentColor" stroke-width="1.8" transform="rotate(8 15 11.5)"/><path d="M15.4 9.3c.9-1.5 3-.8 2.6.9-.3 1.1-2.4 2.6-2.4 2.6s-2.2-1.2-2.6-2.3c-.5-1.6 1.5-2.6 2.4-1.2z" fill="currentColor"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/>',
    flag: '<path d="M7 21V3.5l10 4-10 4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><ellipse cx="12" cy="20.5" rx="7" ry="1.6" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="15.5" cy="18.5" r="1.3" fill="currentColor"/>',
    bulb: '<path d="M9 17h6M10 20.5h4M12 3a6 6 0 0 0-3.5 10.9c.4.3.5.7.5 1.1v.5h6V15c0-.4.2-.8.5-1.1A6 6 0 0 0 12 3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>',
    sliders: '<path d="M5 6h8M17 6h2M5 12h2M11 12h8M5 18h10M19 18h0" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><circle cx="15" cy="6" r="2" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="9" cy="12" r="2" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="17" cy="18" r="2" fill="none" stroke="currentColor" stroke-width="1.8"/>',
    trophy: '<path d="M8 4h8v4.5a4 4 0 0 1-8 0zM8 6H5.2a3 3 0 0 0 3 4.2M16 6h2.8a3 3 0 0 1-3 4.2M12 12.5V16M8.5 20.5h7M10 16h4v4.5h-4z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"/>',
    up: '<path d="M6 14l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
    down: '<path d="M6 10l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
    share: '<path d="M12 3v12M7.5 7.5L12 3l4.5 4.5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
    big: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    more: '<circle cx="5" cy="12" r="1.8" fill="currentColor"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/><circle cx="19" cy="12" r="1.8" fill="currentColor"/>',
    deal: '<rect x="4" y="6" width="9" height="13" rx="1.8" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M15 8.5l3.8 1.3-3.3 9.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
    sun: '<circle cx="12" cy="12" r="4" fill="currentColor"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    moon: '<path d="M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9z" fill="currentColor"/>'
  };
  var PRESET_ICON = { dominoes: 'domino', dominoes151: 'domino', belote: 'cards', tarneeb: 'cards', chkobba: 'cards', rummy: 'cards', hearts: 'heart', minigolf: 'flag', quiz: 'bulb', custom: 'sliders' };
  function icon(name, cls) { return '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + ICONS[name] + '</svg>'; }

  /* ---------- Saving and undo ---------- */

  function save() {
    try { localStorage.setItem(DATA_KEY, JSON.stringify(state)); return true; }
    catch (e) { toast(t('saveFailed')); return false; }
  }
  function savePrefs() { try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch (e) {} }
  function loadAll() {
    try { prefs = Object.assign(prefs, JSON.parse(localStorage.getItem(PREFS_KEY) || '{}')); } catch (e) {}
    try { state = C.loadState(JSON.parse(localStorage.getItem(DATA_KEY) || 'null')); } catch (e) { state = C.emptyState(); }
    lang = I.LANGS[prefs.lang] ? prefs.lang : I.detect(navigator.languages || [navigator.language || 'en']);
  }

  // Every change goes through here, so it can be undone. fn may return a message that replaces the default.
  function change(message, fn) {
    undoStack.push(JSON.stringify(state));
    if (undoStack.length > 40) undoStack.shift();
    var out = fn();
    save();
    render();
    var msg = typeof out === 'string' ? out : message;
    if (msg) toast(msg, true);
  }
  function undo() {
    if (!undoStack.length) return;
    state = C.loadState(JSON.parse(undoStack.pop()));
    save();
    render();
    toast(t('undone'));
  }

  /* ---------- Routing ---------- */

  function route() {
    var parts = location.hash.replace(/^#\/?/, '').split('/');
    if (parts[0] === 'game' && parts[1]) return { name: 'game', id: decodeURIComponent(parts[1]) };
    if (['new', 'stats', 'tools'].indexOf(parts[0]) >= 0) return { name: parts[0] };
    return { name: 'home' };
  }

  function applyLang() {
    var L = I.LANGS[lang];
    document.documentElement.lang = lang;
    document.documentElement.dir = L.dir;
    document.title = t('pageTitle');
    $$('[data-i18n]').forEach(function (el) { el.textContent = t(el.getAttribute('data-i18n')); });
    $$('[data-i18n-title]').forEach(function (el) { el.title = t(el.getAttribute('data-i18n-title')); });
    $$('[data-i18n-aria]').forEach(function (el) { el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria'))); });
    $('#lang').innerHTML = Object.keys(I.LANGS).map(function (k) {
      return '<option value="' + k + '"' + (k === lang ? ' selected' : '') + '>' + I.LANGS[k].name + '</option>';
    }).join('');
  }
  function applyTheme() {
    if (prefs.theme === 'light' || prefs.theme === 'dark') document.documentElement.dataset.theme = prefs.theme;
    else delete document.documentElement.dataset.theme;
    var dark = isDark();
    $('#theme-btn').innerHTML = icon(dark ? 'sun' : 'moon');
  }
  function isDark() {
    var th = document.documentElement.dataset.theme;
    return th === 'dark' || (!th && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  }

  function render() {
    var r = route();
    var view = $('#view');
    var active = r.name === 'game' || r.name === 'new' ? 'home' : r.name;
    $$('.tabs a').forEach(function (a) {
      var on = a.getAttribute('data-route') === active;
      a.classList.toggle('on', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    $('#new-btn').hidden = !(r.name === 'home' && state.games.length) && !(r.name === 'stats' && state.games.length);
    document.body.classList.toggle('on-game', r.name === 'game');
    if (r.name !== 'tools') stopTimer(false);
    if (r.name === 'game') {
      var g = gameById(r.id);
      if (!g) { view.innerHTML = '<p class="empty">' + esc(t('gameGone')) + '</p><p class="center"><a class="btn" href="#/">' + esc(t('backToGames')) + '</a></p>'; keepAwake(false); return; }
      view.innerHTML = renderGame(g);
      mountGame(g);
      keepAwake(!C.isOver(g) && state.settings.keepAwake);
      return;
    }
    keepAwake(false);
    if (r.name === 'new') { view.innerHTML = renderNew(); mountNew(); }
    else if (r.name === 'stats') view.innerHTML = renderStats();
    else if (r.name === 'tools') view.innerHTML = renderTools();
    else view.innerHTML = state.games.length ? renderHome() : renderWelcome();
  }

  /* ---------- Welcome and home ---------- */

  function renderWelcome() {
    return '<section class="welcome"><div class="welcome-art" aria-hidden="true">' + boardArt() + '</div>' +
      '<h1>' + esc(t('welcomeTitle')) + '</h1><p class="lead">' + esc(t('welcomeHint')) + '</p>' +
      '<ul class="pitch">' + [1, 2, 3, 4].map(function (i) { return '<li>' + esc(t('pitch' + i)) + '</li>'; }).join('') + '</ul>' +
      '<div class="row center gap"><a class="btn primary big" href="#/new">' + esc(t('startFirst')) + '</a>' +
      '<button class="btn big" type="button" data-act="sample">' + esc(t('trySample')) + '</button></div>' +
      '<p class="muted small center">' + esc(t('privacyNote')) + '</p></section>';
  }
  function boardArt() {
    var rows = [['#e11d48', 86, 'up'], ['#2563eb', 64, ''], ['#16a34a', 41, 'down']];
    return '<svg viewBox="0 0 260 150">' + rows.map(function (r, i) {
      var y = 14 + i * 44;
      return '<rect x="10" y="' + y + '" width="240" height="36" rx="10" fill="var(--card)" stroke="var(--line)"/>' +
        '<rect x="10" y="' + y + '" width="7" height="36" rx="3" fill="' + r[0] + '"/>' +
        '<rect x="28" y="' + (y + 13) + '" width="' + (60 - i * 10) + '" height="10" rx="5" fill="var(--muted)" opacity=".35"/>' +
        '<rect x="110" y="' + (y + 15) + '" width="90" height="6" rx="3" fill="var(--line)"/>' +
        '<rect x="110" y="' + (y + 15) + '" width="' + r[1] + '" height="6" rx="3" fill="' + r[0] + '"/>' +
        '<text x="236" y="' + (y + 24) + '" text-anchor="end" font-size="15" font-weight="800" fill="var(--ink)">' + (r[1] + 15) + '</text>';
    }).join('') + '<circle cx="246" cy="16" r="9" fill="var(--gold)"/><path d="M242 16l3 3 5-6" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>';
  }

  function sideChips(g, max) {
    var st = C.standings(g);
    return '<ul class="mini-board">' + st.slice(0, max || 4).map(function (row) {
      var won = g.winners.indexOf(row.id) >= 0;
      return '<li class="' + (won ? 'won' : '') + (row.out ? ' out' : '') + '"><span class="dot" style="background:' + row.color + '"></span>' +
        '<span class="nm">' + esc(row.name) + '</span><b>' + num(row.total) + '</b></li>';
    }).join('') + (st.length > (max || 4) ? '<li class="more">' + esc(t('andMore', { n: st.length - (max || 4) })) + '</li>' : '') + '</ul>';
  }

  function gameCard(g) {
    var over = C.isOver(g);
    var winners = g.winners.map(function (id) { var s = C.sideById(g, id); return s ? s.name : ''; }).join(', ');
    var meta = over
      ? (g.winners.length ? t('wonBy', { name: winners }) : t('finished'))
      : t('roundN', { n: g.rounds.length + 1 });
    return '<li><a class="game-card' + (over ? ' done' : '') + '" href="#/game/' + encodeURIComponent(g.id) + '">' +
      '<span class="gc-icon">' + icon(PRESET_ICON[g.rules.preset] || 'sliders') + '</span>' +
      '<span class="gc-main"><strong>' + esc(gameName(g)) + '</strong><small>' + esc(ruleLine(g.rules)) + '</small>' + sideChips(g, 4) + '</span>' +
      '<span class="gc-side"><span class="pill' + (over ? ' gold' : ' live') + '">' + (over && g.winners.length ? icon('trophy') : '') + esc(meta) + '</span>' +
      '<small class="muted">' + esc(when(g.endedAt || g.updated)) + '</small></span></a></li>';
  }

  function renderHome() {
    var playing = state.games.filter(function (g) { return !C.isOver(g); }).sort(function (a, b) { return b.updated - a.updated; });
    var done = state.games.filter(function (g) { return C.isOver(g); }).sort(function (a, b) { return b.endedAt - a.endedAt; });
    var kinds = {};
    done.forEach(function (g) { kinds[g.rules.preset] = true; });
    if (ui.kind && !kinds[ui.kind]) ui.kind = '';
    var shown = done.filter(function (g) { return !ui.kind || g.rules.preset === ui.kind; });
    var limit = ui.showAll ? shown.length : 12;
    var h = '<div class="page-head"><div><h1>' + esc(t('homeTitle')) + '</h1><p class="muted">' + esc(t('gamesN', { n: state.games.length })) + ' · ' + esc(t('playersN', { n: state.players.length })) + '</p></div>' +
      '<a class="btn primary" href="#/new">' + esc(t('newGame')) + '</a></div>';
    h += '<section><h2 class="section-title">' + esc(t('playingNow')) + '</h2>';
    h += playing.length ? '<ul class="game-list">' + playing.map(gameCard).join('') + '</ul>' : '<p class="empty small">' + esc(t('nothingPlaying')) + '</p>';
    h += '</section>';
    if (done.length) {
      h += '<section><div class="section-row"><h2 class="section-title">' + esc(t('finishedGames')) + '</h2>';
      var kl = Object.keys(kinds);
      if (kl.length > 1) {
        h += '<label class="inline"><span class="sr">' + esc(t('kindFilter')) + '</span><select id="kind-filter"><option value="">' + esc(t('allKinds')) + '</option>' +
          C.PRESETS.filter(function (p) { return kinds[p.id]; }).map(function (p) { return '<option value="' + p.id + '"' + (ui.kind === p.id ? ' selected' : '') + '>' + esc(presetName(p.id)) + '</option>'; }).join('') + '</select></label>';
      }
      h += '</div><ul class="game-list">' + shown.slice(0, limit).map(gameCard).join('') + '</ul>';
      if (shown.length > limit) h += '<p class="center"><button class="btn" type="button" data-act="show-all">' + esc(t('showAllN', { n: shown.length })) + '</button></p>';
      h += '</section>';
    }
    return h;
  }

  /* ---------- New game ---------- */

  function freshDraft(from) {
    if (from) {
      var teams = from.sides.some(function (s) { return s.members.length > 1; });
      var ids = C.seating(from).map(function (x) { return x.player; });
      var assign = {};
      from.sides.forEach(function (s, i) { s.members.forEach(function (m) { assign[m] = i; }); });
      return { preset: from.rules.preset, players: ids, teams: teams, teamCount: teams ? from.sides.length : 2, assign: assign,
        teamNames: teams ? from.sides.map(function (s) { return s.name; }) : [], rules: C.clone(from.rules), starts: {}, dealer: '0', title: from.title, open: false, err: [] };
    }
    return { preset: 'dominoes', players: [], teams: false, teamCount: 2, assign: {}, teamNames: [], rules: C.makeRules('dominoes'), starts: {}, dealer: '0', title: '', open: false, err: [] };
  }

  function pickPreset(id) {
    var p = C.preset(id);
    draft.preset = id;
    draft.rules = C.makeRules(id);
    draft.teams = !!p.teams;
    draft.teamCount = 2;
    draft.err = [];
  }

  // The sides the draft would make: one per player, or teams with players dealt round-robin unless moved.
  function draftSides() {
    var ps = draft.players.map(function (id) { return C.playerById(state, id); }).filter(Boolean);
    if (!draft.teams) return ps.map(function (p) { return { id: 'p:' + p.id, name: p.name, color: p.color, members: [p.id], start: draft.starts['p:' + p.id] }; });
    var n = Math.max(2, Math.min(C.MAX_SIDES, draft.teamCount));
    var sides = [];
    for (var i = 0; i < n; i++) sides.push({ id: 't:' + i, name: (draft.teamNames[i] || '').trim() || t('teamN', { n: i + 1 }), color: C.COLORS[i % C.COLORS.length], members: [], start: draft.starts['t:' + i] });
    ps.forEach(function (p, k) {
      var a = draft.assign[p.id];
      if (!(a >= 0 && a < n)) a = k % n;
      sides[a].members.push(p.id);
    });
    return sides;
  }

  function renderNew() {
    if (!draft) draft = freshDraft();
    var p = C.preset(draft.preset), r = draft.rules;
    var h = '<a href="#/" class="back">' + esc(t('back')) + '</a><div class="page-head"><div><h1>' + esc(t('newGame')) + '</h1><p class="muted">' + esc(t('newHint')) + '</p></div></div>';
    h += '<form id="new-form" class="setup" novalidate>';

    h += '<fieldset class="panel"><legend>' + esc(t('stepGame')) + '</legend><div class="preset-grid" role="radiogroup">' + C.PRESETS.map(function (x) {
      var on = x.id === draft.preset;
      return '<button type="button" class="preset' + (on ? ' on' : '') + '" role="radio" aria-checked="' + on + '" data-act="preset" data-id="' + x.id + '">' +
        icon(PRESET_ICON[x.id]) + '<strong>' + esc(presetName(x.id)) + '</strong><small>' + esc(ruleLine(C.makeRules(x.id))) + '</small></button>';
    }).join('') + '</div></fieldset>';

    // Players
    var chosen = draft.players;
    var others = C.recentPlayers(state).filter(function (pl) { return chosen.indexOf(pl.id) < 0; });
    h += '<fieldset class="panel"><legend>' + esc(t('stepPlayers')) + '</legend>';
    h += '<div class="add-player"><label class="sr" for="new-player">' + esc(t('addPlayer')) + '</label><input id="new-player" type="text" maxlength="40" autocomplete="off" placeholder="' + esc(t('addPlayerPh')) + '" enterkeyhint="done">' +
      '<button type="button" class="btn" data-act="add-player">' + esc(t('add')) + '</button></div>';
    if (others.length) h += '<div class="chip-row"><span class="muted small">' + esc(t('tapToAdd')) + '</span>' + others.slice(0, 16).map(function (pl) {
      return '<button type="button" class="chip" data-act="pick-player" data-id="' + pl.id + '"><span class="dot" style="background:' + pl.color + '"></span>' + esc(pl.name) + '</button>';
    }).join('') + '</div>';
    if (chosen.length) {
      h += '<p class="muted small">' + esc(t('seatHint')) + '</p><ol class="seat-list">' + chosen.map(function (id, i) {
        var pl = C.playerById(state, id); if (!pl) return '';
        var team = '';
        if (draft.teams) {
          var cur = draft.assign[id];
          if (!(cur >= 0 && cur < draft.teamCount)) cur = i % draft.teamCount;
          team = '<label class="sr" for="team-' + id + '">' + esc(t('team')) + '</label><select id="team-' + id + '" data-team-for="' + id + '">' +
            Array.apply(null, Array(draft.teamCount)).map(function (_, k) { return '<option value="' + k + '"' + (k === cur ? ' selected' : '') + '>' + esc((draft.teamNames[k] || '').trim() || t('teamN', { n: k + 1 })) + '</option>'; }).join('') + '</select>';
        }
        return '<li><span class="seat-n">' + (i + 1) + '</span><span class="dot" style="background:' + pl.color + '"></span><span class="nm">' + esc(pl.name) + '</span>' + team +
          '<span class="seat-tools"><button type="button" class="icon-btn sm" data-act="seat-up" data-id="' + id + '"' + (i === 0 ? ' disabled' : '') + ' aria-label="' + esc(t('moveUp', { name: pl.name })) + '">' + icon('up') + '</button>' +
          '<button type="button" class="icon-btn sm" data-act="seat-down" data-id="' + id + '"' + (i === chosen.length - 1 ? ' disabled' : '') + ' aria-label="' + esc(t('moveDown', { name: pl.name })) + '">' + icon('down') + '</button>' +
          '<button type="button" class="icon-btn sm" data-act="unpick" data-id="' + id + '" aria-label="' + esc(t('removeFromGame', { name: pl.name })) + '">\u00d7</button></span></li>';
      }).join('') + '</ol>';
    } else h += '<p class="empty small">' + esc(t('noPlayersYet')) + '</p>';

    h += '<label class="check"><input type="checkbox" id="teams-on"' + (draft.teams ? ' checked' : '') + '><span>' + esc(t('playTeams')) + '</span></label>';
    if (draft.teams) {
      h += '<div class="team-names"><label>' + esc(t('teamCount')) + ' <select id="team-count">' + [2, 3, 4, 5, 6].map(function (n) { return '<option' + (n === draft.teamCount ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label>' +
        Array.apply(null, Array(draft.teamCount)).map(function (_, k) {
          return '<label><span class="dot" style="background:' + C.COLORS[k % C.COLORS.length] + '"></span><input type="text" maxlength="40" data-team-name="' + k + '" value="' + esc(draft.teamNames[k] || '') + '" placeholder="' + esc(t('teamN', { n: k + 1 })) + '" aria-label="' + esc(t('teamNameN', { n: k + 1 })) + '"></label>';
        }).join('') + '<button type="button" class="btn sm" data-act="shuffle-teams"' + (chosen.length < 2 ? ' disabled' : '') + '>' + esc(t('shuffleTeams')) + '</button></div>';
    }
    h += '</fieldset>';

    // Rules
    h += '<details class="panel rules"' + (draft.open ? ' open' : '') + '><summary><span>' + esc(t('stepRules')) + '</span><small class="muted">' + esc(ruleLine(r)) + '</small></summary>';
    h += '<div class="grid2">';
    h += '<label>' + esc(t('whoWins')) + '<select name="mode"' + (r.ends === 'elimination' ? ' disabled' : '') + '>' + C.MODES.map(function (m) { return '<option value="' + m + '"' + (r.mode === m ? ' selected' : '') + '>' + esc(t('mode_' + m)) + '</option>'; }).join('') + '</select></label>';
    h += '<label>' + esc(t('endsWhen')) + '<select name="ends">' + C.ENDS.map(function (m) { return '<option value="' + m + '"' + (r.ends === m ? ' selected' : '') + '>' + esc(t('ends_' + m)) + '</option>'; }).join('') + '</select></label>';
    if (r.ends === 'target' || r.ends === 'elimination') h += '<label>' + esc(r.ends === 'elimination' ? t('outAt') : r.mode === 'high' ? t('playTo') : t('stopAt')) + '<input name="target" inputmode="numeric" value="' + esc(r.target == null ? '' : r.target) + '"></label>';
    if (r.ends === 'rounds') h += '<label>' + esc(t('howManyRounds')) + '<input name="rounds" inputmode="numeric" value="' + esc(r.rounds == null ? '' : r.rounds) + '"></label>';
    h += '<label>' + esc(t('scoring')) + '<select name="entry">' + C.ENTRIES.map(function (m) { return '<option value="' + m + '"' + (r.entry === m ? ' selected' : '') + '>' + esc(t('entry_' + m)) + '</option>'; }).join('') + '</select></label>';
    h += '<label>' + esc(t('roundTotal')) + '<input name="roundTotal" inputmode="numeric" placeholder="' + esc(t('optional')) + '" value="' + esc(r.roundTotal || '') + '"><small class="muted">' + esc(t('roundTotalHint')) + '</small></label>';
    h += '</div>';
    if (r.entry === 'winner') h += '<label class="check"><input type="checkbox" name="countOthers"' + (r.countOthers ? ' checked' : '') + '><span>' + esc(t('countOthers')) + '</span></label>';
    var sides = draftSides();
    if (sides.length) {
      h += '<h3 class="mini-title">' + esc(t('headStarts')) + '</h3><p class="muted small">' + esc(t('headStartsHint')) + '</p><div class="grid3">' + sides.map(function (s) {
        return '<label><span><span class="dot" style="background:' + s.color + '"></span>' + esc(s.name) + '</span><input inputmode="numeric" data-start="' + s.id + '" value="' + esc(draft.starts[s.id] != null ? draft.starts[s.id] : '') + '" placeholder="0"></label>';
      }).join('') + '</div>';
    }
    h += '</details>';

    // Final touches
    h += '<fieldset class="panel"><legend>' + esc(t('stepStart')) + '</legend><div class="grid2">';
    var seatNames = C.seating({ sides: sides.map(function (s) { return { id: s.id, members: s.members }; }) }).map(function (x) { return playerName(x.player); });
    h += '<label>' + esc(t('firstDealer')) + '<select name="dealer"><option value="random"' + (draft.dealer === 'random' ? ' selected' : '') + '>' + esc(t('pickRandom')) + '</option>' +
      seatNames.map(function (n, i) { return '<option value="' + i + '"' + (String(i) === draft.dealer ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') + '</select></label>';
    h += '<label>' + esc(t('gameTitle')) + '<input name="title" maxlength="60" value="' + esc(draft.title) + '" placeholder="' + esc(presetName(draft.preset)) + '"></label></div>';
    if (draft.err.length) h += '<ul class="errors" role="alert">' + draft.err.map(function (e) { return '<li>' + esc(t('err_' + e, { n: p.min })) + '</li>'; }).join('') + '</ul>';
    h += '<button type="submit" class="btn primary big wide">' + esc(t('startGame')) + '</button></fieldset></form>';
    return h;
  }

  function readRulesForm(f) {
    var r = draft.rules;
    var v = function (n) { var el = f.querySelector('[name="' + n + '"]'); return el ? el.value : null; };
    var over = { mode: v('mode') || r.mode, ends: v('ends') || r.ends, entry: v('entry') || r.entry };
    var tg = v('target'); if (tg !== null) over.target = tg === '' ? NaN : C.parseScore(tg); else over.target = r.target || C.preset(draft.preset).target || 100;
    var rd = v('rounds'); if (rd !== null) over.rounds = rd === '' ? NaN : C.parseScore(rd); else over.rounds = r.rounds || C.preset(draft.preset).rounds || 10;
    var rt = v('roundTotal'); over.roundTotal = rt ? C.parseScore(rt) : null;
    if (over.roundTotal === null && rt) over.roundTotal = NaN;
    var co = f.querySelector('[name="countOthers"]'); over.countOthers = co ? co.checked : r.countOthers;
    if (over.target === null) over.target = NaN;
    if (over.rounds === null) over.rounds = NaN;
    draft.rules = C.makeRules(draft.preset, over);
    if (over.roundTotal !== null && isNaN(over.roundTotal)) draft.rules.roundTotal = NaN;
    var tt = v('title'); if (tt !== null) draft.title = tt;
    var dl = v('dealer'); if (dl !== null) draft.dealer = dl;
    $$('[data-start]', f).forEach(function (el) {
      var n = el.value.trim() === '' ? null : C.parseScore(el.value);
      if (el.value.trim() === '') delete draft.starts[el.getAttribute('data-start')];
      else draft.starts[el.getAttribute('data-start')] = n === null ? NaN : n;
    });
    $$('[data-team-name]', f).forEach(function (el) { draft.teamNames[+el.getAttribute('data-team-name')] = el.value; });
    var det = $('details.rules', f); if (det) draft.open = det.open;
  }

  function redrawNew(focusSel) {
    var y = window.scrollY;
    $('#view').innerHTML = renderNew();
    mountNew();
    window.scrollTo(0, y);
    if (focusSel && $(focusSel)) $(focusSel).focus();
  }

  function mountNew() {
    var f = $('#new-form');
    if (!f) return;
    f.addEventListener('submit', function (e) { e.preventDefault(); readRulesForm(f); startGame(); });
    f.addEventListener('change', function (e) {
      var el = e.target;
      if (el.id === 'teams-on') { readRulesForm(f); draft.teams = el.checked; draft.starts = {}; redrawNew('#teams-on'); return; }
      if (el.id === 'team-count') { readRulesForm(f); draft.teamCount = +el.value; draft.starts = {}; redrawNew('#team-count'); return; }
      if (el.hasAttribute('data-team-for')) { readRulesForm(f); draft.assign[el.getAttribute('data-team-for')] = +el.value; redrawNew('#' + el.id); return; }
      if (['mode', 'ends', 'entry', 'countOthers'].indexOf(el.name) >= 0) { readRulesForm(f); draft.open = true; redrawNew('[name="' + el.name + '"]'); }
    });
    f.addEventListener('toggle', function () { var det = $('details.rules', f); if (det && draft) draft.open = det.open; }, true);
    var inp = $('#new-player');
    if (inp) inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); addDraftPlayer(); } });
  }

  function addDraftPlayer() {
    var f = $('#new-form'), inp = $('#new-player');
    if (!inp) return;
    var name = inp.value.trim();
    if (!name) { inp.focus(); return; }
    readRulesForm(f);
    var pl = C.findPlayer(state, name);
    if (!pl) { undoStack.push(JSON.stringify(state)); pl = C.addPlayer(state, name); save(); }
    if (draft.players.indexOf(pl.id) < 0) {
      if (draft.players.length >= (draft.teams ? 24 : C.MAX_SIDES)) { toast(t('err_tooMany')); return; }
      draft.players.push(pl.id);
    }
    redrawNew('#new-player');
  }

  function startGame() {
    var p = C.preset(draft.preset);
    var sides = draftSides();
    var errs = C.checkSetup({ rules: draft.rules, sides: sides });
    if (!errs.length && sides.length < p.min && draft.preset !== 'custom') errs.push('needAtLeast');
    if (!errs.length && draft.teams && sides.some(function (s) { return !s.members.length; })) errs.push('emptyTeam');
    draft.err = errs;
    if (errs.length) { redrawNew(); var el = $('.errors'); if (el) el.scrollIntoView({ block: 'center' }); return; }
    var seats = C.seating({ sides: sides });
    var dealer = draft.dealer === 'random' ? Math.floor(Math.random() * Math.max(1, seats.length)) : (+draft.dealer || 0);
    var g;
    change(null, function () {
      g = C.newGame({ title: draft.title, rules: draft.rules, sides: sides.map(function (s) { return { name: s.name, color: s.color, members: s.members, start: s.start }; }), dealer: dealer });
      state.games.push(g);
      draft = null;
      location.hash = '#/game/' + encodeURIComponent(g.id);
    });
    if (draft === null && g && dealer >= 0 && seats.length) toast(t('dealsFirst', { name: playerName(seats[dealer % seats.length].player) }));
  }

  /* ---------- The board ---------- */

  function renderGame(g) {
    var over = C.isOver(g), r = g.rules;
    var st = C.standings(g);
    var big = state.settings.big;
    var ev = C.evaluate(g);
    var h = '<a href="#/" class="back">' + esc(t('backToGames')) + '</a>';
    h += '<div class="page-head game-head"><div><h1>' + esc(gameName(g)) + '</h1><p class="muted">' + esc(ruleLine(r)) + ' · ' +
      esc(over ? t('roundsN', { n: g.rounds.length }) : t('roundN', { n: g.rounds.length + 1 })) + '</p></div>' +
      '<div class="head-tools"><button class="icon-btn" type="button" data-act="big" aria-pressed="' + big + '" title="' + esc(t('bigView')) + '" aria-label="' + esc(t('bigView')) + '">' + icon('big') + '</button>' +
      '<button class="icon-btn" type="button" data-act="share" data-id="' + g.id + '" title="' + esc(t('shareScores')) + '" aria-label="' + esc(t('shareScores')) + '">' + icon('share') + '</button>' +
      '<button class="icon-btn" type="button" data-act="game-menu" data-id="' + g.id + '" title="' + esc(t('moreActions')) + '" aria-label="' + esc(t('moreActions')) + '">' + icon('more') + '</button></div></div>';

    if (over) h += winnerBanner(g);
    else {
      var info = [];
      var d = C.dealerFor(g, g.rounds.length);
      if (d) info.push('<span class="deal">' + icon('deal') + esc(t('dealsNow', { name: playerName(d.player) })) + '</span>');
      var left = C.roundsLeft(g);
      if (left != null && r.ends === 'rounds') info.push('<span>' + esc(t('roundsToGo', { n: left })) + '</span>');
      else if (left != null) info.push('<span>' + esc(t('paceLeft', { n: left })) + '</span>');
      if (state.settings.keepAwake && wake) info.push('<span class="muted">' + esc(t('screenOn')) + '</span>');
      if (info.length) h += '<p class="board-info">' + info.join('') + '</p>';
      if (ev.tie) h += '<p class="notice">' + esc(t('tieAtTop', { names: ev.tied.map(function (id) { return C.sideById(g, id).name; }).join(', ') })) + '</p>';
    }

    h += '<ol class="board' + (big ? ' big' : '') + '">' + st.map(function (row) {
      var won = g.winners.indexOf(row.id) >= 0;
      var leader = !over && row.rank === 1 && g.rounds.length && !row.out;
      var pct = null, pctCls = '';
      if (r.target && r.mode === 'high') pct = Math.max(0, Math.min(100, row.total / r.target * 100));
      if (r.target && r.mode === 'low') { pct = Math.max(0, Math.min(100, row.total / r.target * 100)); pctCls = pct > 80 ? ' danger' : pct > 60 ? ' warn' : ''; }
      var note = '';
      if (row.out) note = t('outAfter', { n: row.outRound });
      else if (!over && row.need != null) note = row.need > 0 ? t('needsN', { n: num(row.need) }) : t('reached');
      else if (!over && row.room != null) note = row.room > 0 ? t('roomN', { n: num(row.room) }) : t('reached');
      else if (g.rounds.length && row.rank > 1) note = t('behindN', { n: num(row.gap) });
      var members = row.members.length > 1 ? '<small class="members">' + esc(row.members.map(playerName).join(' & ')) + '</small>' : '';
      var move = row.move > 0 ? '<span class="move up" title="' + esc(t('movedUp')) + '">' + icon('up') + '</span>' : row.move < 0 ? '<span class="move down" title="' + esc(t('movedDown')) + '">' + icon('down') + '</span>' : '';
      return '<li class="row-card' + (won ? ' won' : '') + (leader ? ' lead' : '') + (row.out ? ' out' : '') + '" style="--c:' + row.color + '">' +
        '<span class="rank" aria-label="' + esc(t('rankN', { n: row.rank })) + '">' + (won ? icon('trophy') : row.rank) + '</span>' +
        '<span class="who"><strong>' + esc(row.name) + '</strong>' + members + (pct != null ? '<span class="bar' + pctCls + '"><i style="width:' + pct.toFixed(1) + '%"></i></span>' : '') +
        '<small class="muted">' + esc(note) + '</small></span>' +
        '<span class="score"><b>' + num(row.total) + '</b>' + (row.last != null && g.rounds.length ? '<small class="last">' + esc(signed(row.last)) + '</small>' : '') + move + '</span></li>';
    }).join('') + '</ol>';

    if (!over) h += roundPanel(g);
    else h += '<div class="row center gap end-actions"><button class="btn primary big" type="button" data-act="rematch" data-id="' + g.id + '">' + esc(t('rematch')) + '</button>' +
      '<a class="btn big" href="#/new" data-act="new-like" data-id="' + g.id + '">' + esc(t('newWithChanges')) + '</a></div>';

    if (g.rounds.length) {
      h += '<section class="panel"><h2 class="section-title">' + esc(t('scoreSheet')) + '</h2>' + roundsTable(g) + '</section>';
      if (g.rounds.length > 1) h += '<section class="panel"><h2 class="section-title">' + esc(t('chartTitle')) + '</h2>' + chart(g) + '</section>';
    }
    return h;
  }

  function winnerBanner(g) {
    var names = g.winners.map(function (id) { var s = C.sideById(g, id); return s ? s.name : ''; });
    var title = !names.length ? t('noWinner') : names.length > 1 ? t('sharedWin', { names: names.join(', ') }) : t('winsTitle', { name: names[0] });
    var bits = [t('roundsN', { n: g.rounds.length })];
    if (g.endedAt && g.created && g.endedAt - g.created > 60000 && g.endedAt - g.created < 86400000) bits.push(duration(g.endedAt - g.created));
    var cb = C.comeback(g);
    if (cb > 0) bits.push(t('cameBack', { n: num(cb) }));
    return '<div class="winner-banner" role="status">' + icon('trophy', 'big-trophy') + '<div><strong>' + esc(title) + '</strong><small>' + esc(bits.join(' · ')) + '</small></div>' +
      (g.manual ? '<button class="btn sm" type="button" data-act="reopen" data-id="' + g.id + '">' + esc(t('keepPlaying')) + '</button>' : '') + '</div>';
  }

  function roundPanel(g) {
    var r = g.rules;
    var active = C.activeSides(g);
    var each = r.entry === 'each' || ui.entryEach;
    var h = '<form class="panel round-form" id="round-form" data-id="' + g.id + '" novalidate><div class="section-row"><h2 class="section-title">' + esc(t('roundN', { n: g.rounds.length + 1 })) + '</h2>';
    if (r.entry === 'winner') h += '<button type="button" class="link" data-act="entry-toggle">' + esc(each ? t('pickWinnerInstead') : t('typeEachInstead')) + '</button>';
    h += '</div>';
    var tot = C.totals(g);
    if (each) {
      h += '<div class="entry-list">' + active.map(function (s, i) {
        return '<div class="entry" style="--c:' + s.color + '"><label for="sc-' + s.id + '"><span class="dot"></span>' + esc(s.name) + '</label>' +
          '<button type="button" class="icon-btn sm sign" data-act="flip" data-for="sc-' + s.id + '" aria-label="' + esc(t('flipSign', { name: s.name })) + '">\u00b1</button>' +
          '<input id="sc-' + s.id + '" data-side="' + s.id + '" inputmode="decimal" autocomplete="off" placeholder="0"' + (i === 0 ? ' autofocus' : '') + ' enterkeyhint="' + (i === active.length - 1 ? 'done' : 'next') + '">' +
          '<span class="preview" data-preview="' + s.id + '">' + num(tot[s.id]) + '</span></div>';
      }).join('') + '</div>';
      if (r.roundTotal && g.sides.length === 2) h += '<p class="muted small">' + esc(t('roundTotalOn', { n: num(r.roundTotal) })) + '</p>';
    } else {
      h += '<p class="muted small">' + esc(t('whoWonRound')) + '</p><div class="winner-pick" role="radiogroup">' + active.map(function (s) {
        var on = ui.pick === s.id;
        return '<button type="button" class="chip big' + (on ? ' on' : '') + '" role="radio" aria-checked="' + on + '" data-act="pick-winner" data-id="' + s.id + '" style="--c:' + s.color + '"><span class="dot"></span>' + esc(s.name) + '</button>';
      }).join('') + '</div>';
      if (ui.pick && C.sideById(g, ui.pick) && active.some(function (s) { return s.id === ui.pick; })) {
        if (r.countOthers) {
          h += '<p class="muted small">' + esc(t('othersHold')) + '</p><div class="entry-list">' + active.filter(function (s) { return s.id !== ui.pick; }).map(function (s, i) {
            return '<div class="entry" style="--c:' + s.color + '"><label for="lo-' + s.id + '"><span class="dot"></span>' + esc(s.name) + '</label>' +
              '<input id="lo-' + s.id + '" data-left="' + s.id + '" inputmode="numeric" autocomplete="off" placeholder="0"' + (i === 0 ? ' autofocus' : '') + '></div>';
          }).join('') + '</div><p class="sum-line" id="sum-line">' + esc(t('scoresThisRound', { name: C.sideById(g, ui.pick).name, n: num(0) })) + '</p>';
        } else {
          h += '<label class="points">' + esc(t('pointsFor', { name: C.sideById(g, ui.pick).name })) + '<input id="win-points" inputmode="decimal" autocomplete="off" autofocus placeholder="0"></label>';
        }
      }
    }
    h += '<div class="round-foot"><label class="sr" for="round-note">' + esc(t('roundNote')) + '</label><input id="round-note" maxlength="120" placeholder="' + esc(t('roundNotePh')) + '">' +
      '<button type="submit" class="btn primary">' + esc(t('saveRound')) + '</button></div><p class="error" id="round-err" role="alert"></p></form>';
    return h;
  }

  function mountGame(g) {
    var f = $('#round-form');
    if (!f) return;
    var tot = C.totals(g);
    var preview = function () {
      $$('[data-side]', f).forEach(function (el) {
        var v = C.parseScore(el.value);
        var p = $('[data-preview="' + el.getAttribute('data-side') + '"]', f);
        if (p) { p.textContent = '\u2192 ' + num(round2(tot[el.getAttribute('data-side')] + (v || 0))); p.classList.toggle('bad', el.value.trim() !== '' && v === null); }
      });
      var sl = $('#sum-line');
      if (sl && ui.pick) {
        var s = 0;
        $$('[data-left]', f).forEach(function (el) { s += C.parseScore(el.value) || 0; });
        sl.textContent = t('scoresThisRound', { name: C.sideById(g, ui.pick).name, n: num(round2(s)) });
      }
    };
    f.addEventListener('input', function (e) {
      var el = e.target;
      if (el.hasAttribute('data-side')) {
        el.removeAttribute('data-auto');
        var v = C.parseScore(el.value);
        var o = C.otherShare(g, el.getAttribute('data-side'), v);
        if (o) {
          var other = $('[data-side="' + o.id + '"]', f);
          if (other && (other.value.trim() === '' || other.hasAttribute('data-auto'))) { other.value = String(o.value); other.setAttribute('data-auto', ''); }
        }
      }
      preview();
    });
    f.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' || e.target.tagName !== 'INPUT' || e.target.id === 'round-note') return;
      var ins = $$('input[data-side], input[data-left]', f);
      var i = ins.indexOf(e.target);
      if (i >= 0 && i < ins.length - 1) { e.preventDefault(); ins[i + 1].focus(); ins[i + 1].select(); }
    });
    f.addEventListener('submit', function (e) { e.preventDefault(); submitRound(g, f); });
    preview();
  }
  function round2(n) { return Math.round(n * 100) / 100; }

  function submitRound(g, f) {
    var err = $('#round-err', f);
    var scores = {}, bad = false;
    var each = g.rules.entry === 'each' || ui.entryEach;
    if (each) {
      $$('[data-side]', f).forEach(function (el) {
        if (el.value.trim() === '') return;
        var v = C.parseScore(el.value);
        if (v === null) bad = true; else scores[el.getAttribute('data-side')] = v;
      });
    } else {
      if (!ui.pick) { err.textContent = t('err_pickWinner'); return; }
      if (g.rules.countOthers) {
        var left = {};
        $$('[data-left]', f).forEach(function (el) {
          if (el.value.trim() === '') return;
          var v = C.parseScore(el.value);
          if (v === null) bad = true; else left[el.getAttribute('data-left')] = v;
        });
        scores = C.winnerScores(g, ui.pick, null, left);
      } else {
        var pv = $('#win-points', f).value;
        var pts = C.parseScore(pv);
        if (pv.trim() !== '' && pts === null) bad = true;
        scores = C.winnerScores(g, ui.pick, pts || 0);
      }
    }
    var errs = bad ? ['badScore'] : C.checkRound(g, scores);
    if (errs.length) { err.textContent = t('err_' + errs[0]); var first = $('input', f); if (first) first.focus(); return; }
    var wasOver = C.isOver(g);
    var note = $('#round-note', f).value;
    change(null, function () {
      C.addRound(g, scores, Date.now(), note);
      ui.pick = null;
      ui.entryEach = false;
      return t('roundSaved', { n: g.rounds.length });
    });
    if (!wasOver && C.isOver(g)) celebrate();
    else { var nf = $('#round-form input[data-side], #round-form [data-act="pick-winner"]'); if (nf) nf.focus(); }
  }

  function roundsTable(g) {
    var run = C.running(g);
    var head = '<tr><th scope="col">#</th>' + g.sides.map(function (s) { return '<th scope="col" style="--c:' + s.color + '"><span class="dot"></span>' + esc(s.name) + '</th>'; }).join('') + '<th scope="col"><span class="sr">' + esc(t('edit')) + '</span></th></tr>';
    var start = g.sides.some(function (s) { return s.start; })
      ? '<tr class="start"><th scope="row">' + esc(t('headStartShort')) + '</th>' + g.sides.map(function (s) { return '<td>' + num(s.start) + '</td>'; }).join('') + '<td></td></tr>' : '';
    var body = g.rounds.map(function (r, i) {
      var w = C.roundWinners(g, r);
      var d = C.dealerFor(g, i);
      return '<tr><th scope="row" title="' + esc(d ? t('dealtBy', { name: playerName(d.player) }) : '') + '">' + (i + 1) + (r.note ? '<small class="note">' + esc(r.note) + '</small>' : '') + '</th>' + g.sides.map(function (s) {
        if (!(s.id in r.scores)) return '<td class="na">\u2013</td>';
        return '<td class="' + (w.indexOf(s.id) >= 0 ? 'best' : '') + '"><span>' + esc(signed(r.scores[s.id])) + '</span><small>' + num(run[i + 1][s.id]) + '</small></td>';
      }).join('') + '<td><button type="button" class="icon-btn sm" data-act="edit-round" data-id="' + g.id + '" data-rid="' + r.id + '" aria-label="' + esc(t('editRoundN', { n: i + 1 })) + '">\u270e</button></td></tr>';
    }).join('');
    var tot = run[run.length - 1];
    var foot = '<tr class="tot"><th scope="row">' + esc(t('total')) + '</th>' + g.sides.map(function (s) { return '<td>' + num(tot[s.id]) + '</td>'; }).join('') + '<td></td></tr>';
    return '<div class="table-wrap"><table class="sheet"><thead>' + head + '</thead><tbody>' + start + body + '</tbody><tfoot>' + foot + '</tfoot></table></div>';
  }

  // Running totals as lines, with the target as a dashed line.
  function chart(g) {
    var run = C.running(g), W = 600, H = 220, P = 32;
    var vals = [];
    run.forEach(function (tt) { Object.keys(tt).forEach(function (k) { vals.push(tt[k]); }); });
    if (g.rules.target) vals.push(g.rules.target);
    var lo = Math.min(0, Math.min.apply(null, vals)), hi = Math.max.apply(null, vals);
    if (hi === lo) hi = lo + 1;
    var x = function (i) { return P + (W - P - 12) * (i / (run.length - 1)); };
    var y = function (v) { return H - 22 - (H - 40) * ((v - lo) / (hi - lo)); };
    var h = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(t('chartTitle')) + '" dir="ltr">';
    [0, 0.5, 1].forEach(function (f) {
      var v = lo + (hi - lo) * f;
      h += '<line x1="' + P + '" x2="' + (W - 12) + '" y1="' + y(v) + '" y2="' + y(v) + '" class="grid"/><text x="' + (P - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end" class="axis">' + esc(num(Math.round(v))) + '</text>';
    });
    if (g.rules.target) h += '<line x1="' + P + '" x2="' + (W - 12) + '" y1="' + y(g.rules.target) + '" y2="' + y(g.rules.target) + '" class="target"/>';
    g.sides.forEach(function (s) {
      var pts = run.map(function (tt, i) { return x(i).toFixed(1) + ',' + y(tt[s.id]).toFixed(1); });
      h += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="' + s.color + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>';
      var last = run.length - 1;
      h += '<circle cx="' + x(last) + '" cy="' + y(run[last][s.id]) + '" r="4.5" fill="' + s.color + '"><title>' + esc(s.name + ': ' + num(run[last][s.id])) + '</title></circle>';
    });
    var step = Math.max(1, Math.ceil((run.length - 1) / 10));
    for (var i = 0; i < run.length; i += step) h += '<text x="' + x(i) + '" y="' + (H - 4) + '" text-anchor="middle" class="axis">' + i + '</text>';
    h += '</svg><ul class="legend">' + g.sides.map(function (s) { return '<li><span class="dot" style="background:' + s.color + '"></span>' + esc(s.name) + '</li>'; }).join('') +
      (g.rules.target ? '<li><span class="dash"></span>' + esc(t('targetLine', { n: num(g.rules.target) })) + '</li>' : '') + '</ul>';
    return h;
  }

  function editRoundDialog(g, rid) {
    var idx = -1;
    g.rounds.forEach(function (r, i) { if (r.id === rid) idx = i; });
    if (idx < 0) return;
    var r = g.rounds[idx];
    var body = '<form id="edit-round" novalidate><div class="entry-list">' + Object.keys(r.scores).map(function (sid) {
      var s = C.sideById(g, sid);
      return '<div class="entry" style="--c:' + s.color + '"><label for="er-' + sid + '"><span class="dot"></span>' + esc(s.name) + '</label><input id="er-' + sid + '" data-er="' + sid + '" inputmode="decimal" value="' + esc(r.scores[sid]) + '"></div>';
    }).join('') + '</div><p class="error" id="er-err" role="alert"></p><div class="row between actions"><button type="button" class="btn danger" id="er-del">' + esc(t('deleteRound')) + '</button>' +
      '<span class="row gap"><button type="button" class="btn" data-act="close">' + esc(t('cancel')) + '</button><button type="submit" class="btn primary">' + esc(t('save')) + '</button></span></div></form>';
    openDialog(t('editRoundN', { n: idx + 1 }), body, function (b) {
      $('#edit-round', b).addEventListener('submit', function (e) {
        e.preventDefault();
        var sc = {}, bad = false;
        $$('[data-er]', b).forEach(function (el) { var v = el.value.trim() === '' ? 0 : C.parseScore(el.value); if (v === null) bad = true; else sc[el.getAttribute('data-er')] = v; });
        if (bad) { $('#er-err', b).textContent = t('err_badScore'); return; }
        var wasOver = C.isOver(g);
        closeDialog();
        change(t('roundChanged', { n: idx + 1 }), function () { C.editRound(g, rid, sc); });
        if (!wasOver && C.isOver(g)) celebrate();
      });
      $('#er-del', b).addEventListener('click', function () {
        closeDialog();
        change(t('roundDeleted', { n: idx + 1 }), function () { C.deleteRound(g, rid); });
      });
    });
  }

  function gameMenu(g) {
    var over = C.isOver(g);
    var b = '<div class="menu-list">' +
      (over ? (g.manual ? '<button class="btn wide" data-act="reopen" data-id="' + g.id + '">' + esc(t('keepPlaying')) + '</button>' : '') : '<button class="btn wide" data-act="finish" data-id="' + g.id + '"' + (g.rounds.length ? '' : ' disabled') + '>' + esc(t('finishNow')) + '</button>') +
      '<button class="btn wide" data-act="rematch" data-id="' + g.id + '">' + esc(t('rematch')) + '</button>' +
      '<button class="btn wide" data-act="rename" data-id="' + g.id + '">' + esc(t('renameGame')) + '</button>' +
      '<button class="btn wide" data-act="share" data-id="' + g.id + '">' + esc(t('shareScores')) + '</button>' +
      '<button class="btn wide danger" data-act="delete-game" data-id="' + g.id + '">' + esc(t('deleteGame')) + '</button></div>';
    openDialog(gameName(g), b);
  }

  function renameDialog(g) {
    openDialog(t('renameGame'), '<form id="rename-form"><label>' + esc(t('gameTitle')) + '<input name="title" maxlength="60" value="' + esc(g.title) + '" placeholder="' + esc(presetName(g.rules.preset)) + '" autofocus></label>' +
      '<div class="row end actions"><button type="button" class="btn" data-act="close">' + esc(t('cancel')) + '</button><button class="btn primary">' + esc(t('save')) + '</button></div></form>', function (b) {
      $('#rename-form', b).addEventListener('submit', function (e) {
        e.preventDefault();
        var v = $('[name="title"]', b).value.trim().slice(0, 60);
        closeDialog();
        change(t('saved'), function () { g.title = v; });
      });
    });
  }

  function shareGame(g) {
    var text = C.shareText(g, {
      title: gameName(g), date: fmtDate(g.endedAt || g.updated), winner: '\u2605', out: t('outShort'), num: num,
      rounds: t('roundsN', { n: g.rounds.length }) + ' · ' + ruleLine(g.rules)
    });
    copyOrShare(text);
  }
  function copyOrShare(text) {
    if (navigator.share) { navigator.share({ text: text }).catch(function () {}); return; }
    copyText(text, function () { toast(t('copied')); });
  }
  function copyText(text, done) {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done); });
    else fallbackCopy(text, done);
  }
  function fallbackCopy(text, done) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); done(); } catch (e) { toast(t('copyFailed')); }
    document.body.removeChild(ta);
  }

  /* ---------- Win, sound and screen ---------- */

  function celebrate() {
    sound([523, 659, 784, 1047]);
    if (navigator.vibrate) try { navigator.vibrate([60, 40, 120]); } catch (e) {}
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var box = $('#confetti');
    var colors = C.COLORS;
    var html = '';
    for (var i = 0; i < 70; i++) {
      html += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;background:' + colors[i % colors.length] + ';animation-delay:' + (Math.random() * 0.6).toFixed(2) + 's;animation-duration:' + (1.6 + Math.random() * 1.4).toFixed(2) + 's;transform:rotate(' + Math.floor(Math.random() * 360) + 'deg)"></i>';
    }
    box.innerHTML = html;
    box.classList.add('on');
    setTimeout(function () { box.classList.remove('on'); box.innerHTML = ''; }, 3600);
  }

  var audio = null;
  function sound(notes) {
    if (!state.settings.sound) return;
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audio = audio || new Ctx();
      notes.forEach(function (f, i) {
        var o = audio.createOscillator(), gn = audio.createGain();
        var at = audio.currentTime + i * 0.12;
        o.type = 'triangle'; o.frequency.value = f;
        gn.gain.setValueAtTime(0.0001, at);
        gn.gain.exponentialRampToValueAtTime(0.25, at + 0.02);
        gn.gain.exponentialRampToValueAtTime(0.0001, at + 0.3);
        o.connect(gn); gn.connect(audio.destination);
        o.start(at); o.stop(at + 0.32);
      });
    } catch (e) {}
  }

  // Keeps the phone's screen on while a game is open, where the browser allows it.
  function keepAwake(on) {
    if (on && !wake && navigator.wakeLock && document.visibilityState === 'visible') {
      navigator.wakeLock.request('screen').then(function (l) {
        wake = l;
        l.addEventListener('release', function () { if (wake === l) wake = null; });
      }).catch(function () {});
    } else if (!on && wake) { var l = wake; wake = null; l.release().catch(function () {}); }
  }

  /* ---------- Stats ---------- */

  function renderStats() {
    var kinds = {};
    state.games.forEach(function (g) { if (g.endedAt) kinds[g.rules.preset] = true; });
    if (ui.statsKind && !kinds[ui.statsKind]) ui.statsKind = '';
    var s = C.stats(state, ui.statsKind);
    var h = '<div class="page-head"><div><h1>' + esc(t('statsTitle')) + '</h1><p class="muted">' + esc(t('statsHint')) + '</p></div>' +
      '<button class="btn" type="button" data-act="players">' + esc(t('managePlayers')) + '</button></div>';
    if (Object.keys(kinds).length > 1) {
      h += '<label class="inline">' + esc(t('kindFilter')) + ' <select id="stats-kind"><option value="">' + esc(t('allKinds')) + '</option>' +
        C.PRESETS.filter(function (p) { return kinds[p.id]; }).map(function (p) { return '<option value="' + p.id + '"' + (ui.statsKind === p.id ? ' selected' : '') + '>' + esc(presetName(p.id)) + '</option>'; }).join('') + '</select></label>';
    }
    if (!s.games) return h + '<p class="empty">' + esc(t('statsEmpty')) + '</p>';
    var rounds = 0;
    state.games.forEach(function (g) { if (g.endedAt && (!ui.statsKind || g.rules.preset === ui.statsKind)) rounds += g.rounds.length; });
    h += '<div class="tiles"><div class="tile"><b>' + num(s.games) + '</b><span>' + esc(t('tileGames')) + '</span></div>' +
      '<div class="tile"><b>' + num(rounds) + '</b><span>' + esc(t('tileRounds')) + '</span></div>' +
      '<div class="tile"><b>' + num(s.players.length) + '</b><span>' + esc(t('tilePlayers')) + '</span></div></div>';

    h += '<section class="panel"><h2 class="section-title">' + esc(t('leaderboard')) + '</h2><div class="table-wrap"><table class="leader"><thead><tr><th scope="col">' + esc(t('player')) + '</th><th scope="col">' + esc(t('colPlayed')) + '</th><th scope="col">' + esc(t('colWins')) + '</th><th scope="col">' + esc(t('colRate')) + '</th><th scope="col">' + esc(t('colStreak')) + '</th><th scope="col">' + esc(t('colBest')) + '</th></tr></thead><tbody>' +
      s.players.map(function (p, i) {
        return '<tr><th scope="row"><span class="medal m' + (i + 1) + '">' + (i + 1) + '</span><span class="dot" style="background:' + p.color + '"></span>' + esc(p.name) + '</th><td>' + num(p.played) + '</td><td><b>' + num(p.wins) + '</b></td>' +
          '<td><span class="rate"><i style="width:' + p.rate + '%"></i></span>' + esc(t('percent', { n: p.rate })) + '</td><td>' + num(p.streak) + '</td><td>' + num(p.best) + '</td></tr>';
      }).join('') + '</tbody></table></div></section>';

    var rec = s.records, items = [];
    var sideName = function (gid, sid) { var g = gameById(gid); var sd = g && C.sideById(g, sid); return sd ? sd.name : '?'; };
    var link = function (gid, text) { return '<a href="#/game/' + encodeURIComponent(gid) + '">' + esc(text) + '</a>'; };
    if (rec.bestRound) items.push(['recBestRound', t('recBestRoundText', { name: sideName(rec.bestRound.game, rec.bestRound.side), n: num(rec.bestRound.value) }), rec.bestRound.game]);
    if (rec.comeback) items.push(['recComeback', t('recComebackText', { name: sideName(rec.comeback.game, rec.comeback.side), n: num(rec.comeback.value) }), rec.comeback.game]);
    if (rec.closest) items.push(['recClosest', t('recClosestText', { n: num(rec.closest.value) }), rec.closest.game]);
    if (rec.longest) items.push(['recLongest', t('roundsN', { n: rec.longest.value }), rec.longest.game]);
    if (items.length) h += '<section class="panel"><h2 class="section-title">' + esc(t('records')) + '</h2><ul class="records">' + items.map(function (it) {
      var g = gameById(it[2]);
      return '<li><span class="muted small">' + esc(t(it[0])) + '</span><strong>' + esc(it[1]) + '</strong>' + (g ? '<small>' + link(g.id, gameName(g) + ' · ' + fmtDate(g.endedAt)) + '</small>' : '') + '</li>';
    }).join('') + '</ul></section>';

    // Head to head
    var ps = s.players;
    if (ps.length >= 2) {
      if (!ui.h2h[0] || !ps.some(function (p) { return p.id === ui.h2h[0]; })) ui.h2h[0] = ps[0].id;
      if (!ui.h2h[1] || ui.h2h[1] === ui.h2h[0] || !ps.some(function (p) { return p.id === ui.h2h[1]; })) ui.h2h[1] = (ps[0].id === ui.h2h[0] ? ps[1] : ps[0]).id;
      var hh = C.headToHead(state, ui.h2h[0], ui.h2h[1]);
      var opt = function (cur) { return ps.map(function (p) { return '<option value="' + p.id + '"' + (p.id === cur ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join(''); };
      var tot = Math.max(1, hh.a + hh.b + hh.draws);
      h += '<section class="panel"><h2 class="section-title">' + esc(t('headToHead')) + '</h2><div class="h2h-pick"><label class="sr" for="h2h-a">' + esc(t('player')) + '</label><select id="h2h-a">' + opt(ui.h2h[0]) + '</select><span>' + esc(t('versus')) + '</span>' +
        '<label class="sr" for="h2h-b">' + esc(t('player')) + '</label><select id="h2h-b">' + opt(ui.h2h[1]) + '</select></div>';
      if (!hh.games) h += '<p class="muted">' + esc(t('neverFaced')) + '</p>';
      else {
        var pa = C.playerById(state, ui.h2h[0]), pb = C.playerById(state, ui.h2h[1]);
        h += '<div class="h2h"><b style="color:' + pa.color + '">' + num(hh.a) + '</b><span class="h2h-bar"><i style="width:' + (hh.a / tot * 100) + '%;background:' + pa.color + '"></i><i style="width:' + (hh.draws / tot * 100) + '%" class="draw"></i><i style="width:' + (hh.b / tot * 100) + '%;background:' + pb.color + '"></i></span><b style="color:' + pb.color + '">' + num(hh.b) + '</b></div>' +
          '<p class="muted small center">' + esc(t('facedN', { n: hh.games })) + (hh.draws ? ' · ' + esc(t('drawsN', { n: hh.draws })) : '') + '</p>';
      }
      h += '</section>';
    }

    if (!ui.statsKind) {
      var list = Object.keys(s.kinds).sort(function (a, b) { return s.kinds[b] - s.kinds[a]; });
      var most = s.kinds[list[0]] || 1;
      h += '<section class="panel"><h2 class="section-title">' + esc(t('mostPlayed')) + '</h2><ul class="bars">' + list.map(function (k) {
        return '<li><span>' + icon(PRESET_ICON[k] || 'sliders') + esc(presetName(k)) + '</span><span class="bar"><i style="width:' + (s.kinds[k] / most * 100) + '%"></i></span><b>' + num(s.kinds[k]) + '</b></li>';
      }).join('') + '</ul></section>';
    }
    return h;
  }

  function playersDialog() {
    var used = {};
    state.games.forEach(function (g) { g.sides.forEach(function (s) { s.members.forEach(function (m) { used[m] = (used[m] || 0) + 1; }); }); });
    var body = state.players.length ? '<ul class="player-edit">' + state.players.map(function (p) {
      return '<li><input type="color" value="' + p.color + '" data-pcolor="' + p.id + '" aria-label="' + esc(t('colorOf', { name: p.name })) + '">' +
        '<input type="text" maxlength="40" value="' + esc(p.name) + '" data-pname="' + p.id + '" aria-label="' + esc(t('nameOf', { name: p.name })) + '">' +
        (used[p.id] ? '<small class="muted">' + esc(t('inGamesN', { n: used[p.id] })) + '</small>' : '<button type="button" class="icon-btn sm" data-pdel="' + p.id + '" aria-label="' + esc(t('removePlayer', { name: p.name })) + '">\u00d7</button>') + '</li>';
    }).join('') + '</ul><p class="muted small">' + esc(t('playersHint')) + '</p>' : '<p class="empty">' + esc(t('noPlayersYet')) + '</p>';
    openDialog(t('managePlayers'), body, function (b) {
      b.addEventListener('change', function (e) {
        var el = e.target;
        if (el.hasAttribute('data-pname')) {
          var p = C.playerById(state, el.getAttribute('data-pname'));
          var v = el.value.trim().slice(0, 40);
          var other = C.findPlayer(state, v);
          if (!v || (other && other !== p)) { el.value = p.name; toast(t(v ? 'err_sameName' : 'err_needName')); return; }
          change(t('saved'), function () {
            var old = p.name;
            p.name = v;
            // A one-player side carries the player's name, so it follows the rename.
            state.games.forEach(function (g) { g.sides.forEach(function (s) { if (s.members.length === 1 && s.members[0] === p.id && s.name === old) s.name = v; }); });
          });
        }
        if (el.hasAttribute('data-pcolor')) {
          var pc = C.playerById(state, el.getAttribute('data-pcolor'));
          change(t('saved'), function () {
            pc.color = el.value;
            state.games.forEach(function (g) { g.sides.forEach(function (s) { if (s.members.length === 1 && s.members[0] === pc.id) s.color = el.value; }); });
          });
        }
      });
      b.addEventListener('click', function (e) {
        var x = e.target.closest('[data-pdel]');
        if (!x) return;
        var p = C.playerById(state, x.getAttribute('data-pdel'));
        closeDialog();
        change(t('playerRemoved', { name: p.name }), function () { state.players = state.players.filter(function (q) { return q !== p; }); });
      });
    });
  }

  /* ---------- Table tools ---------- */

  var PIPS = { 1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[26, 26], [50, 50], [74, 74]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]],
    5: [[27, 27], [73, 27], [50, 50], [27, 73], [73, 73]], 6: [[29, 25], [71, 25], [29, 50], [71, 50], [29, 75], [71, 75]] };
  function die(v) {
    return '<svg class="die" viewBox="0 0 100 100" role="img" aria-label="' + v + '"><rect x="5" y="5" width="90" height="90" rx="20"/>' + PIPS[v].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="9"/>'; }).join('') + '</svg>';
  }

  function renderTools() {
    var last = tools.rolls[0];
    var h = '<div class="page-head"><div><h1>' + esc(t('toolsTitle')) + '</h1><p class="muted">' + esc(t('toolsHint')) + '</p></div></div><div class="tools-grid">';

    h += '<section class="panel tool"><h2 class="section-title">' + esc(t('diceTitle')) + '</h2><div class="seg" role="radiogroup" aria-label="' + esc(t('diceCount')) + '">' + [1, 2, 3, 4, 5, 6].map(function (n) {
      return '<button type="button" role="radio" aria-checked="' + (tools.dice === n) + '" class="' + (tools.dice === n ? 'on' : '') + '" data-act="dice-n" data-n="' + n + '">' + n + '</button>';
    }).join('') + '</div><div class="dice" id="dice" aria-live="polite">' + (last ? last.map(die).join('') : Array.apply(null, Array(tools.dice)).map(function () { return die(6); }).join('')) + '</div>' +
      (last ? '<p class="center big-num">' + esc(t('diceTotal', { n: last.reduce(function (a, b) { return a + b; }, 0) })) + '</p>' : '<p class="center muted">' + esc(t('diceReady')) + '</p>') +
      '<button type="button" class="btn primary wide" data-act="roll">' + esc(t('roll')) + '</button>' +
      (tools.rolls.length > 1 ? '<p class="muted small center">' + esc(t('earlier')) + ' ' + tools.rolls.slice(1, 6).map(function (r) { return r.join('+') + '=' + r.reduce(function (a, b) { return a + b; }, 0); }).join(' · ') + '</p>' : '') + '</section>';

    // Who starts
    if (!tools.starters) {
      var live = state.games.filter(function (g) { return !C.isOver(g); }).sort(function (a, b) { return b.updated - a.updated; })[0];
      tools.starters = live ? C.seating(live).map(function (x) { return x.player; }) : C.recentPlayers(state).slice(0, 4).map(function (p) { return p.id; });
    }
    h += '<section class="panel tool"><h2 class="section-title">' + esc(t('whoStarts')) + '</h2>';
    if (state.players.length) {
      h += '<div class="chip-row">' + C.recentPlayers(state).slice(0, 12).map(function (p) {
        var on = tools.starters.indexOf(p.id) >= 0;
        return '<button type="button" class="chip' + (on ? ' on' : '') + (tools.who === p.id ? ' picked' : '') + '" aria-pressed="' + on + '" data-act="starter" data-id="' + p.id + '"><span class="dot" style="background:' + p.color + '"></span>' + esc(p.name) + '</button>';
      }).join('') + '</div>';
      h += '<p class="center big-num" id="who-out" aria-live="polite">' + (tools.who ? esc(t('startsTitle', { name: playerName(tools.who) })) : '&nbsp;') + '</p>' +
        '<button type="button" class="btn primary wide" data-act="pick-start"' + (tools.starters.length < 2 ? ' disabled' : '') + '>' + esc(t('pickSomeone')) + '</button>';
    } else h += '<p class="muted">' + esc(t('noPlayersYet')) + '</p>';
    h += '</section>';

    // Turn timer
    var R = 54, Cc = 2 * Math.PI * R, frac = tools.timer ? tools.left / tools.timer : 0;
    h += '<section class="panel tool"><h2 class="section-title">' + esc(t('turnTimer')) + '</h2><div class="seg" role="radiogroup" aria-label="' + esc(t('turnLength')) + '">' + [15, 30, 60, 90, 120].map(function (n) {
      return '<button type="button" role="radio" aria-checked="' + (tools.timer === n) + '" class="' + (tools.timer === n ? 'on' : '') + '" data-act="timer-len" data-n="' + n + '">' + esc(t('secondsShort', { n: n })) + '</button>';
    }).join('') + '</div><div class="ring' + (tools.left === 0 ? ' done' : tools.left <= 5 && tools.running ? ' hurry' : '') + '" id="ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="' + R + '" class="track"/><circle cx="60" cy="60" r="' + R + '" class="fill" stroke-dasharray="' + Cc.toFixed(1) + '" stroke-dashoffset="' + (Cc * (1 - frac)).toFixed(1) + '"/></svg><b id="ring-n">' + clock(tools.left) + '</b></div>' +
      '<div class="row center gap"><button type="button" class="btn primary" data-act="timer-go">' + esc(tools.running ? t('pause') : tools.left === tools.timer ? t('start') : tools.left === 0 ? t('again') : t('resume')) + '</button>' +
      '<button type="button" class="btn" data-act="timer-reset">' + esc(t('reset')) + '</button></div></section>';

    // Coin
    h += '<section class="panel tool"><h2 class="section-title">' + esc(t('coinTitle')) + '</h2><div class="coin' + (tools.coin ? ' ' + tools.coin : '') + '" id="coin" aria-live="polite"><span>' + esc(tools.coin === 'heads' ? t('coinHeads') : tools.coin === 'tails' ? t('coinTails') : '?') + '</span></div>' +
      '<button type="button" class="btn primary wide" data-act="flip-coin">' + esc(t('flipCoin')) + '</button></section>';
    return h + '</div>';
  }
  function clock(s) { var m = Math.floor(s / 60), r = s % 60; return m + ':' + (r < 10 ? '0' : '') + r; }

  function tickTimer() {
    tools.left = Math.max(0, tools.left - 1);
    if (tools.left === 0) { stopTimer(true); sound([880, 660, 880, 660]); if (navigator.vibrate) try { navigator.vibrate([200, 100, 200]); } catch (e) {} toast(t('timeUp')); }
    else if (tools.left <= 3) sound([1200]);
    if (route().name === 'tools') {
      var y = window.scrollY;
      $('#view').innerHTML = renderTools();
      window.scrollTo(0, y);
    }
  }
  function stopTimer(keep) {
    if (tools.tick) { clearInterval(tools.tick); tools.tick = null; }
    tools.running = false;
    if (!keep && tools.left === 0) tools.left = tools.timer;
  }

  /* ---------- Examples ---------- */

  function loadSample() {
    var s = I.sample(lang);
    change(t('sampleLoaded'), function () {
      var ps = s.players.map(function (n, i) { return C.addPlayer(state, n, Date.now() - 1000 * (10 - i)); });
      var day = 86400000, now = Date.now();
      var mk = function (preset, sides, rounds, ago, title) {
        var rules = C.makeRules(preset);
        var g = C.newGame({ title: title || '', rules: rules, sides: sides, dealer: 0 }, now - ago);
        rounds.forEach(function (r, i) {
          var sc = {};
          g.sides.forEach(function (sd, k) { if (r[k] != null) sc[sd.id] = r[k]; });
          C.addRound(g, sc, now - ago + (i + 1) * 6 * 60000);
        });
        g.updated = now - ago + rounds.length * 6 * 60000;
        if (g.endedAt) g.endedAt = g.updated;
        state.games.push(g);
        return g;
      };
      var one = function (i) { return { name: ps[i].name, color: ps[i].color, members: [ps[i].id] }; };
      mk('dominoes', [one(0), one(1), one(2)], [[23, 0, 0], [0, 31, 0], [0, 0, 18], [27, 0, 0], [0, 0, 35], [0, 24, 0], [33, 0, 0], [0, 16, 0], [21, 0, 0]], 6 * day);
      mk('belote', [{ name: s.team1, color: C.COLORS[0], members: [ps[0].id, ps[2].id] }, { name: s.team2, color: C.COLORS[1], members: [ps[1].id, ps[3].id] }],
        [[102, 60], [40, 122], [162, 0], [91, 71], [70, 92], [120, 42], [80, 82], [152, 10], [96, 66], [110, 52]], 4 * day);
      mk('rummy', [one(1), one(2), one(3), one(4)], [[12, 30, 5, 18], [25, 8, 40, 9], [14, 35, 22, 3], [30, 20, 41, 11], [9, 12, null, 7]], 2 * day);
      mk('chkobba', [one(0), one(3)], [[6, 3], [4, 7], [3, 2], [5, 5]], 3 * 3600000, s.tonight);
    });
  }

  /* ---------- Dialogs ---------- */

  function openDialog(title, body, onOpen) {
    lastFocus = document.activeElement;
    $('#dialog-title').textContent = title;
    // A fresh body each time, so listeners from an earlier dialog never run again.
    var oldBody = $('#dialog-body'), fresh = oldBody.cloneNode(false);
    oldBody.parentNode.replaceChild(fresh, oldBody);
    fresh.innerHTML = body;
    $('#dialog').hidden = false;
    $('#backdrop').hidden = false;
    document.body.classList.add('locked');
    if (onOpen) onOpen($('#dialog-body'));
    var first = $('#dialog-body [autofocus]') || $('#dialog-body input, #dialog-body select, #dialog-body button:not([disabled])');
    (first || $('#dialog-x')).focus();
  }
  function closeDialog() {
    $('#dialog').hidden = true;
    $('#backdrop').hidden = true;
    document.body.classList.remove('locked');
    if (lastFocus && document.body.contains(lastFocus)) lastFocus.focus();
  }
  function confirmDialog(title, hint, okLabel, onOk) {
    openDialog(title, '<p class="muted">' + esc(hint) + '</p><div class="row end actions"><button class="btn" data-act="close">' + esc(t('cancel')) + '</button>' +
      '<button class="btn danger" id="confirm-ok">' + esc(okLabel) + '</button></div>', function (body) {
      $('#confirm-ok', body).addEventListener('click', function () { closeDialog(); onOk(); });
    });
  }

  function settingsDialog() {
    var s = state.settings;
    var body = '<div class="settings"><label>' + esc(t('language')) + '<select id="set-lang">' + Object.keys(I.LANGS).map(function (k) { return '<option value="' + k + '"' + (k === lang ? ' selected' : '') + '>' + I.LANGS[k].name + '</option>'; }).join('') + '</select></label>' +
      '<fieldset><legend>' + esc(t('theme')) + '</legend><div class="seg">' + ['system', 'light', 'dark'].map(function (k) {
        return '<label><input type="radio" name="theme" value="' + k + '"' + ((prefs.theme || 'system') === k ? ' checked' : '') + '><span>' + esc(t('theme_' + k)) + '</span></label>';
      }).join('') + '</div></fieldset>' +
      '<label class="check"><input type="checkbox" id="set-awake"' + (s.keepAwake ? ' checked' : '') + '><span>' + esc(t('keepAwake')) + '<small class="muted">' + esc(t('keepAwakeHint')) + '</small></span></label>' +
      '<label class="check"><input type="checkbox" id="set-sound"' + (s.sound ? ' checked' : '') + '><span>' + esc(t('sounds')) + '</span></label>' +
      '<h3 class="mini-title">' + esc(t('yourData')) + '</h3><p class="muted small">' + esc(t('privacyNote')) + '</p><div class="row wrap gap">' +
      '<button class="btn" data-act="export">' + esc(t('backup')) + '</button><label class="btn file">' + esc(t('restore')) + '<input type="file" id="restore-file" accept="application/json,.json"></label>' +
      '<button class="btn" data-act="export-csv"' + (state.games.length ? '' : ' disabled') + '>' + esc(t('exportCsv')) + '</button>' +
      '<button class="btn danger" data-act="erase"' + (state.games.length || state.players.length ? '' : ' disabled') + '>' + esc(t('eraseAll')) + '</button></div>' +
      '<h3 class="mini-title">' + esc(t('shortcuts')) + '</h3><p class="muted small">' + esc(t('shortcutsList')) + '</p></div>';
    openDialog(t('settings'), body, function (b) {
      $('#set-lang', b).addEventListener('change', function (e) { closeDialog(); setLang(e.target.value); settingsDialog(); });
      $$('[name="theme"]', b).forEach(function (r) { r.addEventListener('change', function () { prefs.theme = r.value; savePrefs(); applyTheme(); }); });
      $('#set-awake', b).addEventListener('change', function (e) { state.settings.keepAwake = e.target.checked; save(); if (route().name === 'game') render(); });
      $('#set-sound', b).addEventListener('change', function (e) { state.settings.sound = e.target.checked; save(); });
      $('#restore-file', b).addEventListener('change', function (e) {
        var file = e.target.files && e.target.files[0];
        if (!file) return;
        var rd = new FileReader();
        rd.onload = function () {
          var data;
          try { data = JSON.parse(rd.result); } catch (err) { toast(t('restoreBad')); return; }
          var next = C.loadState(data);
          if (!next.games.length && !next.players.length) { toast(t('restoreBad')); return; }
          closeDialog();
          change(t('restored', { n: next.games.length }), function () { state = next; });
        };
        rd.readAsText(file);
      });
    });
  }

  function download(name, type, text) {
    var blob = new Blob([text], { type: type });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  function setLang(l) {
    lang = l;
    prefs.lang = l;
    savePrefs();
    applyLang();
    applyTheme();
    render();
  }

  function toast(msg, canUndo) {
    var el = $('#toast');
    $('#toast-msg').textContent = msg;
    $('#toast-undo').hidden = !canUndo;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, canUndo ? 6000 : 2600);
  }

  /* ---------- Events ---------- */

  function onClick(e) {
    var b = e.target.closest('[data-act]');
    if (!b || b.disabled) return;
    var act = b.getAttribute('data-act');
    var id = b.getAttribute('data-id');
    var g = id ? gameById(id) : null;
    var f = $('#new-form');
    switch (act) {
      case 'close': closeDialog(); break;
      case 'sample': loadSample(); break;
      case 'show-all': ui.showAll = true; render(); break;
      case 'preset': readRulesForm(f); pickPreset(id); redrawNew('[data-act="preset"][data-id="' + id + '"]'); break;
      case 'add-player': addDraftPlayer(); break;
      case 'pick-player':
        readRulesForm(f);
        if (draft.players.length >= (draft.teams ? 24 : C.MAX_SIDES)) { toast(t('err_tooMany')); break; }
        draft.players.push(id); redrawNew('#new-player'); break;
      case 'unpick': readRulesForm(f); draft.players = draft.players.filter(function (x) { return x !== id; }); delete draft.assign[id]; redrawNew(); break;
      case 'seat-up': case 'seat-down': {
        readRulesForm(f);
        var i = draft.players.indexOf(id), j = act === 'seat-up' ? i - 1 : i + 1;
        if (i >= 0 && j >= 0 && j < draft.players.length) { draft.players[i] = draft.players[j]; draft.players[j] = id; }
        redrawNew('[data-act="' + act + '"][data-id="' + id + '"]');
        break;
      }
      case 'shuffle-teams': {
        readRulesForm(f);
        var order = draft.players.slice().sort(function () { return Math.random() - 0.5; });
        order.forEach(function (pid, k) { draft.assign[pid] = k % draft.teamCount; });
        redrawNew('[data-act="shuffle-teams"]');
        toast(t('teamsShuffled'));
        break;
      }
      case 'new-like':
        e.preventDefault();
        if (g) { draft = freshDraft(g); location.hash = '#/new'; if (route().name === 'new') render(); }
        break;
      case 'big': change(null, function () { state.settings.big = !state.settings.big; }); break;
      case 'share': if (g) { closeDialog(); shareGame(g); } break;
      case 'game-menu': if (g) gameMenu(g); break;
      case 'rename': if (g) { closeDialog(); renameDialog(g); } break;
      case 'finish': if (g) { closeDialog(); change(t('gameFinished'), function () { C.finishNow(g); }); celebrate(); } break;
      case 'reopen': if (g) { closeDialog(); change(t('gameReopened'), function () { C.reopen(g); }); } break;
      case 'rematch':
        if (g) {
          closeDialog();
          var ng;
          change(null, function () { ng = C.rematch(g); state.games.push(ng); location.hash = '#/game/' + encodeURIComponent(ng.id); });
          var d = C.dealerFor(ng, 0);
          toast(t('rematchStarted') + (d ? ' ' + t('dealsFirst', { name: playerName(d.player) }) : ''), true);
        }
        break;
      case 'delete-game':
        if (g) { closeDialog(); confirmDialog(t('deleteGameQ', { name: gameName(g) }), t('deleteGameHint'), t('deleteGame'), function () {
          change(t('gameDeleted'), function () { state.games = state.games.filter(function (x) { return x !== g; }); location.hash = '#/'; });
        }); }
        break;
      case 'edit-round': if (g) editRoundDialog(g, b.getAttribute('data-rid')); break;
      case 'entry-toggle': ui.entryEach = !ui.entryEach; ui.pick = null; render(); break;
      case 'pick-winner': {
        ui.pick = id;
        var y = window.scrollY;
        render();
        window.scrollTo(0, y);
        var nx = $('#round-form [data-left], #win-points');
        if (nx) nx.focus(); else { var pb = $('[data-act="pick-winner"][data-id="' + id + '"]'); if (pb) pb.focus(); }
        break;
      }
      case 'flip': {
        var inp = $('#' + b.getAttribute('data-for'));
        if (inp) {
          var v = C.parseScore(inp.value);
          inp.value = v === null || v === 0 ? '-' : String(-v);
          inp.dispatchEvent(new Event('input', { bubbles: true }));
          inp.focus();
        }
        break;
      }
      case 'players': playersDialog(); break;
      case 'dice-n': tools.dice = +b.getAttribute('data-n'); tools.rolls = []; render(); break;
      case 'roll':
        tools.rolls.unshift(C.rollDice(tools.dice, 6));
        tools.rolls = tools.rolls.slice(0, 6);
        render();
        var dc = $('#dice'); if (dc) { dc.classList.remove('shake'); void dc.offsetWidth; dc.classList.add('shake'); }
        sound([300]);
        break;
      case 'starter': {
        var k = tools.starters.indexOf(id);
        if (k >= 0) tools.starters.splice(k, 1); else tools.starters.push(id);
        tools.who = null; render(); break;
      }
      case 'pick-start': spinStarter(); break;
      case 'timer-len': stopTimer(false); tools.timer = tools.left = +b.getAttribute('data-n'); render(); break;
      case 'timer-go':
        if (tools.running) { stopTimer(true); render(); break; }
        if (tools.left === 0) tools.left = tools.timer;
        tools.running = true;
        tools.tick = setInterval(tickTimer, 1000);
        render();
        break;
      case 'timer-reset': stopTimer(false); tools.left = tools.timer; render(); break;
      case 'flip-coin':
        tools.coin = Math.random() < 0.5 ? 'heads' : 'tails';
        render();
        var cn = $('#coin'); if (cn) { cn.classList.remove('spin'); void cn.offsetWidth; cn.classList.add('spin'); }
        break;
      case 'export':
        download('scorely-backup-' + new Date().toISOString().slice(0, 10) + '.json', 'application/json', JSON.stringify(Object.assign({ app: 'scorely', exported: new Date().toISOString() }, state)));
        break;
      case 'export-csv':
        download('scorely-' + new Date().toISOString().slice(0, 10) + '.csv', 'text/csv', C.toCSV(state, [t('csvDate'), t('csvGame'), t('csvKind'), t('csvRound'), t('csvSide'), t('csvPoints'), t('csvTotal'), t('csvWon')]));
        break;
      case 'erase':
        closeDialog();
        confirmDialog(t('eraseQ'), t('eraseHint'), t('eraseAll'), function () {
          change(t('erased'), function () { var st = state.settings; state = C.emptyState(); state.settings = st; draft = null; location.hash = '#/'; });
        });
        break;
    }
  }

  // Lights up names in turn, slowing down, and stops on one picked at random.
  function spinStarter() {
    var pool = tools.starters.filter(function (id) { return C.playerById(state, id); });
    if (pool.length < 2) return;
    var final = C.pickOne(pool);
    var steps = 12 + pool.length * 2, i = 0;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var land = function () { tools.who = final; render(); sound([660, 990]); };
    if (reduce) { land(); return; }
    var startAt = (pool.indexOf(final) - steps % pool.length + pool.length * 4) % pool.length;
    (function step() {
      var cur = pool[(startAt + i) % pool.length];
      $$('[data-act="starter"]').forEach(function (c) { c.classList.toggle('picked', c.getAttribute('data-id') === cur); });
      var out = $('#who-out'); if (out) out.innerHTML = esc(playerName(cur));
      if (i >= steps) { land(); return; }
      i++;
      setTimeout(step, 50 + i * i * 1.6);
    })();
  }

  function onChange(e) {
    var el = e.target;
    if (el.id === 'kind-filter') { ui.kind = el.value; ui.showAll = false; render(); }
    else if (el.id === 'stats-kind') { ui.statsKind = el.value; render(); }
    else if (el.id === 'h2h-a' || el.id === 'h2h-b') { ui.h2h[el.id === 'h2h-a' ? 0 : 1] = el.value; render(); $('#' + el.id).focus(); }
  }

  function init() {
    loadAll();
    applyLang();
    applyTheme();
    render();
    document.addEventListener('click', onClick);
    document.addEventListener('change', onChange);
    $('#lang').addEventListener('change', function (e) { setLang(e.target.value); });
    $('#theme-btn').addEventListener('click', function () {
      prefs.theme = isDark() ? 'light' : 'dark';
      savePrefs();
      applyTheme();
    });
    $('#settings-btn').addEventListener('click', settingsDialog);
    $('#new-btn').addEventListener('click', function () { draft = null; });
    $('#dialog-x').addEventListener('click', closeDialog);
    $('#backdrop').addEventListener('click', closeDialog);
    $('#toast-undo').addEventListener('click', function () { $('#toast').hidden = true; undo(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !$('#dialog').hidden) { closeDialog(); return; }
      if (e.key === 'Tab' && !$('#dialog').hidden) {
        var f = $$('#dialog button:not([disabled]), #dialog input, #dialog select, #dialog a[href]').filter(function (x) { return x.offsetParent !== null || x.id === 'dialog-x'; });
        if (f.length) {
          if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
          else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
        }
        return;
      }
      var tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.ctrlKey || e.metaKey || e.altKey || !$('#dialog').hidden) return;
      var k = e.key.toLowerCase();
      if (k === 'n') { e.preventDefault(); draft = null; if (route().name === 'new') render(); else location.hash = '#/new'; }
      else if (k === 'g') location.hash = '#/';
      else if (k === 's') location.hash = '#/stats';
      else if (k === 't') location.hash = '#/tools';
      else if (k === 'z' && undoStack.length) undo();
      else if (k === 'r' && route().name === 'tools') { var rb = $('[data-act="roll"]'); if (rb) rb.click(); }
    });
    window.addEventListener('hashchange', function () {
      if (route().name !== 'game') { ui.pick = null; ui.entryEach = false; }
      render();
      window.scrollTo(0, 0);
    });
    window.addEventListener('storage', function (e) { if (e.key === DATA_KEY) { loadAll(); render(); } });
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible' && route().name === 'game') {
        var g = gameById(route().id);
        if (g) keepAwake(!C.isOver(g) && state.settings.keepAwake);
      }
    });
    if (window.matchMedia) {
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      if (mq.addEventListener) mq.addEventListener('change', applyTheme);
    }
    if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(function () {});
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
