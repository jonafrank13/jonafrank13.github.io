# Housie

**Play it:** https://jonafrank13.github.io/party-games/housie/

Housie (tambola) for a room full of people. One person hosts and calls the numbers. Up to 100 others play on their own phones, on the same wifi. There is no game server and no account.

## How a game runs
1. The host opens the page and presses **Host a new game**. A laptop is best for a big group.
2. Players scan the QR code, or open the page and type the five-letter code.
3. The host starts the round, then calls numbers one by one or automatically.
4. Players mark their tickets and tap a prize to claim it. The host's browser checks each claim.

The host's browser holds the whole game: tickets, called numbers and winners. If the host's page reloads, the game carries on from the same point and players reconnect by themselves.

## How devices connect
Game messages travel directly between each player's browser and the host's browser (WebRTC data channels).

Browsers can't find each other without some help, so when a player joins, a short encrypted hello goes through public relays: the PeerJS cloud server and three public MQTT test brokers (EMQX, HiveMQ and Mosquitto). Any one of them is enough. So **joining and reconnecting need the internet**. A game that is already connected doesn't. The hello holds only connection details, encrypted with a key made from the game code.

If a player can't connect:
- Use the same wifi as the host, with no VPN. Guest wifi often stops devices from reaching each other.
- On the host's screen, open **A player can't connect** and allow the microphone. This lets the browser share its real wifi address, which helps on routers that block local name lookups. Nothing is recorded.

## Files
| File | What it does |
| --- | --- |
| `game.js` | Tickets, prizes, claims and rounds |
| `../shared/net.js` | Relays and direct connections |
| `app.js` | Screens for the host and players |
| `calls.js` | What the caller says for each number |
| `../shared/vendor/qrcode.mjs` | QR codes, by Kazuhiko Arase (MIT) |
| `../fonts/` | Modak and Mukta, by Ek Type (SIL Open Font License) |

Plain HTML, CSS and JavaScript with no build step.
