// Mirror Market's hand-in program (Node 22, standard library only).
//
// The game itself is the game/ folder beside this file: static files a desktop
// browser plays offline, every picture painted in code, no build step and no
// network. This program copies game/ and screenshots/ into the output
// directory and writes dossier.json there with the vendored make.fun library —
// the summary the judge reads, screenshots first.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// To play locally, serve game/ with any static server and open index.html.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps: four screenshots at most, each under 256 KiB, and a
// dossier text budget the six scene painters fit inside comfortably.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The gate wants 3 or 4 screenshots, each under 256 KiB, and a playable
// game/index.html. Refuse early, in plain words, rather than handing the
// judge a dossier with a missing cover or an oversized frame.
const shotFiles = existsSync(join(here, 'screenshots'))
  ? readdirSync(join(here, 'screenshots')).filter((name) => !name.startsWith('.'))
  : [];
const problems: string[] = [];
if (shotFiles.length < 3 || shotFiles.length > 4) {
  problems.push(
    `screenshots/ holds ${shotFiles.length} images: hand in 3 or 4 ` +
      '(the market, the harbour, the observatory, the win screen)',
  );
}
for (const name of shotFiles) {
  const bytes = statSync(join(here, 'screenshots', name)).size;
  if (bytes > caps.screenshots.max_bytes) {
    problems.push(`screenshots/${name} is ${bytes} bytes (max ${caps.screenshots.max_bytes})`);
  }
}
if (!existsSync(join(here, 'game', 'index.html'))) {
  problems.push('game/index.html is missing: the game must open from static files');
}
if (problems.length > 0) {
  for (const problem of problems) process.stderr.write(`mirror market: ${problem}\n`);
  process.exit(1);
}

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  const shots = readdirSync(join(out, 'screenshots'))
    .filter((name) => !name.startsWith('.'))
    .sort();
  process.stdout.write(
    `mirror market: handed in game/, ${shots.length} screenshots (${shots.join(', ')}) ` +
      `and dossier.json (${dossier.length} bytes)\n`,
  );
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  process.stderr.write(`mirror market: no dossier written: ${err.message}\n`);
  process.exitCode = 1;
}
