// A drawing pad for fingers and mice, and the compact form its ink travels in.
//
// Ink is a list of strokes. A stroke is a short string: one letter for colour, one
// for thickness, then four letters for each point. Changes are sent as small steps:
// { s: stroke } starts one, { m: points } extends it, { u: 1 } undoes, { x: 1 } clears.

const A = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_';
export const WIDTH = 1000;
export const HEIGHT = 860;
const COLOURS = [['Black', '#1d1d2b'], ['Red', '#d21f3c'], ['Orange', '#f58220'], ['Yellow', '#f7c600'], ['Green', '#1f8a4c'], ['Blue', '#2366d1'], ['Purple', '#7b3fb5'], ['Brown', '#8a5526'], ['Eraser', '#ffffff']];
const SIZES = [8, 20, 46];
const MAX_INK = 30000;

const two = (n) => A[n >> 6] + A[n & 63];
const point = (x, y) => two(x) + two(y);
const num = (s, i) => A.indexOf(s[i]) * 64 + A.indexOf(s[i + 1]);
export function points(stroke) {
  const out = [];
  for (let i = 2; i + 3 < stroke.length; i += 4) out.push([num(stroke, i), num(stroke, i + 2)]);
  return out;
}
const isStroke = (s) => typeof s === 'string' && s.length >= 6 && s.length <= MAX_INK && (s.length - 2) % 4 === 0 && /^[0-8][0-2][\w-]+$/.test(s);
const isPoints = (s) => typeof s === 'string' && s.length >= 4 && s.length <= 4000 && s.length % 4 === 0 && /^[\w-]+$/.test(s);
const length = (ink) => ink.reduce((n, s) => n + s.length, 0);

// Check a drawing that came from another device.
export function readInk(text) {
  let ink;
  try { ink = JSON.parse(text); } catch { return []; }
  return Array.isArray(ink) && ink.every(isStroke) && length(ink) <= MAX_INK ? ink : [];
}

// Apply one step. Returns false when it isn't valid or the ink has run out.
export function applyStep(ink, step) {
  if (!step || typeof step !== 'object') return false;
  if (step.x) { ink.length = 0; return true; }
  if (step.u) return ink.pop() !== undefined;
  if (isStroke(step.s) && length(ink) + step.s.length <= MAX_INK) { ink.push(step.s); return true; }
  if (isPoints(step.m) && ink.length && length(ink) + step.m.length <= MAX_INK) { ink[ink.length - 1] += step.m; return true; }
  return false;
}

export class Pad {
  // onSteps, when given, makes the pad editable and hears about each change.
  constructor(el, onSteps) {
    this.ink = [];
    this.canvas = document.createElement('canvas');
    this.canvas.width = WIDTH;
    this.canvas.height = HEIGHT;
    this.canvas.setAttribute('role', 'img');
    this.canvas.setAttribute('aria-label', onSteps ? 'Your drawing' : 'The drawing');
    this.ctx = this.canvas.getContext('2d');
    el.append(this.canvas);
    el.pad = this;
    if (onSteps) this.edit(el, onSteps);
    this.redraw();
  }

  set(ink) { this.ink = [...ink]; this.redraw(); }

  apply(step) {
    const before = this.ink.at(-1);
    if (!applyStep(this.ink, step)) return false;
    if (step.m) this.line(this.ink.at(-1), Math.max(0, (before.length - 6) / 4));
    else if (step.s) this.line(step.s, 0);
    else this.redraw();
    return true;
  }

  redraw() {
    this.ctx.fillStyle = '#fff';
    this.ctx.fillRect(0, 0, WIDTH, HEIGHT);
    for (const s of this.ink) this.line(s, 0);
  }

  line(stroke, from) {
    const c = this.ctx;
    const list = points(stroke).slice(from);
    c.strokeStyle = COLOURS[Number(stroke[0])][1];
    c.lineWidth = SIZES[Number(stroke[1])] * (stroke[0] === '8' ? 1.8 : 1);
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(...list[0]);
    if (list.length === 1) c.lineTo(list[0][0] + 0.1, list[0][1]);
    for (const p of list.slice(1)) c.lineTo(...p);
    c.stroke();
  }

  edit(el, onSteps) {
    let colour = 0;
    let size = 0;
    let last = null;
    let queue = [];
    let timer = 0;
    const flush = () => { clearTimeout(timer); timer = 0; if (queue.length) { onSteps(queue); queue = []; } };
    const step = (s) => {
      if (!this.apply(s)) { this.canvas.classList.toggle('dry', !s.u); return; }
      const end = queue.at(-1);
      if (s.m && end?.m) end.m += s.m; else if (s.m && end?.s) end.s += s.m; else queue.push({ ...s });
      timer ||= setTimeout(flush, 90);
    };
    const at = (e) => {
      const box = this.canvas.getBoundingClientRect();
      const clamp = (v, max) => Math.max(0, Math.min(max, Math.round(v)));
      return [clamp(((e.clientX - box.left) / box.width) * WIDTH, WIDTH), clamp(((e.clientY - box.top) / box.height) * HEIGHT, HEIGHT)];
    };
    this.canvas.classList.add('edit');
    this.canvas.addEventListener('pointerdown', (e) => {
      if (last || e.button) return;
      this.canvas.setPointerCapture(e.pointerId);
      last = at(e);
      last.id = e.pointerId;
      step({ s: `${colour}${size}${point(...last)}` });
    });
    this.canvas.addEventListener('pointermove', (e) => {
      if (!last || e.pointerId !== last.id) return;
      for (const ev of e.getCoalescedEvents?.() || [e]) {
        const p = at(ev);
        if (Math.hypot(p[0] - last[0], p[1] - last[1]) < 6) continue;
        p.id = last.id;
        last = p;
        step({ m: point(...p) });
      }
    });
    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      this.canvas.addEventListener(name, (e) => { if (last && e.pointerId === last.id) { last = null; flush(); } });
    }
    const tools = document.createElement('div');
    tools.className = 'tools';
    tools.innerHTML = `<div class="inks">${COLOURS.map(([name, c], i) => `<button type="button" data-c="${i}" aria-label="${name}" aria-pressed="${i === 0}" style="--c:${c}"></button>`).slice(0, 8).join('')}</div>
      <div class="inks">${SIZES.map((s, i) => `<button type="button" data-w="${i}" aria-label="${['Thin', 'Medium', 'Thick'][i]} line" aria-pressed="${i === 0}"><i style="--s:${6 + i * 7}px"></i></button>`).join('')}<button type="button" class="word" data-c="8" aria-pressed="false">Eraser</button><button type="button" class="word" data-u>Undo</button><button type="button" class="word" data-x>Clear</button></div>`;
    tools.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if ('u' in b.dataset) { step({ u: 1 }); flush(); return; }
      if ('x' in b.dataset) { step({ x: 1 }); flush(); return; }
      if ('c' in b.dataset) colour = Number(b.dataset.c); else size = Number(b.dataset.w);
      for (const other of tools.querySelectorAll('c' in b.dataset ? '[data-c]' : '[data-w]')) other.setAttribute('aria-pressed', other === b);
    });
    el.append(tools);
  }
}
