// The six paired pictures. Each painter draws one panel; `alt(id)` is true only
// on the right-hand panel, where that difference has been applied. Difference
// coordinates live beside the painter so hit-testing, hints and markers always
// agree with what is on screen. Stage space is 580x500 for every scene.

import {
  STAGE_W, STAGE_H, rng, rr, circle, ellipse, poly, line, skyGradient, stars,
  cloud, glow, lantern, pine, roundTree, house, crate, barrel, flag, gull,
  star, speckle,
} from './art.js';

/* ------------------------------------------------------------------ market */

function paintMarket(ctx, alt) {
  skyGradient(ctx, [[0, '#2c2350'], [0.45, '#6b3a63'], [0.78, '#c65f4e'], [1, '#e88a52']]);
  stars(ctx, 11, 70, 190);
  // Moon: a crescent on the left, whole on the right.
  glow(ctx, 86, 74, 74, 'rgba(255,236,180,0.4)');
  circle(ctx, 86, 74, 30, '#f7e3ac');
  if (!alt('moon')) circle(ctx, 102, 64, 26, '#3a2a5c');
  else {
    circle(ctx, 76, 66, 5, '#e6cf94');
    circle(ctx, 96, 86, 4, '#e6cf94');
    circle(ctx, 88, 58, 3, '#e6cf94');
  }
  // Rooftops behind the stalls.
  house(ctx, 14, 388, 122, 156, '#51365c', '#352344', [
    { dx: 16, dy: 30, w: 18, h: 24, lit: true },
    { dx: 68, dy: 30, w: 18, h: 24, lit: !alt('window') },
    { dx: 42, dy: 88, w: 18, h: 24, lit: true },
  ]);
  house(ctx, 196, 388, 190, 188, '#5d3a5e', '#3a2647', [
    { dx: 24, dy: 44, w: 20, h: 26, lit: true },
    { dx: 80, dy: 44, w: 20, h: 26, lit: false },
    { dx: 136, dy: 44, w: 20, h: 26, lit: true },
    { dx: 52, dy: 112, w: 20, h: 26, lit: false },
    { dx: 112, dy: 112, w: 20, h: 26, lit: true },
  ]);
  house(ctx, 446, 388, 122, 146, '#4a3157', '#31203f', [
    { dx: 18, dy: 32, w: 18, h: 24, lit: true },
    { dx: 70, dy: 32, w: 18, h: 24, lit: true },
    { dx: 44, dy: 90, w: 18, h: 24, lit: false },
  ]);
  // Two strings of lanterns sagging over the lane.
  const strings = [
    { y: 92, sag: 44, r: 17, xs: [58, 148, 240, 330, 420, 512] },
    { y: 196, sag: 34, r: 12, xs: [100, 196, 292, 388, 484] },
  ];
  const palette = ['#e2483d', '#f2a03d', '#e2483d', '#f2c14e', '#e2483d', '#f2a03d'];
  strings.forEach((s, si) => {
    ctx.strokeStyle = 'rgba(30,18,40,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, s.y);
    ctx.quadraticCurveTo(STAGE_W / 2, s.y + s.sag * 2, STAGE_W + 6, s.y);
    ctx.stroke();
    s.xs.forEach((x, i) => {
      const t = x / STAGE_W;
      const y = s.y + 2 * s.sag * 2 * t * (1 - t) + s.r + 8;
      let body = palette[(i + si * 2) % palette.length];
      if (si === 0 && x === 420 && alt('lantern')) body = '#2fb3a6';
      line(ctx, x, y - s.r - 8, x, y - s.r - 2, '#241a30', 2);
      lantern(ctx, x, y, s.r, body, 'rgba(120,40,30,0.45)');
    });
  });
  // The roof cat, gone on the right.
  if (!alt('cat')) {
    ctx.fillStyle = '#241a30';
    ellipse(ctx, 356, 170, 17, 11, '#241a30');
    circle(ctx, 372, 160, 9, '#241a30');
    poly(ctx, [[365, 155], [367, 146], [372, 153]], '#241a30');
    poly(ctx, [[373, 153], [378, 146], [379, 156]], '#241a30');
    ctx.strokeStyle = '#241a30';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(338, 164, 11, Math.PI * 0.4, Math.PI * 1.25);
    ctx.stroke();
    circle(ctx, 375, 159, 1.8, '#ffd97a');
  }
  // Ground and cobbles.
  ctx.fillStyle = '#4b3049';
  ctx.fillRect(0, 448, STAGE_W, STAGE_H - 448);
  speckle(ctx, 21, 452, 498, 90, '#e8a06a', 0.13);
  // Three stalls. The middle awning changes colour on the right.
  const stalls = [
    { x: 72, w: 148, a: '#c73e3a', b: '#f4e3c2', goods: ['#f2a03d', '#e2483d', '#f2c14e'] },
    { x: 240, w: 162, a: alt('awning') ? '#7a4fa3' : '#1f8a80', b: '#f4e3c2', goods: ['#7fc46a', '#e86a92', '#f2c14e'] },
    { x: 422, w: 136, a: '#e07b39', b: '#f4e3c2', goods: ['#5aa7d6', '#f2a03d', '#c73e3a'] },
  ];
  for (const st of stalls) {
    ctx.fillStyle = '#3c2740';
    ctx.fillRect(st.x + 6, 348, st.w - 12, 104);
    // Goods: jars and fruit piles on the counter.
    const rand = rng(st.x);
    for (let i = 0; i < 7; i += 1) {
      const gx = st.x + 18 + i * ((st.w - 36) / 6);
      const col = st.goods[i % st.goods.length];
      if (i % 2 === 0) {
        rr(ctx, gx - 8, 382, 16, 24, 5);
        ctx.fillStyle = col;
        ctx.fill();
        rr(ctx, gx - 5, 376, 10, 7, 2);
        ctx.fillStyle = '#7a4a21';
        ctx.fill();
      } else {
        circle(ctx, gx - 7, 398, 8, col);
        circle(ctx, gx + 7, 398, 8, col);
        circle(ctx, gx, 388, 8, col);
      }
      void rand;
    }
    ctx.fillStyle = '#6e4525';
    ctx.fillRect(st.x - 4, 406, st.w + 8, 12);
    ctx.fillStyle = '#59371e';
    ctx.fillRect(st.x + 2, 418, st.w - 4, 36);
    line(ctx, st.x + 8, 352, st.x + 8, 406, '#59371e', 5);
    line(ctx, st.x + st.w - 8, 352, st.x + st.w - 8, 406, '#59371e', 5);
    // Striped awning with a scalloped edge.
    const stripes = 8;
    for (let i = 0; i < stripes; i += 1) {
      const x0 = st.x - 8 + (i * (st.w + 16)) / stripes;
      const x1 = st.x - 8 + ((i + 1) * (st.w + 16)) / stripes;
      poly(ctx, [[x0 + 10, 314], [x1 + 10, 314], [x1, 350], [x0, 350]], i % 2 ? st.b : st.a);
      circle(ctx, (x0 + x1) / 2, 350, (x1 - x0) / 2, i % 2 ? st.b : st.a);
    }
  }
  // Crate stack at the lane's edge; the top crate is missing on the right.
  crate(ctx, 14, 486, 44);
  crate(ctx, 20, 442, 38, '#b9834c');
  if (!alt('crates')) crate(ctx, 24, 406, 32, '#c08d52');
  barrel(ctx, 560, 488, 34, 46);
}

/* ------------------------------------------------------------------ harbour */

function paintHarbour(ctx, alt) {
  skyGradient(ctx, [[0, '#8fd0ee'], [0.5, '#cdeef7'], [0.62, '#fdf3d8'], [1, '#fdf3d8']]);
  glow(ctx, 508, 66, 90, 'rgba(255,214,110,0.55)');
  circle(ctx, 508, 66, 30, '#ffd66e');
  cloud(ctx, 120, 70, 1, '#ffffff', 0.95);
  cloud(ctx, 300, 46, 0.75, '#ffffff', 0.9);
  cloud(ctx, 420, 110, 0.6, '#ffffff', 0.85);
  gull(ctx, 196, 118, 1, '#5a7a8c');
  if (!alt('gull')) gull(ctx, 330, 96, 1.15, '#5a7a8c');
  gull(ctx, 262, 140, 0.8, '#7a97a8');
  // Distant headland and sea.
  poly(ctx, [[0, 300], [90, 262], [210, 292], [320, 300], [320, 330], [0, 330]], '#7fb08e');
  poly(ctx, [[0, 306], [120, 282], [260, 306], [260, 332], [0, 332]], '#679c78');
  const sea = ctx.createLinearGradient(0, 300, 0, STAGE_H);
  sea.addColorStop(0, '#3f9db8');
  sea.addColorStop(1, '#1f6f96');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 302, STAGE_W, STAGE_H - 302);
  const rand = rng(31);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 46; i += 1) {
    const x = rand() * STAGE_W;
    const y = 316 + rand() * 170;
    const w = 12 + rand() * 26;
    ctx.beginPath();
    ctx.arc(x, y, w / 2, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
  }
  // Lighthouse on its rocks; the middle band changes colour.
  poly(ctx, [[420, 352], [452, 318], [512, 314], [548, 352], [540, 372], [432, 372]], '#6d7c8c');
  poly(ctx, [[446, 352], [478, 326], [522, 330], [536, 360], [452, 364]], '#8798a8');
  const band = alt('lighthouse') ? '#2f6fb3' : '#d94f3d';
  const tower = [[462, 326], [468, 168], [500, 168], [506, 326]];
  poly(ctx, tower, '#f6f1e6');
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(tower[0][0], tower[0][1]);
  for (const p of tower.slice(1)) ctx.lineTo(p[0], p[1]);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = band;
  ctx.fillRect(458, 196, 52, 30);
  ctx.fillRect(458, 262, 52, 30);
  ctx.fillStyle = '#d94f3d';
  ctx.fillRect(458, 300, 52, 14);
  ctx.restore();
  rr(ctx, 478, 238, 13, 20, 5);
  ctx.fillStyle = '#33404f';
  ctx.fill();
  ctx.fillStyle = '#33404f';
  ctx.fillRect(460, 156, 48, 10);
  rr(ctx, 470, 128, 28, 28, 4);
  ctx.fillStyle = '#ffe9a3';
  ctx.fill();
  ctx.strokeStyle = '#33404f';
  ctx.lineWidth = 3;
  ctx.stroke();
  poly(ctx, [[464, 128], [504, 128], [484, 104]], '#d94f3d');
  glow(ctx, 484, 142, 40, 'rgba(255,233,163,0.5)');
  // The big sailboat; its sail emblem vanishes on the right.
  line(ctx, 214, 392, 214, 232, '#6e4525', 5);
  poly(ctx, [[220, 240], [220, 380], [292, 380]], '#fdf8ec');
  poly(ctx, [[208, 252], [208, 380], [152, 380]], '#f3e2c2');
  if (!alt('emblem')) {
    circle(ctx, 238, 322, 17, '#e07b39');
    circle(ctx, 238, 322, 10, '#f2c14e');
  }
  poly(ctx, [[140, 392], [302, 392], [278, 424], [166, 424]], '#b5502f');
  ctx.fillStyle = '#8f3d22';
  ctx.fillRect(140, 392, 162, 8);
  flag(ctx, 214, 226, 30, '#2fb3a6');
  ellipse(ctx, 222, 432, 84, 7, 'rgba(255,255,255,0.35)');
  // A small fishing boat.
  line(ctx, 392, 428, 392, 356, '#6e4525', 4);
  poly(ctx, [[397, 362], [397, 420], [442, 420]], '#fdf8ec');
  poly(ctx, [[334, 430], [452, 430], [434, 456], [352, 456]], '#2f7d8c');
  ctx.fillStyle = '#256573';
  ctx.fillRect(334, 430, 118, 7);
  circle(ctx, 372, 442, 6, '#fdf8ec');
  circle(ctx, 398, 442, 6, '#fdf8ec');
  ellipse(ctx, 394, 464, 62, 6, 'rgba(255,255,255,0.3)');
  // Buoy bobbing in the swell; repainted on the right.
  const buoyCol = alt('buoy') ? '#3fae5a' : '#e2483d';
  poly(ctx, [[300, 452], [332, 452], [324, 476], [308, 476]], buoyCol);
  ctx.fillStyle = '#fdf8ec';
  ctx.fillRect(303, 460, 26, 7);
  line(ctx, 316, 452, 316, 434, '#33404f', 3);
  circle(ctx, 316, 430, 6, buoyCol);
  ellipse(ctx, 316, 480, 30, 5, 'rgba(255,255,255,0.4)');
  // Pier in the foreground, with its flag and hanging anchor.
  ctx.fillStyle = '#8a6238';
  ctx.fillRect(0, 440, 196, 14);
  for (let i = 0; i < 7; i += 1) line(ctx, 8 + i * 28, 440, 8 + i * 28, 454, '#6e4c28', 2);
  for (const px of [18, 92, 168]) {
    ctx.fillStyle = '#6e4c28';
    ctx.fillRect(px, 454, 12, 46);
  }
  line(ctx, 56, 440, 56, 326, '#6e4525', 5);
  poly(ctx, [[56, 326], [104, 338], [56, 352]], alt('flag') ? '#7a4fa3' : '#e2483d');
  crate(ctx, 104, 440, 38);
  barrel(ctx, 152, 440, 32, 42, '#7d9db5');
  if (!alt('anchor')) {
    ctx.strokeStyle = '#33404f';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    circle(ctx, 174, 452, 7, null);
    ctx.stroke();
    line(ctx, 174, 459, 174, 488, '#33404f', 5);
    line(ctx, 160, 466, 188, 466, '#33404f', 4);
    ctx.beginPath();
    ctx.arc(174, 474, 17, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
    poly(ctx, [[156, 482], [150, 468], [166, 472]], '#33404f');
    poly(ctx, [[192, 482], [198, 468], [182, 472]], '#33404f');
  }
}

/* ------------------------------------------------------------------ tea garden */

function bamboo(ctx, x, baseY, h, lean, seed) {
  const rand = rng(seed);
  ctx.strokeStyle = '#4e8a4a';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.quadraticCurveTo(x + lean * 0.4, baseY - h * 0.6, x + lean, baseY - h);
  ctx.stroke();
  ctx.strokeStyle = '#3c7039';
  ctx.lineWidth = 2;
  for (let i = 1; i < 6; i += 1) {
    const t = i / 6;
    const px = x + lean * t * t;
    const py = baseY - h * t;
    line(ctx, px - 5, py, px + 5, py, '#3c7039', 2.5);
  }
  ctx.fillStyle = '#5da653';
  for (let i = 0; i < 9; i += 1) {
    const t = 0.45 + rand() * 0.55;
    const px = x + lean * t * t;
    const py = baseY - h * t;
    const dir = rand() > 0.5 ? 1 : -1;
    ellipse(ctx, px + dir * 16, py - 4, 17, 5, '#5da653', dir * -0.5);
  }
}

function koi(ctx, x, y, s, body, patch, flip = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip * s, s);
  ellipse(ctx, 0, 0, 26, 10, body);
  poly(ctx, [[-24, 0], [-40, -11], [-38, 0], [-40, 11]], body);
  ellipse(ctx, 8, -2, 10, 6, patch);
  ellipse(ctx, -10, 3, 7, 4.5, patch);
  circle(ctx, 19, -3, 2.4, '#26303a');
  ctx.restore();
}

function paintGarden(ctx, alt) {
  skyGradient(ctx, [[0, '#bfe6f2'], [0.55, '#e8f6e9'], [1, '#fdf6da']]);
  glow(ctx, 70, 62, 80, 'rgba(255,230,160,0.6)');
  circle(ctx, 70, 62, 26, '#ffe29a');
  cloud(ctx, 300, 56, 0.8, '#ffffff', 0.9);
  cloud(ctx, 486, 40, 0.6, '#ffffff', 0.85);
  // Bamboo groves framing the garden.
  bamboo(ctx, 26, 420, 330, 26, 41);
  bamboo(ctx, 56, 424, 280, 14, 42);
  bamboo(ctx, 548, 424, 320, -30, 43);
  bamboo(ctx, 520, 420, 250, -16, 44);
  // Tea house.
  ctx.fillStyle = '#f3e7ce';
  ctx.fillRect(132, 252, 212, 142);
  ctx.fillStyle = '#e2d0ac';
  ctx.fillRect(132, 252, 212, 12);
  poly(ctx, [[112, 256], [364, 256], [322, 196], [154, 196]], '#4a5d6b');
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i += 1) {
    const x = 140 + i * 24;
    line(ctx, x + 14, 204, x, 252, 'rgba(255,255,255,0.22)', 2);
  }
  ctx.fillStyle = '#3a4a57';
  rr(ctx, 148, 186, 180, 14, 6);
  ctx.fill();
  // Ridge ornament at the right end of the roof; missing on the right panel.
  if (!alt('ornament')) {
    circle(ctx, 334, 180, 11, '#c73e3a');
    circle(ctx, 334, 180, 5.5, '#f2c14e');
  }
  circle(ctx, 142, 180, 11, '#c73e3a');
  circle(ctx, 142, 180, 5.5, '#f2c14e');
  // Round window and sliding door.
  circle(ctx, 196, 308, 30, '#8a6238');
  circle(ctx, 196, 308, 24, '#bfe0ea');
  line(ctx, 196, 284, 196, 332, '#8a6238', 3);
  line(ctx, 172, 308, 220, 308, '#8a6238', 3);
  rr(ctx, 262, 282, 58, 112, 4);
  ctx.fillStyle = '#a9743f';
  ctx.fill();
  ctx.fillStyle = '#f7efdb';
  ctx.fillRect(268, 290, 46, 62);
  line(ctx, 291, 290, 291, 352, '#a9743f', 3);
  line(ctx, 268, 321, 314, 321, '#a9743f', 3);
  circle(ctx, 306, 366, 4, '#5a3d24');
  ctx.fillStyle = '#c9b183';
  ctx.fillRect(120, 394, 236, 10);
  // Cherry tree; its blossom turns peachy-white on the right.
  const blossom = alt('blossom') ? '#f6e3c8' : '#f2a7c3';
  const blossomDark = alt('blossom') ? '#e8cba0' : '#e58bb0';
  roundTree(ctx, 468, 404, 1.05, blossom, blossomDark, alt('blossom') ? '#e8a06a' : '#d94f7d', 55);
  // Stone lantern; lit only on the left.
  ctx.fillStyle = '#8d99a6';
  ctx.fillRect(62, 386, 18, 34);
  rr(ctx, 52, 356, 38, 32, 5);
  ctx.fillStyle = '#9fb0bd';
  ctx.fill();
  poly(ctx, [[46, 358], [96, 358], [71, 336]], '#7d8c99');
  circle(ctx, 71, 332, 6, '#7d8c99');
  rr(ctx, 62, 364, 18, 16, 3);
  ctx.fillStyle = alt('lantern') ? '#46525e' : '#ffd97a';
  ctx.fill();
  if (!alt('lantern')) glow(ctx, 71, 372, 34, 'rgba(255,205,110,0.55)');
  // Low table with a teapot; the pot is repainted on the right.
  ctx.fillStyle = '#6e4525';
  rr(ctx, 252, 402, 96, 10, 4);
  ctx.fill();
  ctx.fillRect(262, 412, 8, 22);
  ctx.fillRect(330, 412, 8, 22);
  const pot = alt('teapot') ? '#2f7d8c' : '#c73e3a';
  ellipse(ctx, 300, 388, 24, 16, pot);
  poly(ctx, [[322, 384], [340, 374], [324, 394]], pot);
  ctx.strokeStyle = pot;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(272, 388, 11, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  circle(ctx, 300, 370, 6, pot);
  circle(ctx, 300, 363, 3.5, '#f2c14e');
  ellipse(ctx, 262, 398, 9, 5, '#fdf8ec');
  ellipse(ctx, 340, 398, 9, 5, '#fdf8ec');
  // Pond with koi and lilies.
  const pond = ctx.createLinearGradient(0, 428, 0, STAGE_H);
  pond.addColorStop(0, '#7fc8bc');
  pond.addColorStop(1, '#3f9d96');
  ctx.fillStyle = pond;
  ctx.fillRect(0, 430, STAGE_W, STAGE_H - 430);
  ctx.fillStyle = '#a8c686';
  ctx.fillRect(0, 424, STAGE_W, 8);
  speckle(ctx, 61, 436, 496, 40, '#ffffff', 0.18);
  koi(ctx, 150, 466, 0.9, '#f2f0e6', '#e86a3d', 1);
  if (!alt('koi')) koi(ctx, 262, 458, 0.8, '#e86a3d', '#f2f0e6', -1);
  koi(ctx, 392, 472, 0.75, '#f2c14e', '#e86a3d', 1);
  for (const [lx, ly] of [[96, 452], [330, 448], [470, 462]]) {
    ellipse(ctx, lx, ly, 20, 8, '#4e9a52');
    poly(ctx, [[lx, ly], [lx + 20, ly - 4], [lx + 18, ly + 5]], '#7fc8bc');
  }
  // The lily flower changes colour.
  const lily = alt('lily') ? '#f2c14e' : '#e86a92';
  for (let i = 0; i < 5; i += 1) {
    const ang = (i / 5) * Math.PI * 2;
    ellipse(ctx, 118 + Math.cos(ang) * 8, 446 + Math.sin(ang) * 5, 8, 5, lily, ang);
  }
  circle(ctx, 118, 446, 4.5, '#fdf3d8');
  // Panda with a bamboo snack; the snack is gone on the right.
  ellipse(ctx, 458, 452, 34, 30, '#fdfbf6');
  circle(ctx, 458, 408, 27, '#fdfbf6');
  circle(ctx, 436, 388, 11, '#2e2a33');
  circle(ctx, 480, 388, 11, '#2e2a33');
  ellipse(ctx, 447, 406, 7, 9, '#2e2a33', 0.4);
  ellipse(ctx, 469, 406, 7, 9, '#2e2a33', -0.4);
  circle(ctx, 448, 404, 2.6, '#ffffff');
  circle(ctx, 468, 404, 2.6, '#ffffff');
  ellipse(ctx, 458, 416, 5, 3.6, '#2e2a33');
  ellipse(ctx, 428, 448, 13, 20, '#2e2a33', 0.5);
  ellipse(ctx, 490, 448, 13, 20, '#2e2a33', -0.5);
  ellipse(ctx, 438, 480, 15, 8, '#2e2a33');
  ellipse(ctx, 480, 480, 15, 8, '#2e2a33');
  if (!alt('panda')) {
    line(ctx, 488, 456, 516, 386, '#4e8a4a', 10);
    line(ctx, 496, 434, 510, 430, '#3c7039', 3);
    line(ctx, 505, 408, 518, 404, '#3c7039', 3);
    ellipse(ctx, 528, 390, 19, 6.5, '#5da653', -0.6);
    ellipse(ctx, 510, 376, 17, 6, '#5da653', 0.35);
    ellipse(ctx, 532, 412, 16, 5.5, '#6cb85f', -0.25);
  }
}

/* ------------------------------------------------------------------ observatory */

function paintObservatory(ctx, alt) {
  skyGradient(ctx, [[0, '#101c3a'], [0.55, '#1d3358'], [1, '#33507a']]);
  stars(ctx, 71, 130, 300);
  // Aurora ribbons; the green band fades out on the right.
  const ribbons = [
    { y: 58, color: 'rgba(90,230,170,0.4)', id: 'aurora' },
    { y: 92, color: 'rgba(120,160,255,0.32)', id: null },
    { y: 30, color: 'rgba(190,120,255,0.26)', id: null },
  ];
  for (const rib of ribbons) {
    if (rib.id && alt(rib.id)) continue;
    ctx.fillStyle = rib.color;
    ctx.beginPath();
    ctx.moveTo(-10, rib.y + 26);
    for (let x = 0; x <= STAGE_W + 10; x += 29) {
      ctx.lineTo(x, rib.y + Math.sin(x / 74 + rib.y) * 17);
    }
    for (let x = STAGE_W + 10; x >= -10; x -= 29) {
      ctx.lineTo(x, rib.y + 34 + Math.sin(x / 74 + rib.y) * 17);
    }
    ctx.closePath();
    ctx.fill();
  }
  // A comet, missing on the right.
  if (!alt('comet')) {
    const tail = ctx.createLinearGradient(118, 84, 196, 44);
    tail.addColorStop(0, 'rgba(255,255,255,0.9)');
    tail.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.strokeStyle = tail;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(122, 82);
    ctx.lineTo(198, 42);
    ctx.stroke();
    glow(ctx, 118, 84, 26, 'rgba(200,230,255,0.7)');
    circle(ctx, 118, 84, 6, '#ffffff');
  }
  circle(ctx, 528, 62, 22, '#eef2f8');
  circle(ctx, 520, 56, 4.5, '#ccd6e4');
  circle(ctx, 536, 70, 3.5, '#ccd6e4');
  // Mountains and snowfield.
  poly(ctx, [[-10, 392], [110, 238], [200, 340], [300, 222], [410, 352], [500, 262], [590, 392]], '#46608a');
  poly(ctx, [[110, 238], [138, 276], [110, 288], [86, 272]], '#eef4fb');
  poly(ctx, [[300, 222], [332, 264], [300, 278], [272, 260]], '#eef4fb');
  poly(ctx, [[500, 262], [524, 292], [500, 302], [480, 288]], '#eef4fb');
  ctx.fillStyle = '#e8f0f9';
  ctx.fillRect(0, 388, STAGE_W, STAGE_H - 388);
  speckle(ctx, 73, 396, 496, 60, '#b9cfe6', 0.35);
  ellipse(ctx, 120, 470, 150, 26, '#dbe8f6');
  ellipse(ctx, 470, 486, 170, 24, '#dbe8f6');
  // Cabin with one window gone dark on the right.
  house(ctx, 42, 404, 128, 92, '#7a4a33', '#5d3826', [
    { dx: 18, dy: 26, w: 20, h: 24, lit: true },
    { dx: 78, dy: 26, w: 20, h: 24, lit: !alt('cabin') },
  ]);
  ctx.fillStyle = '#eef4fb';
  poly(ctx, [[34, 312], [178, 312], [106, 276]], 'rgba(238,244,251,0.9)');
  rr(ctx, 84, 352, 26, 52, 4);
  ctx.fillStyle = '#4c2f1f';
  ctx.fill();
  circle(ctx, 104, 380, 3, '#f2c14e');
  ctx.fillStyle = '#8d99a6';
  ctx.fillRect(140, 272, 16, 34);
  cloud(ctx, 152, 256, 0.42, 'rgba(255,255,255,0.75)');
  cloud(ctx, 166, 232, 0.55, 'rgba(255,255,255,0.6)');
  // Observatory: dome, slit and telescope. The slit is shut on the right.
  ctx.fillStyle = '#c8d4e2';
  ctx.fillRect(372, 322, 156, 82);
  ctx.fillStyle = '#aebfd2';
  ctx.fillRect(372, 322, 156, 12);
  ctx.beginPath();
  ctx.arc(450, 322, 80, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = '#dbe6f2';
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,115,145,0.5)';
  ctx.lineWidth = 2;
  for (const dx of [-52, -26, 26, 52]) {
    ctx.beginPath();
    ctx.moveTo(450 + dx, 322);
    ctx.quadraticCurveTo(450 + dx * 0.72, 262, 450, 244);
    ctx.stroke();
  }
  if (!alt('slit')) {
    poly(ctx, [[438, 322], [438, 252], [462, 244], [462, 322]], '#16263f');
    ctx.save();
    ctx.translate(450, 300);
    ctx.rotate(-0.62);
    rr(ctx, -9, -96, 18, 96, 7);
    ctx.fillStyle = '#e8b64c';
    ctx.fill();
    rr(ctx, -12, -104, 24, 16, 5);
    ctx.fillStyle = '#33404f';
    ctx.fill();
    ctx.restore();
  } else {
    poly(ctx, [[438, 322], [438, 252], [462, 244], [462, 322]], '#c2d2e4');
    line(ctx, 450, 248, 450, 322, 'rgba(90,115,145,0.65)', 3);
  }
  rr(ctx, 428, 352, 44, 52, 5);
  ctx.fillStyle = '#5a7292';
  ctx.fill();
  circle(ctx, 462, 380, 3.5, '#f2c14e');
  rr(ctx, 388, 344, 22, 26, 4);
  ctx.fillStyle = '#ffd97a';
  ctx.fill();
  rr(ctx, 492, 344, 22, 26, 4);
  ctx.fillStyle = '#ffd97a';
  ctx.fill();
  // Pines; one carries a star that vanishes on the right.
  pine(ctx, 216, 414, 0.92, '#1f4d3a', '#2a6350', true);
  pine(ctx, 268, 428, 1.12, '#1c4634', '#27604a', true);
  pine(ctx, 322, 412, 0.8, '#1f4d3a', '#2a6350', true);
  pine(ctx, 556, 430, 0.95, '#1c4634', '#27604a', true);
  pine(ctx, 24, 436, 0.85, '#1f4d3a', '#2a6350', true);
  if (!alt('pinestar')) {
    glow(ctx, 268, 316, 30, 'rgba(255,215,110,0.6)');
    star(ctx, 268, 316, 13, '#ffd66e');
  }
  // Snowman with a scarf that changes colour.
  circle(ctx, 150, 462, 30, '#f6fafd');
  circle(ctx, 150, 416, 21, '#f6fafd');
  circle(ctx, 143, 412, 2.6, '#26303a');
  circle(ctx, 157, 412, 2.6, '#26303a');
  poly(ctx, [[150, 418], [170, 423], [150, 427]], '#e07b39');
  const scarf = alt('scarf') ? '#2fb3a6' : '#d94f3d';
  rr(ctx, 130, 430, 40, 11, 5);
  ctx.fillStyle = scarf;
  ctx.fill();
  rr(ctx, 158, 438, 12, 30, 4);
  ctx.fill();
  line(ctx, 132, 448, 104, 428, '#6e4525', 4);
  line(ctx, 168, 448, 194, 432, '#6e4525', 4);
  circle(ctx, 150, 456, 3, '#26303a');
  circle(ctx, 150, 470, 3, '#26303a');
  // A sled waiting by the observatory; gone on the right.
  if (!alt('sled')) {
    ctx.strokeStyle = '#a5502f';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(478, 478);
    ctx.lineTo(540, 478);
    ctx.quadraticCurveTo(556, 478, 554, 462);
    ctx.stroke();
    ctx.fillStyle = '#c2603a';
    for (let i = 0; i < 4; i += 1) ctx.fillRect(486 + i * 15, 458, 10, 6);
    line(ctx, 492, 464, 492, 476, '#8f3d22', 4);
    line(ctx, 534, 464, 534, 476, '#8f3d22', 4);
    rr(ctx, 498, 438, 34, 20, 4);
    ctx.fillStyle = '#7a4fa3';
    ctx.fill();
    line(ctx, 515, 438, 515, 458, '#f2c14e', 3);
  }
}

/* ------------------------------------------------------------------ oasis */

function palm(ctx, x, y, s, lean, coconuts) {
  ctx.strokeStyle = '#8a6238';
  ctx.lineWidth = 11 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + lean * 0.3, y - 90 * s, x + lean, y - 168 * s);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(90,60,35,0.55)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 6; i += 1) {
    const t = i / 6;
    const px = x + lean * t * t;
    const py = y - 168 * s * t;
    line(ctx, px - 6 * s, py, px + 6 * s, py - 3, 'rgba(90,60,35,0.55)', 2);
  }
  const topX = x + lean;
  const topY = y - 168 * s;
  ctx.strokeStyle = '#3f9a52';
  ctx.lineWidth = 6 * s;
  for (let i = 0; i < 7; i += 1) {
    const ang = Math.PI * (0.08 + i * 0.14);
    const len = 74 * s;
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(
      topX + Math.cos(ang) * len * 0.7,
      topY - Math.sin(ang) * len * 0.62,
      topX + Math.cos(ang) * len,
      topY - Math.sin(ang) * len * 0.28 + 22 * s,
    );
    ctx.stroke();
  }
  for (let i = 0; i < coconuts; i += 1) {
    circle(ctx, topX - 12 * s + i * 13 * s, topY + 12 * s + (i % 2) * 7 * s, 8 * s, '#6e8a3a');
  }
  return { topX, topY };
}

function paintOasis(ctx, alt) {
  skyGradient(ctx, [[0, '#7ec8e8'], [0.5, '#cdeef2'], [0.72, '#fdeecb'], [1, '#fdeecb']]);
  glow(ctx, 92, 84, 96, 'rgba(255,216,120,0.65)');
  circle(ctx, 92, 84, 34, '#ffd66e');
  ctx.strokeStyle = 'rgba(242,177,61,0.8)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2 + 0.4;
    line(ctx, 92 + Math.cos(ang) * 44, 84 + Math.sin(ang) * 44, 92 + Math.cos(ang) * 58, 84 + Math.sin(ang) * 58, 'rgba(242,177,61,0.8)', 4);
  }
  cloud(ctx, 300, 62, 0.8, '#ffffff', 0.9);
  gull(ctx, 356, 104, 0.95, '#5a7a8c');
  if (!alt('bird')) gull(ctx, 414, 84, 1.1, '#5a7a8c');
  gull(ctx, 468, 118, 0.8, '#7a97a8');
  // Dunes.
  poly(ctx, [[-10, 330], [150, 262], [330, 318], [470, 276], [590, 330], [590, 510], [-10, 510]], '#f0cf96');
  poly(ctx, [[-10, 392], [180, 330], [380, 384], [590, 344], [590, 510], [-10, 510]], '#e8bd7e');
  ctx.fillStyle = '#e2ae66';
  ctx.fillRect(0, 436, STAGE_W, STAGE_H - 436);
  speckle(ctx, 83, 380, 498, 70, '#c98f45', 0.25);
  // Palms; the right one drops a coconut on the right panel.
  palm(ctx, 104, 448, 1.02, 44, 3);
  const rightPalm = palm(ctx, 512, 452, 1.08, -46, alt('coconuts') ? 2 : 3);
  void rightPalm;
  // Tent with stripes and a pennant that vanishes.
  poly(ctx, [[226, 428], [394, 428], [310, 238]], '#f4e3c2');
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(226, 428);
  ctx.lineTo(394, 428);
  ctx.lineTo(310, 238);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = '#c7503f';
  for (const dx of [-64, -22, 22, 64]) {
    poly(ctx, [[310 + dx * 0.28, 238], [310 + dx, 428], [310 + dx + 26, 428], [310 + dx * 0.28 + 10, 238]], '#c7503f');
  }
  ctx.restore();
  poly(ctx, [[282, 428], [338, 428], [310, 330]], '#5d4030');
  poly(ctx, [[282, 428], [310, 330], [296, 428]], '#7a5540');
  line(ctx, 310, 238, 310, 204, '#6e4525', 4);
  if (!alt('tentflag')) poly(ctx, [[310, 204], [348, 214], [310, 226]], '#2fb3a6');
  line(ctx, 238, 420, 204, 452, '#8a6238', 2.5);
  line(ctx, 382, 420, 416, 452, '#8a6238', 2.5);
  // Camel resting by the tent; its saddle blanket changes colour.
  ctx.fillStyle = '#c98f52';
  ellipse(ctx, 462, 398, 52, 30, '#c98f52');
  ellipse(ctx, 446, 366, 26, 20, '#d69c5e');
  ctx.strokeStyle = '#c98f52';
  ctx.lineWidth = 17;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(498, 386);
  ctx.quadraticCurveTo(524, 348, 512, 318);
  ctx.stroke();
  ellipse(ctx, 512, 310, 17, 12, '#d69c5e', 0.35);
  ellipse(ctx, 526, 316, 9, 6, '#c98f52', 0.35);
  circle(ctx, 514, 306, 2.8, '#26303a');
  poly(ctx, [[498, 300], [502, 288], [508, 300]], '#c98f52');
  ctx.strokeStyle = '#b57e42';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(430, 420);
  ctx.lineTo(424, 452);
  ctx.moveTo(492, 420);
  ctx.lineTo(498, 452);
  ctx.stroke();
  ellipse(ctx, 420, 456, 13, 6, '#b57e42');
  ellipse(ctx, 502, 456, 13, 6, '#b57e42');
  const saddle = alt('saddle') ? '#2f7d8c' : '#a03d63';
  rr(ctx, 424, 352, 58, 34, 8);
  ctx.fillStyle = saddle;
  ctx.fill();
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(424, 378, 58, 5);
  for (let i = 0; i < 5; i += 1) circle(ctx, 434 + i * 12, 368, 3.4, '#f2c14e');
  line(ctx, 414, 392, 398, 424, '#b57e42', 6);
  // Cactus with a flower that changes colour.
  ctx.fillStyle = '#3f9a52';
  rr(ctx, 150, 330, 26, 104, 13);
  ctx.fill();
  rr(ctx, 122, 356, 18, 44, 9);
  ctx.fill();
  rr(ctx, 122, 388, 34, 16, 8);
  ctx.fill();
  rr(ctx, 186, 344, 18, 52, 9);
  ctx.fill();
  rr(ctx, 172, 382, 32, 16, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  line(ctx, 163, 342, 163, 424, 'rgba(255,255,255,0.35)', 2);
  const bloom = alt('cactus') ? '#f2c14e' : '#e86a92';
  for (let i = 0; i < 6; i += 1) {
    const ang = (i / 6) * Math.PI * 2;
    ellipse(ctx, 163 + Math.cos(ang) * 9, 322 + Math.sin(ang) * 7, 8, 5.5, bloom, ang);
  }
  circle(ctx, 163, 322, 5, '#fdf3d8');
  // Clay jars by the tent; one's painted band changes.
  const jar = (x, y, s, bandColor) => {
    ctx.fillStyle = '#b56a41';
    ctx.beginPath();
    ctx.moveTo(x - 9 * s, y - 44 * s);
    ctx.quadraticCurveTo(x - 24 * s, y - 30 * s, x - 20 * s, y - 8 * s);
    ctx.quadraticCurveTo(x - 16 * s, y, x, y);
    ctx.quadraticCurveTo(x + 16 * s, y, x + 20 * s, y - 8 * s);
    ctx.quadraticCurveTo(x + 24 * s, y - 30 * s, x + 9 * s, y - 44 * s);
    ctx.closePath();
    ctx.fill();
    ellipse(ctx, x, y - 44 * s, 10 * s, 4 * s, '#8f4f2c');
    ctx.strokeStyle = bandColor;
    ctx.lineWidth = 4 * s;
    ctx.beginPath();
    ctx.moveTo(x - 21 * s, y - 24 * s);
    ctx.quadraticCurveTo(x, y - 17 * s, x + 21 * s, y - 24 * s);
    ctx.stroke();
  };
  jar(196, 466, 1, alt('jar') ? '#2fb3a6' : '#f4e3c2');
  jar(238, 472, 0.78, '#f4e3c2');
  // Woven rug in the foreground; its middle stripe changes.
  poly(ctx, [[238, 500], [392, 500], [368, 462], [262, 462]], '#a03d63');
  poly(ctx, [[252, 500], [378, 500], [358, 470], [272, 470]], alt('rug') ? '#2fb3a6' : '#f2c14e');
  poly(ctx, [[272, 500], [358, 500], [346, 478], [284, 478]], '#a03d63');
  // Oasis pool glinting at the left.
  ellipse(ctx, 84, 472, 66, 17, '#5db8c9');
  ellipse(ctx, 84, 468, 52, 12, '#8fd4de');
  ellipse(ctx, 64, 466, 20, 4, 'rgba(255,255,255,0.7)');
}

/* ------------------------------------------------------------------ coral library */

function fishShape(ctx, x, y, s, body, fin, flip = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip * s, s);
  ellipse(ctx, 0, 0, 24, 12, body);
  poly(ctx, [[-20, 0], [-36, -13], [-34, 0], [-36, 13]], fin);
  poly(ctx, [[-4, -10], [8, -20], [12, -8]], fin);
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(8, 0, 9, -1.1, 1.1);
  ctx.stroke();
  circle(ctx, 15, -3, 3, '#16303f');
  circle(ctx, 16, -4, 1.1, '#ffffff');
  ctx.restore();
}

function seaweed(ctx, x, y, h, color, seed) {
  const rand = rng(seed);
  ctx.strokeStyle = color;
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i += 1) {
    const sway = (rand() - 0.5) * 44;
    ctx.beginPath();
    ctx.moveTo(x + i * 13 - 13, y);
    ctx.bezierCurveTo(x + sway, y - h * 0.35, x - sway, y - h * 0.7, x + sway * 0.7 + i * 13 - 13, y - h);
    ctx.stroke();
  }
}

function coralBranch(ctx, x, y, s, color) {
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  const branch = (bx, by, ang, len, w, depth) => {
    if (depth === 0 || len < 7) {
      circle(ctx, bx, by, w * 0.75, color);
      return;
    }
    const nx = bx + Math.cos(ang) * len;
    const ny = by + Math.sin(ang) * len;
    line(ctx, bx, by, nx, ny, color, w);
    branch(nx, ny, ang - 0.42, len * 0.74, w * 0.72, depth - 1);
    branch(nx, ny, ang + 0.36, len * 0.78, w * 0.72, depth - 1);
  };
  branch(x, y, -Math.PI / 2, 34 * s, 11 * s, 4);
}

function paintCoral(ctx, alt) {
  const water = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  water.addColorStop(0, '#2a7fa8');
  water.addColorStop(0.6, '#175d86');
  water.addColorStop(1, '#0f4468');
  ctx.fillStyle = water;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  // Sun shafts from the surface.
  ctx.fillStyle = 'rgba(190,235,255,0.13)';
  for (const [x, w] of [[70, 46], [210, 62], [380, 52], [500, 40]]) {
    poly(ctx, [[x, 0], [x + w, 0], [x + w + 92, 430], [x + 70, 430]], 'rgba(190,235,255,0.12)');
  }
  ellipse(ctx, 290, 6, 330, 20, 'rgba(220,245,255,0.35)');
  // Sandy floor.
  ctx.fillStyle = '#e6cf9e';
  ctx.beginPath();
  ctx.moveTo(0, 452);
  ctx.quadraticCurveTo(150, 430, 300, 448);
  ctx.quadraticCurveTo(450, 464, STAGE_W, 446);
  ctx.lineTo(STAGE_W, STAGE_H);
  ctx.lineTo(0, STAGE_H);
  ctx.closePath();
  ctx.fill();
  speckle(ctx, 91, 452, 498, 60, '#c9ab72', 0.4);
  // Jellyfish drifting at the top left; repainted on the right.
  const jelly = alt('jelly') ? '#5ad0c8' : '#f2a7d8';
  const jellyDark = alt('jelly') ? '#2fa8a0' : '#e07bb8';
  glow(ctx, 104, 118, 58, alt('jelly') ? 'rgba(90,208,200,0.35)' : 'rgba(242,167,216,0.35)');
  ctx.beginPath();
  ctx.arc(104, 122, 34, Math.PI, 0);
  ctx.quadraticCurveTo(120, 140, 104, 134);
  ctx.quadraticCurveTo(88, 140, 70, 122);
  ctx.closePath();
  ctx.fillStyle = jelly;
  ctx.fill();
  circle(ctx, 92, 106, 5, 'rgba(255,255,255,0.55)');
  circle(ctx, 114, 98, 4, 'rgba(255,255,255,0.45)');
  ctx.strokeStyle = jellyDark;
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  for (let i = 0; i < 5; i += 1) {
    const tx = 80 + i * 12;
    ctx.beginPath();
    ctx.moveTo(tx, 134);
    ctx.bezierCurveTo(tx - 8, 156, tx + 8, 172, tx - 3, 196);
    ctx.stroke();
  }
  // A school of fish; one is missing on the right.
  fishShape(ctx, 238, 128, 0.85, '#f2a03d', '#e07b39', 1);
  if (!alt('fish')) fishShape(ctx, 306, 104, 0.95, '#f2c14e', '#e8a03d', 1);
  fishShape(ctx, 372, 134, 0.8, '#f2a03d', '#e07b39', 1);
  fishShape(ctx, 282, 168, 0.7, '#7fd0e8', '#4aa8c9', 1);
  fishShape(ctx, 428, 96, 0.75, '#f28bb0', '#e86a92', 1);
  fishShape(ctx, 486, 150, 0.65, '#7fd0e8', '#4aa8c9', 1);
  // Bubble column; two bubbles pop on the right.
  const bubbles = [[196, 300, 7], [188, 268, 9], [200, 234, 6], [190, 202, 10], [202, 168, 7]];
  bubbles.forEach(([bx, by, br], i) => {
    if (alt('bubbles') && (i === 1 || i === 3)) return;
    ctx.strokeStyle = 'rgba(220,245,255,0.85)';
    ctx.lineWidth = 2;
    circle(ctx, bx, by, br, 'rgba(220,245,255,0.14)');
    ctx.stroke();
    circle(ctx, bx - br * 0.35, by - br * 0.35, br * 0.28, 'rgba(255,255,255,0.8)');
  });
  // Turtle cruising through the middle; a shell spot vanishes.
  ellipse(ctx, 330, 306, 58, 36, '#4e9a6a');
  ellipse(ctx, 330, 298, 46, 28, '#67b57f');
  ctx.strokeStyle = 'rgba(30,90,55,0.6)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(330, 298, 30, 18, 0, 0, Math.PI * 2);
  ctx.stroke();
  circle(ctx, 306, 290, 7, '#3c7d54');
  circle(ctx, 348, 310, 6, '#3c7d54');
  if (!alt('turtle')) circle(ctx, 356, 284, 6.5, '#3c7d54');
  circle(ctx, 398, 292, 15, '#7fc48f');
  circle(ctx, 404, 288, 3, '#16303f');
  ellipse(ctx, 366, 330, 20, 9, '#67b57f', 0.6);
  ellipse(ctx, 292, 330, 20, 9, '#67b57f', -0.6);
  ellipse(ctx, 300, 272, 17, 8, '#67b57f', -0.5);
  // Coral gardens and seaweed.
  coralBranch(ctx, 52, 462, 1.15, '#f28b6a');
  coralBranch(ctx, 96, 470, 0.8, '#e86a92');
  if (!alt('coral')) coralBranch(ctx, 538, 466, 1.05, '#f2a03d');
  coralBranch(ctx, 492, 474, 0.7, '#f28b6a');
  seaweed(ctx, 150, 470, 120, '#2f9a6a', 93);
  seaweed(ctx, 430, 474, 96, '#37a878', 94);
  ellipse(ctx, 160, 462, 34, 16, '#e86a92');
  ellipse(ctx, 452, 466, 28, 13, '#7a6fd0');
  for (let i = 0; i < 6; i += 1) circle(ctx, 140 + i * 9, 456 - (i % 2) * 5, 4, '#f2a7c3');
  // Treasure chest; its big gem is gone on the right.
  rr(ctx, 66, 436, 84, 42, 6);
  ctx.fillStyle = '#7a4a28';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(108, 438, 42, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = '#8f5a30';
  ctx.fill();
  ctx.fillStyle = '#5d3820';
  ctx.fillRect(66, 434, 84, 7);
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(100, 404, 16, 74);
  rr(ctx, 98, 432, 20, 24, 4);
  ctx.fill();
  circle(ctx, 108, 442, 4.5, '#7a4a28');
  if (!alt('gem')) {
    poly(ctx, [[108, 392], [122, 406], [108, 424], [94, 406]], '#5ad0e8');
    poly(ctx, [[108, 392], [122, 406], [94, 406]], '#a8ecf7');
    glow(ctx, 108, 406, 30, 'rgba(120,220,245,0.45)');
  }
  circle(ctx, 78, 482, 7, '#f2c14e');
  circle(ctx, 94, 486, 6, '#f2c14e');
  circle(ctx, 134, 484, 6.5, '#f2c14e');
  // Starfish on the sand; repainted on the right.
  star(ctx, 268, 472, 19, alt('starfish') ? '#7a6fd0' : '#f28b6a', -Math.PI / 2 + 0.3);
  circle(ctx, 268, 472, 3.4, 'rgba(255,255,255,0.7)');
  star(ctx, 356, 484, 13, '#f2a03d', 0.4);
  // Octopus librarian with a book that changes colour.
  ctx.strokeStyle = '#b56fd0';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  for (const dx of [-30, -12, 12, 30]) {
    ctx.beginPath();
    ctx.moveTo(478 + dx, 424);
    ctx.quadraticCurveTo(478 + dx * 1.5, 448, 478 + dx * 1.7, 436);
    ctx.stroke();
  }
  ellipse(ctx, 478, 388, 36, 40, '#c983e0');
  circle(ctx, 462, 362, 6, '#a85fc4');
  circle(ctx, 492, 356, 5, '#a85fc4');
  circle(ctx, 464, 392, 6.5, '#ffffff');
  circle(ctx, 492, 392, 6.5, '#ffffff');
  circle(ctx, 465, 393, 3.2, '#26303a');
  circle(ctx, 493, 393, 3.2, '#26303a');
  ctx.strokeStyle = '#7a3d96';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(478, 404, 9, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  const book = alt('book') ? '#2f9a6a' : '#c73e3a';
  poly(ctx, [[478, 428], [446, 420], [446, 450], [478, 458]], book);
  poly(ctx, [[478, 428], [510, 420], [510, 450], [478, 458]], book);
  poly(ctx, [[478, 432], [452, 425], [452, 446], [478, 453]], '#fdf6da');
  poly(ctx, [[478, 432], [504, 425], [504, 446], [478, 453]], '#fdf6da');
  line(ctx, 478, 428, 478, 458, 'rgba(0,0,0,0.3)', 2.5);
  // Reading glasses perched on the octopus.
  ctx.strokeStyle = '#f2c14e';
  ctx.lineWidth = 2.5;
  circle(ctx, 464, 392, 11, null);
  ctx.stroke();
  circle(ctx, 492, 392, 11, null);
  ctx.stroke();
  line(ctx, 475, 392, 481, 392, '#f2c14e', 2.5);
}

/* ------------------------------------------------------------------ the levels */

export const LEVELS = [
  {
    name: 'Lantern Market',
    place: 'Dusk in the old lane',
    seconds: 150,
    paint: paintMarket,
    diffs: [
      { id: 'moon', x: 86, y: 74, r: 42, label: 'the moon is whole' },
      { id: 'lantern', x: 420, y: 157, r: 36, label: 'a lantern turned teal' },
      { id: 'cat', x: 358, y: 162, r: 38, label: 'the roof cat slipped away' },
      { id: 'window', x: 91, y: 274, r: 34, label: 'a window went dark' },
      { id: 'awning', x: 321, y: 332, r: 46, label: 'the middle awning changed colour' },
      { id: 'crates', x: 40, y: 390, r: 38, label: 'the top crate is missing' },
    ],
  },
  {
    name: 'Harbour Morning',
    place: 'First light over the pier',
    seconds: 150,
    paint: paintHarbour,
    diffs: [
      { id: 'gull', x: 330, y: 96, r: 36, label: 'a gull flew off' },
      { id: 'lighthouse', x: 484, y: 211, r: 40, label: 'the lighthouse band turned blue' },
      { id: 'emblem', x: 238, y: 322, r: 38, label: 'the sail lost its sun emblem' },
      { id: 'flag', x: 80, y: 339, r: 38, label: 'the pier flag changed colour' },
      { id: 'buoy', x: 316, y: 452, r: 38, label: 'the buoy was repainted green' },
      { id: 'anchor', x: 174, y: 468, r: 38, label: 'the anchor is gone' },
    ],
  },
  {
    name: 'Panda Tea Garden',
    place: 'A quiet hour by the pond',
    seconds: 170,
    paint: paintGarden,
    diffs: [
      { id: 'blossom', x: 468, y: 300, r: 58, label: 'the cherry blossom faded' },
      { id: 'ornament', x: 334, y: 180, r: 34, label: 'a roof ornament vanished' },
      { id: 'lantern', x: 71, y: 362, r: 38, label: 'the stone lantern went out' },
      { id: 'teapot', x: 302, y: 386, r: 40, label: 'the teapot changed colour' },
      { id: 'panda', x: 508, y: 416, r: 42, label: 'the panda ate its bamboo' },
      { id: 'lily', x: 118, y: 446, r: 34, label: 'the lily flower turned gold' },
      { id: 'koi', x: 262, y: 458, r: 42, label: 'a koi swam away' },
    ],
  },
  {
    name: 'Alpine Observatory',
    place: 'Aurora over the snowfield',
    seconds: 180,
    paint: paintObservatory,
    diffs: [
      { id: 'aurora', x: 300, y: 72, r: 52, label: 'the green aurora faded' },
      { id: 'comet', x: 140, y: 72, r: 42, label: 'the comet streaked away' },
      { id: 'slit', x: 450, y: 282, r: 46, label: 'the dome slit is shut' },
      { id: 'pinestar', x: 268, y: 316, r: 36, label: 'the pine lost its star' },
      { id: 'cabin', x: 130, y: 350, r: 36, label: 'a cabin window went dark' },
      { id: 'scarf', x: 152, y: 446, r: 40, label: "the snowman's scarf changed colour" },
      { id: 'sled', x: 516, y: 462, r: 44, label: 'the sled was taken out' },
    ],
  },
  {
    name: 'Desert Oasis',
    place: 'Shade, dates and a patient camel',
    seconds: 190,
    paint: paintOasis,
    diffs: [
      { id: 'bird', x: 414, y: 84, r: 36, label: 'a bird drifted off' },
      { id: 'coconuts', x: 466, y: 292, r: 42, label: 'a coconut dropped' },
      { id: 'tentflag', x: 329, y: 214, r: 36, label: 'the tent pennant is gone' },
      { id: 'cactus', x: 163, y: 322, r: 36, label: 'the cactus flower turned gold' },
      { id: 'saddle', x: 453, y: 368, r: 42, label: "the camel's blanket changed colour" },
      { id: 'jar', x: 196, y: 442, r: 38, label: "a jar's painted band changed" },
      { id: 'rug', x: 315, y: 482, r: 44, label: "the rug's stripe changed colour" },
    ],
  },
  {
    name: 'Coral Library',
    place: 'The octopus is reading again',
    seconds: 210,
    paint: paintCoral,
    diffs: [
      { id: 'jelly', x: 104, y: 128, r: 48, label: 'the jellyfish turned teal' },
      { id: 'fish', x: 306, y: 104, r: 42, label: 'a fish left the school' },
      { id: 'bubbles', x: 194, y: 236, r: 44, label: 'two bubbles popped' },
      { id: 'turtle', x: 356, y: 284, r: 38, label: 'a shell spot vanished' },
      { id: 'coral', x: 538, y: 400, r: 50, label: 'a coral branch broke off' },
      { id: 'gem', x: 108, y: 408, r: 38, label: 'the big gem is missing' },
      { id: 'starfish', x: 268, y: 472, r: 36, label: 'the starfish turned violet' },
      { id: 'book', x: 478, y: 438, r: 42, label: "the octopus's book changed colour" },
    ],
  },
];
