#!/usr/bin/env node
// Minimal static server for local use and tests (no dependencies). Serves the repo root
// (or dist/ with --dist). Open http://localhost:5173/src/ui/pwa/
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, resolve, dirname, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.md': 'text/markdown; charset=utf-8' };

export function startServer({ port = 5173, dir = ROOT, quiet = false } = {}) {
  const base = resolve(dir);
  const server = createServer(async (req, res) => {
    try {
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      let file = normalize(join(base, p));
      if (!file.startsWith(base)) { res.writeHead(403).end(); return; }
      if ((await stat(file).catch(() => null))?.isDirectory()) file = join(file, 'index.html');
      const body = await readFile(file);
      res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache' });
      res.end(body);
    } catch {
      res.writeHead(404, { 'content-type': 'text/plain' }).end('404');
    }
  });
  return new Promise((ok) => server.listen(port, '127.0.0.1', () => {
    const actual = server.address().port;
    if (!quiet) console.log(`Sirviendo ${base} en http://localhost:${actual}/${dir === ROOT ? 'src/ui/pwa/' : ''}`);
    ok({ port: actual, close: () => { server.closeAllConnections?.(); server.close(); } });
  }));
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('serve.mjs')) {
  const useDist = process.argv.includes('--dist');
  const port = Number(process.env.PORT || 5173);
  startServer({ port, dir: useDist ? join(ROOT, 'dist') : ROOT });
}
