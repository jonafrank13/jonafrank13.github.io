// A crowded picture: things scattered at random over a themed background, at
// different sizes and angles, close together but never hiding each other.
import { THEMES } from './things.js';
import { rand, shuffle } from './util.js';
import { esc } from './room.js';

export const WIDE = 100;
export const TALL = 122; // in hundredths of the picture's width
export const KEYS = Object.keys(THEMES);
export const LIST = Object.values(THEMES).flatMap((t) => t.things); // a thing is sent as its place in this list
export const thingsOf = (theme) => THEMES[theme].things.map((t) => LIST.indexOf(t));

// things: places in LIST, one for each item. Returns [thing, x, y, size, turn] for each, where x and y are its middle.
export function scatter(things) {
  const base = Math.min(20, Math.sqrt((WIDE * TALL * 0.6) / things.length));
  const sizes = things.map(() => base * (0.78 + 0.4 * Math.random())).sort((a, b) => b - a);
  const placed = [];
  shuffle([...things]).forEach((thing, i) => {
    let size = sizes[i];
    let best = null;
    for (let t = 0; t < 400; t++) {
      if (t && t % 100 === 0) size *= 0.9;
      const half = size / 2;
      const x = half + 1 + Math.random() * (WIDE - size - 2);
      const y = half + 1 + Math.random() * (TALL - size - 2);
      const gap = Math.min(99, ...placed.map((p) => Math.hypot(p[1] - x, p[2] - y) - (p[3] + size) * 0.47));
      if (!best || gap > best.gap) best = { x, y, size, gap };
      if (gap >= 0) break;
    }
    const one = (n) => Math.round(n * 10) / 10;
    placed.push([thing, one(best.x), one(best.y), one(best.size), rand(71) - 35]);
  });
  return shuffle(placed);
}

// label(thing, index) may return { text, cls } to write on an item or style it.
export function sceneHTML({ theme, items, key, label = () => null }) {
  return `<div class="crowd" data-keep data-key="${key}" role="group" aria-label="${esc(THEMES[theme].label)}" style="background-image:url(../shared/img/bg-${theme}.svg)">${items.map(([thing, x, y, size, turn], i) => {
    const l = label(thing, i);
    return `<figure class="${l?.cls || ''}" style="left:${(x - size / 2).toFixed(1)}%;top:${(((y - size / 2) / TALL) * 100).toFixed(2)}%;width:${size}%"><img src="../shared/img/${LIST[thing][0]}.svg" alt="" style="rotate:${turn}deg" draggable="false">${l?.text ? `<b>${esc(l.text)}</b>` : ''}</figure>`;
  }).join('')}</div>`;
}
export const icon = (thing) => `<img class="icon" src="../shared/img/${LIST[thing][0]}.svg" alt="" draggable="false">`;
