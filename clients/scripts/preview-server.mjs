#!/usr/bin/env node
/**
 * Ultra-light zero-dependency live preview server for dist-web/ (default 127.0.0.1:8780).
 * Serves /app-preview.html (dual desktop+mobile preview studio) and /index.html (full App).
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.resolve(__dirname, '..', 'dist-web');
const HOST = process.env.HOST || '127.0.0.1';
const PORT = Number(process.env.PORT || 8780);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.wasm': 'application/wasm',
};

if (!fs.existsSync(path.join(DIST, 'index.html'))) {
  console.error('dist-web/index.html missing. Run `npm run sync` first.');
  process.exit(1);
}

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);

  if (urlPath.startsWith('/api/')) {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    if (urlPath === '/api/auth/me') {
      res.end(JSON.stringify({ user: null }));
    } else if (urlPath === '/api/config') {
      res.end(JSON.stringify({ access_mode: 'free_beta', stats: { total_users: 7, total_study_seconds: 0 } }));
    } else if (urlPath === '/api/health') {
      res.end(JSON.stringify({ ok: true, mode: 'local-client-preview' }));
    } else {
      res.end(JSON.stringify({ ok: true, items: [], data: {} }));
    }
    return;
  }

  const rel = urlPath === '/' ? 'app-preview.html' : urlPath.replace(/^\/+/, '');
  const full = path.resolve(DIST, rel);
  if (!full.startsWith(DIST) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
    return;
  }

  const ext = path.extname(full).toLowerCase();
  res.writeHead(200, {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Cache-Control': 'no-cache',
  });
  fs.createReadStream(full).pipe(res);
});

server.listen(PORT, HOST, () => {
  console.log(`Sanqixian Client Preview ready:`);
  console.log(`  Dual-Device Studio : http://${HOST}:${PORT}/app-preview.html`);
  console.log(`  Full App View      : http://${HOST}:${PORT}/index.html?sqx_client_preview=1#/workspace`);
});
