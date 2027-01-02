import { shuffle } from '../shared/util.js';

const SIZE = 9;

// Put words on a small grid so that each one crosses another. Words that don't fit are left out.
function attempt(list, count) {
  const grid = new Map(); // "x,y" -> { ch, a: in an across word, d: in a down word }
  const placed = [];
  let box = { x0: 0, y0: 0, x1: 0, y1: 0 };
  const at = (x, y) => grid.get(`${x},${y}`);
  const grown = (x, y, len, down) => ({ x0: Math.min(box.x0, x), y0: Math.min(box.y0, y), x1: Math.max(box.x1, down ? x : x + len - 1), y1: Math.max(box.y1, down ? y + len - 1 : y) });
  function fits(word, x, y, down) {
    const [dx, dy] = down ? [0, 1] : [1, 0];
    const b = grown(x, y, word.length, down);
    if (b.x1 - b.x0 >= SIZE || b.y1 - b.y0 >= SIZE) return 0;
    if (at(x - dx, y - dy) || at(x + dx * word.length, y + dy * word.length)) return 0;
    let crossings = 0;
    for (let i = 0; i < word.length; i++) {
      const cx = x + dx * i;
      const cy = y + dy * i;
      const c = at(cx, cy);
      if (c) {
        if (c.ch !== word[i] || (down ? c.d : c.a)) return 0;
        crossings++;
      } else if (at(cx + dy, cy + dx) || at(cx - dy, cy - dx)) return 0;
    }
    return crossings;
  }
  function put([word, clue], x, y, down) {
    for (let i = 0; i < word.length; i++) {
      const k = down ? `${x},${y + i}` : `${x + i},${y}`;
      grid.set(k, { a: false, d: false, ...grid.get(k), ch: word[i], [down ? 'd' : 'a']: true });
    }
    box = placed.length ? grown(x, y, word.length, down) : { x0: x, y0: y, x1: down ? x : x + word.length - 1, y1: down ? y + word.length - 1 : y };
    placed.push({ word, clue, x, y, down });
  }
  const wait = shuffle([...list]).sort((a, b) => (b[0].length > 5) - (a[0].length > 5));
  put(wait.shift(), 0, 0, false);
  for (let pass = 0; pass < 2; pass++) {
    for (const entry of [...wait]) {
      if (placed.length >= count) break;
      const word = entry[0];
      let best = null;
      for (const [k, c] of grid) {
        const [cx, cy] = k.split(',').map(Number);
        for (let i = 0; i < word.length; i++) {
          if (word[i] !== c.ch) continue;
          for (const down of [true, false]) {
            const x = down ? cx : cx - i;
            const y = down ? cy - i : cy;
            const n = fits(word, x, y, down);
            if (!n) continue;
            const b = grown(x, y, word.length, down);
            const score = n * 10 - (b.x1 - b.x0) - (b.y1 - b.y0) + Math.random();
            if (!best || score > best.score) best = { x, y, down, score };
          }
        }
      }
      if (best) { put(entry, best.x, best.y, best.down); wait.splice(wait.indexOf(entry), 1); }
    }
  }
  return { grid, placed, box };
}

export function makeCrossword(list, count) {
  let best = null;
  for (let i = 0; i < 60; i++) {
    const t = attempt(list, count);
    const area = (t.box.x1 - t.box.x0 + 1) * (t.box.y1 - t.box.y0 + 1);
    if (!best || t.placed.length > best.t.placed.length || (t.placed.length === best.t.placed.length && area < best.area)) best = { t, area };
  }
  const { grid, placed, box } = best.t;
  const w = box.x1 - box.x0 + 1;
  const h = box.y1 - box.y0 + 1;
  const cells = Array(w * h).fill('.');
  for (const [k, c] of grid) { const [x, y] = k.split(',').map(Number); cells[(y - box.y0) * w + x - box.x0] = c.ch; }
  const starts = [...new Set(placed.map((p) => (p.y - box.y0) * w + p.x - box.x0))].sort((a, b) => a - b);
  const words = placed.map((p) => { const i = (p.y - box.y0) * w + p.x - box.x0; return { n: starts.indexOf(i) + 1, i, down: p.down, len: p.word.length, clue: p.clue }; }).sort((a, b) => a.down - b.down || a.n - b.n);
  return { w, h, answer: cells.join(''), words, used: placed.map((p) => p.word) };
}
