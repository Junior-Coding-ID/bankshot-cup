// Runs every test module in this folder (files ending in .test.js).
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { summary } from './harness.js';

const dir = dirname(fileURLToPath(import.meta.url));
const files = readdirSync(dir).filter((f) => f.endsWith('.test.js')).sort();
for (const f of files) {
  await import(join(dir, f));
}
summary();
