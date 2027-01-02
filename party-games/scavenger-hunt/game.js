import { esc, fresh, standings, table, endButtons, HOST } from '../shared/room.js';
import { QUESTS } from './quests.js';

const own = (s) => String(s.ownText || '').split('\n').map((q) => q.trim().slice(0, 90)).filter(Boolean).slice(0, 20);

function open(state, room) {
  for (const p of state.photos || []) if (p.id !== state.wins.at(-1)?.id) room.dropPic(p.id);
  state.at++;
  Object.assign(state, { step: 'hunt', photos: [], win: null });
  state.total = room.settings.seconds * 1000;
  state.until = Date.now() + state.total;
}
function judge(state) { state.step = 'judge'; state.until = 0; }

export const hunt = {
  id: 'scavenger-hunt',
  title: 'Scavenger hunt',
  lead: 'Run, find it, photograph it. The host sees every photo and picks the winner of each round.',
  min: 2,
  max: 30,
  hostOnly: true,
  settings: [
    { key: 'rounds', label: 'Things to find', options: [[5, '5'], [3, '3'], [8, '8'], [10, '10']] },
    { key: 'seconds', label: 'Time for each', options: [[90, '90 seconds'], [45, '45 seconds'], [60, '60 seconds'], [120, '2 minutes'], [180, '3 minutes']] },
    { key: 'list', label: 'The list', options: [['game', 'The game chooses'], ['own', 'My own list']] },
  ],
  extra: {
    html: (s) => `<p>You run the hunt and pick the winners, so you don’t play. Photos go straight from each phone to this device and aren’t uploaded anywhere.</p>${s.list === 'own' ? `<label class="field">Things to find, one per line, in order<textarea data-own rows="6" placeholder="Something older than you&#10;The funniest mug">${esc(s.ownText || '')}</textarea></label>` : ''}`,
    change(el, s) { if ('own' in el.dataset) s.ownText = el.value.slice(0, 3000); },
    problem: (s) => (s.list === 'own' && !own(s).length ? 'Write at least one thing to find.' : ''),
  },
  begin(room) {
    const s = room.settings;
    const state = { at: -1, wins: [], quests: s.list === 'own' ? own(s) : fresh(room.memory, 'quests', QUESTS, s.rounds), scores: Object.fromEntries(room.pids.map((pid) => [pid, 0])) };
    open(state, room);
    return state;
  },
  join(state, pid) { state.scores[pid] ??= 0; },
  act(state, pid, { go, v }, room) {
    if (go === 'photo') {
      // A late photo still counts until the host has picked.
      if ((state.step !== 'hunt' && state.step !== 'judge') || !(pid in state.scores)) { room.dropPic(v); return; }
      const old = state.photos.find((p) => p.pid === pid);
      if (old) room.dropPic(old.id);
      state.photos = [...state.photos.filter((p) => p !== old), { pid, id: v }];
      // Someone with the camera open can look disconnected, so wait for every player and not only those online.
      if (state.step === 'hunt' && Object.keys(state.scores).every((id) => state.photos.some((p) => p.pid === id))) judge(state);
      return;
    }
    if (pid !== HOST) return;
    const picking = state.step === 'hunt' || state.step === 'judge';
    if (go === 'close' && state.step === 'hunt') judge(state);
    else if (go === 'win' && picking) {
      const p = state.photos.find((x) => x.id === v);
      if (!p) return;
      state.win = p;
      state.wins.push({ ...p, quest: state.quests[state.at] });
      state.scores[p.pid]++;
      state.step = 'show';
      state.until = 0;
    } else if (go === 'none' && state.step === 'judge') state.step = 'show';
    else if (go === 'next' && state.step === 'show') { if (state.at + 1 < state.quests.length) open(state, room); else state.step = 'end'; }
  },
  due(state) { if (state.step === 'hunt') judge(state); },
  pics(state, pid) {
    if (state.step === 'end') return state.wins.map((w) => w.id);
    return [state.photos.find((p) => p.pid === pid)?.id, state.step === 'show' && state.win?.id].filter(Boolean);
  },

  view(state, pid, room) {
    const v = { step: state.step, n: state.at + 1, of: state.quests.length, quest: state.quests[state.at] };
    if (state.step === 'end') return { ...v, table: standings(state.scores, room, pid, 10), wins: state.wins.map((w) => ({ id: w.id, name: room.name(w.pid), quest: w.quest })) };
    if (state.step === 'show') return { ...v, win: state.win && { id: state.win.id, name: room.name(state.win.pid), you: state.win.pid === pid }, table: standings(state.scores, room, pid) };
    v.sent = state.photos.length;
    v.players = Object.keys(state.scores).length;
    if (pid === null) v.photos = state.photos.map((p) => ({ id: p.id, name: room.name(p.pid) }));
    else { v.mine = state.photos.find((p) => p.pid === pid)?.id || ''; v.place = state.photos.findIndex((p) => p.pid === pid) + 1; }
    return v;
  },

  html(v, isHost) {
    const shot = (id, alt) => `<img class="photo" data-pic="${id}" data-key="${id}" alt="${esc(alt)}">`;
    if (v.step === 'end') {
      const best = v.table.filter((r) => r.place === 1 && r.score);
      return `<h1>${best.length ? `${best.map((r) => esc(r.name)).join(' and ')} ${best.length > 1 ? 'win' : 'wins'}` : 'The hunt is over'}</h1>${table(v.table)}${v.wins.length ? `<h2>The winning photos</h2><div class="photos">${v.wins.map((w) => `<figure>${shot(w.id, w.quest)}<figcaption><b>${esc(w.name)}</b>${esc(w.quest)}</figcaption></figure>`).join('')}</div>` : ''}${endButtons(isHost)}`;
    }
    const head = `<p>Find ${v.n} of ${v.of}</p><h1 class="question">${esc(v.quest)}</h1>`;
    if (v.step === 'show') {
      return `${head}${v.win ? `<p class="notice">${v.win.you ? 'You win this one!' : `${esc(v.win.name)} wins this one.`}</p>${shot(v.win.id, v.quest)}` : '<p class="notice">Nobody wins this one.</p>'}${isHost ? `<div class="row"><button class="btn main" data-go="next">${v.n === v.of ? 'Show the winner' : 'Next thing to find'}</button></div>` : ''}${table(v.table)}`;
    }
    const count = `<p class="note" role="status">${v.sent} of ${v.players} photos in.</p>`;
    if (isHost) {
      return `${head}${count}${v.photos.length ? '<p>In the order they arrived. Pick one to end the round.</p>' : ''}
        <div class="photos">${v.photos.map((p, i) => `<figure data-key="f${p.id}">${shot(p.id, `Photo from ${p.name}`)}<figcaption><b>${i + 1}. ${esc(p.name)}</b></figcaption><button class="btn main" data-go="win" data-v="${p.id}">This one wins</button></figure>`).join('')}</div>
        <div class="row">${v.step === 'hunt' ? '<button class="btn" data-go="close">Stop the clock</button>' : '<button class="btn" data-go="none">Nobody wins this one</button>'}</div>`;
    }
    const take = (text, main) => `<label data-key="snap" class="btn snap ${main ? 'main big' : ''}">${text}<input type="file" accept="image/*" capture="environment" data-photo></label>`;
    if (v.mine) return `${head}<p class="notice">${v.step === 'judge' ? 'Time’s up. The host is choosing.' : `Your photo is in. You were number ${v.place}.`}</p>${shot(v.mine, 'Your photo')}<div class="row">${v.step === 'hunt' ? take('Take a better one', false) : ''}</div>${count}`;
    return `${head}${v.step === 'judge' ? '<p class="notice">Time’s up, but the host hasn’t picked yet. Quick!</p>' : ''}${take('Take a photo', true)}<p>Only the host sees it, unless it wins.</p>${count}`;
  },
};
