// Screenshot staging behind ?shot=cover|harbour|observatory|win. Each scene
// plays the real rules forward to a fixed, honest mid-game moment: markers on
// the differences already found, several still hiding, the counter showing
// how many remain. The clock is frozen so the frame is identical every time.

import { SCREEN } from './game.js';

function settle(game, secondsLeft, message) {
  const st = game.state;
  st.timeLeft = secondsLeft;
  st.clock = 30;
  for (const id of st.found) st.lastFoundAt.set(id, st.clock - 5);
  st.message = message;
  st.messageUntil = st.clock + 60;
}

function find(game, ids) {
  const diffs = game.level().diffs;
  for (const id of ids) {
    const diff = diffs.find((d) => d.id === id);
    if (diff) game.tap(diff.x, diff.y);
  }
}

export function stageShot(name, game) {
  const st = game.state;
  if (name === 'harbour') {
    game.startGame();
    game.startLevel(1);
    find(game, ['gull', 'emblem', 'flag']);
    settle(game, 96, 'Found — the pier flag changed colour');
    return true;
  }
  if (name === 'observatory') {
    game.startGame();
    game.startLevel(3);
    find(game, ['comet', 'pinestar', 'scarf']);
    st.hintsLeft = 3;
    st.hintId = 'slit';
    settle(game, 121, 'Hint — something changed over there');
    st.hintUntil = st.clock + 60;
    return true;
  }
  if (name === 'win') {
    game.startGame();
    for (let i = 0; i < 6; i += 1) {
      if (i > 0) game.nextLevel();
      st.timeLeft = 38 + i * 9;
      st.totalTime += game.level().seconds - st.timeLeft;
      find(game, game.level().diffs.map((d) => d.id));
    }
    st.screen = SCREEN.WIN;
    settle(game, 0, '');
    return true;
  }
  // Cover: the Lantern Market, two found and four still hiding.
  game.startGame();
  find(game, ['window', 'awning']);
  settle(game, 118, 'Found — the middle awning changed colour');
  return true;
}
