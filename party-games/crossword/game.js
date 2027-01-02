import { rand } from '../shared/util.js';
import { esc, plural, fresh, endButtons, HOST } from '../shared/room.js';
import { randomId } from '../shared/net.js';
import { WORDS } from './words.js';
import { makeCrossword } from './make.js';
import { Board } from './board.js';

// One word per line: word: clue
export function readOwn(text) {
  const good = new Map();
  const bad = [];
  String(text || '').split('\n').forEach((line, i) => {
    if (!line.trim()) return;
    const m = line.match(/^([^:,]+)[:,](.+)$/);
    const word = m?.[1].toUpperCase().replace(/[^A-Z]/g, '') || '';
    if (word.length >= 2 && word.length <= 9 && m[2].trim()) good.set(word, m[2].trim().slice(0, 120)); else bad.push(i + 1);
  });
  return { good: [...good].slice(0, 30), bad };
}
const note = (s) => { const { good, bad } = readOwn(s.ownText); return `${plural(good.length, 'word')} ready.${bad.length ? ` Check line ${bad.slice(0, 5).join(', ')}: each needs a word of 2 to 9 letters, a colon and a clue.` : ''}`; };
const ago = (ms) => { const s = Math.round(ms / 1000); return s < 60 ? `${s} seconds` : `${Math.floor(s / 60)} min ${s % 60} s`; };

export const crossword = {
  id: 'crossword',
  title: 'Crossword',
  lead: 'A small, easy crossword on every phone. The first to get it right wins.',
  min: 2,
  max: 100,
  hostOnly: true,
  settings: [
    { key: 'count', label: 'Words in the crossword', options: [[8, '8'], [5, '5'], [6, '6'], [10, '10'], [12, '12']] },
    { key: 'list', label: 'Words', options: [['game', 'Easy everyday words'], ['own', 'My own words']] },
  ],
  extra: {
    html: (s) => `<p>You see who finishes and mark the winner, so you don’t play.</p>${s.list === 'own' ? `<label class="field">Your words and clues, one per line<textarea data-own rows="8" spellcheck="false" placeholder="GOA: Where we went in 2019&#10;BIRYANI: What Ravi orders every time">${esc(s.ownText || '')}</textarea></label><p>Words that share letters fit together best. Any that don’t fit are left out.</p><p data-note><b>${note(s)}</b></p>` : ''}`,
    change(el, s) {
      if (!('own' in el.dataset)) return;
      s.ownText = el.value.slice(0, 6000);
      el.closest('#extra').querySelector('[data-note] b').textContent = note(s);
    },
    problem: (s) => (s.list === 'own' && readOwn(s.ownText).good.length < 2 ? 'Write at least two words of your own.' : ''),
  },
  begin(room) {
    const s = room.settings;
    const list = s.list === 'own' ? readOwn(s.ownText).good : fresh(room.memory, 'words', WORDS, 30, (w) => w[0]);
    const puzzle = makeCrossword(list, s.list === 'own' ? 30 : s.count);
    return { step: 'solve', at: 0, until: 0, id: randomId(), puzzle, began: Date.now(), sent: [], back: {}, given: [], winner: null };
  },
  act(state, pid, { go, v }, room) {
    const { answer } = state.puzzle;
    if (state.step !== 'solve') return;
    if (go === 'done' && pid !== HOST && v.length === answer.length && !state.sent.some((s) => s.pid === pid)) {
      state.sent.push({ pid, wrong: [...answer].filter((c, i) => c !== v[i]).length, took: Date.now() - state.began });
      delete state.back[pid];
    }
    if (pid !== HOST) return;
    const i = state.sent.findIndex((s) => s.pid === v);
    if (go === 'win' && i >= 0) { state.winner = state.sent[i]; state.step = 'end'; }
    else if (go === 'back' && i >= 0) { state.sent.splice(i, 1); state.back[v] = true; }
    else if (go === 'hint') {
      const left = [...answer].map((_, k) => k).filter((k) => answer[k] !== '.' && !state.given.includes(k));
      if (left.length > 3) state.given.push(left[rand(left.length)]);
    } else if (go === 'stop') state.step = 'end';
  },
  due() {},

  view(state, pid, room) {
    const { w, h, answer, words } = state.puzzle;
    const v = { step: state.step, id: state.id, w, h, mask: answer.replace(/[A-Z]/g, '#'), words, given: (state.step === 'end' ? [...answer].map((_, i) => i).filter((i) => answer[i] !== '.') : state.given).map((i) => [i, answer[i]]) };
    if (state.step === 'end') return { ...v, winner: state.winner && { name: room.name(state.winner.pid), took: state.winner.took, you: state.winner.pid === pid } };
    if (pid === null) return { ...v, sent: state.sent.map((s) => ({ v: s.pid, name: room.name(s.pid), wrong: s.wrong, took: s.took })) };
    const place = state.sent.findIndex((s) => s.pid === pid) + 1;
    return { ...v, place, back: Boolean(state.back[pid]), count: state.sent.length };
  },

  html(v, isHost) {
    const board = (kind) => `<div class="stack" data-board="${kind}" data-keep data-key="${kind}${v.id}"></div>`;
    if (v.step === 'end') {
      return `<h1>${v.winner ? (v.winner.you ? 'You win!' : `${esc(v.winner.name)} wins`) : 'Here are the answers'}</h1>${v.winner ? `<p class="note">Finished in ${ago(v.winner.took)}.</p>` : ''}${endButtons(isHost)}${board('end')}`;
    }
    if (isHost) {
      return `<h1>${v.sent.length ? 'Who wins?' : 'Everyone is solving'}</h1><p>${v.sent.length ? 'In the order they finished. The game has checked each one for you.' : 'Players show up here as they finish.'}</p>
        <ol class="finish">${v.sent.map((s, i) => `<li><b>${i + 1}</b><span><strong>${esc(s.name)}</strong><small>${ago(s.took)}, ${s.wrong ? `${plural(s.wrong, 'wrong letter')}` : 'all correct'}</small></span><span class="row"><button class="btn ${s.wrong ? '' : 'main'}" data-go="win" data-v="${s.v}">Winner</button>${s.wrong ? `<button class="btn plain" data-go="back" data-v="${s.v}">Send back</button>` : ''}</span></li>`).join('')}</ol>
        <div class="row"><button class="btn" data-go="hint">Give everyone a letter</button><button class="btn" data-go="stop">Show the answers</button></div>${board('see')}`;
    }
    return `${v.place ? `<p class="notice">Sent. You finished ${v.place === 1 ? 'first' : `number ${v.place}`}. The host is checking.</p>` : v.back ? '<p class="notice">Not quite. Something is wrong, so check your letters and send it again.</p>' : ''}${board('edit')}${v.count && !v.place ? `<p class="note" role="status">${v.count} finished so far.</p>` : ''}`;
  },
  mount(stage, view) {
    const el = stage.querySelector('[data-board]');
    if (!el) return;
    el.board ||= new Board(el, view, { edit: el.dataset.board === 'edit' });
    el.board.give(view.given, Boolean(view.place));
  },
  value: (button, stage) => stage.querySelector('[data-board="edit"]')?.board.text || '',
};
