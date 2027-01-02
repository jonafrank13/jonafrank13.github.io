import { esc } from '../shared/room.js';

// The grid a player fills in, with its own keys so the phone's keyboard never covers the clues.
// Letters stay on this device until the player says they're done.
export class Board {
  constructor(el, { w, h, mask, words, id }, { edit }) {
    Object.assign(this, { el, w, h, words, edit, key: `crossword-${id}`, given: {}, locked: !edit, down: false, cur: -1 });
    this.letters = [...mask].map((c) => (c === '.' ? '.' : ''));
    if (edit) try { const old = JSON.parse(sessionStorage.getItem(this.key)); if (old?.length === this.letters.length) this.letters = old; } catch { /* private mode */ }
    const num = Object.fromEntries(words.map((x) => [x.i, x.n]));
    const clues = (down) => `<div><h2>${down ? 'Down' : 'Across'}</h2><ol>${words.map((x, k) => (x.down === down ? `<li><button data-clue="${k}"><b>${x.n}</b><span>${esc(x.clue)} (${x.len})</span></button></li>` : '')).join('')}</ol></div>`;
    el.innerHTML = `<div class="cross" style="--w:${w};--h:${h}">${this.letters.map((c, i) => (c === '.' ? '<i></i>' : `<button data-i="${i}">${num[i] ? `<small>${num[i]}</small>` : ''}<span></span></button>`)).join('')}</div>
      ${edit ? `<div class="clue" role="status"></div><div class="keys">${['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM<'].map((r) => `<div>${[...r].map((k) => (k === '<' ? '<button data-k="<" class="wide" aria-label="Delete">⌫</button>' : `<button data-k="${k}">${k}</button>`)).join('')}</div>`).join('')}</div>
      <button class="btn main big" data-go="done" disabled></button>` : ''}
      <div class="clues">${clues(false)}${clues(true)}</div>`;
    this.spots = Object.fromEntries([...el.querySelectorAll('[data-i]')].map((b) => [b.dataset.i, b]));
    el.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b || !edit) return;
      if (b.dataset.i) this.pick(Number(b.dataset.i));
      else if (b.dataset.clue) { const x = words[b.dataset.clue]; this.down = x.down; this.cur = x.i; this.draw(); this.el.querySelector('.cross').scrollIntoView({ block: 'nearest' }); }
      else if (b.dataset.k) this.type(b.dataset.k);
    });
    if (edit) {
      const keys = (e) => {
        if (!el.isConnected) { document.removeEventListener('keydown', keys); return; }
        if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input, textarea')) return;
        if (/^[a-z]$/i.test(e.key)) this.type(e.key.toUpperCase());
        else if (e.key === 'Backspace') this.type('<');
        else if (e.key.startsWith('Arrow')) {
          e.preventDefault();
          this.down = e.key === 'ArrowUp' || e.key === 'ArrowDown';
          const s = { ArrowUp: -w, ArrowDown: w, ArrowLeft: -1, ArrowRight: 1 }[e.key];
          const to = this.cur + s;
          if (this.letters[to] !== undefined && this.letters[to] !== '.' && (this.down || Math.floor(to / w) === Math.floor(this.cur / w))) { this.cur = to; this.draw(); }
        }
      };
      document.addEventListener('keydown', keys);
      this.cur = words[0].i;
      this.down = words[0].down;
    }
    this.draw();
  }
  cells(x) { return Array.from({ length: x.len }, (_, k) => x.i + k * (x.down ? this.w : 1)); }
  word(down = this.down) { return this.words.find((x) => x.down === down && this.cells(x).includes(this.cur)); }
  pick(i) {
    if (i === this.cur && this.word(!this.down)) this.down = !this.down;
    this.cur = i;
    if (!this.word()) this.down = !this.down;
    this.draw();
  }
  type(k) {
    if (this.locked || this.cur < 0) return;
    const line = this.cells(this.word() || this.word(!this.down));
    const at = line.indexOf(this.cur);
    if (k === '<') {
      if (this.letters[this.cur] && !this.given[this.cur]) this.letters[this.cur] = '';
      else if (at > 0) { this.cur = line[at - 1]; if (!this.given[this.cur]) this.letters[this.cur] = ''; }
    } else {
      if (!this.given[this.cur]) this.letters[this.cur] = k;
      if (at + 1 < line.length) this.cur = line[at + 1];
      else {
        // The word is finished, so go to the next one that still has a gap.
        const now = this.words.indexOf(this.word());
        const next = [...this.words.slice(now + 1), ...this.words.slice(0, now)].find((x) => this.cells(x).some((c) => !this.letters[c]));
        if (next) { this.down = next.down; this.cur = this.cells(next).find((c) => !this.letters[c]); }
      }
    }
    try { sessionStorage.setItem(this.key, JSON.stringify(this.letters)); } catch { /* private mode */ }
    this.draw();
  }
  give(list, locked) {
    this.locked = locked || !this.edit;
    for (const [i, ch] of list) { this.given[i] = true; this.letters[i] = ch; }
    this.draw();
  }
  get left() { return this.letters.filter((c) => !c).length; }
  get text() { return this.left ? '' : this.letters.join(''); }
  draw() {
    const x = this.edit && !this.locked && this.word();
    const line = x ? this.cells(x) : [];
    for (const [i, b] of Object.entries(this.spots)) {
      b.lastChild.textContent = this.letters[i];
      b.className = `${Number(i) === this.cur && x ? 'cur' : line.includes(Number(i)) ? 'line' : ''} ${this.given[i] ? 'given' : ''}`;
    }
    this.el.querySelectorAll('[data-clue]').forEach((b) => b.classList.toggle('on', x === this.words[b.dataset.clue]));
    if (!this.edit) return;
    this.el.classList.toggle('locked', this.locked);
    this.el.querySelector('.clue').textContent = x ? `${x.n} ${x.down ? 'down' : 'across'}: ${x.clue} (${x.len})` : '';
    const b = this.el.querySelector('[data-go]');
    b.disabled = this.left > 0;
    b.textContent = this.left ? `${this.left} ${this.left === 1 ? 'square' : 'squares'} to go` : 'I’m done';
  }
}
