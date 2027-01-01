import { shuffle } from '../shared/util.js';
import { Pad, applyStep } from '../shared/draw.js';
import { esc, plural, fresh, plain, almost, standings, table, endButtons, HOST } from '../shared/room.js';
import { WORDS } from './words.js';

const OWN = 'own';
const ownWords = (text) => [...new Set(String(text || '').split(/[\n,]/).map((w) => w.trim().slice(0, 30)).filter((w) => plain(w)))];
const pool = (s) => (s.words === OWN ? ownWords(s.ownText) : s.words === 'mixed' ? [...WORDS.easy, ...WORDS.tricky] : WORDS[s.words]);
const ownNote = (s) => `${plural(ownWords(s.ownText).length, 'word')} ready. You need at least 3.`;

function turn(state, room) {
  // Skip anyone who has gone away, and finish once everyone has had their turns.
  const last = state.order.length * room.settings.turns;
  do state.at++; while (state.at < last && !room.online(state.order[state.at % state.order.length]));
  state.feed = [];
  state.ink = [];
  state.solved = {};
  state.close = {};
  if (state.at >= last || room.pids.length < 2) { state.step = 'end'; state.until = 0; return; }
  state.artist = state.order[state.at % state.order.length];
  state.options = fresh(room.memory, room.settings.words, pool(room.settings), 3);
  state.step = 'pick';
  state.total = 15000;
  state.until = Date.now() + state.total;
}
function begin(state, word, room) {
  state.word = word;
  state.step = 'draw';
  state.total = room.settings.seconds * 1000;
  state.until = Date.now() + state.total;
}
function finish(state) {
  state.step = 'show';
  state.total = 9000;
  state.until = Date.now() + state.total;
}

let shown = null; // the drawing on this device's screen

export const draw = {
  id: 'draw-and-guess',
  title: 'Draw and guess',
  lead: 'One person draws the secret word. Everyone else types what they think it is, and the quickest score most.',
  min: 2,
  max: 40,
  settings: [
    { key: 'words', label: 'Words', options: [['mixed', 'Easy and tricky'], ['easy', 'Easy'], ['tricky', 'Tricky'], [OWN, 'My own words']] },
    { key: 'seconds', label: 'Time to draw', options: [[80, '80 seconds'], [60, '60 seconds'], [120, '2 minutes']] },
    { key: 'turns', label: 'Each person draws', options: [[1, 'Once'], [2, 'Twice'], [3, 'Three times']] },
  ],
  extra: {
    html: (s) => (s.words !== OWN ? '' : `<label class="field">Your words, with commas between them<textarea data-own rows="4" placeholder="Grandma’s scooter, Goa trip, Ravi’s haircut">${esc(s.ownText || '')}</textarea></label><p data-note><b>${ownNote(s)}</b></p>`),
    change(el, s) {
      if (!('own' in el.dataset)) return;
      s.ownText = el.value.slice(0, 10000);
      el.closest('#extra').querySelector('[data-note] b').textContent = ownNote(s);
    },
    problem: (s) => (s.words === OWN && ownWords(s.ownText).length < 3 ? 'Add at least 3 words of your own.' : ''),
  },

  begin(room) {
    const order = shuffle([...room.pids]);
    const state = { at: -1, order, scores: Object.fromEntries(order.map((pid) => [pid, 0])) };
    turn(state, room);
    return state;
  },
  join(state, pid) { state.scores[pid] ??= 0; },
  act(state, pid, { go, v }, room) {
    const artist = pid === state.artist;
    if (go === 'pick' && state.step === 'pick' && artist && state.options[Number(v)]) begin(state, state.options[Number(v)], room);
    else if (go === 'guess' && state.step === 'draw' && !artist && pid in state.scores && !state.solved[pid]) {
      const text = v.slice(0, 40);
      delete state.close[pid];
      if (plain(text) === plain(state.word)) {
        const left = Math.max(0, (state.until - Date.now()) / state.total);
        state.solved[pid] = 50 + Math.round(50 * left);
        state.scores[pid] += state.solved[pid];
        state.scores[state.artist] += 25;
        state.feed.push({ pid, ok: true });
        if (room.pids.every((id) => id === state.artist || state.solved[id])) finish(state);
      } else if (almost(text, state.word)) state.close[pid] = text; // told only to them, as it gives the word away
      else state.feed.push({ pid, text });
      state.feed = state.feed.slice(-6);
    } else if (go === 'skip' && pid === HOST && state.step !== 'end') { if (state.step === 'draw') finish(state); else turn(state, room); }
  },
  due(state, room) {
    if (state.step === 'pick') begin(state, state.options[0], room);
    else if (state.step === 'draw') finish(state);
    else if (state.step === 'show') turn(state, room);
  },
  live(state, pid, steps) {
    if (state.step !== 'draw' || pid !== state.artist || !Array.isArray(steps)) return null;
    const done = steps.slice(0, 60).filter((s) => applyStep(state.ink, s));
    return done.length ? { at: state.at, steps: done } : null;
  },
  full: (state) => (state.step === 'draw' || state.step === 'show' ? { at: state.at, all: state.ink } : null),

  view(state, pid, room) {
    const v = { step: state.step, at: state.at, n: state.at + 1, of: state.order.length * room.settings.turns };
    if (state.step === 'end') return { ...v, table: standings(state.scores, room, pid, 10) };
    v.artist = room.name(state.artist);
    v.mine = pid !== null && pid === state.artist;
    if (state.step === 'pick') return { ...v, options: v.mine ? state.options : null };
    v.feed = state.feed.map((f) => ({ name: room.name(f.pid), you: f.pid === pid, text: f.text, ok: f.ok }));
    v.solved = state.solved[pid] || 0;
    v.close = state.close[pid];
    v.playing = pid !== null && pid in state.scores;
    if (state.step === 'show' || v.mine || v.solved) v.word = state.word;
    v.shape = state.word.split(/\s+/).map((w) => w.replace(/[\p{L}\p{N}]/gu, '_'));
    if (state.step === 'show') {
      v.found = Object.keys(state.solved).length;
      v.table = standings(state.scores, room, pid);
    }
    return v;
  },

  html(v, isHost) {
    if (v.step === 'end') {
      const best = v.table.filter((r) => r.place === 1);
      return `<h1>${best.map((r) => esc(r.name)).join(' and ')} ${best.length > 1 ? 'win' : 'wins'}</h1>${table(v.table)}${endButtons(isHost)}`;
    }
    const skip = isHost ? `<div class="row"><button class="btn" data-go="skip">${v.step === 'show' ? 'Next drawing now' : 'Skip this turn'}</button></div>` : '';
    const count = `<p>Drawing ${v.n} of ${v.of}</p>`;
    if (v.step === 'pick') {
      return v.mine ? `${count}<h1>Your turn. Pick a word to draw</h1><div class="picks">${v.options.map((o, i) => `<button class="pick" data-go="pick" data-v="${i}">${esc(o)}</button>`).join('')}</div>${skip}`
        : `${count}<h1>${esc(v.artist)} is choosing a word</h1><p>Get ready to guess.</p>${skip}`;
    }
    const pad = (kind) => `<div class="pad" data-pad="${kind}" data-keep data-key="${v.at}-${kind}"></div>`;
    const feed = `<ul class="feed">${v.feed.map((f) => `<li class="${f.ok ? 'ok' : ''}">${f.ok ? `${f.you ? 'You' : esc(f.name)} got it!` : `<b>${f.you ? 'You' : esc(f.name)}</b> ${esc(f.text)}`}</li>`).join('')}</ul>`;
    if (v.step === 'show') {
      return `<h1>It was ${esc(v.word)}</h1><p>${v.found ? `${plural(v.found, 'person').replace('persons', 'people')} got it.` : 'Nobody got it this time.'}</p>${pad('see')}${table(v.table)}${skip}`;
    }
    if (v.mine) return `<h1>Draw: ${esc(v.word)}</h1>${pad('edit')}${feed}${skip}`;
    const letters = `<p class="shape" aria-label="${v.shape.map((w) => plural(w.length, 'letter')).join(', then ')}">${v.shape.map((w) => `<span>${[...w].map((c) => `<i>${c === '_' ? '' : esc(c)}</i>`).join('')}</span>`).join('')}</p>`;
    const box = v.solved ? `<p class="notice">Yes, it’s ${esc(v.word)}! ${v.solved} points.</p>`
      : v.playing ? `<form class="guess" data-send="guess" data-clear data-key="${v.at}"><input type="text" maxlength="40" aria-label="Your guess" placeholder="Your guess" autocomplete="off" autocapitalize="off" enterkeyhint="send"><button class="btn main">Guess</button></form>` : '';
    return `<p>${esc(v.artist)} is drawing</p>${letters}${box}${v.close ? `<p class="note" role="status">So close: ${esc(v.close)}</p>` : '<p class="note" hidden></p>'}${pad('see')}${feed}${skip}`;
  },
  mount(stage, view, api) {
    const el = stage.querySelector('[data-pad]');
    if (!el || el.pad) return;
    const pad = new Pad(el, el.dataset.pad === 'edit' ? (steps) => api.live(steps) : null);
    if (shown?.at === view.at) pad.set(shown.pad.ink); // the same drawing, in a new place on the page
    shown = { at: view.at, pad };
  },
  onLive(stage, d) {
    const el = stage.querySelector('[data-pad]');
    if (!el?.pad || Number.parseInt(el.dataset.key, 10) !== d.at) return;
    if (d.all) el.pad.set(d.all); else d.steps.forEach((s) => el.pad.apply(s));
  },
};
