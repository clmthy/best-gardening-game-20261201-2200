// Sunpetal Garden — the program that hands the game in (Node 22, standard
// library only). It copies game/ and screenshots/ from beside this file into
// the output directory and writes dossier.json there with the vendored
// make.fun library, so the judge can read the game from one summary file.
//
// Run it locally the same way the grader does:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Outside the grader MAKEFUN_OUTPUT_DIR stands in for /output; inside the
// grader the program runs twice and both runs must write the same bytes,
// which they do, because buildDossier is a pure function of the copied files.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps for this bounty: the text budget shapes the dossier's
// bytes, and the rest refuse an entry the scorer would refuse (more than 4
// screenshots, one over 256 KiB, more than 993 files in game/ or 48 MiB of
// game files in all, or a path under game/ over 1000 bytes).
const dossierCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function countTree(dir: string): { files: number; bytes: number } {
  let files = 0;
  let bytes = 0;
  const walk = (d: string): void => {
    for (const entry of readdirSync(d, { withFileTypes: true })) {
      const path = join(d, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.isFile()) {
        files += 1;
        bytes += statSync(path).size;
      }
    }
  };
  walk(dir);
  return { files, bytes };
}

function main(): void {
  mkdirSync(outDir, { recursive: true });
  cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
  mkdirSync(join(outDir, 'screenshots'), { recursive: true });
  if (existsSync(join(repoRoot, 'screenshots'))) {
    cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
  }
  try {
    writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, dossierCaps));
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    // buildDossier stops at the first refusal; say what it met and what the
    // tree looks like, so a local run shows the problem before submitting.
    const game = countTree(join(outDir, 'game'));
    const shots = existsSync(join(outDir, 'screenshots'))
      ? readdirSync(join(outDir, 'screenshots')).filter((n) => !n.startsWith('.'))
      : [];
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    console.error(`  game/: ${game.files} files, ${game.bytes} bytes; screenshots/: ${shots.join(', ') || 'none'}`);
    process.exitCode = 1;
  }
}

main();
