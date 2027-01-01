import { shuffle } from '../shared/util.js';
import { esc, plural, fresh, standings, table, endButtons, HOST } from '../shared/room.js';
import { PROMPTS } from './prompts.js';

function ask(state, room) {
  state.at++;
  state.step = 'vote';
  state.votes = {};
  state.order = shuffle([...room.pids]);
  for (const pid of state.order) state.scores[pid] ??= 0;
  state.total = 30000;
  state.until = Date.now() + state.total;
}
function count(state) {
  state.counts = {};
  for (const pid of Object.values(state.votes)) state.counts[pid] = (state.counts[pid] || 0) + 1;
  for (const [pid, n] of Object.entries(state.counts)) state.scores[pid] += n;
  state.step = 'show';
  state.until = 0;
}

export const likely = {
  id: 'most-likely-to',
  title: 'Most likely to',
  lead: 'Who here would get lost using Google Maps? Everyone votes in secret, then the room finds out what it thinks.',
  min: 3,
  max: 30,
  settings: [
    { key: 'rounds', label: 'Questions', options: [[10, '10'], [5, '5'], [15, '15'], [20, '20']] },
    { key: 'self', label: 'Voting for yourself', options: [[true, 'Allowed'], [false, 'Not allowed']] },
  ],
  begin(room) {
    const state = { at: -1, scores: {}, prompts: fresh(room.memory, 'prompts', PROMPTS, room.settings.rounds) };
    ask(state, room);
    return state;
  },
  act(state, pid, { go, v }, room) {
    if (go === 'vote' && state.step === 'vote' && room.online(pid)) {
      const pick = state.order[Number(v)];
      if (!pick || (pick === pid && !room.settings.self)) return;
      state.votes[pid] = pick;
      if (room.pids.every((id) => state.votes[id])) count(state);
    }
    if (pid !== HOST) return;
    if (go === 'count' && state.step === 'vote') count(state);
    else if (go === 'next' && state.step === 'show') {
      if (state.at + 1 < state.prompts.length) ask(state, room); else state.step = 'end';
    }
  },
  due(state) { if (state.step === 'vote') count(state); },

  view(state, pid, room) {
    const v = { step: state.step, n: state.at + 1, of: state.prompts.length, text: state.prompts[state.at], playing: pid !== null };
    if (state.step === 'end') return { ...v, table: standings(state.scores, room, pid, 10) };
    if (state.step === 'vote') {
      return { ...v, names: state.order.map(room.name), me: room.settings.self ? -1 : state.order.indexOf(pid), pick: state.order.indexOf(state.votes[pid]), done: room.pids.filter((id) => state.votes[id]).length, players: room.pids.length };
    }
    const bars = Object.entries(state.counts).map(([id, n]) => ({ name: room.name(id), n, you: id === pid })).sort((a, b) => b.n - a.n);
    return { ...v, bars };
  },

  html(v, isHost) {
    if (v.step === 'end') return `<h1>The room has spoken</h1><p>Most votes over the whole game:</p>${table(v.table)}${endButtons(isHost)}`;
    const head = `<p>Question ${v.n} of ${v.of}</p><h1 class="question">Who is most likely to ${esc(v.text)}?</h1>`;
    if (v.step === 'vote') {
      return `${head}<div class="picks">${v.names.map((n, i) => `<button class="pick ${v.pick === i ? 'mine' : ''}" data-go="vote" data-v="${i}" aria-pressed="${v.pick === i}" ${!v.playing || i === v.me ? 'disabled' : ''}>${esc(n)}</button>`).join('')}</div>
        <p class="note" role="status">${v.done} of ${v.players} voted. Votes are secret.</p>
        ${isHost ? '<div class="row"><button class="btn" data-go="count">Count the votes now</button></div>' : ''}`;
    }
    const most = v.bars[0]?.n || 1;
    return `${head}${v.bars.length ? `<ul class="bars">${v.bars.map((r) => `<li class="${r.n === most ? 'top' : ''}" style="--share:${Math.round((100 * r.n) / most)}%"><span>${esc(r.name)}${r.you ? ' (you)' : ''}</span><b>${plural(r.n, 'vote')}</b></li>`).join('')}</ul>` : '<p class="notice">Nobody voted in time.</p>'}
      ${isHost ? `<div class="row"><button class="btn main" data-go="next">${v.n === v.of ? 'Show the totals' : 'Next question'}</button></div>` : ''}`;
  },
};
