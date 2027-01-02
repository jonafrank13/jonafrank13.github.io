import { Game, HOST, MAX_PLAYERS, completes } from './game.js';
import { CODE_LENGTH, cleanCode } from '../shared/util.js';
import { HostLink, PlayerLink, randomId, useWifiAddress } from '../shared/net.js';
import { whoCount, whoHTML, whoList } from '../shared/who.js';
import { CALLS } from './calls.js';
import { invite, inviteHTML, qrSVG } from '../shared/invite.js';
import { openHelp } from '../shared/help.js';

const app = document.getElementById('app');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const $ = (id) => document.getElementById(id);
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

const store = {
  get(key) { try { return JSON.parse(localStorage.getItem(`housie-${key}`)); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(`housie-${key}`, JSON.stringify(value)); } catch { /* private mode */ } },
  drop(key) { try { localStorage.removeItem(`housie-${key}`); } catch { /* private mode */ } },
};
const session = {
  get(key) { try { return sessionStorage.getItem(`housie-${key}`); } catch { return null; } },
  set(key, value) { try { sessionStorage.setItem(`housie-${key}`, value); } catch { /* private mode */ } },
};

// Change a part of the page only when it differs, so focus and scrolling stay put.
function fill(id, html) {
  const el = $(id);
  if (el && el.shown !== html) { el.innerHTML = html; el.shown = html; }
}

function toast(text, bad) {
  for (const old of [...$('toast').children]) if (old.textContent === text) old.remove();
  const el = document.createElement('div');
  el.textContent = text;
  if (bad) el.className = 'bad';
  $('toast').append(el);
  while ($('toast').children.length > 3) $('toast').firstChild.remove();
  setTimeout(() => el.remove(), 5500);
}

// ---- Sound, and keeping the screen on ----

const prefs = { sound: true, lang: 'en-IN', ...store.get('prefs') };
const savePrefs = () => store.set('prefs', prefs);

function speak(text, lang = 'en-IN') {
  if (!prefs.sound || !window.speechSynthesis) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang;
  const voices = speechSynthesis.getVoices();
  const same = (v) => v.lang.replace('_', '-').toLowerCase();
  const voice = voices.find((v) => same(v) === lang.toLowerCase()) || voices.find((v) => same(v).startsWith(lang.slice(0, 2)));
  if (voice) u.voice = voice;
  u.rate = 0.95;
  speechSynthesis.speak(u);
}
function speakNumber(n) {
  window.speechSynthesis?.cancel();
  if (prefs.lang !== 'en-IN') speak(String(n), prefs.lang);
  else speak(`${CALLS[n - 1]}. ${n > 9 ? `${Math.floor(n / 10)}, ${n % 10}. ${n}` : `Number ${n}`}.`);
}

let awake;
async function stayAwake() {
  try { if (!awake || awake.released) awake = await navigator.wakeLock.request('screen'); } catch { /* not supported */ }
}

// ---- Shared pieces ----

const coin = (n, cls = '') => `<div class="coin ${cls} ${n ? '' : 'empty'}"><span>${n || ''}</span></div>`;
const trail = (called, size) => called.slice(-size - 1, -1).reverse().map((n) => coin(n, 's')).join('');
const board = (called) => {
  const set = new Set(called);
  const last = called[called.length - 1];
  return Array.from({ length: 90 }, (_, i) => `<span class="${set.has(i + 1) ? 'on' : ''} ${last === i + 1 ? 'last' : ''}">${i + 1}</span>`).join('');
};
const wonBy = (p) => p.winners.map((w) => w.name).join(', ');

function prizeButtons(view, canClaim) {
  return view.prizes.map((p) => {
    const won = p.winners.length > 0;
    const note = won ? `Won by ${wonBy(p)}` : p.worth;
    const inside = `<b>${esc(p.name)}</b>${note ? `<small>${esc(note)}</small>` : ''}`;
    return canClaim
      ? `<button class="prize ${won ? 'won' : ''}" data-act="claim" data-id="${p.id}" ${p.closed ? 'disabled' : ''}>${inside}</button>`
      : `<div class="prize ${won ? 'won' : ''}">${inside}</div>`;
  }).join('');
}

const winnersList = (view) => `<div class="prizes">${view.prizes.map((p) => `<div class="prize"><b>${esc(p.name)}</b><small>${esc([wonBy(p) || 'Nobody', p.worth].filter(Boolean).join(', '))}</small></div>`).join('')}</div>`;

// The numbers a player has marked, kept on their own device for the current round.
const marks = {
  key: '',
  by: {},
  load(key) {
    if (this.key === key) return;
    const saved = store.get('marks');
    this.key = key;
    this.by = saved?.key === key ? saved.by : {};
  },
  of(no) { return new Set(this.by[no] || []); },
  toggle(no, n) {
    const set = this.of(no);
    if (!set.delete(n)) set.add(n);
    this.by[no] = [...set];
    store.set('marks', { key: this.key, by: this.by });
    return set.has(n);
  },
};
const marked = (view, ticket) => (view.settings.autoMark ? new Set(view.called) : marks.of(ticket.no));

function ticketsHTML(view, tickets) {
  return tickets.map((t) => {
    const on = marked(view, t);
    const cells = t.rows.flat().map((n) => (n
      ? `<button data-act="mark" data-no="${t.no}" data-n="${n}" aria-pressed="${on.has(n)}" ${t.out || view.phase !== 'play' ? 'disabled' : ''}>${n}</button>`
      : '<i></i>')).join('');
    return `<section class="ticket ${t.out ? 'out' : ''}"><header><span>Ticket ${t.no}</span>${t.out ? '<span>Out of this round</span>' : ''}</header><div class="grid">${cells}</div></section>`;
  }).join('');
}

function markCell(button, view) {
  if (view.settings.autoMark) return toast('Numbers are marked for you in this game.');
  button.setAttribute('aria-pressed', marks.toggle(button.dataset.no, Number(button.dataset.n)));
  const holder = button.closest('.tickets');
  holder.shown = null; // the page no longer matches the last drawn version
}

// Pick the ticket that the player has filled for this prize.
function claimFrom(view, tickets, id, send) {
  const prize = view.prizes.find((p) => p.id === id);
  const live = tickets.map((t, i) => ({ t, i })).filter(({ t }) => !t.out);
  if (!live.length) return toast('You have no tickets in play this round.', true);
  const ready = live.filter(({ t }) => completes(id, t.rows, marked(view, t)));
  if (!ready.length) {
    return toast(id === 'five' ? 'Mark five numbers on one ticket, then claim.' : `Mark every number for ${prize.name} first, then claim.`, true);
  }
  const won = new Set(view.prizes.find((p) => p.id === 'full')?.winners.map((w) => w.no));
  const called = new Set(view.called);
  const best = ready.find(({ t }) => completes(id, t.rows, called) && !(id === 'full2' && won.has(t.no))) || ready[0];
  send({ t: 'claim', prize: id, ticket: best.i });
}

// ---- Home ----

let screen = null; // { act(name, element), stop() }

function home(message) {
  screen?.stop?.();
  const code = cleanCode(location.hash.slice(1));
  const invited = code.length === CODE_LENGTH;
  const saved = store.get('host');
  const fresh = saved && Date.now() - saved.at < 12 * 3600e3;
  const name = store.get('me')?.name || '';
  document.title = 'Housie on your wifi';
  app.innerHTML = `<div class="home">
    <div>
      <h1>Housie</h1>
      <p class="lead">One person calls the numbers. Up to ${MAX_PLAYERS} others play on their own phones, on the same wifi.</p>
    </div>
    <form class="ticket side" id="join">
      <h2>${invited ? 'You’re invited' : 'Join a game'}</h2>
      <label class="field">Game code<input class="code" type="text" name="code" maxlength="${CODE_LENGTH}" value="${invited ? esc(code) : ''}" autocomplete="off" autocapitalize="characters" spellcheck="false" required></label>
      <label class="field">Your name<input type="text" name="name" maxlength="20" value="${esc(name)}" autocomplete="nickname" required></label>
      <button class="btn main big">Join game</button>
    </form>
    <div class="or">
      ${fresh ? `<button class="btn main" data-act="reopen">Reopen your game ${esc(saved.game.code)}</button>` : ''}
      <button class="btn" data-act="host">Host a new game</button>
      <p class="soft">A laptop is best for hosting a big group.</p>
      <button class="btn plain" data-act="help">How to play</button>
      <a class="up" href="../">All party games</a>
    </div>
    <figure class="peek"><picture><source srcset="preview.png" media="(prefers-reduced-motion: reduce)"><img src="preview.gif" width="300" height="600" alt="A player’s phone during a game of housie"></picture><figcaption>What players see</figcaption></figure>
  </div>`;
  if (message) toast(message, true);
  $('join').onsubmit = (e) => {
    e.preventDefault();
    const data = new FormData(e.target);
    const typed = cleanCode(data.get('code'));
    if (typed.length !== CODE_LENGTH) return toast(`The game code has ${CODE_LENGTH} letters or numbers.`, true);
    const me = { id: store.get('me')?.id || randomId(), name: String(data.get('name')).trim().slice(0, 20) || 'Player' };
    store.set('me', me);
    play(typed, me);
  };
  screen = {
    act(name) {
      if (name === 'help') openHelp('housie', 'Housie', '');
      if (name === 'host') {
        if (fresh && !confirmTwice('host', 'Press again to start over. Your saved game will be closed.')) return;
        host(null);
      }
      if (name === 'reopen') host(saved);
    },
  };
}

let armed = '';
function confirmTwice(what, text) {
  if (armed === what) { armed = ''; return true; }
  armed = what;
  toast(text);
  setTimeout(() => { if (armed === what) armed = ''; }, 5000);
  return false;
}

// ---- Host ----

function host(saved) {
  screen?.stop?.();
  const game = new Game(saved?.game);
  let playing = saved?.playing ?? true;
  let hostName = saved?.hostName || store.get('me')?.name || 'Host';
  let auto = false;
  let timer = 0;
  let drawn = '';
  let relays = { up: 0, total: 4 };
  let wifi = false;
  let stopped = false;
  const since = Date.now();
  history.replaceState(null, '', `${location.pathname}${location.search}#host`);
  document.title = `Housie ${game.code}`;
  for (const p of Object.values(game.players)) p.online = false;

  const join = () => `${location.origin}${location.pathname}${location.search}#${game.code}`;
  const save = () => store.set('host', { at: Date.now(), game, playing, hostName });
  const seatHost = () => { if (playing) { game.join(HOST, hostName); hostName = game.players[HOST].name; } else game.remove(HOST); };

  const link = new HostLink('housie', game.code, {
    relays(up, total) { relays = { up, total }; draw(); },
    closed(conn) {
      if (!conn.pid) return;
      game.drop(conn.pid);
      changed();
    },
    message(conn, msg) {
      if (msg.t === 'hello') {
        if (!/^[a-f0-9]{24}$/.test(msg.pid)) return;
        for (const c of link.conns) {
          if (c !== conn && c.pid === msg.pid) { c.send({ t: 'replaced' }); c.pid = null; setTimeout(() => link.lose(c), 500); }
        }
        if (!game.join(msg.pid, msg.name)) {
          conn.send({ t: 'full' });
          setTimeout(() => link.lose(conn), 1000);
          return;
        }
        conn.pid = msg.pid;
        conn.send({ t: 'who', list: who() });
        conn.send({ t: 'state', view: game.view(), seat: game.seat(conn.pid) });
        changed();
      } else if (!conn.pid) { /* must say hello first */
      } else if (msg.t === 'claim') {
        conn.send({ t: 'verdict', ...claim(conn.pid, msg) });
      } else if (msg.t === 'sync') {
        conn.send({ t: 'state', view: game.view(), seat: game.seat(conn.pid) });
      } else if (msg.t === 'leave') {
        if (game.phase === 'lobby') game.remove(conn.pid); else game.drop(conn.pid);
        conn.pid = null;
        changed();
      }
    },
  });

  // Joins come in bursts, so players get at most a few updates a second.
  let pending = 0;
  function changed(now) {
    save();
    draw();
    if (now) { clearTimeout(pending); pending = 0; push(); } else pending ||= setTimeout(() => { pending = 0; push(); }, 300);
  }
  const who = () => whoList(game.list.map((p) => ({ ...p, host: p.pid === HOST })));
  let whoSent = '';
  function pushWho() {
    const list = who();
    if (whoSent === JSON.stringify(list)) return;
    whoSent = JSON.stringify(list);
    for (const c of link.conns) if (c.pid) c.send({ t: 'who', list });
  }
  function push() { pushWho(); link.sendAll({ t: 'state', view: game.view() }); }
  function pushSeats() {
    pushWho();
    const view = game.view();
    for (const c of link.conns) if (c.pid) c.send({ t: 'state', view, seat: game.seat(c.pid) });
  }

  function claim(pid, msg) {
    const result = game.claim(pid, msg.prize, msg.ticket);
    const who = game.players[pid]?.name;
    if (result.ok) {
      link.sendAll({ t: 'win', name: who, prize: result.prize });
      toast(`${who} wins ${result.prize}`);
      speak(`${who} wins ${result.prize}`);
      if (auto) { schedule(Math.max(10, game.settings.every)); if (game.allWon) setAuto(false); }
      changed(true);
    } else if (result.out) {
      toast(`${who} made a wrong claim. Ticket ${game.players[pid].tickets[msg.ticket].no} is out.`, true);
      const c = [...link.conns].find((x) => x.pid === pid);
      c?.send({ t: 'state', view: game.view(), seat: game.seat(pid) });
      changed();
    }
    return { ok: result.ok, text: result.text };
  }

  function next() {
    const n = game.call();
    if (!n) return setAuto(false);
    save();
    link.sendAll({ t: 'call', n, count: game.called.length, closed: game.prizes.filter((p) => p.closed).map((p) => p.id) });
    speakNumber(n);
    if (auto) schedule(game.settings.every);
    if (!game.bag.length) setAuto(false);
    draw();
  }
  function schedule(seconds) { clearTimeout(timer); timer = setTimeout(next, seconds * 1000); }
  function setAuto(on) {
    auto = on;
    clearTimeout(timer);
    if (on) next();
    draw();
  }

  const invitation = () => ({ title: 'Housie', code: game.code, url: join() });
  const option = (value, text, now) => `<option value="${value}" ${String(now) === String(value) ? 'selected' : ''}>${text}</option>`;
  const soundHTML = () => `<div class="row">
      <button class="btn" data-act="sound">${prefs.sound ? 'Turn voice off' : 'Turn voice on'}</button>
      <label class="field"><select data-pref="lang" aria-label="Voice language">${option('en-IN', 'English voice', prefs.lang)}${option('hi-IN', 'Hindi voice', prefs.lang)}${option('ta-IN', 'Tamil voice', prefs.lang)}</select></label></div>`;

  const lobbyHTML = () => `
    <div class="two">
      <div class="stack">
        <div><p>Scan to join, or type the code at <b>${esc(`${location.host}${location.pathname}`.replace(/\/$/, ''))}</b></p>
        <div class="bigcode">${game.code}</div></div>
        <div class="qr">${qrSVG(join())}</div>
        ${inviteHTML(invitation())}
        <div id="relays"></div>
        <details><summary>A player can’t connect</summary><div class="stack">
          <p>Check that their phone is on this wifi, not on mobile data. Guest wifi often stops devices from reaching each other, so use the main network.</p>
          <p>If that looks right, some routers hide devices from each other’s browsers. Allowing the microphone once lets this device share its wifi address. Nothing is recorded.</p>
          <div id="wifi"></div></div></details>
      </div>
      <div class="stack">
        <button class="btn main big" data-act="start" id="start"></button>
        <div id="people"></div>
        <h2>Settings</h2>
        <div class="settings">
          <label class="field">Tickets each<select data-set="tickets">${[1, 2, 3, 6].map((n) => option(n, n, game.settings.tickets)).join('')}</select></label>
          <label class="field">Automatic calls<select data-set="every">${[4, 6, 8, 10, 15].map((n) => option(n, `Every ${n} seconds`, game.settings.every)).join('')}</select></label>
          <label class="field">Claims<select data-set="strict">${option(false, 'Any time until someone wins it', game.settings.strict)}${option(true, 'Before the next number only', game.settings.strict)}</select></label>
          <label class="field">A wrong claim<select data-set="bogey">${option('warn', 'Gets a warning', game.settings.bogey)}${option('out', 'Puts the ticket out', game.settings.bogey)}</select></label>
          <label class="field">Marking numbers<select data-set="autoMark">${option(false, 'Players mark their own', game.settings.autoMark)}${option(true, 'Marked for them', game.settings.autoMark)}</select></label>
          <label class="field">You<select data-set="playing">${option(true, 'Call and play', playing)}${option(false, 'Only call', playing)}</select></label>
        </div>
        <label class="field">Your name<input type="text" data-set="hostName" maxlength="20" value="${esc(hostName)}"></label>
        ${soundHTML()}
        <h2>Prizes</h2>
        <div class="worth">${game.prizes.map((p) => `<input type="checkbox" id="on-${p.id}" data-prize="${p.id}" ${p.on ? 'checked' : ''}><label for="on-${p.id}">${p.name}</label><input type="text" maxlength="20" placeholder="Prize" aria-label="Prize for ${p.name}" data-worth="${p.id}" value="${esc(p.worth)}">`).join('')}</div>
      </div>
    </div>`;

  const playHTML = () => `
    <div class="two">
      <div class="stack">
        <div class="stack caller"><div id="coin"></div><div id="controls" class="stack" style="width:100%;justify-items:center"></div><div class="trail" id="trail"></div></div>
        <div class="tickets" id="tickets"></div>
      </div>
      <div class="stack"><div class="board" id="board"></div><h2 id="claimhead"></h2><div class="prizes" id="prizes"></div></div>
    </div>
    <div id="people"></div>
    ${inviteHTML(invitation())}
    ${soundHTML()}`;

  const overHTML = () => `<div class="stack"><h2>Round ${game.round} winners</h2>${winnersList(game.view())}
    <div class="row"><button class="btn main" data-act="again">Set up the next round</button></div><div id="people"></div></div>`;

  function peopleHTML() {
    const list = game.list.sort((a, b) => b.online - a.online);
    const li = (p) => {
      const tag = p.pid === HOST ? ' (you)' : '';
      const watching = game.phase === 'play' && !p.tickets.length;
      const button = p.pid === HOST && !watching ? '' : watching
        ? `<button class="btn" data-act="deal" data-pid="${p.pid}">Give tickets</button>`
        : `<button class="btn plain" data-act="remove" data-pid="${p.pid}" aria-label="Remove ${esc(p.name)}">Remove</button>`;
      return `<li class="${p.online ? '' : 'off'}"><span>${esc(p.name)}${tag}${p.online ? '' : ', away'}</span>${button}</li>`;
    };
    const waiting = game.list.filter((p) => p.pid !== HOST && p.online).length;
    return `<h2>${waiting ? `${whoCount(who())} joined` : 'Nobody has joined yet'}</h2><ul class="names">${list.map(li).join('')}</ul>`;
  }

  function draw() {
    if (stopped) return;
    const part = `${game.phase}-${game.round}`;
    if (drawn !== part) {
      drawn = part;
      app.innerHTML = `<div class="host"><div class="bar"><span><span class="word">Game </span><span class="code">${game.code}</span><span class="word">, round ${game.round}</span></span><span class="row"><button class="btn plain" data-act="who" id="count"></button><button class="btn plain" data-act="end">End</button><button class="ask" data-act="help" aria-label="How to play">?</button></span></div><div id="warn"></div>${
        { lobby: lobbyHTML, play: playHTML, over: overHTML }[game.phase]()}</div>`;
    }
    const view = game.view();
    fill('people', peopleHTML());
    fill('count', whoCount(who()));
    const offline = !relays.up && Date.now() - since > 9000;
    fill('warn', offline && game.phase !== 'lobby' ? '<p class="notice">New players can’t join right now, because this device can’t reach the internet. The game carries on.</p>' : '');
    fill('relays', relays.up ? '<p class="soft">Ready for players. Keep this page open during the game.</p>'
      : offline ? '<p class="notice">Players can’t join yet. This device needs the internet to let them find it.</p>' : '<p class="soft">Opening the game…</p>');
    fill('wifi', wifi ? '<p class="notice">Done. Ask the player to try again.</p>' : '<button class="btn" data-act="wifi">Allow microphone</button>');
    if (game.phase === 'lobby') {
      const ready = game.list.filter((p) => p.online).length;
      fill('start', `Start round ${game.round} with ${plural(ready, 'player')}`);
      $('start').disabled = !ready;
    }
    if (game.phase === 'play') {
      const mine = game.players[HOST]?.tickets || [];
      const n = game.last;
      fill('coin', `${coin(n, `l ${n ? 'new' : ''}`)}<p class="say">${n ? esc(CALLS[n - 1]) : 'Ready to call'}</p>`);
      fill('trail', trail(game.called, 6));
      fill('board', board(game.called));
      const done = game.allWon || !game.bag.length;
      fill('controls', `<p class="soft">${game.called.length} of 90 called</p>
        ${done ? `<p>${game.allWon ? 'Every prize is won.' : 'All 90 numbers are called.'}</p><button class="btn main big" data-act="finish">Show the winners</button>`
          : `<button class="btn main big" data-act="next" ${auto ? 'disabled' : ''}>Call next number</button>
        <div class="row"><button class="btn" data-act="auto">${auto ? 'Pause automatic calls' : `Call every ${game.settings.every} seconds`}</button><button class="btn plain" data-act="finish">Finish round</button></div>`}`);
      fill('claimhead', mine.length ? 'Prizes. Tap one to claim it.' : 'Prizes');
      fill('prizes', prizeButtons(view, mine.length > 0));
      marks.load(`${game.code}-${game.round}-host`);
      fill('tickets', ticketsHTML(view, mine));
    }
  }

  app.onchange = (e) => {
    const { set, prize, worth, pref } = e.target.dataset;
    if (pref) { prefs[pref] = e.target.value; savePrefs(); return; }
    const value = e.target.value;
    if (set === 'playing') { playing = value === 'true'; seatHost(); }
    else if (set === 'hostName') { hostName = value.trim() || 'Host'; seatHost(); }
    else if (set) game.settings[set] = { true: true, false: false }[value] ?? (Number(value) || value);
    if (prize) {
      const p = game.prizes.find((x) => x.id === prize);
      p.on = e.target.checked;
      if (!game.prizes.some((x) => x.on)) { p.on = true; e.target.checked = true; toast('Keep at least one prize.'); }
    }
    if (worth) game.prizes.find((p) => p.id === worth).worth = value.trim();
    if (set || prize || worth) changed();
  };
  const warnLeaving = (e) => { if (game.phase === 'play') e.preventDefault(); };
  addEventListener('beforeunload', warnLeaving);
  const look = setInterval(draw, 5000);

  screen = {
    async act(name, el) {
      if (name === 'start') { game.start(); save(); draw(); pushSeats(); stayAwake(); scrollTo(0, 0); }
      if (name === 'who') $('people').scrollIntoView({ block: 'start' });
      if (name === 'next') next();
      if (name === 'auto') setAuto(!auto);
      if (name === 'mark') markCell(el, game.view());
      if (name === 'claim') {
        claimFrom(game.view(), game.players[HOST].tickets, el.dataset.id, (msg) => { const r = claim(HOST, msg); if (!r.ok) toast(r.text, true); });
      }
      if (name === 'finish' && (game.allWon || !game.bag.length || confirmTwice('finish', 'Press again to finish with prizes still unclaimed.'))) {
        setAuto(false); game.finish(); changed(true); scrollTo(0, 0);
      }
      if (name === 'again') { game.newRound(); seatHost(); save(); draw(); pushSeats(); scrollTo(0, 0); }
      if (name === 'deal') {
        game.deal(el.dataset.pid);
        save(); draw();
        for (const c of link.conns) if (c.pid === el.dataset.pid) c.send({ t: 'state', view: game.view(), seat: game.seat(c.pid) });
      }
      if (name === 'remove' && confirmTwice(el.dataset.pid, 'Press again to remove this player.')) {
        for (const c of link.conns) if (c.pid === el.dataset.pid) { c.send({ t: 'removed' }); c.pid = null; setTimeout(() => link.lose(c), 500); }
        game.remove(el.dataset.pid);
        changed();
      }
      if (name === 'sound') {
        prefs.sound = !prefs.sound; savePrefs();
        if (!prefs.sound) window.speechSynthesis?.cancel();
        el.textContent = prefs.sound ? 'Turn voice off' : 'Turn voice on';
      }
      if (name === 'wifi') {
        try { await useWifiAddress(); wifi = true; draw(); } catch { toast('The microphone wasn’t allowed, so nothing changed.', true); }
      }
      if (name === 'help') openHelp('housie', 'Housie', 'host');
      await invite(name, invitation(), toast);
      if (name === 'end' && confirmTwice('end', 'Press again to end the game for everyone.')) {
        link.sendAll({ t: 'bye' });
        store.drop('host');
        history.replaceState(null, '', location.pathname + location.search);
        home();
      }
    },
    stop() {
      stopped = true;
      clearTimeout(timer); clearTimeout(pending); clearInterval(look);
      removeEventListener('beforeunload', warnLeaving);
      app.onchange = null;
      link.end();
    },
    awake() { stayAwake(); draw(); },
    link, game,
  };
  seatHost();
  save();
  draw();
  setTimeout(draw, 9500);
  stayAwake();
}

// ---- Player ----

function play(code, me) {
  screen?.stop?.();
  let view = null;
  let seat = null;
  let who = [];
  let showWho = false;
  let link = null;
  let tries = 0;
  let retry = 0;
  let drawn = '';
  let away = false;
  let over = false;
  const lostAt = { time: 0 };
  history.replaceState(null, '', `${location.pathname}${location.search}#${code}`);
  session.set('in', code);
  document.title = `Housie ${code}`;

  const problem = (title, text, button = 'Try again') => {
    drawn = 'problem';
    app.innerHTML = `<div class="center"><h1>${title}</h1><p>${text}</p><div class="row"><button class="btn main" data-act="retry">${button}</button><button class="btn plain" data-act="leave">Leave</button></div></div>`;
  };
  const reasons = {
    offline: ['No internet', 'Your phone needs the internet for a moment to find the game. Check your connection and try again.'],
    nohost: [`Can’t find game ${esc(code)}`, 'Check the code, and ask the host to keep their screen on and the page open.'],
    blocked: ['Found the game, but couldn’t connect', 'Make sure you’re on the same wifi as the host, and turn off mobile data and any VPN. If it still fails, ask the host to open “A player can’t connect”.'],
  };

  function connect() {
    clearTimeout(retry);
    link?.stop?.();
    link = new PlayerLink('housie', code, {
      open() { link.send({ t: 'hello', pid: me.id, name: me.name }); },
      message,
      lost() { lostAt.time = Date.now(); again(); },
      failed(reason) {
        if (view && Date.now() - lostAt.time < 10 * 60e3) again();
        else { view = null; problem(...reasons[reason]); }
      },
    });
  }
  function again() {
    if (over) return;
    away = true;
    draw();
    retry = setTimeout(connect, Math.min(8000, 400 * 2 ** tries++) + Math.random() * 600);
  }
  function stopFor(title, text, button) {
    over = true;
    session.set('in', '');
    link.stop();
    problem(title, text, button);
  }

  function message(msg) {
    if (msg.t === 'state') {
      const was = view;
      view = msg.view;
      if (msg.seat) seat = msg.seat;
      away = false;
      tries = 0;
      if (was && was.phase !== view.phase) scrollTo(0, 0);
      draw();
    } else if (msg.t === 'who') {
      who = msg.list;
      draw();
    } else if (msg.t === 'call' && view) {
      if (msg.count !== view.called.length + 1) return link.send({ t: 'sync' });
      view.called.push(msg.n);
      for (const p of view.prizes) p.closed = msg.closed.includes(p.id);
      draw();
    } else if (msg.t === 'win') {
      if (seat && msg.name === seat.name) return;
      toast(`${msg.name} wins ${msg.prize}`);
    } else if (msg.t === 'verdict') {
      toast(msg.text, !msg.ok);
      navigator.vibrate?.(msg.ok ? [80, 60, 80, 60, 200] : 250);
    } else if (msg.t === 'bye') stopFor('The host ended the game', 'Thanks for playing.', 'Look again');
    else if (msg.t === 'removed') stopFor('The host removed you from this game', 'Ask them if that was a mistake.', 'Join again');
    else if (msg.t === 'full') stopFor('This game is full', `It already has ${MAX_PLAYERS} players.`);
    else if (msg.t === 'replaced') stopFor('You’re playing in another tab', 'This game opened somewhere else on this device.', 'Play here');
  }

  function draw() {
    if (over) return;
    if (!view) {
      if (drawn !== 'wait') { drawn = 'wait'; app.innerHTML = `<div class="center">${coin('?')}<h1>Finding game ${esc(code)}</h1><p>This can take a few seconds.</p><button class="btn plain" data-act="leave">Cancel</button></div>`; }
      return;
    }
    const part = `${view.phase}-${view.round}`;
    if (drawn !== part) {
      drawn = part;
      const top = `<div class="bar"><span><span class="word">Game </span><b>${esc(view.code)}</b><span class="word">, round ${view.round}</span></span><span class="row">${view.phase === 'lobby' ? '' : '<button class="btn plain" data-act="who" id="count"></button>'}<button class="btn plain" data-act="leave">Leave</button><button class="ask" data-act="help" aria-label="How to play">?</button></span></div><div id="warn"></div>${view.phase === 'lobby' ? '' : '<div id="who" hidden></div>'}`;
      app.innerHTML = `<div class="player">${top}${{
        lobby: '<div class="center" id="lobby"></div><div id="who"></div>',
        play: '<div class="now" id="now"></div><div class="tickets" id="tickets"></div><h2 id="claimhead"></h2><div class="prizes" id="prizes"></div><details><summary>All called numbers</summary><div class="board" id="board"></div></details>',
        over: '<h2>Winners</h2><div id="winners"></div><p class="soft">Stay here for the next round.</p>',
      }[view.phase]}</div>`;
    }
    fill('warn', away ? '<p class="notice">Connection lost. Getting you back in…</p>' : '');
    fill('lobby', `${coin('✓')}<h1>You’re in, ${esc(seat.name)}</h1><p>Your ${view.settings.tickets > 1 ? 'tickets arrive' : 'ticket arrives'} when the host starts round ${view.round}.</p>`);
    fill('count', whoCount(who));
    fill('who', whoHTML(who, seat.name));
    if ($('count')) { $('who').hidden = !showWho; $('count').setAttribute('aria-expanded', showWho); }
    if (view.phase === 'over') fill('winners', winnersList(view));
    if (view.phase === 'play') {
      const n = view.called[view.called.length - 1];
      const mine = seat.tickets;
      fill('now', `${coin(n, n ? 'new' : '')}<div><p class="say" aria-live="polite">${n ? esc(CALLS[n - 1]) : 'Get ready for the first number'}</p><div class="trail">${trail(view.called, 4)}</div></div>`);
      app.firstChild.classList.toggle('many', mine.length > 2); // keep the prizes within reach
      marks.load(`${view.code}-${view.round}`);
      fill('tickets', mine.length ? ticketsHTML(view, mine) : '<p class="notice">This round has already started. Ask the host to give you a ticket, or wait for the next round.</p>');
      fill('claimhead', mine.length ? 'Tap a prize to claim it' : 'Prizes');
      fill('prizes', prizeButtons(view, mine.length > 0));
      fill('board', board(view.called));
    }
  }

  screen = {
    act(name, el) {
      if (name === 'who') { showWho = !showWho; draw(); }
      if (name === 'help') openHelp('housie', 'Housie', 'player');
      if (name === 'mark') markCell(el, view);
      if (name === 'claim') {
        if (away) return toast('Wait until you’re connected again.', true);
        claimFrom(view, seat.tickets, el.dataset.id, (msg) => link.send(msg));
      }
      if (name === 'retry') { over = false; view = null; tries = 0; session.set('in', code); draw(); connect(); }
      if (name === 'leave') {
        if (view?.phase === 'play' && seat.tickets.length && !over && !confirmTwice('leave', 'Press again to leave. You can come back with the same code.')) return;
        link?.send({ t: 'leave' });
        session.set('in', '');
        history.replaceState(null, '', location.pathname + location.search);
        over = true;
        setTimeout(home, 150);
      }
    },
    stop() { over = true; clearTimeout(retry); link?.stop?.(); },
    awake() {
      stayAwake();
      if (over) return;
      if (away) { tries = 0; connect(); } else link?.check();
    },
  };
  draw();
  connect();
  stayAwake();
}

// ---- Start ----

app.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (el && !el.disabled) screen?.act(el.dataset.act, el);
});
document.addEventListener('visibilitychange', () => { if (!document.hidden) screen?.awake?.(); });
addEventListener('hashchange', () => {
  const code = cleanCode(location.hash.slice(1));
  if (location.hash !== '#host' && code.length === CODE_LENGTH) home();
});

const savedHost = store.get('host');
const savedMe = store.get('me');
const hash = location.hash.slice(1);
if (hash === 'host' && savedHost) host(savedHost);
else if (hash === 'host') { history.replaceState(null, '', location.pathname + location.search); home(); }
else if (savedMe && hash && session.get('in') === hash) play(hash, savedMe);
else home();
