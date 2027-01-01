import { shuffle } from '../shared/util.js';
import { esc, plural, fresh, endButtons, HOST } from '../shared/room.js';
import { TITLES } from './titles.js';

const TEAMS = ['Team Mango', 'Team Chilli'];
const pool = (key) => (key === 'films' ? [...new Set(Object.entries(TITLES).filter(([k]) => k.endsWith('films')).flatMap(([, v]) => v))] : TITLES[key]);

function draw(state, room) {
  [state.title] = fresh(room.memory, room.settings.list, pool(room.settings.list), 1);
}
// Each team takes turns to act, and each person in the team takes turns within it.
function turn(state, room) {
  state.at++;
  if (state.at >= room.settings.turns * 2) { state.step = 'end'; state.until = 0; return; }
  state.team = state.at % 2;
  choose(state, room);
}
function choose(state, room) {
  const team = state.teams[state.team];
  const here = team.filter((pid) => room.online(pid));
  state.step = 'ready';
  state.until = 0;
  state.got = [];
  state.actor = null;
  if (!here.length) return;
  for (let i = 0; i < team.length && !state.actor; i++) {
    const pid = team[state.turnOf[state.team]++ % team.length];
    if (room.online(pid)) state.actor = pid;
  }
}

export const charades = {
  id: 'dumb-charades',
  title: 'Dumb charades',
  lead: 'Two teams. The actor’s phone shows a title, and their team guesses as many as it can before time runs out. No talking!',
  min: 4,
  max: 40,
  settings: [
    { key: 'list', label: 'Titles', options: [['films', 'All films'], ...Object.keys(TITLES).map((k) => [k, k])] },
    { key: 'seconds', label: 'Time to act', options: [[90, '90 seconds'], [60, '60 seconds'], [120, '2 minutes'], [180, '3 minutes']] },
    { key: 'turns', label: 'Turns for each team', options: [[3, '3'], [2, '2'], [5, '5'], [8, '8']] },
  ],
  begin(room) {
    const pids = shuffle([...room.pids]);
    const state = { at: -1, scores: [0, 0], turnOf: [0, 0], teams: [pids.filter((_, i) => i % 2 === 0), pids.filter((_, i) => i % 2)] };
    turn(state, room);
    return state;
  },
  join(state, pid) {
    if (state.teams.some((t) => t.includes(pid))) return;
    state.teams[state.teams[0].length > state.teams[1].length ? 1 : 0].push(pid);
  },
  act(state, pid, { go }, room) {
    const actor = pid === state.actor;
    const host = pid === HOST;
    if (go === 'start' && state.step === 'ready' && actor) {
      draw(state, room);
      state.step = 'acting';
      state.total = room.settings.seconds * 1000;
      state.until = Date.now() + state.total;
    } else if ((go === 'got' || go === 'pass') && state.step === 'acting' && actor) {
      state.got.push({ title: state.title, ok: go === 'got' });
      if (go === 'got') state.scores[state.team]++;
      draw(state, room);
    } else if (go === 'stop' && state.step === 'acting' && (actor || host)) charades.due(state, room);
    else if (go === 'swap' && state.step === 'ready' && host) choose(state, room);
    else if (go === 'next' && state.step === 'done' && host) turn(state, room);
  },
  due(state) {
    if (state.step !== 'acting') return;
    state.got.push({ title: state.title, ok: false });
    state.step = 'done';
    state.until = 0;
  },

  view(state, pid, room) {
    const mine = state.teams.findIndex((t) => t.includes(pid));
    const v = {
      step: state.step, scores: state.scores, mine, team: state.team, actor: state.actor ? room.name(state.actor) : '', acting: pid !== null && pid === state.actor,
      teams: state.teams.map((t) => t.filter(room.online).map(room.name)), n: Math.floor(state.at / 2) + 1, of: room.settings.turns, seconds: room.settings.seconds,
      got: state.got.filter((g) => g.ok).length, last: state.at + 1 >= room.settings.turns * 2,
    };
    if (v.acting && state.step === 'acting') v.title = state.title;
    if (state.step === 'done') v.list = state.got;
    return v;
  },

  html(v, isHost) {
    const board = `<div class="teams">${TEAMS.map((t, i) => `<div class="team ${v.step !== 'end' && v.team === i ? 'up' : ''}"><span>${t}${v.mine === i ? ' (yours)' : ''}</span><b>${v.scores[i]}</b></div>`).join('')}</div>`;
    const lists = `<div class="teams names2">${v.teams.map((names) => `<p>${names.map(esc).join(', ') || 'Nobody here'}</p>`).join('')}</div>`;
    if (v.step === 'end') {
      const [a, b] = v.scores;
      return `<h1>${a === b ? 'It’s a draw' : `${TEAMS[a > b ? 0 : 1]} wins`}</h1>${board}${lists}${endButtons(isHost)}`;
    }
    const top = `${board}<p>Turn ${v.n} of ${v.of} for ${TEAMS[v.team]}</p>`;
    if (v.step === 'ready') {
      if (!v.actor) return `${top}<p class="notice">Nobody from ${TEAMS[v.team]} is connected.</p>${isHost ? '<div class="row"><button class="btn main" data-go="swap">Check again</button></div>' : ''}${lists}`;
      return `${top}${v.acting ? `<h1>You’re acting</h1><p>Stand where your team can see you, and keep your phone to yourself. You have ${v.seconds} seconds. No words, no sounds.</p><button class="btn main big" data-go="start">Show my first title</button>`
        : `<h1>${esc(v.actor)} is up next</h1><p>${v.mine === v.team ? 'Your team guesses out loud.' : 'Sit back and try not to laugh.'}</p>`}
        ${isHost && !v.acting ? '<div class="row"><button class="btn" data-go="swap">Choose someone else</button></div>' : ''}${lists}`;
    }
    if (v.step === 'acting') {
      return v.acting ? `<div class="titlecard"><strong>${esc(v.title)}</strong></div><div class="two-btn"><button class="btn" data-go="pass">Pass</button><button class="btn main" data-go="got">They got it</button></div><p>${plural(v.got, 'title')} so far</p>`
        : `${top}<h1>${v.mine === v.team ? `Guess! ${esc(v.actor)} is acting` : `${esc(v.actor)} is acting`}</h1><p>${plural(v.got, 'title')} so far this turn</p>${isHost ? '<div class="row"><button class="btn" data-go="stop">Stop this turn</button></div>' : ''}`;
    }
    return `${top}<h1>Time! ${plural(v.got, 'title')} for ${TEAMS[v.team]}</h1><ul class="bars got">${v.list.map((g) => `<li class="${g.ok ? 'top' : ''}"><span>${esc(g.title)}</span><b>${g.ok ? 'Got it' : 'Missed'}</b></li>`).join('')}</ul>
      ${isHost ? `<div class="row"><button class="btn main" data-go="next">${v.last ? 'Show the result' : 'Next team'}</button></div>` : '<p>The host starts the next turn.</p>'}`;
  },
};
