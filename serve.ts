// BANKSHOT CUP dev server: serves game/ statically on localhost:8080 and
// accepts screenshot captures (POST /__capture, X-Filename) from the game's
// own ?shot= replay pages. Node standard library only.
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('./', import.meta.url));
const gameDir = join(root, 'game');
const shotsDir = join(root, 'screenshots');
const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
};

const server = createServer((req, res) => {
  const url = new URL(req.url || '/', 'http://localhost');
  if (req.method === 'POST' && url.pathname === '/__capture') {
    const name = req.headers['x-filename'];
    if (typeof name !== 'string' || !/^[A-Za-z0-9._-]+$/.test(name)) {
      res.writeHead(400);
      res.end('bad filename');
      return;
    }
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      writeFileSync(join(shotsDir, name), Buffer.concat(chunks));
      res.writeHead(200);
      res.end('captured ' + name);
    });
    return;
  }
  const path = normalize(join(gameDir, url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname)));
  if (!path.startsWith(gameDir) || !existsSync(path)) {
    res.writeHead(404);
    res.end('not found');
    return;
  }
  res.writeHead(200, { 'Content-Type': types[extname(path)] || 'application/octet-stream' });
  res.end(readFileSync(path));
});

server.listen(8080, () => {
  // eslint-disable-next-line no-console
  console.log('BANKSHOT CUP dev server: http://localhost:8080');
});
