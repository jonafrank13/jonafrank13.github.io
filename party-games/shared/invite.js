import qrcode from './vendor/qrcode.mjs';
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const words = ({ title, code, url }) => `Join my ${title} game. Open this link, or enter the code ${code}: ${url}`;

// Three ways to invite people. a is { title, code, url }.
export const inviteHTML = (a) => `<div class="row invite"><button class="btn" data-act="share-qr">Share QR picture</button><a class="btn" href="https://wa.me/?text=${encodeURIComponent(words(a))}" target="_blank" rel="noopener">Send on WhatsApp</a><button class="btn" data-act="copy-link">Copy link</button></div>`;

export function qrSVG(url) {
  const q = qrcode(0, 'M');
  q.addData(url);
  q.make();
  return q.createSvgTag({ scalable: true, margin: 0 });
}

// A picture to post in a chat: the game's name, the QR code, the code in letters and the link.
export async function invitePicture({ title, code, url }) {
  const style = getComputedStyle(document.body);
  await Promise.all(['110px Modak', '600 44px Mukta', '800 150px Mukta'].map((f) => document.fonts.load(f))).catch(() => {});
  const c = document.createElement('canvas');
  c.width = 1080;
  c.height = 1440;
  const g = c.getContext('2d');
  g.fillStyle = style.backgroundColor;
  g.fillRect(0, 0, 1080, 1440);
  g.fillStyle = style.color;
  g.textAlign = 'center';
  const line = (text, y, font, size, most = 960) => { do g.font = font.replace('#', size--); while (g.measureText(text).width > most); g.fillText(text, 540, y); };
  line(title, 170, '#px Modak, Mukta, sans-serif', 130);
  line('Scan to join', 262, '600 #px Mukta, sans-serif', 50);
  g.fillStyle = '#fff';
  g.beginPath();
  g.roundRect(190, 310, 700, 700, 24);
  g.fill();
  const q = qrcode(0, 'M');
  q.addData(url);
  q.make();
  const n = q.getModuleCount();
  const size = Math.floor(600 / n);
  const from = [540 - (size * n) / 2, 660 - (size * n) / 2].map(Math.round);
  g.fillStyle = '#000';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) g.fillRect(from[0] + x * size, from[1] + y * size, size, size);
  g.fillStyle = style.color;
  line('or enter this code', 1100, '600 #px Mukta, sans-serif', 46);
  line([...code].join(' '), 1240, '800 #px Mukta, sans-serif', 150);
  line(url.replace(/^https?:\/\//, '').replace(/#.*/, ''), 1350, '600 #px Mukta, sans-serif', 42, 1000);
  const blob = await new Promise((done) => c.toBlob(done, 'image/png'));
  return new File([blob], `${title.toLowerCase().replace(/[^a-z]+/g, '-')}-${code}.png`, { type: 'image/png' });
}

// Returns true when it has dealt with the button.
export async function invite(name, a, toast) {
  if (name === 'copy-link') {
    try { await navigator.clipboard.writeText(a.url); toast('Link copied.'); } catch { toast(`Copy this link: ${a.url}`); }
    return true;
  }
  if (name !== 'share-qr') return false;
  const file = await invitePicture(a);
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: a.title, text: words(a) }); return true; } catch (err) { if (err.name === 'AbortError') return true; }
  }
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  toast('QR picture saved. Send it in any chat.');
  return true;
}
