/* ============================================================================
   三七弦原生移动端 · 每日三弦物理卡片堆 (mobile/swipe-deck.js)
   暴露：window.SQX_MOBILE_DECK = { mount(hostEl, opts) }
   依赖契约：SQX_NATIVE_DATA / SQX_SPRING / SQX_HAPTICS / SQX_MATH（均带安全降级）
   ============================================================================ */
(function (root) {
  'use strict';

  const CATEGORIES = [
    { key: 'all', label: '全部' },
    { key: 'dilemma', label: '架构两难' },
    { key: 'interview', label: '大厂面经' },
    { key: 'operator', label: '算子速记' },
  ];

  const CATEGORY_FALLBACK_HEX = {
    dilemma: '#3961df',
    interview: '#0071e3',
    operator: '#0c6e54',
  };

  const DAILY_GOAL = 10;
  const RING_RADIUS = 8.5;
  const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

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

  /* 将可能含 LaTeX 记号的文本安全归一化后交由 SQX_MATH.renderInline 排版，确保零裸花括号 */
  function normalizeLatexToMathText(raw) {
    let s = String(raw == null ? '' : raw);
    if (!s) return '';
    // 剥离行内/行间美元符
    s = s.replace(/\$\$([\s\S]*?)\$\$/g, '$1').replace(/\$([^$\n]+?)\$/g, '$1');
    // 剥离常见宏包装
    s = s.replace(/\\(?:text|mathrm|mathbf|mathit|operatorname|mathcal|mathbb)\{([^{}]*)\}/g, '$1');
    // 简单 \frac{a}{b} -> (a) / (b)
    for (let i = 0; i < 3 && /\\frac\{/.test(s); i++) {
      s = s.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1) / ($2)');
    }
    // 简单 \sqrt{x} -> √(x)
    s = s.replace(/\\sqrt\{([^{}]+)\}/g, '√($1)');
    // 常见 LaTeX 符号替换
    const symMap = [
      [/\\times\b/g, '×'],
      [/\\cdot\b/g, '·'],
      [/\\approx\b/g, '≈'],
      [/\\leq?\b/g, '≤'],
      [/\\geq?\b/g, '≥'],
      [/\\neq\b/g, '≠'],
      [/\\pm\b/g, '±'],
      [/\\sum\b/g, '∑'],
      [/\\prod\b/g, '∏'],
      [/\\infty\b/g, '∞'],
      [/\\top\b/g, '⊤'],
      [/\\(?:rightarrow|to)\b/g, '→'],
      [/\\leftarrow\b/g, '←'],
      [/\\alpha\b/g, 'α'],
      [/\\beta\b/g, 'β'],
      [/\\gamma\b/g, 'γ'],
      [/\\delta\b/g, 'δ'],
      [/\\Delta\b/g, 'Δ'],
      [/\\epsilon\b|\\varepsilon\b/g, 'ε'],
      [/\\theta\b/g, 'θ'],
      [/\\lambda\b/g, 'λ'],
      [/\\mu\b/g, 'μ'],
      [/\\sigma\b/g, 'σ'],
      [/\\tau\b/g, 'τ'],
      [/\\phi\b|\\varphi\b/g, 'φ'],
      [/\\omega\b/g, 'ω'],
      [/\\Omega\b/g, 'Ω'],
      [/\\left|\\right/g, ''],
      [/\\,|\\;|\\!/g, ' '],
    ];
    for (let i = 0; i < symMap.length; i++) {
      s = s.replace(symMap[i][0], symMap[i][1]);
    }
    return s;
  }

  function formatMathHtml(raw) {
    const cleaned = normalizeLatexToMathText(raw);
    if (!cleaned) return '';
    if (root.SQX_MATH && typeof root.SQX_MATH.renderInline === 'function') {
      try {
        let html = root.SQX_MATH.renderInline(cleaned);
        // 兜底清除偶发残留的孤立 _{...} / ^{...} 花括号
        html = html
          .replace(/_\{([^{}]+)\}/g, '<sub class="sqx-msub">$1</sub>')
          .replace(/\^\{([^{}]+)\}/g, '<sup class="sqx-msup">$1</sup>');
        return html;
      } catch (_) {}
    }
    // 无 SQX_MATH 时的安全降级排版
    return esc(cleaned)
      .replace(/_\{([^{}]+)\}/g, '<sub class="sqx-msub">$1</sub>')
      .replace(/\^\{([^{}]+)\}/g, '<sup class="sqx-msup">$1</sup>');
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

  function getDeckCardsSafe(category) {
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getDeckCards === 'function') {
        const list = root.SQX_NATIVE_DATA.getDeckCards(category || 'all');
        if (Array.isArray(list)) return list;
      }
    } catch (_) {}
    return [];
  }

  function markCardSafe(id, status) {
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.markCard === 'function') {
        return root.SQX_NATIVE_DATA.markCard(id, status);
      }
    } catch (_) {}
    return getProgressSafe();
  }

  /* 当外部未加载 spring-engine.js 时的轻量 Pointer Events 兜底，契约场景优先走 SQX_SPRING.attachSwipeCard */
  function attachSwipeFallback(el, handlers) {
    let activeId = null;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastY = 0;
    let startTime = 0;
    let moved = false;

    function onDown(e) {
      if (e.button && e.button !== 0) return;
      activeId = e.pointerId;
      startX = lastX = e.clientX;
      startY = lastY = e.clientY;
      startTime = performance.now();
      moved = false;
      try { el.setPointerCapture(activeId); } catch (_) {}
    }

    function onMove(e) {
      if (e.pointerId !== activeId) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      lastX = e.clientX;
      lastY = e.clientY;
      if (Math.hypot(dx, dy) >= 8) moved = true;
      if (moved && handlers.onDrag) {
        handlers.onDrag(dx, dy, Math.max(-1, Math.min(1, dx / 110)));
      }
    }

    function onUp(e) {
      if (e.pointerId !== activeId) return;
      const dx = lastX - startX;
      const dy = lastY - startY;
      const dt = Math.max(16, performance.now() - startTime);
      const vx = dx / dt;
      activeId = null;
      if (!moved && Math.hypot(dx, dy) < 8) {
        if (handlers.onTap) handlers.onTap();
        return;
      }
      if (Math.abs(dx) >= 92 || (Math.abs(dx) >= 48 && Math.abs(vx) >= 0.45)) {
        if (handlers.onCommit) handlers.onCommit(dx > 0 ? 'right' : 'left');
      } else {
        if (handlers.onCancel) handlers.onCancel();
      }
    }

    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);

    return function destroy() {
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
    };
  }

  function hexToSoftBg(hex, alpha) {
    const clean = String(hex || '').replace('#', '');
    if (clean.length === 6) {
      const r = parseInt(clean.slice(0, 2), 16);
      const g = parseInt(clean.slice(2, 4), 16);
      const b = parseInt(clean.slice(4, 6), 16);
      if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
        return 'rgba(' + r + ',' + g + ',' + b + ',' + (alpha || 0.11) + ')';
      }
    }
    return 'rgba(0, 113, 227, 0.10)';
  }

  function normalizeHeadForDedup(s) {
    return String(s == null ? '' : s)
      .replace(/[\s「」『』【】《》“”"'：:，,。.?？!！·\-—_()（）]/g, '')
      .toLowerCase();
  }

  function isTitleDuplicateOfPrompt(title, prompt) {
    const tNorm = normalizeHeadForDedup(title);
    const pNorm = normalizeHeadForDedup(prompt);
    if (!tNorm || !pNorm) return false;
    const cmpLen = Math.min(12, tNorm.length, pNorm.length);
    if (cmpLen < 6) return false;
    if (tNorm.slice(0, cmpLen) === pNorm.slice(0, cmpLen)) return true;
    const tCore = tNorm.replace(/…+|\.+$/g, '');
    if (tCore.length >= 8 && pNorm.startsWith(tCore.slice(0, 12))) return true;
    return false;
  }

  function buildCardMarkup(card, depth, indexInDeck, totalInDeck, reviewSet, selectedChoiceIdx, isFlipped) {
    const accentHex = card.companyHex || CATEGORY_FALLBACK_HEX[card.category] || '#0071e3';
    const badgeBg = hexToSoftBg(accentHex, 0.11);
    const inReview = reviewSet.has(card.id);
    const numStr = String(indexInDeck + 1).padStart(2, '0') + ' / ' + String(totalInDeck).padStart(2, '0');
    const choices = Array.isArray(card.choices) ? card.choices.slice(0, 4) : [];
    const rubrics = Array.isArray(card.rubricPoints) ? card.rubricPoints.slice(0, 4) : [];
    const hasChoices = choices.length > 0;
    const hasFormula = Boolean(card.formula && String(card.formula).trim());
    const hideDuplicateTitle = isTitleDuplicateOfPrompt(card.title, card.prompt);
    const letters = ['A', 'B', 'C', 'D'];
    const hasPicked = typeof selectedChoiceIdx === 'number' && selectedChoiceIdx >= 0;
    const correctIdx = typeof card.correctIdx === 'number' ? card.correctIdx : -1;

    let choicesHtml = '';
    if (hasChoices) {
      choicesHtml =
        '<div class="sqx-m-choices" role="group" aria-label="方案选择">' +
        choices.map(function (text, idx) {
          let cls = 'sqx-m-choice sqx-m-opt';
          if (hasPicked) {
            if (idx === selectedChoiceIdx) {
              cls += correctIdx >= 0
                ? (idx === correctIdx ? ' is-correct' : ' is-picked-alt')
                : ' is-picked';
            } else if (correctIdx >= 0 && idx === correctIdx) {
              cls += ' is-correct-hint';
            }
          }
          return (
            '<div role="button" tabindex="0" class="' + cls + '" data-choice-idx="' + idx + '">' +
              '<span class="sqx-m-choice-key font-mono">' + letters[idx] + '</span>' +
              '<span class="sqx-m-choice-txt">' + formatMathHtml(text) + '</span>' +
            '</div>'
          );
        }).join('') +
        (hasPicked
          ? '<div class="sqx-m-choice-feedback">' +
              (correctIdx >= 0 && selectedChoiceIdx === correctIdx
                ? '判断吻合主流演进方案 · 轻触空白处翻面看原理解析'
                : '已记录你的直觉权衡 · 轻触空白处翻面核对真实工程取舍') +
            '</div>'
          : '') +
        '</div>';
    }

    /* 背面无截断完整结论 */
    let fullAnswerTitle = String(card.answerTitle || '').trim();
    const hasValidCorrect = hasChoices && correctIdx >= 0 && correctIdx < choices.length && choices[correctIdx];
    if (hasValidCorrect && (!fullAnswerTitle || /…$|\.\.\.$/.test(fullAnswerTitle))) {
      fullAnswerTitle = choices[correctIdx];
    } else if (hasValidCorrect && /^正解[：:]/.test(fullAnswerTitle)) {
      const stripped = fullAnswerTitle.replace(/^正解[：:]\s*/, '');
      if (choices[correctIdx].length > stripped.length) {
        fullAnswerTitle = choices[correctIdx];
      } else {
        fullAnswerTitle = stripped;
      }
    }

    const verdictEyebrow = hasValidCorrect
      ? '工程正解 · 选项 ' + letters[correctIdx]
      : (card.category === 'operator' ? '最优内核策略' : '核心结论');

    const pickedMatchTag = hasValidCorrect && hasPicked
      ? (selectedChoiceIdx === correctIdx
          ? '<span class="sqx-m-verdict-pill is-hit">已命中</span>'
          : '<span class="sqx-m-verdict-pill is-miss">你选了 ' + letters[selectedChoiceIdx] + '</span>')
      : '';

    const verdictHtml = fullAnswerTitle
      ? '<div class="sqx-m-verdict-card">' +
          '<div class="sqx-m-verdict-top">' +
            '<span class="sqx-m-verdict-eyebrow">' + esc(verdictEyebrow) + '</span>' +
            pickedMatchTag +
          '</div>' +
          '<h4 class="sqx-m-verdict-title">' + formatMathHtml(fullAnswerTitle) + '</h4>' +
        '</div>'
      : '';

    const mechLabel = card.category === 'interview' ? '原理解析' : '核心机理';
    const bodyHtml = card.answerBody
      ? '<div class="sqx-m-back-section">' +
          '<div class="sqx-m-section-label">' + esc(mechLabel) + '</div>' +
          '<p class="sqx-m-answer-body">' + formatMathHtml(card.answerBody) + '</p>' +
        '</div>'
      : '';

    const formulaHtml = hasFormula
      ? '<div class="sqx-m-formula-plate">' +
          '<span class="sqx-m-formula-tag">核心公式</span>' +
          '<div class="sqx-m-formula-expr">' + formatMathHtml(card.formula) + '</div>' +
        '</div>'
      : '';

    let rubricHtml = '';
    if (rubrics.length > 0) {
      const rubricHeading = card.category === 'operator'
        ? '关键实现要点'
        : (card.category === 'dilemma' ? '工程判据要点' : '核心采分点');
      rubricHtml =
        '<div class="sqx-m-rubric">' +
          '<div class="sqx-m-section-label">' + esc(rubricHeading) + '</div>' +
          '<ol class="sqx-m-rubric-list">' +
            rubrics.map(function (pt, idx) {
              return (
                '<li class="sqx-m-rubric-item">' +
                  '<span class="sqx-m-rubric-no font-mono">' + String(idx + 1).padStart(2, '0') + '</span>' +
                  '<span class="sqx-m-rubric-txt">' + formatMathHtml(pt) + '</span>' +
                '</li>'
              );
            }).join('') +
          '</ol>' +
        '</div>';
    }

    /* 干扰项辨析：支持上游 distractorNotes 字段，并为四选一架构两难卡自动补齐结构化对比卡，杜绝卡背空洞 */
    let distractorHtml = '';
    const rawDistractors = Array.isArray(card.distractorNotes)
      ? card.distractorNotes
      : (Array.isArray(card.distractors) ? card.distractors : null);
    if (rawDistractors && rawDistractors.length > 0) {
      distractorHtml =
        '<div class="sqx-m-distractors">' +
          '<div class="sqx-m-section-label">干扰项辨析</div>' +
          '<ul class="sqx-m-distractor-list">' +
            rawDistractors.slice(0, 3).map(function (item, idx) {
              const txt = typeof item === 'string' ? item : (item && (item.note || item.text || item.label) || '');
              const tag = (typeof item === 'object' && item && item.key) ? item.key : String(idx + 1).padStart(2, '0');
              return (
                '<li class="sqx-m-distractor-item">' +
                  '<span class="sqx-m-distractor-key font-mono">' + esc(tag) + '</span>' +
                  '<span class="sqx-m-distractor-txt">' + formatMathHtml(txt) + '</span>' +
                '</li>'
              );
            }).join('') +
          '</ul>' +
        '</div>';
    } else if (hasValidCorrect && choices.length > 1) {
      const altItems = [];
      for (let i = 0; i < choices.length; i++) {
        if (i === correctIdx) continue;
        const isUserWrongPick = hasPicked && i === selectedChoiceIdx;
        altItems.push(
          '<li class="sqx-m-distractor-item' + (isUserWrongPick ? ' is-user-pick' : '') + '">' +
            '<span class="sqx-m-distractor-key font-mono">' + letters[i] + '</span>' +
            '<span class="sqx-m-distractor-txt">' +
              (isUserWrongPick ? '<span class="sqx-m-distractor-badge">你的选择</span>' : '') +
              formatMathHtml(choices[i]) +
            '</span>' +
          '</li>'
        );
      }
      if (altItems.length > 0) {
        distractorHtml =
          '<div class="sqx-m-distractors">' +
            '<div class="sqx-m-section-label">干扰项辨析 · 为何不选其余方案</div>' +
            '<ul class="sqx-m-distractor-list">' + altItems.join('') + '</ul>' +
          '</div>';
      }
    }

    const titleHtml = (!hideDuplicateTitle && card.title)
      ? '<h3 class="sqx-m-card-title">' + esc(card.title) + '</h3>'
      : '';

    return (
      '<article class="sqx-m-card" data-depth="' + depth + '" data-card-id="' + esc(card.id) + '" style="--card-accent:' + esc(accentHex) + '">' +
        '<div class="sqx-m-stamp is-right" aria-hidden="true">已吃透 ✓</div>' +
        '<div class="sqx-m-stamp is-left" aria-hidden="true">加入复盘 ↺</div>' +
        '<div class="sqx-m-card-inner' + (isFlipped ? ' is-flipped' : '') + '">' +
          /* 正面 */
          '<div class="sqx-m-face is-front' + (hasChoices ? ' has-choices' : '') + '">' +
            '<div class="sqx-m-card-stripe"></div>' +
            '<div class="sqx-m-card-meta">' +
              '<span class="sqx-m-card-badge" style="color:' + esc(accentHex) + ';background:' + badgeBg + '">' +
                esc(card.badge || '架构卡') +
              '</span>' +
              '<span class="sqx-m-card-meta-r">' +
                (inReview ? '<span class="sqx-m-review-flag">待复盘</span>' : '') +
                '<span class="sqx-m-card-idx font-mono">' + numStr + '</span>' +
              '</span>' +
            '</div>' +
            '<div class="sqx-m-front-body">' +
              titleHtml +
              '<p class="sqx-m-card-prompt' + (hideDuplicateTitle ? ' is-lead-stem' : '') + '">' + formatMathHtml(card.prompt) + '</p>' +
              choicesHtml +
            '</div>' +
            '<div class="sqx-m-card-foot">' +
              '<span class="sqx-m-foot-cue">' +
                '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                  '<path d="M2.5 8a5.5 5.5 0 0 1 9.4-3.85L13.5 5.8M13.5 2.5v3.3h-3.3"/>' +
                  '<path d="M13.5 8a5.5 5.5 0 0 1-9.4 3.85L2.5 10.2M2.5 13.5v-3.3h3.3"/>' +
                '</svg>' +
                '<span>轻触翻面看解析 · 左右滑动标记</span>' +
              '</span>' +
            '</div>' +
          '</div>' +
          /* 背面 */
          '<div class="sqx-m-face is-back">' +
            '<div class="sqx-m-card-stripe"></div>' +
            '<div class="sqx-m-card-meta">' +
              '<span class="sqx-m-card-badge is-verdict">工程解析</span>' +
              '<span role="button" tabindex="0" class="sqx-m-flip-back-btn" data-action="flip-back">' +
                '翻回正面' +
              '</span>' +
            '</div>' +
            '<div class="sqx-m-back-scroll">' +
              verdictHtml +
              bodyHtml +
              formulaHtml +
              rubricHtml +
              distractorHtml +
            '</div>' +
            '<div class="sqx-m-card-foot is-back-foot">' +
              '<span class="sqx-m-source-label">' + esc(card.sourceLabel || '三七弦 · 大模型图鉴') + '</span>' +
              '<span class="sqx-m-swipe-hint">← 复盘 ｜ 吃透 →</span>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function mount(hostEl, opts) {
    if (!hostEl) return null;
    const options = opts || {};

    // 如果同一容器已有旧实例，先安全销毁
    if (typeof hostEl._sqxDeckDestroy === 'function') {
      try { hostEl._sqxDeckDestroy(); } catch (_) {}
    }

    const state = {
      category: options.initialCategory || 'all',
      reviewOnly: false,
      queue: [],
      totalInRound: 0,
      roundCompleted: 0,
      undoStack: [], // { card, dir }
      isFlipped: false,
      selectedChoiceByCardId: Object.create(null),
      isCommitting: false,
      incomingUndoDir: null,
      highlightTop: false,
      destroyTopSwipe: null,
      cancelSettleTimer: null,
      commitTimer: null,
      sonnerTimer: null,
      vibeTimer: null,
      lastDragTickAt: 0,
      lastDx: 0,
      crossedThreshold: false,
    };

    hostEl.innerHTML =
      '<div class="sqx-m-deck">' +
        /* 顶部平滑分段胶囊切换器 */
        '<div class="sqx-m-seg-wrap">' +
          '<div class="sqx-m-seg" role="tablist" aria-label="闪卡分类">' +
            '<div class="sqx-m-seg-pill" aria-hidden="true"></div>' +
            CATEGORIES.map(function (c) {
              return (
                '<button type="button" class="sqx-m-seg-btn' + (c.key === state.category ? ' is-active' : '') + '" ' +
                'role="tab" aria-selected="' + (c.key === state.category ? 'true' : 'false') + '" data-cat="' + c.key + '">' +
                  esc(c.label) +
                '</button>'
              );
            }).join('') +
          '</div>' +
        '</div>' +

        /* 紧凑实时进度条 */
        '<div class="sqx-m-deck-bar">' +
          '<div class="sqx-m-deck-prog">' +
            '<svg class="sqx-m-mini-ring" viewBox="0 0 22 22" width="22" height="22" aria-hidden="true">' +
              '<circle class="sqx-m-mini-ring-track" cx="11" cy="11" r="' + RING_RADIUS + '"/>' +
              '<circle class="sqx-m-mini-ring-fill" cx="11" cy="11" r="' + RING_RADIUS + '" ' +
                'stroke-dasharray="' + RING_CIRCUMFERENCE.toFixed(2) + '" ' +
                'stroke-dashoffset="' + RING_CIRCUMFERENCE.toFixed(2) + '"/>' +
            '</svg>' +
            '<span class="sqx-m-deck-prog-text font-num"></span>' +
          '</div>' +
          '<div class="sqx-m-deck-stats">' +
            '<span class="sqx-m-stat-chip is-mastered font-num">' +
              '<i class="sqx-m-dot"></i><span data-stat="mastered">0</span>' +
            '</span>' +
            '<button type="button" class="sqx-m-stat-chip is-review font-num" data-action="toggle-review-mode" title="切换待复盘卡片队列">' +
              '<i class="sqx-m-dot"></i><span data-stat="review">0</span>' +
            '</button>' +
          '</div>' +
        '</div>' +

        /* 复盘专场单行引导条（明确当前所在位置与一键返回） */
        '<div class="sqx-m-review-banner" data-review-banner hidden>' +
          '<span class="sqx-m-review-banner-l">' +
            '<i class="sqx-m-review-banner-dot" aria-hidden="true"></i>' +
            '<span>复盘专场 · 仅看待巩固卡片</span>' +
          '</span>' +
          '<button type="button" class="sqx-m-review-back-btn" data-action="exit-review-mode">返回全部</button>' +
        '</div>' +

        /* 三层物理卡片堆舞台 */
        '<div class="sqx-m-stack-stage">' +
          '<div class="sqx-m-stack" aria-live="polite"></div>' +
        '</div>' +

        /* Sonner 风格轻盈撤销提示条 */
        '<div class="sqx-m-sonner" role="status" aria-live="polite" aria-hidden="true">' +
          '<span class="sqx-m-sonner-dot" aria-hidden="true"></span>' +
          '<span class="sqx-m-sonner-msg">已记为吃透</span>' +
          '<span class="sqx-m-sonner-sep" aria-hidden="true"></span>' +
          '<button type="button" class="sqx-m-sonner-undo" data-action="sonner-undo">撤销</button>' +
        '</div>' +

        /* 拇指黄金区操作坞 */
        '<div class="sqx-m-dock" role="toolbar" aria-label="卡片快捷操作">' +
          '<button type="button" class="sqx-m-dock-item is-undo" data-dock="undo" aria-label="撤回上一张">' +
            '<span class="sqx-m-dock-circle">' +
              '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                '<path d="M9 14 4 9l5-5"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/>' +
              '</svg>' +
            '</span>' +
            '<span class="sqx-m-dock-lbl">撤回</span>' +
          '</button>' +
          '<button type="button" class="sqx-m-dock-item is-review" data-dock="review" aria-label="加入复盘">' +
            '<span class="sqx-m-dock-circle">' +
              '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                '<path d="M19 12H5"/><path d="m11 18-6-6 6-6"/>' +
              '</svg>' +
            '</span>' +
            '<span class="sqx-m-dock-lbl">复盘</span>' +
          '</button>' +
          '<button type="button" class="sqx-m-dock-item is-flip" data-dock="flip" aria-label="翻转卡片">' +
            '<span class="sqx-m-dock-circle">' +
              '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                '<path d="M3 12a9 9 0 0 1 15.36-6.36L21 8.28"/><path d="M21 3v5.28h-5.28"/>' +
                '<path d="M21 12a9 9 0 0 1-15.36 6.36L3 15.72"/><path d="M3 21v-5.28h5.28"/>' +
              '</svg>' +
            '</span>' +
            '<span class="sqx-m-dock-lbl">翻转</span>' +
          '</button>' +
          '<button type="button" class="sqx-m-dock-item is-master" data-dock="master" aria-label="标记已吃透">' +
            '<span class="sqx-m-dock-circle">' +
              '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                '<path d="M20 6 9 17l-5-5"/>' +
              '</svg>' +
            '</span>' +
            '<span class="sqx-m-dock-lbl">吃透</span>' +
          '</button>' +
        '</div>' +
      '</div>';

    const rootEl = hostEl.querySelector('.sqx-m-deck');
    const segEl = rootEl.querySelector('.sqx-m-seg');
    const segPillEl = rootEl.querySelector('.sqx-m-seg-pill');
    const segBtns = Array.prototype.slice.call(rootEl.querySelectorAll('.sqx-m-seg-btn'));
    const ringFillEl = rootEl.querySelector('.sqx-m-mini-ring-fill');
    const progTextEl = rootEl.querySelector('.sqx-m-deck-prog-text');
    const masteredStatEl = rootEl.querySelector('[data-stat="mastered"]');
    const reviewStatEl = rootEl.querySelector('[data-stat="review"]');
    const reviewToggleBtn = rootEl.querySelector('[data-action="toggle-review-mode"]');
    const reviewBannerEl = rootEl.querySelector('[data-review-banner]');
    const exitReviewBtn = rootEl.querySelector('[data-action="exit-review-mode"]');
    const stackEl = rootEl.querySelector('.sqx-m-stack');
    const sonnerEl = rootEl.querySelector('.sqx-m-sonner');
    const sonnerMsgEl = rootEl.querySelector('.sqx-m-sonner-msg');
    const sonnerUndoBtn = rootEl.querySelector('[data-action="sonner-undo"]');
    const dockEl = rootEl.querySelector('.sqx-m-dock');
    const undoBtn = rootEl.querySelector('[data-dock="undo"]');
    const reviewBtn = rootEl.querySelector('[data-dock="review"]');
    const flipBtn = rootEl.querySelector('[data-dock="flip"]');
    const masterBtn = rootEl.querySelector('[data-dock="master"]');
    const reviewCircleEl = reviewBtn ? reviewBtn.querySelector('.sqx-m-dock-circle') : null;
    const masterCircleEl = masterBtn ? masterBtn.querySelector('.sqx-m-dock-circle') : null;

    /* 接入 SQX_SPRING.attachSlidingIndicator（纯 GPU translate3d 临界阻尼弹簧滑移，带 CSS 降级） */
    let segSlider = null;
    if (root.SQX_SPRING && typeof root.SQX_SPRING.attachSlidingIndicator === 'function') {
      try {
        segSlider = root.SQX_SPRING.attachSlidingIndicator(segEl, '.sqx-m-seg-btn', 'sqx-m-seg-pill');
      } catch (_) {
        segSlider = null;
      }
    }
    if (!segSlider && segPillEl) {
      segPillEl.classList.add('is-css-fallback');
    }

    function positionSegPill(instant) {
      if (segSlider && typeof segSlider.update === 'function') {
        segSlider.update(Boolean(instant));
        return;
      }
      const activeIdx = Math.max(0, CATEGORIES.findIndex(function (c) { return c.key === state.category; }));
      const btn = segBtns[activeIdx];
      if (!btn || !segPillEl) return;
      const w = btn.offsetWidth;
      const left = btn.offsetLeft;
      if (w <= 0) {
        const pct = 100 / CATEGORIES.length;
        segPillEl.style.width = 'calc(' + pct + '% - 4px)';
        segPillEl.style.transform = 'translateX(' + (activeIdx * 100) + '%)';
        return;
      }
      if (instant) segPillEl.classList.add('is-instant');
      segPillEl.style.width = w + 'px';
      segPillEl.style.transform = 'translate3d(' + left + 'px, 3px, 0)';
      if (instant) {
        requestAnimationFrame(function () {
          segPillEl.classList.remove('is-instant');
        });
      }
    }

    function hideSonner() {
      if (state.sonnerTimer) {
        clearTimeout(state.sonnerTimer);
        state.sonnerTimer = null;
      }
      if (sonnerEl) {
        sonnerEl.classList.remove('is-visible', 'is-master', 'is-review');
        sonnerEl.setAttribute('aria-hidden', 'true');
      }
    }

    function showSonnerUndo(dir) {
      if (!sonnerEl || !sonnerMsgEl) return;
      const isRight = dir === 'right';
      sonnerMsgEl.textContent = isRight ? '已记为吃透' : '已收入待复盘';
      sonnerEl.classList.remove('is-master', 'is-review', 'is-visible');
      sonnerEl.classList.add(isRight ? 'is-master' : 'is-review');
      void sonnerEl.offsetWidth;
      sonnerEl.classList.add('is-visible');
      sonnerEl.setAttribute('aria-hidden', 'false');
      if (state.sonnerTimer) clearTimeout(state.sonnerTimer);
      state.sonnerTimer = setTimeout(hideSonner, 2400);
    }

    function resetDockCoupling() {
      if (state.vibeTimer) {
        clearTimeout(state.vibeTimer);
        state.vibeTimer = null;
      }
      [masterCircleEl, reviewCircleEl].forEach(function (el) {
        if (!el) return;
        el.classList.remove('is-coupled', 'is-threshold-vibe');
        el.style.transform = '';
        el.style.boxShadow = '';
      });
    }

    function updateDockCoupling(dx, absP) {
      const coupleThreshold = 0.15;
      if (absP <= coupleThreshold) {
        resetDockCoupling();
        return;
      }
      const t = Math.min(1, (absP - coupleThreshold) / 0.70);
      const scale = (1 + 0.14 * t).toFixed(3);
      if (dx > 0) {
        if (masterCircleEl) {
          masterCircleEl.classList.add('is-coupled');
          masterCircleEl.style.transform = 'scale(' + scale + ')';
          masterCircleEl.style.boxShadow = '0 10px 26px rgba(12, 110, 84, ' + (0.26 + 0.26 * t).toFixed(2) + ')';
        }
        if (reviewCircleEl) {
          reviewCircleEl.classList.remove('is-coupled', 'is-threshold-vibe');
          reviewCircleEl.style.transform = '';
          reviewCircleEl.style.boxShadow = '';
        }
      } else if (dx < 0) {
        if (reviewCircleEl) {
          reviewCircleEl.classList.add('is-coupled');
          reviewCircleEl.style.transform = 'scale(' + scale + ')';
          reviewCircleEl.style.boxShadow =
            '0 10px 24px rgba(180, 83, 9, ' + (0.14 + 0.28 * t).toFixed(2) + '), inset 0 0 0 1.4px rgba(180, 83, 9, 0.44)';
        }
        if (masterCircleEl) {
          masterCircleEl.classList.remove('is-coupled', 'is-threshold-vibe');
          masterCircleEl.style.transform = '';
          masterCircleEl.style.boxShadow = '';
        }
      }
    }

    function triggerThresholdVibe(dx) {
      const target = dx > 0 ? masterCircleEl : reviewCircleEl;
      if (!target) return;
      target.classList.remove('is-threshold-vibe');
      void target.offsetWidth;
      target.classList.add('is-threshold-vibe');
      if (state.vibeTimer) clearTimeout(state.vibeTimer);
      state.vibeTimer = setTimeout(function () {
        if (target) target.classList.remove('is-threshold-vibe');
      }, 240);
    }

    function buildQueue(includeMastered, forceCardId) {
      const progress = getProgressSafe();
      const masteredSet = new Set(progress.masteredIds);
      const reviewSet = new Set(progress.reviewIds);
      const rawAll = getDeckCardsSafe(state.reviewOnly ? 'all' : state.category);

      let list;
      if (state.reviewOnly) {
        list = rawAll.filter(function (c) { return reviewSet.has(c.id); });
      } else if (includeMastered) {
        list = rawAll.slice();
      } else {
        // 优先未吃透卡片：未见过 + 待复盘，已吃透不重复打扰
        const unseen = [];
        const toReview = [];
        for (let i = 0; i < rawAll.length; i++) {
          const c = rawAll[i];
          if (reviewSet.has(c.id)) toReview.push(c);
          else if (!masteredSet.has(c.id)) unseen.push(c);
        }
        list = unseen.concat(toReview);
      }

      if (forceCardId) {
        const allCards = getDeckCardsSafe('all');
        const target = allCards.find(function (c) { return c.id === forceCardId; });
        if (target) {
          list = [target].concat(list.filter(function (c) { return c.id !== forceCardId; }));
        }
      }

      state.queue = list;
      state.totalInRound = list.length;
      state.roundCompleted = 0;
      state.isFlipped = false;
      state.isCommitting = false;
    }

    function updateHeader() {
      const progress = getProgressSafe();
      const done = Math.max(0, progress.todayDone);
      const ratio = Math.min(1, done / DAILY_GOAL);
      const offset = RING_CIRCUMFERENCE * (1 - ratio);

      if (ringFillEl) {
        ringFillEl.style.strokeDashoffset = offset.toFixed(2);
        ringFillEl.classList.toggle('is-complete', done >= DAILY_GOAL);
      }
      if (progTextEl) {
        if (state.reviewOnly) {
          progTextEl.innerHTML =
            '<strong class="is-amber">复盘专项</strong>' +
            '<span class="sqx-m-prog-sub"> · 剩余 ' + state.queue.length + ' 张</span>';
        } else {
          progTextEl.innerHTML =
            '今日 <strong>' + done + '</strong><span class="sqx-m-prog-sub">/' + DAILY_GOAL + ' 张</span>';
        }
      }
      if (masteredStatEl) masteredStatEl.textContent = '已吃透 ' + progress.masteredIds.length;
      if (reviewStatEl) reviewStatEl.textContent = '复盘 ' + progress.reviewIds.length;
      if (reviewToggleBtn) {
        reviewToggleBtn.classList.toggle('is-active', state.reviewOnly);
        reviewToggleBtn.disabled = !state.reviewOnly && progress.reviewIds.length === 0;
      }
      if (reviewBannerEl) {
        reviewBannerEl.hidden = !state.reviewOnly;
      }

      // 更新底部操作坞状态
      const hasCard = state.queue.length > 0;
      if (undoBtn) undoBtn.disabled = state.undoStack.length === 0 || state.isCommitting;
      if (reviewBtn) reviewBtn.disabled = !hasCard || state.isCommitting;
      if (flipBtn) {
        flipBtn.disabled = !hasCard || state.isCommitting;
        flipBtn.classList.toggle('is-flipped', state.isFlipped && hasCard);
      }
      if (masterBtn) masterBtn.disabled = !hasCard || state.isCommitting;
    }

    function clearTopBindings() {
      resetDockCoupling();
      if (state.destroyTopSwipe) {
        try { state.destroyTopSwipe(); } catch (_) {}
        state.destroyTopSwipe = null;
      }
      if (state.cancelSettleTimer) {
        clearTimeout(state.cancelSettleTimer);
        state.cancelSettleTimer = null;
      }
    }

    function applyUnderCardDepth(absProgress) {
      const p = Math.max(0, Math.min(1, absProgress));
      const c1 = stackEl.querySelector('.sqx-m-card[data-depth="1"]');
      const c2 = stackEl.querySelector('.sqx-m-card[data-depth="2"]');
      if (c1) {
        const sc1 = 0.95 + 0.05 * p;
        const ty1 = 10 * (1 - p);
        c1.style.transform = 'translate3d(0, ' + ty1.toFixed(2) + 'px, 0) scale(' + sc1.toFixed(4) + ')';
        c1.style.opacity = (0.94 + 0.06 * p).toFixed(3);
      }
      if (c2) {
        const sc2 = 0.90 + 0.05 * p;
        const ty2 = 20 - 10 * p;
        c2.style.transform = 'translate3d(0, ' + ty2.toFixed(2) + 'px, 0) scale(' + sc2.toFixed(4) + ')';
        c2.style.opacity = (0.86 + 0.08 * p).toFixed(3);
      }
    }

    function resetUnderCardDepth(smooth) {
      const c1 = stackEl.querySelector('.sqx-m-card[data-depth="1"]');
      const c2 = stackEl.querySelector('.sqx-m-card[data-depth="2"]');
      [c1, c2].forEach(function (el) {
        if (!el) return;
        if (smooth) el.classList.add('is-settling');
        el.style.transform = '';
        el.style.opacity = '';
        if (smooth) {
          setTimeout(function () { el.classList.remove('is-settling'); }, 340);
        }
      });
    }

    function updateTopDragVisuals(cardEl, dx, dy, progress) {
      const absP = Math.min(1, Math.abs(
        typeof progress === 'number' && !Number.isNaN(progress) ? progress : dx / 110
      ));
      const rot = dx * 0.045;
      const dampY = dy * 0.28;

      cardEl.classList.remove('is-settling');
      cardEl.style.transform =
        'translate3d(' + dx.toFixed(1) + 'px, ' + dampY.toFixed(1) + 'px, 0) rotate(' + rot.toFixed(2) + 'deg)';

      const rightStamp = cardEl.querySelector('.sqx-m-stamp.is-right');
      const leftStamp = cardEl.querySelector('.sqx-m-stamp.is-left');
      const rightAlpha = dx > 0 ? Math.min(1, Math.max(0, (absP - 0.08) / 0.64)) : 0;
      const leftAlpha = dx < 0 ? Math.min(1, Math.max(0, (absP - 0.08) / 0.64)) : 0;

      if (rightStamp) {
        rightStamp.style.opacity = rightAlpha.toFixed(3);
        rightStamp.style.transform = 'rotate(-3.5deg) scale(' + (0.88 + 0.12 * rightAlpha).toFixed(3) + ')';
      }
      if (leftStamp) {
        leftStamp.style.opacity = leftAlpha.toFixed(3);
        leftStamp.style.transform = 'rotate(3.5deg) scale(' + (0.88 + 0.12 * leftAlpha).toFixed(3) + ')';
      }

      cardEl.style.setProperty('--drag-right', rightAlpha.toFixed(3));
      cardEl.style.setProperty('--drag-left', leftAlpha.toFixed(3));
      cardEl.style.setProperty('--drag-abs', Math.max(rightAlpha, leftAlpha).toFixed(3));

      applyUnderCardDepth(absP);
      updateDockCoupling(dx, absP);

      // 越过提交阈值时的微触觉刻度反馈与操作坞按钮微震共振
      if (absP >= 0.85 && !state.crossedThreshold) {
        state.crossedThreshold = true;
        haptic('tick');
        triggerThresholdVibe(dx);
      } else if (absP < 0.68 && state.crossedThreshold) {
        state.crossedThreshold = false;
      }
    }

    function toggleFlip() {
      if (state.isCommitting || state.queue.length === 0) return;
      const topCardEl = stackEl.querySelector('.sqx-m-card[data-depth="0"]');
      if (!topCardEl) return;
      const inner = topCardEl.querySelector('.sqx-m-card-inner');
      if (!inner) return;
      state.isFlipped = !state.isFlipped;
      inner.classList.toggle('is-flipped', state.isFlipped);
      haptic('flip');
      updateHeader();
    }

    function commitTopCard(dir, fromGesture) {
      if (state.isCommitting || state.queue.length === 0) return;
      const card = state.queue[0];
      const topCardEl = stackEl.querySelector('.sqx-m-card[data-depth="0"]');
      state.isCommitting = true;
      state.crossedThreshold = false;
      clearTopBindings();
      updateHeader();

      const isRight = dir === 'right';
      haptic(isRight ? 'commitOk' : 'commitReview');

      const status = isRight ? 'mastered' : 'review';
      const nextProgress = markCardSafe(card.id, status);
      state.undoStack.push({ card: card, dir: dir });
      if (state.undoStack.length > 30) state.undoStack.shift();
      showSonnerUndo(dir);

      if (typeof options.onProgressChange === 'function') {
        try { options.onProgressChange(nextProgress); } catch (_) {}
      }

      const advanceNow = function () {
        state.queue.shift();
        state.roundCompleted += 1;
        state.isFlipped = false;
        state.isCommitting = false;
        state.lastDx = 0;
        renderStack();
        updateHeader();
      };

      const alreadyFar = fromGesture && Math.abs(state.lastDx) > 260;
      if (topCardEl && !alreadyFar) {
        const stamp = topCardEl.querySelector(isRight ? '.sqx-m-stamp.is-right' : '.sqx-m-stamp.is-left');
        if (stamp) {
          stamp.style.opacity = '1';
          stamp.style.transform = (isRight ? 'rotate(-3.5deg)' : 'rotate(3.5deg)') + ' scale(1)';
        }
        topCardEl.style.setProperty(isRight ? '--drag-right' : '--drag-left', '1');
        topCardEl.style.setProperty('--drag-abs', '1');
        topCardEl.classList.add('is-flying-out');

        const flyX = isRight ? 460 : -460;
        const flyRot = isRight ? 18 : -18;
        requestAnimationFrame(function () {
          topCardEl.style.transform = 'translate3d(' + flyX + 'px, -22px, 0) rotate(' + flyRot + 'deg)';
          topCardEl.style.opacity = '0';
          applyUnderCardDepth(1);
        });

        state.commitTimer = setTimeout(advanceNow, 240);
      } else {
        advanceNow();
      }
    }

    function undoLastCard() {
      if (state.isCommitting || state.undoStack.length === 0) return;
      hideSonner();
      const last = state.undoStack.pop();
      if (!last || !last.card) return;
      haptic('pluck');
      const nextProgress = markCardSafe(last.card.id, 'undo');
      if (typeof options.onProgressChange === 'function') {
        try { options.onProgressChange(nextProgress); } catch (_) {}
      }
      // 移除可能重复的项并插回牌堆顶
      state.queue = [last.card].concat(state.queue.filter(function (c) { return c.id !== last.card.id; }));
      state.roundCompleted = Math.max(0, state.roundCompleted - 1);
      state.isFlipped = false;
      state.incomingUndoDir = last.dir || 'right';
      renderStack();
      updateHeader();
    }

    function renderCompleteState() {
      const progress = getProgressSafe();
      const revCount = progress.reviewIds.length;
      const catObj = CATEGORIES.find(function (c) { return c.key === state.category; });
      const catName = state.reviewOnly ? '待复盘卡片' : (catObj ? catObj.label : '全部');

      stackEl.innerHTML =
        '<div class="sqx-m-done">' +
          '<div class="sqx-m-done-emblem" aria-hidden="true">' +
            '<svg viewBox="0 0 88 88" width="76" height="76" fill="none">' +
              '<circle cx="44" cy="44" r="39" stroke="rgba(12,110,84,0.12)" stroke-width="5"/>' +
              '<circle cx="44" cy="44" r="39" stroke="#0c6e54" stroke-width="5" stroke-linecap="round" stroke-dasharray="245" stroke-dashoffset="0" class="sqx-m-done-ring"/>' +
              '<circle cx="44" cy="44" r="29" stroke="rgba(0,113,227,0.16)" stroke-width="1.5" stroke-dasharray="4 4"/>' +
              '<path d="M31 45.2 39.8 54 57.5 35.5" stroke="#0c6e54" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>' +
            '</svg>' +
          '</div>' +
          '<h3 class="sqx-m-done-title">' +
            (state.reviewOnly ? '复盘队列已清空' : esc(catName) + '本组已刷完') +
          '</h3>' +
          '<p class="sqx-m-done-sub">' +
            (revCount > 0
              ? '当前有 ' + revCount + ' 张标记待巩固的卡片，趁记忆鲜活再过一遍效果最佳。'
              : '今日目标稳步推进中，可切换其他专题或再刷一组巩固直觉。') +
          '</p>' +
          '<div class="sqx-m-done-metrics font-num">' +
            '<div class="sqx-m-done-metric">' +
              '<strong>' + progress.todayDone + '</strong>' +
              '<span>今日完成</span>' +
            '</div>' +
            '<div class="sqx-m-done-metric">' +
              '<strong class="is-green">' + progress.masteredIds.length + '</strong>' +
              '<span>累计吃透</span>' +
            '</div>' +
            '<div class="sqx-m-done-metric">' +
              '<strong class="is-amber">' + revCount + '</strong>' +
              '<span>待复盘</span>' +
            '</div>' +
          '</div>' +
          '<div class="sqx-m-done-actions">' +
            (revCount > 0
              ? '<button type="button" class="sqx-m-btn-primary" data-done-action="review">复盘待巩固 (' + revCount + ')</button>'
              : '') +
            '<button type="button" class="' + (revCount > 0 ? 'sqx-m-btn-secondary' : 'sqx-m-btn-primary') + '" data-done-action="again">再刷一组</button>' +
          '</div>' +
        '</div>';

      const reviewNowBtn = stackEl.querySelector('[data-done-action="review"]');
      const againBtn = stackEl.querySelector('[data-done-action="again"]');
      if (reviewNowBtn) {
        reviewNowBtn.addEventListener('click', function () {
          haptic('pluck');
          state.reviewOnly = true;
          buildQueue(false);
          renderStack();
          updateHeader();
        });
      }
      if (againBtn) {
        againBtn.addEventListener('click', function () {
          haptic('pluck');
          state.reviewOnly = false;
          buildQueue(true);
          renderStack();
          updateHeader();
        });
      }
    }

    function wireTopCard(topCardEl, card) {
      let downChoiceIdx = -1;
      let downFlipBack = false;
      let downX = 0;
      let downY = 0;
      let draggedPastThreshold = false;
      let lastDragEndAt = 0;
      let choiceHandledAt = 0;
      let flipHandledAt = 0;

      function selectChoice(idx) {
        if (idx < 0 || Number.isNaN(idx)) return;
        choiceHandledAt = performance.now();
        state.selectedChoiceByCardId[card.id] = idx;
        haptic('pluck');
        renderStack();
      }

      // 仅记录落点与位移，绝不阻断 pointerdown 冒泡，保证手指落在 A/B/C/D 选项区也能丝滑横滑
      function onCardPointerDown(e) {
        downX = e.clientX;
        downY = e.clientY;
        draggedPastThreshold = false;
        const target = e.target;
        const optEl = target && typeof target.closest === 'function'
          ? target.closest('.sqx-m-opt, .sqx-m-choice')
          : null;
        downChoiceIdx = optEl ? Number(optEl.getAttribute('data-choice-idx')) : -1;
        if (Number.isNaN(downChoiceIdx)) downChoiceIdx = -1;
        downFlipBack = Boolean(
          target && typeof target.closest === 'function' &&
          target.closest('[data-action="flip-back"]')
        );
      }

      function onCardPointerMove(e) {
        if (draggedPastThreshold) return;
        if (Math.hypot(e.clientX - downX, e.clientY - downY) >= 8) {
          draggedPastThreshold = true;
        }
      }

      topCardEl.addEventListener('pointerdown', onCardPointerDown, true);
      topCardEl.addEventListener('pointermove', onCardPointerMove, true);

      // 选项点击与键盘辅助：横滑超过 8px 时严格拦截 click；轻点 < 8px 仅选中该项不触发翻面
      const choiceEls = topCardEl.querySelectorAll('.sqx-m-opt, .sqx-m-choice');
      choiceEls.forEach(function (optEl) {
        optEl.addEventListener('click', function (e) {
          const now = performance.now();
          if (draggedPastThreshold || now - lastDragEndAt < 220) {
            e.preventDefault();
            e.stopPropagation();
            return;
          }
          e.stopPropagation();
          if (now - choiceHandledAt < 180) return;
          const idx = Number(optEl.getAttribute('data-choice-idx'));
          selectChoice(idx);
        });
        optEl.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            e.stopPropagation();
            const idx = Number(optEl.getAttribute('data-choice-idx'));
            selectChoice(idx);
          }
        });
      });

      const flipBackBtn = topCardEl.querySelector('[data-action="flip-back"]');
      if (flipBackBtn) {
        flipBackBtn.addEventListener('click', function (e) {
          const now = performance.now();
          if (draggedPastThreshold || now - lastDragEndAt < 220) {
            e.preventDefault();
            e.stopPropagation();
            return;
          }
          e.stopPropagation();
          if (now - flipHandledAt < 180) return;
          flipHandledAt = now;
          toggleFlip();
        });
        flipBackBtn.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            e.stopPropagation();
            flipHandledAt = performance.now();
            toggleFlip();
          }
        });
      }

      const swipeHandlers = {
        onDrag: function (dx, dy, progress) {
          if (state.isCommitting) return;
          state.lastDragTickAt = performance.now();
          state.lastDx = Number(dx) || 0;
          if (Math.hypot(state.lastDx, Number(dy) || 0) >= 8) {
            draggedPastThreshold = true;
          }
          updateTopDragVisuals(topCardEl, state.lastDx, Number(dy) || 0, progress);
        },
        onCommit: function (dir) {
          lastDragEndAt = performance.now();
          draggedPastThreshold = true;
          commitTopCard(dir === 'left' ? 'left' : 'right', true);
        },
        onCancel: function () {
          if (state.isCommitting) return;
          if (draggedPastThreshold || Math.abs(state.lastDx) >= 8) {
            lastDragEndAt = performance.now();
          }
          state.crossedThreshold = false;
          resetDockCoupling();
          resetUnderCardDepth(true);

          // 若 spring-engine.js 不驱动 onDrag 回弹帧，40ms 后以自身弹簧过渡平滑回位并清零印章
          const cancelStamp = performance.now();
          if (state.cancelSettleTimer) clearTimeout(state.cancelSettleTimer);
          state.cancelSettleTimer = setTimeout(function () {
            if (state.lastDragTickAt <= cancelStamp) {
              const stampR = topCardEl.querySelector('.sqx-m-stamp.is-right');
              const stampL = topCardEl.querySelector('.sqx-m-stamp.is-left');
              if (stampR) stampR.style.opacity = '0';
              if (stampL) stampL.style.opacity = '0';
              topCardEl.style.setProperty('--drag-right', '0');
              topCardEl.style.setProperty('--drag-left', '0');
              topCardEl.style.setProperty('--drag-abs', '0');
              if (Math.abs(state.lastDx) > 0.5) {
                topCardEl.classList.add('is-settling');
                topCardEl.style.transform = 'translate3d(0, 0, 0) rotate(0deg)';
                state.lastDx = 0;
                setTimeout(function () {
                  topCardEl.classList.remove('is-settling');
                }, 360);
              }
            }
          }, 40);
        },
        onTap: function () {
          if (draggedPastThreshold) return;
          if (downChoiceIdx >= 0 && !state.isFlipped) {
            selectChoice(downChoiceIdx);
            return;
          }
          if (downFlipBack) {
            flipHandledAt = performance.now();
          }
          toggleFlip();
        },
      };

      const attachFn =
        root.SQX_SPRING && typeof root.SQX_SPRING.attachSwipeCard === 'function'
          ? root.SQX_SPRING.attachSwipeCard
          : attachSwipeFallback;

      const destroySwipe = attachFn(topCardEl, swipeHandlers);
      state.destroyTopSwipe = function () {
        topCardEl.removeEventListener('pointerdown', onCardPointerDown, true);
        topCardEl.removeEventListener('pointermove', onCardPointerMove, true);
        if (typeof destroySwipe === 'function') destroySwipe();
      };
    }

    function renderStack() {
      clearTopBindings();
      if (state.queue.length === 0) {
        renderCompleteState();
        return;
      }

      const progress = getProgressSafe();
      const reviewSet = new Set(progress.reviewIds);
      const visible = state.queue.slice(0, 3);
      const total = Math.max(state.totalInRound, state.roundCompleted + state.queue.length);

      // 按底层到顶层写入 DOM，保证 z-index 与自然叠放一致
      const htmlParts = [];
      for (let depth = visible.length - 1; depth >= 0; depth--) {
        const card = visible[depth];
        const cardIdx = state.roundCompleted + depth;
        const picked = depth === 0 ? state.selectedChoiceByCardId[card.id] : undefined;
        const flipped = depth === 0 ? state.isFlipped : false;
        htmlParts.push(buildCardMarkup(card, depth, cardIdx, total, reviewSet, picked, flipped));
      }
      stackEl.innerHTML = htmlParts.join('');

      const topCardEl = stackEl.querySelector('.sqx-m-card[data-depth="0"]');
      if (!topCardEl) return;

      // 撤回飞回动效
      if (state.incomingUndoDir) {
        const fromX = state.incomingUndoDir === 'right' ? 340 : -340;
        const fromRot = state.incomingUndoDir === 'right' ? 14 : -14;
        state.incomingUndoDir = null;
        topCardEl.style.transform = 'translate3d(' + fromX + 'px, -16px, 0) rotate(' + fromRot + 'deg)';
        topCardEl.style.opacity = '0';
        // 强制回流后弹性飞回堆顶
        void topCardEl.offsetWidth;
        topCardEl.classList.add('is-settling');
        topCardEl.style.transform = 'translate3d(0, 0, 0) rotate(0deg)';
        topCardEl.style.opacity = '1';
        setTimeout(function () {
          topCardEl.classList.remove('is-settling');
          topCardEl.style.transform = '';
          topCardEl.style.opacity = '';
        }, 380);
      } else if (state.highlightTop) {
        state.highlightTop = false;
        topCardEl.classList.add('is-focus-pulse');
        setTimeout(function () { topCardEl.classList.remove('is-focus-pulse'); }, 620);
      }

      wireTopCard(topCardEl, visible[0]);
    }

    function setCategory(catKey, opts2) {
      const valid = CATEGORIES.some(function (c) { return c.key === catKey; }) ? catKey : 'all';
      const silent = opts2 && opts2.silent;
      if (!silent) haptic('tick');
      state.category = valid;
      state.reviewOnly = false;
      segBtns.forEach(function (b) {
        const on = b.getAttribute('data-cat') === valid;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      positionSegPill(false);
      buildQueue(false, opts2 && opts2.focusCardId);
      renderStack();
      updateHeader();
    }

    function focusCard(cardId, focusOpts) {
      if (!cardId) return;
      const fo = focusOpts || {};
      state.category = 'all';
      state.reviewOnly = Boolean(fo.reviewMode);
      segBtns.forEach(function (b) {
        const on = b.getAttribute('data-cat') === 'all';
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      positionSegPill(false);
      state.highlightTop = true;
      buildQueue(false, cardId);
      renderStack();
      updateHeader();
    }

    function refresh() {
      buildQueue(false);
      renderStack();
      updateHeader();
    }

    // 分段切换点击
    segEl.addEventListener('click', function (e) {
      const btn = e.target.closest('.sqx-m-seg-btn');
      if (!btn) return;
      const cat = btn.getAttribute('data-cat');
      if (cat && (cat !== state.category || state.reviewOnly)) {
        setCategory(cat);
      }
    });

    // 进度条复盘胶囊一键切换复盘队列
    if (reviewToggleBtn) {
      reviewToggleBtn.addEventListener('click', function () {
        const progress = getProgressSafe();
        if (!state.reviewOnly && progress.reviewIds.length === 0) return;
        haptic('tick');
        state.reviewOnly = !state.reviewOnly;
        buildQueue(false);
        renderStack();
        updateHeader();
      });
    }

    // 复盘专场提示条「返回全部」
    if (exitReviewBtn) {
      exitReviewBtn.addEventListener('click', function () {
        if (!state.reviewOnly) return;
        haptic('tick');
        state.reviewOnly = false;
        buildQueue(false);
        renderStack();
        updateHeader();
      });
    }

    // 桌面预览与外接键盘快捷键（仅在「今日」页签激活且无输入聚焦时生效）
    function onDeckKeyDown(e) {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      if (!hostEl.isConnected || hostEl.offsetParent === null) return;
      const shell = typeof hostEl.closest === 'function' ? hostEl.closest('.sqx-m-shell') : null;
      if (shell && shell.classList.contains('is-spotlight-open')) return;

      const activeEl = document.activeElement;
      if (activeEl) {
        const tag = (activeEl.tagName || '').toUpperCase();
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || activeEl.isContentEditable) {
          return;
        }
      }

      const key = e.key;
      const code = e.code;
      if (code === 'Space' || key === ' ') {
        if (activeEl && typeof activeEl.closest === 'function' && activeEl.closest('button, .sqx-m-opt, .sqx-m-choice, [data-action="flip-back"]')) {
          return;
        }
        e.preventDefault();
        toggleFlip();
      } else if (key === 'ArrowRight') {
        e.preventDefault();
        commitTopCard('right');
      } else if (key === 'ArrowLeft') {
        e.preventDefault();
        commitTopCard('left');
      } else if (key === 'z' || key === 'Z') {
        e.preventDefault();
        undoLastCard();
      }
    }
    root.addEventListener('keydown', onDeckKeyDown);

    // Sonner 轻提示单手撤销
    if (sonnerUndoBtn) {
      sonnerUndoBtn.addEventListener('click', function () {
        undoLastCard();
      });
    }

    // 底部拇指操作坞点击
    dockEl.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-dock]');
      if (!btn || btn.disabled) return;
      const action = btn.getAttribute('data-dock');
      if (action === 'undo') undoLastCard();
      else if (action === 'review') commitTopCard('left');
      else if (action === 'flip') toggleFlip();
      else if (action === 'master') commitTopCard('right');
    });

    // 响应外部进度事件（如「我的」页面重置进度）
    function onExternalProgress() {
      updateHeader();
    }
    root.addEventListener('sqx-native-progress', onExternalProgress);

    function onResize() {
      positionSegPill(true);
    }
    root.addEventListener('resize', onResize);

    // 首次初始化
    buildQueue(false, options.focusCardId);
    renderStack();
    updateHeader();
    requestAnimationFrame(function () { positionSegPill(true); });

    function destroy() {
      clearTopBindings();
      hideSonner();
      if (segSlider && typeof segSlider.destroy === 'function') {
        try { segSlider.destroy(); } catch (_) {}
        segSlider = null;
      }
      if (state.commitTimer) clearTimeout(state.commitTimer);
      root.removeEventListener('keydown', onDeckKeyDown);
      root.removeEventListener('sqx-native-progress', onExternalProgress);
      root.removeEventListener('resize', onResize);
      hostEl._sqxDeckDestroy = null;
    }
    hostEl._sqxDeckDestroy = destroy;

    return {
      destroy: destroy,
      refresh: refresh,
      setCategory: setCategory,
      focusCard: focusCard,
      resetSession: function () {
        hideSonner();
        state.undoStack = [];
        state.selectedChoiceByCardId = Object.create(null);
        state.reviewOnly = false;
        buildQueue(false);
        renderStack();
        updateHeader();
      },
    };
  }

  root.SQX_MOBILE_DECK = {
    mount: mount,
  };
})(window);
