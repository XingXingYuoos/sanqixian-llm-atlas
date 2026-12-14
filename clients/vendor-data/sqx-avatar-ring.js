/* ============================================================================
   三七弦 · 大模型展廊 — 七阶「双弦清墨」头像环渲染器 (sqx-avatar-ring.js)
   款式 A（Apple 精准蓝 · r128 实屏光学加权版）：
   - 保持零黑底赌筹垫圈与零伪 3D 倒角，按 1x 普通屏实视距离重新校准环宽、气隙与对比度，
     确保 56px 段位卡、58px 个人横幅、30px 榜单行与 24px 顶栏一眼清晰可辨。
   ============================================================================ */
(function (global) {
  'use strict';

  const TIERS = [
    {
      level: 1,
      short: '一弦',
      title: '启蒙学徒',
      name: '一弦 · 启蒙学徒',
      minScore: 0,
      craft: '锻银初弦',
      grad: ['#647285', '#495668'],
      darkGrad: ['#E2E8F0', '#A3B1C4'],
      labelInk: '#5F6673',
      labelStrong: '#424752',
    },
    {
      level: 2,
      short: '二弦',
      title: '模型观察者',
      name: '二弦 · 模型观察者',
      minScore: 120,
      craft: '冷钛双弦',
      grad: ['#607999', '#3F5878'],
      darkGrad: ['#A9C0DA', '#7693B5'],
      labelInk: '#455D7A',
      labelStrong: '#2D4159',
    },
    {
      level: 3,
      short: '三弦',
      title: '架构解构师',
      name: '三弦 · 架构解构师',
      minScore: 320,
      craft: '澄青三弦',
      grad: ['#0EA5E9', '#0284C7'],
      darkGrad: ['#7DD3FC', '#0EA5E9'],
      labelInk: '#0369A1',
      labelStrong: '#075985',
    },
    {
      level: 4,
      short: '四弦',
      title: '算子手撕者',
      name: '四弦 · 算子手撕者',
      minScore: 650,
      craft: '苹果精蓝',
      grad: ['#1A82F0', '#005BBF'],
      darkGrad: ['#60A5FA', '#0071E3'],
      labelInk: '#0066CC',
      labelStrong: '#004B99',
    },
    {
      level: 5,
      short: '五弦',
      title: '系统调优师',
      name: '五弦 · 系统调优师',
      minScore: 1100,
      craft: '靛紫单轨',
      grad: ['#6366F1', '#4338CA'],
      darkGrad: ['#A5B4FC', '#6366F1'],
      outerArc: ['#818CF8', '#4F46E5'],
      outerOpacity: 0.92,
      labelInk: '#4F46E5',
      labelStrong: '#3730A3',
    },
    {
      level: 6,
      short: '六弦',
      title: '推理架构师',
      name: '六弦 · 推理架构师',
      minScore: 1750,
      craft: '曜石蓝弦',
      grad: ['#262B35', '#0F1117'],
      darkGrad: ['#E2E8F0', '#94A3B8'],
      outerArc: ['#3898FF', '#0066CC'],
      outerOpacity: 1,
      labelInk: '#0066CC',
      labelStrong: '#1D1D1F',
    },
    {
      level: 7,
      short: '七弦',
      title: '首席研判者',
      name: '七弦 · 首席研判者',
      minScore: 2600,
      craft: '玄墨合弦',
      grad: ['#1F232B', '#0B0D11'],
      darkGrad: ['#FFFFFF', '#CBD5E1'],
      outerFull: ['#38BDF8', '#0071E3', '#4F46E5'],
      outerOpacity: 1,
      labelInk: '#0066CC',
      labelStrong: '#1D1D1F',
    },
  ];

  // 按 1x 普通屏实视距离标定：主弧 2.2~3.8px、外丝 1.1~1.9px，且内核与环间保持清透留白气隙
  const PRESETS = {
    hero: {
      size: 68,
      coreRatio: 0.65,
      rMain: 47.6,
      swMain: 6.4,
      swTrack: 4.0,
      gap: 9.0,
      rOuter: 56.0,
      swOuter: 2.9,
      swOuterFull: 3.3,
      monoFont: 18,
    },
    me: {
      size: 58,
      coreRatio: 0.65,
      rMain: 47.4,
      swMain: 6.8,
      swTrack: 4.2,
      gap: 9.4,
      rOuter: 56.2,
      swOuter: 3.1,
      swOuterFull: 3.5,
      monoFont: 15.5,
    },
    card: {
      size: 56,
      coreRatio: 0.64,
      rMain: 47.2,
      swMain: 7.2,
      swTrack: 4.4,
      gap: 9.8,
      rOuter: 56.2,
      swOuter: 3.2,
      swOuterFull: 3.6,
      monoFont: 14.5,
    },
    md: {
      size: 34,
      coreRatio: 0.61,
      rMain: 46.6,
      swMain: 8.6,
      swTrack: 5.4,
      gap: 11.4,
      rOuter: 56.8,
      swOuter: 3.8,
      swOuterFull: 4.3,
      monoFont: 10.5,
    },
    sm: {
      size: 30,
      coreRatio: 0.60,
      rMain: 46.4,
      swMain: 9.2,
      swTrack: 5.8,
      gap: 12.2,
      rOuter: 57.0,
      swOuter: 4.1,
      swOuterFull: 4.6,
      monoFont: 9.5,
    },
    nav: {
      size: 24,
      coreRatio: 0.58,
      rMain: 46.0,
      swMain: 10.2,
      swTrack: 6.2,
      gap: 13.4,
      rOuter: 57.2,
      swOuter: 4.5,
      swOuterFull: 5.0,
      monoFont: 8.2,
    },
  };

  let uid = 1;

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getTier(level) {
    const lv = Math.max(1, Math.min(7, Math.round(Number(level) || 1)));
    return TIERS[lv - 1];
  }

  function levelFromScore(score) {
    const s = Number(score) || 0;
    let lv = 1;
    for (let i = 0; i < TIERS.length; i++) {
      if (s >= TIERS[i].minScore) lv = TIERS[i].level;
    }
    return lv;
  }

  function getInitial(name, fallback) {
    const clean = String(name || '').trim();
    if (!clean) return fallback || '研';
    const first = Array.from(clean)[0] || fallback || '研';
    return /^[a-z]$/.test(first) ? first.toUpperCase() : first;
  }

  function polar(cx, cy, r, deg) {
    const rad = (deg * Math.PI) / 180;
    return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
  }

  function arcPath(cx, cy, r, a0, a1) {
    const span = a1 - a0;
    if (span <= 0.2) return '';
    const [x1, y1] = polar(cx, cy, r, a0);
    const [x2, y2] = polar(cx, cy, r, a1);
    const large = span > 180 ? 1 : 0;
    return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r.toFixed(2)} ${r.toFixed(2)} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
  }

  function makeLinearGrad(id, stops) {
    const step = stops.length > 1 ? 100 / (stops.length - 1) : 100;
    const stopXml = stops
      .map((c, idx) => `<stop offset="${Math.round(idx * step)}%" stop-color="${c}"/>`)
      .join('');
    return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="12" y1="10" x2="108" y2="110">${stopXml}</linearGradient>`;
  }

  function renderRingSvg(level, sizeKey, surface) {
    const t = getTier(level);
    const p = PRESETS[sizeKey] || PRESETS.hero;
    const isDark = surface === 'dark';
    const idMain = `sqx-ar-m-${uid++}`;
    const idOut = `sqx-ar-o-${uid++}`;

    const defs = [makeLinearGrad(idMain, isDark ? t.darkGrad : t.grad)];
    if (t.outerArc) defs.push(makeLinearGrad(idOut, t.outerArc));
    if (t.outerFull) defs.push(makeLinearGrad(idOut, t.outerFull));

    const parts = [];
    const slotSpan = 360 / 7;
    const halfGap = p.gap / 2;
    const trackColor = isDark ? 'rgba(255,255,255,0.22)' : 'rgba(29,29,31,0.145)';

    for (let i = t.level; i < 7; i++) {
      const a0 = -90 + i * slotSpan + halfGap;
      const a1 = -90 + (i + 1) * slotSpan - halfGap;
      parts.push(
        `<path d="${arcPath(60, 60, p.rMain, a0, a1)}" fill="none" stroke="${trackColor}" stroke-width="${p.swTrack}" stroke-linecap="butt"/>`
      );
    }

    for (let i = 0; i < t.level; i++) {
      const a0 = -90 + i * slotSpan + halfGap;
      const a1 = -90 + (i + 1) * slotSpan - halfGap;
      parts.push(
        `<path d="${arcPath(60, 60, p.rMain, a0, a1)}" fill="none" stroke="url(#${idMain})" stroke-width="${p.swMain}" stroke-linecap="butt"/>`
      );
    }

    if (t.outerArc) {
      const aStart = -90 + halfGap;
      const aEnd = -90 + t.level * slotSpan - halfGap;
      parts.push(
        `<path d="${arcPath(60, 60, p.rOuter, aStart, aEnd)}" fill="none" stroke="url(#${idOut})" stroke-width="${p.swOuter}" stroke-linecap="round" opacity="${t.outerOpacity}"/>`
      );
    }

    if (t.outerFull) {
      parts.push(
        `<circle cx="60" cy="60" r="${p.rOuter}" fill="none" stroke="url(#${idOut})" stroke-width="${p.swOuterFull}" opacity="${t.outerOpacity}"/>`
      );
    }

    return `<svg class="sqx-ar-svg" viewBox="0 0 120 120" aria-hidden="true"><defs>${defs.join('')}</defs>${parts.join('')}</svg>`;
  }

  function renderAvatar(opts) {
    const o = opts || {};
    const sizeKey = PRESETS[o.size] ? o.size : 'hero';
    const p = PRESETS[sizeKey];
    const t = getTier(o.tier != null ? o.tier : levelFromScore(o.score));
    const corePx = (p.size * p.coreRatio).toFixed(2);
    const hasPhoto = Boolean(o.photoUrl);
    const initial = o.initial || getInitial(o.name || o.nickname, '研');
    const isDark = o.surface === 'dark';

    const innerHtml = hasPhoto
      ? `<img class="sqx-ar-photo" src="${esc(o.photoUrl)}" alt="${esc(o.alt || o.name || initial)}" loading="eager" decoding="sync">`
      : `<span class="sqx-ar-mono" style="font-size:${p.monoFont}px">${esc(initial)}</span>`;

    return (
      `<span class="sqx-ar-avatar is-size-${sizeKey} is-tier-${t.level}${isDark ? ' is-dark' : ''}" ` +
      `style="width:${p.size}px;height:${p.size}px" title="${esc(t.name)}" role="img" aria-label="${esc(t.name)}">` +
        renderRingSvg(t.level, sizeKey, o.surface) +
        `<span class="sqx-ar-core${hasPhoto ? ' is-photo' : ''}" style="width:${corePx}px;height:${corePx}px">${innerHtml}</span>` +
      `</span>`
    );
  }

  function renderTierInline(level) {
    const t = getTier(level);
    return (
      `<span class="sqx-ar-tier-inline" style="--sqx-ar-ink:${t.labelInk};--sqx-ar-ink-strong:${t.labelStrong}">` +
      `<span class="sqx-ar-t-short">${esc(t.short)}</span>` +
      `<span class="sqx-ar-t-sep">·</span>` +
      `<span>${esc(t.title)}</span>` +
      `</span>`
    );
  }

  global.SQX_AVATAR_RING = {
    TIERS: TIERS,
    getTier: getTier,
    levelFromScore: levelFromScore,
    getInitial: getInitial,
    renderRingSvg: renderRingSvg,
    renderAvatar: renderAvatar,
    renderTierInline: renderTierInline,
  };
})(window);
