#!/usr/bin/env node
/**
 * Zero-dependency ESM standalone sync script for Sanqixian Native Dual-App:
 * - Syncs vendor-data/ (16 offline data/math/ring JS+CSS + 4 SIL OFL-1.1 WOFF2 fonts) -> dist-web/
 * - Mirrors native-ui/ -> dist-web/native/ (removing stale files)
 * - Syncs icons (32x32, 128x128, icon-192, icon-512) -> dist-web/icons/
 * - Syncs client-shell/manifest.webmanifest and client-shell/sw.js -> dist-web/
 * - Generates dist-web/client-manifest.json and verifies every required native asset exists
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SRC_DIR = process.env.SQX_NATIVE_SRC
  ? path.resolve(process.env.SQX_NATIVE_SRC)
  : path.join(ROOT, 'native-ui');
const VENDOR_DIR = path.join(ROOT, 'vendor-data');
const SHELL_DIR = path.join(ROOT, 'client-shell');
const ICONS_DIR = path.join(ROOT, 'src-tauri', 'icons');
const DIST_WEB = process.env.SQX_DIST_DIR
  ? path.resolve(process.env.SQX_DIST_DIR)
  : path.join(ROOT, 'dist-web');
const DST_DIR = path.join(DIST_WEB, 'native');

const cleanFlag = process.argv.includes('--clean');

if (!fs.existsSync(SRC_DIR) || !fs.statSync(SRC_DIR).isDirectory()) {
  console.error(`[sync-native-ui] Source directory not found: ${SRC_DIR}`);
  process.exit(1);
}

if (cleanFlag) {
  fs.rmSync(DIST_WEB, { recursive: true, force: true });
}
fs.mkdirSync(DIST_WEB, { recursive: true });

// Cleanly remove previous native mirror to eliminate stale files
fs.rmSync(DST_DIR, { recursive: true, force: true });
fs.mkdirSync(DST_DIR, { recursive: true });

let fileCount = 0;
let totalBytes = 0;

function shouldSkip(name) {
  if (name === '.DS_Store' || name === 'Thumbs.db') return true;
  if (name.endsWith('.bak') || name.endsWith('.tmp')) return true;
  return false;
}

function copyTree(srcDir, dstDir) {
  fs.mkdirSync(dstDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (shouldSkip(entry.name)) continue;
    const srcPath = path.join(srcDir, entry.name);
    const dstPath = path.join(dstDir, entry.name);
    if (entry.isDirectory()) {
      copyTree(srcPath, dstPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, dstPath);
      fileCount += 1;
      totalBytes += fs.statSync(dstPath).size;
    }
  }
}

// 1. Sync standalone offline data & self-hosted SIL OFL-1.1 fonts (vendor-data/)
let vendorCount = 0;
if (fs.existsSync(VENDOR_DIR) && fs.statSync(VENDOR_DIR).isDirectory()) {
  const before = fileCount;
  copyTree(VENDOR_DIR, DIST_WEB);
  vendorCount = fileCount - before;
}

// 2. Mirror native-ui/ -> dist-web/native/
const beforeNative = fileCount;
copyTree(SRC_DIR, DST_DIR);
const nativeCount = fileCount - beforeNative;

// 3. Ensure required app/PWA icons exist in dist-web/icons/
const dstIconsDir = path.join(DIST_WEB, 'icons');
fs.mkdirSync(dstIconsDir, { recursive: true });
for (const iconName of ['32x32.png', '128x128.png', 'icon-192.png', 'icon-512.png']) {
  const srcIcon = path.join(ICONS_DIR, iconName);
  if (fs.existsSync(srcIcon)) {
    const dstIcon = path.join(dstIconsDir, iconName);
    fs.copyFileSync(srcIcon, dstIcon);
    fileCount += 1;
    totalBytes += fs.statSync(dstIcon).size;
  }
}

// 4. Sync PWA manifest and offline Service Worker into dist-web root
const syncedPwa = [];
for (const pwaFile of ['manifest.webmanifest', 'sw.js']) {
  const srcPwa = path.join(SHELL_DIR, pwaFile);
  if (fs.existsSync(srcPwa)) {
    const dstPwa = path.join(DIST_WEB, pwaFile);
    fs.copyFileSync(srcPwa, dstPwa);
    syncedPwa.push(pwaFile);
    fileCount += 1;
    totalBytes += fs.statSync(dstPwa).size;
  }
}

// 5. Verify all required runtime files exist and are non-empty
const requiredFiles = [
  'native/studio.html',
  'native/desktop.html',
  'native/mobile.html',
  'native/core/tokens.css',
  'native/core/haptics-audio.js',
  'native/core/spring-engine.js',
  'native/core/data-adapter.js',
  'native/core/updater.js',
  'native/core/cloud-sync.js',
  'native/core/apple-viz.js',
  'native/core/community-engine.js',
  'native/core/srs-engine.js',
  'native/shared/labs-studio.css',
  'native/shared/labs-studio.js',
  'native/shared/community-feed.css',
  'native/shared/community-feed.js',
  'native/shared/atlas-timeline.css',
  'native/shared/atlas-timeline.js',
  'native/desktop/desktop-overview.js',
  'native/desktop/desktop-library.js',
  'native/desktop/desktop-library.css',
  'native/desktop/arena-live-flow.js',
  'native/mobile/bubei-study.css',
  'native/mobile/bubei-study.js',
  'native/mobile/mobile-today-hub.js',
  'native/mobile/mobile-today-hub.css',
  'data.js',
  'kb.js',
  'sqx-benchmarks-data.js',
  'sqx-arena-data.js',
  'sqx-interviews-data.js',
  'learning-data.js',
  'sqx-deep-data.js',
  'kb-component-inspector-data.js',
  'sqx-dilemmas-pack.js',
  'stories.js',
  'sqx-roadmap-data.js',
  'sqx-blog-data.js',
  'sqx-radar-community-pack.js',
  'sqx-bubei-corpus-pack.js',
  'sqx-math.js',
  'sqx-avatar-ring.js',
  'sqx-math.css',
  'sqx-avatar-ring.css',
  'fonts/inter-normal-100_900-12.woff2',
  'fonts/noto-sans-sc-var.woff2',
  'fonts/noto-serif-sc-var.woff2',
  'fonts/fragment-mono-normal-400-5.woff2',
  'icons/32x32.png',
  'icons/128x128.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'manifest.webmanifest',
  'sw.js',
];

const missing = [];
for (const rel of requiredFiles) {
  const full = path.join(DIST_WEB, rel);
  if (!fs.existsSync(full) || fs.statSync(full).size === 0) {
    missing.push(rel);
  }
}

if (missing.length > 0) {
  console.error(`[sync-native-ui] Missing required synced file(s) in dist-web/: ${missing.join(', ')}`);
  process.exit(1);
}

let appVersion = '1.0.2';
try {
  const tauriConf = JSON.parse(fs.readFileSync(path.join(ROOT, 'src-tauri', 'tauri.conf.json'), 'utf8'));
  if (tauriConf && tauriConf.version) appVersion = String(tauriConf.version);
} catch (_) {
  // Fallback to default appVersion when config cannot be read
}

const manifest = {
  appVersion,
  profile: 'native-standalone',
  nativeFileCount: nativeCount,
  vendorFileCount: vendorCount,
  totalSyncedFiles: fileCount,
  totalBytes,
  totalMB: (totalBytes / (1024 * 1024)).toFixed(2),
  syncedAt: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
};
fs.writeFileSync(path.join(DIST_WEB, 'client-manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');

console.log(
  `[sync-native-ui] Synced ${nativeCount} native + ${vendorCount} vendor + icons/PWA = ${fileCount} files (${manifest.totalMB} MB) -> ${DIST_WEB}`
);
