#!/usr/bin/env node
/**
 * Read-only mirror from ../model-atlas-site -> ./dist-web + injects client shell & PWA assets.
 * Never modifies ../model-atlas-site.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SOURCE_SITE = process.env.SQX_SITE_DIR
  ? path.resolve(process.env.SQX_SITE_DIR)
  : path.resolve(ROOT, '..', 'model-atlas-site');
const SHELL_DIR = path.join(ROOT, 'client-shell');
const ICONS_DIR = path.join(ROOT, 'src-tauri', 'icons');
const DIST = path.join(ROOT, 'dist-web');

const profileArg = process.argv.find((a) => a.startsWith('--profile='));
const profile = profileArg ? profileArg.split('=')[1] : 'desktop';

if (!fs.existsSync(path.join(SOURCE_SITE, 'index.html'))) {
  console.error('Source site not found:', SOURCE_SITE);
  process.exit(1);
}

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

let fileCount = 0;
let totalBytes = 0;

function shouldSkip(relPosix) {
  if (relPosix.startsWith('.')) return true;
  if (relPosix.endsWith('.bak') || relPosix.endsWith('.tmp')) return true;
  if (profile === 'mobile' && relPosix.startsWith('vendor/pyodide/')) return true;
  return false;
}

function copyTree(srcDir, dstDir, relPrefix = '') {
  fs.mkdirSync(dstDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const rel = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;
    if (shouldSkip(rel)) continue;
    const srcPath = path.join(srcDir, entry.name);
    const dstPath = path.join(dstDir, entry.name);
    if (entry.isDirectory()) {
      copyTree(srcPath, dstPath, rel);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, dstPath);
      fileCount += 1;
      totalBytes += fs.statSync(dstPath).size;
    }
  }
}

copyTree(SOURCE_SITE, DIST);

// Copy client shell assets into dist-web root
for (const name of ['sqx-client-shell.js', 'sqx-client-shell.css', 'manifest.webmanifest', 'sw.js', 'app-preview.html']) {
  const src = path.join(SHELL_DIR, name);
  if (fs.existsSync(src)) {
    const dst = path.join(DIST, name);
    fs.copyFileSync(src, dst);
    fileCount += 1;
    totalBytes += fs.statSync(dst).size;
  }
}

// Copy web/PWA icons into dist-web/icons/
const dstIcons = path.join(DIST, 'icons');
fs.mkdirSync(dstIcons, { recursive: true });
for (const iconName of ['icon-192.png', 'icon-512.png', '128x128.png']) {
  const src = path.join(ICONS_DIR, iconName);
  if (fs.existsSync(src)) {
    const dst = path.join(dstIcons, iconName);
    fs.copyFileSync(src, dst);
    fileCount += 1;
    totalBytes += fs.statSync(dst).size;
  }
}

// Inject PWA metadata + client runtime bridge into dist-web/index.html only
const indexPath = path.join(DIST, 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');
const benchMetaMatch = html.match(/name="sqx-bench-ver"\s+content="([^"]+)"/);
const benchVer = benchMetaMatch ? benchMetaMatch[1] : 'unknown';

const headInject = [
  '<link rel="manifest" href="manifest.webmanifest">',
  '<meta name="theme-color" content="#ffffff">',
  '<meta name="apple-mobile-web-app-capable" content="yes">',
  '<meta name="apple-mobile-web-app-status-bar-style" content="default">',
  '<meta name="apple-mobile-web-app-title" content="三七弦">',
  '<link rel="apple-touch-icon" href="icons/icon-192.png">',
  '<link rel="stylesheet" href="sqx-client-shell.css?v=1">',
].join('\n');

const scriptInject = '<script defer src="sqx-client-shell.js?v=1"></script>';

if (!html.includes('sqx-client-shell.css')) {
  html = html.replace('</head>', `${headInject}\n</head>`);
}
if (!html.includes('sqx-client-shell.js')) {
  html = html.replace('</body>', `${scriptInject}\n</body>`);
}
fs.writeFileSync(indexPath, html, 'utf8');

const manifest = {
  appVersion: '1.0.0',
  profile,
  sourceBenchVer: benchVer,
  fileCount,
  totalBytes,
  totalMB: (totalBytes / (1024 * 1024)).toFixed(2),
  syncedAt: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
};
fs.writeFileSync(path.join(DIST, 'client-manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');

console.log(`Synced dist-web (${profile}): ${fileCount} files, ${manifest.totalMB} MB, bench=${benchVer}`);
