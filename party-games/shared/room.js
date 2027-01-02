// The parts every party game shares: home screen, lobby, connections, reconnecting
// and the timer. A game only supplies its rules and its screens.
//
// The host's browser runs the rules. Everyone else gets a view made for them, so
// nothing secret reaches a phone that shouldn't have it.
//
// A game is an object with:
//   id, title, lead, min, max     names and player limits
//   settings                      [{ key, label, options: [[value, text], ...] }], first option is the default
//   extra                         optional { html(settings), change(element, settings), problem(settings) } for the lobby
//   begin(room)                   returns the state of a new game. state.until is when due() should run, or 0
//   act(state, pid, msg, room)    someone pressed something: msg is { go, v }
//   due(state, room)              the time in state.until has come
//   join(state, pid, room)        optional: someone arrived after the start
//   view(state, pid, room)        plain data for one player. pid is null for a host who only shows the screen
//   html(view, isHost)            draws that data. Buttons carry data-go and data-v, and a
//                                 <form data-send="go"> sends what was typed
// Games with a drawing pad can also have:
//   mount(stage, view, api)       after each draw, to bring pads to life. api is { send(go, v), live(data) }
//   value(button, stage)          the value a button sends, when it isn't in data-v
//   timeUp(stage, api)            the clock reached zero on this device
//   live(state, pid, data, room)  host side: a small, frequent change. Returns what the others should get, or null
//   full(state)                   everything live so far, for someone who has just arrived
//   onLive(stage, data)           show a change that came from live() or full()
// Games with photos or pictures can also have:
//   pics(state, pid, room)        ids of the pictures this player needs now. <img data-pic="id"> shows one
//   keep(settings)                ids of pictures that belong to the settings and outlast a game
//   got(state, room)              someone's phone has received a picture. room.hasPic(pid, id) says who
//   A file input with data-photo sends a photo: act() gets { go: 'photo', v: id }
// And for any game:
//   hostOnly                      true when the host runs the game and doesn't play
//   extra.press(button, settings, tools)   a button with data-act="extra" in the lobby
//   extra.change and extra.press get tools { addPic(file), dropPic(id), redraw() }
//   <form data-send="go" data-all>         sends every field, as a JSON list. readAll() reads it

import { HostLink, PlayerLink, randomId, useWifiAddress } from './net.js';
import { CODE_LENGTH, cleanCode, newCode } from './util.js';
import { whoCount, whoHTML, whoList } from './who.js';
import { Pics, sendPic, shrink, takePiece } from './pics.js';
import { invite, inviteHTML, qrSVG } from './invite.js';
import { openHelp } from './help.js';

export const HOST = 'host';
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const $ = (id) => document.getElementById(id);
const PID = /^[a-f0-9]{24}$/;

export function runGame(def) {
  const app = $('app');
  const store = {
    get(key) { try { return JSON.parse(localStorage.getItem(`${def.id}-${key}`)); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(`${def.id}-${key}`, JSON.stringify(value)); } catch { /* private mode */ } },
    drop(key) { try { localStorage.removeItem(`${def.id}-${key}`); } catch { /* private mode */ } },
  };
  const session = {
    get() { try { return sessionStorage.getItem(`${def.id}-in`); } catch { return null; } },
    set(value) { try { sessionStorage.setItem(`${def.id}-in`, value); } catch { /* private mode */ } },
  };
  // A name typed in one game is offered in the others.
  const lastName = () => { try { return localStorage.getItem('party-name') || ''; } catch { return ''; } };
  const keepName = (name) => { try { localStorage.setItem('party-name', name); } catch { /* private mode */ } };

  function fill(id, html) {
    const el = $(id);
    if (el && el.shown !== html) { el.innerHTML = html; el.shown = html; }
  }
  // Update the page in place. Anything marked data-keep looks after its own insides,
  // and a changed data-key swaps the whole piece for a new one.
  function patch(a, b) {
    const want = [...b.childNodes];
    want.forEach((y, i) => {
      let x = a.childNodes[i];
      if (!x) { a.append(y); return; }
      // Something new above a keyed piece mustn't replace it: someone may be typing there.
      const key = (n) => n.dataset?.key;
      if (key(x) !== key(y)) {
        const later = key(y) && [...a.childNodes].slice(i + 1).find((n) => key(n) === key(y));
        if (later) { while (a.childNodes[i] !== later) a.childNodes[i].remove(); x = later; } else if (key(x) && want.slice(i + 1).some((n) => key(n) === key(x))) { a.insertBefore(y, x); return; }
      }
      if (x.nodeName !== y.nodeName || x.dataset?.key !== y.dataset?.key) { x.replaceWith(y); return; }
      if (x.nodeType !== 1) { if (x.nodeValue !== y.nodeValue) x.nodeValue = y.nodeValue; return; }
      for (const { name } of [...x.attributes]) if (!y.hasAttribute(name) && !(name === 'src' && x.dataset.pic && x.dataset.pic === y.dataset.pic) && !(name === 'open' && x.nodeName === 'DETAILS')) x.removeAttribute(name);
      for (const { name, value } of [...y.attributes]) if (x.getAttribute(name) !== value) x.setAttribute(name, value);
      if (!('keep' in x.dataset)) patch(x, y);
    });
    while (a.childNodes.length > want.length) a.lastChild.remove();
  }
  function stage(view, isHost, api) {
    const el = $('stage');
    const html = def.html(view, isHost);
    if (el.shown !== html) {
      const t = document.createElement('template');
      t.innerHTML = html;
      patch(el, t.content);
      el.shown = html;
    }
    paint(el);
    def.mount?.(el, view, api);
  }
  // Pictures arrive on their own, after the screen that shows them or before it.
  const pics = new Pics(def.id);
  function paint(el) {
    for (const img of el?.querySelectorAll('img[data-pic]') || []) {
      const src = pics.get(img.dataset.pic);
      if (src && img.shown !== img.dataset.pic) { img.src = src; img.shown = img.dataset.pic; }
    }
  }
  function toast(text, bad) {
    for (const old of [...$('toast').children]) if (old.textContent === text) old.remove();
    const el = document.createElement('div');
    el.textContent = text;
    if (bad) el.className = 'bad';
    $('toast').append(el);
    while ($('toast').children.length > 2) $('toast').firstChild.remove();
    setTimeout(() => el.remove(), 5000);
  }
  let armed = '';
  function confirmTwice(what, text) {
    if (armed === what) { armed = ''; return true; }
    armed = what;
    toast(text);
    setTimeout(() => { if (armed === what) armed = ''; }, 5000);
    return false;
  }
  let awake;
  async function stayAwake() {
    try { if (!awake || awake.released) awake = await navigator.wakeLock.request('screen'); } catch { /* not supported */ }
  }

  // The clock counts down on each device from the time left when the host sent it.
  const clock = { end: 0, total: 1, rang: false };
  function setClock(left, total) {
    clock.end = left ? Date.now() + left : 0;
    clock.rang = false;
    clock.total = total || 1;
    tick();
  }
  function tick() {
    const el = $('clock');
    if (!el) return;
    const left = Math.max(0, clock.end - Date.now());
    el.hidden = !clock.end;
    el.firstChild.style.transform = `scaleX(${Math.min(1, left / clock.total)})`;
    el.lastChild.textContent = Math.ceil(left / 1000);
    el.classList.toggle('low', left < 5500);
    if (clock.end && !left && !clock.rang) { clock.rang = true; if (def.timeUp && $('stage')) def.timeUp($('stage'), screen.api); }
  }
  setInterval(tick, 200);
  const clockHTML = '<div class="clock" id="clock" role="timer" hidden><i></i><b></b></div>';

  let screen = null;

  // ---- Home ----

  function home() {
    screen?.stop?.();
    const code = cleanCode(location.hash.slice(1));
    const invited = code.length === CODE_LENGTH;
    const saved = store.get('host');
    const fresh = saved && Date.now() - saved.at < 12 * 3600e3;
    document.title = def.title;
    app.innerHTML = `<div class="home">
      <div><h1 class="name">${def.title}</h1><p class="lead">${def.lead}</p></div>
      <form class="paper side" id="join">
        <h2>${invited ? 'You’re invited' : 'Join a game'}</h2>
        <label class="field">Game code<input class="code" type="text" name="code" maxlength="${CODE_LENGTH}" value="${invited ? esc(code) : ''}" autocomplete="off" autocapitalize="characters" spellcheck="false" required></label>
        <label class="field">Your name<input type="text" name="name" maxlength="20" value="${esc(lastName())}" autocomplete="nickname" required></label>
        <button class="btn main big">Join game</button>
      </form>
      <div class="or">
        ${fresh ? `<button class="btn main" data-act="reopen">Reopen your game ${esc(saved.code)}</button>` : ''}
        <button class="btn" data-act="host">Host a new game</button>
        <button class="btn plain" data-act="help">How to play</button>
        <a href="../">All party games</a>
      </div>
      <figure class="peek"><picture><source srcset="preview.png" media="(prefers-reduced-motion: reduce)"><img src="preview.gif" width="300" height="600" alt="A player’s phone during a game of ${def.title}"></picture><figcaption>What players see</figcaption></figure>
    </div>`;
    $('join').onsubmit = (e) => {
      e.preventDefault();
      const data = new FormData(e.target);
      const typed = cleanCode(data.get('code'));
      if (typed.length !== CODE_LENGTH) return toast(`The game code has ${CODE_LENGTH} letters or numbers.`, true);
      const name = String(data.get('name')).trim().slice(0, 20) || 'Player';
      keepName(name);
      const me = { id: store.get('me')?.id || randomId(), name };
      store.set('me', me);
      play(typed, me);
    };
    screen = {
      act(name) {
        if (name === 'help') openHelp(def.id, def.title, '');
        if (name === 'host' && (!fresh || confirmTwice('host', 'Press again to start over. Your saved game will be closed.'))) host(null);
        if (name === 'reopen') host(saved);
      },
    };
  }

  // ---- Host ----

  function host(saved) {
    screen?.stop?.();
    const g = saved || {
      code: newCode(),
      phase: 'lobby',
      round: 0,
      state: null,
      players: {},
      names: {},
      playing: !def.hostOnly,
      settings: { ...Object.fromEntries(def.settings.map((s) => [s.key, s.options[0][0]])), ...store.get('settings') },
      hostName: lastName() || 'Host',
    };
    const memory = store.get('memory') || {}; // what this device has used before, such as questions
    let drawn = '';
    let wifi = false;
    let relaysUp = 0;
    let due = 0;
    let pending = 0;
    let stopped = false;
    const since = Date.now();
    for (const p of Object.values(g.players)) Object.assign(p, { online: false, back: Date.now() + 15000 });
    history.replaceState(null, '', `${location.pathname}${location.search}#host`);
    document.title = `${def.title} ${g.code}`;

    // A phone that drops for a moment still counts, so a vote doesn't close without it.
    const here = (pid) => Boolean(g.players[pid] && (g.players[pid].online || g.players[pid].back > Date.now()));
    const room = {
      settings: g.settings,
      memory,
      get pids() { return Object.keys(g.players).filter(here); },
      name: (pid) => g.names[pid] || 'Someone',
      online: (pid) => here(pid),
      hasPic: (pid, id) => (pid === HOST ? pics.has(id) : [...link.conns].some((c) => c.pid === pid && c.got?.has(id))),
      dropPic: (id) => pics.drop(id),
    };
    const kept = () => def.keep?.(g.settings) || [];
    const tools = {
      async addPic(file) { const id = randomId(); pics.set(id, await shrink(file, 1200)); return id; },
      dropPic: (id) => pics.drop(id),
      redraw() { if (stopped) return; if ($('extra')) { $('extra').innerHTML = def.extra.html(g.settings); paint($('extra')); } changed(); },
    };
    function pushPics(c) {
      if (!def.pics || g.phase !== 'play') return;
      for (const id of def.pics(g.state, c.pid, room)) {
        if (!pics.has(id) || c.sentPics.has(id)) continue;
        c.sentPics.add(id);
        sendPic(c, id, pics.get(id));
      }
    }
    const save = () => { store.set('host', { ...g, at: Date.now() }); store.set('memory', memory); store.set('settings', g.settings); };
    const joinURL = () => `${location.origin}${location.pathname}${location.search}#${g.code}`;

    function freeName(name, pid) {
      const base = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 20) || 'Player';
      const taken = new Set(Object.keys(g.players).filter((id) => id !== pid).map((id) => g.names[id].toLowerCase()));
      let out = base;
      for (let i = 2; taken.has(out.toLowerCase()); i++) out = `${base} ${i}`;
      return out;
    }
    function seat(pid, name) {
      const isNew = !g.players[pid];
      if (isNew && pid !== HOST && Object.keys(g.players).filter((id) => id !== HOST).length >= def.max) {
        // An empty seat can go to someone new.
        const gone = Object.keys(g.players).find((id) => id !== HOST && !g.players[id].online);
        if (!gone) return false;
        delete g.players[gone];
      }
      g.names[pid] = freeName(name, pid);
      g.players[pid] = { online: true };
      if (isNew && g.phase === 'play') def.join?.(g.state, pid, room);
      return true;
    }
    const seatHost = () => { if (g.playing) { seat(HOST, g.hostName); } else delete g.players[HOST]; };

    function packet(pid) {
      const msg = { t: 'view', phase: g.phase, round: g.round, name: pid && g.names[pid] };
      if (g.phase === 'play') {
        msg.view = def.view(g.state, pid, room);
        if (g.state.until) { msg.left = Math.max(1, g.state.until - Date.now()); msg.total = g.state.total; }
      }
      return msg;
    }
    const who = () => whoList(Object.keys(g.players).map((pid) => ({ name: g.names[pid], host: pid === HOST, online: g.players[pid].online })));
    let whoSent = '';
    function push() {
      clearTimeout(pending);
      pending = 0;
      const list = who();
      if (whoSent !== JSON.stringify(list)) {
        whoSent = JSON.stringify(list);
        for (const c of link.conns) if (c.pid) c.send({ t: 'who', list });
      }
      for (const c of link.conns) if (c.pid) { c.send(packet(c.pid)); pushPics(c); }
    }
    // Many answers can arrive together, so others hear about them a few times a second.
    function changed(now) {
      arm();
      save();
      draw();
      if (now) push(); else pending ||= setTimeout(push, 300);
    }
    function arm() {
      clearTimeout(due);
      if (g.phase !== 'play' || !g.state.until) return;
      due = setTimeout(() => { g.state.until = 0; def.due(g.state, room); changed(true); }, Math.max(0, g.state.until - Date.now()));
    }
    function act(pid, msg) {
      if (g.phase !== 'play') return;
      const before = moment();
      def.act(g.state, pid, msg, room);
      const moved = moment() !== before;
      changed(moved);
      if (!moved && pid !== HOST) for (const c of link.conns) if (c.pid === pid) c.send(packet(pid));
    }
    const moment = () => `${g.state.step}-${g.state.at}-${g.state.page ?? ''}`;
    // Live changes skip the usual round of updates, so drawing stays smooth.
    function live(pid, data) {
      if (g.phase !== 'play' || !def.live) return;
      const out = def.live(g.state, pid, data, room);
      if (!out) return;
      for (const c of link.conns) if (c.pid && c.pid !== pid) c.send({ t: 'live', d: out });
      if (pid !== HOST) def.onLive($('stage'), out);
    }
    const full = () => (g.phase === 'play' && def.full?.(g.state)) || null;
    const api = { send: (go, v) => act(HOST, { go, v: String(v ?? '') }), live: (data) => live(HOST, data) };

    const link = new HostLink(def.id, g.code, {
      relays(up) { relaysUp = up; draw(); },
      closed(conn) {
        if (!conn.pid) return;
        const p = g.players[conn.pid];
        if (p) { if (g.phase === 'lobby') delete g.players[conn.pid]; else Object.assign(p, { online: false, back: Date.now() + 8000 }); }
        changed();
      },
      message(conn, msg) {
        if (msg.t === 'hello') {
          if (!PID.test(msg.pid)) return;
          for (const c of link.conns) {
            if (c !== conn && c.pid === msg.pid) { c.send({ t: 'replaced' }); c.pid = null; setTimeout(() => link.lose(c), 500); }
          }
          if (!seat(msg.pid, msg.name)) { conn.send({ t: 'full' }); setTimeout(() => link.lose(conn), 1000); return; }
          conn.pid = msg.pid;
          const have = Array.isArray(msg.have) ? msg.have.slice(0, 50) : [];
          conn.sentPics = new Set(have);
          conn.got = new Set(have);
          conn.send({ t: 'who', list: who() });
          conn.send(packet(conn.pid));
          pushPics(conn);
          if (full()) conn.send({ t: 'live', d: full() });
          changed();
        } else if (conn.pid && msg.t === 'act') {
          act(conn.pid, { go: String(msg.go), v: String(msg.v ?? '') });
        } else if (conn.pid && msg.t === 'got') {
          conn.got.add(String(msg.id));
          if (g.phase === 'play' && def.got) { def.got(g.state, room); changed(); }
        } else if (conn.pid && msg.t === 'pic' && def.pics && g.phase === 'play' && PID.test(msg.id)) {
          const data = takePiece(conn.box ||= {}, msg);
          if (msg.i === msg.n - 1) conn.send({ t: 'pic-ok', id: msg.id });
          if (data && !pics.has(msg.id)) {
            pics.set(msg.id, data);
            conn.sentPics.add(msg.id);
            act(conn.pid, { go: 'photo', v: msg.id });
          }
        } else if (conn.pid && msg.t === 'live') {
          live(conn.pid, msg.d);
        } else if (conn.pid && msg.t === 'leave') {
          if (g.phase === 'lobby') delete g.players[conn.pid]; else Object.assign(g.players[conn.pid], { online: false, back: 0 });
          conn.pid = null;
          changed();
        }
      },
    });

    const invitation = () => ({ title: def.title, code: g.code, url: joinURL() });
    const options = (list, now) => list.map(([v, text]) => `<option value="${esc(v)}" ${String(v) === String(now) ? 'selected' : ''}>${esc(text)}</option>`).join('');

    const lobbyHTML = () => `<div class="two">
      <div class="stack">
        <div><p>Scan to join, or type the code at <b class="url">${esc(`${location.host}${location.pathname}`.replace(/\/$/, ''))}</b></p><div class="bigcode">${g.code}</div></div>
        <div class="qr">${qrSVG(joinURL())}</div>
        ${inviteHTML(invitation())}
        <div id="relays"></div>
        <details><summary>A player can’t connect</summary><div class="stack">
          <p>The same wifi works best. Guest wifi often stops devices from reaching each other, so use the main network, and turn off any VPN.</p>
          <p>If that looks right, some routers hide devices from each other’s browsers. Allowing the microphone once lets this device share its wifi address. Nothing is recorded.</p>
          <div id="wifi"></div></div></details>
      </div>
      <div class="stack">
        <button class="btn main big" data-act="start" id="start"></button>
        <p id="need"></p>
        <div id="people"></div>
        <h2>Settings</h2>
        <div class="settings">
          ${def.settings.map((s) => `<label class="field">${s.label}<select data-set="${s.key}">${options(s.options, g.settings[s.key])}</select></label>`).join('')}
          ${def.hostOnly ? '' : `<label class="field">This device<select data-set="playing">${options([[true, 'I’m playing too'], [false, 'Only shows the screen']], g.playing)}</select></label>
          <label class="field">Your name<input type="text" data-set="hostName" maxlength="20" value="${esc(g.hostName)}"></label>`}
        </div>
        <div id="extra">${def.extra ? def.extra.html(g.settings) : ''}</div>
      </div>
    </div>`;

    function peopleHTML() {
      const list = Object.keys(g.players).sort((a, b) => g.players[b].online - g.players[a].online);
      const others = list.filter((pid) => pid !== HOST && g.players[pid].online).length;
      return `<h2>${others ? `${whoCount(who())} joined` : 'Nobody has joined yet'}</h2><ul class="names">${list.map((pid) => `<li class="${g.players[pid].online ? '' : 'off'}"><span>${esc(g.names[pid])}${pid === HOST ? ' (you)' : g.players[pid].online ? '' : ', away'}</span>${pid === HOST ? '' : `<button class="btn plain" data-act="remove" data-pid="${pid}" aria-label="Remove ${esc(g.names[pid])}">Remove</button>`}</li>`).join('')}</ul>`;
    }

    function draw() {
      if (stopped) return;
      const part = `${g.phase}-${g.round}`;
      if (drawn !== part) {
        drawn = part;
        app.innerHTML = `<div class="host"><div class="bar"><span><span class="word">Game </span><b class="code">${g.code}</b></span><span class="row"><button class="btn plain" data-act="who" id="count"></button>${g.phase === 'play' ? '<button class="btn plain" data-act="lobby">Lobby</button>' : ''}<button class="btn plain" data-act="end">End</button><button class="ask" data-act="help" aria-label="How to play">?</button></span></div><div id="warn"></div>${
          g.phase === 'lobby' ? lobbyHTML() : `${clockHTML}<div class="stage" id="stage"></div><details class="folk"><summary>Players and invites</summary><div class="stack"><div id="people"></div>${inviteHTML(invitation())}</div></details>`}</div>`;
      }
      fill('people', peopleHTML());
      paint($('extra'));
      fill('count', whoCount(who()));
      const offline = !relaysUp && Date.now() - since > 9000;
      if (g.phase === 'lobby') {
        const ready = room.pids.length;
        const problem = ready < def.min ? `${def.title} needs at least ${def.min} players.` : def.extra?.problem?.(g.settings) || '';
        fill('start', `Start with ${plural(ready, 'player')}`);
        $('start').disabled = Boolean(problem);
        fill('need', problem);
        fill('relays', relaysUp ? '<p>Ready for players. Keep this page open during the game.</p>'
          : offline ? '<p class="notice">Players can’t join yet. This device needs the internet to let them find it.</p>' : '<p>Opening the game…</p>');
        fill('wifi', wifi ? '<p class="notice">Done. Ask the player to try again.</p>' : '<button class="btn" data-act="wifi">Allow microphone</button>');
      } else {
        const msg = packet(g.playing ? HOST : null);
        fill('warn', offline ? '<p class="notice">New players can’t join right now, because this device can’t reach the internet. The game carries on.</p>' : '');
        stage(msg.view, true, api);
        setClock(msg.left, msg.total);
      }
    }

    app.onchange = (e) => {
      const key = e.target.dataset.set;
      const value = e.target.value;
      if (key === 'playing') { g.playing = value === 'true'; seatHost(); }
      else if (key === 'hostName') { g.hostName = value.trim() || 'Host'; keepName(g.hostName); seatHost(); }
      else if (key) {
        g.settings[key] = def.settings.find((s) => s.key === key).options.find(([v]) => String(v) === value)[0];
        if (def.extra) { $('extra').innerHTML = def.extra.html(g.settings); paint($('extra')); }
      } else if (def.extra && e.target.closest('#extra')) def.extra.change(e.target, g.settings, tools);
      changed();
    };
    const warnLeaving = (e) => { if (g.phase === 'play') e.preventDefault(); };
    addEventListener('beforeunload', warnLeaving);
    const look = setInterval(draw, 5000);

    screen = {
      api,
      async act(name, el) {
        if (name === 'go') api.send(el.dataset.go, el.dataset.v ?? def.value?.(el, $('stage')));
        if (name === 'start' || (name === 'again' && g.phase === 'play')) {
          if (room.pids.length < def.min) { g.phase = 'lobby'; toast(`${def.title} needs at least ${def.min} players.`, true); changed(true); return; }
          for (const pid of Object.keys(g.players)) if (!g.players[pid].online) delete g.players[pid];
          pics.keepOnly(kept());
          g.state = def.begin(room);
          g.phase = 'play';
          g.round++;
          changed(true);
          stayAwake();
          scrollTo(0, 0);
        }
        if (name === 'extra') def.extra.press(el, g.settings, tools);
        if (name === 'who') {
          const box = $('people').closest('details');
          if (box) box.open = true;
          $('people').scrollIntoView({ block: 'start' });
        }
        if (name === 'lobby' && (g.state.step === 'end' || confirmTwice('lobby', 'Press again to stop this game and go back to the lobby.'))) {
          g.phase = 'lobby'; g.state = null;
          for (const pid of Object.keys(g.players)) if (!g.players[pid].online) delete g.players[pid];
          changed(true);
          scrollTo(0, 0);
        }
        if (name === 'remove' && confirmTwice(el.dataset.pid, 'Press again to remove this player.')) {
          for (const c of link.conns) if (c.pid === el.dataset.pid) { c.send({ t: 'removed' }); c.pid = null; setTimeout(() => link.lose(c), 500); }
          delete g.players[el.dataset.pid];
          changed();
        }
        if (name === 'wifi') {
          try { await useWifiAddress(); wifi = true; draw(); } catch { toast('The microphone wasn’t allowed, so nothing changed.', true); }
        }
        if (name === 'help') openHelp(def.id, def.title, 'host');
        await invite(name, invitation(), toast);
        if (name === 'end' && confirmTwice('end', 'Press again to end the game for everyone.')) {
          link.sendAll({ t: 'bye' });
          pics.keepOnly(kept());
          store.drop('host');
          history.replaceState(null, '', location.pathname + location.search);
          home();
        }
      },
      stop() {
        stopped = true;
        clearTimeout(due); clearTimeout(pending); clearInterval(look);
        removeEventListener('beforeunload', warnLeaving);
        app.onchange = null;
        link.end();
      },
      awake() { stayAwake(); draw(); },
    };
    seatHost();
    arm();
    save();
    draw();
    if (full()) def.onLive($('stage'), full());
    stayAwake();
    if (def.pics) {
      pics.load().then(() => {
        if (stopped) return;
        def.extra?.loaded?.(g.settings, (id) => pics.has(id));
        if (g.phase === 'lobby') tools.redraw(); else { paint($('stage')); changed(true); }
      });
    }
  }

  // ---- Player ----

  function play(code, me) {
    screen?.stop?.();
    let now = null;
    let who = [];
    let showWho = false;
    let link = null;
    let tries = 0;
    let retry = 0;
    let drawn = '';
    let away = false;
    let over = false;
    let lostAt = 0;
    let outbox = null; // a photo that the host hasn't confirmed yet
    const box = {};
    history.replaceState(null, '', `${location.pathname}${location.search}#${code}`);
    session.set(code);
    document.title = `${def.title} ${code}`;

    const problem = (title, text, button = 'Try again') => {
      drawn = 'problem';
      app.innerHTML = `<div class="center"><h1>${title}</h1><p>${text}</p><div class="row"><button class="btn main" data-act="retry">${button}</button><button class="btn plain" data-act="leave">Leave</button></div></div>`;
    };
    const reasons = {
      offline: ['No internet', 'Your phone needs the internet for a moment to find the game. Check your connection and try again.'],
      nohost: [`Can’t find game ${esc(code)}`, `Check the code, and check that the host opened ${def.title} and not another game. They need to keep their page open.`],
      blocked: ['Found the game, but couldn’t connect', 'Join the same wifi as the host, and turn off mobile data and any VPN. If it still fails, ask the host to open “A player can’t connect”.'],
    };
    function connect() {
      clearTimeout(retry);
      link?.stop?.();
      link = new PlayerLink(def.id, code, {
        open() { link.send({ t: 'hello', pid: me.id, name: me.name, have: [...pics.all.keys()].filter((id) => id !== outbox?.id) }); if (outbox) sendPic(link.conn, outbox.id, outbox.data); },
        message,
        lost() { lostAt = Date.now(); again(); },
        failed(reason) { if (now && Date.now() - lostAt < 10 * 60e3) again(); else { now = null; problem(...reasons[reason]); } },
      });
    }
    function again() {
      if (over) return;
      away = true;
      draw();
      retry = setTimeout(connect, Math.min(8000, 400 * 2 ** tries++) + Math.random() * 600);
    }
    function stopFor(...args) { over = true; session.set(''); link.stop(); problem(...args); }

    function message(msg) {
      if (msg.t === 'view') {
        const fresh = !now || now.phase !== msg.phase || now.round !== msg.round;
        now = msg;
        away = false;
        tries = 0;
        draw();
        setClock(msg.left, msg.total);
        if (fresh) scrollTo(0, 0);
      } else if (msg.t === 'who') {
        who = msg.list;
        draw();
      } else if (msg.t === 'pic') {
        const data = takePiece(box, msg);
        if (data) { pics.all.set(msg.id, data); link.send({ t: 'got', id: msg.id }); paint($('stage')); }
      } else if (msg.t === 'pic-ok') {
        if (outbox?.id === msg.id) outbox = null;
      } else if (msg.t === 'live') {
        if (now?.phase === 'play' && $('stage')) def.onLive?.($('stage'), msg.d);
      } else if (msg.t === 'bye') stopFor('The host ended the game', 'Thanks for playing.', 'Look again');
      else if (msg.t === 'removed') stopFor('The host removed you from this game', 'Ask them if that was a mistake.', 'Join again');
      else if (msg.t === 'full') stopFor('This game is full', `${def.title} takes up to ${def.max} players.`);
      else if (msg.t === 'replaced') stopFor('You’re playing in another tab', 'This game opened somewhere else on this device.', 'Play here');
    }
    function draw() {
      if (over) return;
      if (!now) {
        if (drawn !== 'wait') { drawn = 'wait'; app.innerHTML = `<div class="center"><h1>Finding game ${esc(code)}</h1><p>This can take a few seconds.</p><button class="btn plain" data-act="leave">Cancel</button></div>`; }
        return;
      }
      const part = `${now.phase}-${now.round}`;
      if (drawn !== part) {
        drawn = part;
        app.innerHTML = `<div class="player"><div class="bar"><span>${esc(now.name)}</span><span class="row">${now.phase === 'play' ? '<button class="btn plain" data-act="who" id="count"></button>' : ''}<button class="btn plain" data-act="leave">Leave</button><button class="ask" data-act="help" aria-label="How to play">?</button></span></div><div id="warn"></div>${now.phase === 'lobby' ? '<div class="center" id="lobby"></div>' : ''}<div id="who" ${now.phase === 'play' ? 'hidden' : ''}></div>${
          now.phase === 'lobby' ? '' : `${clockHTML}<div class="stage" id="stage"></div>`}</div>`;
      }
      fill('warn', away ? '<p class="notice">Connection lost. Getting you back in…</p>' : '');
      fill('count', whoCount(who));
      fill('who', whoHTML(who, now.name));
      if ($('count')) { $('who').hidden = !showWho; $('count').setAttribute('aria-expanded', showWho); }
      if (now.phase === 'lobby') fill('lobby', `<h1>You’re in, ${esc(now.name)}</h1><p>The game begins when the host starts it.</p>`);
      else stage(now.view, false, api);
    }
    const api = {
      send: (go, v) => { if (away) toast('Wait until you’re connected again.', true); else link.send({ t: 'act', go, v: String(v ?? '') }); },
      live: (d) => link.send({ t: 'live', d }),
      // Opening the camera can cut the connection, so a photo waits and goes again after a reconnect.
      async photo(file) {
        try {
          const id = randomId();
          const data = await shrink(file);
          outbox = { id, data };
          pics.all.set(id, data);
          toast(away ? 'Your photo goes as soon as you’re connected again.' : 'Sending your photo…');
          if (!away) sendPic(link.conn, id, data);
        } catch { toast('That picture didn’t open. Try taking it again.', true); }
      },
    };
    screen = {
      api,
      act(name, el) {
        if (name === 'go') api.send(el.dataset.go, el.dataset.v ?? def.value?.(el, $('stage')));
        if (name === 'help') openHelp(def.id, def.title, 'player');
        if (name === 'who') { showWho = !showWho; draw(); }
        if (name === 'retry') { over = false; now = null; tries = 0; session.set(code); draw(); connect(); }
        if (name === 'leave') {
          if (now?.phase === 'play' && !over && !confirmTwice('leave', 'Press again to leave. You can come back with the same code.')) return;
          link?.send({ t: 'leave' });
          session.set('');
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
    const el = e.target.closest('[data-act], [data-go]');
    if (el && !el.disabled) screen?.act(el.dataset.act || 'go', el);
  });
  app.addEventListener('submit', (e) => {
    const go = e.target.dataset.send;
    if (!go) return;
    e.preventDefault();
    if ('all' in e.target.dataset) { screen?.api?.send(go, allValues(e.target)); return; }
    const box = e.target.querySelector('input, textarea');
    if (box.value.trim()) screen?.api?.send(go, box.value.trim());
    if ('clear' in e.target.dataset) box.value = '';
  });
  app.addEventListener('change', (e) => {
    if (!('photo' in e.target.dataset) || !e.target.files[0]) return;
    screen?.api?.photo?.(e.target.files[0]);
    e.target.value = '';
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) screen?.awake?.(); });
  addEventListener('hashchange', () => {
    if (location.hash !== '#host' && cleanCode(location.hash.slice(1)).length === CODE_LENGTH) home();
  });
  const hash = location.hash.slice(1);
  const savedHost = store.get('host');
  const savedMe = store.get('me');
  if (hash === 'host' && savedHost) host(savedHost);
  else if (savedMe && hash && session.get() === hash) play(hash, savedMe);
  else {
    if (hash === 'host') history.replaceState(null, '', location.pathname + location.search);
    home();
  }
}

// ---- Small pieces games share ----

export const allValues = (form) => JSON.stringify([...form.querySelectorAll('input')].map((i) => i.value.trim()));
// Read such a list again, whatever a phone really sent: exactly n short strings.
export function readAll(text, n, max = 40) {
  let list;
  try { list = JSON.parse(text); } catch { list = []; }
  return Array.from({ length: n }, (_, i) => String(Array.isArray(list) ? list[i] ?? '' : '').replace(/\s+/g, ' ').trim().slice(0, max));
}
// Typed lists: one thing per line, or separated by commas.
export const splitList = (text, max, size = 60) => [...new Map(String(text || '').split(/[\n,]/).map((s) => s.trim().slice(0, size)).filter(Boolean).map((s) => [s.toLowerCase(), s])).values()].slice(0, max);

// Compare typed answers without minding capitals, spaces, accents or a final s.
export const plain = (s) => String(s).normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '').replace(/(?<=..)s$/, '');
// One letter wrong, missing or extra.
export function almost(a, b) {
  const [x, y] = [plain(a), plain(b)];
  if (x === y || Math.min(x.length, y.length) < 4 || Math.abs(x.length - y.length) > 1) return false;
  let i = 0;
  while (x[i] === y[i]) i++;
  let j = 0;
  while (j < Math.min(x.length, y.length) - i && x.at(-1 - j) === y.at(-1 - j)) j++;
  return Math.max(x.length, y.length) - i - j <= 1;
}

// Take a few unused items from a list, and start over once all have been seen.
export function fresh(memory, key, list, count, id = (x) => x) {
  const seen = new Set(memory[key] || []);
  let left = list.filter((x) => !seen.has(id(x)));
  if (left.length < count) { seen.clear(); left = [...list]; }
  const picked = [];
  while (picked.length < count && left.length) picked.push(left.splice(Math.floor(Math.random() * left.length), 1)[0]);
  memory[key] = [...seen, ...picked.map(id)];
  return picked;
}

export const ranking = (scores, room) => Object.entries(scores)
  .map(([pid, score]) => ({ pid, name: room.name(pid), score }))
  .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
  .map((row, i, all) => ({ ...row, place: all.findIndex((x) => x.score === row.score) + 1 }));

export const table = (rows, unit = '') => `<ol class="table">${rows.map((r) => `<li class="${r.you ? 'you' : ''}"><i>${r.place}</i><span>${esc(r.name)}</span><b>${r.score}${unit}</b></li>`).join('')}</ol>`;

// Everyone's row, cut to the top few plus your own. Ids are dropped on the way out.
export function standings(scores, room, pid, top = 5) {
  const all = ranking(scores, room).map(({ pid: id, ...row }) => ({ ...row, you: id === pid }));
  const mine = all.find((r) => r.you);
  const rows = all.slice(0, top);
  if (mine && !rows.includes(mine)) rows.push(mine);
  return rows;
}
export const endButtons = (isHost) => (isHost ? '<div class="row"><button class="btn main" data-act="again">Play again</button><button class="btn" data-act="lobby">Change settings</button></div>' : '<p>Stay here for the next game.</p>');
