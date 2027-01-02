import { rand, shuffle } from '../shared/util.js';
import { esc, plural, endButtons, HOST } from '../shared/room.js';

export const ROLES = {
  mafia: { name: 'Mafia', team: 'Mafia', job: 'At night, choose who to take out. By day, act innocent.' },
  doctor: { name: 'Doctor', team: 'Town', job: 'Each night, choose one person to save. It can be you.' },
  detective: { name: 'Detective', team: 'Town', job: 'Each night, check one person. You learn if they’re Mafia.' },
  villager: { name: 'Villager', team: 'Town', job: 'You have no special power. Listen, work out who’s lying, and vote.' },
};
export function mafiaCount(players, wanted) {
  const usual = players < 7 ? 1 : players < 11 ? 2 : players < 16 ? 3 : Math.round(players / 5);
  return Math.max(1, Math.min(wanted || usual, Math.ceil(players / 2) - 1, players - 2));
}

function step(state, name, seconds) { state.step = name; state.total = seconds * 1000; state.until = seconds ? Date.now() + state.total : 0; }
function night(state) { state.at++; state.picks = {}; state.found = null; step(state, 'night', 45); }
const side = (state, mafia) => state.alive.filter((pid) => (state.roles[pid] === 'mafia') === mafia);
// The Mafia win once they can't be outvoted. The town wins when no Mafia are left.
function over(state) {
  const bad = side(state, true).length;
  state.winner = !bad ? 'Town' : bad >= side(state, false).length ? 'Mafia' : '';
  return Boolean(state.winner);
}
function most(votes) {
  const n = {};
  for (const pid of votes) n[pid] = (n[pid] || 0) + 1;
  const top = Math.max(0, ...Object.values(n));
  return { n, top: Object.keys(n).filter((pid) => n[pid] === top) };
}
const out = (state, pid) => { state.alive = state.alive.filter((id) => id !== pid); };

function dawn(state) {
  const by = (role) => state.alive.filter((pid) => state.roles[pid] === role).map((pid) => state.picks[pid]).filter(Boolean);
  const { top } = most(by('mafia'));
  const target = top.length ? top[rand(top.length)] : null;
  state.gone = target && !by('doctor').includes(target) ? target : null;
  state.saved = Boolean(target && !state.gone);
  if (state.gone) out(state, state.gone);
  over(state);
  step(state, 'dawn', 0);
}
function verdict(state) {
  const { n, top } = most(Object.values(state.picks));
  state.votes = n;
  state.gone = top.length === 1 && top[0] !== 'nobody' ? top[0] : null;
  if (state.gone) out(state, state.gone);
  over(state);
  step(state, 'verdict', 0);
}
const present = (state, room) => state.alive.filter((pid) => room.online(pid));

export const mafia = {
  id: 'mafia',
  title: 'Mafia',
  lead: 'A few of you are secretly Mafia. They strike at night. By day, everyone talks and votes someone out.',
  min: 4,
  max: 30,
  settings: [
    { key: 'mafia', label: 'How many Mafia', options: [[0, 'Set by the number of players'], [1, '1'], [2, '2'], [3, '3'], [4, '4']] },
    { key: 'minutes', label: 'Time to talk each day', options: [[3, '3 minutes'], [2, '2 minutes'], [5, '5 minutes'], [0, 'No limit']] },
  ],
  extra: {
    html: () => `<h2>The four characters</h2><ul class="cast">${Object.entries(ROLES).map(([id, r]) => `<li><img src="img/${id}.svg" alt=""><span><b>${r.name}</b>${r.job}</span></li>`).join('')}</ul><p>There is always one Doctor and one Detective. 6 or more players is best.</p>`,
    change() {},
  },
  begin(room) {
    const order = shuffle([...room.pids]);
    const bad = mafiaCount(order.length, room.settings.mafia);
    const roles = Object.fromEntries(order.map((pid, i) => [pid, i < bad ? 'mafia' : i === bad ? 'doctor' : i === bad + 1 ? 'detective' : 'villager']));
    const state = { at: 0, order: shuffle([...order]), alive: [...order], roles, picks: {}, checks: [], gone: null, winner: '' };
    step(state, 'role', 60);
    return state;
  },
  act(state, pid, { go, v }, room) {
    const alive = state.alive.includes(pid);
    const pick = v === 'nobody' ? v : state.order[Number(v)];
    const all = () => present(state, room).every((id) => state.picks[id]);
    if (go === 'seen' && state.step === 'role' && alive) { state.picks[pid] = true; if (all()) night(state); } else if (go === 'pick' && alive && state.step === 'night' && state.alive.includes(pick)) {
      const role = state.roles[pid];
      if (pick === pid && role !== 'doctor') return;
      if (role === 'mafia' && state.roles[pick] === 'mafia') return;
      if (role === 'detective') {
        if (state.picks[pid]) return; // one look a night
        state.checks.push({ pid: pick, bad: state.roles[pick] === 'mafia' });
      }
      state.picks[pid] = pick;
      if (all()) { state.total = 4000; state.until = Math.min(state.until, Date.now() + 4000); } // time to read, or to change your mind
    } else if (go === 'pick' && alive && state.step === 'vote' && pick !== pid && (pick === 'nobody' || state.alive.includes(pick))) {
      state.picks[pid] = pick;
      if (all()) verdict(state);
    }
    if (pid !== HOST) return;
    if (go === 'hurry') { if (state.step === 'role') night(state); else if (state.step === 'night') dawn(state); else if (state.step === 'vote') verdict(state); } else if (go === 'next') {
      if (['dawn', 'verdict'].includes(state.step) && state.winner) step(state, 'end', 0);
      else if (state.step === 'dawn') step(state, 'talk', room.settings.minutes * 60);
      else if (state.step === 'talk') { state.picks = {}; step(state, 'vote', 60); } else if (state.step === 'verdict') night(state);
    }
  },
  due(state) {
    if (state.step === 'role') night(state);
    else if (state.step === 'night') dawn(state);
    else if (state.step === 'talk') { state.picks = {}; step(state, 'vote', 60); } else if (state.step === 'vote') verdict(state);
  },

  view(state, pid, room) {
    const role = state.roles[pid];
    const v = { step: state.step, n: state.at, role: role || '', alive: state.alive.includes(pid), left: state.alive.length };
    const who = (id) => ({ i: state.order.indexOf(id), name: room.name(id), you: id === pid });
    if (role === 'mafia') v.pals = state.order.filter((id) => id !== pid && state.roles[id] === 'mafia').map(room.name);
    if (role === 'detective') v.checks = state.checks.map((c) => ({ name: room.name(c.pid), bad: c.bad }));
    if (state.step === 'end' || (role && !v.alive)) v.all = state.order.map((id) => ({ ...who(id), role: state.roles[id], out: !state.alive.includes(id) }));
    if (state.step === 'role') return { ...v, seen: Boolean(state.picks[pid]), done: Object.keys(state.picks).length };
    if (state.step === 'night' || state.step === 'vote') {
      v.people = state.order.filter((id) => state.alive.includes(id)).map(who);
      v.pick = state.picks[pid] === 'nobody' ? 'nobody' : state.order.indexOf(state.picks[pid]);
      v.done = Object.keys(state.picks).length;
      if (state.step === 'night' && role === 'mafia' && v.alive) for (const p of v.people) {
        p.pal = !p.you && state.roles[state.order[p.i]] === 'mafia';
        p.by = state.alive.filter((id) => id !== pid && state.roles[id] === 'mafia' && state.picks[id] === state.order[p.i]).map(room.name);
      }
    }
    if (state.step === 'talk') v.people = state.order.filter((id) => state.alive.includes(id)).map(who);
    if (state.step === 'dawn' || state.step === 'verdict') {
      v.gone = state.gone && { name: room.name(state.gone), role: state.roles[state.gone], you: state.gone === pid };
      v.saved = state.saved;
      v.winner = state.winner;
      if (state.step === 'verdict') v.votes = Object.entries(state.votes).map(([id, n]) => ({ name: id === 'nobody' ? 'Nobody' : room.name(id), n })).sort((a, b) => b.n - a.n);
    }
    if (state.step === 'end') v.winner = state.winner;
    return v;
  },

  html(v, isHost) {
    const button = (text, go = 'next') => (isHost ? `<div class="row"><button class="btn ${go === 'next' ? 'main' : ''}" data-go="${go}">${text}</button></div>` : '');
    const face = (r) => `<img src="img/${r}.svg" alt="">`;
    const roll = (list) => `<ul class="roll">${list.map((p) => `<li class="${p.out ? 'out' : ''}">${face(p.role)}<span><b>${esc(p.name)}${p.you ? ' (you)' : ''}</b>${ROLES[p.role].name}${p.out ? ', out' : ''}</span></li>`).join('')}</ul>`;
    const card = v.role ? `<details class="secret" data-key="card"><summary><span class="shut">Tap to see who you are</span><span class="seen">Tap to hide it</span></summary><div>${face(v.role)}<strong>${ROLES[v.role].name}</strong><small>${ROLES[v.role].job}</small>${v.pals?.length ? `<small><b>Mafia with you: ${esc(v.pals.join(', '))}</b></small>` : ''}${v.checks?.length ? `<small><b>${v.checks.map((c) => `${esc(c.name)} ${c.bad ? 'is Mafia' : 'is not Mafia'}`).join('. ')}</b></small>` : ''}</div></details>` : '';
    const ghost = v.role && !v.alive ? `<p class="notice">You’re out. Say nothing, and enjoy knowing everything.</p>${roll(v.all)}` : '';
    if (v.step === 'end') return `<h1>${v.winner === 'Town' ? 'The town wins' : 'The Mafia win'}</h1><p>${v.winner === 'Town' ? 'Every Mafia has been found.' : 'There are too few people left to outvote them.'}</p>${roll(v.all)}${endButtons(isHost)}`;
    if (v.step === 'role') {
      return `<h1>Look at your card in secret</h1>${card}${v.role ? (v.seen ? '<p class="note">Waiting for the others.</p>' : '<button class="btn main big" data-go="seen">I know who I am</button>') : ''}<p class="note" role="status">${v.done} of ${v.left} are ready.</p>${button('Start the night', 'hurry')}`;
    }
    if (v.step === 'night') {
      const ask = { mafia: 'Who do the Mafia take out?', doctor: 'Who do you save tonight?', detective: 'Who do you want to check?', villager: 'Who do you suspect?' }[v.role];
      const note = { mafia: v.pals?.length ? 'Agree with your partners without a sound.' : 'You work alone.', doctor: 'If the Mafia choose the same person, they survive.', detective: 'You can check one person each night.', villager: 'This changes nothing. It means everyone is tapping, so nobody can tell who’s who.' }[v.role];
      const last = v.pick >= 0 && v.role === 'detective' ? v.checks.at(-1) : null;
      return `<p>Night ${v.n}</p>${v.alive ? `<h1>${ask}</h1><p>${note}</p>
        <div class="picks">${v.people.map((p) => `<button class="pick ${v.pick === p.i ? 'mine' : ''}" data-go="pick" data-v="${p.i}" aria-pressed="${v.pick === p.i}" ${(p.you && v.role !== 'doctor') || p.pal || (v.role === 'detective' && v.pick >= 0) ? 'disabled' : ''}>${esc(p.name)}${p.you ? ' (you)' : p.pal ? ' (Mafia)' : ''}${p.by?.length ? `<small>${esc(p.by.join(', '))}</small>` : ''}</button>`).join('')}</div>
        ${last ? `<p class="notice">${esc(last.name)} ${last.bad ? 'is Mafia.' : 'is not Mafia.'}</p>` : ''}` : ghost || '<h1>Everyone, heads down</h1><p>Look only at your own phone, and keep quiet.</p>'}
        <p class="note" role="status">${v.done} of ${v.left} have chosen.</p>${button('End the night now', 'hurry')}`;
    }
    if (v.step === 'vote') {
      return `<p>Day ${v.n}</p><h1>Who should go?</h1>${v.alive || !v.role ? `<div class="picks">${v.people.map((p) => `<button class="pick ${v.pick === p.i ? 'mine' : ''}" data-go="pick" data-v="${p.i}" aria-pressed="${v.pick === p.i}" ${p.you || !v.alive ? 'disabled' : ''}>${esc(p.name)}${p.you ? ' (you)' : ''}</button>`).join('')}<button class="pick ${v.pick === 'nobody' ? 'mine' : ''}" data-go="pick" data-v="nobody" aria-pressed="${v.pick === 'nobody'}" ${v.alive ? '' : 'disabled'}>Nobody today</button></div>` : ghost}
        <p class="note" role="status">${v.done} of ${v.left} voted. A tie sends nobody out.</p>${button('Count the votes now', 'hurry')}`;
    }
    if (v.step === 'talk') {
      return `<p>Day ${v.n}</p><h1>Talk it over</h1><p>Who is acting strangely? The Detective can hint at what they know, but it makes them a target.</p>${ghost || card}<h2>Still in the game</h2><ul class="order plain">${v.people.map((p) => `<li class="${p.you ? 'you' : ''}">${esc(p.name)}</li>`).join('')}</ul>${button('Start the vote')}${isHost ? '' : '<p>The host starts the vote.</p>'}`;
    }
    const gone = v.gone ? `<div class="gone">${face(v.gone.role)}<p><b>${v.gone.you ? 'You were' : `${esc(v.gone.name)} was`} ${v.gone.role === 'villager' ? 'a Villager' : v.gone.role === 'mafia' ? 'Mafia' : `the ${ROLES[v.gone.role].name}`}.</b></p></div>` : '';
    const more = button(v.winner ? 'See who won' : v.step === 'dawn' ? 'Start talking' : 'Night falls');
    if (v.step === 'dawn') return `<p>Morning ${v.n}</p><h1>${v.gone ? `${v.gone.you ? 'You were' : `${esc(v.gone.name)} was`} taken out in the night` : v.saved ? 'Someone was attacked, but the Doctor saved them' : 'A quiet night. Everyone is fine'}</h1>${gone}${more}`;
    return `<p>Day ${v.n}</p><h1>${v.gone ? `${v.gone.you ? 'You are' : `${esc(v.gone.name)} is`} voted out` : 'Nobody is voted out'}</h1>${gone}<ul class="bars">${v.votes.map((r) => `<li><span>${esc(r.name)}</span><b>${plural(r.n, 'vote')}</b></li>`).join('')}</ul>${more}`;
  },
};
