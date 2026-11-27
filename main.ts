// Hearth — the hand-in program (Node 22, standard library only).
// The site is plain static files under app/ (index.html, CSS and ES
// modules, no build step) with 3 or 4 screenshots under screenshots/.
// This program copies app/ and screenshots/ beside this file into
// /output (or $MAKEFUN_OUTPUT_DIR outside the grader) and writes
// /output/dossier.json with the vendored make.fun library, so the
// judge can read the site's first load, its source and its screenshots.
//
// vendor/makefun-frontend.ts is the kit's copy, unchanged: the scorer
// rebuilds the dossier with its own copy and compares byte for byte.
//
// Verify locally before entering:
//   node serve.ts            (open http://localhost:8080)
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'app'), join(outputDir, 'app'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// The scorer's own caps: the text cap shapes the dossier's bytes; the
// other limits refuse an entry the scorer would refuse anyway (more
// than 4 screenshots or one over 256 KiB; more than 993 entries or
// 16 MiB under app/).
const dossierPath = join(outputDir, 'dossier.json');
writeFileSync(
  dossierPath,
  buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

// A one-line receipt on stdout, so a local run shows what it handed in.
console.log(`Hearth handed in: ${outputDir}/app + ${outputDir}/screenshots, dossier ${statSync(dossierPath).size} bytes`);
