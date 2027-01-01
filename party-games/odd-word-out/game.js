import { rand, shuffle } from '../shared/util.js';
import { esc, plural, fresh, standings, table, endButtons, HOST } from '../shared/room.js';
import { PAIRS } from './words.js';

function deal(state, room) {
  const inGame = shuffle([...room.pids]);
  const [pair] = fresh(room.memory, 'pairs', PAIRS, 1, (p) => p[0]);
  const flip = rand(2);
  state.at++;
  state.step = 'talk';
  state.words = [pair[flip], pair[1 - flip]]; // what most people have, then the odd one
  state.order = inGame;
  state.odd = shuffle([...inGame]).slice(0, room.settings.odd === 2 && inGame.length >= 6 ? 2 : 1);
  state.votes = {};
  for (const pid of inGame) state.scores[pid] ??= 0;
  state.total = room.settings.minutes * 60000;
  state.until = room.settings.minutes ? Date.now() + state.total : 0;
}
function vote(state) {
  state.step = 'vote';
  state.total = 45000;
  state.until = Date.now() + state.total;
}
function result(state) {
  const counts = {};
  for (const pid of Object.values(state.votes)) counts[pid] = (counts[pid] || 0) + 1;
  const most = Math.max(0, ...Object.values(counts));
  const top = Object.keys(counts).filter((pid) => counts[pid] === most);
  state.counts = counts;
  state.caught = top.length === 1 && state.odd.includes(top[0]);
  // Spotting an odd one scores for the voter. An odd one who gets away scores more.
  for (const [pid, pick] of Object.entries(state.votes)) if (!state.odd.includes(pid) && state.odd.includes(pick)) state.scores[pid]++;
  if (!state.caught) for (const pid of state.odd) state.scores[pid] += 2;
  state.step = 'result';
  state.until = 0;
}

export const odd = {
  id: 'odd-word-out',
  title: 'Odd word out',
  lead: 'Everyone gets the same secret word, except one person. Describe yours without giving it away, then vote on who has the odd word.',
  min: 3,
  max: 24,
  settings: [
    { key: 'rounds', label: 'Rounds', options: [[3, '3'], [1, '1'], [5, '5'], [8, '8']] },
    { key: 'minutes', label: 'Time to talk', options: [[3, '3 minutes'], [2, '2 minutes'], [5, '5 minutes'], [0, 'No limit']] },
    { key: 'hint', label: 'The odd one gets', options: [['similar', 'A similar word'], ['none', 'No word at all']] },
    { key: 'odd', label: 'Odd ones', options: [[1, '1'], [2, '2, with 6 or more players']] },
  ],
  begin(room) {
    const state = { at: -1, scores: {} };
    deal(state, room);
    return state;
  },
  act(state, pid, { go, v }, room) {
    if (go === 'vote' && state.step === 'vote' && state.order.includes(pid)) {
      const pick = state.order[Number(v)];
      if (!pick || pick === pid) return;
      state.votes[pid] = pick;
      if (state.order.filter((id) => room.online(id)).every((id) => state.votes[id])) result(state);
    }
    if (pid !== HOST) return;
    if (go === 'callvote' && state.step === 'talk') vote(state);
    else if (go === 'count' && state.step === 'vote') result(state);
    else if (go === 'next' && state.step === 'result') {
      if (state.at + 1 >= room.settings.rounds || room.pids.length < odd.min) { state.step = 'end'; state.until = 0; } else deal(state, room);
    }
  },
  due(state) { if (state.step === 'talk') vote(state); else if (state.step === 'vote') result(state); },

  view(state, pid, room) {
    const v = { step: state.step, n: state.at + 1, of: room.settings.rounds };
    if (state.step === 'end') return { ...v, table: standings(state.scores, room, pid, 10) };
    const isOdd = state.odd.includes(pid);
    v.playing = state.order.includes(pid);
    v.names = state.order.map(room.name);
    v.me = state.order.indexOf(pid);
    v.odds = state.odd.length;
    if (v.playing) v.word = isOdd ? (room.settings.hint === 'none' ? '' : state.words[1]) : state.words[0];
    if (state.step === 'vote') { v.pick = state.order.indexOf(state.votes[pid]); v.done = Object.keys(state.votes).length; }
    if (state.step === 'result') {
      Object.assign(v, {
        caught: state.caught,
        oddNames: state.odd.map(room.name),
        words: state.words,
        none: room.settings.hint === 'none',
        counts: state.order.map((id) => state.counts[id] || 0),
        table: standings(state.scores, room, pid),
        last: state.at + 1 >= room.settings.rounds,
      });
    }
    return v;
  },

  html(v, isHost) {
    if (v.step === 'end') return `<h1>${v.table.filter((r) => r.place === 1).map((r) => esc(r.name)).join(' and ')} came out on top</h1>${table(v.table)}${endButtons(isHost)}`;
    const round = `<p>Round ${v.n} of ${v.of}</p>`;
    const card = !v.playing ? '<p class="notice">This device has no word this round.</p>'
      : `<details class="secret" data-key="round${v.n}"><summary><span class="shut">Tap to see your word</span><span class="seen">Tap to hide it</span></summary><div>${v.word ? `<small>Your word</small><strong>${esc(v.word)}</strong>` : '<strong>You’re the odd one</strong><small>You have no word. Listen and bluff.</small>'}</div></details>`;
    if (v.step === 'talk') {
      return `${round}${card}<h2>Take turns in this order</h2><p>Say one thing about your word. Don’t say the word itself.</p>
        <ol class="order">${v.names.map((n, i) => `<li class="${i === v.me ? 'you' : ''}">${esc(n)}</li>`).join('')}</ol>
        ${isHost ? '<div class="row"><button class="btn main" data-go="callvote">Start the vote</button></div>' : '<p>The host starts the vote when everyone has spoken.</p>'}`;
    }
    if (v.step === 'vote') {
      return `${round}<h1>Who has the odd word?</h1><div class="picks">${v.names.map((n, i) => `<button class="pick ${v.pick === i ? 'mine' : ''}" data-go="vote" data-v="${i}" aria-pressed="${v.pick === i}" ${!v.playing || i === v.me ? 'disabled' : ''}>${esc(n)}${i === v.me ? ' (you)' : ''}</button>`).join('')}</div>
        <p class="note" role="status">${v.done} of ${v.names.length} voted. You can change your vote until everyone is done.</p>${card}
        ${isHost ? '<div class="row"><button class="btn" data-go="count">Count the votes now</button></div>' : ''}`;
    }
    const who = v.oddNames.map(esc).join(' and ');
    return `${round}<h1>${v.caught ? `Caught! It was ${who}` : `${who} got away with it`}</h1>
      <p class="words"><span>Most had <b>${esc(v.words[0])}</b></span><span>${v.none ? 'The odd one had no word' : `The odd word was <b>${esc(v.words[1])}</b>`}</span></p>
      <ul class="bars">${v.names.map((n, i) => ({ n, c: v.counts[i] })).filter((r) => r.c).sort((a, b) => b.c - a.c).map((r) => `<li><span>${esc(r.n)}</span><b>${plural(r.c, 'vote')}</b></li>`).join('') || '<li><span>Nobody voted</span></li>'}</ul>
      <h2>Scores</h2>${table(v.table)}
      ${isHost ? `<div class="row"><button class="btn main" data-go="next">${v.last ? 'Show final scores' : 'Next round'}</button></div>` : ''}`;
  },
};
