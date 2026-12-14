#!/usr/bin/env node
/**
 * Static integrity check for Tauri 2 desktop/mobile configs, PWA manifest/SW,
 * native dual-client JS/CSS/HTML modules, slim vendor-data, CI workflow, and dist-web/.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function mustExist(rel) {
  const p = path.join(ROOT, rel);
  if (!fs.existsSync(p)) throw new Error(`Missing required file: ${rel}`);
  return p;
}

function assert(cond, msg) {
  if (!cond) throw new Error(`Assertion failed: ${msg}`);
}

// 1. Validate JSON configs and native entry wiring
const jsonFiles = [
  'package.json',
  'src-tauri/tauri.conf.json',
  'src-tauri/tauri.mobile.conf.json',
  'src-tauri/capabilities/default.json',
  'client-shell/manifest.webmanifest',
  'dist-web/manifest.webmanifest',
  'dist-web/client-manifest.json',
];
const parsedJson = {};
for (const f of jsonFiles) {
  parsedJson[f] = JSON.parse(fs.readFileSync(mustExist(f), 'utf8'));
  console.log('JSON OK:', f);
}

const tauriDesktop = parsedJson['src-tauri/tauri.conf.json'];
assert(
  /^[A-Za-z0-9_-]+$/.test(String(tauriDesktop?.productName || '')),
  'src-tauri/tauri.conf.json productName should be ASCII-safe for WiX MSI & macOS DMG'
);
assert(
  tauriDesktop?.app?.windows?.[0]?.url === 'native/desktop.html',
  'src-tauri/tauri.conf.json windows[0].url must be native/desktop.html'
);
assert(
  String(tauriDesktop?.build?.devUrl || '').endsWith('/native/desktop.html'),
  'src-tauri/tauri.conf.json build.devUrl must target /native/desktop.html'
);
assert(
  String(tauriDesktop?.build?.beforeBuildCommand || '').includes('sync-native-ui.mjs'),
  'src-tauri/tauri.conf.json build.beforeBuildCommand must invoke sync-native-ui.mjs'
);
assert(
  !String(tauriDesktop?.build?.beforeBuildCommand || '').includes('sync-web-assets.mjs'),
  'src-tauri/tauri.conf.json build.beforeBuildCommand must not depend on ../model-atlas-site'
);

const tauriMobile = parsedJson['src-tauri/tauri.mobile.conf.json'];
assert(
  tauriMobile?.app?.windows?.[0]?.url === 'native/mobile.html',
  'src-tauri/tauri.mobile.conf.json app.windows[0].url must be native/mobile.html'
);

assert(
  parsedJson['client-shell/manifest.webmanifest']?.start_url === './native/mobile.html',
  'client-shell/manifest.webmanifest start_url must be ./native/mobile.html'
);
assert(
  parsedJson['dist-web/manifest.webmanifest']?.start_url === './native/mobile.html',
  'dist-web/manifest.webmanifest start_url must be ./native/mobile.html'
);
console.log('CONFIG OK: Tauri desktop/mobile & PWA native entry wiring verified');

// 2. Validate workflow (supports either standalone repo or monorepo parent ../.github/workflows/)
const ciCandidates = [
  path.join(ROOT, '.github', 'workflows', 'release-clients.yml'),
  path.join(ROOT, '..', '.github', 'workflows', 'release-clients.yml'),
];
const ciPath = ciCandidates.find((p) => fs.existsSync(p));
assert(Boolean(ciPath), 'release-clients.yml workflow not found');
const ciYml = fs.readFileSync(ciPath, 'utf8');
assert(ciYml.includes('dist-web/native/desktop.html'), 'release-clients.yml must verify dist-web/native/desktop.html');
assert(ciYml.includes('dist-web/native/mobile.html'), 'release-clients.yml must verify dist-web/native/mobile.html');
assert(
  ciYml.includes('--config src-tauri/tauri.mobile.conf.json'),
  'release-clients.yml Android build must pass --config src-tauri/tauri.mobile.conf.json'
);
assert(!ciYml.includes('--apk true'), 'release-clients.yml must use boolean flag --apk without true argument');
console.log('CI OK  :', path.relative(ROOT, ciPath));

// 3. Syntax-check all scripts, SW, and native JS modules
const jsFiles = [
  'client-shell/sw.js',
  'dist-web/sw.js',
  'scripts/sync-native-ui.mjs',
  'scripts/preview-server.mjs',
  'scripts/verify-project.mjs',
  'scripts/qa-native-ui.mjs',
  'native-ui/core/haptics-audio.js',
  'native-ui/core/spring-engine.js',
  'native-ui/core/data-adapter.js',
  'native-ui/desktop/command-palette.js',
  'native-ui/desktop/desktop-app.js',
  'native-ui/mobile/swipe-deck.js',
  'native-ui/mobile/gesture-atlas.js',
  'native-ui/mobile/tactile-lab.js',
  'native-ui/mobile/mobile-shell.js',
];
for (const f of jsFiles) {
  execFileSync(process.execPath, ['--check', mustExist(f)], { stdio: 'inherit' });
  console.log('JS OK  :', f);
}

// 4. CSS brace balance across native UI stylesheets
const cssFiles = [
  'native-ui/core/tokens.css',
  'native-ui/studio.css',
  'native-ui/desktop/desktop-app.css',
  'native-ui/mobile/mobile-shell.css',
  'native-ui/mobile/mobile-modules.css',
  'native-ui/mobile/mobile-today.css',
  'native-ui/mobile/mobile-pocket.css',
  'native-ui/mobile/mobile-radar.css',
];
for (const f of cssFiles) {
  const css = fs.readFileSync(mustExist(f), 'utf8');
  const o = (css.match(/\{/g) || []).length;
  const c = (css.match(/\}/g) || []).length;
  if (o !== c) throw new Error(`CSS brace mismatch in ${f}: ${o} vs ${c}`);
  console.log(`CSS OK : ${f} (${o}/${c} braces)`);
}

// 5. Verify required icons, standalone offline data/fonts, PWA files, and native artifacts
const requiredFiles = [
  'src-tauri/icons/32x32.png',
  'src-tauri/icons/128x128.png',
  'src-tauri/icons/128x128@2x.png',
  'src-tauri/icons/icon.png',
  'src-tauri/icons/icon.ico',
  'src-tauri/icons/icon.icns',
  'src-tauri/icons/icon-192.png',
  'src-tauri/icons/icon-512.png',
  'dist-web/icons/32x32.png',
  'dist-web/icons/128x128.png',
  'dist-web/icons/icon-192.png',
  'dist-web/icons/icon-512.png',
  'dist-web/manifest.webmanifest',
  'dist-web/sw.js',
  'dist-web/data.js',
  'dist-web/kb.js',
  'dist-web/sqx-benchmarks-data.js',
  'dist-web/sqx-arena-data.js',
  'dist-web/sqx-interviews-data.js',
  'dist-web/learning-data.js',
  'dist-web/sqx-math.js',
  'dist-web/sqx-avatar-ring.js',
  'dist-web/sqx-math.css',
  'dist-web/sqx-avatar-ring.css',
  'dist-web/fonts/inter-normal-100_900-12.woff2',
  'dist-web/fonts/noto-sans-sc-var.woff2',
  'dist-web/fonts/noto-serif-sc-var.woff2',
  'dist-web/fonts/fragment-mono-normal-400-5.woff2',
  'dist-web/native/desktop.html',
  'dist-web/native/mobile.html',
  'dist-web/native/studio.html',
  'dist-web/native/studio.css',
  'dist-web/native/core/tokens.css',
  'dist-web/native/core/haptics-audio.js',
  'dist-web/native/core/spring-engine.js',
  'dist-web/native/core/data-adapter.js',
  'dist-web/native/desktop/desktop-app.css',
  'dist-web/native/desktop/command-palette.js',
  'dist-web/native/desktop/desktop-app.js',
  'dist-web/native/mobile/mobile-shell.css',
  'dist-web/native/mobile/mobile-modules.css',
  'dist-web/native/mobile/swipe-deck.js',
  'dist-web/native/mobile/gesture-atlas.js',
  'dist-web/native/mobile/tactile-lab.js',
  'dist-web/native/mobile/mobile-shell.js',
];
for (const rel of requiredFiles) {
  const st = fs.statSync(mustExist(rel));
  if (st.size === 0) throw new Error(`Empty file: ${rel}`);
}
console.log(`DIST OK: all ${requiredFiles.length} required standalone icons, offline datasets, fonts, PWA, and native dual-client files non-empty`);
