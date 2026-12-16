/* ============================================================================
   三七弦 · 原生双端触觉与克制丝弦微音效引擎 (haptics-audio.js) v2.2 Editorial Craft
   契约：window.SQX_HAPTICS / window.SQX_THEME
   原则：默认静音关闭（opt-in，持久化于 sqx_native_sfx）；开启后仅在用户手势内
        合成极克制阻尼丝弦/机械刻度微响（增益严格 ≤ 0.055），零外链音频、零持续背景音乐。
   ============================================================================ */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'sqx_native_sfx';
  var audioCtx = null;
  var soundEnabled = false;
  var lastTickAt = 0;
  var lastTapPluckAt = 0;
  var lastVibrateAt = 0;

  function safeGetStorage(key) {
    try {
      if (typeof global.localStorage !== 'undefined' && global.localStorage) {
        return global.localStorage.getItem(key);
      }
    } catch (_err) {
      // Ignore restricted storage environments.
    }
    return null;
  }

  function safeSetStorage(key, val) {
    try {
      if (typeof global.localStorage !== 'undefined' && global.localStorage) {
        global.localStorage.setItem(key, val);
      }
    } catch (_err) {
      // Ignore quota or privacy-mode storage errors.
    }
  }

  // Hydrate opt-in sound preference (strictly default OFF).
  soundEnabled = safeGetStorage(STORAGE_KEY) === '1';

  function nowMs() {
    if (typeof global.performance !== 'undefined' && typeof global.performance.now === 'function') {
      return global.performance.now();
    }
    return Date.now();
  }

  function vibrate(pattern) {
    var t = nowMs();
    if (t - lastVibrateAt < 24) return;
    lastVibrateAt = t;
    try {
      if (typeof global.navigator !== 'undefined' && typeof global.navigator.vibrate === 'function') {
        global.navigator.vibrate(pattern);
      }
    } catch (_err) {
      // Ignore platforms blocking navigator.vibrate.
    }
  }

  function ensureAudioContext() {
    if (!soundEnabled) return null;
    var Ctor = global.AudioContext || global.webkitAudioContext;
    if (typeof Ctor !== 'function') return null;
    try {
      if (!audioCtx) {
        audioCtx = new Ctor();
      }
      if (audioCtx.state === 'suspended' && typeof audioCtx.resume === 'function') {
        var res = audioCtx.resume();
        if (res && typeof res.catch === 'function') {
          res.catch(function () {});
        }
      }
      return audioCtx;
    } catch (_err) {
      return null;
    }
  }

  /**
   * Synthesize a single short damped acoustic micro-burst (strictly 18-60ms).
   */
  function playBurst(opts) {
    if (!soundEnabled) return;
    var ctx = ensureAudioContext();
    if (!ctx) return;

    var durMs = Math.max(18, Math.min(60, opts.durMs || 32));
    var durSec = durMs / 1000;
    var delaySec = Math.max(0, (opts.delayMs || 0) / 1000);
    var peakGain = Math.max(0.005, Math.min(0.08, opts.gain || 0.045));
    var startFreq = Math.max(120, opts.freq || 528);
    var endFreq = Math.max(100, opts.endFreq || startFreq);
    var cutoffHz = opts.cutoffHz || 2800;

    try {
      var t0 = ctx.currentTime + delaySec;
      var attackSec = Math.min(0.003, durSec * 0.14);
      var tEnd = t0 + durSec;

      var filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(cutoffHz, t0);
      filter.frequency.exponentialRampToValueAtTime(Math.max(420, cutoffHz * 0.45), tEnd);
      filter.Q.setValueAtTime(opts.q || 1.2, t0);

      var env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(peakGain, t0 + attackSec);
      env.gain.exponentialRampToValueAtTime(0.0001, tEnd);

      var osc = ctx.createOscillator();
      osc.type = opts.type || 'triangle';
      osc.frequency.setValueAtTime(startFreq, t0);
      if (endFreq !== startFreq) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, tEnd);
      }

      osc.connect(filter);
      filter.connect(env);
      env.connect(ctx.destination);

      var overtoneOsc = null;
      var overtoneGain = null;
      if (opts.harmonicRatio && opts.harmonicGain) {
        overtoneOsc = ctx.createOscillator();
        overtoneOsc.type = 'sine';
        overtoneOsc.frequency.setValueAtTime(startFreq * opts.harmonicRatio, t0);
        if (endFreq !== startFreq) {
          overtoneOsc.frequency.exponentialRampToValueAtTime(endFreq * opts.harmonicRatio, tEnd);
        }
        overtoneGain = ctx.createGain();
        overtoneGain.gain.setValueAtTime(opts.harmonicGain, t0);
        overtoneGain.gain.exponentialRampToValueAtTime(0.0001, tEnd);
        overtoneOsc.connect(overtoneGain);
        overtoneGain.connect(filter);
        overtoneOsc.start(t0);
        overtoneOsc.stop(tEnd + 0.004);
      }

      osc.onended = function () {
        try {
          osc.disconnect();
          if (overtoneOsc) overtoneOsc.disconnect();
          if (overtoneGain) overtoneGain.disconnect();
          filter.disconnect();
          env.disconnect();
        } catch (_e) {
          // Safe cleanup.
        }
      };

      osc.start(t0);
      osc.stop(tEnd + 0.004);
    } catch (_err) {
      // Never throw on audio subsystem edge cases.
    }
  }

  function isSoundEnabled() {
    return soundEnabled;
  }

  function setSoundEnabled(bool) {
    soundEnabled = Boolean(bool);
    safeSetStorage(STORAGE_KEY, soundEnabled ? '1' : '0');
    if (soundEnabled) {
      ensureAudioContext();
    }
    try {
      if (typeof global.dispatchEvent === 'function' && typeof global.CustomEvent === 'function') {
        global.dispatchEvent(new global.CustomEvent('sqx-haptics-change', {
          detail: { enabled: soundEnabled }
        }));
      }
    } catch (_err) {
      // Ignore non-DOM environments.
    }
    return soundEnabled;
  }

  // Ruler scrubber mechanical detent tick (18ms).
  function tick() {
    var t = nowMs();
    if (t - lastTickAt < 22) return;
    lastTickAt = t;
    vibrate(6);
    playBurst({
      freq: 1380,
      endFreq: 860,
      durMs: 18,
      gain: 0.036,
      type: 'triangle',
      cutoffHz: 2600,
      q: 1.6
    });
  }

  // Subtle acoustic silk-string pluck (52ms damped harmonic).
  function pluck() {
    vibrate(10);
    playBurst({
      freq: 528,
      endFreq: 522,
      durMs: 52,
      gain: 0.052,
      type: 'triangle',
      harmonicRatio: 2,
      harmonicGain: 0.28,
      cutoffHz: 3000,
      q: 1.4
    });
  }

  // Swipe-right mastered confirmation: crisp ascending silk interval (total <= 60ms).
  function commitOk() {
    vibrate([12, 24, 18]);
    playBurst({
      freq: 523.25,
      endFreq: 525,
      durMs: 32,
      gain: 0.048,
      type: 'triangle',
      harmonicRatio: 2,
      harmonicGain: 0.22,
      cutoffHz: 3200
    });
    playBurst({
      freq: 659.25,
      endFreq: 662,
      durMs: 40,
      delayMs: 20,
      gain: 0.052,
      type: 'sine',
      harmonicRatio: 1.5,
      harmonicGain: 0.16,
      cutoffHz: 3400
    });
  }

  // Swipe-left mark-for-review: restrained descending muted detent (total <= 54ms).
  function commitReview() {
    vibrate([10, 20, 10]);
    playBurst({
      freq: 440,
      endFreq: 428,
      durMs: 28,
      gain: 0.042,
      type: 'triangle',
      cutoffHz: 2100
    });
    playBurst({
      freq: 349.23,
      endFreq: 336,
      durMs: 34,
      delayMs: 18,
      gain: 0.044,
      type: 'sine',
      cutoffHz: 1800
    });
  }

  // Card flip micro-swish / harmonic turn (30ms).
  function flip() {
    vibrate(8);
    playBurst({
      freq: 620,
      endFreq: 940,
      durMs: 30,
      gain: 0.038,
      type: 'sine',
      harmonicRatio: 1.5,
      harmonicGain: 0.18,
      cutoffHz: 2800
    });
  }

  /**
   * Karplus-Strong-inspired damped silk-string harmonic voice:
   * triangle fundamental + soft sine overtone swept through a decaying low-pass filter,
   * strictly capped at gain <= 0.055 with zero external files or network calls.
   */
  function playSilkVoice(opts) {
    if (!soundEnabled) return;
    var ctx = ensureAudioContext();
    if (!ctx) return;

    var cfg = opts || {};
    var durMs = Math.max(18, Math.min(260, cfg.durMs || 110));
    var durSec = durMs / 1000;
    var delaySec = Math.max(0, (cfg.delayMs || 0) / 1000);
    var peakGain = Math.max(0.004, Math.min(0.055, cfg.gain || 0.04));
    var startFreq = Math.max(110, cfg.freq || 440);
    var endFreq = Math.max(100, cfg.endFreq || startFreq);
    var cutoffStart = Math.max(360, cfg.cutoffStart || (startFreq * 4.2));
    var cutoffEnd = Math.max(240, cfg.cutoffEnd || (startFreq * 1.35));

    try {
      var t0 = ctx.currentTime + delaySec;
      var attackSec = Math.min(0.0045, durSec * 0.12);
      var tEnd = t0 + durSec;

      var filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(cutoffStart, t0);
      filter.frequency.exponentialRampToValueAtTime(cutoffEnd, tEnd);
      filter.Q.setValueAtTime(cfg.q || 1.15, t0);

      var env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(peakGain, t0 + attackSec);
      env.gain.exponentialRampToValueAtTime(0.0001, tEnd);

      var osc = ctx.createOscillator();
      osc.type = cfg.type || 'triangle';
      osc.frequency.setValueAtTime(startFreq, t0);
      if (endFreq !== startFreq) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, tEnd);
      }

      osc.connect(filter);
      filter.connect(env);
      env.connect(ctx.destination);

      var overtoneOsc = null;
      var overtoneGain = null;
      if (cfg.harmonicRatio && cfg.harmonicGain) {
        var overEnd = t0 + durSec * 0.72;
        overtoneOsc = ctx.createOscillator();
        overtoneOsc.type = 'sine';
        overtoneOsc.frequency.setValueAtTime(startFreq * cfg.harmonicRatio + 0.6, t0);
        if (endFreq !== startFreq) {
          overtoneOsc.frequency.exponentialRampToValueAtTime(endFreq * cfg.harmonicRatio + 0.4, overEnd);
        }
        overtoneGain = ctx.createGain();
        overtoneGain.gain.setValueAtTime(Math.min(0.45, cfg.harmonicGain), t0);
        overtoneGain.gain.exponentialRampToValueAtTime(0.0001, overEnd);
        overtoneOsc.connect(overtoneGain);
        overtoneGain.connect(filter);
        overtoneOsc.start(t0);
        overtoneOsc.stop(overEnd + 0.006);
      }

      osc.onended = function () {
        try {
          osc.disconnect();
          if (overtoneOsc) overtoneOsc.disconnect();
          if (overtoneGain) overtoneGain.disconnect();
          filter.disconnect();
          env.disconnect();
        } catch (_e) {
          // Safe cleanup.
        }
      };

      osc.start(t0);
      osc.stop(tEnd + 0.006);
    } catch (_err) {
      // Never throw on autoplay or audio subsystem restrictions.
    }
  }

  /**
   * Subtle Sanqixian silk-string pentatonic micro-chimes.
   * kind: 'know' | 'fuzzy' | 'forget' | 'reveal' | 'like' | 'tap' | 'complete'
   */
  function playStringPluck(kind) {
    var k = String(kind || 'tap').trim().toLowerCase();

    if (k === 'tap') {
      var now = nowMs();
      if (now - lastTapPluckAt < 24) return;
      lastTapPluckAt = now;
      vibrate(4);
      playSilkVoice({
        freq: 920,
        endFreq: 540,
        durMs: 22,
        gain: 0.026,
        type: 'triangle',
        cutoffStart: 1850,
        cutoffEnd: 620,
        q: 1.4
      });
      return;
    }

    if (k === 'reveal') {
      // Gentle D4 guqin open-string harmonic
      vibrate(7);
      playSilkVoice({
        freq: 293.66,
        endFreq: 293.0,
        durMs: 118,
        gain: 0.038,
        type: 'triangle',
        harmonicRatio: 2,
        harmonicGain: 0.32,
        cutoffStart: 2200,
        cutoffEnd: 680,
        q: 1.2
      });
      return;
    }

    if (k === 'know') {
      // Clear ascending D5 -> A5 pure fifth silk harmonic chime
      vibrate([10, 20, 14]);
      playSilkVoice({
        freq: 587.33,
        endFreq: 588.2,
        durMs: 112,
        gain: 0.044,
        type: 'triangle',
        harmonicRatio: 2,
        harmonicGain: 0.24,
        cutoffStart: 3000,
        cutoffEnd: 1100
      });
      playSilkVoice({
        freq: 880.0,
        endFreq: 881.5,
        durMs: 148,
        delayMs: 52,
        gain: 0.048,
        type: 'sine',
        harmonicRatio: 1.5,
        harmonicGain: 0.18,
        cutoffStart: 3600,
        cutoffEnd: 1400
      });
      return;
    }

    if (k === 'fuzzy') {
      // Soft suspended G4 note
      vibrate(9);
      playSilkVoice({
        freq: 394.5,
        endFreq: 392.0,
        durMs: 122,
        gain: 0.038,
        type: 'triangle',
        harmonicRatio: 2,
        harmonicGain: 0.22,
        cutoffStart: 1950,
        cutoffEnd: 640
      });
      return;
    }

    if (k === 'forget') {
      // Gentle palm-muted A3 low silk string (warm & restrained, never harsh)
      vibrate([8, 16, 8]);
      playSilkVoice({
        freq: 222.0,
        endFreq: 215.0,
        durMs: 96,
        gain: 0.040,
        type: 'triangle',
        harmonicRatio: 2,
        harmonicGain: 0.14,
        cutoffStart: 1120,
        cutoffEnd: 380,
        q: 1.0
      });
      return;
    }

    if (k === 'like') {
      // Bright short E5 sparkle with airy B5 overtone
      vibrate(8);
      playSilkVoice({
        freq: 659.25,
        endFreq: 661.0,
        durMs: 76,
        gain: 0.040,
        type: 'sine',
        harmonicRatio: 2,
        harmonicGain: 0.24,
        cutoffStart: 3400,
        cutoffEnd: 1300
      });
      playSilkVoice({
        freq: 987.77,
        endFreq: 990.0,
        durMs: 88,
        delayMs: 36,
        gain: 0.032,
        type: 'sine',
        cutoffStart: 3800,
        cutoffEnd: 1500
      });
      return;
    }

    if (k === 'complete') {
      // Serene 3-note pentatonic chord arpeggio (D5 -> E5 -> A5)
      vibrate([12, 24, 14, 24, 18]);
      playSilkVoice({
        freq: 587.33,
        durMs: 148,
        delayMs: 0,
        gain: 0.040,
        type: 'triangle',
        harmonicRatio: 2,
        harmonicGain: 0.22,
        cutoffStart: 2800,
        cutoffEnd: 960
      });
      playSilkVoice({
        freq: 659.25,
        durMs: 162,
        delayMs: 68,
        gain: 0.042,
        type: 'triangle',
        harmonicRatio: 2,
        harmonicGain: 0.20,
        cutoffStart: 3100,
        cutoffEnd: 1050
      });
      playSilkVoice({
        freq: 880.0,
        durMs: 215,
        delayMs: 138,
        gain: 0.048,
        type: 'sine',
        harmonicRatio: 1.5,
        harmonicGain: 0.18,
        cutoffStart: 3600,
        cutoffEnd: 1280
      });
      return;
    }

    // Fallback to ultra-soft tap for any unrecognized kind
    playStringPluck('tap');
  }

  global.SQX_HAPTICS = {
    isSoundEnabled: isSoundEnabled,
    setSoundEnabled: setSoundEnabled,
    tick: tick,
    pluck: pluck,
    commitOk: commitOk,
    commitReview: commitReview,
    flip: flip,
    playStringPluck: playStringPluck
  };

  /* ============================================================================
     双外观光学主题管理器 (window.SQX_THEME)
     支持浅瓷 ('light') / 黑曜石暗场 ('dark') 实时切换与跨 iframe 同步
     ============================================================================ */

  var THEME_STORAGE_KEY = 'sqx_native_theme';
  var themeSubscribers = [];

  function normalizeTheme(val) {
    return String(val || '').trim().toLowerCase() === 'dark' ? 'dark' : 'light';
  }

  function applyThemeToDom(theme) {
    try {
      if (global.document && global.document.documentElement) {
        if (global.document.documentElement.dataset) {
          global.document.documentElement.dataset.theme = theme;
        } else if (typeof global.document.documentElement.setAttribute === 'function') {
          global.document.documentElement.setAttribute('data-theme', theme);
        }
      }
    } catch (_err) {
      // Safe no-op in non-DOM test environments.
    }
  }

  function readUrlTheme() {
    try {
      if (global.location && global.location.search && typeof URLSearchParams === 'function') {
        var q = new URLSearchParams(global.location.search).get('theme');
        if (q === 'dark' || q === 'light') return q;
      }
    } catch (_err) {
      // Safe no-op in non-browser environments.
    }
    return '';
  }

  var currentTheme = normalizeTheme(readUrlTheme() || safeGetStorage(THEME_STORAGE_KEY) || 'light');
  // Apply synchronously at script load to eliminate any initial theme flash.
  applyThemeToDom(currentTheme);

  function broadcastThemePostMessage(theme) {
    var payload = { type: 'sqx-theme', theme: theme };
    try {
      if (global.parent && global.parent !== global && typeof global.parent.postMessage === 'function') {
        global.parent.postMessage(payload, '*');
      }
    } catch (_err) {
      // Ignore cross-origin parent restrictions.
    }
    try {
      if (global.document && typeof global.document.querySelectorAll === 'function') {
        var iframes = global.document.querySelectorAll('iframe');
        for (var i = 0; i < iframes.length; i++) {
          var cw = iframes[i] && iframes[i].contentWindow;
          if (cw && typeof cw.postMessage === 'function') {
            cw.postMessage(payload, '*');
          }
        }
      }
    } catch (_err) {
      // Ignore cross-origin iframe restrictions.
    }
  }

  function notifyThemeListeners(theme) {
    try {
      if (typeof global.dispatchEvent === 'function' && typeof global.CustomEvent === 'function') {
        global.dispatchEvent(new global.CustomEvent('sqx-native-theme', {
          detail: { theme: theme }
        }));
      }
    } catch (_err) {
      // Ignore non-DOM environments.
    }
    var list = themeSubscribers.slice();
    for (var i = 0; i < list.length; i++) {
      try {
        list[i](theme);
      } catch (_err) {
        // Isolate subscriber exceptions.
      }
    }
  }

  function getTheme() {
    return currentTheme;
  }

  function setTheme(nextTheme, opts) {
    var normalized = normalizeTheme(nextTheme);
    var cfg = opts || {};
    var changed = normalized !== currentTheme;

    currentTheme = normalized;
    applyThemeToDom(currentTheme);

    if (!cfg.skipPersist) {
      safeSetStorage(THEME_STORAGE_KEY, currentTheme);
    }

    if (changed || cfg.forceNotify) {
      if (!cfg.fromExternal) {
        broadcastThemePostMessage(currentTheme);
      }
      notifyThemeListeners(currentTheme);
    }
    return currentTheme;
  }

  function toggleTheme() {
    return setTheme(currentTheme === 'dark' ? 'light' : 'dark');
  }

  function subscribe(fn) {
    if (typeof fn !== 'function') {
      return function noop() {};
    }
    themeSubscribers.push(fn);
    return function unsubscribe() {
      var idx = themeSubscribers.indexOf(fn);
      if (idx !== -1) {
        themeSubscribers.splice(idx, 1);
      }
    };
  }

  if (typeof global.addEventListener === 'function') {
    global.addEventListener('storage', function (e) {
      if (e && e.key === THEME_STORAGE_KEY && (e.newValue === 'light' || e.newValue === 'dark')) {
        setTheme(e.newValue, { skipPersist: true, fromExternal: true });
      }
    });

    global.addEventListener('message', function (e) {
      var data = e && e.data;
      if (data && data.type === 'sqx-theme' && (data.theme === 'light' || data.theme === 'dark')) {
        setTheme(data.theme, { skipPersist: false, fromExternal: true });
      }
    });
  }

  global.SQX_THEME = {
    getTheme: getTheme,
    setTheme: setTheme,
    toggleTheme: toggleTheme,
    subscribe: subscribe
  };
})(typeof window !== 'undefined' ? window : globalThis);
