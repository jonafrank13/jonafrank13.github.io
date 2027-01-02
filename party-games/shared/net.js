// Connections. The host and each player talk directly over a WebRTC data channel.
// Browsers need help to find each other first, so a short encrypted hello goes
// through public message relays. Nothing about the game itself goes that way.

const enc = new TextEncoder();
const dec = new TextDecoder();
const b64 = (bytes) => btoa(String.fromCharCode(...bytes));
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const randomId = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, '0')).join('');

// Relays can be pointed elsewhere only on a developer's own machine.
const local = ['localhost', '127.0.0.1'].includes(location.hostname);
const override = local && new URLSearchParams(location.search).get('relays');
const RELAYS = override ? override.split(',') : [
  'peer+wss://0.peerjs.com/peerjs',
  'mqtt+wss://broker.emqx.io:8084/mqtt',
  'mqtt+wss://broker.hivemq.com:8884/mqtt',
  'mqtt+wss://test.mosquitto.org:8081/',
];
const ICE = override ? [] : [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }];

// ---- The room code gives both the meeting place and the key for the hello ----

async function roomFrom(game, code) {
  const base = await crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveBits']);
  const bits = new Uint8Array(await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(`${game}-room-v1`), iterations: 200000 }, base, 384));
  const key = await crypto.subtle.importKey('raw', bits.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']);
  const id = Array.from(bits.slice(32), (b) => b.toString(16).padStart(2, '0')).join('');
  return {
    id,
    async seal(obj) {
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const body = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(obj))));
      return `${b64(iv)}.${b64(body)}`;
    },
    async open(text) {
      const [iv, body] = String(text).split('.');
      return JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(iv) }, key, unb64(body))));
    },
  };
}

// ---- Relays. Each has send(to, text) and calls onText(text) ----

class Relay {
  constructor(url, room, me, onText, onChange) {
    Object.assign(this, { url, room, me, onText, onChange, up: false, tries: 0, closed: false });
    this.connect();
  }

  connect() {
    if (this.closed) return;
    try { this.ws = this.dial(); } catch { this.again(); return; }
    const ws = this.ws;
    ws.addEventListener('close', () => { if (ws === this.ws) this.again(); });
    this.giveUp = setTimeout(() => { if (!this.up) ws.close(); }, 10000);
  }

  ready() {
    this.up = true;
    this.tries = 0;
    clearTimeout(this.giveUp);
    this.beat = setInterval(() => this.ping(), this.every);
    this.onChange();
  }

  again() {
    clearInterval(this.beat);
    clearTimeout(this.giveUp);
    const was = this.up;
    this.up = false;
    if (was) this.onChange();
    if (!this.closed) setTimeout(() => this.connect(), Math.min(30000, 1000 * 2 ** this.tries++) + Math.random() * 500);
  }

  close() {
    this.closed = true;
    clearInterval(this.beat);
    clearTimeout(this.giveUp);
    this.ws?.close();
  }
}

// The small part of MQTT 3.1.1 that is needed: connect, subscribe, publish, ping.
class MqttRelay extends Relay {
  every = 25000;

  topic(who) { return `partygames-v1/${this.room}/${who}`; }

  dial() {
    const ws = new WebSocket(this.url, 'mqtt');
    ws.binaryType = 'arraybuffer';
    this.rest = new Uint8Array(0);
    ws.onopen = () => this.packet(0x10, [...str('MQTT'), 4, 2, 0, 60, ...str(`hs${randomId().slice(0, 18)}`)]);
    ws.onmessage = (e) => this.read(new Uint8Array(e.data));
    return ws;
  }

  packet(head, body) {
    if (this.ws?.readyState !== 1) return;
    const size = [];
    let n = body.length;
    do { size.push((n % 128) | (n > 127 ? 128 : 0)); n = Math.floor(n / 128); } while (n);
    this.ws.send(new Uint8Array([head, ...size, ...body]));
  }

  read(bytes) {
    const all = new Uint8Array(this.rest.length + bytes.length);
    all.set(this.rest);
    all.set(bytes, this.rest.length);
    let at = 0;
    while (at + 1 < all.length) {
      let size = 0, i = at + 1, shift = 1, more = true;
      while (more && i < all.length) { size += (all[i] & 127) * shift; shift *= 128; more = all[i++] > 127; }
      if (more || i + size > all.length) break;
      this.handle(all[at], all.subarray(i, i + size));
      at = i + size;
    }
    this.rest = all.slice(at);
  }

  handle(head, body) {
    const type = head >> 4;
    if (type === 2) {
      if (body[1] !== 0) this.ws.close();
      else this.packet(0x82, [0, 1, ...str(this.topic(this.me)), 0]);
    } else if (type === 9) {
      if (body[2] > 2) this.ws.close();
      else this.ready();
    } else if (type === 3) {
      const skip = 2 + body[0] * 256 + body[1] + ((head >> 1) & 3 ? 2 : 0);
      this.onText(dec.decode(body.subarray(skip)));
    }
  }

  send(to, text) { this.packet(0x30, [...str(this.topic(to)), ...enc.encode(text)]); }
  ping() { this.packet(0xc0, []); }
}
const str = (s) => { const b = enc.encode(s); return [b.length >> 8, b.length & 255, ...b]; };

// The public PeerJS server passes messages between ids.
class PeerRelay extends Relay {
  every = 5000;

  name(who) { return `partygames-${this.room}-${who}`; }

  dial() {
    this.token ||= randomId();
    const ws = new WebSocket(`${this.url}?key=peerjs&id=${this.name(this.me)}&token=${this.token}&version=1.5.5`);
    ws.onmessage = (e) => {
      let m;
      try { m = JSON.parse(e.data); } catch { return; }
      if (m.type === 'OPEN') this.ready();
      else if (m.type === 'ID-TAKEN' || m.type === 'ERROR') ws.close();
      else if (m.type === 'OFFER' && typeof m.payload?.text === 'string') this.onText(m.payload.text);
    };
    return ws;
  }

  json(m) { if (this.ws?.readyState === 1) this.ws.send(JSON.stringify(m)); }
  send(to, text) { this.json({ type: 'OFFER', dst: this.name(to), payload: { text } }); }
  ping() { this.json({ type: 'HEARTBEAT' }); }
}

const openRelays = (room, me, onText, onChange) => RELAYS.map((u) => {
  const [kind, url] = u.split(/\+(.*)/s);
  const relay = new (kind === 'mqtt' ? MqttRelay : PeerRelay)(url, room, me, (t) => onText(t, relay), onChange);
  return relay;
});

// ---- WebRTC ----

// Send one complete description instead of a trickle, to go easy on the relays.
function gathered(pc) {
  return new Promise((done) => {
    if (pc.iceGatheringState === 'complete') return done();
    pc.addEventListener('icegatheringstatechange', () => pc.iceGatheringState === 'complete' && done());
    setTimeout(done, 2500);
  });
}

class Conn {
  constructor(pc, channel) {
    this.pc = pc;
    this.channel = channel;
    this.heard = Date.now();
  }
  get open() { return this.channel?.readyState === 'open'; }
  send(msg) { if (this.open) try { this.channel.send(JSON.stringify(msg)); } catch { /* closing */ } }
  close() { this.pc.close(); }
}

const MAX_MESSAGE = 40000; // a full drawing is the largest thing a player sends

export class HostLink {
  // on: { message(conn, msg), closed(conn), relays(up, total) }
  constructor(game, code, on) {
    this.game = game;
    this.on = on;
    this.conns = new Set();
    this.answers = new Map();
    this.relays = [];
    this.busy = 0;
    this.line = [];
    this.begin(code);
  }

  async begin(code) {
    this.room = await roomFrom(this.game, code);
    if (this.ended) return;
    const report = () => !this.ended && this.on.relays(this.relays.filter((r) => r.up).length, this.relays.length);
    this.relays = openRelays(this.room.id, 'host', (t, relay) => this.hello(t, relay), report);
    this.sweep = setInterval(() => {
      for (const c of this.conns) if (Date.now() - c.heard > 16000) this.lose(c);
    }, 3000);
  }

  async hello(text, relay) {
    let m;
    try { m = await this.room.open(text); } catch { return; }
    if (!/^[a-f0-9]{24}$/.test(m.cid) || typeof m.sdp !== 'string') return;
    // The same hello arrives through several relays, so answer it once and repeat the answer.
    if (!this.answers.has(m.cid)) {
      if (this.answers.size > 400) return;
      this.answers.set(m.cid, this.queue(() => this.answer(m.sdp)));
      setTimeout(() => this.answers.delete(m.cid), 60000);
    }
    const sdp = await this.answers.get(m.cid).catch(() => null);
    if (sdp && !this.ended) relay.send(m.cid, await this.room.seal({ sdp }));
  }

  // A hundred phones may join together. Set up a dozen at a time.
  async queue(job) {
    if (this.busy >= 12) await new Promise((go) => this.line.push(go));
    this.busy++;
    try { return await job(); } finally { this.busy--; this.line.shift()?.(); }
  }

  async answer(sdp) {
    const pc = new RTCPeerConnection({ iceServers: ICE });
    const conn = new Conn(pc, null);
    const tooSlow = setTimeout(() => { if (!conn.open) pc.close(); }, 40000);
    pc.ondatachannel = ({ channel }) => {
      if (conn.channel) return;
      conn.channel = channel;
      const up = () => { clearTimeout(tooSlow); conn.heard = Date.now(); this.conns.add(conn); };
      if (channel.readyState === 'open') up(); else channel.onopen = up;
      channel.onclose = () => this.lose(conn);
      channel.onmessage = ({ data }) => {
        conn.heard = Date.now();
        if (typeof data !== 'string' || data.length > MAX_MESSAGE) return;
        let msg;
        try { msg = JSON.parse(data); } catch { return; }
        if (!msg || typeof msg !== 'object') return;
        if (msg.t === 'ping') conn.send({ t: 'pong' });
        else this.on.message(conn, msg);
      };
    };
    pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed') this.lose(conn); };
    try {
      await pc.setRemoteDescription({ type: 'offer', sdp });
      await pc.setLocalDescription();
      await gathered(pc);
      return pc.localDescription.sdp;
    } catch (e) { clearTimeout(tooSlow); pc.close(); throw e; }
  }

  lose(conn) {
    conn.close();
    if (this.conns.delete(conn)) this.on.closed(conn);
  }

  sendAll(msg) { for (const c of this.conns) if (c.pid) c.send(msg); }

  async end() {
    this.ended = true;
    clearInterval(this.sweep);
    this.relays.forEach((r) => r.close());
    await wait(300); // let the last message leave
    for (const c of this.conns) c.close();
    this.conns.clear();
  }
}

export class PlayerLink {
  // on: { open(), message(msg), lost(), failed(reason) }; reason is 'offline', 'nohost' or 'blocked'
  constructor(game, code, on) {
    this.game = game;
    this.on = on;
    this.begin(code);
  }

  async begin(code) {
    const cid = randomId();
    const pc = new RTCPeerConnection({ iceServers: ICE });
    const conn = new Conn(pc, pc.createDataChannel('game'));
    this.conn = conn;
    let answered = false;
    let everUp = false;
    let relays = [];
    let offer;
    const finish = () => { clearInterval(again); clearTimeout(limit); relays.forEach((r) => r.close()); relays = []; };
    const fail = (reason) => { if (this.done) return; this.done = true; finish(); conn.close(); this.on.failed(reason); };
    const post = () => { if (offer && !answered) relays.forEach((r) => { if (r.up) { r.sent = true; r.send('host', offer); } }); };
    const again = setInterval(post, 5000);
    let limit = setTimeout(() => fail(everUp ? 'nohost' : 'offline'), 22000);
    this.stop = () => { this.done = true; finish(); clearInterval(this.beat); conn.close(); };

    conn.channel.onopen = () => {
      if (this.done) return;
      finish();
      this.opened = true;
      conn.heard = Date.now();
      this.beat = setInterval(() => {
        if (Date.now() - conn.heard > 12000) this.lost(); else conn.send({ t: 'ping' });
      }, 4000);
      this.on.open();
    };
    conn.channel.onclose = () => this.lost();
    conn.channel.onmessage = ({ data }) => {
      conn.heard = Date.now();
      const msg = JSON.parse(data);
      if (msg.t !== 'pong') this.on.message(msg);
    };
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'failed') { if (this.opened) this.lost(); else fail('blocked'); }
    };

    try {
      const room = await roomFrom(this.game, code);
      if (this.done) return;
      relays = openRelays(room.id, cid, async (text) => {
        let m;
        try { m = await room.open(text); } catch { return; }
        if (answered || this.done || typeof m.sdp !== 'string') return;
        answered = true;
        clearTimeout(limit);
        limit = setTimeout(() => fail('blocked'), 20000);
        pc.setRemoteDescription({ type: 'answer', sdp: m.sdp }).catch(() => fail('blocked'));
      }, () => {
        if (relays.some((r) => r.up)) everUp = true;
        // Send at once on a relay that has just come up.
        if (offer && !answered) relays.forEach((r) => { if (r.up && !r.sent) { r.sent = true; r.send('host', offer); } });
      });
      await pc.setLocalDescription();
      await gathered(pc);
      offer = await room.seal({ cid, sdp: pc.localDescription.sdp });
      if (this.done) return;
      post();
    } catch { fail('offline'); }
  }

  send(msg) { this.conn?.send(msg); }

  lost() {
    if (this.done || !this.opened) return;
    this.stop();
    this.on.lost();
  }

  // After the phone wakes up, find out quickly whether the connection survived.
  check() {
    if (!this.opened || this.done) return;
    this.conn.heard = Math.min(this.conn.heard, Date.now() - 1);
    const asked = Date.now();
    this.conn.send({ t: 'ping' });
    setTimeout(() => { if (!this.done && this.conn.heard < asked) this.lost(); }, 3500);
  }
}

// Many routers block the lookup that turns a browser's private ".local" name into an
// address. Browsers use the plain wifi address instead once the microphone is allowed.
export async function useWifiAddress() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const keep = !window.chrome; // Safari and Firefox only do it while the microphone is on
  for (const track of stream.getTracks()) { if (keep) track.enabled = false; else track.stop(); }
  return stream;
}
