// Salt & Ledger — One Day at Gullwater Pier (Node 22, standard library only).
// The game is this directory's game/ folder: plain static files a desktop browser
// loads offline (game/index.html and its ES modules, no library, no network).
// This program hands it in: it copies game/ and screenshots/ beside this file into
// the output directory and writes dossier.json there with the vendored make.fun
// library. It cleans only the CONTENTS of the output directory (in the grader that
// directory is a root-owned mount point and must never be removed itself), writes
// copies with plain 0644/0755 modes, and is deterministic: two runs over the same
// repository produce byte-identical output.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it by opening game/index.html in a desktop browser.

import { chmodSync, copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
// Clean only the contents of the output directory, never the directory itself.
for (const name of readdirSync(out)) rmSync(join(out, name), { recursive: true, force: true });

// Copy a tree in sorted order with fixed modes, so output bytes and modes are stable.
function copyTree(src: string, dst: string): void {
  mkdirSync(dst, { recursive: true });
  chmodSync(dst, 0o755);
  for (const name of readdirSync(src).sort()) {
    const from = join(src, name);
    const to = join(dst, name);
    if (statSync(from).isDirectory()) copyTree(from, to);
    else { copyFileSync(from, to); chmodSync(to, 0o644); }
  }
}
copyTree(join(here, 'game'), join(out, 'game'));
if (existsSync(join(here, 'screenshots'))) copyTree(join(here, 'screenshots'), join(out, 'screenshots'));
else { mkdirSync(join(out, 'screenshots'), { recursive: true }); chmodSync(join(out, 'screenshots'), 0o755); }

// The scorer's own caps: only text_max_bytes shapes the dossier bytes; the others
// refuse an entry the scorer would refuse.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
chmodSync(join(out, 'dossier.json'), 0o644);
