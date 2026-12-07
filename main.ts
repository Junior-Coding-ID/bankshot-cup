// BANKSHOT CUP — entrypoint: copies game/ + screenshots/ to the output directory
// and writes dossier.json with buildDossier from vendor/makefun-game.ts.
// Node 22 standard library only. Erasable TypeScript: no enums, no namespaces,
// no parameter properties, no imports of anything but node: modules and the
// vendored dossier library. Paths resolve from import.meta.url; the output
// directory defaults to /output and honours MAKEFUN_OUTPUT_DIR.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const repoRoot = fileURLToPath(new URL('./', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function clearOutputContents(dir: string): void {
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
    return;
  }
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

function copyTree(src: string, dst: string): void {
  mkdirSync(dst, { recursive: true });
  for (const entry of readdirSync(src)) {
    const from = join(src, entry);
    const to = join(dst, entry);
    const st = statSync(from);
    if (st.isDirectory()) {
      copyTree(from, to);
    } else if (st.isFile()) {
      cpSync(from, to);
    } else {
      throw new Error('main: refusing non-file entry in tree: ' + from);
    }
  }
}

function handIn(): void {
  const gameDir = join(repoRoot, 'game');
  const shotsDir = join(repoRoot, 'screenshots');
  if (!existsSync(gameDir)) throw new Error('main: game/ missing in ' + repoRoot);
  if (!existsSync(shotsDir)) throw new Error('main: screenshots/ missing in ' + repoRoot);
  clearOutputContents(outputDir);
  copyTree(gameDir, join(outputDir, 'game'));
  copyTree(shotsDir, join(outputDir, 'screenshots'));
  const dossier = buildDossier(outputDir, CAPS);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
}

handIn();
