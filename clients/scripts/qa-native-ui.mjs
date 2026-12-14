#!/usr/bin/env node
/**
 * End-to-end Playwright QA verification suite for 三七弦 Native Dual-Client UI.
 *
 * Designed for execution on lijinyang-server (or any host with Node >= 18 + Playwright):
 *   - Supports BASE_URL env var (e.g. http://127.0.0.1:8780) OR launches an internal static
 *     HTTP server serving STAGE_DIR (default: ../dist-web).
 *   - Saves verification screenshots to OUT_DIR (default: /tmp/sqx_native_qa_shots).
 *   - Covers Desktop (1440x900), Mobile (390x844), and Dual-Device Studio (1440x900).
 *   - Exits non-zero if ANY assertion fails.
 */
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const STAGE_DIR = process.env.STAGE_DIR ? path.resolve(process.env.STAGE_DIR) : path.join(ROOT, 'dist-web');
const OUT_DIR = process.env.OUT_DIR ? path.resolve(process.env.OUT_DIR) : '/tmp/sqx_native_qa_shots';
const ENV_BASE_URL = process.env.BASE_URL ? process.env.BASE_URL.replace(/\/+$/, '') : '';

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

const results = [];
let failedCount = 0;

function record(ok, name, detail = '') {
  results.push({ ok, name, detail });
  const tag = ok ? 'PASS' : 'FAIL';
  console.log(`[${tag}] ${name}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failedCount += 1;
}

function check(cond, name, detail = '') {
  record(Boolean(cond), name, detail);
  return Boolean(cond);
}

async function loadPlaywright() {
  const candidates = [];
  if (process.env.PLAYWRIGHT_MODULE) candidates.push(process.env.PLAYWRIGHT_MODULE);
  candidates.push('playwright', 'playwright-core');

  for (const mod of candidates) {
    try {
      const loaded = await import(mod);
      if (loaded?.chromium) return loaded;
      if (loaded?.default?.chromium) return loaded.default;
    } catch {
      // try next candidate
    }
  }

  // Fallback: discover playwright-core via ~/.cache/ms-playwright/.links or NODE_PATH
  const require = createRequire(import.meta.url);
  const searchPaths = [];
  if (process.env.NODE_PATH) {
    for (const p of process.env.NODE_PATH.split(path.delimiter)) {
      if (p) {
        searchPaths.push(path.join(p, 'playwright'));
        searchPaths.push(path.join(p, 'playwright-core'));
      }
    }
  }

  const linksDir = path.join(os.homedir(), '.cache', 'ms-playwright', '.links');
  if (fs.existsSync(linksDir)) {
    for (const entry of fs.readdirSync(linksDir)) {
      try {
        const target = fs.readFileSync(path.join(linksDir, entry), 'utf8').trim();
        if (target && fs.existsSync(target)) searchPaths.push(target);
      } catch {
        // ignore unreadable link
      }
    }
  }

  for (const absPath of searchPaths) {
    try {
      const loaded = require(absPath);
      if (loaded?.chromium) return loaded;
    } catch {
      // continue searching
    }
  }

  throw new Error(
    'Unable to load Playwright (`playwright` or `playwright-core`). Set PLAYWRIGHT_MODULE or NODE_PATH.'
  );
}

function findCachedChromiumExecutable() {
  if (process.env.CHROMIUM_EXECUTABLE_PATH && fs.existsSync(process.env.CHROMIUM_EXECUTABLE_PATH)) {
    return process.env.CHROMIUM_EXECUTABLE_PATH;
  }
  const cacheDir = path.join(os.homedir(), '.cache', 'ms-playwright');
  if (!fs.existsSync(cacheDir)) return undefined;
  const dirs = fs
    .readdirSync(cacheDir)
    .filter((d) => /^chromium-\d+$/.test(d))
    .sort((a, b) => Number(b.split('-')[1]) - Number(a.split('-')[1]));
  for (const d of dirs) {
    const linuxBin = path.join(cacheDir, d, 'chrome-linux', 'chrome');
    if (fs.existsSync(linuxBin)) return linuxBin;
    const winBin = path.join(cacheDir, d, 'chrome-win', 'chrome.exe');
    if (fs.existsSync(winBin)) return winBin;
  }
  return undefined;
}

async function launchBrowser(pw) {
  const baseArgs = ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'];
  try {
    return await pw.chromium.launch({ headless: true, args: baseArgs });
  } catch (firstErr) {
    const executablePath = findCachedChromiumExecutable();
    if (!executablePath) throw firstErr;
    return await pw.chromium.launch({ headless: true, executablePath, args: baseArgs });
  }
}

function startStaticServer(rootDir) {
  return new Promise((resolve, reject) => {
    if (!fs.existsSync(rootDir)) {
      reject(new Error(`STAGE_DIR does not exist: ${rootDir}`));
      return;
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
          res.end(JSON.stringify({ ok: true, mode: 'qa-native-ui' }));
        } else {
          res.end(JSON.stringify({ ok: true, items: [], data: {} }));
        }
        return;
      }

      const rel = urlPath === '/' ? 'native/studio.html' : urlPath.replace(/^\/+/, '');
      const full = path.resolve(rootDir, rel);
      if (!full.startsWith(rootDir) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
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

    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

function createErrorTracker(page, scopeLabel) {
  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });
  page.on('pageerror', (err) => {
    pageErrors.push(err?.message || String(err));
  });
  page.on('response', (res) => {
    const status = res.status();
    const url = res.url();
    if (status >= 400 && !url.includes('/api/')) {
      failedRequests.push(`${status} ${url}`);
    }
  });

  return {
    getAll() {
      return [
        ...pageErrors.map((e) => `pageerror: ${e}`),
        ...consoleErrors.map((e) => `console.error: ${e}`),
        ...failedRequests.map((e) => `http: ${e}`),
      ];
    },
    assertZero(step) {
      const all = this.getAll();
      check(all.length === 0, `${scopeLabel}: 0 errors (${step})`, all.length ? all.slice(0, 3).join(' | ') : 'clean');
    },
  };
}

async function getOverflowMetrics(page) {
  return page.evaluate(() => ({
    innerWidth: window.innerWidth,
    innerHeight: window.innerHeight,
    scrollWidth: document.documentElement.scrollWidth,
    scrollHeight: document.documentElement.scrollHeight,
    horizOverflowPx: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
    vertOverflowPx: Math.max(0, document.documentElement.scrollHeight - window.innerHeight),
  }));
}

async function waitForHydration(page, rootSelector, timeoutMs = 10000) {
  await page.waitForFunction(
    (sel) => {
      const el = document.querySelector(sel);
      return Boolean(el && el.children.length > 0 && el.innerText.trim().length > 10);
    },
    rootSelector,
    { timeout: timeoutMs }
  );
}

/* ==========================================================================
   1. DESKTOP E2E SUITE (1440x900 on /native/desktop.html)
   ========================================================================== */
async function runDesktopSuite(browser, baseUrl) {
  console.log('\n--- Desktop QA Suite (1440x900) ---');
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const tracker = createErrorTracker(page, 'Desktop');

  try {
    await page.goto(`${baseUrl}/native/desktop.html`, { waitUntil: 'networkidle', timeout: 20000 });
    await waitForHydration(page, '#desktop-root');
    await page.waitForTimeout(350);

    // 1. Models loaded & zero overflow
    const modelInfo = await page.evaluate(() => {
      const models = window.SQX_NATIVE_DATA?.getModels?.() || [];
      return {
        count: models.length,
        hasSpring: Boolean(window.SQX_SPRING),
        hasHaptics: Boolean(window.SQX_HAPTICS),
        hasPalette: Boolean(window.SQX_DESKTOP_PALETTE),
      };
    });
    check(modelInfo.count === 154, 'Desktop: 154 models loaded via SQX_NATIVE_DATA', `count=${modelInfo.count}`);

    const ov0 = await getOverflowMetrics(page);
    check(ov0.horizOverflowPx <= 1, 'Desktop: 0px horizontal overflow on workbench', `overflow=${ov0.horizOverflowPx}px`);
    tracker.assertZero('initial mount');

    await page.screenshot({ path: path.join(OUT_DIR, 'desktop_workbench.png') });

    // 2. Click second architecture layer block (ffn / attn) and verify coupled inspector updates
    const archResult = await page.evaluate(async () => {
      const root = document.getElementById('desktop-root');
      const inspectorCandidates = [
        '.sqx-dt-pane-right',
        '[data-inspector]',
        '[data-pane="inspector"]',
        '[data-pane="right"]',
        '[class*="inspector"]',
        '[class*="right-pane"]',
        '[class*="pane-right"]',
        '[class*="detail-pane"]',
        'aside:last-of-type',
      ];
      let inspectorEl = null;
      for (const sel of inspectorCandidates) {
        const found = root.querySelector(sel);
        if (found && found.getBoundingClientRect().width > 120) {
          inspectorEl = found;
          break;
        }
      }

      const blockSelectors = [
        '[data-block-id="ffn"]',
        '[data-block="ffn"]',
        '[data-layer="ffn"]',
        '[data-block-id="attn"]',
        '[data-block="attn"]',
        '[data-layer="attn"]',
      ];
      let target = null;
      for (const sel of blockSelectors) {
        const el = root.querySelector(sel);
        if (el) {
          const isActive =
            el.classList.contains('is-active') ||
            el.classList.contains('active') ||
            el.getAttribute('aria-selected') === 'true' ||
            el.getAttribute('aria-pressed') === 'true';
          if (!isActive) {
            target = el;
            break;
          }
          if (!target) target = el;
        }
      }

      if (!target) {
        const allBlocks = Array.from(
          root.querySelectorAll(
            '.sqx-dt-block-card, [data-block-id], [data-block], [data-layer], [class*="arch-block"], [class*="layer-block"], [class*="block-card"], [class*="block-item"]'
          )
        ).filter((el) => {
          const r = el.getBoundingClientRect();
          return r.width > 60 && r.height > 24;
        });
        const inactive = allBlocks.find(
          (el) =>
            !el.classList.contains('is-active') &&
            !el.classList.contains('active') &&
            !el.classList.contains('is-selected') &&
            el.getAttribute('aria-selected') !== 'true' &&
            el.getAttribute('aria-pressed') !== 'true'
        );
        target = inactive || allBlocks[1] || allBlocks[0] || null;
      }

      if (!target) return { found: false };
      target.scrollIntoView({ block: 'center', inline: 'nearest' });
      const beforeText = (inspectorEl || root).innerText;
      const targetLabel = (target.dataset.blockId || target.dataset.block || target.innerText || '').trim().slice(0, 40);
      const r = target.getBoundingClientRect();
      return {
        found: true,
        x: r.left + r.width / 2,
        y: r.top + r.height / 2,
        beforeText,
        targetLabel,
        hasDedicatedInspector: Boolean(inspectorEl),
      };
    });

    if (check(archResult.found, 'Desktop: architecture layer block located', archResult.targetLabel || 'missing')) {
      await page.mouse.click(archResult.x, archResult.y);
      await page.waitForTimeout(300);

      const afterInfo = await page.evaluate(() => {
        const root = document.getElementById('desktop-root');
        const inspectorCandidates = [
          '.sqx-dt-pane-right',
          '[data-inspector]',
          '[data-pane="inspector"]',
          '[data-pane="right"]',
          '[class*="inspector"]',
          '[class*="right-pane"]',
          '[class*="pane-right"]',
          '[class*="detail-pane"]',
          'aside:last-of-type',
        ];
        let inspectorEl = null;
        for (const sel of inspectorCandidates) {
          const found = root.querySelector(sel);
          if (found && found.getBoundingClientRect().width > 120) {
            inspectorEl = found;
            break;
          }
        }
        return { afterText: (inspectorEl || root).innerText };
      });
      check(
        afterInfo.afterText !== archResult.beforeText,
        'Desktop: clicking architecture block updates coupled inspector live',
        `target=${archResult.targetLabel}`
      );
    }

    // 3. Command Palette: Control+k -> type DeepSeek -> capture -> Enter
    await page.keyboard.press('Control+k');
    await page.waitForTimeout(300);

    const paletteInputLoc = page.locator(
      [
        '.sqx-cp-input',
        '[data-palette-input]',
        '.sqx-cp-overlay input',
        '[class*="palette"] input',
        '[class*="cmd"] input',
        '[role="dialog"] input',
        '[role="combobox"]',
        'input[type="search"]',
      ].join(', ')
    ).first();

    let paletteVisible = false;
    try {
      await paletteInputLoc.waitFor({ state: 'visible', timeout: 2500 });
      paletteVisible = true;
    } catch {
      paletteVisible = false;
    }
    check(paletteVisible, 'Desktop: Ctrl+K opens command palette input');

    if (paletteVisible) {
      await paletteInputLoc.fill('DeepSeek');
      await page.waitForTimeout(300);

      const hasMatch = await page.evaluate(() => {
        const overlays = Array.from(
          document.querySelectorAll('.sqx-cp-overlay, .sqx-cp-modal, [class*="palette"], [class*="cmd"], [role="dialog"], [role="listbox"]')
        ).filter((el) => {
          const s = getComputedStyle(el);
          return s.display !== 'none' && s.visibility !== 'hidden' && el.getBoundingClientRect().height > 40;
        });
        return overlays.some((el) => /deepseek/i.test(el.innerText || ''));
      });
      check(hasMatch, 'Desktop: command palette returns DeepSeek search results');

      await page.screenshot({ path: path.join(OUT_DIR, 'desktop_palette.png') });

      await page.keyboard.press('Enter');
      await page.waitForTimeout(350);

      const closedAfterEnter = await paletteInputLoc.isVisible().catch(() => false);
      check(!closedAfterEnter, 'Desktop: Enter selects DeepSeek item and closes palette');
    }

    // 4. Drag split-pane divider horizontally by +80px
    const dividerInfo = await page.evaluate(() => {
      const root = document.getElementById('desktop-root');
      const explicit = root.querySelectorAll(
        '[data-resizer], [data-splitter], [data-split-handle], [role="separator"], [class*="resizer"], [class*="splitter"], [class*="split-handle"], [class*="divider"]'
      );
      let handle = null;
      for (const el of explicit) {
        const r = el.getBoundingClientRect();
        if (r.height >= 150 && r.width >= 2 && r.width <= 28) {
          handle = el;
          break;
        }
      }
      if (!handle) {
        const all = root.querySelectorAll('*');
        for (const el of all) {
          const cs = getComputedStyle(el);
          if (cs.cursor === 'col-resize' || cs.cursor === 'ew-resize') {
            const r = el.getBoundingClientRect();
            if (r.height >= 150 && r.width >= 2 && r.width <= 28) {
              handle = el;
              break;
            }
          }
        }
      }
      if (!handle) return { found: false };
      const r = handle.getBoundingClientRect();
      const prevW = handle.previousElementSibling ? handle.previousElementSibling.getBoundingClientRect().width : 0;
      const nextW = handle.nextElementSibling ? handle.nextElementSibling.getBoundingClientRect().width : 0;
      return {
        found: true,
        x: r.left + r.width / 2,
        y: r.top + r.height / 2,
        left: r.left,
        prevW,
        nextW,
      };
    });

    if (check(dividerInfo.found, 'Desktop: split-pane divider located')) {
      await page.mouse.move(dividerInfo.x, dividerInfo.y);
      await page.mouse.down();
      await page.mouse.move(dividerInfo.x + 80, dividerInfo.y, { steps: 12 });
      await page.mouse.up();
      await page.waitForTimeout(200);

      const afterDrag = await page.evaluate(() => {
        const root = document.getElementById('desktop-root');
        const explicit = root.querySelectorAll(
          '[data-resizer], [data-splitter], [data-split-handle], [role="separator"], [class*="resizer"], [class*="splitter"], [class*="split-handle"], [class*="divider"]'
        );
        let handle = null;
        for (const el of explicit) {
          const r = el.getBoundingClientRect();
          if (r.height >= 150 && r.width >= 2 && r.width <= 28) {
            handle = el;
            break;
          }
        }
        if (!handle) {
          for (const el of root.querySelectorAll('*')) {
            const cs = getComputedStyle(el);
            if (cs.cursor === 'col-resize' || cs.cursor === 'ew-resize') {
              const r = el.getBoundingClientRect();
              if (r.height >= 150 && r.width >= 2 && r.width <= 28) {
                handle = el;
                break;
              }
            }
          }
        }
        if (!handle) return null;
        const r = handle.getBoundingClientRect();
        const prevW = handle.previousElementSibling ? handle.previousElementSibling.getBoundingClientRect().width : 0;
        return { left: r.left, prevW };
      });

      const deltaLeft = afterDrag ? Math.abs(afterDrag.left - dividerInfo.left) : 0;
      const deltaPrev = afterDrag ? Math.abs(afterDrag.prevW - dividerInfo.prevW) : 0;
      const moved = Math.max(deltaLeft, deltaPrev);
      check(moved >= 20, 'Desktop: split-pane divider drag changes pane width smoothly', `delta=${moved.toFixed(1)}px`);
    }

    // 5. Switch through 显存演算 (vram), 算子手撕 (arena), 面经闪卡 (flashcards), 前沿雷达 (benchmarks)
    const views = [
      { id: 'vram', label: '显存演算', expectPattern: '显存', shot: 'desktop_vram.png' },
      { id: 'arena', label: '算子手撕', expectPattern: '算子', shot: 'desktop_arena.png' },
      { id: 'flashcards', label: '面经闪卡', expectPattern: '面经|快刷|闪卡', shot: null },
      { id: 'benchmarks', label: '前沿雷达', expectPattern: '雷达|前沿|指标', shot: 'desktop_benchmarks.png' },
    ];

    for (const v of views) {
      const switchRes = await page.evaluate(
        ({ id, label, expectPattern }) => {
          const root = document.getElementById('desktop-root');
          const rail = root.querySelector('.sqx-dt-rail, .sqx-dt-nav, aside, nav');
          const scope = rail || root;

          // 1. Exact data-view / data-mode attribute match inside left rail (never top search trigger)
          let btn =
            scope.querySelector(`button[data-view="${id}"], [data-view="${id}"]`) ||
            scope.querySelector(`button[data-mode="${id}"], [data-mode="${id}"]`);

          // 2. Fallback: exact aria-label / data-tooltip / text match strictly within .sqx-dt-rail buttons
          if (!btn && rail) {
            const re = new RegExp(expectPattern);
            const railBtns = Array.from(rail.querySelectorAll('button')).filter(
              (b) =>
                b.getAttribute('data-action') !== 'open-palette' &&
                b.getAttribute('data-action') !== 'toggle-sound' &&
                b.getAttribute('data-action') !== 'toggle-theme'
            );
            btn =
              railBtns.find((b) => (b.getAttribute('aria-label') || '').includes(label)) ||
              railBtns.find((b) => re.test(b.getAttribute('aria-label') || '')) ||
              railBtns.find((b) => re.test(b.getAttribute('data-tooltip') || '')) ||
              railBtns.find((b) => re.test((b.innerText || '').trim()));
          }

          if (!btn) return { clicked: false, reason: 'rail button not found' };
          btn.click();
          return {
            clicked: true,
            matchedAttr: btn.getAttribute('data-view') || btn.getAttribute('data-mode') || btn.getAttribute('aria-label') || '',
          };
        },
        { id: v.id, label: v.label, expectPattern: v.expectPattern }
      );
      check(switchRes.clicked, `Desktop: switch view -> ${v.label}`, switchRes.matchedAttr || switchRes.reason || '');
      await page.waitForTimeout(380);

      const viewState = await page.evaluate((expectPattern) => {
        const root = document.getElementById('desktop-root');
        const modeTitle = (root.querySelector('[data-slot="mode-name"]')?.innerText || '').trim();
        const activeBtn = root.querySelector('.sqx-dt-rail-btn.is-active, .sqx-dt-nav .is-active');
        const activeMode = activeBtn?.getAttribute('data-mode') || activeBtn?.getAttribute('data-view') || '';
        const paletteOpen = Boolean(document.querySelector('.sqx-cp-overlay.is-open'));
        const re = new RegExp(expectPattern);
        return {
          modeTitle,
          activeMode,
          paletteOpen,
          titleMatches: !modeTitle || re.test(modeTitle),
        };
      }, v.expectPattern);

      check(
        !viewState.paletteOpen && (viewState.activeMode === v.id || viewState.titleMatches),
        `Desktop: active view verified -> ${v.label}`,
        `mode=${viewState.activeMode}, title="${viewState.modeTitle}", paletteOpen=${viewState.paletteOpen}`
      );

      const ov = await getOverflowMetrics(page);
      check(ov.horizOverflowPx <= 1, `Desktop: 0px overflow in ${v.label}`, `overflow=${ov.horizOverflowPx}px`);

      // Wave 3: On 显存演算, verify no black .sqx-dt-rail-tip floating bubble (or rail ::after tooltip) is visible
      if (v.id === 'vram') {
        const railTipCheck = await page.evaluate(() => {
          const domTips = Array.from(document.querySelectorAll('.sqx-dt-rail-tip, [class*="rail-tip"]'));
          const visibleDomTips = domTips.filter((el) => {
            const cs = getComputedStyle(el);
            const r = el.getBoundingClientRect();
            return (
              cs.display !== 'none' &&
              cs.visibility !== 'hidden' &&
              parseFloat(cs.opacity || '1') > 0.05 &&
              r.width > 4 &&
              r.height > 4
            );
          });
          const railBtns = Array.from(document.querySelectorAll('.sqx-dt-rail-btn, .sqx-dt-rail-status'));
          const visiblePseudoTips = railBtns.filter((el) => {
            const after = getComputedStyle(el, '::after');
            return (
              after &&
              after.content &&
              after.content !== 'none' &&
              after.content !== 'normal' &&
              after.content !== '""' &&
              after.display !== 'none' &&
              after.visibility !== 'hidden' &&
              parseFloat(after.opacity || '0') > 0.05
            );
          });
          return {
            visibleDomCount: visibleDomTips.length,
            visiblePseudoCount: visiblePseudoTips.length,
            samples: visibleDomTips.map((e) => (e.innerText || '').trim()).slice(0, 3),
          };
        });
        check(
          railTipCheck.visibleDomCount === 0 && railTipCheck.visiblePseudoCount === 0,
          'Desktop: no visible .sqx-dt-rail-tip floating bubble on 显存演算',
          `dom=${railTipCheck.visibleDomCount}, pseudo=${railTipCheck.visiblePseudoCount}`
        );
      }

      // Wave 4: On 算子手撕 (arena), click 「自检契约」 and verify real offline contract check feedback
      if (v.id === 'arena') {
        const arenaBefore = await page.evaluate(() => {
          const root = document.getElementById('desktop-root');
          const rightPane = root.querySelector('.sqx-dt-pane-right') || root;
          const btn =
            root.querySelector('[data-op-check], [data-op-verify], [data-action="check-contract"], [data-action="op-check"]') ||
            Array.from(root.querySelectorAll('button')).find((b) => /自检契约|契约自检/.test(b.innerText || ''));
          return {
            found: Boolean(btn),
            label: btn ? (btn.innerText || '').trim() : '',
            beforeText: rightPane.innerText || '',
          };
        });

        if (check(arenaBefore.found, 'Desktop: arena 「自检契约」 button located', arenaBefore.label || 'missing')) {
          await page.evaluate(() => {
            const root = document.getElementById('desktop-root');
            const btn =
              root.querySelector('[data-op-check], [data-op-verify], [data-action="check-contract"], [data-action="op-check"]') ||
              Array.from(root.querySelectorAll('button')).find((b) => /自检契约|契约自检/.test(b.innerText || ''));
            if (btn) btn.click();
          });
          await page.waitForTimeout(350);

          const arenaAfter = await page.evaluate(() => {
            const root = document.getElementById('desktop-root');
            const rightPane = root.querySelector('.sqx-dt-pane-right') || root;
            const afterText = rightPane.innerText || '';
            const checkPanel = rightPane.querySelector(
              '.sqx-dt-check-bar, [data-slot="op-check"], [class*="check-bar"], [class*="check-report"], [class*="contract-check"], [class*="op-check"], [class*="check-box"], [class*="check-panel"], [class*="check-card"]'
            );
            const toast = document.querySelector('.sqx-dt-toast.is-visible');
            const panelText = checkPanel ? (checkPanel.innerText || '').trim() : '';
            const toastText = toast ? (toast.innerText || '').trim() : '';
            const hasContractSignals = /通过|自检|契约|签名|参数|占位|return|def |✓|✗|⚠/.test(panelText || toastText || afterText);
            return {
              changed: afterText !== '' && Boolean(panelText || toastText || hasContractSignals),
              textDelta: afterText.length,
              panelText: panelText.slice(0, 80),
              toastText: toastText.slice(0, 80),
              hasPanelOrToast: Boolean(panelText.length > 4 || toastText.length > 4),
            };
          });

          check(
            arenaAfter.hasPanelOrToast && arenaAfter.changed,
            'Desktop: arena 「自检契约」 triggers real offline contract verification feedback',
            arenaAfter.panelText || arenaAfter.toastText || 'no report/toast detected'
          );
        }
      }

      // Wave 3: On 面经闪卡, press Space to flip, verify answerTitle has no "..." truncation & structured points exist,
      // save desktop_flashcards_back.png, then press ArrowRight to verify mastered +1 & Sonner toast
      if (v.id === 'flashcards') {
        const fcBefore = await page.evaluate(() => {
          if (document.activeElement && typeof document.activeElement.blur === 'function') {
            document.activeElement.blur();
          }
          const progress = window.SQX_NATIVE_DATA?.getProgress?.() || { masteredIds: [] };
          return { masteredCount: progress.masteredIds.length };
        });

        await page.keyboard.press('Space');
        await page.waitForTimeout(440);

        const fcBack = await page.evaluate(() => {
          const root = document.getElementById('desktop-root');
          const card = root.querySelector('[data-fc-card], .sqx-dt-fc-card');
          const back = root.querySelector('.sqx-dt-fc-back');
          const isFlipped = Boolean(card && card.classList.contains('is-flipped'));
          const titleEl = back ? back.querySelector('h4, h3, [class*="answer-title"]') : null;
          const answerTitle = titleEl ? (titleEl.innerText || '').trim() : '';
          const structuredItems = back
            ? Array.from(
                back.querySelectorAll(
                  '.sqx-dt-rubric-list li, .sqx-dt-rubric-item, .sqx-dt-rationale-list li, .sqx-dt-distractor-item, ul li, ol li, [class*="rubric"], [class*="rationale"]'
                )
              ).filter((el) => (el.innerText || '').trim().length > 4)
            : [];
          return {
            isFlipped,
            answerTitle,
            hasTruncation: !answerTitle || answerTitle.includes('...') || /(\.\.\.|…)\s*$/.test(answerTitle),
            structuredCount: structuredItems.length,
          };
        });

        check(fcBack.isFlipped, 'Desktop: Space flips flashcard to back face');
        check(
          Boolean(fcBack.answerTitle) && !fcBack.hasTruncation,
          'Desktop: flashcard back answerTitle has no "..." truncation',
          `title="${fcBack.answerTitle.slice(0, 48)}"`
        );
        check(
          fcBack.structuredCount >= 1,
          'Desktop: flashcard back renders structured explanation/rubric points',
          `points=${fcBack.structuredCount}`
        );

        await page.screenshot({ path: path.join(OUT_DIR, 'desktop_flashcards_back.png') });

        await page.keyboard.press('ArrowRight');
        await page.waitForTimeout(280);

        const fcGraded = await page.evaluate(() => {
          const progress = window.SQX_NATIVE_DATA?.getProgress?.() || { masteredIds: [] };
          const toastNodes = Array.from(
            document.querySelectorAll('.sqx-dt-toast, [class*="sonner"], [class*="toast"], [role="status"], [aria-live]')
          );
          const visibleToast = toastNodes.find((el) => {
            const cs = getComputedStyle(el);
            const r = el.getBoundingClientRect();
            const txt = (el.innerText || '').trim();
            return (
              txt.length > 0 &&
              cs.display !== 'none' &&
              cs.visibility !== 'hidden' &&
              parseFloat(cs.opacity || '0') > 0.05 &&
              r.width > 20 &&
              r.height > 12
            );
          });
          return {
            masteredCount: progress.masteredIds.length,
            hasToast: Boolean(visibleToast),
            toastText: visibleToast ? (visibleToast.innerText || '').trim().slice(0, 60) : '',
          };
        });

        check(
          fcGraded.masteredCount === fcBefore.masteredCount + 1,
          'Desktop: ArrowRight increments flashcard mastered count by +1',
          `${fcBefore.masteredCount} -> ${fcGraded.masteredCount}`
        );
        check(
          fcGraded.hasToast,
          'Desktop: ArrowRight triggers visible Sonner toast notification',
          fcGraded.toastText || 'no visible toast'
        );
      }

      if (v.shot) {
        await page.screenshot({ path: path.join(OUT_DIR, v.shot) });
      }
    }

    // 6. Wave 3: Verify digit shortcut '1' returns from another view back to workbench
    await page.evaluate(() => {
      if (document.activeElement && typeof document.activeElement.blur === 'function') {
        document.activeElement.blur();
      }
    });
    await page.keyboard.press('1');
    await page.waitForTimeout(380);

    const wbBack = await page.evaluate(() => {
      const root = document.getElementById('desktop-root');
      const activeBtn = root.querySelector('.sqx-dt-rail-btn.is-active, .sqx-dt-nav .is-active');
      const activeMode = activeBtn?.getAttribute('data-mode') || activeBtn?.getAttribute('data-view') || '';
      const modeTitle = (root.querySelector('[data-slot="mode-name"]')?.innerText || '').trim();
      const blockCount = root.querySelectorAll('.sqx-dt-block-card, [data-block-id], [data-block]').length;
      return { activeMode, modeTitle, blockCount };
    });
    check(
      (wbBack.activeMode === 'workbench' || /工作台|解剖/.test(wbBack.modeTitle)) && wbBack.blockCount >= 3,
      'Desktop: shortcut key "1" switches back to workbench',
      `mode=${wbBack.activeMode}, title="${wbBack.modeTitle}", blocks=${wbBack.blockCount}`
    );

    // 7. Wave 4: Switch Desktop to Obsidian Dark mode via left-rail theme toggle & save desktop_dark.png
    const deskDarkClicked = await page.evaluate(() => {
      const root = document.getElementById('desktop-root');
      const btn =
        root.querySelector('[data-action="toggle-theme"]') ||
        Array.from(root.querySelectorAll('.sqx-dt-rail button')).find((b) =>
          /暗场|外观|主题|深色/.test(`${b.getAttribute('aria-label') || ''} ${b.getAttribute('data-tooltip') || ''}`)
        );
      if (!btn) return false;
      btn.click();
      return true;
    });
    if (check(deskDarkClicked, 'Desktop: clicked left-rail theme toggle button')) {
      await page.waitForTimeout(380);
      const deskTheme = await page.evaluate(() => ({
        theme: document.documentElement.dataset.theme || document.documentElement.getAttribute('data-theme') || '',
        bg: getComputedStyle(document.body).backgroundColor,
      }));
      check(
        deskTheme.theme === 'dark',
        'Desktop: obsidian dark mode activates (dataset.theme === "dark")',
        `theme=${deskTheme.theme}, bg=${deskTheme.bg}`
      );
      const ovDark = await getOverflowMetrics(page);
      check(ovDark.horizOverflowPx <= 1, 'Desktop: 0px horizontal overflow in dark mode', `overflow=${ovDark.horizOverflowPx}px`);
      await page.screenshot({ path: path.join(OUT_DIR, 'desktop_dark.png') });
    }

    tracker.assertZero('all desktop interactions');
  } finally {
    await context.close();
  }
}

/* ==========================================================================
   2. MOBILE E2E SUITE (390x844 on /native/mobile.html)
   ========================================================================== */
async function runMobileSuite(browser, baseUrl) {
  console.log('\n--- Mobile QA Suite (390x844) ---');
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const page = await context.newPage();
  const tracker = createErrorTracker(page, 'Mobile');

  async function clickMobileTab(tabLabel) {
    const ok = await page.evaluate((label) => {
      const root = document.getElementById('mobile-root');
      const containers = root.querySelectorAll('nav, [role="tablist"], [class*="tabbar"], [class*="tab-bar"], [class*="bottom-nav"], footer');
      let btns = [];
      containers.forEach((c) => {
        btns.push(...Array.from(c.querySelectorAll('button, [role="tab"], a, [data-tab]')));
      });
      if (!btns.length) {
        btns = Array.from(root.querySelectorAll('button, [role="tab"], [data-tab]'));
      }
      const target =
        btns.find((b) => (b.innerText || '').trim() === label) ||
        btns.find((b) => (b.innerText || '').includes(label));
      if (!target) return false;
      target.click();
      return true;
    }, tabLabel);
    check(ok, `Mobile: switch tab -> ${tabLabel}`);
    await page.waitForTimeout(420);
    return ok;
  }

  try {
    await page.goto(`${baseUrl}/native/mobile.html`, { waitUntil: 'networkidle', timeout: 20000 });
    await waitForHydration(page, '#mobile-root');
    await page.waitForTimeout(350);

    // 1. Clean mount & 0px overflow
    const ov0 = await getOverflowMetrics(page);
    check(ov0.horizOverflowPx <= 1, 'Mobile: 0px horizontal overflow on deck', `overflow=${ov0.horizOverflowPx}px`);
    tracker.assertZero('initial mount');

    await page.screenshot({ path: path.join(OUT_DIR, 'mobile_deck.png') });

    // 2. Tap top card (3D flip toggles), then mouse drag right (+140px+) -> mastered increments & next card advances
    const beforeDeck = await page.evaluate(() => {
      const root = document.getElementById('mobile-root');
      const progress = window.SQX_NATIVE_DATA?.getProgress?.() || { masteredIds: [] };

      function findTopCard() {
        const directSelectors = [
          '.sqx-m-card[data-depth="0"]',
          '[data-card-top="true"]',
          '[data-active-card="true"]',
          '.swipe-card.is-top',
          '.deck-card.is-top',
          '.sqx-card.is-top',
          '[class*="card"][class*="top"]',
          '[data-card-id]',
          '[class*="swipe-card"]',
          '[class*="deck-card"]',
        ];
        for (const sel of directSelectors) {
          const nodes = Array.from(root.querySelectorAll(sel)).filter((el) => {
            const r = el.getBoundingClientRect();
            const cs = getComputedStyle(el);
            return r.width >= 200 && r.height >= 160 && cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) > 0.2;
          });
          if (nodes.length) {
            nodes.sort((a, b) => (parseInt(getComputedStyle(b).zIndex, 10) || 0) - (parseInt(getComputedStyle(a).zIndex, 10) || 0));
            return nodes[0];
          }
        }
        return null;
      }

      const card = findTopCard();
      if (!card) return { found: false, masteredCount: progress.masteredIds.length };

      const r = card.getBoundingClientRect();
      const flipNodes = [card, ...Array.from(card.querySelectorAll('[class*="inner"], [class*="flip"], [class*="card"]'))];
      const flipSig = flipNodes
        .map((n) => `${n.className}|${n.dataset?.flipped || ''}|${getComputedStyle(n).transform}`)
        .join(';;');

      return {
        found: true,
        masteredCount: progress.masteredIds.length,
        cardId: card.dataset?.cardId || card.getAttribute('data-id') || '',
        cardText: (card.innerText || '').trim().slice(0, 100),
        flipSig,
        x: r.left + r.width / 2,
        y: r.top + r.height / 2,
      };
    });

    if (check(beforeDeck.found, 'Mobile: top swipe deck card located')) {
      // Tap non-option title area on top card (or flip button fallback) to toggle 3D flip cleanly
      const flipTapPt = await page.evaluate(() => {
        const root = document.getElementById('mobile-root');
        const card = root.querySelector('.sqx-m-card[data-depth="0"], [data-card-top="true"], [data-card-id]');
        if (!card) return null;
        const head = card.querySelector('.sqx-m-card-head, .sqx-m-card-title, .sqx-m-face-foot');
        const r = (head || card).getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + Math.min(r.height / 2, 18) };
      });
      const tapX = flipTapPt ? flipTapPt.x : beforeDeck.x;
      const tapY = flipTapPt ? flipTapPt.y : beforeDeck.y;
      await page.mouse.move(tapX, tapY);
      await page.mouse.down();
      await page.waitForTimeout(50);
      await page.mouse.up();
      await page.waitForTimeout(520);

      const afterTap = await page.evaluate(() => {
        const root = document.getElementById('mobile-root');
        const directSelectors = [
          '.sqx-m-card[data-depth="0"]',
          '[data-card-top="true"]',
          '[data-active-card="true"]',
          '.swipe-card.is-top',
          '.deck-card.is-top',
          '.sqx-card.is-top',
          '[class*="card"][class*="top"]',
          '[data-card-id]',
          '[class*="swipe-card"]',
          '[class*="deck-card"]',
        ];
        let card = null;
        for (const sel of directSelectors) {
          const nodes = Array.from(root.querySelectorAll(sel)).filter((el) => {
            const r = el.getBoundingClientRect();
            const cs = getComputedStyle(el);
            return r.width >= 200 && r.height >= 160 && cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) > 0.2;
          });
          if (nodes.length) {
            nodes.sort((a, b) => (parseInt(getComputedStyle(b).zIndex, 10) || 0) - (parseInt(getComputedStyle(a).zIndex, 10) || 0));
            card = nodes[0];
            break;
          }
        }
        if (!card) return { found: false };
        const flipNodes = [card, ...Array.from(card.querySelectorAll('[class*="inner"], [class*="flip"], [class*="card"]'))];
        const hasFlipClass = flipNodes.some(
          (n) =>
            /flip|back|revealed/i.test(n.className || '') ||
            n.dataset?.flipped === 'true' ||
            n.getAttribute('aria-pressed') === 'true'
        );
        const flipSig = flipNodes
          .map((n) => `${n.className}|${n.dataset?.flipped || ''}|${getComputedStyle(n).transform}`)
          .join(';;');
        const r = card.getBoundingClientRect();
        return {
          found: true,
          hasFlipClass,
          flipSig,
          x: r.left + r.width / 2,
          y: r.top + r.height / 2,
        };
      });

      check(
        afterTap.found && (afterTap.hasFlipClass || afterTap.flipSig !== beforeDeck.flipSig),
        'Mobile: tapping top card toggles 3D flip state',
        afterTap.hasFlipClass ? 'flip class active' : 'transform/class changed'
      );

      // Wave 3: Verify flipped back face has no "..." truncation & capture mobile_deck_back.png
      await page.waitForTimeout(160);
      const mobileBackCheck = await page.evaluate(() => {
        const root = document.getElementById('mobile-root');
        const topCard = root.querySelector('.sqx-m-card[data-depth="0"], [data-card-top="true"], [data-card-id]');
        const backFace = topCard ? topCard.querySelector('.sqx-m-face.is-back, [class*="back"]') : null;
        const backTitle = backFace
          ? (backFace.querySelector('.sqx-m-answer-head h4, h4, h3')?.innerText || '').trim()
          : '';
        const backBody = backFace
          ? (backFace.querySelector('.sqx-m-answer-body, .sqx-m-back-scroll')?.innerText || '').trim()
          : '';
        const fullBackText = backFace ? (backFace.innerText || '').trim() : '';
        return {
          hasBackFace: Boolean(backFace && fullBackText.length > 8),
          backTitle,
          hasEllipsisTruncation:
            fullBackText.includes('...') ||
            (Boolean(backTitle) && /(\.\.\.|…)\s*$/.test(backTitle)),
        };
      });
      check(
        mobileBackCheck.hasBackFace && !mobileBackCheck.hasEllipsisTruncation,
        'Mobile: deck flipped back face renders cleanly without "..." truncation',
        `title="${mobileBackCheck.backTitle.slice(0, 40)}"`
      );
      await page.screenshot({ path: path.join(OUT_DIR, 'mobile_deck_back.png') });

      // Drag right (+155px, safely > +140px threshold) to mark mastered & advance card
      const dragStartX = Math.max(80, Math.min(afterTap.x || beforeDeck.x, 200));
      const dragStartY = afterTap.y || beforeDeck.y;
      await page.mouse.move(dragStartX, dragStartY);
      await page.mouse.down();
      await page.mouse.move(dragStartX + 155, dragStartY - 6, { steps: 14 });
      await page.mouse.up();
      await page.waitForTimeout(360);

      // Capture undo toast immediately while it is visible, then allow commit animation to settle if needed
      const toastSnapshot = await page.evaluate(() => {
        const toastNodes = Array.from(
          document.querySelectorAll('.sqx-m-toast, .sqx-m-undo-toast, .sqx-m-deck-toast, [class*="toast"], [class*="sonner"], [role="status"], [aria-live]')
        );
        const visibleUndoToast = toastNodes.find((el) => {
          const cs = getComputedStyle(el);
          const r = el.getBoundingClientRect();
          const txt = (el.innerText || '').trim();
          return (
            txt.length > 0 &&
            /撤销|撤回|吃透|掌握|undo/i.test(txt) &&
            cs.display !== 'none' &&
            cs.visibility !== 'hidden' &&
            parseFloat(cs.opacity || '0') > 0.05 &&
            r.width > 20 &&
            r.height > 12
          );
        });
        return {
          hasUndoToast: Boolean(visibleUndoToast),
          undoToastText: visibleUndoToast ? (visibleUndoToast.innerText || '').trim().slice(0, 60) : '',
        };
      });

      await page.waitForTimeout(220);

      const afterDrag = await page.evaluate(() => {
        const root = document.getElementById('mobile-root');
        const progress = window.SQX_NATIVE_DATA?.getProgress?.() || { masteredIds: [] };
        const cards = Array.from(
          root.querySelectorAll('.sqx-m-card[data-depth="0"], [data-card-top="true"], [data-active-card="true"], [data-card-id], [class*="swipe-card"], [class*="deck-card"]')
        ).filter((el) => {
          const r = el.getBoundingClientRect();
          const cs = getComputedStyle(el);
          return r.width >= 200 && r.height >= 160 && cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) > 0.2;
        });
        cards.sort((a, b) => (parseInt(getComputedStyle(b).zIndex, 10) || 0) - (parseInt(getComputedStyle(a).zIndex, 10) || 0));
        const top = cards[0] || null;
        return {
          masteredCount: progress.masteredIds.length,
          nextCardId: top?.dataset?.cardId || top?.getAttribute('data-id') || '',
          nextCardText: top ? (top.innerText || '').trim().slice(0, 100) : '',
        };
      });

      check(
        afterDrag.masteredCount === beforeDeck.masteredCount + 1,
        'Mobile: dragging top card right increments mastered count by +1',
        `${beforeDeck.masteredCount} -> ${afterDrag.masteredCount}`
      );
      check(
        toastSnapshot.hasUndoToast,
        'Mobile: right-swipe triggers visible undo toast feedback',
        toastSnapshot.undoToastText || 'no visible undo toast'
      );
      const advanced =
        (beforeDeck.cardId && afterDrag.nextCardId && beforeDeck.cardId !== afterDrag.nextCardId) ||
        afterDrag.nextCardText !== beforeDeck.cardText;
      check(advanced, 'Mobile: dragging top card right advances to next card');
    }

    // 3. Switch to 展廊 tab -> mobile_atlas.png -> click architecture block -> verify bottom sheet -> mobile_atlas_peel.png
    await clickMobileTab('展廊');
    const ovAtlas = await getOverflowMetrics(page);
    check(ovAtlas.horizOverflowPx <= 1, 'Mobile: 0px horizontal overflow on 展廊', `overflow=${ovAtlas.horizOverflowPx}px`);
    await page.screenshot({ path: path.join(OUT_DIR, 'mobile_atlas.png') });

    const atlasBefore = await page.evaluate(() => {
      const root = document.getElementById('mobile-root');
      const sheet = root.querySelector('.sqx-ma-sheet') || root.querySelector('[data-panel="atlas"] [data-sheet]');
      const sheetTop = sheet ? sheet.getBoundingClientRect().top : 760;
      const blocks = Array.from(
        root.querySelectorAll(
          '.sqx-ma-block, [data-block-id], [data-block], [data-layer], [class*="arch-block"], [class*="layer-block"], [class*="atlas-block"], [class*="block-item"]'
        )
      ).filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 80 && r.height > 28;
      });
      const visibleAboveSheet = blocks.filter((el) => {
        const r = el.getBoundingClientRect();
        return r.top >= 30 && r.top + r.height * 0.5 < sheetTop - 4;
      }).length;
      const isActiveBlock = (el) =>
        el.classList.contains('is-active') ||
        el.classList.contains('is-peeled') ||
        el.getAttribute('aria-pressed') === 'true' ||
        el.getAttribute('aria-selected') === 'true';

      const inactiveBlocks = blocks.filter((el) => !isActiveBlock(el));
      // Prefer an uncovered inactive block above the bottom sheet so pointer click lands directly on it
      let target =
        inactiveBlocks.find((el) => {
          const r = el.getBoundingClientRect();
          return r.top >= 40 && r.bottom <= sheetTop - 4;
        }) ||
        inactiveBlocks.find((el) => ['ffn', 'embed', 'norm', 'attn'].includes(el.dataset?.blockId || el.dataset?.block || '')) ||
        inactiveBlocks[0] ||
        blocks[1] ||
        blocks[0] ||
        null;

      if (!target) return { found: false };
      let r = target.getBoundingClientRect();
      if (r.top < 40 || r.bottom > sheetTop - 4) {
        target.scrollIntoView({ block: 'start', inline: 'nearest' });
        r = target.getBoundingClientRect();
      }
      const clickSafe = r.top >= 10 && r.top + r.height / 2 < sheetTop - 4;
      const detentRaw = sheet ? sheet.getAttribute('data-detent') : null;
      return {
        found: true,
        blockId: target.dataset?.blockId || target.dataset?.block || '',
        clickSafe,
        x: r.left + r.width / 2,
        y: r.top + r.height / 2,
        label: (target.dataset?.blockId || target.innerText || '').trim().slice(0, 40),
        visibleAboveSheet,
        sheetExists: Boolean(sheet),
        sheetTop: sheet ? sheetTop : null,
        sheetText: sheet ? (sheet.innerText || '').trim() : '',
        sheetClass: sheet ? sheet.className : '',
        sheetDetent: detentRaw,
        sheetDetentNum: detentRaw !== null && detentRaw !== '' ? Number(detentRaw) : null,
      };
    });

    check(
      atlasBefore.found && (atlasBefore.sheetDetentNum === 0 || atlasBefore.visibleAboveSheet >= 2),
      'Mobile: 展廊 initial view shows peek sheet (detent=0) or multiple visible architecture layers',
      `detent=${atlasBefore.sheetDetent}, visibleLayers=${atlasBefore.visibleAboveSheet}`
    );

    if (check(atlasBefore.found, 'Mobile: architecture layer block located in 展廊', atlasBefore.label || 'missing')) {
      if (atlasBefore.clickSafe) {
        await page.mouse.click(atlasBefore.x, atlasBefore.y);
      } else {
        await page.evaluate((bid) => {
          const root = document.getElementById('mobile-root');
          const el = bid
            ? root.querySelector(`.sqx-ma-block[data-block-id="${bid}"], [data-block-id="${bid}"], [data-block="${bid}"]`)
            : root.querySelector('.sqx-ma-block:not(.is-peeled)');
          if (el) el.click();
        }, atlasBefore.blockId);
      }
      await page.waitForTimeout(450);

      const atlasAfter = await page.evaluate(() => {
        const root = document.getElementById('mobile-root');
        const sheet = root.querySelector('.sqx-ma-sheet') || root.querySelector('[data-panel="atlas"] [data-sheet]');
        const detentRaw = sheet ? sheet.getAttribute('data-detent') : null;
        return {
          sheetExists: Boolean(sheet),
          sheetTop: sheet ? sheet.getBoundingClientRect().top : null,
          sheetText: sheet ? (sheet.innerText || '').trim() : '',
          sheetClass: sheet ? sheet.className : '',
          sheetDetent: detentRaw,
          sheetDetentNum: detentRaw !== null && detentRaw !== '' ? Number(detentRaw) : null,
        };
      });

      const sheetExpanded =
        atlasAfter.sheetExists &&
        (atlasAfter.sheetDetentNum !== null ? atlasAfter.sheetDetentNum >= 1 : true) &&
        (atlasAfter.sheetText !== atlasBefore.sheetText ||
          atlasAfter.sheetClass !== atlasBefore.sheetClass ||
          atlasAfter.sheetDetent !== atlasBefore.sheetDetent ||
          (atlasBefore.sheetTop !== null && atlasAfter.sheetTop !== null && Math.abs(atlasAfter.sheetTop - atlasBefore.sheetTop) >= 8));

      check(
        sheetExpanded,
        'Mobile: clicking architecture layer expands/updates bottom sheet (detent >= 1)',
        `sheetExists=${atlasAfter.sheetExists}, block=${atlasBefore.label}, detent=${atlasBefore.sheetDetent}->${atlasAfter.sheetDetent}`
      );
      await page.screenshot({ path: path.join(OUT_DIR, 'mobile_atlas_peel.png') });
    }

    // Wave 3: Click 「全部 154 台」 -> open native 154-model overlay -> verify first model is flagship/2025-2026 (not GPT-2 XL)
    // -> capture mobile_atlas_154.png -> close and return cleanly to architecture spine
    const openedPicker = await page.evaluate(() => {
      const root = document.getElementById('mobile-root');
      const btn =
        root.querySelector('[data-action="toggle-picker"], .sqx-ma-all-pill') ||
        Array.from(root.querySelectorAll('button')).find((b) => /全部\s*154|154\s*台/.test(b.innerText || ''));
      if (!btn) return false;
      btn.click();
      return true;
    });
    if (check(openedPicker, 'Mobile: clicked 「全部 154 台」 trigger button')) {
      await page.waitForTimeout(420);
      const pickerState = await page.evaluate(() => {
        const root = document.getElementById('mobile-root');
        const picker = root.querySelector('.sqx-ma-catalog-overlay, .sqx-ma-picker, [data-picker-overlay], [aria-label="全部模型目录"]');
        const isVisible = Boolean(
          picker &&
            !picker.hidden &&
            getComputedStyle(picker).display !== 'none' &&
            getComputedStyle(picker).visibility !== 'hidden' &&
            picker.getBoundingClientRect().height > 80
        );
        const rows = picker
          ? Array.from(picker.querySelectorAll('.sqx-ma-pick-row, [data-pick-key], [role="option"]')).filter((el) => {
              const r = el.getBoundingClientRect();
              return r.width > 80 && r.height > 20;
            })
          : [];
        const first = rows[0] || null;
        const firstKey = first?.getAttribute('data-pick-key') || first?.dataset?.modelKey || '';
        const firstName = first
          ? (first.querySelector('.sqx-ma-pick-name, [class*="name"]')?.innerText || first.innerText || '').trim().split('\n')[0]
          : '';
        const api = window.SQX_NATIVE_DATA;
        const flagships = (api?.getFlagshipModels?.() || []).map((m) => m.key);
        const modelObj = firstKey && api?.getModelByKey ? api.getModelByKey(firstKey) : null;
        const modelDate = String(modelObj?.date || '');
        const isGpt2 = /gpt-?2/i.test(firstName) || /gpt-?2/i.test(firstKey);
        const isFrontierOrFlagship =
          !isGpt2 &&
          (flagships.includes(firstKey) ||
            /^202[56]/.test(modelDate) ||
            /deepseek|qwen3|llama[\s-]?4|glm[\s-]?5|gpt[\s-]?5|gpt[\s-]?oss|claude|gemini|grok|kimi|minimax/i.test(
              `${firstName} ${firstKey}`
            ));
        return {
          isVisible,
          rowCount: rows.length,
          firstKey,
          firstName,
          modelDate,
          isGpt2,
          isFrontierOrFlagship,
        };
      });

      check(
        pickerState.isVisible && pickerState.rowCount >= 20,
        'Mobile: 「全部 154 台」 opens native model picker overlay',
        `visible=${pickerState.isVisible}, rows=${pickerState.rowCount}`
      );
      check(
        Boolean(pickerState.firstName) && !pickerState.isGpt2 && pickerState.isFrontierOrFlagship,
        'Mobile: 154-model overlay first entry is flagship/2025-2026 frontier model (not GPT-2 XL)',
        `first="${pickerState.firstName}" (${pickerState.firstKey}, date=${pickerState.modelDate || 'n/a'})`
      );
      await page.screenshot({ path: path.join(OUT_DIR, 'mobile_atlas_154.png') });

      // Close overlay and verify spine returns cleanly
      await page.evaluate(() => {
        const root = document.getElementById('mobile-root');
        const closeBtn =
          root.querySelector(
            '.sqx-ma-catalog-close, [data-action="close-picker"], .sqx-ma-picker-close, .sqx-ma-modal-close, .sqx-ma-catalog-overlay [aria-label*="关闭"], .sqx-ma-picker [aria-label*="关闭"]'
          ) ||
          root.querySelector('[data-action="toggle-picker"], .sqx-ma-all-pill');
        if (closeBtn) closeBtn.click();
      });
      await page.waitForTimeout(380);

      const afterClose = await page.evaluate(() => {
        const root = document.getElementById('mobile-root');
        const picker = root.querySelector('.sqx-ma-catalog-overlay, .sqx-ma-picker, [data-picker-overlay]');
        const pickerClosed =
          !picker ||
          picker.hidden ||
          getComputedStyle(picker).display === 'none' ||
          getComputedStyle(picker).visibility === 'hidden' ||
          parseFloat(getComputedStyle(picker).opacity || '1') < 0.05;
        const spine = root.querySelector('.sqx-ma-spine');
        const spineBlocks = root.querySelectorAll('.sqx-ma-block').length;
        const spineVisible = Boolean(spine && spine.getBoundingClientRect().height > 80 && spineBlocks >= 3);
        return { pickerClosed, spineVisible, spineBlocks };
      });
      check(
        afterClose.pickerClosed && afterClose.spineVisible,
        'Mobile: closing 154-model overlay returns cleanly to architecture spine',
        `closed=${afterClose.pickerClosed}, spineVisible=${afterClose.spineVisible}, blocks=${afterClose.spineBlocks}`
      );
    }

    // 4. Switch to 实验 tab -> mobile_lab.png -> drag Context Length ruler scrubber -> verify GiB readout changes
    await clickMobileTab('实验');
    const ovLab = await getOverflowMetrics(page);
    check(ovLab.horizOverflowPx <= 1, 'Mobile: 0px horizontal overflow on 实验', `overflow=${ovLab.horizOverflowPx}px`);
    await page.screenshot({ path: path.join(OUT_DIR, 'mobile_lab.png') });

    const extractVramSignature = async () =>
      page.evaluate(() => {
        const root = document.getElementById('mobile-root');
        const txt = root ? root.innerText : '';
        const matches = txt.match(/\d+(?:\.\d+)?\s*(?:GiB|GB)/gi) || [];
        return matches.join(' | ');
      });

    const vramBefore = await extractVramSignature();
    const scrubberInfo = await page.evaluate(() => {
      const root = document.getElementById('mobile-root');
      let picked =
        root.querySelector('[data-ruler="ctx"] .sqx-ml-ruler-hit') ||
        root.querySelector('[data-ruler="ctx"] [role="slider"]') ||
        root.querySelector('.sqx-ml-ruler-hit');

      if (!picked) {
        const candidates = Array.from(
          root.querySelectorAll(
            '[data-ruler], [data-scrubber], [data-control="context"], [class*="ruler-hit"], [class*="ruler"], [class*="scrubber"], [role="slider"], input[type="range"]'
          )
        ).filter((el) => {
          const r = el.getBoundingClientRect();
          return r.width >= 100 && r.height >= 16;
        });
        if (candidates.length) {
          picked =
            candidates.find((el) => /上下文|context|tok/i.test((el.closest('section, div, label') || el.parentElement)?.innerText || '')) ||
            candidates[0];
        }
      }
      if (!picked) return { found: false };
      picked.scrollIntoView({ block: 'center', inline: 'nearest' });
      const r = picked.getBoundingClientRect();
      return {
        found: true,
        tag: picked.tagName,
        x: r.left + r.width / 2,
        y: r.top + r.height / 2,
        left: r.left,
        width: r.width,
      };
    });

    if (check(scrubberInfo.found, 'Mobile: Context Length ruler scrubber located')) {
      // Try dragging left (increase/scroll ruler ticks) first
      await page.mouse.move(scrubberInfo.x, scrubberInfo.y);
      await page.mouse.down();
      await page.mouse.move(Math.max(16, scrubberInfo.x - 120), scrubberInfo.y, { steps: 14 });
      await page.mouse.up();
      await page.waitForTimeout(350);

      let vramAfter = await extractVramSignature();
      if (vramAfter === vramBefore) {
        // Try dragging in opposite direction in case scrubber started at one extreme
        await page.mouse.move(scrubberInfo.x, scrubberInfo.y);
        await page.mouse.down();
        await page.mouse.move(Math.min(374, scrubberInfo.x + 130), scrubberInfo.y, { steps: 14 });
        await page.mouse.up();
        await page.waitForTimeout(350);
        vramAfter = await extractVramSignature();
      }

      check(
        Boolean(vramBefore) && vramAfter !== vramBefore,
        'Mobile: dragging Context Length ruler updates GiB readout live',
        `${vramBefore} -> ${vramAfter}`
      );
    }

    // Wave 3: Switch 实验 -> 「采样拨弦」, verify no "NEXT TOKEN" dark English pill, click 「采样一次」 updates trail, save mobile_lab_sampling.png
    const switchedSample = await page.evaluate(() => {
      const root = document.getElementById('mobile-root');
      const btn =
        root.querySelector('.sqx-ml-mode-btn[data-mode="sample"], [data-mode="sample"]') ||
        Array.from(root.querySelectorAll('button, [role="tab"]')).find((b) => /采样拨弦/.test(b.innerText || ''));
      if (!btn) return false;
      btn.click();
      return true;
    });
    if (check(switchedSample, 'Mobile: switch 实验 sub-mode -> 采样拨弦')) {
      await page.waitForTimeout(380);
      const ovSample = await getOverflowMetrics(page);
      check(ovSample.horizOverflowPx <= 1, 'Mobile: 0px horizontal overflow on 采样拨弦', `overflow=${ovSample.horizOverflowPx}px`);

      const sampleBefore = await page.evaluate(() => {
        const root = document.getElementById('mobile-root');
        const panel = root.querySelector('[data-panel="sample"], .sqx-ml-panel--sample') || root;
        const panelVisible = Boolean(
          panel && !panel.hidden && getComputedStyle(panel).display !== 'none' && panel.getBoundingClientRect().height > 100
        );
        const panelText = panel ? panel.innerText || '' : '';
        const hasNextTokenEn = /\bNEXT\s+TOKEN\b/i.test(panelText);
        const historyEl = panel.querySelector('.sqx-ml-history, [aria-label*="采样记录"]');
        const chipsBefore = historyEl
          ? historyEl.querySelectorAll('.sqx-ml-hist-chip, [class*="chip"], [class*="item"]').length
          : 0;
        const lastBefore = (panel.querySelector('[data-stat="last"], .sqx-ml-last-draw')?.innerText || '').trim();
        const histTextBefore = historyEl ? (historyEl.innerText || '').trim() : '';
        return { panelVisible, hasNextTokenEn, chipsBefore, lastBefore, histTextBefore };
      });

      check(
        sampleBefore.panelVisible && !sampleBefore.hasNextTokenEn,
        'Mobile: 采样拨弦 panel has no "NEXT TOKEN" English dark pill',
        `panelVisible=${sampleBefore.panelVisible}, hasNextToken=${sampleBefore.hasNextTokenEn}`
      );

      const clickedSample = await page.evaluate(() => {
        const root = document.getElementById('mobile-root');
        const btn =
          root.querySelector('[data-action="draw-sample"], .sqx-ml-sample-btn') ||
          Array.from(root.querySelectorAll('button')).find((b) => /采样一次/.test(b.innerText || ''));
        if (!btn) return false;
        btn.click();
        return true;
      });
      if (check(clickedSample, 'Mobile: clicked 「采样一次」 draw button')) {
        await page.waitForTimeout(400);
        const sampleAfter = await page.evaluate(() => {
          const root = document.getElementById('mobile-root');
          const panel = root.querySelector('[data-panel="sample"], .sqx-ml-panel--sample') || root;
          const historyEl = panel.querySelector('.sqx-ml-history, [aria-label*="采样记录"]');
          const chipsAfter = historyEl
            ? historyEl.querySelectorAll('.sqx-ml-hist-chip, [class*="chip"], [class*="item"]').length
            : 0;
          const lastAfter = (panel.querySelector('[data-stat="last"], .sqx-ml-last-draw')?.innerText || '').trim();
          const histTextAfter = historyEl ? (historyEl.innerText || '').trim() : '';
          const hasSampledRow = Boolean(panel.querySelector('.sqx-ml-tok-row.is-sampled, .is-sampled'));
          return { chipsAfter, lastAfter, histTextAfter, hasSampledRow };
        });

        const trailUpdated =
          sampleAfter.chipsAfter > sampleBefore.chipsBefore ||
          sampleAfter.histTextAfter !== sampleBefore.histTextBefore ||
          sampleAfter.lastAfter !== sampleBefore.lastBefore ||
          sampleAfter.hasSampledRow;
        check(
          trailUpdated,
          'Mobile: 「采样一次」 updates sampling trail cleanly',
          `chips=${sampleBefore.chipsBefore}->${sampleAfter.chipsAfter}, last="${sampleAfter.lastAfter.slice(0, 32)}"`
        );
        await page.screenshot({ path: path.join(OUT_DIR, 'mobile_lab_sampling.png') });
      }
    }

    // 5. Switch to 我的 tab -> verify avatar ring & updated mastered count -> mobile_me.png
    await clickMobileTab('我的');
    const ovMe = await getOverflowMetrics(page);
    check(ovMe.horizOverflowPx <= 1, 'Mobile: 0px horizontal overflow on 我的', `overflow=${ovMe.horizOverflowPx}px`);

    const meState = await page.evaluate(() => {
      const root = document.getElementById('mobile-root');
      const mePane = root.querySelector('[data-pane="me"]') || root;
      const progress = window.SQX_NATIVE_DATA?.getProgress?.() || { masteredIds: [] };
      const ringEl = mePane.querySelector('.sqx-m-avatar-wrap, .sqx-avatar-ring, [class*="avatar-ring"], [class*="avatar"] svg, svg');
      const ringRect = ringEl ? ringEl.getBoundingClientRect() : null;
      const masteredNode = mePane.querySelector('.sqx-m-me-metric strong.is-green');
      const text = mePane.innerText || '';
      const countStr = String(progress.masteredIds.length);
      return {
        hasAvatarRing: Boolean(ringRect && ringRect.width >= 20 && ringRect.height >= 20),
        masteredCount: progress.masteredIds.length,
        showsMasteredCount:
          progress.masteredIds.length > 0 &&
          (masteredNode ? masteredNode.innerText.trim() === countStr : text.includes(countStr)),
      };
    });

    check(meState.hasAvatarRing, 'Mobile: 我的 tab renders avatar ring cleanly');
    check(
      meState.showsMasteredCount,
      'Mobile: 我的 tab reflects updated mastered count',
      `mastered=${meState.masteredCount}`
    );

    await page.screenshot({ path: path.join(OUT_DIR, 'mobile_me.png') });

    // Wave 4: Switch Mobile to Obsidian Dark mode in 「我的」 & save mobile_dark.png
    const mobileDarkClicked = await page.evaluate(() => {
      const root = document.getElementById('mobile-root');
      const mePane = root.querySelector('[data-pane="me"]') || root;
      const btn =
        mePane.querySelector('[data-theme-opt="dark"], .sqx-m-theme-opt[data-theme-opt="dark"], [data-me-action="toggle-theme"], [data-action="toggle-theme"]') ||
        Array.from(mePane.querySelectorAll('button, [role="switch"]')).find((b) =>
          /暗场|黑曜石|深色/.test(`${b.innerText || ''} ${b.getAttribute('aria-label') || ''}`)
        );
      if (!btn) return false;
      btn.click();
      return true;
    });
    if (check(mobileDarkClicked, 'Mobile: clicked dark theme switch in 「我的」')) {
      await page.waitForTimeout(380);
      const mobTheme = await page.evaluate(() => ({
        theme: document.documentElement.dataset.theme || document.documentElement.getAttribute('data-theme') || '',
        bg: getComputedStyle(document.body).backgroundColor,
      }));
      check(
        mobTheme.theme === 'dark',
        'Mobile: obsidian dark mode activates (dataset.theme === "dark")',
        `theme=${mobTheme.theme}, bg=${mobTheme.bg}`
      );
      const ovMobDark = await getOverflowMetrics(page);
      check(ovMobDark.horizOverflowPx <= 1, 'Mobile: 0px horizontal overflow in dark mode', `overflow=${ovMobDark.horizOverflowPx}px`);
      await page.screenshot({ path: path.join(OUT_DIR, 'mobile_dark.png') });
    }

    tracker.assertZero('all mobile interactions');
  } finally {
    await context.close();
  }
}

/* ==========================================================================
   3. STUDIO E2E SUITE (1440x900 on /native/studio.html)
   ========================================================================== */
async function runStudioSuite(browser, baseUrl) {
  console.log('\n--- Dual-Device Studio QA Suite (1440x900) ---');
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const tracker = createErrorTracker(page, 'Studio');

  try {
    await page.goto(`${baseUrl}/native/studio.html`, { waitUntil: 'networkidle', timeout: 20000 });

    // Wait for both desktop and mobile iframes to hydrate
    await page.waitForFunction(
      () => {
        const d = document.getElementById('studio-desktop-frame');
        const m = document.getElementById('studio-mobile-frame');
        const dRoot = d?.contentDocument?.getElementById('desktop-root');
        const mRoot = m?.contentDocument?.getElementById('mobile-root');
        return Boolean(
          dRoot && dRoot.children.length > 0 && mRoot && mRoot.children.length > 0
        );
      },
      null,
      { timeout: 15000 }
    );
    await page.waitForTimeout(450);

    const frameCheck = await page.evaluate(() => {
      const d = document.getElementById('studio-desktop-frame');
      const m = document.getElementById('studio-mobile-frame');
      const dModels = d?.contentWindow?.SQX_NATIVE_DATA?.getModels?.()?.length || 0;
      const mModels = m?.contentWindow?.SQX_NATIVE_DATA?.getModels?.()?.length || 0;
      return {
        desktopHydrated: Boolean(d?.contentDocument?.getElementById('desktop-root')?.children?.length),
        mobileHydrated: Boolean(m?.contentDocument?.getElementById('mobile-root')?.children?.length),
        dModels,
        mModels,
      };
    });

    check(
      frameCheck.desktopHydrated && frameCheck.dModels === 154,
      'Studio: desktop iframe hydrated with 154 models',
      `models=${frameCheck.dModels}`
    );
    check(
      frameCheck.mobileHydrated && frameCheck.mModels === 154,
      'Studio: mobile iframe hydrated with 154 models',
      `models=${frameCheck.mModels}`
    );

    const ov = await getOverflowMetrics(page);
    check(
      ov.horizOverflowPx <= 1 && ov.vertOverflowPx <= 1,
      'Studio: 0px horizontal & vertical overflow at 1440x900',
      `h=${ov.horizOverflowPx}px, v=${ov.vertOverflowPx}px`
    );

    await page.screenshot({ path: path.join(OUT_DIR, 'studio_dual.png') });

    // Sanity check 3-mode switcher
    for (const mode of ['desktop', 'mobile', 'dual']) {
      await page.click(`.mode-btn[data-mode="${mode}"]`);
      await page.waitForTimeout(180);
      const activeMode = await page.getAttribute('#studio-shell', 'data-mode');
      check(activeMode === mode, `Studio: mode switch -> ${mode}`);
    }

    // Wave 4: Studio one-click dark mode sync across Studio shell + Desktop & Mobile iframes -> studio_dark.png
    const studioDarkBtn = page.locator('.theme-btn[data-theme-choice="dark"]').first();
    const hasDarkBtn = await studioDarkBtn.isVisible().catch(() => false);
    if (check(hasDarkBtn, 'Studio: topbar 「暗场」 theme switch button visible')) {
      await studioDarkBtn.click();
      await page.waitForTimeout(420);

      const syncThemeState = await page.evaluate(() => {
        const d = document.getElementById('studio-desktop-frame');
        const m = document.getElementById('studio-mobile-frame');
        return {
          studio: document.documentElement.dataset.theme || '',
          desktop: d?.contentDocument?.documentElement?.dataset?.theme || '',
          mobile: m?.contentDocument?.documentElement?.dataset?.theme || '',
        };
      });
      check(
        syncThemeState.studio === 'dark' && syncThemeState.desktop === 'dark' && syncThemeState.mobile === 'dark',
        'Studio: one-click dark mode synchronizes Studio + Desktop & Mobile iframes',
        `studio=${syncThemeState.studio}, desktop=${syncThemeState.desktop}, mobile=${syncThemeState.mobile}`
      );

      const ovDark = await getOverflowMetrics(page);
      check(
        ovDark.horizOverflowPx <= 1 && ovDark.vertOverflowPx <= 1,
        'Studio: 0px horizontal & vertical overflow in dark mode at 1440x900',
        `h=${ovDark.horizOverflowPx}px, v=${ovDark.vertOverflowPx}px`
      );
      await page.screenshot({ path: path.join(OUT_DIR, 'studio_dark.png') });
    }

    tracker.assertZero('dual-device studio + iframes');
  } finally {
    await context.close();
  }
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const pw = await loadPlaywright();

  let serverHandle = null;
  let baseUrl = ENV_BASE_URL;
  if (!baseUrl) {
    serverHandle = await startStaticServer(STAGE_DIR);
    baseUrl = serverHandle.baseUrl;
    console.log(`[qa-native-ui] Started local static server at ${baseUrl} (STAGE_DIR=${STAGE_DIR})`);
  } else {
    console.log(`[qa-native-ui] Using BASE_URL=${baseUrl}`);
  }
  console.log(`[qa-native-ui] Screenshots output directory: ${OUT_DIR}`);

  const browser = await launchBrowser(pw);
  try {
    await runDesktopSuite(browser, baseUrl);
    await runMobileSuite(browser, baseUrl);
    await runStudioSuite(browser, baseUrl);
  } finally {
    await browser.close();
    if (serverHandle) {
      await new Promise((resolve) => serverHandle.server.close(resolve));
    }
  }

  const passed = results.length - failedCount;
  console.log(`\n=== QA Summary: ${passed}/${results.length} passed, ${failedCount} failed ===`);
  if (failedCount > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('[qa-native-ui] Fatal error:', err);
  process.exit(1);
});
