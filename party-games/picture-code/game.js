import { rand, shuffle } from '../shared/util.js';
import { esc, plural, standings, table, endButtons, readAll, HOST } from '../shared/room.js';
import { THEMES } from '../shared/things.js';
import { KEYS, LIST, icon, scatter, sceneHTML, thingsOf } from '../shared/scene.js';

export const cleanCode = (s) => String(s).replace(/\D/g, '').slice(0, 10);
const newCode = (length) => {
  let out;
  do out = Array.from({ length }, () => rand(10)).join(''); while (new Set(out).size < 3);
  return out;
};

// Each digit is how many of one thing are in the picture. Everything else is there to distract.
export function picture(code, theme, clutter) {
  const key = shuffle(thingsOf(theme)).slice(0, code.length);
  const others = LIST.map((_, i) => i).filter((i) => !key.includes(i));
  const own = thingsOf(theme).filter((i) => !key.includes(i));
  // Keep the whole picture to about 100 things, so each is big enough to see on a phone.
  const wanted = [...code].reduce((a, d) => a + Number(d), 0);
  const extra = Array.from({ length: Math.min(clutter, Math.max(12, 100 - wanted)) }, () => (rand(2) && own.length ? own[rand(own.length)] : others[rand(others.length)]));
  return { theme, key, items: scatter([...key.flatMap((thing, i) => Array(Number(code[i])).fill(thing)), ...extra]) };
}

function round(state, room) {
  state.at++;
  const turns = room.settings.by === 'turns';
  const last = turns ? state.order.length : room.settings.rounds;
  if (turns) while (state.at < last && !room.online(state.order[state.at])) state.at++;
  if (state.at >= last) { state.step = 'end'; state.until = 0; return; }
  Object.assign(state, { of: last, solved: {}, wrong: {}, hints: [], short: false });
  state.setter = { game: null, host: HOST, turns: state.order[state.at] }[room.settings.by];
  if (!state.setter) { show(state, newCode(room.settings.length), room); return; }
  state.step = 'set';
  state.total = 60000;
  state.until = turns ? Date.now() + state.total : 0;
}
function show(state, code, room) {
  state.code = code;
  const theme = room.settings.theme === 'mix' ? KEYS.filter((k) => k !== state.pic?.theme)[rand(KEYS.length - (state.pic ? 1 : 0))] : room.settings.theme;
  state.pic = picture(code, theme, room.settings.clutter);
  state.step = 'find';
  state.total = room.settings.seconds * 1000;
  state.until = Date.now() + state.total;
}
function reveal(state) {
  if (state.setter && Object.keys(state.solved).length) state.scores[state.setter] = (state.scores[state.setter] || 0) + 300;
  state.step = 'show';
  state.until = 0;
}

export const code = {
  id: 'picture-code',
  title: 'Picture code',
  lead: 'A secret number is hidden in a crowded picture. Count how many there are of each thing, and the counts in order are the code.',
  min: 2,
  max: 100,
  settings: [
    { key: 'by', label: 'Who sets the code', options: [['game', 'The game'], ['host', 'I type each one'], ['turns', 'Players take turns']] },
    { key: 'length', label: 'Digits in the game’s codes', options: [[5, '5'], [4, '4'], [6, '6'], [8, '8'], [10, '10']] },
    { key: 'theme', label: 'Picture', options: [['mix', 'A different one each time'], ...KEYS.map((k) => [k, THEMES[k].label])] },
    { key: 'clutter', label: 'Distractions', options: [[30, 'Crowded'], [12, 'A few'], [55, 'Total chaos']] },
    { key: 'seconds', label: 'Time to crack it', options: [[120, '2 minutes'], [60, '60 seconds'], [90, '90 seconds'], [180, '3 minutes'], [300, '5 minutes']] },
    { key: 'rounds', label: 'Rounds', options: [[5, '5'], [3, '3'], [10, '10']] },
  ],
  extra: {
    html: (s) => (s.by === 'turns' ? '<p>Everyone sets one code, so there are as many rounds as players.</p>' : s.by === 'host' ? '<p>You type the code, so you watch while the others solve it.</p>' : ''),
    change() {},
  },
  begin(room) {
    const order = shuffle([...room.pids]);
    const state = { at: -1, order, scores: Object.fromEntries(order.filter((pid) => pid !== HOST || room.settings.by !== 'host').map((pid) => [pid, 0])) };
    round(state, room);
    return state;
  },
  join(state, pid) { state.scores[pid] ??= 0; },
  act(state, pid, { go, v }, room) {
    if (go === 'set' && state.step === 'set' && pid === state.setter) {
      const typed = cleanCode(v);
      if (typed.length >= 3) show(state, typed, room); else state.short = true;
      return;
    }
    if (go === 'guess' && state.step === 'find' && pid in state.scores && pid !== state.setter && !state.solved[pid]) {
      const typed = readAll(v, state.code.length, 2);
      const right = typed.filter((d, i) => d === state.code[i]).length;
      if (right === state.code.length) {
        state.solved[pid] = 500 + Math.round(500 * Math.max(0, (state.until - Date.now()) / state.total));
        state.scores[pid] += state.solved[pid];
        delete state.wrong[pid];
        if (room.pids.every((id) => id === state.setter || !(id in state.scores) || state.solved[id])) reveal(state);
      } else state.wrong[pid] = { right, tries: (state.wrong[pid]?.tries || 0) + 1 };
    }
    if (pid !== HOST) return;
    if (go === 'hint' && state.step === 'find') {
      const left = [...state.code].map((_, i) => i).filter((i) => !state.hints.includes(i));
      if (left.length > 1) state.hints.push(left[rand(left.length)]);
    } else if (go === 'reveal' && state.step === 'find') reveal(state);
    else if (go === 'next' && (state.step === 'show' || state.step === 'set')) round(state, room);
  },
  due(state, room) { if (state.step === 'find') reveal(state); else if (state.step === 'set') show(state, newCode(room.settings.length), room); },

  view(state, pid, room) {
    const v = { step: state.step, n: state.at + 1, of: state.of };
    if (state.step === 'end') return { ...v, table: standings(state.scores, room, pid, 10) };
    v.setter = state.setter ? room.name(state.setter) : '';
    v.mine = pid !== null && pid === state.setter;
    if (state.step === 'set') return { ...v, short: v.mine && state.short };
    v.pic = state.pic;
    v.solved = state.solved[pid] || 0;
    v.wrong = state.wrong[pid] || null;
    v.playing = pid in state.scores && !v.mine;
    v.done = Object.keys(state.solved).length;
    v.more = state.hints.length < state.code.length - 1;
    v.hints = state.hints.map((i) => [i, state.code[i]]);
    if (state.step === 'show' || v.mine || v.solved) v.code = state.code;
    if (state.step === 'show') { v.table = standings(state.scores, room, pid); v.last = state.at + 1 >= state.of; }
    return v;
  },

  html(v, isHost) {
    if (v.step === 'end') {
      const best = v.table.filter((r) => r.place === 1);
      return `<h1>${best.map((r) => esc(r.name)).join(' and ')} ${best.length > 1 ? 'win' : 'wins'}</h1>${table(v.table)}${endButtons(isHost)}`;
    }
    const head = `<p>Code ${v.n} of ${v.of}${v.setter ? `, set by ${v.mine ? 'you' : esc(v.setter)}` : ''}</p>`;
    if (v.step === 'set') {
      return v.mine ? `${head}<h1>Type a secret code</h1><form class="stack" data-send="set" data-key="set${v.n}"><input class="code" type="text" inputmode="numeric" maxlength="14" aria-label="Secret code" autocomplete="off" enterkeyhint="send"><button class="btn main big">Turn it into a picture</button></form><p>${v.short ? '<b>That’s too short.</b> ' : ''}Use 3 to 10 digits. A 4 puts four of something in the picture, and a 0 means there are none to find.</p>`
        : `${head}<h1>${esc(v.setter)} is choosing a code</h1>${isHost ? '<div class="row"><button class="btn" data-go="next">Skip them</button></div>' : ''}`;
    }
    const { theme, key, items } = v.pic;
    if (v.step === 'show') {
      const count = {};
      const scene = sceneHTML({ theme, items, key: `show${v.n}`, label: (t) => (key.includes(t) ? { text: count[t] = (count[t] || 0) + 1, cls: 'hit' } : { cls: 'dim' }) });
      return `${head}<h1>The code was ${v.code}</h1><p>${v.done ? `${plural(v.done, 'person').replace('persons', 'people')} cracked it.` : 'Nobody cracked it.'} ${v.solved ? `You got ${v.solved} points.` : ''}</p>${isHost ? `<div class="row"><button class="btn main" data-go="next">${v.last ? 'Show the winner' : 'Next code'}</button></div>` : ''}
        <div class="boxes">${key.map((t, i) => `<div>${icon(t)}<span>${LIST[t][1]}</span><output>${v.code[i]}</output></div>`).join('')}</div>${scene}${table(v.table)}`;
    }
    const given = Object.fromEntries(v.hints);
    const open = v.playing && !v.solved;
    const boxes = `<div class="boxes">${key.map((t, i) => `<label>${icon(t)}<span>${LIST[t][1]}</span>${v.code ? `<output>${v.code[i]}</output>` : open ? `<input type="text" inputmode="numeric" maxlength="1" autocomplete="off" aria-label="How many: ${LIST[t][1]}" enterkeyhint="${i + 1 < key.length ? 'next' : 'send'}" ${i in given ? `value="${given[i]}" readonly` : ''}>` : `<output>${given[i] ?? ''}</output>`}</label>`).join('')}</div>`;
    const note = v.solved ? `<p class="notice">Cracked it! ${v.solved} points.</p>` : v.mine ? `<p class="notice">Your code is ${v.code}. Keep a straight face.</p>` : '';
    return `${head}<h1>How many of each?</h1>${sceneHTML({ theme, items, key: `find${v.n}` })}
      ${open ? '<p>Tap things in the picture to tick them off. Put 0 if there are none.</p>' : ''}
      ${open ? `<form class="stack" data-send="guess" data-all data-key="guess${v.n}">${boxes}<button class="btn main big">Try this code</button></form>` : `${note}${boxes}`}
      <p class="note" role="status">${v.wrong && !v.solved ? `Try ${v.wrong.tries}: ${v.wrong.right} of ${key.length} boxes are right. ` : ''}${v.done ? `${v.done} cracked it so far.` : ''}</p>
      ${isHost ? `<div class="row">${v.more ? '<button class="btn" data-go="hint">Give everyone one box</button>' : ''}<button class="btn" data-go="reveal">Show the answer</button></div>` : ''}`;
  },
  mount(stage) {
    const scene = stage.querySelector('.crowd');
    if (scene && !scene.ready && scene.dataset.key.startsWith('find')) {
      scene.ready = true;
      scene.onclick = (e) => {
        // The nearest thing to the finger, since the pictures sit close together.
        const near = [...scene.children].map((el) => { const r = el.getBoundingClientRect(); return { el, far: Math.hypot(r.x + r.width / 2 - e.clientX, r.y + r.height / 2 - e.clientY) - r.width / 2 }; }).sort((a, b) => a.far - b.far)[0];
        if (near?.far < 8) near.el.classList.toggle('tick');
      };
    }
    const form = stage.querySelector('form[data-all]');
    if (form && !form.ready) {
      form.ready = true;
      const boxes = () => [...form.querySelectorAll('input')];
      form.addEventListener('focusin', (e) => e.target.select?.());
      form.oninput = (e) => {
        e.target.value = e.target.value.replace(/\D/g, '');
        if (e.target.value) boxes().slice(boxes().indexOf(e.target) + 1).find((b) => !b.readOnly)?.focus();
      };
    }
    // A box the host has given away replaces whatever was typed there.
    for (const b of form?.querySelectorAll('input[readonly]') || []) b.value = b.getAttribute('value');
  },
};
