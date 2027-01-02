import { esc, plain, fresh, standings, table, endButtons, readAll, splitList, HOST } from '../shared/room.js';

export const USUAL = ['Name', 'Place', 'Animal', 'Thing'];
export const MORE = ['Food', 'Snack', 'City', 'Film', 'Meme', 'Song', 'Celebrity', 'Brand', 'Job', 'Colour', 'Sport', 'Excuse for being late'];
const LETTERS = [...'ABCDEFGHIJKLMNOPRSTUVW'];
const MOST = 8;
export const categories = (s) => [...new Map([...(s.cats || USUAL), ...splitList(s.ownCats, MOST, 30)].map((c) => [c.toLowerCase(), c])).values()];

function open(state, room) {
  state.at++;
  Object.assign(state, { step: 'write', page: 0, answers: {}, done: {}, flip: {}, late: false, rusher: '' });
  state.total = room.settings.seconds * 1000;
  state.until = Date.now() + state.total;
}
// The phones send in whatever is typed when time is up, so leave a moment for that.
function wrapUp(state) { state.late = true; state.total = 2500; state.until = Date.now() + 2500; }
function check(state) { state.step = 'check'; state.page = 0; state.until = 0; }

const startsRight = (text, letter) => {
  const t = text.normalize('NFKD').toUpperCase().replace(/^(THE|A|AN)\s+(?=\S)/, '');
  return t.startsWith(letter) || text.toUpperCase().startsWith(letter);
};
// Everyone's answers in one category. The same answer from two people is one row.
export function rows(state, c) {
  const all = new Map();
  for (const [pid, list] of Object.entries(state.answers)) {
    const text = list[c];
    if (!text) continue;
    const key = plain(text) || text.toLowerCase();
    if (!all.has(key)) all.set(key, { key, text, pids: [], ok: startsRight(text, state.letters[state.at]) !== Boolean(state.flip[`${c}:${key}`]) });
    all.get(key).pids.push(pid);
  }
  return [...all.values()].map((r) => ({ ...r, points: r.ok ? (r.pids.length === 1 ? 10 : 5) : 0 })).sort((a, b) => a.key.localeCompare(b.key));
}

export const npat = {
  id: 'name-place-animal-thing',
  title: 'Name, place, animal, thing',
  lead: 'One letter, a few categories, and a race to fill them all in. An answer nobody else thought of scores double.',
  min: 2,
  max: 40,
  settings: [
    { key: 'rounds', label: 'Letters', options: [[5, '5'], [3, '3'], [8, '8'], [12, '12']] },
    { key: 'seconds', label: 'Time for each letter', options: [[60, '60 seconds'], [45, '45 seconds'], [90, '90 seconds'], [120, '2 minutes']] },
    { key: 'finish', label: 'When someone finishes first', options: [['rush', 'The rest get 10 more seconds'], ['stop', 'Everyone stops'], ['clock', 'Nothing, the clock runs on']] },
  ],
  extra: {
    html: (s) => `<h2>Categories</h2><div class="ticks">${[...USUAL, ...MORE].map((c) => `<label><input type="checkbox" data-cat="${c}" ${(s.cats || USUAL).includes(c) ? 'checked' : ''}>${c}</label>`).join('')}</div>
      <label class="field">Your own, separated by commas<input type="text" data-owncats maxlength="200" placeholder="Things in Amma’s kitchen, Cricketers" value="${esc(s.ownCats || '')}"></label>`,
    change(el, s) {
      if ('owncats' in el.dataset) s.ownCats = el.value.slice(0, 200);
      else if (el.dataset.cat) s.cats = [...USUAL, ...MORE].filter((c) => (c === el.dataset.cat ? el.checked : (s.cats || USUAL).includes(c)));
    },
    problem: (s) => (!categories(s).length ? 'Choose at least one category.' : categories(s).length > MOST ? `That’s ${categories(s).length} categories. Choose up to ${MOST}.` : ''),
  },
  begin(room) {
    const state = { at: -1, cats: categories(room.settings), letters: fresh(room.memory, 'letters', LETTERS, room.settings.rounds), scores: Object.fromEntries(room.pids.map((pid) => [pid, 0])) };
    open(state, room);
    return state;
  },
  join(state, pid) { state.scores[pid] ??= 0; },
  act(state, pid, { go, v }, room) {
    if (go === 'answers' && state.step === 'write' && pid in state.scores && !state.done[pid]) {
      state.answers[pid] = readAll(v, state.cats.length);
      state.done[pid] = true;
      if (room.pids.filter((id) => id in state.scores).every((id) => state.done[id])) { check(state); return; }
      if (!state.late && !state.rusher && state.answers[pid].every(Boolean)) {
        state.rusher = pid;
        if (room.settings.finish === 'stop') wrapUp(state);
        else if (room.settings.finish === 'rush' && state.until > Date.now() + 10000) { state.total = 10000; state.until = Date.now() + 10000; }
      }
    }
    if (pid !== HOST) return;
    if (go === 'hurry' && state.step === 'write' && !state.late) wrapUp(state);
    else if (go === 'flip' && state.step === 'check') {
      const row = rows(state, state.page)[Number(v)];
      if (row) { const k = `${state.page}:${row.key}`; state.flip[k] = !state.flip[k]; }
    } else if (go === 'next' && state.step === 'check') {
      if (state.page + 1 < state.cats.length) { state.page++; return; }
      state.gained = {};
      state.cats.forEach((_, c) => rows(state, c).forEach((r) => r.pids.forEach((id) => { state.gained[id] = (state.gained[id] || 0) + r.points; })));
      for (const [id, n] of Object.entries(state.gained)) state.scores[id] += n;
      state.step = 'scores';
    } else if (go === 'back' && state.step === 'check' && state.page) state.page--;
    else if (go === 'next' && state.step === 'scores') { if (state.at + 1 < state.letters.length) open(state, room); else state.step = 'end'; }
  },
  due(state) { if (state.step === 'write') { if (state.late) check(state); else wrapUp(state); } },

  view(state, pid, room) {
    const v = { step: state.step, n: state.at + 1, of: state.letters.length, letter: state.letters[state.at] };
    if (state.step === 'end') return { ...v, table: standings(state.scores, room, pid, 10) };
    if (state.step === 'scores') return { ...v, gained: state.gained[pid], table: standings(state.scores, room, pid, 8) };
    if (state.step === 'write') {
      return { ...v, cats: state.cats, playing: pid in state.scores, mine: Boolean(state.done[pid]), done: Object.keys(state.done).length, players: room.pids.length, late: state.late,
        rusher: state.rusher && state.rusher !== pid ? room.name(state.rusher) : '', stop: room.settings.finish === 'stop' };
    }
    return { ...v, page: state.page, pages: state.cats.length, cat: state.cats[state.page],
      rows: rows(state, state.page).map((r) => ({ text: r.text, ok: r.ok, points: r.points, names: r.pids.map(room.name), you: r.pids.includes(pid) })) };
  },

  html(v, isHost) {
    if (v.step === 'end') {
      const best = v.table.filter((r) => r.place === 1);
      return `<h1>${best.map((r) => esc(r.name)).join(' and ')} ${best.length > 1 ? 'win' : 'wins'}</h1>${table(v.table)}${endButtons(isHost)}`;
    }
    const head = `<p>Letter ${v.n} of ${v.of}</p>`;
    if (v.step === 'write') {
      const letter = `<div class="letter" data-key="l${v.n}"><b>${v.letter}</b><p>${v.rusher ? `${esc(v.rusher)} has finished.${v.stop ? '' : ' Hurry!'}` : `Everything starts with ${v.letter}`}</p></div>`;
      const foot = `<p class="note" role="status">${v.done} of ${v.players} finished.</p>${isHost ? '<div class="row"><button class="btn" data-go="hurry">Stop everyone now</button></div>' : ''}`;
      if (!v.playing || v.mine) return `${head}${letter}<h1>${v.mine ? 'Sent. Waiting for the others' : 'Everyone is writing'}</h1>${foot}`;
      return `${head}${letter}<form class="stack" data-send="answers" data-all data-key="f${v.n}">${v.cats.map((c, i) => `<label class="field">${esc(c)}<input type="text" maxlength="40" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="${i + 1 < v.cats.length ? 'next' : 'done'}"></label>`).join('')}<button class="btn main big">I’m done</button></form>${foot}`;
    }
    if (v.step === 'scores') {
      return `${head}<h1>Scores after ${v.letter}</h1>${v.gained === undefined ? '' : `<p class="note">You got ${v.gained} points this time.</p>`}${table(v.table)}${isHost ? `<div class="row"><button class="btn main" data-go="next">${v.n === v.of ? 'Show the winner' : 'Next letter'}</button></div>` : ''}`;
    }
    const tag = isHost ? 'button' : 'div';
    return `${head}<h1>${esc(v.cat)} with ${v.letter}</h1>${isHost ? '<p>Tap an answer to cross it out, or to bring it back.</p>' : ''}
      <ul class="checks">${v.rows.map((r, i) => `<li><${tag} class="check ${r.ok ? '' : 'no'} ${r.you ? 'you' : ''}" ${isHost ? `data-go="flip" data-v="${i}" aria-pressed="${r.ok}"` : ''}><b>${esc(r.text)}</b><small>${esc(r.names.join(', '))}</small><i>${r.points}</i></${tag}></li>`).join('') || '<li class="notice">Nobody wrote anything.</li>'}</ul>
      ${isHost ? `<div class="row"><button class="btn main" data-go="next">${v.page + 1 < v.pages ? 'Next category' : 'Add up the scores'}</button>${v.page ? '<button class="btn plain" data-go="back">Back</button>' : ''}</div>` : '<p>The host checks the answers.</p>'}`;
  },
  mount(stage, view, api) {
    const form = stage.querySelector('form[data-all]');
    if (view.step === 'write' && view.late && form) setTimeout(() => npat.timeUp(stage, api), 0);
    if (!form || form.ready) return;
    form.ready = true;
    // Enter moves down the list, and only sends from the last box.
    form.onkeydown = (e) => {
      const all = [...form.querySelectorAll('input')];
      const i = all.indexOf(e.target);
      if (e.key === 'Enter' && i >= 0 && i + 1 < all.length) { e.preventDefault(); all[i + 1].focus(); }
    };
  },
  timeUp(stage, api) {
    const form = stage.querySelector('form[data-all]');
    if (!form || form.sent) return;
    form.sent = true;
    api.send('answers', JSON.stringify([...form.querySelectorAll('input')].map((i) => i.value.trim())));
  },
};
