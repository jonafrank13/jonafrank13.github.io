// How each game works: what to do as a player, and what to do as the host.
export const HELP = {
  housie: {
    aim: 'Be the first to fill a line, the corners or the whole ticket.',
    play: ['You get a ticket with 15 numbers.', 'When a number is called, find it on your ticket and tap it.', 'When you’ve marked everything a prize needs, tap that prize to claim it. The game checks your ticket.', 'Be quick. Once a prize is won, nobody else can claim it after the next call.'],
    host: ['Choose the tickets and prizes, then start the round.', 'Press “Call next number”, or let it call every few seconds. The voice reads each number aloud.', 'Claims are checked for you, so you don’t need to check any ticket.', 'If someone joins late, press “Give tickets” next to their name.'],
  },
  quiz: {
    aim: 'Score the most points by answering fast and right.',
    play: ['A question appears with up to four answers.', 'Tap one. You can’t change it.', 'A right answer scores 500 to 1000 points, and faster is better. A wrong one scores nothing.'],
    host: ['Pick a topic, or choose “My own questions” and paste yours in.', 'Questions move on by themselves. Set “Next question” to “When I press Next” to talk between them.', 'With a TV or laptop, set “This device” to only show the screen.'],
  },
  'draw-and-guess': {
    aim: 'Draw so that others can guess, and guess before everyone else.',
    play: ['On your turn, choose a word and draw it. No letters or numbers.', 'On other turns, watch the drawing and type your guess. Guess as often as you like.', 'Faster guesses score more, and the artist scores for everyone who gets it.'],
    host: ['Choose how long each drawing lasts, or add your own words.', 'If someone is stuck or away, press “Skip this turn”.'],
  },
  'picture-code': {
    aim: 'Crack the secret number hidden in a crowded picture.',
    play: ['Under the picture is a row of boxes, each with a small picture on top.', 'Count how many of that thing are in the big picture, and type the number in its box. If there are none, type 0.', 'Tap things in the picture to tick them off as you count.', 'Press “Try this code”. You’re told how many boxes are right, and you can try again. Faster is better.'],
    host: ['Choose who sets the code: the game, you, or each player in turn. A code of 4 0 7 means four of the first thing, none of the second and seven of the third.', 'Set “Distractions” to make the picture calmer or wilder.', 'If everyone is stuck, press “Give everyone one box”.'],
  },
  'sketch-whispers': {
    aim: 'There’s no winner. Laugh at how each story changes.',
    play: ['Write a silly sentence.', 'You get someone else’s sentence. Draw it.', 'Then you get someone’s drawing. Describe what you think it is.', 'It keeps going round. At the end, everyone watches each story unfold.'],
    host: ['If someone is slow, press “Move on without the rest”.', 'At the end, you turn the pages. Read them aloud.'],
  },
  'name-place-animal-thing': {
    aim: 'Fill every category with words that start with the same letter.',
    play: ['A letter appears. Write one answer for each category, all starting with that letter.', 'Press “I’m done” when you finish. The others may then have only 10 seconds left.', 'An answer nobody else wrote scores 10. A shared answer scores 5. A wrong one scores 0.'],
    host: ['Tick the categories you want, or type your own.', 'After each letter, go through the answers together. Answers with the wrong first letter are already crossed out.', 'Tap an answer to cross it out or bring it back. You have the final word.'],
  },
  'scavenger-hunt': {
    aim: 'Find it, photograph it, and win over the host.',
    play: ['Your phone shows something to find in the house.', 'Find it, press “Take a photo”, and use the photo. You can take a better one until time is up.', 'The host picks the winner. That could be the fastest, the funniest or the best, so make it count.'],
    host: ['You run the hunt and don’t play. Use the game’s list, or write your own to suit the place.', 'Photos appear on your screen in the order they arrive. Press “This one wins” whenever you like, even before time is up.', 'The winning photo goes to everyone’s phone. The others stay on your device and are deleted as the hunt moves on.'],
  },
  'memory-game': {
    aim: 'Remember as many things from the picture as you can.',
    play: ['You see a picture full of things for a short time.', 'When it disappears, type each thing you remember and press “Add”. Small spelling mistakes are fine.', 'Each thing that really was there scores a point. Wrong answers cost nothing.'],
    host: ['Use the ready pictures, or choose “My own pictures” and add photos. A tray of things from your kitchen works well.', 'If you list what’s in your photo, answers are checked for you.', 'After each picture, look through the answers and tap any that were marked wrongly. Then show the scores.'],
  },
  crossword: {
    aim: 'Finish the crossword correctly before anyone else.',
    play: ['Tap a square, read the clue below the grid, and type the word.', 'Tap the same square again to switch between across and down.', 'When every square is full, press “I’m done”. The host sees when you finished and whether it’s right.'],
    host: ['You don’t play. Choose the number of words, or write your own words and clues.', 'Players appear in the order they finish, and the game shows if they have anything wrong.', 'Press “Winner” for the first correct one. Press “Send back” if something is wrong, so they can fix it.', 'If nobody is getting anywhere, press “Give everyone a letter”.'],
  },
  mafia: {
    aim: 'The town wins by voting out all the Mafia. The Mafia win when they can no longer be outvoted.',
    play: ['Look at your card in secret. You’re one of four characters.', '<b>Mafia</b> choose someone to take out each night. The <b>Doctor</b> saves one person. The <b>Detective</b> checks if one person is Mafia. <b>Villagers</b> have no power except their vote.', 'At night, stay quiet and choose someone on your phone. Everyone taps, so nobody can tell who’s who.', 'In the morning you find out who is gone. Talk about who seems suspicious, then vote. Whoever gets the most votes is out.', 'You can lie about who you are. Never show your card. If you’re out, stay silent.'],
    host: ['The phones run the game, so you can play too. Your card is hidden until you tap it.', 'Read out what happened each morning, let everyone talk, then press “Start the vote”.', 'For a first game, use one Mafia and 5 to 8 players.'],
  },
  'odd-word-out': {
    aim: 'Find the person whose secret word is different, or hide it if it’s you.',
    play: ['Tap to see your secret word. Nobody is told if theirs is the odd one.', 'Take turns to say one thing about your word. Don’t say the word, and don’t make it too obvious.', 'Then vote for the person you think has a different word.', 'You score for spotting them. The odd one scores more for getting away with it.'],
    host: ['Your screen shows the order for speaking. Start the vote when everyone has spoken.', 'For a harder game, set “The odd one gets” to “No word at all”.'],
  },
  'most-likely-to': {
    aim: 'Find out what the room thinks of you.',
    play: ['Read the question and tap the person who fits best.', 'Votes are secret. Only the totals are shown.', 'You collect a point for every vote you get, whether you like it or not.'],
    host: ['Results show when everyone has voted. Press “Count the votes now” if someone is slow.', 'Let people tell the story before you press “Next question”.'],
  },
  'dumb-charades': {
    aim: 'Act out as many titles as you can for your team.',
    play: ['The game makes two teams. One person from your team acts at a time.', 'If it’s you, a title appears on your phone. Act it out without speaking, making sounds or pointing at letters.', 'Press “They got it” when your team says it, or “Pass” to skip.', 'The other team watches for cheating.'],
    host: ['Choose the kind of titles and how long each turn lasts.', 'The actor presses “Show my first title” when they’re standing where their team can see them.'],
  },
};

const list = (title, items) => `<h3>${title}</h3><ol>${items.map((t) => `<li>${t}</li>`).join('')}</ol>`;

// who is 'host', 'player', or '' on the home screen, where both parts are useful.
export function openHelp(id, title, who) {
  const h = HELP[id];
  document.getElementById('help')?.remove();
  const box = document.createElement('dialog');
  box.id = 'help';
  box.setAttribute('aria-labelledby', 'help-title');
  const join = who ? [] : ['Join with the host’s QR code, link or game code. Then wait for the host to start.'];
  const start = who === 'player' ? [] : ['Share the QR code, and keep this page open during the game. If it closes, open it again and the game carries on.'];
  const play = list(who === 'host' ? 'What players do' : 'How to play', [...join, ...h.play]);
  const host = list(who === 'host' ? 'What you do' : 'If you’re the host', [...start, ...h.host]);
  box.innerHTML = `<h2 id="help-title">${title}</h2><p>${h.aim}</p>${who === 'host' ? host + play : who ? play : play + host}<button class="btn main big" autofocus>Got it</button>`;
  box.onclick = (e) => { if (e.target === box || e.target.closest('button')) box.close(); };
  box.onclose = () => box.remove();
  document.body.append(box);
  box.showModal();
  box.scrollTop = 0;
}
