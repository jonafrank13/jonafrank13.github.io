import { shuffle } from '../shared/util.js';
import { Pad, readInk } from '../shared/draw.js';
import { esc, fresh, endButtons, HOST } from '../shared/room.js';
import { IDEAS } from './ideas.js';

const SECONDS = { write: 45, draw: 80, tell: 40 };
const kind = (page) => (page === 0 ? 'write' : page % 2 ? 'draw' : 'tell');
// On each page every story moves one person along, so nobody gets the same story twice.
const storyOf = (state, pid) => {
  const i = state.order.indexOf(pid);
  return i < 0 ? -1 : (i + state.page) % state.order.length;
};

function open(state, room) {
  state.step = 'make';
  state.done = {};
  state.late = false;
  state.total = SECONDS[kind(state.page)] * 1000 * room.settings.pace;
  state.until = Date.now() + state.total;
}
function close(state) {
  // Anyone who ran out of time leaves a gap that the next person can still work with.
  for (const pid of state.order) {
    if (state.done[pid]) continue;
    const story = state.stories[storyOf(state, pid)];
    if (kind(state.page) === 'draw') story.push({ by: pid, ink: [] });
    else story.push({ by: pid, text: state.page ? 'No idea what that was' : state.ideas[state.order.indexOf(pid)] });
  }
  if (state.page + 1 < state.pages) state.page++;
  else { state.step = 'show'; state.at = 0; state.page = 0; state.until = 0; return false; }
  return true;
}
const next = (state, room) => { if (close(state)) open(state, room); };

export const whispers = {
  id: 'sketch-whispers',
  title: 'Sketch whispers',
  lead: 'Write something silly. The next person draws it, the next describes the drawing, and so on. Then watch what became of it.',
  min: 3,
  max: 16,
  settings: [
    { key: 'pages', label: 'Steps in each story', options: [[6, 'Up to 6'], [4, 'Up to 4'], [8, 'Up to 8'], [12, 'Up to 12']] },
    { key: 'pace', label: 'Pace', options: [[1, 'Normal'], [0.6, 'Quick'], [1.6, 'Relaxed']] },
  ],
  begin(room) {
    const order = shuffle([...room.pids]);
    const state = { at: 0, page: 0, order, pages: Math.min(order.length, room.settings.pages), stories: order.map(() => []), ideas: fresh(room.memory, 'ideas', IDEAS, order.length) };
    open(state, room);
    return state;
  },
  act(state, pid, { go, v }, room) {
    if (go === 'page' && state.step === 'make' && state.order.includes(pid) && !state.done[pid]) {
      const story = state.stories[storyOf(state, pid)];
      if (kind(state.page) === 'draw') {
        const ink = readInk(v);
        if (!ink.length && !state.late) return;
        story.push({ by: pid, ink });
      } else {
        const text = v.replace(/\s+/g, ' ').trim().slice(0, 90);
        if (!text) return;
        story.push({ by: pid, text });
      }
      state.done[pid] = true;
      if (state.order.filter((id) => room.online(id)).every((id) => state.done[id])) next(state, room);
    }
    if (pid !== HOST) return;
    if (go === 'hurry' && state.step === 'make') { state.late = true; state.total = 2500; state.until = Date.now() + 2500; }
    else if (go === 'next' && state.step === 'show') {
      if (state.page + 1 < state.pages) state.page++;
      else if (state.at + 1 < state.stories.length) { state.at++; state.page = 0; } else state.step = 'end';
    }
  },
  due(state, room) {
    if (state.step !== 'make') return;
    // Phones send in unfinished work when the clock stops, so wait a moment for it.
    if (!state.late) { state.late = true; state.total = 2500; state.until = Date.now() + 2500; } else next(state, room);
  },

  view(state, pid, room) {
    const v = { step: state.step, at: state.at, page: state.page, pages: state.pages };
    if (state.step === 'end') return { ...v, count: state.stories.length };
    if (state.step === 'make') {
      const story = storyOf(state, pid);
      Object.assign(v, { kind: kind(state.page), playing: story >= 0, mine: Boolean(state.done[pid]), done: Object.keys(state.done).length, of: state.order.length, late: state.late });
      if (v.playing && !v.mine) {
        const last = state.stories[story].at(-1);
        if (v.kind === 'write') v.idea = state.ideas[state.order.indexOf(pid)];
        else if (v.kind === 'draw') v.text = last.text;
        else v.ink = last.ink;
      }
      return v;
    }
    const story = state.stories[state.at];
    const now = story[state.page];
    const before = story[state.page - 1];
    return {
      ...v, of: state.stories.length, owner: room.name(story[0].by), by: room.name(now.by), text: now.text, ink: now.ink,
      before: before?.text, last: state.at + 1 === state.stories.length && state.page + 1 === state.pages,
    };
  },

  html(v, isHost) {
    if (v.step === 'end') return `<h1>That’s all ${v.count} stories</h1><p>Every one of them started out making sense.</p>${endButtons(isHost)}`;
    const key = `${v.step}-${v.at}-${v.page}`;
    if (v.step === 'show') {
      const pad = `<div class="pad" data-pad="see" data-keep data-key="${key}"></div>`;
      return `<p>Story ${v.at + 1} of ${v.of}, started by ${esc(v.owner)}</p>
        ${v.ink ? `<p class="said">${esc(v.before)}</p><h2>${esc(v.by)} drew</h2>${v.ink.length ? pad : '<p class="notice">Nothing. Time ran out.</p>'}` : `<h2>${esc(v.by)} ${v.page ? 'thought it was' : 'wrote'}</h2><p class="said big" data-key="${key}">${esc(v.text)}</p>`}
        ${isHost ? `<div class="row"><button class="btn main" data-go="next">${v.last ? 'Finish' : v.page + 1 === v.pages ? 'Next story' : 'What happened next?'}</button></div>` : '<p>The host turns the pages.</p>'}`;
    }
    const head = `<p>Step ${v.page + 1} of ${v.pages}</p>`;
    const hurry = isHost ? '<div class="row"><button class="btn" data-go="hurry">Move on without the rest</button></div>' : '';
    const wait = `<p class="note" role="status">${v.done} of ${v.of} finished.</p>${hurry}`;
    if (!v.playing) return `${head}<h1>${{ write: 'Everyone is writing', draw: 'Everyone is drawing', tell: 'Everyone is describing' }[v.kind]}</h1>${wait}`;
    if (v.mine) return `${head}<h1>Sent. Waiting for the others</h1>${wait}`;
    const write = (label, holder) => `<form class="stack" data-send="page" data-key="${key}"><input type="text" maxlength="90" aria-label="${label}" placeholder="${holder}" autocomplete="off" enterkeyhint="send"><button class="btn main big">Send it</button></form>`;
    if (v.kind === 'write') return `${head}<h1>Write something for others to draw</h1>${write('Your sentence', 'Who is doing what, and where?')}<p>Stuck? Use this one:</p><button class="pick" data-go="page" data-v="${esc(v.idea)}">${esc(v.idea)}</button>${wait}`;
    if (v.kind === 'draw') return `${head}<h1>Draw this: ${esc(v.text)}</h1><div class="pad" data-pad="edit" data-keep data-key="${key}"></div><button class="btn main big" data-go="page">Send my drawing</button>${wait}`;
    return `${head}<h1>What is this?</h1>${write('What you see', 'Describe it in one line')}${v.ink.length ? `<div class="pad" data-pad="see" data-keep data-key="${key}"></div>` : '<p class="notice">A blank page. Use your imagination.</p>'}${wait}`;
  },
  mount(stage, view, api) {
    // The host has stopped the clock: send in whatever is there.
    if (view.step === 'make' && view.late && !view.mine) setTimeout(() => whispers.timeUp(stage, api), 0);
    const el = stage.querySelector('[data-pad]');
    if (!el || el.pad) return;
    const pad = new Pad(el, el.dataset.pad === 'edit' ? () => {} : null);
    if (view.ink) pad.set(view.ink);
  },
  value: (button, stage) => JSON.stringify(stage.querySelector('[data-pad="edit"]')?.pad.ink || []),
  timeUp(stage, api) {
    const pad = stage.querySelector('[data-pad="edit"]')?.pad;
    const text = stage.querySelector('form[data-send="page"] input')?.value.trim();
    if (pad?.ink.length) api.send('page', JSON.stringify(pad.ink)); else if (text) api.send('page', text);
  },
};
