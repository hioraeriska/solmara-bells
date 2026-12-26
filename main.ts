// SOLMARA hand-in program: copies game/ and screenshots/ to the output
// directory and writes dossier.json with the kit's buildDossier library.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const repoDir = import.meta.dirname;

if (!existsSync(join(repoDir, 'game', 'index.html'))) throw new Error('game/index.html missing');
if (!existsSync(join(repoDir, 'screenshots'))) throw new Error('screenshots/ missing');
mkdirSync(outDir, { recursive: true });
cpSync(join(repoDir, 'game'), join(outDir, 'game'), { recursive: true });
cpSync(join(repoDir, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log('SOLMARA dossier written: ' + dossier.length + ' bytes');
