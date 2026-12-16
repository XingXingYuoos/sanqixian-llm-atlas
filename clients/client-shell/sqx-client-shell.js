/* 三七弦 · 大模型展廊 — Tauri 2 / PWA 客户端运行时桥接层 (sqx-client-shell.js v1.0.0) */
(function () {
  'use strict';

  const CLIENT_VERSION = '1.0.0';
  const DEFAULT_API_ORIGIN = 'https://sanqixian.com';
  const OFFLINE_SIM_KEY = 'sqx_client_sim_offline';

  const isTauri = Boolean(
    typeof window !== 'undefined' &&
    (window.__TAURI_INTERNALS__ || window.__TAURI__ || location.protocol === 'tauri:' || location.hostname === 'tauri.localhost')
  );
  const isStandalonePwa = Boolean(
    typeof window !== 'undefined' &&
    ((window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true)
  );
  const urlParams = new URLSearchParams(location.search);
  const isPreview = urlParams.get('sqx_client_preview') === '1' || location.port === '8780';

  function getApiOrigin() {
    try {
      const custom = localStorage.getItem('sqx_client_api_origin');
      if (custom && /^https:\/\/[a-z0-9.-]+$/i.test(custom)) return custom.replace(/\/+$/, '');
    } catch (e) {}
    return DEFAULT_API_ORIGIN;
  }

  function isSimOffline() {
    try { return sessionStorage.getItem(OFFLINE_SIM_KEY) === '1'; } catch (e) { return false; }
  }

  function setSimOffline(flag) {
    try {
      if (flag) sessionStorage.setItem(OFFLINE_SIM_KEY, '1');
      else sessionStorage.removeItem(OFFLINE_SIM_KEY);
    } catch (e) {}
    updateOfflineBanner();
  }

  /* 1. 仅在 Tauri 原生容器内将相对 /api/* 重写到远端 HTTPS API，并在模拟断网时拦截 /api/* */
  const origFetch = typeof window.fetch === 'function' ? window.fetch.bind(window) : null;
  if (origFetch) {
    window.fetch = function (input, init) {
      const rawUrl = typeof input === 'string' ? input : (input && input.url ? input.url : '');
      const isRelApi = rawUrl.startsWith('/api/');
      const isAbsApi = /^https:\/\/sanqixian\.(?:com|cn)\/api\//.test(rawUrl);

      if ((isRelApi || isAbsApi) && isSimOffline()) {
        return Promise.reject(new TypeError('Client offline simulation active'));
      }

      if (isRelApi && isTauri) {
        const targetUrl = getApiOrigin() + rawUrl;
        const nextInit = Object.assign({ credentials: 'include' }, init || {});
        return origFetch(targetUrl, nextInit);
      }

      return origFetch(input, init);
    };
  }

  /* 2. 在根节点标记客户端运行形态，启用安全区与原生细节样式 */
  const mode = isTauri ? 'tauri' : (isStandalonePwa ? 'pwa' : (isPreview ? 'preview' : 'web'));
  document.documentElement.setAttribute('data-sqx-client', mode);
  if (urlParams.get('sqx_device') === 'mobile') {
    document.documentElement.setAttribute('data-sqx-device', 'mobile');
  }

  /* 3. Tauri 原生外链交由系统默认浏览器打开，避免锁死在 App 窗口内 */
  if (isTauri) {
    document.addEventListener('click', (e) => {
      const a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!a) return;
      const href = a.getAttribute('href') || '';
      if (!/^https?:\/\//i.test(href)) return;
      const isOwn = /^https:\/\/sanqixian\.(?:com|cn)\/?(?:#|$)/i.test(href);
      if (isOwn && !a.target) return;
      if (window.__TAURI__ && window.__TAURI__.opener && typeof window.__TAURI__.opener.openUrl === 'function') {
        e.preventDefault();
        window.__TAURI__.opener.openUrl(href).catch(() => {});
      }
    });
  }

  /* 4. 桌面端快捷键：Alt+← / Alt+→ 历史前进后退；Alt+I 打开客户端信息 */
  document.addEventListener('keydown', (e) => {
    if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); history.back(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); history.forward(); }
      else if (e.key.toLowerCase() === 'i') { e.preventDefault(); openClientModal(); }
    }
  });

  /* 5. 离线状态提示（仅在真实断网或预览断网模拟时出现，平时 0 干扰） */
  function ensureOfflineBanner() {
    let el = document.getElementById('sqx-client-offline-bar');
    if (!el && document.body) {
      el = document.createElement('div');
      el.id = 'sqx-client-offline-bar';
      el.className = 'sqx-client-offline-bar';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      el.hidden = true;
      el.innerHTML = '<span class="sqx-co-dot" aria-hidden="true"></span><span>离线学习模式 · 模型图谱、故事、微课与本地单测均可使用</span>';
      document.body.appendChild(el);
    }
    return el;
  }

  function updateOfflineBanner() {
    const offline = !navigator.onLine || isSimOffline();
    document.documentElement.classList.toggle('sqx-client-is-offline', offline);
    const bar = ensureOfflineBanner();
    if (bar) bar.hidden = !offline;
  }

  window.addEventListener('online', updateOfflineBanner);
  window.addEventListener('offline', updateOfflineBanner);

  /* 6. 客户端信息弹窗（含离线能力与版本检测） */
  async function openClientModal() {
    let dlg = document.getElementById('sqx-client-info-dlg');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'sqx-client-info-dlg';
      dlg.className = 'sqx-client-dlg';
      document.body.appendChild(dlg);
      dlg.addEventListener('click', (e) => {
        if (e.target === dlg || e.target.closest('[data-sqx-client-close]')) dlg.close();
      });
    }

    let nativeInfo = null;
    if (isTauri && window.__TAURI__ && window.__TAURI__.core && typeof window.__TAURI__.core.invoke === 'function') {
      try { nativeInfo = await window.__TAURI__.core.invoke('get_client_runtime_info'); } catch (e) {}
    }

    const modeLabel = isTauri
      ? `Tauri 2 原生客户端（${nativeInfo ? `${nativeInfo.platform}/${nativeInfo.arch}` : 'Desktop/Mobile'}）`
      : (isStandalonePwa ? '独立安装版 PWA（离线缓存已就绪）' : '客户端工程本地实时预览态');
    const netLabel = (!navigator.onLine || isSimOffline()) ? '离线学习模式（本地资产正常可用）' : `在线已连接 · ${getApiOrigin()}`;

    dlg.innerHTML = `
      <div class="sqx-cd-head">
        <div>
          <p class="sqx-cd-kicker">CLIENT RUNTIME · 客户端状态</p>
          <h2 class="sqx-cd-title">三七弦 · 大模型展廊 v${CLIENT_VERSION}</h2>
        </div>
        <button type="button" class="sqx-cd-close" data-sqx-client-close aria-label="关闭">关闭</button>
      </div>
      <dl class="sqx-cd-meta">
        <div><dt>运行形态</dt><dd>${modeLabel}</dd></div>
        <div><dt>网络与云同步</dt><dd>${netLabel}</dd></div>
        <div><dt>内置离线资源</dt><dd>154 台模型架构图谱 · 49 章七厂研发故事 · 10 关微课 · 44 题大厂面经 · 18 道算子判题</dd></div>
        <div><dt>快捷操作</dt><dd>Ctrl/Cmd + K 全站搜索 · Alt + ←/→ 历史切换 · Alt + I 客户端信息</dd></div>
      </dl>
      <div class="sqx-cd-foot">
        <span class="sqx-cd-note">离线时进度暂存本机，恢复网络后自动与账号云端同步。</span>
        <button type="button" class="sqx-cd-btn" data-sqx-client-close>知道了</button>
      </div>`;
    if (typeof dlg.showModal === 'function') dlg.showModal();
  }

  /* 7. 在页脚静默挂载「客户端 v1.0.0」入口（不改动顶栏与正文布局） */
  function injectFooterEntry() {
    const grp = document.querySelector('.site-footer .foot-legal-group');
    if (!grp || grp.querySelector('[data-sqx-client-btn]')) return;
    const sep = document.createElement('span');
    sep.className = 'foot-legal-sep';
    sep.setAttribute('aria-hidden', 'true');
    sep.textContent = '·';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'foot-sfx-toggle';
    btn.setAttribute('data-sqx-client-btn', '1');
    btn.textContent = `客户端 v${CLIENT_VERSION}`;
    btn.addEventListener('click', openClientModal);
    grp.appendChild(sep);
    grp.appendChild(btn);
  }

  /* 8. 接收预览台控制消息（路由跳转 / 模拟离线切换 / 打开信息窗） */
  window.addEventListener('message', (ev) => {
    if (ev.origin !== location.origin) return;
    const msg = ev.data;
    if (!msg || typeof msg !== 'object') return;
    if (msg.type === 'sqx-preview-route' && typeof msg.hash === 'string') {
      location.hash = msg.hash;
    } else if (msg.type === 'sqx-preview-offline') {
      setSimOffline(Boolean(msg.offline));
    } else if (msg.type === 'sqx-preview-info') {
      openClientModal();
    }
  });

  /* 9. 非 Tauri 浏览器环境下自动注册 PWA Service Worker（支撑 iOS Safari 主屏离线安装） */
  if (!isTauri && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === '127.0.0.1' || location.hostname === 'localhost')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
    });
  }

  const mo = new MutationObserver(() => { injectFooterEntry(); });
  function boot() {
    updateOfflineBanner();
    injectFooterEntry();
    if (document.body) {
      mo.observe(document.body, { childList: true, subtree: true });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.SQX_CLIENT = {
    version: CLIENT_VERSION,
    mode,
    isTauri,
    isStandalonePwa,
    openInfo: openClientModal,
    setSimOffline,
    getApiOrigin,
  };
})();
