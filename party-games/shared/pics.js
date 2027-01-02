// Photos and pictures. They are too big for the usual messages and for localStorage,
// so they travel in pieces and the host's browser keeps them in IndexedDB.
// A picture is a data: URL. It only ever becomes the src of an <img>.

const PIECE = 16000;
const LIMIT = 260000; // characters, about 190 KB of JPEG
export const isPic = (s) => typeof s === 'string' && s.length <= LIMIT && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s);

const ask = (req) => new Promise((yes, no) => { req.onsuccess = () => yes(req.result); req.onerror = () => no(req.error); });

export class Pics {
  constructor(game) { this.game = game; this.all = new Map(); }
  async store(mode) {
    this.db ||= (() => { const r = indexedDB.open('party-pics', 1); r.onupgradeneeded = () => r.result.createObjectStore('pics'); return ask(r); })();
    return (await this.db).transaction('pics', mode).objectStore('pics');
  }
  async load() {
    try {
      const range = IDBKeyRange.bound(`${this.game}/`, `${this.game}/~`);
      const s = await this.store('readonly');
      const [keys, values] = await Promise.all([ask(s.getAllKeys(range)), ask(s.getAll(range))]);
      keys.forEach((k, i) => { const id = k.slice(this.game.length + 1); if (!this.all.has(id)) this.all.set(id, values[i]); });
    } catch { /* private mode: pictures last until the page closes */ }
  }
  has(id) { return this.all.has(id); }
  get(id) { return this.all.get(id); }
  set(id, data) { this.all.set(id, data); this.store('readwrite').then((s) => s.put(data, `${this.game}/${id}`)).catch(() => {}); }
  drop(id) { this.all.delete(id); this.store('readwrite').then((s) => s.delete(`${this.game}/${id}`)).catch(() => {}); }
  keepOnly(ids) { for (const id of [...this.all.keys()]) if (!ids.includes(id)) this.drop(id); }
}

// Make a photo small enough to send. Drawing it again also leaves out where it was taken.
export async function shrink(file, edge = 1000) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    for (let size = edge, q = 0.75; size > 200; size *= 0.8, q = 0.65) {
      const scale = Math.min(1, size / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.naturalWidth * scale));
      c.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const g = c.getContext('2d');
      g.fillStyle = '#fff';
      g.fillRect(0, 0, c.width, c.height);
      g.drawImage(img, 0, 0, c.width, c.height);
      const out = c.toDataURL('image/jpeg', q);
      if (out.length < 200000 && isPic(out)) return out;
    }
    throw new Error('too big');
  } finally { URL.revokeObjectURL(url); }
}

// One picture at a time per connection, and never so fast that other messages wait long.
export function sendPic(conn, id, data) {
  conn.line = (conn.line || Promise.resolve()).then(async () => {
    const n = Math.ceil(data.length / PIECE);
    for (let i = 0; i < n && conn.open; i++) {
      while (conn.open && conn.channel.bufferedAmount > 120000) await new Promise((r) => setTimeout(r, 30));
      conn.send({ t: 'pic', id, i, n, d: data.slice(i * PIECE, (i + 1) * PIECE) });
    }
  });
  return conn.line;
}

// Put the pieces back together. Returns the picture once the last one is in.
export function takePiece(box, msg) {
  if (typeof msg.d !== 'string' || msg.d.length > PIECE || !(msg.n <= LIMIT / PIECE + 1)) return null;
  if (msg.i === 0) Object.assign(box, { id: msg.id, parts: [] });
  if (box.id !== msg.id || msg.i !== box.parts?.length) return null;
  box.parts.push(msg.d);
  if (box.parts.length < msg.n) return null;
  const data = box.parts.join('');
  box.parts = [];
  return isPic(data) ? data : null;
}
