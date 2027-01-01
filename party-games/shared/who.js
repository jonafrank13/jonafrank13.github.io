// Who has joined. The host sends everyone this list, and only when it changes.
// It holds names and nothing else: a player's id lets someone take their seat, so ids stay with the host.
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// players is a list of { name, host, online }
export const whoList = (players) => players.map((p) => ({ name: p.name, ...(p.host && { host: true }), ...(!p.online && { away: true }) }));

export function whoCount(list) {
  const n = list.filter((p) => !p.away).length;
  return `${n} player${n === 1 ? '' : 's'}`;
}

// me is the name of whoever is looking. Names are unique within a game.
export function whoHTML(list, me) {
  const tag = (p) => [p.name === me && 'you', p.host && p.name !== 'Host' && 'host', p.away && 'away'].filter(Boolean).join(', ');
  const sorted = [...list].sort((a, b) => Boolean(a.away) - Boolean(b.away));
  return `<h2>${whoCount(list)} joined</h2><ul class="who">${sorted.map((p) => `<li class="${p.away ? 'off' : ''}">${esc(p.name)}${tag(p) ? ` <small>(${tag(p)})</small>` : ''}</li>`).join('')}</ul>`;
}
