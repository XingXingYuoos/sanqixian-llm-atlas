/* ============================================================================
   三七弦原生移动端 · 主壳、底部四栏导航、Spotlight 快搜与「我的」页 (mobile/mobile-shell.js)
   暴露：window.SQX_MOBILE_APP = { mount(containerEl) }
   挂载契约：
     - today -> SQX_MOBILE_DECK.mount(host, { onProgressChange })
     - atlas -> SQX_MOBILE_ATLAS.mount(host, { onOpenLab })
     - lab   -> SQX_MOBILE_LAB.mount(host, { initialModelKey })
     - me    -> 原生「我的」成长圆环、待复盘抽屉、触控丝弦微响开关与离线数据摘要
   ============================================================================ */
(function (root) {
  'use strict';

  const TABS = [
    { key: 'today', navLabel: '今日', title: '今日三弦' },
    { key: 'atlas', navLabel: '展廊', title: '架构解剖' },
    { key: 'lab',   navLabel: '实验', title: '触控实验' },
    { key: 'me',    navLabel: '我的', title: '我的' },
  ];

  const SPOTLIGHT_QUICK_CHIPS = [
    'DeepSeek-V3',
    'MLA',
    'Qwen3',
    'RoPE',
    'MoE',
    'FlashAttention',
  ];

  const SEARCH_TYPE_LABEL = {
    model: '模型',
    operator: '算子',
    interview: '面经',
    benchmark: '榜单',
    action: '快捷',
  };

  const DAILY_GOAL = 10;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function haptic(method) {
    try {
      const h = root.SQX_HAPTICS;
      if (h && typeof h[method] === 'function') h[method]();
    } catch (_) {}
  }

  function getSoundEnabledSafe() {
    try {
      if (root.SQX_HAPTICS && typeof root.SQX_HAPTICS.isSoundEnabled === 'function') {
        return Boolean(root.SQX_HAPTICS.isSoundEnabled());
      }
    } catch (_) {}
    return false;
  }

  function setSoundEnabledSafe(on) {
    try {
      if (root.SQX_HAPTICS && typeof root.SQX_HAPTICS.setSoundEnabled === 'function') {
        root.SQX_HAPTICS.setSoundEnabled(Boolean(on));
      }
    } catch (_) {}
  }

  function getThemeSafe() {
    try {
      if (root.SQX_THEME) {
        if (typeof root.SQX_THEME.getTheme === 'function') {
          return root.SQX_THEME.getTheme() === 'dark' ? 'dark' : 'light';
        }
        if (typeof root.SQX_THEME.get === 'function') {
          return root.SQX_THEME.get() === 'dark' ? 'dark' : 'light';
        }
      }
      if (typeof document !== 'undefined' && document.documentElement) {
        return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      }
    } catch (_) {}
    return 'light';
  }

  function setThemeSafe(mode) {
    const next = mode === 'dark' ? 'dark' : 'light';
    try {
      if (root.SQX_THEME && typeof root.SQX_THEME.setTheme === 'function') {
        root.SQX_THEME.setTheme(next);
        return next;
      }
      if (typeof document !== 'undefined' && document.documentElement) {
        document.documentElement.setAttribute('data-theme', next);
      }
      if (typeof root.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
        root.dispatchEvent(new CustomEvent('sqx-native-theme', { detail: { theme: next } }));
      }
    } catch (_) {}
    return next;
  }

  function getProgressSafe() {
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getProgress === 'function') {
        const p = root.SQX_NATIVE_DATA.getProgress();
        return {
          masteredIds: Array.isArray(p && p.masteredIds) ? p.masteredIds : [],
          reviewIds: Array.isArray(p && p.reviewIds) ? p.reviewIds : [],
          streakDays: (p && Number(p.streakDays)) || 1,
          todayDone: (p && Number(p.todayDone)) || 0,
          notes: (p && p.notes) || {},
        };
      }
    } catch (_) {}
    return { masteredIds: [], reviewIds: [], streakDays: 1, todayDone: 0, notes: {} };
  }

  function getOfflineCounts() {
    let models = 154;
    let interviews = 44;
    let operators = 18;
    try {
      const data = root.SQX_NATIVE_DATA;
      if (data) {
        if (typeof data.getModels === 'function') {
          const m = data.getModels();
          if (Array.isArray(m) && m.length > 0) models = m.length;
        }
        if (typeof data.getOperators === 'function') {
          const o = data.getOperators();
          if (Array.isArray(o) && o.length > 0) operators = o.length;
        }
        if (typeof data.getDeckCards === 'function') {
          const iv = data.getDeckCards('interview');
          if (Array.isArray(iv) && iv.length > 0) interviews = Math.max(interviews, iv.length);
        }
      }
    } catch (_) {}
    return { models: models, interviews: interviews, operators: operators };
  }

  function calcTierFromProgress(progress) {
    const mastered = progress.masteredIds.length;
    if (mastered >= 36) return 7;
    if (mastered >= 26) return 6;
    if (mastered >= 18) return 5;
    if (mastered >= 11) return 4;
    if (mastered >= 6) return 3;
    if (mastered >= 2) return 2;
    return 1;
  }

  function renderAvatarSafe(tier, surface) {
    const isDark = surface === 'dark';
    try {
      if (root.SQX_AVATAR_RING && typeof root.SQX_AVATAR_RING.renderAvatar === 'function') {
        return root.SQX_AVATAR_RING.renderAvatar({
          tier: tier,
          size: 'me',
          name: '三七弦学习者',
          surface: isDark ? 'dark' : 'light',
        });
      }
    } catch (_) {}
    return (
      '<span class="sqx-m-avatar-fallback" aria-label="三七弦学习者">' +
        '<svg viewBox="0 0 58 58" width="58" height="58" aria-hidden="true">' +
          '<circle cx="29" cy="29" r="26" fill="none" stroke="' + (isDark ? 'rgba(10,132,255,0.42)' : 'rgba(0,113,227,0.22)') + '" stroke-width="3"/>' +
          '<circle cx="29" cy="29" r="20" fill="' + (isDark ? '#232732' : '#1d1d1f') + '"/>' +
          '<text x="29" y="34" text-anchor="middle" fill="#f5f5f7" font-size="16" font-weight="700">研</text>' +
        '</svg>' +
      '</span>'
    );
  }

  function renderTierLabelSafe(tier) {
    try {
      if (root.SQX_AVATAR_RING && typeof root.SQX_AVATAR_RING.renderTierInline === 'function') {
        return root.SQX_AVATAR_RING.renderTierInline(tier);
      }
    } catch (_) {}
    const names = [
      '一弦 · 启蒙学徒',
      '二弦 · 模型观察者',
      '三弦 · 架构解构师',
      '四弦 · 算子手撕者',
      '五弦 · 系统调优师',
      '六弦 · 推理架构师',
      '七弦 · 首席研判者',
    ];
    return '<span class="sqx-m-tier-fallback">' + esc(names[Math.max(0, Math.min(6, tier - 1))]) + '</span>';
  }

  function renderTabIcon(key) {
    if (key === 'today') {
      return (
        '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<rect x="5" y="4" width="14" height="16" rx="3"/>' +
          '<path d="M9 9h6"/><path d="M9 13h4"/>' +
        '</svg>'
      );
    }
    if (key === 'atlas') {
      return (
        '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<path d="M12 3 3.5 7.5 12 12l8.5-4.5L12 3Z"/>' +
          '<path d="M3.5 12.2 12 16.7l8.5-4.5"/>' +
          '<path d="M3.5 16.8 12 21.3l8.5-4.5"/>' +
        '</svg>'
      );
    }
    if (key === 'lab') {
      return (
        '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<line x1="4" y1="7" x2="20" y2="7"/>' +
          '<circle cx="9" cy="7" r="2.2" fill="currentColor" stroke="none"/>' +
          '<line x1="4" y1="12" x2="20" y2="12"/>' +
          '<circle cx="15" cy="12" r="2.2" fill="currentColor" stroke="none"/>' +
          '<line x1="4" y1="17" x2="20" y2="17"/>' +
          '<circle cx="11" cy="17" r="2.2" fill="currentColor" stroke="none"/>' +
        '</svg>'
      );
    }
    return (
      '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<circle cx="12" cy="8.5" r="3.5"/>' +
        '<path d="M5.5 19.5c1.1-3.2 3.6-4.8 6.5-4.8s5.4 1.6 6.5 4.8"/>' +
      '</svg>'
    );
  }

  /* 极简三粗七细丝弦微标（不写汉字「三」「七」） */
  function renderBrandMarkSvg() {
    return (
      '<svg class="sqx-m-brand-mark" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">' +
        '<circle cx="12" cy="12" r="10.6" fill="#111216"/>' +
        '<line x1="5.2" y1="7.2" x2="18.8" y2="7.2" stroke="#f5f5f7" stroke-width="1.45" stroke-linecap="round"/>' +
        '<line x1="4.4" y1="10.2" x2="19.6" y2="10.2" stroke="#f5f5f7" stroke-width="1.45" stroke-linecap="round"/>' +
        '<line x1="5.2" y1="13.2" x2="18.8" y2="13.2" stroke="#f5f5f7" stroke-width="1.45" stroke-linecap="round"/>' +
        '<line x1="6.4" y1="15.3" x2="17.6" y2="15.3" stroke="rgba(245,245,247,0.52)" stroke-width="0.65"/>' +
        '<line x1="7.2" y1="16.8" x2="16.8" y2="16.8" stroke="rgba(245,245,247,0.46)" stroke-width="0.6"/>' +
        '<line x1="8.3" y1="18.2" x2="15.7" y2="18.2" stroke="rgba(245,245,247,0.40)" stroke-width="0.55"/>' +
      '</svg>'
    );
  }

  function safeDestroyHandle(handle) {
    if (!handle) return;
    try {
      if (typeof handle === 'function') handle();
      else if (typeof handle.destroy === 'function') handle.destroy();
    } catch (_) {}
  }

  function mount(containerEl) {
    if (!containerEl) return null;
    if (typeof containerEl._sqxMobileDestroy === 'function') {
      try { containerEl._sqxMobileDestroy(); } catch (_) {}
    }

    const state = {
      activeTab: 'today',
      mountedTabs: Object.create(null),
      handles: Object.create(null),
      themeSlider: null,
      lastLabModelKey: null,
      reviewDrawerOpen: true,
      resetArmed: false,
      resetArmTimer: null,
      toastTimer: null,
      searchOpen: false,
    };

    containerEl.innerHTML =
      '<div class="sqx-m-shell">' +
        /* 52px 紧凑原生顶栏 */
        '<header class="sqx-m-header">' +
          '<div class="sqx-m-header-l">' +
            renderBrandMarkSvg() +
            '<h1 class="sqx-m-header-title">今日三弦</h1>' +
          '</div>' +
          '<div class="sqx-m-header-r">' +
            '<button type="button" class="sqx-m-streak-pill font-num" data-header-action="me" aria-label="连续学习天数">' +
              '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                '<path d="M8.5 2.2c.2 1.8-.9 3-1.9 4-.8.8-1.6 1.9-1.6 3.5a3.5 3.5 0 0 0 7 0c0-2.1-1.3-3.7-2.6-4.9-.2 1-.9 1.6-1.5 1.8"/>' +
                '<circle cx="8.5" cy="10.2" r="1.15" fill="currentColor" stroke="none"/>' +
              '</svg>' +
              '<span data-streak-val>1 天</span>' +
            '</button>' +
            '<button type="button" class="sqx-m-search-btn" data-header-action="search" aria-label="全局快搜">' +
              '<svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                '<circle cx="9" cy="9" r="5.6"/><path d="m13.3 13.3 3.7 3.7"/>' +
              '</svg>' +
            '</button>' +
          '</div>' +
        '</header>' +

        /* 四栏主舞台（支持弹簧方向过渡与各自独立滚动） */
        '<main class="sqx-m-stage">' +
          '<section class="sqx-m-pane is-active is-deck-pane" data-pane="today" aria-label="今日三弦"></section>' +
          '<section class="sqx-m-pane is-atlas-pane" data-pane="atlas" aria-label="架构解剖"></section>' +
          '<section class="sqx-m-pane" data-pane="lab" aria-label="触控实验"></section>' +
          '<section class="sqx-m-pane" data-pane="me" aria-label="我的"></section>' +
        '</main>' +

        /* 原生四栏底部导航 */
        '<nav class="sqx-m-tabbar" role="tablist" aria-label="主导航">' +
          '<div class="sqx-m-tab-indicator" aria-hidden="true"></div>' +
          TABS.map(function (tab) {
            const isOn = tab.key === state.activeTab;
            return (
              '<button type="button" class="sqx-m-tab' + (isOn ? ' is-active' : '') + '" ' +
              'role="tab" aria-selected="' + (isOn ? 'true' : 'false') + '" data-tab="' + tab.key + '">' +
                '<span class="sqx-m-tab-icon">' +
                  renderTabIcon(tab.key) +
                  (tab.key === 'me' ? '<i class="sqx-m-tab-dot" data-me-dot hidden></i>' : '') +
                '</span>' +
                '<span class="sqx-m-tab-label">' + esc(tab.navLabel) + '</span>' +
              '</button>'
            );
          }).join('') +
        '</nav>' +

        /* 下滑式 Spotlight 快搜抽屉 */
        '<div class="sqx-m-spotlight" aria-hidden="true">' +
          '<div class="sqx-m-spotlight-backdrop" data-spotlight-close></div>' +
          '<div class="sqx-m-spotlight-sheet" role="dialog" aria-modal="true" aria-label="全站快搜">' +
            '<div class="sqx-m-spotlight-bar">' +
              '<div class="sqx-m-spotlight-input-wrap">' +
                '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                  '<circle cx="9" cy="9" r="5.6"/><path d="m13.3 13.3 3.7 3.7"/>' +
                '</svg>' +
                '<input type="search" class="sqx-m-spotlight-input sqx-m-spot-input" placeholder="搜 154 模型、44 面经、18 算子…" autocomplete="off" spellcheck="false" />' +
                '<button type="button" class="sqx-m-spotlight-clear" aria-label="清空搜索" hidden>' +
                  '<svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">' +
                    '<path d="m3 3 6 6M9 3 3 9"/>' +
                  '</svg>' +
                '</button>' +
              '</div>' +
              '<button type="button" class="sqx-m-spotlight-cancel" data-spotlight-close>取消</button>' +
            '</div>' +
            '<div class="sqx-m-spotlight-body"></div>' +
          '</div>' +
        '</div>' +

        /* 极简微提示气泡 */
        '<div class="sqx-m-toast" role="status" aria-live="polite"></div>' +
      '</div>';

    const shellEl = containerEl.querySelector('.sqx-m-shell');
    const titleEl = shellEl.querySelector('.sqx-m-header-title');
    const streakValEl = shellEl.querySelector('[data-streak-val]');
    const meDotEl = shellEl.querySelector('[data-me-dot]');
    const tabbarEl = shellEl.querySelector('.sqx-m-tabbar');
    const tabIndicatorEl = shellEl.querySelector('.sqx-m-tab-indicator');
    const tabBtns = Array.prototype.slice.call(shellEl.querySelectorAll('.sqx-m-tab'));
    const panes = {
      today: shellEl.querySelector('[data-pane="today"]'),
      atlas: shellEl.querySelector('[data-pane="atlas"]'),
      lab: shellEl.querySelector('[data-pane="lab"]'),
      me: shellEl.querySelector('[data-pane="me"]'),
    };
    const spotlightEl = shellEl.querySelector('.sqx-m-spotlight');
    const spotlightInput = shellEl.querySelector('.sqx-m-spotlight-input');
    const spotlightClear = shellEl.querySelector('.sqx-m-spotlight-clear');
    const spotlightBody = shellEl.querySelector('.sqx-m-spotlight-body');
    const toastEl = shellEl.querySelector('.sqx-m-toast');

    function showToast(msg) {
      if (!toastEl || !msg) return;
      toastEl.textContent = msg;
      toastEl.classList.add('is-visible');
      if (state.toastTimer) clearTimeout(state.toastTimer);
      state.toastTimer = setTimeout(function () {
        toastEl.classList.remove('is-visible');
      }, 1900);
    }

    /* 接入 SQX_SPRING.attachSlidingIndicator（纯 GPU translate3d 临界阻尼弹簧滑移，带 CSS 降级） */
    let tabSlider = null;
    if (root.SQX_SPRING && typeof root.SQX_SPRING.attachSlidingIndicator === 'function') {
      try {
        tabSlider = root.SQX_SPRING.attachSlidingIndicator(tabbarEl, '.sqx-m-tab', 'sqx-m-tab-indicator');
      } catch (_) {
        tabSlider = null;
      }
    }
    if (!tabSlider && tabIndicatorEl) {
      tabIndicatorEl.classList.add('is-css-fallback');
    }

    function positionTabIndicator(instant) {
      if (tabSlider && typeof tabSlider.update === 'function') {
        tabSlider.update(Boolean(instant));
        return;
      }
      const idx = Math.max(0, TABS.findIndex(function (t) { return t.key === state.activeTab; }));
      if (!tabIndicatorEl) return;
      if (instant) tabIndicatorEl.classList.add('is-instant');
      tabIndicatorEl.style.transform = 'translate3d(' + (idx * 100) + '%, 0, 0)';
      if (instant) {
        requestAnimationFrame(function () { tabIndicatorEl.classList.remove('is-instant'); });
      }
    }

    function syncHeaderAndBadges() {
      const p = getProgressSafe();
      if (streakValEl) streakValEl.textContent = (p.streakDays || 1) + ' 天';
      if (meDotEl) meDotEl.hidden = p.reviewIds.length === 0;
    }

    function renderFallbackPane(paneEl, name, desc, retryFn) {
      paneEl.innerHTML =
        '<div class="sqx-m-fallback">' +
          '<div class="sqx-m-fallback-card">' +
            '<div class="sqx-m-fallback-icon" aria-hidden="true">' +
              '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
                '<circle cx="12" cy="12" r="9"/><path d="M12 8v4"/><path d="M12 16h.01"/>' +
              '</svg>' +
            '</div>' +
            '<h3>' + esc(name) + '模块加载中</h3>' +
            '<p>' + esc(desc) + '</p>' +
            '<button type="button" class="sqx-m-btn-secondary" data-retry-mount>重新检测挂载</button>' +
          '</div>' +
        '</div>';
      const btn = paneEl.querySelector('[data-retry-mount]');
      if (btn && typeof retryFn === 'function') {
        btn.addEventListener('click', function () {
          haptic('tick');
          retryFn();
        });
      }
    }

    function mountTodayPane() {
      if (state.mountedTabs.today) return;
      if (root.SQX_MOBILE_DECK && typeof root.SQX_MOBILE_DECK.mount === 'function') {
        state.handles.today = root.SQX_MOBILE_DECK.mount(panes.today, {
          onProgressChange: function () {
            syncHeaderAndBadges();
            if (state.mountedTabs.me) renderMePane();
          },
        });
        state.mountedTabs.today = true;
      } else {
        renderFallbackPane(panes.today, '每日三弦卡', '请确认 swipe-deck.js 已按契约顺序加载。', mountTodayPane);
      }
    }

    function mountAtlasPane() {
      if (state.mountedTabs.atlas) return;
      if (root.SQX_MOBILE_ATLAS && typeof root.SQX_MOBILE_ATLAS.mount === 'function') {
        panes.atlas.innerHTML = '';
        state.handles.atlas = root.SQX_MOBILE_ATLAS.mount(panes.atlas, {
          onOpenLab: function (modelKey) {
            haptic('pluck');
            switchTab('lab', { modelKey: modelKey });
          },
        });
        state.mountedTabs.atlas = true;
      } else {
        renderFallbackPane(panes.atlas, '架构解剖展廊', '等待 gesture-atlas.js 模块就绪后自动呈现 154 台开源架构卡片。', mountAtlasPane);
      }
    }

    function mountLabPane(modelKey) {
      const targetModel = modelKey || state.lastLabModelKey || undefined;
      if (state.mountedTabs.lab && modelKey && state.handles.lab && typeof state.handles.lab.setModel === 'function') {
        state.lastLabModelKey = modelKey;
        try { state.handles.lab.setModel(modelKey); } catch (_) {}
        return;
      }
      const shouldRemount = !state.mountedTabs.lab || (modelKey && modelKey !== state.lastLabModelKey);
      if (!shouldRemount) return;

      if (root.SQX_MOBILE_LAB && typeof root.SQX_MOBILE_LAB.mount === 'function') {
        if (state.handles.lab) {
          safeDestroyHandle(state.handles.lab);
          state.handles.lab = null;
        }
        panes.lab.innerHTML = '';
        state.lastLabModelKey = targetModel || null;
        state.handles.lab = root.SQX_MOBILE_LAB.mount(panes.lab, {
          initialModelKey: targetModel,
        });
        state.mountedTabs.lab = true;
      } else {
        renderFallbackPane(panes.lab, '触控显存实验台', '等待 tactile-lab.js 模块就绪后可拖拽尺规实时演算显存占用。', function () {
          mountLabPane(targetModel);
        });
      }
    }

    function getReviewCardsResolved(reviewIds) {
      if (!Array.isArray(reviewIds) || reviewIds.length === 0) return [];
      let all = [];
      try {
        if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getDeckCards === 'function') {
          all = root.SQX_NATIVE_DATA.getDeckCards('all') || [];
        }
      } catch (_) {}
      const byId = Object.create(null);
      for (let i = 0; i < all.length; i++) byId[all[i].id] = all[i];
      const out = [];
      for (let j = 0; j < reviewIds.length; j++) {
        if (byId[reviewIds[j]]) out.push(byId[reviewIds[j]]);
      }
      return out;
    }

    function resetTodayProgress() {
      const p = getProgressSafe();
      const allIds = Array.from(new Set(p.masteredIds.concat(p.reviewIds)));
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.markCard === 'function') {
        for (let i = 0; i < allIds.length; i++) {
          root.SQX_NATIVE_DATA.markCard(allIds[i], 'undo');
        }
      }
      if (state.handles.today && typeof state.handles.today.resetSession === 'function') {
        state.handles.today.resetSession();
      }
      state.resetArmed = false;
      if (state.resetArmTimer) clearTimeout(state.resetArmTimer);
      haptic('pluck');
      syncHeaderAndBadges();
      renderMePane();
      showToast('已重置今日练习进度');
    }

    function syncThemeControlInMe(themeOverride) {
      if (!state.mountedTabs.me) return;
      const curTheme = themeOverride || getThemeSafe();
      const isDark = curTheme === 'dark';
      const seg = panes.me.querySelector('.sqx-m-theme-seg');
      if (seg) {
        seg.querySelectorAll('.sqx-m-theme-opt').forEach(function (btn) {
          const on = btn.getAttribute('data-theme-opt') === curTheme;
          btn.classList.toggle('is-active', on);
          btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        if (state.themeSlider && typeof state.themeSlider.update === 'function') {
          state.themeSlider.update(false);
        } else {
          const pill = seg.querySelector('.sqx-m-theme-pill');
          if (pill) {
            pill.style.transform = 'translate3d(' + (isDark ? '100%' : '0%') + ', 0, 0)';
          }
        }
      }
      const avatarWrap = panes.me.querySelector('.sqx-m-avatar-wrap');
      if (avatarWrap) {
        const tier = calcTierFromProgress(getProgressSafe());
        avatarWrap.innerHTML = renderAvatarSafe(tier, curTheme);
      }
    }

    function renderMePane() {
      if (state.themeSlider) {
        safeDestroyHandle(state.themeSlider);
        state.themeSlider = null;
      }
      state.mountedTabs.me = true;
      const progress = getProgressSafe();
      const tier = calcTierFromProgress(progress);
      const soundOn = getSoundEnabledSafe();
      const curTheme = getThemeSafe();
      const isDark = curTheme === 'dark';
      const counts = getOfflineCounts();
      const reviewCards = getReviewCardsResolved(progress.reviewIds);

      const focusRatio = Math.min(1, progress.todayDone / DAILY_GOAL);
      const focusR = 21;
      const focusCirc = 2 * Math.PI * focusR;
      const focusOffset = focusCirc * (1 - focusRatio);

      const reviewRowsHtml = reviewCards.length > 0
        ? reviewCards.map(function (c) {
            const hex = c.companyHex || '#0071e3';
            return (
              '<button type="button" class="sqx-m-review-row" data-jump-card="' + esc(c.id) + '">' +
                '<span class="sqx-m-review-bar" style="background:' + esc(hex) + '"></span>' +
                '<span class="sqx-m-review-main">' +
                  '<span class="sqx-m-review-title">' + esc(c.title) + '</span>' +
                  '<span class="sqx-m-review-meta">' + esc(c.badge || '待巩固') + ' · ' + esc(c.sourceLabel || '三七弦知识库') + '</span>' +
                '</span>' +
                '<span class="sqx-m-review-go" aria-hidden="true">' +
                  '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' +
                    '<path d="m6 3.5 4.5 4.5L6 12.5"/>' +
                  '</svg>' +
                '</span>' +
              '</button>'
            );
          }).join('')
        : '<div class="sqx-m-review-empty">暂无待复盘卡片 · 在「今日」左滑任意卡片即可收入此处</div>';

      panes.me.innerHTML =
        '<div class="sqx-m-me">' +
          /* 身份与每日专注圆环卡 */
          '<section class="sqx-m-me-hero">' +
            '<div class="sqx-m-me-top">' +
              '<div class="sqx-m-avatar-wrap">' + renderAvatarSafe(tier, curTheme) + '</div>' +
              '<div class="sqx-m-me-ident">' +
                '<div class="sqx-m-me-name">三七弦学习者</div>' +
                '<div class="sqx-m-me-tier">' + renderTierLabelSafe(tier) + '</div>' +
                '<div class="sqx-m-me-sub">离线深研模式 · 本地实时同步</div>' +
              '</div>' +
              '<div class="sqx-m-focus-ring-wrap" title="今日专注圆环">' +
                '<svg class="sqx-m-focus-ring" viewBox="0 0 54 54" width="54" height="54" aria-hidden="true">' +
                  '<circle class="sqx-m-focus-track" cx="27" cy="27" r="' + focusR + '"/>' +
                  '<circle class="sqx-m-focus-fill' + (focusRatio >= 1 ? ' is-full' : '') + '" cx="27" cy="27" r="' + focusR + '" ' +
                    'stroke-dasharray="' + focusCirc.toFixed(2) + '" ' +
                    'stroke-dashoffset="' + focusOffset.toFixed(2) + '"/>' +
                '</svg>' +
                '<span class="sqx-m-focus-val font-num">' + progress.todayDone + '/' + DAILY_GOAL + '</span>' +
              '</div>' +
            '</div>' +
            '<div class="sqx-m-me-metrics font-num">' +
              '<div class="sqx-m-me-metric">' +
                '<strong class="is-green">' + progress.masteredIds.length + '</strong>' +
                '<span>已吃透</span>' +
              '</div>' +
              '<div class="sqx-m-me-metric">' +
                '<strong class="is-amber">' + progress.reviewIds.length + '</strong>' +
                '<span>待复盘</span>' +
              '</div>' +
              '<div class="sqx-m-me-metric">' +
                '<strong>' + (progress.streakDays || 1) + '</strong>' +
                '<span>连续天数</span>' +
              '</div>' +
            '</div>' +
          '</section>' +

          /* 交互式待复盘清单抽屉 */
          '<section class="sqx-m-card-group">' +
            '<button type="button" class="sqx-m-drawer-head" data-me-action="toggle-review-drawer" aria-expanded="' + (state.reviewDrawerOpen ? 'true' : 'false') + '">' +
              '<span class="sqx-m-drawer-title">' +
                '<span>待复盘清单</span>' +
                '<span class="sqx-m-count-badge font-num' + (reviewCards.length > 0 ? ' has-items' : '') + '">' + reviewCards.length + '</span>' +
              '</span>' +
              '<svg class="sqx-m-chevron' + (state.reviewDrawerOpen ? ' is-open' : '') + '" viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                '<path d="m4 6 4 4 4-4"/>' +
              '</svg>' +
            '</button>' +
            '<div class="sqx-m-drawer-body' + (state.reviewDrawerOpen ? ' is-open' : '') + '">' +
              '<div class="sqx-m-review-list">' + reviewRowsHtml + '</div>' +
            '</div>' +
          '</section>' +

          /* iOS 外观、触控偏好与控制组 */
          '<section class="sqx-m-card-group">' +
            '<div class="sqx-m-setting-row">' +
              '<div class="sqx-m-setting-info">' +
                '<div class="sqx-m-setting-title">外观模式</div>' +
                '<div class="sqx-m-setting-desc">浅色光学纸面或黑曜石暗场，与双端无缝同步</div>' +
              '</div>' +
              '<div class="sqx-m-theme-seg" role="group" aria-label="外观模式切换">' +
                '<div class="sqx-m-theme-pill" aria-hidden="true"></div>' +
                '<button type="button" class="sqx-m-theme-opt' + (!isDark ? ' is-active' : '') + '" data-theme-opt="light" aria-pressed="' + (!isDark ? 'true' : 'false') + '">' +
                  '<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">' +
                    '<circle cx="8" cy="8" r="2.8"/><path d="M8 2v1.3M8 12.7V14M2 8h1.3M12.7 8H14M3.8 3.8l.9.9M11.3 11.3l.9.9M12.2 3.8l-.9.9M4.7 11.3l-.9.9"/>' +
                  '</svg>' +
                  '<span>浅色</span>' +
                '</button>' +
                '<button type="button" class="sqx-m-theme-opt' + (isDark ? ' is-active' : '') + '" data-theme-opt="dark" aria-pressed="' + (isDark ? 'true' : 'false') + '">' +
                  '<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                    '<path d="M12.6 9.8A4.8 4.8 0 0 1 6.2 3.4a5 5 0 1 0 6.4 6.4Z"/>' +
                  '</svg>' +
                  '<span>暗场</span>' +
                '</button>' +
              '</div>' +
            '</div>' +
            '<div class="sqx-m-setting-row">' +
              '<div class="sqx-m-setting-info">' +
                '<div class="sqx-m-setting-title">触控丝弦微响</div>' +
                '<div class="sqx-m-setting-desc">滑卡、翻面与刻度吸附时播放克制拨弦提示音</div>' +
              '</div>' +
              '<button type="button" class="sqx-m-switch' + (soundOn ? ' is-on' : '') + '" role="switch" aria-checked="' + (soundOn ? 'true' : 'false') + '" data-me-action="toggle-sound" aria-label="切换触控丝弦微响">' +
                '<span class="sqx-m-switch-thumb"></span>' +
              '</button>' +
            '</div>' +
            '<div class="sqx-m-setting-row">' +
              '<div class="sqx-m-setting-info">' +
                '<div class="sqx-m-setting-title">重置今日练习进度</div>' +
                '<div class="sqx-m-setting-desc">清空当前已吃透与待复盘记录，重新刷卡练习</div>' +
              '</div>' +
              '<button type="button" class="sqx-m-reset-btn' + (state.resetArmed ? ' is-armed' : '') + '" data-me-action="reset-progress">' +
                (state.resetArmed ? '确认重置' : '重置') +
              '</button>' +
            '</div>' +
          '</section>' +

          /* 离线数据包摘要 */
          '<section class="sqx-m-bundle-card">' +
            '<span class="sqx-m-bundle-dot" aria-hidden="true"></span>' +
            '<span class="sqx-m-bundle-text font-num">本地离线数据 · ' + counts.models + ' 模型 · ' + counts.interviews + ' 面经 · ' + counts.operators + ' 算子</span>' +
          '</section>' +
        '</div>';

      // 接入外观分段弹簧滑移指示器
      const themeSegEl = panes.me.querySelector('.sqx-m-theme-seg');
      if (themeSegEl) {
        if (root.SQX_SPRING && typeof root.SQX_SPRING.attachSlidingIndicator === 'function') {
          try {
            state.themeSlider = root.SQX_SPRING.attachSlidingIndicator(themeSegEl, '.sqx-m-theme-opt', 'sqx-m-theme-pill');
          } catch (_) {
            state.themeSlider = null;
          }
        }
        if (!state.themeSlider) {
          const pill = themeSegEl.querySelector('.sqx-m-theme-pill');
          if (pill) {
            pill.classList.add('is-css-fallback');
            pill.style.transform = 'translate3d(' + (isDark ? '100%' : '0%') + ', 0, 0)';
          }
        }
        themeSegEl.addEventListener('click', function (e) {
          const btn = e.target.closest('.sqx-m-theme-opt');
          if (!btn) return;
          const nextMode = btn.getAttribute('data-theme-opt') === 'dark' ? 'dark' : 'light';
          if (nextMode === getThemeSafe()) return;
          haptic('tick');
          setThemeSafe(nextMode);
          syncThemeControlInMe(nextMode);
          showToast(nextMode === 'dark' ? '已切换至黑曜石暗场' : '已切换至浅色光学');
        });
      }

      // 绑定「我的」交互
      const toggleDrawerBtn = panes.me.querySelector('[data-me-action="toggle-review-drawer"]');
      if (toggleDrawerBtn) {
        toggleDrawerBtn.addEventListener('click', function () {
          haptic('tick');
          state.reviewDrawerOpen = !state.reviewDrawerOpen;
          const body = panes.me.querySelector('.sqx-m-drawer-body');
          const chev = panes.me.querySelector('.sqx-m-chevron');
          toggleDrawerBtn.setAttribute('aria-expanded', state.reviewDrawerOpen ? 'true' : 'false');
          if (body) body.classList.toggle('is-open', state.reviewDrawerOpen);
          if (chev) chev.classList.toggle('is-open', state.reviewDrawerOpen);
        });
      }

      panes.me.querySelectorAll('[data-jump-card]').forEach(function (row) {
        row.addEventListener('click', function () {
          const cid = row.getAttribute('data-jump-card');
          if (!cid) return;
          haptic('pluck');
          switchTab('today');
          if (state.handles.today && typeof state.handles.today.focusCard === 'function') {
            state.handles.today.focusCard(cid, { reviewMode: true });
          }
          showToast('已进入复盘专场');
        });
      });

      const soundBtn = panes.me.querySelector('[data-me-action="toggle-sound"]');
      if (soundBtn) {
        soundBtn.addEventListener('click', function () {
          const next = !getSoundEnabledSafe();
          setSoundEnabledSafe(next);
          soundBtn.classList.toggle('is-on', next);
          soundBtn.setAttribute('aria-checked', next ? 'true' : 'false');
          if (next) haptic('pluck');
          showToast(next ? '已开启触控丝弦微响' : '已静音');
        });
      }

      const resetBtn = panes.me.querySelector('[data-me-action="reset-progress"]');
      if (resetBtn) {
        resetBtn.addEventListener('click', function () {
          if (!state.resetArmed) {
            state.resetArmed = true;
            resetBtn.classList.add('is-armed');
            resetBtn.textContent = '确认重置';
            haptic('tick');
            if (state.resetArmTimer) clearTimeout(state.resetArmTimer);
            state.resetArmTimer = setTimeout(function () {
              state.resetArmed = false;
              if (resetBtn.isConnected) {
                resetBtn.classList.remove('is-armed');
                resetBtn.textContent = '重置';
              }
            }, 3500);
          } else {
            resetTodayProgress();
          }
        });
      }
    }

    function switchTab(nextKey, params) {
      const targetTab = TABS.find(function (t) { return t.key === nextKey; });
      if (!targetTab) return;
      const p = params || {};

      const prevKey = state.activeTab;
      const prevIdx = TABS.findIndex(function (t) { return t.key === prevKey; });
      const nextIdx = TABS.findIndex(function (t) { return t.key === nextKey; });
      const changed = prevKey !== nextKey;

      state.activeTab = nextKey;

      if (changed) {
        const dirClass = nextIdx > prevIdx ? 'is-enter-right' : 'is-enter-left';
        Object.keys(panes).forEach(function (k) {
          const el = panes[k];
          el.classList.remove('is-active', 'is-enter-right', 'is-enter-left');
          if (k === nextKey) {
            el.classList.add('is-active', dirClass);
          }
        });

        // 顶栏标题平滑刷新
        if (titleEl) {
          titleEl.classList.remove('is-title-pop');
          void titleEl.offsetWidth;
          titleEl.textContent = targetTab.title;
          titleEl.classList.add('is-title-pop');
        }

        tabBtns.forEach(function (b) {
          const on = b.getAttribute('data-tab') === nextKey;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        positionTabIndicator(false);
      }

      // 先切换可见性保证真实几何尺寸非零，再按需挂载对应模块
      if (nextKey === 'today') mountTodayPane();
      else if (nextKey === 'atlas') mountAtlasPane();
      else if (nextKey === 'lab') mountLabPane(p.modelKey);
      else if (nextKey === 'me') renderMePane();
    }

    /* Spotlight 下滑快搜面板逻辑 */
    function renderSpotlightResults(query) {
      const q = String(query || '').trim();
      if (spotlightClear) spotlightClear.hidden = q.length === 0;

      if (!q) {
        spotlightBody.innerHTML =
          '<div class="sqx-m-spot-section">' +
            '<div class="sqx-m-spot-heading">常用直达关键词</div>' +
            '<div class="sqx-m-spot-chips">' +
              SPOTLIGHT_QUICK_CHIPS.map(function (chip) {
                return '<button type="button" class="sqx-m-spot-chip" data-spot-chip="' + esc(chip) + '">' + esc(chip) + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +
          '<div class="sqx-m-spot-hint">输入模型名、注意力机制（如 MLA / GQA）、算子或面经关键词即可瞬间跳转。</div>';

        spotlightBody.querySelectorAll('[data-spot-chip]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            haptic('tick');
            const kw = btn.getAttribute('data-spot-chip') || '';
            spotlightInput.value = kw;
            renderSpotlightResults(kw);
            spotlightInput.focus();
          });
        });
        return;
      }

      let results = [];
      try {
        if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.searchAll === 'function') {
          results = root.SQX_NATIVE_DATA.searchAll(q) || [];
        }
      } catch (_) {}

      if (results.length === 0) {
        spotlightBody.innerHTML =
          '<div class="sqx-m-spot-empty">未找到与「' + esc(q) + '」匹配的离线条目</div>';
        return;
      }

      spotlightBody.innerHTML =
        '<div class="sqx-m-spot-list">' +
          results.map(function (item, idx) {
            const typeLbl = SEARCH_TYPE_LABEL[item.type] || '条目';
            const dotHex = item.hex || '#0071e3';
            return (
              '<button type="button" class="sqx-m-spot-row" data-spot-idx="' + idx + '">' +
                '<span class="sqx-m-spot-dot" style="background:' + esc(dotHex) + '"></span>' +
                '<span class="sqx-m-spot-main">' +
                  '<span class="sqx-m-spot-title">' + esc(item.title) + '</span>' +
                  (item.subtitle ? '<span class="sqx-m-spot-sub">' + esc(item.subtitle) + '</span>' : '') +
                '</span>' +
                '<span class="sqx-m-spot-right">' +
                  (item.meta ? '<span class="sqx-m-spot-meta font-mono">' + esc(item.meta) + '</span>' : '') +
                  '<span class="sqx-m-spot-type">' + esc(typeLbl) + '</span>' +
                '</span>' +
              '</button>'
            );
          }).join('') +
        '</div>';

      spotlightBody.querySelectorAll('[data-spot-idx]').forEach(function (row) {
        row.addEventListener('click', function () {
          const idx = Number(row.getAttribute('data-spot-idx'));
          const item = results[idx];
          if (!item) return;
          handleSpotlightSelect(item);
        });
      });
    }

    function handleSpotlightSelect(item) {
      haptic('pluck');
      closeSearch();
      const t = item.type;
      if (t === 'model') {
        const modelKey = (item.payload && item.payload.key) || item.id;
        switchTab('lab', { modelKey: modelKey });
        showToast('已载入 ' + item.title + ' 实验台');
      } else if (t === 'operator' || t === 'interview') {
        switchTab('today');
        // 尝试精准定位该卡；若不在卡片池中则切到对应分类
        let matchedId = null;
        try {
          if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getDeckCards === 'function') {
            const allCards = root.SQX_NATIVE_DATA.getDeckCards('all') || [];
            const found = allCards.find(function (c) {
              return c.id === item.id || (item.title && c.title && c.title.indexOf(item.title) !== -1);
            });
            if (found) matchedId = found.id;
          }
        } catch (_) {}
        if (state.handles.today) {
          if (matchedId && typeof state.handles.today.focusCard === 'function') {
            state.handles.today.focusCard(matchedId);
          } else if (typeof state.handles.today.setCategory === 'function') {
            state.handles.today.setCategory(t === 'operator' ? 'operator' : 'interview', { silent: true });
          }
        }
        showToast('已跳转至「' + item.title + '」');
      } else if (t === 'benchmark') {
        switchTab('atlas');
        showToast('已打开架构展廊');
      } else {
        const dest = (item.payload && item.payload.tab) || 'today';
        switchTab(TABS.some(function (x) { return x.key === dest; }) ? dest : 'today');
      }
    }

    function openSearch() {
      if (state.searchOpen) return;
      state.searchOpen = true;
      haptic('tick');
      shellEl.classList.add('is-spotlight-open');
      spotlightEl.classList.add('is-open');
      spotlightEl.setAttribute('aria-hidden', 'false');
      renderSpotlightResults(spotlightInput.value);
      setTimeout(function () {
        if (state.searchOpen && spotlightInput) spotlightInput.focus();
      }, 90);
    }

    function closeSearch() {
      if (!state.searchOpen) return;
      state.searchOpen = false;
      shellEl.classList.remove('is-spotlight-open');
      spotlightEl.classList.remove('is-open');
      spotlightEl.setAttribute('aria-hidden', 'true');
      if (spotlightInput) spotlightInput.blur();
    }

    // 绑定顶栏事件
    shellEl.querySelector('[data-header-action="search"]').addEventListener('click', openSearch);
    shellEl.querySelector('[data-header-action="me"]').addEventListener('click', function () {
      haptic('tick');
      switchTab('me');
    });

    // 绑定底部四栏导航事件
    tabbarEl.addEventListener('click', function (e) {
      const btn = e.target.closest('.sqx-m-tab');
      if (!btn) return;
      const key = btn.getAttribute('data-tab');
      if (!key) return;
      if (key !== state.activeTab) haptic('tick');
      switchTab(key);
    });

    // 绑定 Spotlight 交互
    spotlightEl.querySelectorAll('[data-spotlight-close]').forEach(function (el) {
      el.addEventListener('click', closeSearch);
    });
    spotlightInput.addEventListener('input', function () {
      renderSpotlightResults(spotlightInput.value);
    });
    spotlightClear.addEventListener('click', function () {
      spotlightInput.value = '';
      renderSpotlightResults('');
      spotlightInput.focus();
    });

    function onKeyDown(e) {
      if (e.key === 'Escape' && state.searchOpen) {
        e.preventDefault();
        closeSearch();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (state.searchOpen) closeSearch();
        else openSearch();
      }
    }
    root.addEventListener('keydown', onKeyDown);

    function onGlobalProgress() {
      syncHeaderAndBadges();
      if (state.mountedTabs.me) renderMePane();
    }
    root.addEventListener('sqx-native-progress', onGlobalProgress);

    function onGlobalTheme(e) {
      const nextTheme = e && e.detail && e.detail.theme ? e.detail.theme : getThemeSafe();
      syncThemeControlInMe(nextTheme);
    }
    root.addEventListener('sqx-native-theme', onGlobalTheme);

    // 初始挂载今日三弦与状态同步
    mountTodayPane();
    syncHeaderAndBadges();
    requestAnimationFrame(function () { positionTabIndicator(true); });

    function destroy() {
      root.removeEventListener('keydown', onKeyDown);
      root.removeEventListener('sqx-native-progress', onGlobalProgress);
      root.removeEventListener('sqx-native-theme', onGlobalTheme);
      if (state.themeSlider) {
        safeDestroyHandle(state.themeSlider);
        state.themeSlider = null;
      }
      if (tabSlider && typeof tabSlider.destroy === 'function') {
        try { tabSlider.destroy(); } catch (_) {}
        tabSlider = null;
      }
      if (state.resetArmTimer) clearTimeout(state.resetArmTimer);
      if (state.toastTimer) clearTimeout(state.toastTimer);
      Object.keys(state.handles).forEach(function (k) {
        safeDestroyHandle(state.handles[k]);
      });
      containerEl._sqxMobileDestroy = null;
    }
    containerEl._sqxMobileDestroy = destroy;

    return {
      switchTab: switchTab,
      openSearch: openSearch,
      closeSearch: closeSearch,
      destroy: destroy,
    };
  }

  root.SQX_MOBILE_APP = {
    mount: mount,
  };
})(window);
