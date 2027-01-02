import { shuffle } from '../shared/util.js';
import { esc, plural, plain, almost, standings, table, endButtons, splitList, HOST } from '../shared/room.js';
import { THEMES } from '../shared/things.js';
import { KEYS, LIST, scatter, sceneHTML, thingsOf } from '../shared/scene.js';

const MOST = 40; // answers from one person
const MOST_PICS = 8;
const words = (s) => s.toLowerCase().split(/[^\p{L}\p{N}]+/u).map(plain).filter(Boolean);
// Which thing an answer means: its place in the list, or -1. things is a list of lists of accepted names.
export function match(text, things) {
  const exact = things.findIndex((names) => names.some((n) => plain(n) === plain(text)));
  if (exact >= 0) return exact;
  const close = things.findIndex((names) => names.some((n) => almost(n, text)));
  if (close >= 0) return close;
  const said = words(text); // "a red balloon" means the balloon
  return things.findIndex((names) => names.some((n) => { const w = words(n); return w.length && w.every((x) => said.some((y) => y === x || almost(x, y))); }));
}
const named = (p) => (p.scene ? p.scene.items.map(([t]) => LIST[t].slice(1)) : p.things);

function open(state) {
  state.at++;
  Object.assign(state, { step: 'ready', answers: {}, flip: {}, set: false });
  const own = Boolean(state.rounds[state.at].pic);
  state.total = own ? 30000 : 5000;
  state.until = Date.now() + state.total;
}
function step(state, name, seconds) { state.step = name; state.total = seconds * 1000; state.until = seconds ? Date.now() + state.total : 0; }

// Every different answer, who gave it and whether it counts.
export function answers(state) {
  const things = named(state.rounds[state.at]);
  const all = new Map();
  for (const [pid, list] of Object.entries(state.answers)) {
    for (const text of list) {
      const key = plain(text) || text.toLowerCase();
      if (!all.has(key)) { const thing = match(text, things); all.set(key, { key, text, thing: thing < 0 ? key : thing, ok: thing >= 0 !== Boolean(state.flip[key]), pids: [] }); }
      all.get(key).pids.push(pid);
    }
  }
  return [...all.values()].sort((a, b) => a.ok - b.ok || b.pids.length - a.pids.length || a.key.localeCompare(b.key));
}

export const memory = {
  id: 'memory-game',
  title: 'Memory game',
  lead: 'A picture full of things, and a few seconds to look at it. Then it’s gone, and you write down all you remember.',
  min: 1,
  max: 50,
  settings: [
    { key: 'pic', label: 'Picture', options: [['mix', 'A different one each time'], ...KEYS.map((k) => [k, THEMES[k].label]), ['own', 'My own pictures']] },
    { key: 'things', label: 'Things in the picture', options: [[15, '15'], [10, '10'], [20, '20']] },
    { key: 'look', label: 'Time to look', options: [[30, '30 seconds'], [15, '15 seconds'], [20, '20 seconds'], [45, '45 seconds'], [60, '60 seconds']] },
    { key: 'write', label: 'Time to write', options: [[90, '90 seconds'], [60, '60 seconds'], [120, '2 minutes'], [180, '3 minutes']] },
    { key: 'rounds', label: 'Pictures', options: [[3, '3'], [1, '1'], [5, '5']] },
  ],
  extra: {
    html(s) {
      if (s.pic !== 'own') return '';
      const own = s.own || [];
      return `<h2>Your pictures</h2><p>Each picture is one round. Listing what’s in it lets the game check answers for you. You can also tick them yourself later.</p>
        ${own.map((p, i) => `<div class="ownpic"><img data-pic="${p.id}" alt="Picture ${i + 1}"><div><label class="field">What’s in picture ${i + 1}, separated by commas<textarea data-things="${i}" rows="3" placeholder="Steel glass, red pen, comb">${esc(p.text || '')}</textarea></label><button type="button" class="btn plain" data-act="extra" data-drop="${i}">Remove picture</button></div></div>`).join('')}
        ${own.length < MOST_PICS ? '<label class="btn snap">Add pictures<input type="file" accept="image/*" multiple data-addpics></label>' : ''}
        <p>You’ve seen these, so you may want to set “This device” to only show the screen.</p>`;
    },
    async change(el, s, tools) {
      s.own ||= [];
      if (el.dataset.things) { s.own[el.dataset.things].text = el.value.slice(0, 1500); return; }
      if (!('addpics' in el.dataset)) return;
      for (const file of [...el.files].slice(0, MOST_PICS - s.own.length)) {
        try { s.own.push({ id: await tools.addPic(file), text: '' }); } catch { /* not a picture */ }
      }
      tools.redraw();
    },
    press(el, s, tools) {
      const [gone] = s.own.splice(Number(el.dataset.drop), 1);
      if (gone) tools.dropPic(gone.id);
      tools.redraw();
    },
    loaded(s, has) { if (s.own) s.own = s.own.filter((p) => has(p.id)); },
    problem: (s) => (s.pic === 'own' && !s.own?.length ? 'Add at least one picture.' : ''),
  },
  keep: (s) => (s.own || []).map((p) => p.id),

  begin(room) {
    const s = room.settings;
    let rounds;
    if (s.pic === 'own') rounds = s.own.map((p) => ({ pic: p.id, things: splitList(p.text, 60).map((n) => [n]) }));
    else {
      const themes = s.pic === 'mix' ? shuffle([...KEYS]) : [s.pic];
      let left = [];
      rounds = Array.from({ length: s.rounds }, (_, i) => {
        const theme = themes[i % themes.length];
        // The same theme again brings out the things that weren't in the last picture first.
        const all = shuffle(thingsOf(theme));
        const pick = [...all.filter((t) => left.includes(t)), ...all.filter((t) => !left.includes(t))].slice(0, s.things);
        left = all.filter((t) => !pick.includes(t));
        return { scene: { theme, items: scatter(pick) } };
      });
    }
    const state = { at: -1, rounds, scores: Object.fromEntries(room.pids.map((pid) => [pid, 0])) };
    open(state);
    return state;
  },
  join(state, pid) { state.scores[pid] ??= 0; },
  // Everybody starts looking together, once the picture has reached every phone.
  got(state, room) {
    const id = state.rounds[state.at]?.pic;
    if (state.step !== 'ready' || state.set || !id || !room.pids.every((pid) => room.hasPic(pid, id))) return;
    state.set = true;
    state.total = 4000;
    state.until = Date.now() + 4000;
  },
  act(state, pid, { go, v }, room) {
    const mine = state.answers[pid] ||= [];
    if (go === 'add' && state.step === 'write' && pid in state.scores) {
      for (const text of splitList(v.slice(0, 400), 20, 40)) if (mine.length < MOST && !mine.some((t) => plain(t) === plain(text))) mine.push(text);
    } else if (go === 'drop' && state.step === 'write') mine.splice(Number(v), 1);
    if (pid !== HOST) return;
    if (go === 'hurry') { if (state.step === 'look') step(state, 'write', room.settings.write); else if (state.step === 'write') step(state, 'check', 0); }
    else if (go === 'flip' && state.step === 'check') { if (answers(state).some((a) => a.key === v)) state.flip[v] = !state.flip[v]; }
    else if (go === 'next' && state.step === 'check') {
      state.found = {};
      for (const a of answers(state)) if (a.ok) for (const id of a.pids) (state.found[id] ||= new Set()).add(a.thing);
      state.found = Object.fromEntries(Object.entries(state.found).map(([id, set]) => [id, set.size]));
      for (const [id, n] of Object.entries(state.found)) state.scores[id] = (state.scores[id] || 0) + n;
      step(state, 'show', 0);
    } else if (go === 'next' && state.step === 'show') { if (state.at + 1 < state.rounds.length) open(state); else step(state, 'end', 0); }
  },
  due(state, room) {
    if (state.step === 'ready') step(state, 'look', room.settings.look);
    else if (state.step === 'look') step(state, 'write', room.settings.write);
    else if (state.step === 'write') step(state, 'check', 0);
  },
  pics(state) { const p = state.rounds[state.at]; return p?.pic && ['ready', 'look', 'show'].includes(state.step) ? [p.pic] : []; },

  view(state, pid, room) {
    const v = { step: state.step, n: state.at + 1, of: state.rounds.length };
    if (state.step === 'end') return { ...v, table: standings(state.scores, room, pid, 10) };
    const p = state.rounds[state.at];
    if (state.step === 'ready') return { ...v, look: room.settings.look, own: Boolean(p.pic), set: state.set, files: p.scene ? [...new Set(p.scene.items.map(([t]) => t))].sort((a, b) => a - b) : [], theme: p.scene?.theme };
    if (state.step === 'look') return { ...v, scene: p.scene, pic: p.pic };
    if (state.step === 'write') return { ...v, playing: pid in state.scores, mine: state.answers[pid] || [], busy: Object.values(state.answers).reduce((a, l) => a + l.length, 0) };
    const all = answers(state);
    if (state.step === 'check') return { ...v, listed: named(p).length > 0, rows: pid === HOST || pid === null ? all.map((a) => ({ key: a.key, text: a.text, ok: a.ok, n: a.pids.length })) : null, mine: (state.answers[pid] || []).length };
    const hit = new Set(all.filter((a) => a.ok && a.pids.includes(pid)).map((a) => a.thing));
    return {
      ...v, scene: p.scene, pic: p.pic, total: named(p).length, playing: pid in state.scores, found: state.found[pid] || 0, hit: [...hit].filter((x) => typeof x === 'number'),
      wrong: all.filter((a) => !a.ok && a.pids.includes(pid)).map((a) => a.text), things: p.scene ? null : p.things.map((t) => t[0]), table: standings(state.scores, room, pid), last: state.at + 1 === state.rounds.length,
    };
  },

  html(v, isHost) {
    if (v.step === 'end') {
      const best = v.table.filter((r) => r.place === 1);
      return `<h1>${best.map((r) => esc(r.name)).join(' and ')} ${best.length > 1 ? 'win' : 'wins'}</h1><p>Things remembered in all:</p>${table(v.table)}${endButtons(isHost)}`;
    }
    const head = `<p>Picture ${v.n} of ${v.of}</p>`;
    const photo = (id, big) => `<img class="photo ${big ? 'big' : ''}" data-pic="${id}" data-key="${id}" alt="The picture to remember">`;
    if (v.step === 'ready') return `${head}<h1>Get ready to look</h1><p>${v.own && !v.set ? 'The picture is on its way to every phone.' : `You have ${v.look} seconds. Then write down everything you remember.`}</p>`;
    if (v.step === 'look') return `${head}<h1>Remember all of this</h1>${v.pic ? photo(v.pic, true) : sceneHTML({ ...v.scene, key: `look${v.n}` })}${isHost ? '<div class="row"><button class="btn" data-go="hurry">Hide it now</button></div>' : ''}`;
    if (v.step === 'write') {
      return `${head}<h1>What was in the picture?</h1>${v.playing ? `<form class="guess" data-send="add" data-clear data-key="w${v.n}"><input type="text" maxlength="200" aria-label="Something you remember" placeholder="One thing at a time" autocomplete="off" autocapitalize="off" enterkeyhint="send"><button class="btn main">Add</button></form>
        <p class="note" role="status">${v.mine.length ? `${plural(v.mine.length, 'thing')} so far. Tap one to remove it.` : 'Type something and press Add.'}</p><ul class="chips">${v.mine.map((t, i) => `<li><button data-go="drop" data-v="${i}" aria-label="Remove ${esc(t)}">${esc(t)}</button></li>`).join('')}</ul>` : `<p class="note">${v.busy} answers so far.</p>`}${isHost ? '<div class="row"><button class="btn" data-go="hurry">Stop writing</button></div>' : ''}`;
    }
    if (v.step === 'check') {
      if (!isHost) return `${head}<h1>Time’s up</h1><p class="note">You wrote ${plural(v.mine, 'thing')}. The host is checking the answers.</p>`;
      return `${head}<h1>Check the answers</h1><p>${v.listed ? 'Ticked ones count. Tap any to change it.' : 'Tap each one that was in the picture.'}</p>
        <div class="row"><button class="btn main" data-go="next">Show the scores</button></div>
        <ul class="chips">${v.rows.map((a) => `<li><button class="${a.ok ? 'yes' : ''}" data-go="flip" data-v="${esc(a.key)}" aria-pressed="${a.ok}">${a.ok ? '✓ ' : ''}${esc(a.text)}${a.n > 1 ? ` <small>×${a.n}</small>` : ''}</button></li>`).join('') || '<li>Nobody wrote anything.</li>'}</ul>`;
    }
    const scene = v.pic ? photo(v.pic, true) : sceneHTML({ ...v.scene, key: `show${v.n}`, label: (t, i) => ({ text: LIST[t][1], cls: v.hit.includes(i) ? 'found' : '' }) });
    return `${head}<h1>${v.playing ? `You remembered ${v.found}${v.total ? ` of ${v.total}` : ''}` : 'Here it is again'}</h1>
      ${isHost ? `<div class="row"><button class="btn main" data-go="next">${v.last ? 'Show the winner' : 'Next picture'}</button></div>` : ''}${scene}
      ${v.things?.length ? `<p><b>In the picture:</b> ${v.things.map((t, i) => (v.hit.includes(i) ? `<mark>${esc(t)}</mark>` : esc(t))).join(', ')}</p>` : ''}
      ${v.wrong.length ? `<p><b>Not in the picture:</b> ${esc(v.wrong.join(', '))}</p>` : ''}${table(v.table)}`;
  },
  // Fetch the pieces of the next picture while everyone gets ready.
  mount(stage, view) {
    if (view.step !== 'ready' || stage.loaded === view.n) return;
    stage.loaded = view.n;
    stage.cache = [...view.files.map((t) => LIST[t][0]), ...(view.theme ? [`bg-${view.theme}`] : [])].map((f) => { const i = new Image(); i.src = `../shared/img/${f}.svg`; return i; });
  },
};
