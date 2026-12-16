/* ============================================================================
   三七弦 · 原生双端四角色轻丝光切角引擎 (role-ceremony.js) v1.0 Liquid Glass
   契约：window.SQX_NATIVE_ROLE_CEREMONY = { play, isPlaying, ROLES }
   原则：适配 Apple Liquid Glass 浅/暗双主题与方案 A+ 双色丝弦徽标；
        纯原生 IIFE、零外部依赖、纯 GPU 合成、尊重默认静音开关与减动效偏好。
   ============================================================================ */
(function (global) {
  'use strict';

  var OVERLAY_ID = 'sqx-nrc-overlay';
  var EVENT_NAME = 'sqx-native-role-ceremony';

  var ROLES = {
    beginner: {
      id: 'beginner',
      no: '01',
      label: '零基础入门',
      short: '十关主线',
      sub: '十关无公式交互主线 · 跳过底层矩阵与算子实现',
      accent: '#139271',
      accentDark: '#34d399',
      accentRgb: '19, 146, 113',
      accentDarkRgb: '52, 211, 153',
      freq: 392
    },
    engineer: {
      id: 'engineer',
      no: '02',
      label: '应用与系统工程',
      short: '系统工程',
      sub: '显存估算、vLLM、RAG 与 6 案生产排障',
      accent: '#3961df',
      accentDark: '#7ca0ff',
      accentRgb: '57, 97, 223',
      accentDarkRgb: '124, 160, 255',
      freq: 440
    },
    researcher: {
      id: 'researcher',
      no: '03',
      label: '算法深研与架构',
      short: '算法深研',
      sub: '18 题算子手撕、154 架构深解与前沿论文谱系',
      accent: '#7048d6',
      accentDark: '#ae8eff',
      accentRgb: '112, 72, 214',
      accentDarkRgb: '174, 142, 255',
      freq: 493.88
    },
    product: {
      id: 'product',
      no: '04',
      label: 'AI 产品与决策',
      short: '产品决策',
      sub: '312 模型评测口径、七厂 49 章演进史与成本账',
      accent: '#d4881a',
      accentDark: '#f3b652',
      accentRgb: '212, 136, 26',
      accentDarkRgb: '243, 182, 82',
      freq: 523.25
    }
  };

  var activeSession = null;
  var sessionSeq = 0;

  function esc(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function resolveRole(roleId) {
    var raw = roleId && typeof roleId === 'object' ? roleId.id : roleId;
    var key = String(raw || '').trim().toLowerCase();
    return ROLES[key] || ROLES.beginner;
  }

  function prefersReducedMotion() {
    try {
      return typeof global.matchMedia === 'function' &&
        global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (_err) {
      return false;
    }
  }

  function triggerHaptics() {
    try {
      var haptics = global.SQX_HAPTICS;
      if (!haptics) return;
      if (typeof haptics.pluck === 'function') {
        haptics.pluck();
      } else if (typeof haptics.tick === 'function') {
        haptics.tick();
      }
    } catch (_err) {
      // Safe no-op when haptics subsystem is unavailable.
    }
  }

  function dispatchCeremonyEvent(roleId, isSwitch) {
    try {
      if (typeof global.dispatchEvent === 'function' && typeof global.CustomEvent === 'function') {
        global.dispatchEvent(new global.CustomEvent(EVENT_NAME, {
          detail: {
            roleId: roleId,
            isSwitch: Boolean(isSwitch)
          }
        }));
      }
    } catch (_err) {
      // Ignore non-DOM or restricted event environments.
    }
  }

  function buildEmblemSvg() {
    return (
      '<svg class="sqx-nrc-emblem" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<defs>' +
          '<clipPath id="sqx-nrc-emblem-clip">' +
            '<rect x="3.3" y="3.3" width="17.4" height="17.4" rx="4.4"/>' +
          '</clipPath>' +
        '</defs>' +
        '<g clip-path="url(#sqx-nrc-emblem-clip)">' +
          '<path stroke-width="1.85" d="M4.8 2.8 Q8.8 11.4 10.6 21.2"/>' +
          '<path stroke-width="1.5" opacity="0.88" d="M8.6 2.6 Q11.8 11.2 13.5 21.2"/>' +
          '<path class="sqx-silk-stroke" stroke-width="1.45" d="M17.2 2.6 Q12.0 11.0 9.8 21.2"/>' +
          '<path class="sqx-silk-stroke" stroke-width="1.15" opacity="0.86" d="M19.8 5.2 Q14.4 12.2 12.4 21.2"/>' +
          '<path class="sqx-silk-stroke" stroke-width="0.95" opacity="0.68" d="M21.4 9.2 Q16.8 14.4 15.2 21.2"/>' +
        '</g>' +
        '<rect class="sqx-nrc-emblem-frame" x="2.5" y="2.5" width="19" height="19" rx="5.2" stroke-width="1.45"/>' +
      '</svg>'
    );
  }

  function isPlaying() {
    return Boolean(activeSession);
  }

  function play(roleId, opts) {
    var role = resolveRole(roleId);
    var cfg = opts && typeof opts === 'object' ? opts : {};
    var isSwitch = Boolean(cfg.isSwitch);
    var onMidpoint = typeof cfg.onMidpoint === 'function' ? cfg.onMidpoint : null;
    var onDone = typeof cfg.onDone === 'function' ? cfg.onDone : null;

    // Safely settle any in-flight ceremony before starting the next one.
    if (activeSession && typeof activeSession.finish === 'function') {
      activeSession.finish(true);
    }

    triggerHaptics();
    dispatchCeremonyEvent(role.id, isSwitch);

    var doc = global.document;
    if (!doc || !doc.body || typeof doc.createElement !== 'function') {
      if (onMidpoint) {
        try {
          onMidpoint();
        } catch (_err) {
          // Isolate caller callback errors.
        }
      }
      if (onDone) {
        try {
          onDone({ aborted: false, roleId: role.id });
        } catch (_err) {
          // Isolate caller callback errors.
        }
      }
      return;
    }

    var stray = doc.getElementById(OVERLAY_ID);
    if (stray && stray.parentNode) {
      stray.parentNode.removeChild(stray);
    }

    var reduced = prefersReducedMotion();
    var durationMs = reduced ? 190 : 540;
    var midpointMs = reduced ? 95 : 235;
    var leaveAtMs = reduced ? 120 : 360;
    var token = ++sessionSeq;

    var overlay = doc.createElement('div');
    overlay.id = OVERLAY_ID;
    overlay.className = 'sqx-nrc-overlay sqx-nrc-overlay--' + role.id + (reduced ? ' is-reduced' : '');
    overlay.setAttribute('role', 'status');
    overlay.setAttribute('aria-live', 'polite');
    overlay.setAttribute('aria-label', role.label + ' · ' + role.short);
    overlay.setAttribute('data-role-id', role.id);
    overlay.style.setProperty('--nrc-accent', role.accent);
    overlay.style.setProperty('--nrc-accent-dark', role.accentDark);
    overlay.style.setProperty('--nrc-rgb', role.accentRgb);
    overlay.style.setProperty('--nrc-rgb-dark', role.accentDarkRgb);

    var actionText = isSwitch ? '视角切换' : '已定视角';
    overlay.innerHTML =
      '<div class="sqx-nrc-beam" aria-hidden="true"></div>' +
      '<div class="sqx-nrc-top-silk" aria-hidden="true"></div>' +
      '<div class="sqx-nrc-stage">' +
        '<div class="sqx-nrc-stamp">' +
          buildEmblemSvg() +
          '<span class="sqx-nrc-kicker font-num"><i class="sqx-nrc-dot" aria-hidden="true"></i>' + esc(role.no) + ' · ' + esc(actionText) + '</span>' +
          '<h2 class="sqx-nrc-title">' + esc(role.label) + '</h2>' +
          '<span class="sqx-nrc-rule" aria-hidden="true"></span>' +
          '<p class="sqx-nrc-sub">' + esc(role.sub) + '</p>' +
        '</div>' +
      '</div>';

    doc.body.appendChild(overlay);

    // Flush initial style state before toggling active transition class.
    void overlay.offsetWidth;
    overlay.classList.add('is-active');

    var midpointFired = false;
    var finished = false;
    var midTimer = null;
    var leaveTimer = null;
    var doneTimer = null;

    function runMidpointOnce() {
      if (midpointFired) return;
      midpointFired = true;
      if (onMidpoint) {
        try {
          onMidpoint();
        } catch (_err) {
          // Isolate caller callback errors.
        }
      }
    }

    function onKeyDown(e) {
      if (e && (e.key === 'Escape' || e.key === 'Esc' || e.keyCode === 27)) {
        if (typeof e.preventDefault === 'function') e.preventDefault();
        if (typeof e.stopPropagation === 'function') e.stopPropagation();
        finish(false);
      }
    }

    function onClick() {
      finish(false);
    }

    function finish(isAborted) {
      if (finished) return;
      finished = true;

      if (midTimer !== null) {
        clearTimeout(midTimer);
        midTimer = null;
      }
      if (leaveTimer !== null) {
        clearTimeout(leaveTimer);
        leaveTimer = null;
      }
      if (doneTimer !== null) {
        clearTimeout(doneTimer);
        doneTimer = null;
      }

      if (typeof global.removeEventListener === 'function') {
        global.removeEventListener('keydown', onKeyDown, true);
      }
      overlay.removeEventListener('click', onClick);

      if (overlay.parentNode) {
        overlay.parentNode.removeChild(overlay);
      }

      if (activeSession && activeSession.token === token) {
        activeSession = null;
      }

      runMidpointOnce();

      if (onDone) {
        try {
          onDone({ aborted: Boolean(isAborted), roleId: role.id });
        } catch (_err) {
          // Isolate caller callback errors.
        }
      }
    }

    activeSession = {
      token: token,
      roleId: role.id,
      finish: finish
    };

    if (typeof global.addEventListener === 'function') {
      global.addEventListener('keydown', onKeyDown, true);
    }
    overlay.addEventListener('click', onClick);

    midTimer = setTimeout(function () {
      midTimer = null;
      if (!finished) {
        runMidpointOnce();
      }
    }, midpointMs);

    leaveTimer = setTimeout(function () {
      leaveTimer = null;
      if (!finished) {
        overlay.classList.add('is-leaving');
      }
    }, leaveAtMs);

    doneTimer = setTimeout(function () {
      doneTimer = null;
      finish(false);
    }, durationMs);
  }

  global.SQX_NATIVE_ROLE_CEREMONY = {
    play: play,
    isPlaying: isPlaying,
    ROLES: ROLES
  };
})(typeof window !== 'undefined' ? window : globalThis);
