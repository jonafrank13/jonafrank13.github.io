# Party games

**Play:** https://jonafrank13.github.io/party-games/

Games for a group in one room, played on everyone's own phone.

| Game | Players | How it plays |
| --- | --- | --- |
| [Housie](housie/README.md) | 1 to 100 | One person calls numbers, everyone marks tickets and claims prizes. |
| Quiz | 1 to 100 | The same question on every phone. Right answers score, faster ones score more. Takes your own questions. |
| Odd word out | 3 to 24 | Everyone has the same secret word except one or two people. Describe it, then vote. |
| Most likely to | 3 to 30 | A secret vote on who in the room is most likely to do something. |
| Dumb charades | 4 to 40 | Two teams. Titles show on the actor's phone. |

One browser hosts and the others connect straight to it. There is no game server. Joining needs the internet: see "How devices connect" in [housie's README](housie/README.md).

## Files
- `shared/net.js`: connections between devices, used by every game
- `shared/room.js` and `shared/room.css`: home screen, lobby, reconnecting, timer and styles for every game except housie, which has its own screens
- `shared/util.js`: random choices and game codes
- `fonts/`: Modak and Mukta, by Ek Type (SIL Open Font License)

## Adding a game
1. Copy a small game such as `most-likely-to/`. Its `game.js` holds the rules and screens. The comment at the top of `shared/room.js` lists what a game provides.
2. Give it a colour theme at the top of `shared/room.css`.
3. Add an `<li>` to `index.html`.
4. Send only what each player may see from `view()`. Anyone can read what reaches their phone.

Questions, words and titles are plain lists: `quiz/questions.js`, `odd-word-out/words.js`, `most-likely-to/prompts.js` and `dumb-charades/titles.js`.
