// Mirror Market rules, kept free of the DOM so a headless test can play a
// whole game: six paired pictures, find every difference before the clock
// runs out. A wrong tap costs points and seconds; hints are a small pool
// that refills a little each level; streaks pay a bonus.

import { LEVELS } from './scenes.js';
import { rng } from './art.js';

export const SCREEN = {
  TITLE: 'title',
  PLAY: 'play',
  LEVEL_DONE: 'level-done',
  TIME_UP: 'time-up',
  WIN: 'win',
};

export const RULES = {
  foundPoints: 100,
  streakStep: 15,
  mistakePoints: 50,
  mistakeSeconds: 5,
  hintPoints: 30,
  hintSeconds: 2.4,
  startHints: 4,
  hintsPerLevel: 1,
  maxHints: 6,
  timeBonusPerSecond: 2,
};

export function createGame(seed = 20261215) {
  const rand = rng(seed);
  const state = {
    screen: SCREEN.TITLE,
    levelIndex: 0,
    unlocked: 0,
    found: new Set(),
    score: 0,
    levelScore: 0,
    mistakes: 0,
    levelMistakes: 0,
    hintsLeft: RULES.startHints,
    hintsUsed: 0,
    streak: 0,
    bestStreak: 0,
    timeLeft: LEVELS[0].seconds,
    totalTime: 0,
    hintId: null,
    hintUntil: 0,
    clock: 0,
    message: '',
    messageUntil: 0,
    lastFoundAt: new Map(),
    wrongMarks: [],
    levelResults: [],
    events: [],
  };

  const level = () => LEVELS[state.levelIndex];
  const remaining = () => level().diffs.length - state.found.size;

  function say(text, seconds = 2.6) {
    state.message = text;
    state.messageUntil = state.clock + seconds;
  }

  function startLevel(index) {
    state.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    state.found = new Set();
    state.levelScore = 0;
    state.levelMistakes = 0;
    state.streak = 0;
    state.timeLeft = level().seconds;
    state.hintId = null;
    state.wrongMarks = [];
    state.lastFoundAt = new Map();
    state.screen = SCREEN.PLAY;
    say(`${level().name} — find ${level().diffs.length} differences`, 3);
    state.events.push({ type: 'level-start', level: state.levelIndex });
  }

  function startGame() {
    state.score = 0;
    state.mistakes = 0;
    state.hintsLeft = RULES.startHints;
    state.hintsUsed = 0;
    state.bestStreak = 0;
    state.totalTime = 0;
    state.levelResults = [];
    state.unlocked = Math.max(state.unlocked, 0);
    startLevel(0);
  }

  function finishLevel() {
    const bonus = Math.round(state.timeLeft) * RULES.timeBonusPerSecond;
    state.score += bonus;
    state.levelScore += bonus;
    state.levelResults[state.levelIndex] = {
      name: level().name,
      score: state.levelScore,
      mistakes: state.levelMistakes,
      secondsLeft: Math.round(state.timeLeft),
      bonus,
    };
    state.unlocked = Math.max(state.unlocked, Math.min(LEVELS.length - 1, state.levelIndex + 1));
    state.events.push({ type: 'level-done', level: state.levelIndex, bonus });
    if (state.levelIndex === LEVELS.length - 1) {
      state.screen = SCREEN.WIN;
      state.events.push({ type: 'win', score: state.score });
    } else {
      state.screen = SCREEN.LEVEL_DONE;
    }
  }

  /** A tap in stage coordinates (either panel; both share the same space). */
  function tap(x, y) {
    if (state.screen !== SCREEN.PLAY) return null;
    let best = null;
    let bestDist = Infinity;
    for (const diff of level().diffs) {
      if (state.found.has(diff.id)) continue;
      const d = Math.hypot(x - diff.x, y - diff.y);
      if (d <= diff.r && d < bestDist) {
        best = diff;
        bestDist = d;
      }
    }
    if (best) {
      state.found.add(best.id);
      state.streak += 1;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
      const points = RULES.foundPoints + (state.streak - 1) * RULES.streakStep;
      state.score += points;
      state.levelScore += points;
      state.lastFoundAt.set(best.id, state.clock);
      if (state.hintId === best.id) state.hintId = null;
      say(`Found — ${best.label}  +${points}`);
      state.events.push({ type: 'found', id: best.id, points, x: best.x, y: best.y });
      if (remaining() === 0) finishLevel();
      return { kind: 'found', diff: best, points };
    }
    state.mistakes += 1;
    state.levelMistakes += 1;
    state.streak = 0;
    state.score = Math.max(0, state.score - RULES.mistakePoints);
    state.levelScore -= RULES.mistakePoints;
    state.timeLeft = Math.max(0, state.timeLeft - RULES.mistakeSeconds);
    state.wrongMarks.push({ x, y, at: state.clock });
    say(`Not there — −${RULES.mistakePoints} points, −${RULES.mistakeSeconds}s`);
    state.events.push({ type: 'mistake', x, y });
    if (state.timeLeft <= 0) timeUp();
    return { kind: 'mistake' };
  }

  function timeUp() {
    state.screen = SCREEN.TIME_UP;
    state.events.push({ type: 'time-up', level: state.levelIndex, remaining: remaining() });
  }

  /** Spend a hint: one unfound difference pulses for a couple of seconds. */
  function hint() {
    if (state.screen !== SCREEN.PLAY) return null;
    if (state.hintsLeft <= 0) {
      say('No hints left — trust your eyes');
      return null;
    }
    const open = level().diffs.filter((d) => !state.found.has(d.id));
    if (open.length === 0) return null;
    const pick = open[Math.floor(rand() * open.length)];
    state.hintsLeft -= 1;
    state.hintsUsed += 1;
    state.score = Math.max(0, state.score - RULES.hintPoints);
    state.levelScore -= RULES.hintPoints;
    state.hintId = pick.id;
    state.hintUntil = state.clock + RULES.hintSeconds;
    say(`Hint — something changed over there  −${RULES.hintPoints}`);
    state.events.push({ type: 'hint', id: pick.id });
    return pick;
  }

  function nextLevel() {
    if (state.screen !== SCREEN.LEVEL_DONE) return;
    state.hintsLeft = Math.min(RULES.maxHints, state.hintsLeft + RULES.hintsPerLevel);
    startLevel(state.levelIndex + 1);
  }

  function retryLevel() {
    // Give back this level's points so a retry cannot farm score.
    state.score = Math.max(0, state.score - Math.max(0, state.levelScore));
    startLevel(state.levelIndex);
  }

  function tick(dt) {
    state.clock += dt;
    if (state.hintId && state.clock > state.hintUntil) state.hintId = null;
    state.wrongMarks = state.wrongMarks.filter((m) => state.clock - m.at < 0.9);
    if (state.screen === SCREEN.PLAY) {
      state.timeLeft -= dt;
      state.totalTime += dt;
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        timeUp();
      }
    }
  }

  function grade() {
    if (state.mistakes <= 3 && state.hintsUsed <= 3) return 'S';
    if (state.mistakes <= 8 && state.hintsUsed <= 6) return 'A';
    if (state.mistakes <= 16) return 'B';
    return 'C';
  }

  return {
    state,
    level,
    remaining,
    startGame,
    startLevel,
    tap,
    hint,
    nextLevel,
    retryLevel,
    tick,
    grade,
    drainEvents() {
      const out = state.events;
      state.events = [];
      return out;
    },
  };
}
