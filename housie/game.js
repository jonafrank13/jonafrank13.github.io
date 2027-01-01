// Housie rules. No DOM and no network here, so it can be tested on its own.

export function rand(n) {
  const limit = Math.floor(0x100000000 / n) * n;
  const a = new Uint32Array(1);
  do crypto.getRandomValues(a); while (a[0] >= limit);
  return a[0] % n;
}

export function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no I, O, 0 or 1
export const CODE_LENGTH = 5;
export const newCode = () => Array.from({ length: CODE_LENGTH }, () => LETTERS[rand(LETTERS.length)]).join('');
export const cleanCode = (s) => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, CODE_LENGTH);

const columnNumbers = (c) => {
  const from = c === 0 ? 1 : c * 10;
  const to = c === 8 ? 90 : c * 10 + 9;
  return Array.from({ length: to - from + 1 }, (_, i) => from + i);
};

// Six tickets that use each number from 1 to 90 exactly once, like a printed strip.
function tryStrip() {
  const counts = Array.from({ length: 6 }, () => Array(9).fill(1));
  const room = Array(6).fill(6);
  for (const c of shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8])) {
    for (let extra = columnNumbers(c).length - 6; extra > 0; extra--) {
      const open = shuffle([0, 1, 2, 3, 4, 5]).filter((t) => room[t] > 0 && counts[t][c] < 3);
      if (!open.length) return null;
      const t = open.reduce((a, b) => (room[b] > room[a] ? b : a));
      counts[t][c]++;
      room[t]--;
    }
  }
  const tickets = counts.map(layOut);
  if (tickets.includes(null)) return null;
  for (let c = 0; c < 9; c++) {
    const pool = shuffle(columnNumbers(c));
    for (const rows of tickets) {
      const filled = [0, 1, 2].filter((r) => rows[r][c]);
      const numbers = pool.splice(0, filled.length).sort((a, b) => a - b);
      filled.forEach((r, i) => { rows[r][c] = numbers[i]; });
    }
  }
  return tickets;
}

// Choose which rows each column uses, so that every row ends up with five numbers.
function layOut(perColumn) {
  for (let attempt = 0; attempt < 60; attempt++) {
    const rows = [0, 1, 2].map(() => Array(9).fill(0));
    const left = [5, 5, 5];
    const order = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]).sort((a, b) => perColumn[b] - perColumn[a]);
    const ok = order.every((c) => {
      const pick = shuffle([0, 1, 2]).sort((a, b) => left[b] - left[a]).slice(0, perColumn[c]);
      return pick.every((r) => { rows[r][c] = 1; return --left[r] >= 0; });
    });
    if (ok) return rows;
  }
  return null;
}

export function makeStrip() {
  for (;;) {
    const strip = tryStrip();
    if (strip) return strip;
  }
}

const numbersIn = (row) => row.filter(Boolean);

export const PRIZES = [
  { id: 'five', name: 'Early five' },
  { id: 'corners', name: 'Four corners' },
  { id: 'top', name: 'Top line' },
  { id: 'middle', name: 'Middle line' },
  { id: 'bottom', name: 'Bottom line' },
  { id: 'full', name: 'Full house' },
  { id: 'full2', name: 'Second full house' },
];

// The numbers a prize needs, and how many of them.
export function needs(prize, rows) {
  if (prize === 'five') return { numbers: rows.flatMap(numbersIn), count: 5 };
  const pick = {
    top: () => numbersIn(rows[0]),
    middle: () => numbersIn(rows[1]),
    bottom: () => numbersIn(rows[2]),
    corners: () => [rows[0], rows[2]].flatMap((r) => { const n = numbersIn(r); return [n[0], n[4]]; }),
    full: () => rows.flatMap(numbersIn),
    full2: () => rows.flatMap(numbersIn),
  }[prize]();
  return { numbers: pick, count: pick.length };
}

export function completes(prize, rows, marked) {
  const { numbers, count } = needs(prize, rows);
  return numbers.filter((n) => marked.has(n)).length >= count;
}

export const MAX_PLAYERS = 100;
export const HOST = 'host';

export const DEFAULTS = {
  tickets: 1,        // per player
  every: 8,          // seconds between automatic calls
  strict: false,     // a claim must come before the next number is called
  bogey: 'warn',     // 'warn' or 'out'
  autoMark: false,   // mark numbers on players' tickets for them
};

export class Game {
  constructor(saved) {
    Object.assign(this, saved || {
      code: newCode(),
      round: 1,
      phase: 'lobby', // lobby, play, over
      called: [],
      bag: [],
      settings: { ...DEFAULTS },
      prizes: PRIZES.map((p) => ({ ...p, on: p.id !== 'full2', worth: '', winners: [], closed: false })),
      players: {},
      pool: [],
      dealt: 0,
    });
  }

  get list() { return Object.entries(this.players).map(([pid, p]) => ({ pid, ...p })); }
  get guests() { return this.list.filter((p) => p.pid !== HOST); }
  get last() { return this.called[this.called.length - 1] || 0; }
  get allWon() { return this.prizes.filter((p) => p.on).every((p) => p.winners.length); }

  freeName(name, pid) {
    const base = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 20) || 'Player';
    const taken = new Set(this.list.filter((p) => p.pid !== pid).map((p) => p.name.toLowerCase()));
    let out = base;
    for (let i = 2; taken.has(out.toLowerCase()); i++) out = `${base} ${i}`;
    return out;
  }

  join(pid, name) {
    const known = this.players[pid];
    if (known) {
      known.online = true;
      known.name = this.freeName(name, pid);
      return true;
    }
    if (pid !== HOST && this.guests.length >= MAX_PLAYERS) return false;
    this.players[pid] = { name: this.freeName(name, pid), online: true, tickets: [] };
    return true;
  }

  // Before the first deal a player who leaves frees the seat. Later the seat is kept for them.
  drop(pid) {
    const p = this.players[pid];
    if (!p) return;
    if (this.phase === 'lobby' && this.round === 1) delete this.players[pid];
    else p.online = false;
  }

  remove(pid) { delete this.players[pid]; }

  deal(pid) {
    const p = this.players[pid];
    if (!p || p.tickets.length) return;
    while (p.tickets.length < this.settings.tickets) {
      if (!this.pool.length) this.pool = makeStrip();
      p.tickets.push({ no: ++this.dealt, rows: this.pool.shift(), out: false });
    }
  }

  start() {
    if (this.phase !== 'lobby') return;
    for (const p of this.guests) if (!p.online) this.remove(p.pid);
    this.pool = [];
    this.dealt = 0;
    for (const { pid } of this.list) this.deal(pid);
    this.bag = shuffle(Array.from({ length: 90 }, (_, i) => i + 1));
    this.called = [];
    this.phase = 'play';
  }

  call() {
    if (this.phase !== 'play' || !this.bag.length) return 0;
    for (const p of this.prizes) if (p.winners.length) p.closed = true;
    const n = this.bag.pop();
    this.called.push(n);
    return n;
  }

  claim(pid, prizeId, index) {
    const no = (text) => ({ ok: false, text });
    const player = this.players[pid];
    const prize = this.prizes.find((p) => p.id === prizeId && p.on);
    const ticket = player && player.tickets[index];
    if (this.phase !== 'play' || !prize || !ticket) return no('That claim can’t be made right now.');
    if (ticket.out) return no('This ticket is out of the round.');
    if (prize.winners.some((w) => w.pid === pid)) return no(`You already won ${prize.name}.`);
    if (prize.closed) return no(`${prize.name} is already won.`);
    if (prizeId === 'full2') {
      const first = this.prizes.find((p) => p.id === 'full');
      if (first.on && !first.closed) return no('The first full house comes before the second.');
      if (first.winners.some((w) => w.no === ticket.no)) return no('This ticket already won the first full house.');
    }
    const called = new Set(this.called);
    if (!completes(prizeId, ticket.rows, called)) {
      const missing = needs(prizeId, ticket.rows).numbers.filter((n) => !called.has(n));
      const why = prizeId === 'five'
        ? 'Fewer than five of your numbers have been called.'
        : `Not called yet: ${missing.slice(0, 4).join(', ')}${missing.length > 4 ? ' and more' : ''}.`;
      if (this.settings.bogey !== 'out') return no(`Wrong claim. ${why}`);
      ticket.out = true;
      return { ok: false, out: true, text: `Wrong claim, so this ticket is out. ${why}` };
    }
    if (this.settings.strict) {
      called.delete(this.last);
      if (completes(prizeId, ticket.rows, called)) {
        return no(`Too late. ${prize.name} had to be claimed before the next number was called.`);
      }
    }
    prize.winners.push({ pid, name: player.name, no: ticket.no, call: this.called.length });
    return { ok: true, prize: prize.name, text: `${prize.name} is yours!` };
  }

  finish() { if (this.phase === 'play') this.phase = 'over'; }

  newRound() {
    this.round++;
    this.phase = 'lobby';
    this.called = [];
    this.bag = [];
    for (const p of this.prizes) { p.winners = []; p.closed = false; }
    for (const p of Object.values(this.players)) p.tickets = [];
  }

  // What everyone may see. Player ids stay with the host, because an id is what lets someone take a seat back.
  view() {
    return {
      code: this.code,
      round: this.round,
      phase: this.phase,
      called: this.called,
      settings: this.settings,
      count: this.list.filter((p) => p.online).length,
      prizes: this.prizes.filter((p) => p.on).map(({ id, name, worth, closed, winners }) => ({
        id, name, worth, closed, winners: winners.map((w) => ({ name: w.name, no: w.no })),
      })),
    };
  }

  seat(pid) {
    const p = this.players[pid];
    return p && { name: p.name, tickets: p.tickets };
  }
}
