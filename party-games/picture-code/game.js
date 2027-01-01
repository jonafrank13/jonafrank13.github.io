import { rand, shuffle } from '../shared/util.js';
import { esc, plural, fresh, plain, standings, table, endButtons, HOST } from '../shared/room.js';
import { ITEMS } from './items.js';
import { WORDS } from './words.js';

export const cleanWord = (s) => String(s).toUpperCase().replace(/[^A-Z]/g, '').slice(0, 10);

// Scatter one item per letter over the picture, each in its own patch so none overlap.
export function picture(word, jumbled) {
  const used = new Set();
  const items = [...word].map((letter, i) => {
    const list = ITEMS[letter];
    const left = list.filter(([name]) => !used.has(name));
    const pick = (left.length ? left : list)[rand((left.length ? left : list).length)];
    used.add(pick[0]);
    return { n: i + 1, name: pick[0], file: pick[1] };
  });
  const cols = word.length > 6 ? 4 : 3;
  const rows = Math.ceil(word.length / cols);
  const spots = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) spots.push([c, r]);
  const size = Math.min(70 / cols, 66 / rows); // in hundredths of the picture's width
  shuffle(spots);
  return shuffle(items.map((item, i) => {
    const [c, r] = spots[i];
    const slack = (span, n) => (span / n - size) * (0.15 + 0.7 * Math.random());
    return { ...item, n: jumbled ? 0 : item.n, order: item.n, size, x: (100 / cols) * c + slack(100, cols), y: (86 / rows) * r + slack(86, rows), turn: rand(37) - 18 };
  }));
}

function round(state, room) {
  state.at++;
  const last = room.settings.by === 'turns' ? state.order.length : room.settings.rounds;
  if (room.settings.by === 'turns') while (state.at < last && !room.online(state.order[state.at])) state.at++;
  if (state.at >= last) { state.step = 'end'; state.until = 0; return; }
  state.of = last;
  state.solved = {};
  state.wrong = {};
  state.hints = [];
  state.setter = { game: null, host: HOST, turns: state.order[state.at] }[room.settings.by];
  if (!state.setter) { show(state, fresh(room.memory, 'words', WORDS, 1)[0], room); return; }
  state.step = 'set';
  state.total = 60000;
  state.until = room.settings.by === 'turns' ? Date.now() + state.total : 0;
}
function show(state, word, room) {
  state.word = word;
  state.items = picture(word, room.settings.level === 'jumbled');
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
  lead: 'A code word is hidden in a picture. Name each thing you see, take its first letter, and put the letters together.',
  min: 2,
  max: 100,
  settings: [
    { key: 'by', label: 'Who sets the code word', options: [['game', 'The game'], ['host', 'I type each one'], ['turns', 'Players take turns']] },
    { key: 'level', label: 'The items are', options: [['numbered', 'Numbered in order'], ['jumbled', 'Jumbled up (harder)']] },
    { key: 'seconds', label: 'Time to crack it', options: [[90, '90 seconds'], [60, '60 seconds'], [120, '2 minutes'], [180, '3 minutes']] },
    { key: 'rounds', label: 'Rounds', options: [[5, '5'], [3, '3'], [10, '10']] },
  ],
  extra: {
    html: (s) => (s.by === 'turns' ? '<p>Everyone sets one code word, so there are as many rounds as players.</p>' : s.by === 'host' ? '<p>You type the word, so you watch while the others solve it.</p>' : ''),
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
      const word = cleanWord(v);
      if (word.length >= 3) show(state, word, room); else state.short = true;
      return;
    }
    if (go === 'guess' && state.step === 'find' && pid in state.scores && pid !== state.setter && !state.solved[pid]) {
      const typed = cleanWord(v.slice(0, 40));
      if (typed === state.word || plain(v) === plain(state.word)) {
        state.solved[pid] = 500 + Math.round(500 * Math.max(0, (state.until - Date.now()) / state.total));
        state.scores[pid] += state.solved[pid];
        delete state.wrong[pid];
        if (room.pids.every((id) => id === state.setter || !(id in state.scores) || state.solved[id])) reveal(state);
      } else state.wrong[pid] = typed || '?';
    }
    if (pid !== HOST) return;
    if (go === 'hint' && state.step === 'find') {
      const left = state.items.filter((i) => !state.hints.includes(i.file));
      if (left.length > 1) state.hints.push(left[rand(left.length)].file);
    } else if (go === 'reveal' && state.step === 'find') reveal(state);
    else if (go === 'next' && (state.step === 'show' || state.step === 'set')) round(state, room);
  },
  due(state, room) { if (state.step === 'find') reveal(state); else if (state.step === 'set') show(state, fresh(room.memory, 'words', WORDS, 1)[0], room); },

  view(state, pid, room) {
    const v = { step: state.step, n: state.at + 1, of: state.of };
    if (state.step === 'end') return { ...v, table: standings(state.scores, room, pid, 10) };
    v.setter = state.setter ? room.name(state.setter) : '';
    v.mine = pid !== null && pid === state.setter;
    if (state.step === 'set') return { ...v, short: v.mine && state.short };
    const open = state.step === 'show';
    v.items = state.items.map(({ name, order, ...i }) => ({ ...i, ...(open || v.mine ? { name, order } : state.hints.includes(i.file) ? { name } : {}) }));
    v.letters = state.word.length;
    v.jumbled = room.settings.level === 'jumbled';
    v.solved = state.solved[pid] || 0;
    v.wrong = state.wrong[pid] || '';
    v.playing = pid in state.scores && !v.mine;
    v.done = Object.keys(state.solved).length;
    v.more = state.hints.length < state.items.length - 1;
    if (open || v.mine || v.solved) v.word = state.word;
    if (open) { v.table = standings(state.scores, room, pid); v.last = state.at + 1 >= state.of; }
    return v;
  },

  html(v, isHost) {
    if (v.step === 'end') {
      const best = v.table.filter((r) => r.place === 1);
      return `<h1>${best.map((r) => esc(r.name)).join(' and ')} ${best.length > 1 ? 'win' : 'wins'}</h1>${table(v.table)}${endButtons(isHost)}`;
    }
    const head = `<p>Code ${v.n} of ${v.of}${v.setter ? `, set by ${v.mine ? 'you' : esc(v.setter)}` : ''}</p>`;
    if (v.step === 'set') {
      return v.mine ? `${head}<h1>Type a secret code word</h1><form class="stack" data-send="set" data-key="set${v.n}"><input class="code" type="text" maxlength="10" aria-label="Code word" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="send"><button class="btn main big">Turn it into a picture</button></form><p>${v.short ? '<b>That’s too short.</b> ' : ''}Use 3 to 10 letters, A to Z. Each letter becomes something in the picture.</p>`
        : `${head}<h1>${esc(v.setter)} is choosing a code word</h1>${isHost ? '<div class="row"><button class="btn" data-go="next">Skip them</button></div>' : ''}`;
    }
    const scene = `<div class="scene" role="group" aria-label="The picture" data-key="scene${v.n}">${v.items.map((i) => `<figure style="left:${i.x.toFixed(1)}%;top:${((i.y / 86) * 100).toFixed(1)}%;width:${i.size.toFixed(1)}%"><img src="img/${i.file}.svg" alt="${i.name ? esc(i.name) : 'Mystery item'}" style="rotate:${i.turn}deg" draggable="false">${i.n || i.order ? `<b>${i.n || i.order}</b>` : ''}${i.name ? `<figcaption>${esc(i.name)}</figcaption>` : ''}</figure>`).join('')}</div>`;
    if (v.step === 'show') {
      return `${head}<h1>The code word was ${esc(v.word)}</h1><p>${v.done ? `${plural(v.done, 'person').replace('persons', 'people')} cracked it.` : 'Nobody cracked it.'} ${v.solved ? `You got ${v.solved} points.` : ''}</p>${scene}${table(v.table)}${isHost ? `<div class="row"><button class="btn main" data-go="next">${v.last ? 'Show the winner' : 'Next code'}</button></div>` : ''}`;
    }
    const box = v.mine ? `<p class="notice">Your word is ${esc(v.word)}. Keep a straight face.</p>`
      : v.solved ? `<p class="notice">Cracked it! ${v.solved} points.</p>`
        : v.playing ? `<form class="guess" data-send="guess" data-key="guess${v.n}"><input type="text" maxlength="20" aria-label="The code word" placeholder="${plural(v.letters, 'letter')}" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="send"><button class="btn main">Try it</button></form>` : '';
    return `${head}<h1>${v.jumbled ? 'First letters, then unscramble' : 'What do the first letters spell?'}</h1>${scene}${box}
      <p class="note" role="status">${v.wrong ? `${esc(v.wrong)} isn’t it. ` : ''}${v.done ? `${v.done} cracked it so far.` : ''}</p>
      ${isHost ? `<div class="row">${v.more ? '<button class="btn" data-go="hint">Name one item for everyone</button>' : ''}<button class="btn" data-go="reveal">Show the answer</button></div>` : ''}`;
  },
};
