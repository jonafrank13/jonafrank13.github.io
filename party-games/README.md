# Party games

**Play:** https://jonafrank.in/party-games/

Games for a group in one room, played on everyone's own phone.

| Game | Players | How it plays |
| --- | --- | --- |
| [Housie](housie/README.md) | 1 to 100 | One person calls numbers, everyone marks tickets and claims prizes. |
| Quiz | 1 to 100 | The same question on every phone. Right answers score, faster ones score more. Takes your own questions. |
| Draw and guess | 2 to 40 | One person draws a secret word, the others type guesses. Takes your own words. |
| Picture code | 2 to 100 | Count each thing in a crowded picture. The counts, in order, are the secret number. The game, the host or the players set it. |
| Mafia | 4 to 30 | Mafia, Doctor, Detective and Villagers. The phones run the nights and the votes. |
| Name, place, animal, thing | 2 to 40 | One letter, a word for each category. The host chooses categories and has the final say. |
| Scavenger hunt | 2 to 30, and a host | Players photograph what they find, and the host picks the winner. |
| Memory game | 1 to 50 | Look at a picture, then write down what was in it. Takes the host's own photos. |
| Crossword | 2 to 100, and a host | The same easy crossword for everyone. The host marks the first right one as the winner. Takes your own words. |
| Sketch whispers | 3 to 16 | Write a sentence, draw the next person's, describe the next drawing, and watch the stories unfold. |
| Odd word out | 3 to 24 | Everyone has the same secret word except one or two people. Describe it, then vote. |
| Most likely to | 3 to 30 | A secret vote on who in the room is most likely to do something. |
| Dumb charades | 4 to 40 | Two teams. Titles show on the actor's phone. |

One browser hosts and the others connect straight to it. There is no game server. Joining needs the internet: see "How devices connect" in [housie's README](housie/README.md).

## Files
- `shared/net.js`: connections between devices, used by every game
- `shared/room.js` and `shared/room.css`: home screen, lobby, reconnecting, timer and styles for every game except housie, which has its own screens
- `shared/draw.js`: the drawing pad
- `shared/pics.js`: photos, made smaller and sent in pieces, kept only in the host's browser
- `shared/scene.js`, `shared/things.js` and `shared/img/`: the crowded pictures, used by Picture code and the Memory game
- `shared/help.js`: the help text for every game
- `shared/invite.js`: the QR picture, WhatsApp link and copied link
- `shared/who.js`: the list of who has joined, shown to everyone
- `shared/util.js`: random choices and game codes
- `shared/count.js`: visitor counting with Cloudflare Web Analytics, on party games pages only
- `tip.js`: the UPI tip box on the games page
- `tools/`: writes the how-to-play pages. Not part of the website.
- `fonts/`: Modak and Mukta, by Ek Type (SIL Open Font License)

## Adding a game
1. Copy a small game such as `most-likely-to/`. Its `game.js` holds the rules and screens. The comment at the top of `shared/room.js` lists what a game provides.
2. Give it a colour theme at the top of `shared/room.css`.
3. Add its help to `shared/help.js` and its guide to `tools/guides.mjs`, then run `node party-games/tools/build-guides.mjs`. Copy the `<head>` and footer of another game, so that the page has the same security line and links.
4. Add an `<li>` to `index.html`, and a link under “How to play”, with `preview.gif` (300 x 600) and a still `preview.png` in the game's folder.
5. Send only what each player may see from `view()`. Anyone can read what reaches their phone.

Questions, words and titles are plain lists: `quiz/questions.js`, `odd-word-out/words.js`, `most-likely-to/prompts.js`, `dumb-charades/titles.js`, `draw-and-guess/words.js`, `sketch-whispers/ideas.js`, `name-place-animal-thing/game.js`, `scavenger-hunt/quests.js` and `crossword/words.js`.

`shared/img/` and `mafia/img/` are from Noto Emoji by Google (Apache License 2.0).
