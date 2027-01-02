// Writes <game>/how-to-play/index.html for every game.
// Run from anywhere: node party-games/tools/build-guides.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { HELP } from '../shared/help.js';
import { GUIDES } from './guides.mjs';
import { CSP } from './csp.mjs';

const SITE = 'https://jonafrank.in/party-games/';
const li = (items) => items.map((t) => `<li>${t}</li>`).join('\n      ');
const section = ([title, text, pairs, example]) => `<section>
    <h2>${title}</h2>${(text || []).map((t) => `\n    <p>${t}</p>`).join('')}${example ? `\n    <pre>${example}</pre>` : ''}${pairs ? `\n    <dl>\n      ${pairs.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('\n      ')}\n    </dl>` : ''}
  </section>`;

for (const g of GUIDES) {
  const help = HELP[g.id];
  const name = g.also ? `${g.title.toLowerCase()} (${g.also})` : g.title.toLowerCase().replace('mafia', 'Mafia');
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>How to play ${name}</title>
<meta name="description" content="${g.summary}">
<meta name="theme-color" content="#F5B82E">
<link rel="canonical" href="${SITE}${g.id}/how-to-play/">
<meta property="og:title" content="How to play ${name}">
<meta property="og:description" content="${g.summary}">
<link rel="icon" href="../icon.svg" type="image/svg+xml">
<link rel="preload" href="../../fonts/modak-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="../../style.css">
<link rel="stylesheet" href="../../guide.css">
<script defer src="../../shared/count.js"></script>
</head>
<body>
<!-- Made by tools/build-guides.mjs. Edit tools/guides.mjs or shared/help.js, then run it again. -->
<div class="bunting" aria-hidden="true"></div>
<main class="guide">
  <p class="up"><a href="../../">All party games</a></p>
  <header class="top ${g.tile}">
    <div>
      <h1>How to play ${name}</h1>
      <p>${help.aim}</p>
      <p class="facts">${g.players}</p>
      <a class="go" href="../">Play ${g.title.toLowerCase().replace('mafia', 'Mafia')}</a>
    </div>
    <img src="../preview.png" width="300" height="600" alt="A player’s phone during a game of ${g.title.toLowerCase().replace('mafia', 'Mafia')}">
  </header>
  <p class="intro">${g.intro}</p>
  <section>
    <h2>What you need</h2>
    <ul>
      ${li(g.need)}
    </ul>
  </section>
  <section>
    <h2>Playing</h2>
    <ol>
      ${li(['Join with the host’s QR code, link or five-letter game code, and wait for the host to start.', ...help.play])}
    </ol>
  </section>
  <section>
    <h2>Hosting</h2>
    <ol>
      ${li(['Open the game, press “Host a new game”, and share the QR code. You can also send the link on WhatsApp.', ...help.host])}
    </ol>
    <p>Keep the host’s page open while you play. If it closes, open it again and the game carries on.</p>
  </section>
  ${g.sections.map(section).join('\n  ')}
  <section>
    <h2>Tips</h2>
    <ul>
      ${li(g.tips)}
    </ul>
  </section>
  <section>
    <h2>Questions</h2>
    ${[...g.faq, ['Do we need the internet?', 'Yes, to open the page and to join. After that, the phones talk directly to the host’s device, so it works best when everyone is on the same wifi.']].map(([q, a]) => `<h3>${q}</h3>\n    <p>${a}</p>`).join('\n    ')}
  </section>
  <nav class="rest" aria-label="Other games">
    <h2>How to play the others</h2>
    <ul>
      ${GUIDES.filter((o) => o !== g).map((o) => `<li><a href="../../${o.id}/how-to-play/">${o.title}</a></li>`).join('\n      ')}
    </ul>
  </nav>
</main>
<footer><span>Made by <a href="/">Jona Frank</a></span> <a href="../../privacy/">Privacy</a></footer>
</body>
</html>
`;
  mkdirSync(new URL(`../${g.id}/how-to-play/`, import.meta.url), { recursive: true });
  writeFileSync(new URL(`../${g.id}/how-to-play/index.html`, import.meta.url), html);
}
console.log(`${GUIDES.length} pages written.`);
