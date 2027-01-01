import { rand, shuffle } from '../shared/util.js';
import { esc, plural, fresh, ranking, standings, table, endButtons, HOST } from '../shared/room.js';
import { TOPICS } from './questions.js';

const ALL = Object.values(TOPICS).flat();
const OWN = 'own';

// One question per line: question | right answer | wrong answer | ...
export function readOwn(text) {
  const good = [];
  const bad = [];
  String(text || '').split('\n').forEach((line, i) => {
    if (!line.trim()) return;
    const parts = line.split('|').map((s) => s.trim()).filter(Boolean);
    if (parts.length >= 3 && parts.length <= 5 && new Set(parts.slice(1)).size === parts.length - 1) good.push(parts.map((s) => s.slice(0, 200)));
    else bad.push(i + 1);
  });
  return { good, bad };
}
const ownNote = (settings) => {
  const { good, bad } = readOwn(settings.ownText);
  return `${plural(good.length, 'question')} ready.${bad.length ? ` Check line ${bad.slice(0, 5).join(', ')}: each needs a question, the right answer and one to three wrong ones, all different.` : ''}`;
};

function ask(state) {
  state.at++;
  state.step = 'ask';
  state.answers = {};
  state.total = state.seconds * 1000;
  state.until = Date.now() + state.total;
}
function reveal(state, room) {
  const q = state.questions[state.at];
  state.step = 'show';
  state.gained = {};
  for (const [pid, a] of Object.entries(state.answers)) {
    if (a.pick !== q.right) continue;
    state.gained[pid] = 500 + Math.round(500 * a.left);
    state.scores[pid] = (state.scores[pid] || 0) + state.gained[pid];
  }
  state.total = 8000;
  state.until = room.settings.next === 'auto' ? Date.now() + state.total : 0;
}
function next(state) {
  if (state.at + 1 < state.questions.length) ask(state);
  else { state.step = 'end'; state.until = 0; }
}

export const quiz = {
  id: 'quiz',
  title: 'Quiz',
  lead: 'The same question lands on every phone. Right answers score, and faster ones score more.',
  min: 1,
  max: 100,
  settings: [
    { key: 'topic', label: 'Topic', options: [['mixed', 'A mix of everything'], ...Object.keys(TOPICS).map((t) => [t, t]), [OWN, 'My own questions']] },
    { key: 'count', label: 'Questions', options: [[10, '10'], [5, '5'], [15, '15'], [20, '20']] },
    { key: 'seconds', label: 'Time to answer', options: [[20, '20 seconds'], [10, '10 seconds'], [15, '15 seconds'], [30, '30 seconds']] },
    { key: 'next', label: 'Next question', options: [['auto', 'Comes by itself'], ['host', 'When I press Next']] },
  ],
  extra: {
    html: (s) => (s.topic !== OWN ? '' : `<label class="field">Your questions, one per line
      <textarea data-own rows="7" placeholder="Where did Asha and Ravi meet? | Pune | Goa | Delhi | Chennai" spellcheck="false">${esc(s.ownText || '')}</textarea></label>
      <p>Write the question, then the right answer, then up to three wrong ones, with | between them. The answers are shuffled.</p><p data-note><b>${ownNote(s)}</b></p>`),
    change(el, s) {
      if (!('own' in el.dataset)) return;
      s.ownText = el.value.slice(0, 40000);
      el.closest('#extra').querySelector('[data-note] b').textContent = ownNote(s);
    },
    problem: (s) => (s.topic === OWN && !readOwn(s.ownText).good.length ? 'Add at least one question of your own.' : ''),
  },

  begin(room) {
    const s = room.settings;
    const picked = s.topic === OWN ? shuffle(readOwn(s.ownText).good).slice(0, s.count)
      : fresh(room.memory, s.topic, s.topic === 'mixed' ? ALL : TOPICS[s.topic], s.count, (q) => q[0]);
    const state = {
      at: -1,
      seconds: s.seconds,
      scores: Object.fromEntries(room.pids.map((pid) => [pid, 0])),
      questions: picked.map(([text, right, ...wrong]) => {
        const options = shuffle([...wrong]);
        const spot = rand(options.length + 1);
        options.splice(spot, 0, right);
        return { text, options, right: spot };
      }),
    };
    ask(state);
    return state;
  },
  join(state, pid) { state.scores[pid] ??= 0; },
  act(state, pid, { go, v }, room) {
    const pick = Number(v);
    if (go === 'answer' && state.step === 'ask' && pid in state.scores && !state.answers[pid] && state.questions[state.at].options[pick] !== undefined) {
      state.answers[pid] = { pick, left: Math.max(0, Math.min(1, (state.until - Date.now()) / state.total)) };
      if (room.pids.every((id) => state.answers[id])) reveal(state, room);
    } else if (go === 'next' && pid === HOST && state.step === 'show') next(state);
    else if (go === 'close' && pid === HOST && state.step === 'ask') reveal(state, room);
  },
  due(state, room) { if (state.step === 'ask') reveal(state, room); else if (state.step === 'show') next(state); },

  view(state, pid, room) {
    const q = state.questions[state.at];
    const v = { step: state.step, n: state.at + 1, of: state.questions.length, text: q.text, options: q.options, pick: state.answers[pid]?.pick ?? -1, playing: pid !== null };
    if (state.step === 'ask') {
      v.done = room.pids.filter((id) => state.answers[id]).length;
      v.players = room.pids.length;
      return v;
    }
    const mine = ranking(state.scores, room).find((r) => r.pid === pid);
    if (state.step === 'show') {
      v.right = q.right;
      v.tally = q.options.map((_, i) => Object.values(state.answers).filter((a) => a.pick === i).length);
      v.gained = state.gained[pid] || 0;
      v.auto = room.settings.next === 'auto';
      v.place = mine?.place;
    }
    v.table = standings(state.scores, room, pid, state.step === 'end' ? 10 : 5);
    return v;
  },

  html(v, isHost) {
    if (v.step === 'end') {
      const best = v.table.filter((r) => r.place === 1);
      return `<h1>${best.map((r) => esc(r.name)).join(' and ')} ${best.length > 1 ? 'win' : 'wins'}</h1>${table(v.table)}${endButtons(isHost)}`;
    }
    const show = v.step === 'show';
    const answers = v.options.map((o, i) => {
      const cls = show ? (i === v.right ? 'right' : 'wrong') : v.pick === i ? 'picked' : v.pick >= 0 ? 'dim' : '';
      return `<button class="answer ${cls} ${v.pick === i ? 'mine' : ''}" data-go="answer" data-v="${i}" ${show || v.pick >= 0 || !v.playing ? 'disabled' : ''}><b>${'ABCD'[i]}</b><span>${esc(o)}</span>${show ? `<em>${v.tally[i]}</em>` : ''}</button>`;
    }).join('');
    const note = !v.playing ? '' : !show ? (v.pick >= 0 ? 'Locked in.' : '')
      : v.pick < 0 ? 'You didn’t answer in time.' : v.gained ? `Right! ${v.gained} points.` : `Not this time. It’s ${'ABCD'[v.right]}.`;
    return `<p>Question ${v.n} of ${v.of}</p><h1 class="question">${esc(v.text)}</h1><div class="answers">${answers}</div>
      <p class="note" role="status">${note} ${show ? '' : `${v.done} of ${v.players} answered.`}</p>
      ${show ? table(v.table) : ''}
      ${isHost ? `<div class="row">${show ? `<button class="btn main" data-go="next">${v.n === v.of ? 'Show the winner' : 'Next question'}</button>` : '<button class="btn" data-go="close">Show the answer now</button>'}</div>` : ''}`;
  },
};
