// Mirror Market — spot the difference across six illustrated places.
// Two near-identical pictures sit side by side; tap either one where they
// disagree. Markers, the mirrored cursor and hints always show on both.

import { createGame, SCREEN, RULES } from './game.js';
import { LEVELS } from './scenes.js';
import { STAGE_W, STAGE_H, rr, circle, ellipse } from './art.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const VIEW_W = 1280;
const VIEW_H = 720;
const PANEL_Y = 104;
const PANEL_X = [28, 672];

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const game = createGame(20261215);
const audio = createAudio();

let buttons = [];
let hover = null; // {side, x, y} in stage coordinates
let reticle = { side: 0, x: STAGE_W / 2, y: STAGE_H / 2, shown: false };
let particles = [];
let wrongFx = [];
let shakeUntil = 0;
let frozen = false;
let best = 0;

try {
  best = Number(localStorage.getItem('mirror-market-best') || 0) || 0;
  game.state.unlocked = Math.min(
    LEVELS.length - 1,
    Number(localStorage.getItem('mirror-market-unlocked') || 0) || 0,
  );
} catch {
  /* private mode: play without saving */
}

function saveProgress() {
  try {
    localStorage.setItem('mirror-market-unlocked', String(game.state.unlocked));
    if (game.state.score > best) {
      best = game.state.score;
      localStorage.setItem('mirror-market-best', String(best));
    }
  } catch {
    /* ignore */
  }
}

if (shotName) {
  frozen = stageShot(shotName, game);
  game.drainEvents();
}

function fmtTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function text(str, x, y, size, color, align = 'left', weight = 600) {
  ctx.font = `${weight} ${size}px "Segoe UI", system-ui, -apple-system, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function button(x, y, w, h, label, action, primary = false) {
  buttons.push({ x, y, w, h, label, action });
  rr(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = primary ? '#e8a33d' : 'rgba(255,255,255,0.1)';
  ctx.fill();
  ctx.strokeStyle = primary ? '#f6c56b' : 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(label, x + w / 2, y + h / 2 + 1, 16, primary ? '#3a2410' : '#f4ead8', 'center', 700);
}

function panelTransform(side) {
  return { ox: PANEL_X[side], oy: PANEL_Y };
}

function drawPanel(side) {
  const { ox, oy } = panelTransform(side);
  const level = game.level();
  ctx.save();
  rr(ctx, ox - 3, oy - 3, STAGE_W + 6, STAGE_H + 6, 14);
  ctx.fillStyle = '#f4ead8';
  ctx.fill();
  rr(ctx, ox, oy, STAGE_W, STAGE_H, 11);
  ctx.clip();
  ctx.translate(ox, oy);
  level.paint(ctx, (id) => side === 1 && level.diffs.some((d) => d.id === id));
  drawMarkers(side);
  ctx.restore();
  text(side === 0 ? 'ORIGINAL' : 'MIRROR', ox + 14, oy + 20, 13, 'rgba(255,255,255,0.92)', 'left', 800);
}

function markerRing(x, y, r, pop) {
  const scale = pop < 1 ? 1 + Math.sin(pop * Math.PI) * 0.35 : 1;
  const rad = r * scale;
  ctx.beginPath();
  ctx.arc(x, y, rad, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.95)';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, rad, 0, Math.PI * 2);
  ctx.strokeStyle = '#35c759';
  ctx.lineWidth = 3.5;
  ctx.stroke();
  const bx = x + rad * 0.72;
  const by = y - rad * 0.72;
  circle(ctx, bx, by, 11, '#35c759');
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx - 5, by);
  ctx.lineTo(bx - 1.5, by + 4);
  ctx.lineTo(bx + 5.5, by - 4.5);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.8;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function drawMarkers(side) {
  const st = game.state;
  const level = game.level();
  for (const diff of level.diffs) {
    if (st.found.has(diff.id)) {
      const at = st.lastFoundAt.get(diff.id) ?? st.clock - 10;
      const pop = Math.min(1, (st.clock - at) / 0.45);
      markerRing(diff.x, diff.y, Math.max(24, Math.min(42, diff.r * 0.74)), pop);
    } else if (st.hintId === diff.id) {
      const phase = (st.clock * 1.6) % 1;
      for (const grow of [0, 0.5]) {
        const p = (phase + grow) % 1;
        ctx.beginPath();
        ctx.arc(diff.x, diff.y, 18 + p * 34, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,209,102,${0.9 * (1 - p)})`;
        ctx.lineWidth = 4;
        ctx.stroke();
      }
      circle(ctx, diff.x, diff.y, 5, 'rgba(255,209,102,0.95)');
    }
  }
  for (const fx of wrongFx) {
    if (fx.side !== side) continue;
    const age = st.clock - fx.at;
    if (age > 0.9) continue;
    ctx.save();
    ctx.globalAlpha = 1 - age / 0.9;
    ctx.strokeStyle = '#ff4d4d';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    const r = 13 + age * 8;
    ctx.beginPath();
    ctx.moveTo(fx.x - r, fx.y - r);
    ctx.lineTo(fx.x + r, fx.y + r);
    ctx.moveTo(fx.x + r, fx.y - r);
    ctx.lineTo(fx.x - r, fx.y + r);
    ctx.stroke();
    ctx.restore();
  }
  for (const p of particles) {
    if (p.side !== side) continue;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    circle(ctx, p.x, p.y, p.r, p.color);
    ctx.restore();
  }
  // The mirrored cursor: wherever you point on one picture, its twin glows.
  if (hover && st.screen === SCREEN.PLAY) {
    ctx.beginPath();
    ctx.arc(hover.x, hover.y, side === hover.side ? 17 : 13, 0, Math.PI * 2);
    ctx.strokeStyle = side === hover.side ? 'rgba(255,255,255,0.95)' : 'rgba(255,209,102,0.85)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    circle(ctx, hover.x, hover.y, 2.5, 'rgba(255,255,255,0.95)');
  }
  if (reticle.shown && reticle.side === side && st.screen === SCREEN.PLAY) {
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(reticle.x, reticle.y, 20, 0, Math.PI * 2);
    ctx.stroke();
    for (const [dx, dy] of [[-28, 0], [28, 0], [0, -28], [0, 28]]) {
      ctx.beginPath();
      ctx.moveTo(reticle.x + dx * 0.75, reticle.y + dy * 0.75);
      ctx.lineTo(reticle.x + dx, reticle.y + dy);
      ctx.stroke();
    }
  }
}

function drawHud() {
  const st = game.state;
  const level = game.level();
  text('MIRROR MARKET', 28, 34, 21, '#f6c56b', 'left', 800);
  text(`Level ${st.levelIndex + 1} · ${level.name}`, 28, 62, 16, '#e9dfc9', 'left', 600);
  text(level.place, 28, 84, 13, 'rgba(233,223,201,0.65)', 'left', 500);

  // The remaining counter — the heart of the HUD.
  const left = game.remaining();
  const total = level.diffs.length;
  rr(ctx, 512, 14, 256, 66, 16);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(246,197,107,0.55)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(String(left), 596, 42, 40, '#ffd166', 'center', 800);
  text(left === 1 ? 'difference left' : 'differences left', 596, 68, 13.5, '#e9dfc9', 'center', 600);
  for (let i = 0; i < total; i += 1) {
    const px = 690 + (i - (total - 1) / 2) * 17;
    circle(ctx, px, 42, 6, i < st.found.size ? '#35c759' : 'rgba(255,255,255,0.22)');
  }
  text(`${st.found.size} found`, 690, 68, 13.5, '#e9dfc9', 'center', 600);

  const urgent = st.timeLeft <= 30 && st.screen === SCREEN.PLAY;
  const pulse = urgent ? 0.65 + 0.35 * Math.sin(st.clock * 7) : 1;
  ctx.save();
  ctx.globalAlpha = pulse;
  text(fmtTime(st.timeLeft), 852, 38, 32, urgent ? '#ff6b5e' : '#f4ead8', 'center', 800);
  ctx.restore();
  text('time', 852, 66, 13, 'rgba(233,223,201,0.7)', 'center', 600);
  text(st.score.toLocaleString('en-US'), 962, 38, 30, '#f4ead8', 'center', 800);
  text(st.streak >= 3 ? `score · streak ×${st.streak}` : 'score', 962, 66, 13, st.streak >= 3 ? '#ffd166' : 'rgba(233,223,201,0.7)', 'center', 600);

  if (st.screen === SCREEN.PLAY) {
    button(1046, 20, 128, 40, `Hint (${st.hintsLeft})`, () => doHint());
  }
  button(1186, 20, 66, 40, audio.muted ? 'Muted' : 'Sound', () => {
    audio.toggleMute();
  });

  // Timer bar.
  const frac = Math.max(0, Math.min(1, st.timeLeft / level.seconds));
  rr(ctx, 28, 94, VIEW_W - 56, 5, 2.5);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fill();
  if (frac > 0) {
    rr(ctx, 28, 94, (VIEW_W - 56) * frac, 5, 2.5);
    ctx.fillStyle = urgent ? '#ff6b5e' : '#e8a33d';
    ctx.fill();
  }
}

function drawBottom() {
  const st = game.state;
  // Level dots.
  LEVELS.forEach((lv, i) => {
    const x = 48 + i * 44;
    const y = 652;
    const isCurrent = i === st.levelIndex && st.screen !== SCREEN.TITLE;
    const done = Boolean(st.levelResults[i]);
    circle(ctx, x, y, 16, isCurrent ? '#e8a33d' : done ? '#35c759' : 'rgba(255,255,255,0.12)');
    text(String(i + 1), x, y + 1, 15, isCurrent || done ? '#2c1c08' : '#e9dfc9', 'center', 800);
    if (i <= st.unlocked) {
      buttons.push({
        x: x - 18, y: y - 18, w: 36, h: 36, label: lv.name,
        action: () => { audio.click(); game.startLevel(i); },
      });
    }
  });
  text('Tap either picture where they differ · H hint · arrows + Enter to mark · M mute',
    640, 640, 14.5, 'rgba(233,223,201,0.75)', 'center', 500);
  if (st.message && st.clock < st.messageUntil) {
    text(st.message, 640, 672, 19, '#ffd166', 'center', 700);
  } else if (st.screen === SCREEN.PLAY) {
    text(`Wrong tap: −${RULES.mistakePoints} pts and −${RULES.mistakeSeconds}s · streaks pay bonus`,
      640, 672, 15, 'rgba(233,223,201,0.55)', 'center', 500);
  }
  if (st.screen === SCREEN.PLAY) {
    button(1010, 632, 112, 38, 'Restart', () => { audio.click(); game.retryLevel(); });
    button(1134, 632, 118, 38, 'Menu', () => { audio.click(); game.state.screen = SCREEN.TITLE; });
  }
}

function card(w, h) {
  const x = (VIEW_W - w) / 2;
  const y = (VIEW_H - h) / 2;
  ctx.fillStyle = 'rgba(16,12,28,0.62)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  rr(ctx, x, y, w, h, 22);
  ctx.fillStyle = '#241b38';
  ctx.fill();
  ctx.strokeStyle = 'rgba(246,197,107,0.7)';
  ctx.lineWidth = 2;
  ctx.stroke();
  return { x, y };
}

function drawTitle() {
  const st = game.state;
  const { x, y } = card(640, 520);
  text('MIRROR MARKET', VIEW_W / 2, y + 66, 52, '#ffd166', 'center', 800);
  text('Spot the difference in six illustrated places', VIEW_W / 2, y + 108, 19, '#e9dfc9', 'center', 600);
  const lines = [
    'Two pictures, almost twins. Tap either one where they disagree —',
    'the marker lands on both. Clear every difference before time runs out.',
    `Wrong taps cost ${RULES.mistakePoints} points and ${RULES.mistakeSeconds} seconds. Hints pulse where to look.`,
    'Streaks pay bonus points. Six places, 41 differences in all.',
  ];
  lines.forEach((ln, i) => text(ln, VIEW_W / 2, y + 152 + i * 27, 16.5, 'rgba(233,223,201,0.88)', 'center', 500));
  button(VIEW_W / 2 - 130, y + 282, 260, 56, 'Start finding', () => {
    audio.click();
    game.startGame();
  }, true);
  text('or jump to a place you have unlocked:', VIEW_W / 2, y + 374, 14.5, 'rgba(233,223,201,0.7)', 'center', 500);
  LEVELS.forEach((lv, i) => {
    const bx = x + 52 + i * 92;
    const open = i <= st.unlocked;
    rr(ctx, bx, y + 396, 80, 64, 12);
    ctx.fillStyle = open ? 'rgba(232,163,61,0.18)' : 'rgba(255,255,255,0.05)';
    ctx.fill();
    ctx.strokeStyle = open ? 'rgba(246,197,107,0.7)' : 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    text(String(i + 1), bx + 40, y + 418, 22, open ? '#ffd166' : 'rgba(233,223,201,0.35)', 'center', 800);
    text(open ? `${lv.diffs.length} to find` : 'locked', bx + 40, y + 444, 12, 'rgba(233,223,201,0.75)', 'center', 600);
    if (open) {
      buttons.push({
        x: bx, y: y + 396, w: 80, h: 64, label: lv.name,
        action: () => { audio.click(); if (st.score === 0) game.startGame(); game.startLevel(i); },
      });
    }
  });
  if (best > 0) text(`Best score so far: ${best.toLocaleString('en-US')}`, VIEW_W / 2, y + 492, 15, '#f6c56b', 'center', 700);
}

function drawLevelDone() {
  const st = game.state;
  const result = st.levelResults[st.levelIndex];
  const { y } = card(560, 400);
  text('Picture cleared!', VIEW_W / 2, y + 62, 40, '#7be495', 'center', 800);
  text(`${game.level().name} — every difference found`, VIEW_W / 2, y + 104, 17, '#e9dfc9', 'center', 600);
  if (result) {
    const rows = [
      ['Time to spare', `${fmtTime(result.secondsLeft)}  (+${result.bonus} bonus)`],
      ['Wrong taps', String(result.mistakes)],
      ['Level score', result.score.toLocaleString('en-US')],
      ['Total score', st.score.toLocaleString('en-US')],
      ['Hints in hand', String(st.hintsLeft)],
    ];
    rows.forEach(([k, v], i) => {
      text(k, VIEW_W / 2 - 170, y + 150 + i * 34, 16.5, 'rgba(233,223,201,0.8)', 'left', 500);
      text(v, VIEW_W / 2 + 170, y + 150 + i * 34, 16.5, '#f4ead8', 'right', 700);
    });
  }
  const next = LEVELS[st.levelIndex + 1];
  button(VIEW_W / 2 - 150, y + 332, 300, 50, next ? `Next: ${next.name}` : 'Finish', () => {
    audio.click();
    game.nextLevel();
  }, true);
}

function drawTimeUp() {
  const st = game.state;
  const { y } = card(560, 360);
  text('Time up', VIEW_W / 2, y + 64, 42, '#ff8a7a', 'center', 800);
  const left = game.remaining();
  text(
    `${left} difference${left === 1 ? '' : 's'} still hiding in ${game.level().name}.`,
    VIEW_W / 2, y + 112, 18, '#e9dfc9', 'center', 600,
  );
  text(`Found ${st.found.size} of ${game.level().diffs.length} · score ${st.score.toLocaleString('en-US')}`,
    VIEW_W / 2, y + 148, 16, 'rgba(233,223,201,0.8)', 'center', 500);
  button(VIEW_W / 2 - 230, y + 206, 216, 52, 'Try again', () => {
    audio.click();
    game.retryLevel();
  }, true);
  button(VIEW_W / 2 + 14, y + 206, 216, 52, 'Menu', () => {
    audio.click();
    st.screen = SCREEN.TITLE;
  });
}

function drawWin() {
  const st = game.state;
  const { y } = card(640, 540);
  text('Every picture cleared!', VIEW_W / 2, y + 56, 40, '#ffd166', 'center', 800);
  circle(ctx, VIEW_W / 2, y + 140, 44, 'rgba(232,163,61,0.16)');
  ctx.strokeStyle = '#f6c56b';
  ctx.lineWidth = 3;
  ctx.stroke();
  text(game.grade(), VIEW_W / 2, y + 142, 52, '#ffd166', 'center', 800);
  text(`Final score ${st.score.toLocaleString('en-US')}`, VIEW_W / 2, y + 212, 24, '#f4ead8', 'center', 800);
  text(
    `${st.mistakes} wrong taps · ${st.hintsUsed} hints · best streak ×${st.bestStreak} · ${fmtTime(st.totalTime)} of looking`,
    VIEW_W / 2, y + 244, 15.5, 'rgba(233,223,201,0.85)', 'center', 500,
  );
  st.levelResults.forEach((r, i) => {
    if (!r) return;
    text(`${i + 1}. ${r.name}`, VIEW_W / 2 - 210, y + 282 + i * 30, 15.5, 'rgba(233,223,201,0.85)', 'left', 500);
    text(r.score.toLocaleString('en-US'), VIEW_W / 2 + 210, y + 282 + i * 30, 15.5, '#f4ead8', 'right', 700);
  });
  button(VIEW_W / 2 - 130, y + 472, 260, 50, 'Play again', () => {
    audio.click();
    game.startGame();
  }, true);
}

function draw() {
  buttons = [];
  const bg = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  bg.addColorStop(0, '#1d1533');
  bg.addColorStop(1, '#2c1e47');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.save();
  if (game.state.clock < shakeUntil) {
    const t = (shakeUntil - game.state.clock) * 22;
    ctx.translate(Math.sin(game.state.clock * 90) * t * 0.35, 0);
  }
  drawPanel(0);
  drawPanel(1);
  ctx.restore();
  // Divider ornament between the twins.
  const midX = 640;
  ellipse(ctx, midX, 354, 21, 21, 'rgba(255,255,255,0.08)');
  text('vs', midX, 355, 16, '#f6c56b', 'center', 800);
  drawHud();
  drawBottom();
  const screen = game.state.screen;
  if (screen === SCREEN.TITLE) drawTitle();
  else if (screen === SCREEN.LEVEL_DONE) drawLevelDone();
  else if (screen === SCREEN.TIME_UP) drawTimeUp();
  else if (screen === SCREEN.WIN) drawWin();
}

function spawnSparkles(x, y) {
  const colors = ['#ffd166', '#7be495', '#ffffff', '#f6c56b'];
  for (const side of [0, 1]) {
    for (let i = 0; i < 16; i += 1) {
      const ang = (i / 16) * Math.PI * 2 + side;
      const speed = 46 + (i % 5) * 17;
      particles.push({
        side, x, y,
        vx: Math.cos(ang) * speed,
        vy: Math.sin(ang) * speed - 26,
        r: 2.4 + (i % 3),
        age: 0,
        life: 0.75,
        color: colors[i % colors.length],
      });
    }
  }
}

function handleEvents() {
  for (const ev of game.drainEvents()) {
    if (ev.type === 'found') {
      spawnSparkles(ev.x, ev.y);
      audio.found(game.state.streak);
    } else if (ev.type === 'mistake') {
      audio.mistake();
      shakeUntil = game.state.clock + 0.28;
    } else if (ev.type === 'hint') {
      audio.hint();
    } else if (ev.type === 'level-done') {
      audio.levelDone();
      saveProgress();
    } else if (ev.type === 'win') {
      audio.win();
      saveProgress();
    } else if (ev.type === 'time-up') {
      audio.timeUp();
    }
    if (statusEl) {
      statusEl.textContent =
        `${game.level().name}: ${game.remaining()} differences left, score ${game.state.score}`;
    }
  }
}

function doHint() {
  game.hint();
  handleEvents();
}

function tapAt(side, x, y) {
  const before = game.state.mistakes;
  const result = game.tap(x, y);
  if (result && result.kind === 'mistake' && game.state.mistakes > before) {
    wrongFx.push({ side, x, y, at: game.state.clock });
  }
  handleEvents();
  return result;
}

function toView(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

function panelAt(vx, vy) {
  for (const side of [0, 1]) {
    const x = vx - PANEL_X[side];
    const y = vy - PANEL_Y;
    if (x >= 0 && x <= STAGE_W && y >= 0 && y <= STAGE_H) return { side, x, y };
  }
  return null;
}

canvas.addEventListener('pointermove', (event) => {
  const v = toView(event);
  hover = panelAt(v.x, v.y);
});

canvas.addEventListener('pointerdown', (event) => {
  const v = toView(event);
  for (let i = buttons.length - 1; i >= 0; i -= 1) {
    const b = buttons[i];
    if (v.x >= b.x && v.x <= b.x + b.w && v.y >= b.y && v.y <= b.y + b.h) {
      b.action();
      return;
    }
  }
  const hit = panelAt(v.x, v.y);
  if (hit && game.state.screen === SCREEN.PLAY) {
    reticle = { side: hit.side, x: hit.x, y: hit.y, shown: false };
    tapAt(hit.side, hit.x, hit.y);
  }
});

window.addEventListener('keydown', (event) => {
  const st = game.state;
  const key = event.key;
  if (key === 'm' || key === 'M') {
    audio.toggleMute();
    return;
  }
  if (st.screen === SCREEN.TITLE && (key === 'Enter' || key === ' ')) {
    event.preventDefault();
    game.startGame();
    return;
  }
  if (st.screen === SCREEN.LEVEL_DONE && (key === 'Enter' || key === ' ')) {
    event.preventDefault();
    game.nextLevel();
    return;
  }
  if (st.screen === SCREEN.TIME_UP && (key === 'Enter' || key === 'r' || key === 'R')) {
    game.retryLevel();
    return;
  }
  if (st.screen === SCREEN.WIN && key === 'Enter') {
    game.startGame();
    return;
  }
  if (st.screen !== SCREEN.PLAY) return;
  const step = event.shiftKey ? 48 : 16;
  if (key.startsWith('Arrow') || 'wasdWASD'.includes(key)) {
    event.preventDefault();
    reticle.shown = true;
    if (key === 'ArrowLeft' || key === 'a' || key === 'A') reticle.x -= step;
    if (key === 'ArrowRight' || key === 'd' || key === 'D') reticle.x += step;
    if (key === 'ArrowUp' || key === 'w' || key === 'W') reticle.y -= step;
    if (key === 'ArrowDown' || key === 's' || key === 'S') reticle.y += step;
    reticle.x = Math.max(6, Math.min(STAGE_W - 6, reticle.x));
    reticle.y = Math.max(6, Math.min(STAGE_H - 6, reticle.y));
    hover = { side: reticle.side, x: reticle.x, y: reticle.y };
  } else if (key === 'Tab') {
    event.preventDefault();
    reticle.side = 1 - reticle.side;
    reticle.shown = true;
  } else if (key === 'Enter' || key === ' ') {
    event.preventDefault();
    reticle.shown = true;
    tapAt(reticle.side, reticle.x, reticle.y);
  } else if (key === 'h' || key === 'H') {
    doHint();
  } else if (key === 'r' || key === 'R') {
    game.retryLevel();
  } else if (key === 'Escape') {
    st.screen = SCREEN.TITLE;
  }
});

function resize() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.width = VIEW_W;
  canvas.height = VIEW_H;
  canvas.style.width = `${Math.floor(VIEW_W * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_H * scale)}px`;
}
window.addEventListener('resize', resize);
resize();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!frozen) {
    game.tick(dt);
    handleEvents();
    for (const p of particles) {
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 130 * dt;
    }
    particles = particles.filter((p) => p.age < p.life);
    wrongFx = wrongFx.filter((fx) => game.state.clock - fx.at < 0.9);
  }
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A small handle for automated playtests; harmless in normal play.
window.__mirror = { game, LEVELS, tapAt, PANEL_X, PANEL_Y };
