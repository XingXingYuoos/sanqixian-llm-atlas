/* ============================================================================
 * 三七弦 · 桌面端原生全局 ⌘K Spotlight 命令面板 (command-palette.js) v2.0 Flagship
 * 暴露接口：window.SQX_COMMAND_PALETTE & window.SQX_DESKTOP_PALETTE
 *          = { init, open, close, toggle, isOpen, refresh, getStats }
 * 特性：⌘K / Ctrl+K 全局呼出 · Apple Sequoia 光学毛玻璃 (saturate(180%) blur(28px))
 *       全库离线零延迟索引（18 算子 / 154 模型 / 5 深潜 / 6 沙盘 / 59 面经 / 312 榜单
 *       / 49 研发故事 / 32 经典论文 / 10 工程专栏 / 10 十关微课 + 工作台快捷指令）
 *       7 组即时分类胶囊 · 右侧实时规格预览卡 · 零裸 TeX · 全键盘操控
 * ============================================================================ */
(function (root) {
  'use strict';

  const GROUP_ORDER = [
    'operator',
    'model',
    'deep',
    'sandbox',
    'interview',
    'benchmark',
    'story',
    'paper',
    'blog',
    'journey',
    'action',
  ];

  const GROUP_BASE_LABELS = {
    operator: '手撕算子',
    model: '模型架构',
    deep: '五层深潜',
    sandbox: '排障沙盘',
    interview: '大厂面经',
    benchmark: '前沿榜单',
    story: '研发故事',
    paper: '经典论文',
    blog: '工程专栏',
    journey: '十关微课',
    action: '工作台指令',
  };

  const FILTER_TABS = [
    { id: 'all', label: '全部', types: null },
    { id: 'operator', label: '算子', types: ['operator'] },
    { id: 'model', label: '模型', types: ['model', 'benchmark'] },
    { id: 'deep', label: '深潜沙盘', types: ['deep', 'sandbox'] },
    { id: 'interview', label: '面经', types: ['interview'] },
    { id: 'library', label: '故事论文', types: ['story', 'paper', 'blog', 'journey'] },
    { id: 'action', label: '指令', types: ['action'] },
  ];

  const COMPANY_LABELS = {
    openai: 'OpenAI',
    anthropic: 'Anthropic',
    google: 'Google / DeepMind',
    meta: 'Meta',
    deepseek: 'DeepSeek',
    alibaba: 'Alibaba / Qwen',
    xai: 'xAI',
  };

  const BLOG_CATEGORY_META = {
    interview: { label: '面经拆解', hex: '#d4881a' },
    prep: { label: '备战指南', hex: '#0c6e54' },
    engineering: { label: '架构手记', hex: '#3961df' },
    changelog: { label: '站点更新', hex: '#7048d6' },
  };

  const WORKSPACE_ACTIONS = [
    {
      type: 'action',
      id: 'act-nav-today',
      title: '返回今日学习总览',
      subtitle: '回到桌面主概览，查看连续打卡、今日计划、待深挖队列与全库进度',
      meta: '⌘1',
      hex: '#0071e3',
      primary: true,
      keywords: 'today overview home dashboard summary 今日 总览 主页 首页 返回 学习',
      payload: { action: 'mode', mode: 'overview' },
    },
    {
      type: 'action',
      id: 'act-toggle-theme',
      title: '切换浅色 / 黑曜石暗场',
      subtitle: '在 Apple Sequoia 光学浅色与 Linear 黑曜石暗场外观之间即时切换',
      meta: '外观',
      hex: '#0071e3',
      primary: true,
      keywords: 'theme dark light appearance obsidian 暗场 浅色 外观 主题 切换 黑曜石',
      payload: { action: 'toggle-theme' },
    },
    {
      type: 'action',
      id: 'act-check-update',
      title: '检查客户端更新',
      subtitle: '核验三七弦桌面客户端最新发行版与离线知识库热更新状态',
      meta: '更新',
      hex: '#0c6e54',
      primary: true,
      keywords: 'update upgrade version release check 更新 升级 版本 客户端 检查',
      payload: { action: 'check-update' },
    },
    {
      type: 'action',
      id: 'act-cloud-sync',
      title: '同步三七弦云端账号',
      subtitle: '拉取与推送云端账号学习进度、刷题记录、个人笔记与跨端书签',
      meta: '云同步',
      hex: '#3961df',
      primary: true,
      keywords: 'sync cloud account login auth backup 同步 云端 账号 登录 进度 三七弦',
      payload: { action: 'cloud-sync' },
    },
    {
      type: 'action',
      id: 'act-toggle-sidebar',
      title: '折叠/展开左侧边栏',
      subtitle: '在宽屏阅读与完整导航侧边栏之间切换',
      meta: '⌘\\',
      hex: '#6e6e73',
      primary: true,
      keywords: 'sidebar rail nav collapse expand toggle 折叠 展开 侧边栏 边栏 导航',
      payload: { action: 'toggle-sidebar' },
    },
    {
      type: 'action',
      id: 'act-reset-split',
      title: '重置分屏比例',
      subtitle: '将可拖拽双栏分割线平滑回弹至默认黄金工作比例',
      meta: '布局',
      hex: '#6e6e73',
      primary: true,
      keywords: 'split reset layout ratio pane 分屏 重置 比例 布局 双栏',
      payload: { action: 'reset-split' },
    },
    {
      type: 'action',
      id: 'act-toggle-sound',
      title: '切换丝弦微音效反馈',
      subtitle: '开启或关闭刻度吸附、翻卡与切块时的极克制丝弦微响',
      meta: '音频',
      hex: '#0e84a2',
      primary: false,
      keywords: 'sound audio sfx haptics mute 音效 静音 触觉 丝弦',
      payload: { action: 'toggle-sound' },
    },
    {
      type: 'action',
      id: 'act-mode-arena',
      title: '切换至：算子手撕台 (18 题)',
      subtitle: '完整题面、全量公式、张量契约、CUDA/Triton 差异与离线契约自检',
      meta: '⌘2',
      hex: '#0c6e54',
      primary: false,
      keywords: 'arena operator 手撕 算子 pytorch triton cuda',
      payload: { action: 'mode', mode: 'arena' },
    },
    {
      type: 'action',
      id: 'act-mode-workbench',
      title: '切换至：模型架构工作台 (154 台)',
      subtitle: '154 台模型架构组件解剖、双机对照与算子直达',
      meta: '⌘5',
      hex: '#0071e3',
      primary: false,
      keywords: 'workbench model 深解 模型 组件 架构 对比',
      payload: { action: 'mode', mode: 'workbench', subTab: 'models' },
    },
    {
      type: 'action',
      id: 'act-mode-monographs',
      title: '打开：五层深潜专题 (5 篇)',
      subtitle: 'MLA / DeepSeekMoE / KV Serving / RLVR-GRPO / Hybrid-PD + 手算核验',
      meta: '⌘6',
      hex: '#7048d6',
      primary: false,
      keywords: 'deep monograph module 五层 深潜 推导 源码 核验 mla moe grpo hybrid',
      payload: { action: 'mode', mode: 'monographs', fallbackMode: 'workbench', subTab: 'modules' },
    },
    {
      type: 'action',
      id: 'act-mode-sandboxes',
      title: '打开：生产排障沙盘 (6 案)',
      subtitle: '70B OOM / 128K TTFT / RAG / TCO / Agent / MoE-GRPO 交互诊断演练',
      meta: '⌘4',
      hex: '#c62b38',
      primary: false,
      keywords: 'sandbox case 排障 沙盘 oom ttft rag tco agent grpo',
      payload: { action: 'mode', mode: 'sandboxes', fallbackMode: 'workbench', subTab: 'sandboxes' },
    },
    {
      type: 'action',
      id: 'act-mode-flashcards',
      title: '切换至：大厂面经精研台 (59 题)',
      subtitle: '无剧透盲测题干、4 点采分清单、3 轮递进追问与 15 分钟限时模拟考',
      meta: '⌘3',
      hex: '#d4881a',
      primary: false,
      keywords: 'interview flashcards 面经 面试 模拟 盲测',
      payload: { action: 'mode', mode: 'flashcards' },
    },
    {
      type: 'action',
      id: 'act-mode-vram',
      title: '切换至：显存与带宽演算台 (154 模型)',
      subtitle: '权重/KV 量化、MoE 并发激活膨胀与 H200/H100/A100/4090 多卡吞吐估算',
      meta: '⌘7',
      hex: '#3961df',
      primary: false,
      keywords: 'vram memory roofline 显存 带宽 h100 h200 a100 4090',
      payload: { action: 'mode', mode: 'vram', subTab: 'calc' },
    },
    {
      type: 'action',
      id: 'act-mode-benchmarks',
      title: '打开：前沿指标榜单 (312 模型)',
      subtitle: '312 台模型 ECI / GPQA / FrontierMath / SWE 排序与对比',
      meta: '榜单',
      hex: '#7048d6',
      primary: false,
      keywords: 'benchmark leaderboard 榜单 雷达 eci gpqa frontiermath swe',
      payload: { action: 'mode', mode: 'vram', subTab: 'bench' },
    },
    {
      type: 'action',
      id: 'act-mode-library',
      title: '打开：知识书库（49 故事 · 32 论文 · 10 专栏 · 10 微课）',
      subtitle: '精读七厂 49 章研发故事、32 篇经典文献、10 篇工程专栏与十关闯关微课',
      meta: '⌘8',
      hex: '#139271',
      primary: false,
      keywords: 'library story paper blog journey 书库 故事 论文 专栏 博客 微课 闯关',
      payload: { action: 'mode', mode: 'library' },
    },
  ];

  const SUB_MAP = {
    '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄',
    '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
    '+': '₊', '-': '₋', '−': '₋', '=': '₌', '(': '₍', ')': '₎',
    a: 'ₐ', e: 'ₑ', h: 'ₕ', i: 'ᵢ', j: 'ⱼ', k: 'ₖ',
    l: 'ₗ', m: 'ₘ', n: 'ₙ', o: 'ₒ', p: 'ₚ', r: 'ᵣ',
    s: 'ₛ', t: 'ₜ', u: 'ᵤ', v: 'ᵥ', x: 'ₓ',
  };

  const SUP_MAP = {
    '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
    '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
    '+': '⁺', '-': '⁻', '−': '⁻', '=': '⁼', '(': '⁽', ')': '⁾',
    T: 'ᵀ', V: 'ⱽ', i: 'ⁱ', n: 'ⁿ', '*': '∗', '⊤': 'ᵀ',
  };

  /* -------------------- Escaping, Zero-Raw-TeX & Highlighting -------------------- */

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function mapAllChars(str, table) {
    let out = '';
    for (let i = 0; i < str.length; i++) {
      const ch = str.charAt(i);
      if (table[ch]) out += table[ch];
      else if (ch === ',') out += ',';
      else return null;
    }
    return out;
  }

  function expandLatexMacros(raw) {
    let s = String(raw == null ? '' : raw);
    if (!s) return '';
    s = s.replace(/\$\$([\s\S]*?)\$\$/g, '$1');
    s = s.replace(/\$([^$\n]{1,180})\$/g, (_m, inner) => {
      if (/[\\^_=+\-×·≤≥≈→{}()]|[A-Za-z]/.test(inner) && !/^\d[\d,.]*$/.test(inner.trim())) {
        return inner;
      }
      return _m;
    });
    for (let pass = 0; pass < 4 && /\\(?:text|mathrm|operatorname|mathbf|mathit|mathcal|mathbb|frac|sqrt)\{/.test(s); pass++) {
      s = s
        .replace(/\\(?:text|mathrm|operatorname|mathbf|mathit|mathcal|mathbb)\{([^{}]*)\}/g, '$1')
        .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1) / ($2)')
        .replace(/\\sqrt\{([^{}]+)\}/g, '√($1)');
    }
    s = s
      .replace(/\\sum\b/g, 'Σ')
      .replace(/\\prod\b/g, 'Π')
      .replace(/\\exp\b/g, 'exp')
      .replace(/\\log\b/g, 'log')
      .replace(/\\ln\b/g, 'ln')
      .replace(/\\cdot\b/g, '·')
      .replace(/\\times\b/g, '×')
      .replace(/\\odot\b/g, '⊙')
      .replace(/\\otimes\b/g, '⊗')
      .replace(/\\leq?\b/g, '≤')
      .replace(/\\geq?\b/g, '≥')
      .replace(/\\neq?\b/g, '≠')
      .replace(/\\approx\b/g, '≈')
      .replace(/\\sim\b/g, '∼')
      .replace(/\\ll\b/g, '≪')
      .replace(/\\gg\b/g, '≫')
      .replace(/\\pm\b/g, '±')
      .replace(/\\infty\b/g, '∞')
      .replace(/\\partial\b/g, '∂')
      .replace(/\\nabla\b/g, '∇')
      .replace(/\\in\b/g, '∈')
      .replace(/\\alpha\b/g, 'α')
      .replace(/\\beta\b/g, 'β')
      .replace(/\\gamma\b/g, 'γ')
      .replace(/\\Gamma\b/g, 'Γ')
      .replace(/\\delta\b/g, 'δ')
      .replace(/\\Delta\b/g, 'Δ')
      .replace(/\\epsilon\b|\\varepsilon\b/g, 'ε')
      .replace(/\\theta\b/g, 'θ')
      .replace(/\\Theta\b/g, 'Θ')
      .replace(/\\lambda\b/g, 'λ')
      .replace(/\\Lambda\b/g, 'Λ')
      .replace(/\\mu\b/g, 'μ')
      .replace(/\\pi\b/g, 'π')
      .replace(/\\Pi\b/g, 'Π')
      .replace(/\\sigma\b/g, 'σ')
      .replace(/\\Sigma\b/g, 'Σ')
      .replace(/\\tau\b/g, 'τ')
      .replace(/\\phi\b|\\varphi\b/g, 'φ')
      .replace(/\\omega\b/g, 'ω')
      .replace(/\\Omega\b/g, 'Ω')
      .replace(/\\top\b/g, 'ᵀ')
      .replace(/\\(?:rightarrow|to)\b/g, '→')
      .replace(/\\leftarrow\b/g, '←')
      .replace(/\\Rightarrow\b/g, '⇒')
      .replace(/\\left|\\right/g, '')
      .replace(/\\,|\\;|\\!|\\quad|\\qquad/g, ' ');
    return s;
  }

  function stripBracedScriptsToPlain(raw) {
    let out = String(raw || '');
    for (let pass = 0; pass < 4 && /[_^]\{/.test(out); pass++) {
      let next = '';
      let i = 0;
      while (i < out.length) {
        const ch = out.charAt(i);
        if ((ch === '_' || ch === '^') && out.charAt(i + 1) === '{') {
          let depth = 0;
          let j = i + 1;
          for (; j < out.length; j++) {
            if (out.charAt(j) === '{') depth++;
            else if (out.charAt(j) === '}') {
              depth--;
              if (depth === 0) break;
            }
          }
          if (depth === 0 && j < out.length) {
            const inner = out.slice(i + 2, j).trim();
            if (ch === '_') {
              const mapped = inner.length <= 6 ? mapAllChars(inner, SUB_MAP) : null;
              next += mapped || (/^[A-Za-z0-9:]+$/.test(inner) ? '_' + inner : '(' + inner + ')');
            } else {
              const mapped = inner.length <= 6 ? mapAllChars(inner, SUP_MAP) : null;
              next += mapped || (/^[\(\[][^\(\)\[\]]+[\)\]]$/.test(inner) ? '^' + inner : '^(' + inner + ')');
            }
            i = j + 1;
            continue;
          }
        }
        next += ch;
        i++;
      }
      out = next;
    }
    return out;
  }

  function cleanPlainText(raw) {
    let s = expandLatexMacros(raw);
    if (!s) return '';
    s = s
      .replace(/\[([^\]]+)\]\((?:https?:\/\/|#)[^)]+\)/g, '$1')
      .replace(/\*\*([^*\n]+?)\*\*/g, '$1')
      .replace(/==([^=\n]+?)==/g, '$1')
      .replace(/`([^`\n]+?)`/g, '$1');
    s = stripBracedScriptsToPlain(s);
    s = s.replace(/\^([0-9TV⊤*])/g, (_m, ch) => SUP_MAP[ch] || ('^' + ch));
    s = s.replace(/([A-Za-zα-ωΑ-Ω])_([0-9ijklmnt])\b/g, (_m, base, ch) => base + (SUB_MAP[ch] || ch));
    return s.replace(/\s+/g, ' ').trim();
  }

  function normalizeMathInput(raw) {
    let s = expandLatexMacros(raw)
      .replace(/\*\*([^*\n]+?)\*\*/g, '$1')
      .replace(/==([^=\n]+?)==/g, '$1');
    if (!s) return '';

    s = s
      .replace(/cᴷV/g, 'c^{KV}')
      .replace(/([A-Za-zα-ωΑ-Ω\)\]])\^([A-Z]{2,5}|nope|rope|post|pre|res|GSPO)\b/g, '$1^{$2}')
      .replace(/([A-Za-zα-ωΑ-Ω\)\]])\^([−\-][0-9]+)/g, '$1^{$2}')
      .replace(/√([A-Z]{2,4})\b/g, '√($1)')
      .replace(/(^|[^A-Za-z0-9_])(KV|AI|BW|HBM|TPOT|TTFT|ITL|FLOPs|Bytes|Cost|Eff|Err|Acc|Eval|Gate|Bias|Attn|Emb|FFN|Expert|TopK|MaxNodes|Waste|Util|TRM|Ctx|IO)_([A-Za-z0-9]+)(?![A-Za-z0-9_])/g, (m, lead, pfx, sub) => {
        if (pfx === 'KV' && (sub === 'Cache' || sub === 'Memory')) return m;
        return `${lead}${pfx}_{${sub}}`;
      });

    if (s.indexOf('^(') !== -1) {
      let out = '';
      for (let i = 0; i < s.length; i++) {
        if (s[i] === '^' && s[i + 1] === '(') {
          let depth = 0;
          let j = i + 1;
          for (; j < s.length; j++) {
            if (s[j] === '(') depth++;
            else if (s[j] === ')') {
              depth--;
              if (depth === 0) break;
            }
          }
          if (depth === 0 && j < s.length) {
            out += '^{' + s.slice(i + 2, j) + '}';
            i = j;
            continue;
          }
        }
        out += s[i];
      }
      s = out;
    }
    return s;
  }

  function stripStrayBraces(html) {
    let out = String(html || '');
    for (let pass = 0; pass < 4; pass++) {
      if (/[_^]\{|\\frac\{|\\(?:text|mathrm|mathbf)\{/.test(out)) {
        out = out
          .replace(/\\(?:text|mathrm|mathbf)\{([^{}]+)\}/g, '$1')
          .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1) / ($2)')
          .replace(/_\{([^{}]+)\}/g, '<sub class="sqx-msub">$1</sub>')
          .replace(/\^\{([^{}]+)\}/g, '<sup class="sqx-msup">$1</sup>');
      } else {
        break;
      }
    }
    if (out.indexOf('^') !== -1) {
      out = out.replace(/(<[^>]+>)|\^([A-Za-z0-9α-ωΑ-Ω⊤*]+)/g, (_m, tag, sup) =>
        tag ? tag : `<sup class="sqx-msup">${sup}</sup>`
      );
    }
    return out;
  }

  function renderFormulaInline(raw) {
    const text = normalizeMathInput(String(raw == null ? '' : raw).trim());
    if (!text) return '';
    let html = '';
    if (root.SQX_MATH && typeof root.SQX_MATH.renderInline === 'function') {
      try {
        html = root.SQX_MATH.renderInline(text);
      } catch (_err) {
        html = esc(cleanPlainText(text));
      }
    } else {
      html = esc(cleanPlainText(text));
    }
    return stripStrayBraces(html);
  }

  function renderFormulaBlock(raw) {
    const text = normalizeMathInput(String(raw == null ? '' : raw).trim());
    if (!text) return '';
    let html = '';
    if (root.SQX_MATH && typeof root.SQX_MATH.renderBlock === 'function') {
      try {
        html = root.SQX_MATH.renderBlock(text);
      } catch (_err) {
        html = renderFormulaInline(text);
      }
    } else {
      html = renderFormulaInline(text);
    }
    return stripStrayBraces(html);
  }

  function highlightMatch(rawText, tokens) {
    const str = String(rawText == null ? '' : rawText);
    if (!str || !tokens || !tokens.length) return esc(str);
    const lower = str.toLowerCase();
    const ranges = [];
    for (let t = 0; t < tokens.length; t++) {
      const tok = tokens[t];
      if (!tok || tok.length < 1) continue;
      let start = 0;
      let hitCount = 0;
      while (hitCount < 4) {
        const idx = lower.indexOf(tok, start);
        if (idx === -1) break;
        ranges.push([idx, idx + tok.length]);
        start = idx + tok.length;
        hitCount++;
      }
    }
    if (!ranges.length) return esc(str);
    ranges.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
    const merged = [ranges[0]];
    for (let i = 1; i < ranges.length; i++) {
      const prev = merged[merged.length - 1];
      if (ranges[i][0] <= prev[1]) {
        if (ranges[i][1] > prev[1]) prev[1] = ranges[i][1];
      } else {
        merged.push(ranges[i]);
      }
    }
    let out = '';
    let cursor = 0;
    for (let i = 0; i < merged.length; i++) {
      const [s, e] = merged[i];
      if (s > cursor) out += esc(str.slice(cursor, s));
      out += `<mark class="sqx-cp-hl">${esc(str.slice(s, e))}</mark>`;
      cursor = e;
    }
    if (cursor < str.length) out += esc(str.slice(cursor));
    return out;
  }

  /* -------------------- Formatting & Platform Helpers -------------------- */

  function getDataApi() {
    return root.SQX_NATIVE_DATA || null;
  }

  function getCompanyHexSafe(name, fallback) {
    const api = getDataApi();
    if (api && typeof api.getCompanyHex === 'function') {
      try {
        const hex = api.getCompanyHex(name);
        if (hex && hex !== '#424245') return hex;
      } catch (_err) {
        /* ignore */
      }
    }
    const s = String(name || '').trim().toLowerCase();
    if (s.indexOf('openai') !== -1 || s.indexOf('gpt') === 0) return '#139271';
    if (s.indexOf('anthropic') !== -1 || s.indexOf('claude') !== -1) return '#d4881a';
    if (s.indexOf('google') !== -1 || s.indexOf('deepmind') !== -1 || s.indexOf('gemini') !== -1) return '#d1453d';
    if (s.indexOf('meta') !== -1 || s.indexOf('llama') !== -1) return '#0e84a2';
    if (s.indexOf('deepseek') !== -1) return '#3961df';
    if (s.indexOf('alibaba') !== -1 || s.indexOf('qwen') !== -1 || s.indexOf('通义') !== -1) return '#7048d6';
    if (s.indexOf('xai') !== -1 || s.indexOf('grok') !== -1) return '#2b303a';
    if (s.indexOf('zhipu') !== -1 || s.indexOf('z.ai') !== -1 || s.indexOf('glm') !== -1) return '#0c6e54';
    return fallback || '#0071e3';
  }

  function formatCtxTokens(tokens) {
    const t = Number(tokens);
    if (!Number.isFinite(t) || t <= 0) return '—';
    if (t >= 999000) {
      const m = t % 1000000 === 0 ? t / 1000000 : t % 1048576 === 0 ? t / 1048576 : t / 1000000;
      const r = Math.round(m * 10) / 10;
      return `${Number.isInteger(r) ? r : r.toFixed(1)}M`;
    }
    if (t >= 1000) {
      const k = t % 1000 === 0 ? t / 1000 : t % 1024 === 0 ? t / 1024 : Math.round(t / 1000);
      return `${Math.round(k)}K`;
    }
    return String(t);
  }

  function formatModelCtx(model) {
    if (!model) return '—';
    if (model.contextLabel && !/^\d{5,}$/.test(String(model.contextLabel).trim())) {
      return String(model.contextLabel).trim();
    }
    const raw = String(model.context == null ? '' : model.context).trim();
    if (/^\d+(\.\d+)?\s*[KM]$/i.test(raw)) return raw.replace(/\s+/g, '').toUpperCase();
    const num = Number(model.contextTokens > 0 ? model.contextTokens : raw.replace(/,/g, ''));
    if (Number.isFinite(num) && num > 0) return formatCtxTokens(num);
    return raw || '—';
  }

  function formatModelParamsMeta(m) {
    const total = String((m && m.total) || '').trim();
    const active = String((m && m.active) || '').trim();
    if (!total || total === '未公开') return '闭源';
    if (active && active !== total && active !== '未公开') return `${total} / ${active}`;
    return total;
  }

  function clipText(str, maxLen) {
    const s = String(str || '').trim();
    if (!s || s.length <= maxLen) return s;
    return s.slice(0, maxLen).trim() + '…';
  }

  function haptic(fnName) {
    try {
      if (root.SQX_HAPTICS && typeof root.SQX_HAPTICS[fnName] === 'function') {
        root.SQX_HAPTICS[fnName]();
      }
    } catch (_err) {
      /* ignore */
    }
  }

  function getThemeSafe() {
    try {
      if (root.SQX_THEME && typeof root.SQX_THEME.getTheme === 'function') {
        return root.SQX_THEME.getTheme() === 'dark' ? 'dark' : 'light';
      }
    } catch (_err) {
      /* ignore */
    }
    return document.documentElement && document.documentElement.getAttribute('data-theme') === 'dark'
      ? 'dark'
      : 'light';
  }

  function isSoundOnSafe() {
    try {
      return Boolean(root.SQX_HAPTICS && typeof root.SQX_HAPTICS.isSoundEnabled === 'function' && root.SQX_HAPTICS.isSoundEnabled());
    } catch (_err) {
      return false;
    }
  }

  function getAppVersionSafe() {
    try {
      if (root.SQX_UPDATER && typeof root.SQX_UPDATER.getState === 'function') {
        const u = root.SQX_UPDATER.getState();
        if (u && u.currentVersion) return String(u.currentVersion);
      }
    } catch (_err) {
      /* ignore */
    }
    return String(root.SQX_APP_VERSION || '2.0.0');
  }

  /* -------------------- Full 10-Domain Offline Data Resolvers -------------------- */

  function safeCallArray(obj, fnNames, arg) {
    if (!obj) return null;
    for (let i = 0; i < fnNames.length; i++) {
      const fn = obj[fnNames[i]];
      if (typeof fn === 'function') {
        try {
          const res = arg !== undefined ? fn.call(obj, arg) : fn.call(obj);
          if (Array.isArray(res) && res.length) return res;
        } catch (_err) {
          /* ignore */
        }
      }
    }
    return null;
  }

  function getAllOperators() {
    const api = getDataApi();
    const rawMap = Object.create(null);
    const rawProblems = (root.SQX_ARENA_DATA && Array.isArray(root.SQX_ARENA_DATA.PROBLEMS))
      ? root.SQX_ARENA_DATA.PROBLEMS
      : [];
    for (let i = 0; i < rawProblems.length; i++) {
      if (rawProblems[i] && rawProblems[i].slug) {
        rawMap[rawProblems[i].slug] = rawProblems[i];
      }
    }
    const list = safeCallArray(api, ['getOperators']) || rawProblems;
    return list.map((op, idx) => {
      const raw = (op && op.slug && rawMap[op.slug]) || {};
      const formulas = (Array.isArray(op.formulas) && op.formulas.length ? op.formulas : raw.formulas) || [];
      const tensorContract = (Array.isArray(op.tensorContract) && op.tensorContract.length ? op.tensorContract : raw.tensorContract) || [];
      return Object.assign({}, raw, op, {
        no: op.no || raw.no || idx + 1,
        slug: String(op.slug || raw.slug || `op-${idx + 1}`),
        title: cleanPlainText(op.title || raw.title || ''),
        subtitle: cleanPlainText(op.subtitle || raw.subtitle || ''),
        problemDesc: cleanPlainText(op.problemDesc || raw.problemDesc || ''),
        difficulty: String(op.difficulty || raw.difficulty || 'medium'),
        estMins: Number(op.estMins || raw.estMins || 15),
        formulas,
        formulaCount: formulas.length,
        tensorContract,
        companies: Array.isArray(op.companies) ? op.companies : (Array.isArray(raw.companies) ? raw.companies : []),
      });
    });
  }

  function getAllModels() {
    const api = getDataApi();
    const list = safeCallArray(api, ['getModels']) ||
      ((root.SQX_KB && Array.isArray(root.SQX_KB.MODELS)) ? root.SQX_KB.MODELS : []);
    return list.map((m) => Object.assign({}, m, {
      key: String(m.key || ''),
      name: cleanPlainText(m.name || m.key || ''),
      company: cleanPlainText(m.company || ''),
      companyHex: m.companyHex || getCompanyHexSafe(m.company, '#0071e3'),
      attention: cleanPlainText(m.attention || ''),
      decoderZh: cleanPlainText(m.decoderZh || m.decoder || ''),
      kv: cleanPlainText(m.kv || ''),
      summary: cleanPlainText(m.summary || ''),
    }));
  }

  function getAllDeepModules() {
    const api = getDataApi();
    const list = safeCallArray(api, ['getDeepModules', 'getMonographs']) ||
      ((root.SQX_DEEP_DATA && Array.isArray(root.SQX_DEEP_DATA.DEEP_MODULES)) ? root.SQX_DEEP_DATA.DEEP_MODULES : []);
    return list.map((mod, idx) => Object.assign({}, mod, {
      id: String(mod.id || `deep-${idx + 1}`),
      no: String(mod.no || String(idx + 1).padStart(2, '0')),
      title: cleanPlainText(mod.title || ''),
      subtitle: cleanPlainText(mod.subtitle || ''),
      badge: cleanPlainText(mod.badge || ''),
      configModel: cleanPlainText(mod.configModel || ''),
      accent: mod.accent || '#7048d6',
      readMins: Number(mod.readMins || 20),
    }));
  }

  function getAllCaseSandboxes() {
    const api = getDataApi();
    const list = safeCallArray(api, ['getCaseSandboxes', 'getSandboxes']) ||
      ((root.SQX_DEEP_DATA && Array.isArray(root.SQX_DEEP_DATA.CASE_SANDBOXES)) ? root.SQX_DEEP_DATA.CASE_SANDBOXES : []);
    return list.map((cs, idx) => Object.assign({}, cs, {
      id: String(cs.id || `case-${idx + 1}`),
      no: String(cs.no || String(idx + 1).padStart(2, '0')),
      title: cleanPlainText(cs.title || ''),
      domain: cleanPlainText(cs.domain || '生产排障'),
      roleTarget: cleanPlainText(cs.roleTarget || ''),
      brief: cleanPlainText(cs.brief || ''),
      accent: cs.accent || '#c62b38',
      estMins: Number(cs.estMins || 10),
    }));
  }

  function getAllInterviews() {
    const api = getDataApi();
    let list = safeCallArray(api, ['getInterviews']);
    if (!list) {
      list = [];
      const ivData = root.SQX_INTERVIEWS_DATA;
      const domMap = Object.create(null);
      if (ivData && Array.isArray(ivData.DOMAINS)) {
        ivData.DOMAINS.forEach((d) => { domMap[d.id] = d; });
      }
      const qs = (ivData && Array.isArray(ivData.QUESTIONS)) ? ivData.QUESTIONS : [];
      for (let i = 0; i < qs.length; i++) {
        const q = qs[i];
        const dom = domMap[q.domain] || { short: '核心面试', name: '核心面试', accent: '#0e84a2' };
        list.push(Object.assign({}, q, {
          id: q.id || `iv-${i + 1}`,
          domainLabel: dom.short || dom.name || '核心面试',
          domainShort: dom.short || '核心面试',
          sourceLabel: Array.isArray(q.companies) && q.companies.length ? q.companies.slice(0, 2).join(' / ') : dom.short,
          companyHex: dom.accent || '#0e84a2',
        }));
      }
      const mods = getAllDeepModules();
      for (let m = 0; m < mods.length; m++) {
        const mod = mods[m];
        const ivs = Array.isArray(mod.interviews) ? mod.interviews : [];
        for (let j = 0; j < ivs.length; j++) {
          const item = ivs[j];
          list.push({
            id: `deep-iv-${mod.id}-${j + 1}`,
            source: 'deep',
            domain: 'deep',
            domainLabel: '深潜追问',
            domainShort: '深潜追问',
            title: item.q || '',
            blindPrompt: item.q || '',
            coreAnswer: item.modelAnswer || '',
            rubricPoints: item.trap ? [`避坑要点：${item.trap}`] : [],
            pitfalls: item.trap ? [item.trap] : [],
            followUpHint: item.followUpHint || '',
            companies: [mod.configModel || mod.badge || '五层深潜'],
            sourceLabel: `深潜专题 · ${mod.badge || mod.id}`,
            companyHex: mod.accent || '#7048d6',
            difficulty: 'hard',
          });
        }
      }
    }
    return list.map((iv, idx) => {
      const companies = Array.isArray(iv.companies) ? iv.companies.map(cleanPlainText).filter(Boolean) : [];
      const domShort = cleanPlainText(iv.domainShort || iv.domainLabel || iv.badge || '大厂面经');
      return Object.assign({}, iv, {
        id: String(iv.id || `iv-${idx + 1}`),
        title: cleanPlainText(iv.title || ''),
        blindPrompt: cleanPlainText(iv.blindPrompt || iv.prompt || iv.title || ''),
        domainLabel: domShort,
        companies,
        sourceLabel: cleanPlainText(iv.sourceLabel || (companies.length ? companies.slice(0, 3).join(' / ') : domShort)),
        companyHex: iv.companyHex || '#d4881a',
      });
    });
  }

  function getAllBenchmarks() {
    const api = getDataApi();
    let list = safeCallArray(api, ['getBenchmarks'], 500) || [];
    const bd = root.SQX_BENCHMARKS_DATA;
    const rawMap = Object.create(null);
    const orgs = (bd && bd.orgs) || {};
    if (bd && Array.isArray(bd.models)) {
      for (let i = 0; i < bd.models.length; i++) {
        rawMap[bd.models[i].k] = bd.models[i];
      }
    }
    if (!list.length && bd && Array.isArray(bd.models)) {
      list = bd.models.map((m) => {
        const s = m.s || {};
        const orgObj = orgs[m.o] || {};
        return {
          key: m.k,
          name: m.n || m.k,
          org: orgObj.zh || orgObj.name || m.o || '',
          orgHex: orgObj.hex || getCompanyHexSafe(m.o || orgObj.name, '#7048d6'),
          date: m.dt || '',
          open: Boolean(m.ow),
          openWeight: Boolean(m.ow),
          eci: s.eci && Number.isFinite(s.eci.v) ? s.eci.v : null,
          gpqa: s.gpqa_diamond && Number.isFinite(s.gpqa_diamond.v) ? s.gpqa_diamond.v : null,
          math: s.frontiermath && Number.isFinite(s.frontiermath.v) ? s.frontiermath.v : null,
          frontierMath: s.frontiermath && Number.isFinite(s.frontiermath.v) ? s.frontiermath.v : null,
          swe: s.swe_bench_verified && Number.isFinite(s.swe_bench_verified.v)
            ? s.swe_bench_verified.v
            : (s.deepswe && Number.isFinite(s.deepswe.v) ? s.deepswe.v : null),
          ctx: m.a && m.a.ctx ? m.a.ctx : null,
        };
      });
    } else if (list.length) {
      list = list.map((b) => {
        const raw = rawMap[b.key];
        const s = (raw && raw.s) || {};
        const mathVal = b.math != null ? b.math : (b.frontierMath != null ? b.frontierMath : (s.frontiermath ? s.frontiermath.v : null));
        const sweVal = b.swe != null
          ? b.swe
          : (b.sweBench != null
            ? b.sweBench
            : (s.swe_bench_verified ? s.swe_bench_verified.v : (s.deepswe ? s.deepswe.v : null)));
        return Object.assign({}, b, {
          open: b.open != null ? Boolean(b.open) : Boolean(b.openWeight),
          math: mathVal,
          frontierMath: mathVal,
          swe: sweVal,
          ctx: b.ctx != null ? b.ctx : (raw && raw.a ? raw.a.ctx : null),
        });
      });
    }
    return list;
  }

  function getAllStories() {
    const api = getDataApi();
    let list = safeCallArray(api, ['getStories', 'getStoryChapters', 'getStoryList']);
    if (!list) {
      if (root.SQX_DATA && Array.isArray(root.SQX_DATA.STORIES) && root.SQX_DATA.STORIES.length) {
        list = root.SQX_DATA.STORIES;
      } else if (root.SQX_STORIES && typeof root.SQX_STORIES === 'object') {
        list = Object.keys(root.SQX_STORIES).map((id) => Object.assign({ id }, root.SQX_STORIES[id]));
      } else {
        list = [];
      }
    }
    const bodyMap = (root.SQX_STORIES && typeof root.SQX_STORIES === 'object') ? root.SQX_STORIES : null;
    return list.map((st, idx) => {
      const id = String(st.id || `story-${idx + 1}`);
      const full = bodyMap && bodyMap[id] ? bodyMap[id] : null;
      const coKey = String(st.company || '').toLowerCase();
      const companyLabel = cleanPlainText(st.companyLabel || COMPANY_LABELS[coKey] || st.company || '研发故事');
      const tldr = cleanPlainText(st.tldr || (full && full.tldr) || st.summary || '');
      return Object.assign({}, st, {
        id,
        title: cleanPlainText(st.title || (full && full.title) || id),
        company: coKey || String(st.company || ''),
        companyLabel,
        companyHex: st.companyHex || getCompanyHexSafe(coKey || companyLabel, '#3961df'),
        year: st.year || '',
        wordCount: Number(st.wordCount || 0),
        questionCards: Number(st.questionCards || 3),
        modelIds: Array.isArray(st.modelIds) ? st.modelIds : [],
        tldr,
      });
    });
  }

  function getAllPapers() {
    const api = getDataApi();
    let list = safeCallArray(api, ['getPapers']);
    if (!list && root.SQX_LEARNING_DATA && Array.isArray(root.SQX_LEARNING_DATA.PAPERS) && root.SQX_LEARNING_DATA.PAPERS.length) {
      list = root.SQX_LEARNING_DATA.PAPERS;
    }
    if (!list && api && typeof api.getStudyCards === 'function') {
      try {
        const cards = api.getStudyCards('paper');
        if (Array.isArray(cards) && cards.length) {
          list = cards.map((c) => ({
            id: String(c.id || '').replace(/^paper:/, ''),
            title: c.title || '',
            org: c.subtitle || '',
            track: c.badge || '经典论文',
            level: c.metric || '',
            tldr: c.front || '',
            whyNow: c.back || '',
            url: c.url || '',
            companyHex: c.companyHex,
          }));
        }
      } catch (_err) {
        /* ignore */
      }
    }
    if (!list) list = [];
    return list.map((p, idx) => {
      const id = String(p.id || `paper-${idx + 1}`).replace(/^paper:/, '');
      const org = cleanPlainText(p.org || '');
      return Object.assign({}, p, {
        id,
        title: cleanPlainText(p.title || ''),
        org,
        year: p.year || '',
        track: cleanPlainText(p.track || '经典论文'),
        level: cleanPlainText(p.level || ''),
        prereq: cleanPlainText(p.prereq || ''),
        tldr: cleanPlainText(p.tldr || p.summary || ''),
        whyNow: cleanPlainText(p.whyNow || ''),
        siteLabel: cleanPlainText(p.siteLabel || ''),
        companyHex: p.companyHex || getCompanyHexSafe(org, '#d4881a'),
      });
    });
  }

  function getAllBlogs() {
    const api = getDataApi();
    let list = safeCallArray(api, ['getBlogs', 'getBlogPosts']);
    if (!list && root.SQX_BLOG_DATA) {
      if (Array.isArray(root.SQX_BLOG_DATA.SEED_POSTS) && root.SQX_BLOG_DATA.SEED_POSTS.length) {
        list = root.SQX_BLOG_DATA.SEED_POSTS;
      } else if (Array.isArray(root.SQX_BLOG_DATA.POSTS) && root.SQX_BLOG_DATA.POSTS.length) {
        list = root.SQX_BLOG_DATA.POSTS;
      }
    }
    if (!list) list = [];
    return list.map((post, idx) => {
      const slug = String(post.slug || post.id || `blog-${idx + 1}`);
      const cat = String(post.category || 'engineering').toLowerCase();
      const catMeta = BLOG_CATEGORY_META[cat] || { label: cleanPlainText(post.categoryLabel || '工程专栏'), hex: '#3961df' };
      const tags = Array.isArray(post.tags) ? post.tags.map(cleanPlainText).filter(Boolean) : [];
      return Object.assign({}, post, {
        id: slug,
        slug,
        category: cat,
        categoryLabel: cleanPlainText(post.categoryLabel || catMeta.label),
        hex: post.hex || catMeta.hex,
        title: cleanPlainText(post.title || ''),
        subtitle: cleanPlainText(post.subtitle || post.summary || ''),
        author: cleanPlainText(post.author || '三七弦编辑部'),
        date: String(post.published_at || post.date || ''),
        readMins: Number(post.reading_minutes || post.readMins || 10),
        tags,
        pinned: Boolean(post.pinned),
        linkedArena: Array.isArray(post.linked_arena) ? post.linked_arena : (Array.isArray(post.linkedArena) ? post.linkedArena : []),
        linkedInterviews: Array.isArray(post.linked_interviews) ? post.linked_interviews : (Array.isArray(post.linkedInterviews) ? post.linkedInterviews : []),
      });
    });
  }

  function getAllJourneyStages() {
    const api = getDataApi();
    let list = safeCallArray(api, ['getJourneyStages', 'getJourney', 'getMicroCourses']);
    if (!list && root.SQX_DATA && Array.isArray(root.SQX_DATA.JOURNEY) && root.SQX_DATA.JOURNEY.length) {
      list = root.SQX_DATA.JOURNEY;
    }
    if (!list) list = [];
    return list.map((st, idx) => {
      const blocks = Array.isArray(st.blocks) ? st.blocks : [];
      const quiz = Array.isArray(st.quiz) ? st.quiz : [];
      const no = String(st.no || String(idx + 1).padStart(2, '0'));
      return Object.assign({}, st, {
        id: String(st.id || `j${idx + 1}`),
        no,
        title: cleanPlainText(st.title || ''),
        sub: cleanPlainText(st.sub || st.subtitle || ''),
        hue: st.hue || '#139271',
        intro: cleanPlainText(st.intro || ''),
        blocks,
        quiz,
        quizCount: Number.isFinite(Number(st.quizCount)) ? Number(st.quizCount) : quiz.length,
        masteredCount: Number.isFinite(Number(st.masteredCount)) ? Number(st.masteredCount) : 0,
        blockCount: blocks.length,
      });
    });
  }

  /* -------------------- Cached Pre-Normalized Offline Index -------------------- */

  let _indexCache = null;
  let _indexSig = '';

  function computeDataSignature() {
    const api = getDataApi();
    const s = [
      root.SQX_ARENA_DATA && root.SQX_ARENA_DATA.PROBLEMS ? root.SQX_ARENA_DATA.PROBLEMS.length : 0,
      root.SQX_KB && root.SQX_KB.MODELS ? root.SQX_KB.MODELS.length : 0,
      root.SQX_DEEP_DATA && root.SQX_DEEP_DATA.DEEP_MODULES ? root.SQX_DEEP_DATA.DEEP_MODULES.length : 0,
      root.SQX_DEEP_DATA && root.SQX_DEEP_DATA.CASE_SANDBOXES ? root.SQX_DEEP_DATA.CASE_SANDBOXES.length : 0,
      root.SQX_INTERVIEWS_DATA && root.SQX_INTERVIEWS_DATA.QUESTIONS ? root.SQX_INTERVIEWS_DATA.QUESTIONS.length : 0,
      root.SQX_BENCHMARKS_DATA && root.SQX_BENCHMARKS_DATA.models ? root.SQX_BENCHMARKS_DATA.models.length : 0,
      root.SQX_DATA && root.SQX_DATA.STORIES ? root.SQX_DATA.STORIES.length : 0,
      root.SQX_STORIES ? Object.keys(root.SQX_STORIES).length : 0,
      root.SQX_LEARNING_DATA && root.SQX_LEARNING_DATA.PAPERS ? root.SQX_LEARNING_DATA.PAPERS.length : 0,
      root.SQX_BLOG_DATA && root.SQX_BLOG_DATA.SEED_POSTS ? root.SQX_BLOG_DATA.SEED_POSTS.length : 0,
      root.SQX_DATA && root.SQX_DATA.JOURNEY ? root.SQX_DATA.JOURNEY.length : 0,
      api ? Object.keys(api).length : 0,
    ];
    return s.join(':');
  }

  function buildIndex() {
    const sig = computeDataSignature();
    if (_indexCache && _indexSig === sig) return _indexCache;

    const ops = getAllOperators();
    const models = getAllModels();
    const deepMods = getAllDeepModules();
    const sandboxes = getAllCaseSandboxes();
    const interviews = getAllInterviews();
    const benchmarks = getAllBenchmarks();
    const stories = getAllStories();
    const papers = getAllPapers();
    const blogs = getAllBlogs();
    const journeys = getAllJourneyStages();

    const api = getDataApi();
    const flagships = (api && typeof api.getFlagshipModels === 'function')
      ? (api.getFlagshipModels() || []).map((m) => m.key)
      : [];
    const flagshipSet = new Set(flagships);

    const byType = {
      operator: [],
      model: [],
      deep: [],
      sandbox: [],
      interview: [],
      benchmark: [],
      story: [],
      paper: [],
      blog: [],
      journey: [],
      action: [],
    };

    ops.forEach((op, idx) => {
      const diffZh = op.difficulty === 'hard' ? '深水' : op.difficulty === 'medium' ? '进阶' : '基础';
      const fCount = op.formulaCount || 0;
      const meta = fCount > 0
        ? `#${String(op.no).padStart(2, '0')} · ${diffZh} · ${fCount}式`
        : `#${String(op.no).padStart(2, '0')} · ${diffZh}`;
      const primary = `${op.title} ${op.slug}`;
      const secondary = `算子 operator arena 手撕 ${diffZh} ${op.subtitle} ${op.problemDesc} ${(op.companies || []).join(' ')} ${cleanPlainText((op.formulas || []).join(' '))}`;
      byType.operator.push({
        type: 'operator',
        id: op.slug,
        title: op.title,
        subtitle: op.subtitle || op.slug,
        meta,
        hex: '#0c6e54',
        payload: op,
        _p: primary.toLowerCase(),
        _s: secondary.toLowerCase(),
        _boost: 14,
        _curated: idx < 3,
      });
    });

    models.forEach((m, idx) => {
      const kvPart = m.kv && m.kv !== '未公开' ? ` · KV ${m.kv}` : '';
      const primary = `${m.name} ${m.key}`;
      const secondary = `模型 model workbench 架构 ${m.company} ${m.attention} ${m.decoder || ''} ${m.decoderZh} ${m.layerMix || ''} ${m.date || ''} ${m.kv} ${(m.concepts || []).join(' ')} ${m.summary}`;
      byType.model.push({
        type: 'model',
        id: m.key,
        title: m.name,
        subtitle: `${m.company} · ${m.attention || m.decoderZh}${kvPart} · ${formatModelCtx(m)}`,
        meta: formatModelParamsMeta(m),
        hex: m.companyHex || '#0071e3',
        payload: m,
        _p: primary.toLowerCase(),
        _s: secondary.toLowerCase(),
        _boost: m.isProprietary ? 2 : 7,
        _curated: flagshipSet.size ? flagshipSet.has(m.key) : idx < 4,
      });
    });

    deepMods.forEach((mod, idx) => {
      const derivTitles = (Array.isArray(mod.derivations) ? mod.derivations : []).map((d) => cleanPlainText(d.title || '')).join(' ');
      const primary = `${mod.title} ${mod.id} ${mod.badge}`;
      const secondary = `五层深潜 深潜 专题 monograph deep ${mod.subtitle} ${mod.configModel} ${derivTitles}`;
      byType.deep.push({
        type: 'deep',
        id: mod.id,
        title: mod.title,
        subtitle: `${mod.configModel || mod.badge} · ${mod.readMins} min · ${(mod.exam || []).length} 题核验`,
        meta: `深潜 ${mod.no}`,
        hex: mod.accent || '#7048d6',
        payload: mod,
        _p: primary.toLowerCase(),
        _s: secondary.toLowerCase(),
        _boost: 12,
        _curated: idx < 2,
      });
    });

    sandboxes.forEach((cs, idx) => {
      const cmdStr = (Array.isArray(cs.diagnosticCommands) ? cs.diagnosticCommands : [])
        .map((c) => `${c.cmd || ''} ${cleanPlainText(c.label || '')}`).join(' ');
      const primary = `${cs.title} ${cs.id}`;
      const secondary = `排障沙盘 沙盘 排障 sandbox case 故障 ${cs.domain} ${cs.roleTarget} ${cs.brief} ${cmdStr}`;
      byType.sandbox.push({
        type: 'sandbox',
        id: cs.id,
        title: cs.title,
        subtitle: `${cs.domain} · ${cs.roleTarget}`,
        meta: `沙盘 ${cs.no}`,
        hex: cs.accent || '#c62b38',
        payload: cs,
        _p: primary.toLowerCase(),
        _s: secondary.toLowerCase(),
        _boost: 12,
        _curated: idx < 2,
      });
    });

    interviews.forEach((iv, idx) => {
      const diffZh = iv.difficulty === 'hard' ? '深水' : iv.difficulty === 'easy' ? '基础' : '进阶';
      const primary = `${iv.title}`;
      const secondary = `面经 面试 interview flashcards ${iv.domainLabel} ${iv.sourceLabel} ${(iv.companies || []).join(' ')} ${iv.blindPrompt} ${cleanPlainText(iv.coreAnswer || '')}`;
      byType.interview.push({
        type: 'interview',
        id: iv.id,
        title: iv.title,
        subtitle: `${iv.domainLabel} · ${iv.sourceLabel}`,
        meta: diffZh,
        hex: iv.companyHex || '#d4881a',
        payload: iv,
        _p: primary.toLowerCase(),
        _s: secondary.toLowerCase(),
        _boost: 6,
        _curated: idx < 3,
      });
    });

    benchmarks.forEach((b, idx) => {
      const meta = b.eci != null
        ? `ECI ${Number(b.eci).toFixed(1)}`
        : (b.gpqa != null ? `GPQA ${Number(b.gpqa).toFixed(1)}` : '榜单');
      const primary = `${b.name || ''} ${b.key || ''}`;
      const secondary = `榜单 评测 benchmark leaderboard eci gpqa ${b.org || ''} ${b.date || ''} ${b.open ? 'open weight 开源' : 'proprietary 闭源'}`;
      byType.benchmark.push({
        type: 'benchmark',
        id: b.key,
        title: cleanPlainText(b.name || b.key),
        subtitle: `${cleanPlainText(b.org || '')} · ${b.date || ''}${b.open ? ' · 开源' : ''}`,
        meta,
        hex: b.orgHex || '#7048d6',
        payload: b,
        _p: primary.toLowerCase(),
        _s: secondary.toLowerCase(),
        _boost: 0,
        _curated: idx < 2,
      });
    });

    stories.forEach((st, idx) => {
      const primary = `${st.id} ${st.title}`;
      const secondary = `研发故事 故事 story library 书库 ${st.company} ${st.companyLabel} ${st.year} ${(st.modelIds || []).join(' ')} ${st.tldr}`;
      byType.story.push({
        type: 'story',
        id: st.id,
        title: st.title,
        subtitle: `${st.companyLabel}${st.year ? ' · ' + st.year : ''}${st.tldr ? ' · ' + clipText(st.tldr, 46) : ''}`,
        meta: `${st.id}${st.year ? ' · ' + st.year : ''}`,
        hex: st.companyHex || '#3961df',
        payload: st,
        _p: primary.toLowerCase(),
        _s: secondary.toLowerCase(),
        _boost: 8,
        _curated: idx === 0 || st.id === '5-05' || st.id === '3-01' || idx < 3,
      });
    });

    papers.forEach((p, idx) => {
      const primary = `${p.title} ${p.id}`;
      const secondary = `论文 经典论文 文献 paper library 书库 ${p.org} ${p.year} ${p.track} ${p.level} ${p.prereq} ${p.tldr} ${p.whyNow} ${p.siteLabel}`;
      byType.paper.push({
        type: 'paper',
        id: p.id,
        title: p.title,
        subtitle: `${p.org || '经典文献'} · ${p.track}${p.level ? ' · ' + p.level : ''}`,
        meta: p.year ? String(p.year) : '论文',
        hex: p.companyHex || '#d4881a',
        payload: p,
        _p: primary.toLowerCase(),
        _s: secondary.toLowerCase(),
        _boost: 7,
        _curated: idx < 2,
      });
    });

    blogs.forEach((post, idx) => {
      const primary = `${post.title} ${post.slug}`;
      const secondary = `专栏 博客 工程专栏 blog article library 书库 ${post.categoryLabel} ${post.author} ${post.subtitle} ${post.tags.join(' ')} ${post.date}`;
      byType.blog.push({
        type: 'blog',
        id: post.slug,
        title: post.title,
        subtitle: `${post.categoryLabel} · ${post.subtitle || post.date}`,
        meta: `${post.readMins} min`,
        hex: post.hex || '#3961df',
        payload: post,
        _p: primary.toLowerCase(),
        _s: secondary.toLowerCase(),
        _boost: 8,
        _curated: post.pinned || idx < 2,
      });
    });

    journeys.forEach((st, idx) => {
      const blockHeads = st.blocks.map((b) => cleanPlainText((b && b.h) || '')).join(' ');
      const primary = `第 ${st.no} 关 ${st.title} ${st.sub} ${st.id}`;
      const secondary = `十关微课 微课 闯关 journey course library 书库 ${st.intro} ${blockHeads} ${st.anchor ? cleanPlainText(st.anchor.label || '') : ''}`;
      byType.journey.push({
        type: 'journey',
        id: st.id,
        title: `第 ${st.no} 关 · ${st.title}`,
        subtitle: `${st.sub}${st.quizCount ? ' · ' + st.quizCount + ' 题自测' : ''}`,
        meta: `微课 ${st.no}`,
        hex: st.hue || '#139271',
        payload: st,
        _p: primary.toLowerCase(),
        _s: secondary.toLowerCase(),
        _boost: 7,
        _curated: idx < 2,
      });
    });

    WORKSPACE_ACTIONS.forEach((act) => {
      byType.action.push(Object.assign({}, act, {
        _p: act.title.toLowerCase(),
        _s: `指令 命令 action command ${act.subtitle} ${act.keywords || ''} ${act.meta || ''}`.toLowerCase(),
        _boost: act.primary ? 11 : 5,
        _curated: Boolean(act.primary),
      }));
    });

    const counts = {};
    let totalItems = 0;
    GROUP_ORDER.forEach((t) => {
      counts[t] = byType[t].length;
      if (t !== 'action') totalItems += byType[t].length;
    });

    _indexCache = { byType, counts, totalItems };
    _indexSig = sig;
    return _indexCache;
  }

  /* -------------------- Scoring & Category Filtering -------------------- */

  function scoreEntry(ql, tokens, entry) {
    const p = entry._p;
    const s = entry._s;
    const pNorm = p.replace(/[-_]+/g, ' ');
    const sNorm = s.replace(/[-_]+/g, ' ');
    const qlNorm = ql.replace(/[-_]+/g, ' ');
    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      const tokNorm = tok.replace(/[-_]+/g, ' ');
      if (
        p.indexOf(tok) === -1 &&
        s.indexOf(tok) === -1 &&
        pNorm.indexOf(tokNorm) === -1 &&
        sNorm.indexOf(tokNorm) === -1
      ) {
        return 0;
      }
    }
    const titleLower = String(entry.title || '').toLowerCase();
    const titleNorm = titleLower.replace(/[-_]+/g, ' ');
    let score = 12 + (entry._boost || 0);
    if (titleLower === ql || titleNorm === qlNorm || p === ql) score += 160;
    else if (titleLower.indexOf(ql) === 0 || titleNorm.indexOf(qlNorm) === 0 || p.indexOf(ql) === 0) {
      score += 110 + Math.round((ql.length / Math.max(titleLower.length, ql.length)) * 28);
    } else if (titleLower.indexOf(ql) !== -1 || titleNorm.indexOf(qlNorm) !== -1) {
      score += 78 + Math.round((ql.length / Math.max(titleLower.length, ql.length)) * 18);
    } else if (p.indexOf(ql) !== -1 || pNorm.indexOf(qlNorm) !== -1) score += 62;
    else if (s.indexOf(ql) !== -1 || sNorm.indexOf(qlNorm) !== -1) score += 26;

    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      if (titleLower.indexOf(tok) !== -1 || titleNorm.indexOf(tok) !== -1) score += 16;
      else if (p.indexOf(tok) !== -1) score += 10;
    }
    return score;
  }

  function getAllowedTypes(filterId) {
    const tab = FILTER_TABS.find((t) => t.id === filterId);
    if (!tab || !tab.types) return null;
    return tab.types;
  }

  function collectResults(query, filterId) {
    const idx = buildIndex();
    const q = String(query || '').trim();
    const ql = q.toLowerCase();
    const tokens = ql ? ql.split(/\s+/).filter(Boolean) : [];
    const allowed = getAllowedTypes(filterId);

    const tabCounts = {};
    FILTER_TABS.forEach((t) => { tabCounts[t.id] = 0; });

    if (!ql) {
      /* Empty query: compute full library tab counts + curated/category view */
      FILTER_TABS.forEach((t) => {
        if (!t.types) {
          tabCounts[t.id] = idx.totalItems + idx.counts.action;
        } else {
          tabCounts[t.id] = t.types.reduce((sum, type) => sum + (idx.counts[type] || 0), 0);
        }
      });

      const items = [];
      const capsAll = {
        operator: 3,
        model: 4,
        deep: 2,
        sandbox: 2,
        interview: 3,
        benchmark: 2,
        story: 3,
        paper: 2,
        blog: 2,
        journey: 2,
        action: 6,
      };
      const capsSingle = {
        operator: 18,
        model: 24,
        deep: 5,
        sandbox: 6,
        interview: 28,
        benchmark: 16,
        story: 16,
        paper: 14,
        blog: 10,
        journey: 10,
        action: 20,
      };

      for (let g = 0; g < GROUP_ORDER.length; g++) {
        const type = GROUP_ORDER[g];
        if (allowed && allowed.indexOf(type) === -1) continue;
        const pool = idx.byType[type] || [];
        if (!pool.length) continue;
        const limit = filterId === 'all' ? (capsAll[type] || 3) : (capsSingle[type] || 20);
        if (filterId === 'all') {
          const curated = pool.filter((x) => x._curated);
          const pick = curated.length >= limit ? curated.slice(0, limit) : curated.concat(pool.filter((x) => !x._curated)).slice(0, limit);
          for (let i = 0; i < pick.length; i++) items.push(pick[i]);
        } else {
          for (let i = 0; i < Math.min(pool.length, limit); i++) items.push(pool[i]);
        }
      }

      return { items, tabCounts, totalMatched: items.length, tokens, counts: idx.counts };
    }

    /* Active query: score across entire offline library so tab badges stay live */
    const matchedByType = Object.create(null);
    let allMatchCount = 0;

    for (let g = 0; g < GROUP_ORDER.length; g++) {
      const type = GROUP_ORDER[g];
      const pool = idx.byType[type] || [];
      const hits = [];
      for (let i = 0; i < pool.length; i++) {
        const sc = scoreEntry(ql, tokens, pool[i]);
        if (sc > 0) hits.push({ score: sc, entry: pool[i] });
      }
      hits.sort((a, b) => b.score - a.score);
      matchedByType[type] = hits;
      allMatchCount += hits.length;
    }

    FILTER_TABS.forEach((t) => {
      if (!t.types) {
        tabCounts[t.id] = allMatchCount;
      } else {
        tabCounts[t.id] = t.types.reduce((sum, type) => sum + ((matchedByType[type] && matchedByType[type].length) || 0), 0);
      }
    });

    /* Spotlight-grade group ordering: highest-scoring domain floats to top while preserving clean grouping */
    const rankedGroups = GROUP_ORDER
      .filter((type) => (!allowed || allowed.indexOf(type) !== -1) && matchedByType[type] && matchedByType[type].length > 0)
      .sort((a, b) => {
        const diff = matchedByType[b][0].score - matchedByType[a][0].score;
        if (diff !== 0) return diff;
        return GROUP_ORDER.indexOf(a) - GROUP_ORDER.indexOf(b);
      });

    const maxPerGroup = filterId === 'all' ? 6 : 36;
    const maxTotal = filterId === 'all' ? 48 : 60;
    const ordered = [];
    for (let g = 0; g < rankedGroups.length; g++) {
      const type = rankedGroups[g];
      const hits = matchedByType[type];
      for (let i = 0; i < Math.min(hits.length, maxPerGroup); i++) {
        ordered.push(hits[i].entry);
        if (ordered.length >= maxTotal) break;
      }
      if (ordered.length >= maxTotal) break;
    }

    const activeTotal = allowed
      ? allowed.reduce((sum, type) => sum + ((matchedByType[type] && matchedByType[type].length) || 0), 0)
      : allMatchCount;

    return { items: ordered, tabCounts, totalMatched: activeTotal, tokens, counts: idx.counts };
  }

  /* -------------------- Live Right-Side Preview Renderer (Zero Raw TeX) -------------------- */

  function renderPreview(item) {
    if (!item) {
      return `
        <div class="sqx-cp-prev-card sqx-cp-prev-empty">
          <div class="sqx-cp-prev-empty-title">未找到匹配条目</div>
          <div class="sqx-cp-prev-empty-sub">试试搜索 DeepSeek、MLA、RoPE、70B OOM、GRPO、故事、论文、微课，或按 Tab 切换分类</div>
        </div>`;
    }

    if (item.type === 'operator') {
      const op = item.payload || {};
      const diffCls = op.difficulty === 'hard' ? 'is-hard' : op.difficulty === 'medium' ? 'is-medium' : 'is-easy';
      const diffText = op.difficulty === 'hard' ? '深水' : op.difficulty === 'medium' ? '进阶' : '基础';
      const formulas = Array.isArray(op.formulas) ? op.formulas : [];
      const firstFormula = formulas.length ? formulas[0] : '';
      const contracts = Array.isArray(op.tensorContract) ? op.tensorContract.slice(0, 4) : [];
      return `
        <div class="sqx-cp-prev-card">
          <div class="sqx-cp-prev-head">
            <span class="sqx-dt-diff-pill ${diffCls}">#${String(op.no || '').padStart(2, '0')} · ${diffText}</span>
            <span class="sqx-cp-prev-meta-mono">${esc(op.estMins ? op.estMins + ' min' : '')}${formulas.length ? ' · ' + formulas.length + ' 条公式' : ''}</span>
          </div>
          <div class="sqx-cp-prev-title">${esc(op.title || item.title)}</div>
          ${op.subtitle ? `<div class="sqx-cp-prev-sub">${esc(op.subtitle)}</div>` : ''}
          ${firstFormula ? `<div class="sqx-dt-formula-box sqx-cp-prev-formula">${renderFormulaBlock(firstFormula)}</div>` : ''}
          ${op.problemDesc ? `<p class="sqx-cp-prev-body">${renderFormulaInline(clipText(op.problemDesc, 165))}</p>` : ''}
          ${contracts.length ? `
            <div class="sqx-cp-tags">
              ${contracts.map((c) => {
                const label = typeof c === 'string' ? cleanPlainText(c) : `${c.name || ''}: ${cleanPlainText(c.shape || '')}`;
                return `<span class="sqx-dt-pill font-mono sqx-cp-tag-mono">${esc(label)}</span>`;
              }).join('')}
            </div>
          ` : ''}
          <div class="sqx-cp-prev-cta">按 Enter ↵ 在「算子手撕台」开始实现与自检</div>
        </div>`;
    }

    if (item.type === 'model') {
      const m = item.payload || {};
      const blocks = Array.isArray(m.blocks) ? m.blocks : [];
      const hex = m.companyHex || item.hex || '#0071e3';
      return `
        <div class="sqx-cp-prev-card">
          <div class="sqx-cp-prev-head">
            <span class="sqx-dt-co-badge"><span class="sqx-dt-dot" style="background:${esc(hex)};"></span>${esc(m.company || '模型架构')}</span>
            <span class="sqx-cp-prev-meta-mono">${esc(m.date || '')}</span>
          </div>
          <div class="sqx-cp-prev-title sqx-cp-prev-title--lg">${esc(m.name || item.title)}</div>
          <div class="sqx-cp-prev-sub">${esc(m.decoderZh || m.decoder || '')}${m.attention ? ' · ' + esc(m.attention) : ''}</div>
          <div class="sqx-cp-prev-grid">
            <div class="sqx-cp-prev-kv"><div class="sqx-cp-prev-k">总参数 / 激活</div><div class="sqx-cp-prev-v">${esc(m.total || '—')} / ${esc(m.active || '—')}</div></div>
            <div class="sqx-cp-prev-kv"><div class="sqx-cp-prev-k">上下文窗口</div><div class="sqx-cp-prev-v">${esc(formatModelCtx(m))}</div></div>
            <div class="sqx-cp-prev-kv"><div class="sqx-cp-prev-k">KV / Token</div><div class="sqx-cp-prev-v">${esc(m.kv || '—')}</div></div>
            <div class="sqx-cp-prev-kv"><div class="sqx-cp-prev-k">KV 效率等级</div><div class="sqx-cp-prev-v">${esc(m.kvRating || '—')}</div></div>
          </div>
          ${blocks.length ? `
            <div class="sqx-cp-tags">
              ${blocks.map((b) => `<span class="sqx-dt-pill sqx-cp-tag">${esc(cleanPlainText(b.tag || b.id))}</span>`).join('')}
            </div>
          ` : ''}
          ${m.summary ? `<p class="sqx-cp-prev-body">${renderFormulaInline(clipText(m.summary, 180))}</p>` : ''}
          <div class="sqx-cp-prev-cta">按 Enter ↵ 在「模型架构工作台」查看组件拆解</div>
        </div>`;
    }

    if (item.type === 'deep') {
      const mod = item.payload || {};
      const derivs = Array.isArray(mod.derivations) ? mod.derivations : [];
      const firstEq = derivs.length && derivs[0] && derivs[0].formula ? derivs[0].formula : '';
      return `
        <div class="sqx-cp-prev-card">
          <div class="sqx-cp-prev-head">
            <span class="sqx-dt-co-badge"><span class="sqx-dt-dot" style="background:${esc(mod.accent || '#7048d6')};"></span>五层深潜 · ${esc(mod.no || '')}</span>
            <span class="sqx-cp-prev-meta-mono">${esc(mod.readMins || 20)} min · ${(mod.exam || []).length} 题核验</span>
          </div>
          <div class="sqx-cp-prev-title">${renderFormulaInline(mod.title || item.title)}</div>
          ${mod.configModel ? `<div class="sqx-cp-prev-meta-mono" style="margin-top:3px;">基准架构：${esc(mod.configModel)}</div>` : ''}
          ${mod.subtitle ? `<p class="sqx-cp-prev-body">${renderFormulaInline(clipText(mod.subtitle, 150))}</p>` : ''}
          ${firstEq ? `<div class="sqx-dt-formula-box sqx-cp-prev-formula">${renderFormulaBlock(firstEq)}</div>` : ''}
          ${derivs.length ? `
            <div class="sqx-cp-prev-label">推导主干 (${derivs.length} 步)</div>
            <ul class="sqx-cp-outline">
              ${derivs.slice(0, 4).map((d) => `<li>${renderFormulaInline(cleanPlainText(d.title || ''))}</li>`).join('')}
            </ul>
          ` : ''}
          <div class="sqx-cp-prev-cta">按 Enter ↵ 在「五层深潜」研读推导源码与核验</div>
        </div>`;
    }

    if (item.type === 'sandbox') {
      const cs = item.payload || {};
      const telem = Array.isArray(cs.telemetry) ? cs.telemetry.slice(0, 4) : [];
      const cmdCount = Array.isArray(cs.diagnosticCommands) ? cs.diagnosticCommands.length : 0;
      return `
        <div class="sqx-cp-prev-card">
          <div class="sqx-cp-prev-head">
            <span class="sqx-dt-co-badge"><span class="sqx-dt-dot" style="background:${esc(cs.accent || '#c62b38')};"></span>排障沙盘 · ${esc(cs.domain || '')}</span>
            <span class="sqx-cp-prev-meta-mono">${esc((cs.steps || []).length || 3)} 步${cmdCount ? ' · ' + cmdCount + ' 命令' : ''} · ${esc(cs.estMins || 10)} min</span>
          </div>
          <div class="sqx-cp-prev-title">${renderFormulaInline(cs.title || item.title)}</div>
          ${cs.roleTarget ? `<div class="sqx-cp-prev-sub">${esc(cs.roleTarget)}</div>` : ''}
          ${cs.brief ? `<p class="sqx-cp-prev-body">${renderFormulaInline(clipText(cs.brief, 155))}</p>` : ''}
          ${telem.length ? `
            <div class="sqx-cp-prev-grid">
              ${telem.map((t) => `<div class="sqx-cp-prev-kv"><div class="sqx-cp-prev-k">${esc(cleanPlainText(t.k || ''))}</div><div class="sqx-cp-prev-v sqx-cp-prev-v--sm">${esc(cleanPlainText(t.v || ''))}</div></div>`).join('')}
            </div>
          ` : ''}
          <div class="sqx-cp-prev-cta">按 Enter ↵ 进入「排障沙盘」交互诊断终端</div>
        </div>`;
    }

    if (item.type === 'interview') {
      const iv = item.payload || {};
      const rubrics = Array.isArray(iv.rubricPoints) ? iv.rubricPoints.slice(0, 4) : [];
      const prompt = iv.blindPrompt || iv.prompt || '';
      const companies = Array.isArray(iv.companies) ? iv.companies.slice(0, 4) : [];
      return `
        <div class="sqx-cp-prev-card">
          <div class="sqx-cp-prev-head">
            <span class="sqx-dt-co-badge"><span class="sqx-dt-dot" style="background:${esc(iv.companyHex || item.hex || '#d4881a')};"></span>${esc(iv.domainLabel || '面经真题')}</span>
            <span class="sqx-cp-prev-meta-mono">${esc(iv.sourceLabel || '')}</span>
          </div>
          <div class="sqx-cp-prev-title">${renderFormulaInline(iv.title || item.title)}</div>
          ${companies.length ? `
            <div class="sqx-cp-tags">
              ${companies.map((co) => `<span class="sqx-dt-pill sqx-cp-tag">${esc(co)}</span>`).join('')}
            </div>
          ` : ''}
          ${prompt ? `<p class="sqx-cp-prev-body">${renderFormulaInline(clipText(prompt, 165))}</p>` : ''}
          ${iv.formula ? `<div class="sqx-dt-formula-box sqx-cp-prev-formula">${renderFormulaInline(iv.formula)}</div>` : ''}
          ${rubrics.length ? `
            <div class="sqx-cp-prev-label">核心采分维度 (${rubrics.length})</div>
            <ul class="sqx-cp-outline">
              ${rubrics.map((pt) => `<li>${renderFormulaInline(cleanPlainText(pt))}</li>`).join('')}
            </ul>
          ` : ''}
          <div class="sqx-cp-prev-cta">按 Enter ↵ 在「大厂面经」进入无剧透盲测</div>
        </div>`;
    }

    if (item.type === 'benchmark') {
      const b = item.payload || {};
      const hex = b.orgHex || item.hex || '#7048d6';
      const isOpen = b.open != null ? Boolean(b.open) : Boolean(b.openWeight);
      const mathV = b.math != null ? b.math : b.frontierMath;
      const sweV = b.swe != null ? b.swe : b.sweBench;
      return `
        <div class="sqx-cp-prev-card">
          <div class="sqx-cp-prev-head">
            <span class="sqx-dt-co-badge"><span class="sqx-dt-dot" style="background:${esc(hex)};"></span>${esc(b.org || '前沿基准')}</span>
            <span class="sqx-dt-status-chip ${isOpen ? 'is-ok' : 'is-multi'}">${isOpen ? '开源权重' : '闭源 API'}</span>
          </div>
          <div class="sqx-cp-prev-title sqx-cp-prev-title--lg">${esc(cleanPlainText(b.name || item.title))}</div>
          <div class="sqx-cp-prev-meta-mono" style="margin-top:3px;">发布日期：${esc(b.date || '—')}${b.ctx ? ' · 上下文 ' + formatCtxTokens(b.ctx) : ''}</div>
          <div class="sqx-cp-prev-grid">
            <div class="sqx-cp-prev-kv"><div class="sqx-cp-prev-k">ECI 综合指数</div><div class="sqx-cp-prev-v">${b.eci != null ? esc(Number(b.eci).toFixed(1)) : '—'}</div></div>
            <div class="sqx-cp-prev-kv"><div class="sqx-cp-prev-k">GPQA Diamond</div><div class="sqx-cp-prev-v">${b.gpqa != null ? esc(Number(b.gpqa).toFixed(1)) : '—'}</div></div>
            <div class="sqx-cp-prev-kv"><div class="sqx-cp-prev-k">FrontierMath</div><div class="sqx-cp-prev-v">${mathV != null ? esc(Number(mathV).toFixed(1)) : '—'}</div></div>
            <div class="sqx-cp-prev-kv"><div class="sqx-cp-prev-k">SWE-bench</div><div class="sqx-cp-prev-v">${sweV != null ? esc(Number(sweV).toFixed(1)) : '—'}</div></div>
          </div>
          <div class="sqx-cp-prev-cta">按 Enter ↵ 在「显存 · 前沿指标榜单」中检视</div>
        </div>`;
    }

    if (item.type === 'story') {
      const st = item.payload || {};
      const models = Array.isArray(st.modelIds) ? st.modelIds.slice(0, 4) : [];
      return `
        <div class="sqx-cp-prev-card">
          <div class="sqx-cp-prev-head">
            <span class="sqx-dt-co-badge"><span class="sqx-dt-dot" style="background:${esc(st.companyHex || item.hex || '#3961df')};"></span>${esc(st.companyLabel || '研发故事')} · 第 ${esc(st.id)} 章</span>
            <span class="sqx-cp-prev-meta-mono">${esc(st.year ? st.year + ' 年' : '')}${st.questionCards ? ' · ' + st.questionCards + ' 张两难卡' : ''}</span>
          </div>
          <div class="sqx-cp-prev-title">${esc(st.title || item.title)}</div>
          ${st.wordCount ? `<div class="sqx-cp-prev-meta-mono" style="margin-top:3px;">约 ${esc(st.wordCount.toLocaleString ? st.wordCount.toLocaleString() : st.wordCount)} 字 · 真实工程两难实录</div>` : ''}
          ${st.tldr ? `<div class="sqx-cp-callout">${renderFormulaInline(clipText(st.tldr, 230))}</div>` : ''}
          ${models.length ? `
            <div class="sqx-cp-tags">
              ${models.map((mid) => `<span class="sqx-dt-pill font-mono sqx-cp-tag-mono">${esc(mid)}</span>`).join('')}
            </div>
          ` : ''}
          <div class="sqx-cp-prev-cta">按 Enter ↵ 在「知识书库 · 研发故事」阅读全章</div>
        </div>`;
    }

    if (item.type === 'paper') {
      const p = item.payload || {};
      return `
        <div class="sqx-cp-prev-card">
          <div class="sqx-cp-prev-head">
            <span class="sqx-dt-co-badge"><span class="sqx-dt-dot" style="background:${esc(p.companyHex || item.hex || '#d4881a')};"></span>${esc(p.track || '经典论文')}${p.org ? ' · ' + esc(p.org) : ''}</span>
            <span class="sqx-cp-prev-meta-mono">${esc(p.year || '')}${p.level ? ' · ' + esc(p.level) : ''}</span>
          </div>
          <div class="sqx-cp-prev-title">${esc(p.title || item.title)}</div>
          ${p.tldr ? `<p class="sqx-cp-prev-body">${renderFormulaInline(clipText(p.tldr, 165))}</p>` : ''}
          ${p.whyNow ? `
            <div class="sqx-cp-callout">
              <div class="sqx-cp-callout-label">为何今天仍必读</div>
              <div>${renderFormulaInline(clipText(p.whyNow, 165))}</div>
            </div>
          ` : ''}
          ${(p.prereq || p.siteLabel) ? `
            <div class="sqx-cp-tags">
              ${p.prereq ? `<span class="sqx-dt-pill sqx-cp-tag">前置：${esc(p.prereq)}</span>` : ''}
              ${p.siteLabel ? `<span class="sqx-dt-pill sqx-cp-tag">${esc(p.siteLabel)}</span>` : ''}
            </div>
          ` : ''}
          <div class="sqx-cp-prev-cta">按 Enter ↵ 在「知识书库 · 经典论文」查看文献卡</div>
        </div>`;
    }

    if (item.type === 'blog') {
      const post = item.payload || {};
      const tags = Array.isArray(post.tags) ? post.tags.slice(0, 5) : [];
      return `
        <div class="sqx-cp-prev-card">
          <div class="sqx-cp-prev-head">
            <span class="sqx-dt-co-badge"><span class="sqx-dt-dot" style="background:${esc(post.hex || item.hex || '#3961df')};"></span>工程专栏 · ${esc(post.categoryLabel || '技术长文')}</span>
            <span class="sqx-cp-prev-meta-mono">${esc(post.readMins || 10)} min${post.date ? ' · ' + esc(post.date) : ''}</span>
          </div>
          <div class="sqx-cp-prev-title">${esc(post.title || item.title)}</div>
          ${post.author ? `<div class="sqx-cp-prev-sub">作者：${esc(post.author)}</div>` : ''}
          ${post.subtitle ? `<p class="sqx-cp-prev-body">${renderFormulaInline(clipText(post.subtitle, 190))}</p>` : ''}
          ${tags.length ? `
            <div class="sqx-cp-tags">
              ${tags.map((tag) => `<span class="sqx-dt-pill sqx-cp-tag">${esc(tag)}</span>`).join('')}
            </div>
          ` : ''}
          ${(post.linkedArena && post.linkedArena.length) || (post.linkedInterviews && post.linkedInterviews.length) ? `
            <div class="sqx-cp-prev-meta-mono" style="margin-top:8px;">
              关联实练：${(post.linkedArena || []).length} 道算子 · ${(post.linkedInterviews || []).length} 道面经
            </div>
          ` : ''}
          <div class="sqx-cp-prev-cta">按 Enter ↵ 在「知识书库 · 工程专栏」精读全文</div>
        </div>`;
    }

    if (item.type === 'journey') {
      const st = item.payload || {};
      const heads = (Array.isArray(st.blocks) ? st.blocks : [])
        .map((b) => cleanPlainText((b && b.h) || ''))
        .filter(Boolean)
        .slice(0, 4);
      return `
        <div class="sqx-cp-prev-card">
          <div class="sqx-cp-prev-head">
            <span class="sqx-dt-co-badge"><span class="sqx-dt-dot" style="background:${esc(st.hue || item.hex || '#139271')};"></span>十关微课 · 第 ${esc(st.no || '')} 关</span>
            <span class="sqx-cp-prev-meta-mono">${st.masteredCount > 0 ? esc(`${st.masteredCount}/${st.quizCount || 0} 已掌握`) : esc(`${st.quizCount || 0} 题自测`)} · ${esc(st.blockCount || 0)} 节讲义</span>
          </div>
          <div class="sqx-cp-prev-title">${esc(st.title || item.title)}</div>
          ${st.sub ? `<div class="sqx-cp-prev-sub">${esc(st.sub)}</div>` : ''}
          ${st.intro ? `<p class="sqx-cp-prev-body">${renderFormulaInline(clipText(st.intro, 165))}</p>` : ''}
          ${heads.length ? `
            <div class="sqx-cp-prev-label">本关核心讲义</div>
            <ul class="sqx-cp-outline">
              ${heads.map((h) => `<li>${esc(h)}</li>`).join('')}
            </ul>
          ` : ''}
          ${st.anchor && st.anchor.label ? `<div class="sqx-cp-prev-meta-mono" style="margin-top:8px;">${esc(cleanPlainText(st.anchor.label))}</div>` : ''}
          <div class="sqx-cp-prev-cta">按 Enter ↵ 在「知识书库 · 十关微课」开始闯关</div>
        </div>`;
    }

    /* Quick Workspace Action Preview with Live Environment Status */
    let liveStatus = '';
    const actType = item.payload && item.payload.action;
    if (actType === 'toggle-theme') {
      liveStatus = getThemeSafe() === 'dark' ? '当前外观：黑曜石暗场（按 Enter 切回光学浅色）' : '当前外观：Apple 光学浅色（按 Enter 切换黑曜石暗场）';
    } else if (actType === 'toggle-sound') {
      liveStatus = isSoundOnSafe() ? '当前音频状态：已开启丝弦微响' : '当前音频状态：静音（默认克制）';
    } else if (actType === 'check-update') {
      liveStatus = `当前客户端版本：v${getAppVersionSafe().replace(/^v/i, '')}`;
    } else if (actType === 'cloud-sync') {
      try {
        const cs = root.SQX_CLOUD && typeof root.SQX_CLOUD.getState === 'function' ? root.SQX_CLOUD.getState() : null;
        if (cs && cs.loggedIn && cs.user) {
          const who = cs.user.displayName || cs.user.email || '已登录账号';
          liveStatus = `已登录：${who}（按 Enter 立即同步进度与跨端勋章）`;
        } else {
          liveStatus = '当前离线访客态 · 按 Enter 打开三七弦云端账号面板';
        }
      } catch (_err) {
        liveStatus = '支持双向同步练习进度、算子笔记与跨端书签';
      }
    } else if (actType === 'toggle-sidebar') {
      const collapsed = typeof document !== 'undefined' && Boolean(document.querySelector('.sqx-dt-root.is-sidebar-collapsed'));
      liveStatus = collapsed ? '当前侧边栏已折叠（按 Enter 展开导航）' : '当前侧边栏已展开（按 Enter 折叠为宽屏）';
    }

    return `
      <div class="sqx-cp-prev-card">
        <div class="sqx-cp-prev-head">
          <span class="sqx-dt-co-badge"><span class="sqx-dt-dot" style="background:${esc(item.hex || '#0071e3')};"></span>工作台快捷指令</span>
          ${item.meta ? `<span class="sqx-dt-kbd">${esc(item.meta)}</span>` : ''}
        </div>
        <div class="sqx-cp-prev-title" style="margin-bottom:6px;">${esc(item.title)}</div>
        <p class="sqx-cp-prev-body" style="margin-top:0;">${esc(item.subtitle)}</p>
        ${liveStatus ? `<div class="sqx-cp-callout">${esc(liveStatus)}</div>` : ''}
        <div class="sqx-cp-prev-cta">按 Enter ↵ 立即执行指令</div>
      </div>`;
  }

  /* -------------------- Self-Contained Apple Optical Craft Styles -------------------- */

  function ensureOpticalStyles() {
    if (typeof document === 'undefined' || !document.head) return;
    if (document.getElementById('sqx-cp-v2-style')) return;
    const style = document.createElement('style');
    style.id = 'sqx-cp-v2-style';
    style.textContent = `
      .sqx-cp-overlay {
        background: rgba(15, 18, 26, 0.24);
        backdrop-filter: saturate(140%) blur(10px);
        -webkit-backdrop-filter: saturate(140%) blur(10px);
        padding: min(10vh, 78px) 20px 24px;
      }
      :root[data-theme="dark"] .sqx-cp-overlay {
        background: rgba(4, 5, 10, 0.58);
      }
      .sqx-cp-modal {
        width: min(900px, 100%);
        height: min(588px, calc(100vh - 104px));
        grid-template-rows: 54px auto minmax(0, 1fr) 36px;
        border-radius: 16px;
        background: rgba(252, 252, 255, 0.96);
        border: 1px solid rgba(29, 29, 31, 0.11);
        box-shadow:
          0 28px 72px rgba(15, 23, 42, 0.18),
          0 4px 16px rgba(15, 23, 42, 0.08),
          inset 0 1px 0 rgba(255, 255, 255, 0.88);
      }
      :root[data-theme="dark"] .sqx-cp-modal {
        background: rgba(22, 24, 32, 0.96);
        border-color: rgba(255, 255, 255, 0.13);
        box-shadow:
          0 32px 84px rgba(0, 0, 0, 0.68),
          0 4px 16px rgba(0, 0, 0, 0.42),
          inset 0 1px 0 rgba(255, 255, 255, 0.12);
      }
      .sqx-cp-searchbar {
        padding: 0 16px;
        gap: 11px;
      }
      .sqx-cp-input {
        font-size: 15px;
        letter-spacing: -0.01em;
      }
      .sqx-cp-filters {
        padding: 7px 14px;
        gap: 5px;
        background: rgba(245, 245, 248, 0.48);
        scrollbar-width: none;
      }
      .sqx-cp-filters::-webkit-scrollbar {
        display: none;
      }
      :root[data-theme="dark"] .sqx-cp-filters {
        background: rgba(255, 255, 255, 0.028);
      }
      .sqx-cp-filter-chip {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        height: 25px;
        padding: 0 10px;
        border-radius: 999px;
        transition: background 140ms var(--n-ease, ease), color 140ms var(--n-ease, ease), border-color 140ms var(--n-ease, ease), transform 120ms ease;
      }
      .sqx-cp-filter-chip.is-empty {
        opacity: 0.48;
      }
      .sqx-cp-pill-cnt {
        font-family: var(--n-font-mono);
        font-size: 10px;
        font-weight: 500;
        color: var(--n-ink-4);
        font-variant-numeric: tabular-nums;
      }
      .sqx-cp-filter-chip.is-active .sqx-cp-pill-cnt {
        color: var(--n-accent);
      }
      .sqx-cp-body {
        grid-template-columns: minmax(0, 1.06fr) minmax(0, 0.94fr);
      }
      .sqx-cp-list {
        overflow-y: auto;
        padding: 8px 10px 14px;
      }
      .sqx-cp-item {
        position: relative;
        transition: background 110ms ease, border-color 110ms ease;
      }
      .sqx-cp-item:hover:not(.is-active) {
        background: rgba(29, 29, 31, 0.035);
      }
      :root[data-theme="dark"] .sqx-cp-item:hover:not(.is-active) {
        background: rgba(255, 255, 255, 0.045);
      }
      .sqx-cp-item.is-active::before {
        content: '';
        position: absolute;
        left: 0;
        top: 6px;
        bottom: 6px;
        width: 2.5px;
        border-radius: 99px;
        background: var(--n-accent);
      }
      .sqx-cp-hl {
        background: rgba(0, 113, 227, 0.16);
        color: inherit;
        border-radius: 3px;
        padding: 0 1.5px;
      }
      :root[data-theme="dark"] .sqx-cp-hl {
        background: rgba(10, 132, 255, 0.28);
      }
      .sqx-cp-preview {
        overflow-y: auto;
        padding: 14px 16px;
        background: rgba(245, 245, 248, 0.42);
      }
      :root[data-theme="dark"] .sqx-cp-preview {
        background: rgba(12, 13, 18, 0.44);
      }
      .sqx-cp-prev-card {
        border-radius: 11px;
        background: rgba(255, 255, 255, 0.84);
        box-shadow: var(--n-shadow-xs, 0 1px 2px rgba(0, 0, 0, 0.04)), inset 0 1px 0 rgba(255, 255, 255, 0.85);
        animation: sqxCpPrevIn 130ms var(--n-ease, ease);
      }
      :root[data-theme="dark"] .sqx-cp-prev-card {
        background: rgba(26, 29, 38, 0.82);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08);
      }
      @keyframes sqxCpPrevIn {
        from { opacity: 0.45; transform: translateY(2px); }
        to { opacity: 1; transform: translateY(0); }
      }
      .sqx-cp-prev-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 7px;
      }
      .sqx-cp-prev-meta-mono {
        font-family: var(--n-font-mono);
        font-size: 11px;
        color: var(--n-ink-3);
        font-variant-numeric: tabular-nums;
      }
      .sqx-cp-prev-title {
        font-size: 15px;
        font-weight: 700;
        line-height: 1.38;
        letter-spacing: -0.014em;
        color: var(--n-ink-1);
      }
      .sqx-cp-prev-title--lg {
        font-size: 16px;
      }
      .sqx-cp-prev-sub {
        font-size: 11.5px;
        color: var(--n-ink-3);
        margin-top: 3px;
        line-height: 1.45;
      }
      .sqx-cp-prev-body {
        margin: 9px 0 0;
        font-size: 12px;
        line-height: 1.6;
        color: var(--n-ink-2);
      }
      .sqx-cp-prev-formula {
        margin: 10px 0 2px;
        font-size: 12.5px;
        overflow-x: auto;
      }
      .sqx-cp-prev-v--sm {
        font-size: 11px;
      }
      .sqx-cp-prev-label {
        font-size: 10.5px;
        font-weight: 600;
        color: var(--n-ink-3);
        margin: 10px 0 5px;
        letter-spacing: 0.02em;
      }
      .sqx-cp-outline {
        margin: 0;
        padding-left: 16px;
        font-size: 11.5px;
        color: var(--n-ink-2);
        line-height: 1.58;
      }
      .sqx-cp-outline li + li {
        margin-top: 2px;
      }
      .sqx-cp-callout {
        margin-top: 10px;
        padding: 9px 11px;
        border-radius: 8px;
        background: var(--n-surface, #f5f5f7);
        border: 1px solid var(--n-hairline);
        font-size: 11.5px;
        line-height: 1.58;
        color: var(--n-ink-2);
      }
      .sqx-cp-callout-label {
        font-size: 10px;
        font-weight: 650;
        color: var(--n-ink-3);
        margin-bottom: 3px;
        letter-spacing: 0.03em;
      }
      .sqx-cp-tags {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
        margin-top: 9px;
      }
      .sqx-cp-tag {
        font-size: 10.5px;
      }
      .sqx-cp-tag-mono {
        font-size: 10px;
      }
      .sqx-cp-prev-cta {
        margin-top: 12px;
        padding-top: 9px;
        border-top: 1px solid var(--n-hairline);
        font-size: 11px;
        color: var(--n-accent);
        font-weight: 600;
      }
      .sqx-cp-prev-empty {
        text-align: center;
        padding: 36px 18px;
        color: var(--n-ink-3);
      }
      .sqx-cp-prev-empty-title {
        font-size: 13px;
        font-weight: 600;
        color: var(--n-ink-2);
        margin-bottom: 5px;
      }
      .sqx-cp-prev-empty-sub {
        font-size: 11.5px;
        line-height: 1.55;
      }
      .sqx-cp-footer {
        background: rgba(245, 245, 248, 0.56);
      }
      :root[data-theme="dark"] .sqx-cp-footer {
        background: rgba(15, 17, 23, 0.64);
      }
      @media (max-width: 720px) {
        .sqx-cp-body {
          grid-template-columns: minmax(0, 1fr);
        }
        .sqx-cp-list {
          border-right: none;
        }
        .sqx-cp-preview {
          display: none;
        }
      }
    `;
    document.head.appendChild(style);
  }

  /* -------------------- State, DOM & Interaction -------------------- */

  const state = {
    initialized: false,
    open: false,
    query: '',
    filter: 'all',
    items: [],
    tabCounts: {},
    counts: {},
    tokens: [],
    activeIdx: 0,
    onSelect: null,
    lastFocused: null,
    lastPointerX: -1,
    lastPointerY: -1,
    lazyWarmPromise: null,
    els: null,
  };

  function warmLazyDatasetsInBackground() {
    const D = getDataApi();
    if (!D || typeof D.ensureDataset !== 'function') return;
    const keys = ['stories', 'roadmap', 'deep', 'blog'];
    const needsLoad = typeof D.isDatasetLoaded === 'function'
      ? keys.some((k) => {
          try { return !D.isDatasetLoaded(k); } catch (_err) { return true; }
        })
      : true;
    if (!needsLoad) return;
    if (state.lazyWarmPromise) return;
    state.lazyWarmPromise = Promise.resolve(D.ensureDataset(keys))
      .catch(() => null)
      .then(() => {
        state.lazyWarmPromise = null;
        _indexCache = null;
        _indexSig = '';
        if (state.open) {
          refreshResults();
        }
      });
  }

  function ensureDom() {
    ensureOpticalStyles();
    if (state.els && state.els.overlay && document.body.contains(state.els.overlay)) {
      return state.els;
    }

    const overlay = document.createElement('div');
    overlay.className = 'sqx-cp-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', '三七弦全局 Spotlight 命令面板');
    overlay.innerHTML = `
      <div class="sqx-cp-modal">
        <div class="sqx-cp-searchbar">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7"></circle>
            <path d="M20 20l-3.5-3.5"></path>
          </svg>
          <input type="text" class="sqx-cp-input" placeholder="搜索 18 算子、154 模型、深潜沙盘、59 面经、312 榜单、49 故事、32 论文、10 专栏与微课…" autocomplete="off" spellcheck="false" />
          <button type="button" class="sqx-cp-clear" title="清空输入" aria-label="清空输入" style="display:none;">×</button>
          <span class="sqx-dt-kbd">ESC</span>
        </div>
        <div class="sqx-cp-filters" role="tablist" aria-label="检索分类筛选"></div>
        <div class="sqx-cp-body">
          <div class="sqx-cp-list sqx-dt-scroll" role="listbox" aria-label="搜索结果列表"></div>
          <div class="sqx-cp-preview sqx-dt-scroll" aria-live="polite"></div>
        </div>
        <div class="sqx-cp-footer">
          <div class="sqx-cp-hints">
            <span><kbd class="sqx-dt-kbd">↑↓</kbd> 选择</span>
            <span><kbd class="sqx-dt-kbd">↵</kbd> 打开</span>
            <span><kbd class="sqx-dt-kbd">Tab</kbd> 切分类</span>
            <span><kbd class="sqx-dt-kbd">⌘K</kbd> 呼出</span>
          </div>
          <span class="sqx-cp-count font-mono"></span>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    const els = {
      overlay,
      modal: overlay.querySelector('.sqx-cp-modal'),
      input: overlay.querySelector('.sqx-cp-input'),
      clearBtn: overlay.querySelector('.sqx-cp-clear'),
      filters: overlay.querySelector('.sqx-cp-filters'),
      list: overlay.querySelector('.sqx-cp-list'),
      preview: overlay.querySelector('.sqx-cp-preview'),
      count: overlay.querySelector('.sqx-cp-count'),
    };

    overlay.addEventListener('pointerdown', (e) => {
      if (e.target === overlay) close();
    });

    els.input.addEventListener('input', () => {
      state.query = els.input.value;
      state.activeIdx = 0;
      refreshResults();
    });

    els.clearBtn.addEventListener('click', () => {
      state.query = '';
      els.input.value = '';
      state.activeIdx = 0;
      refreshResults();
      els.input.focus();
    });

    els.filters.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cp-filter]');
      if (!btn) return;
      state.filter = btn.getAttribute('data-cp-filter') || 'all';
      state.activeIdx = 0;
      haptic('tick');
      refreshResults();
      els.input.focus();
    });

    els.list.addEventListener('pointermove', (e) => {
      if (Math.abs(e.clientX - state.lastPointerX) < 2 && Math.abs(e.clientY - state.lastPointerY) < 2) {
        return;
      }
      state.lastPointerX = e.clientX;
      state.lastPointerY = e.clientY;
      const row = e.target.closest('[data-cp-idx]');
      if (!row) return;
      const idx = Number(row.getAttribute('data-cp-idx'));
      if (!Number.isNaN(idx) && idx !== state.activeIdx) {
        state.activeIdx = idx;
        syncActiveSelection(false);
      }
    });

    els.list.addEventListener('click', (e) => {
      const row = e.target.closest('[data-cp-idx]');
      if (!row) return;
      const idx = Number(row.getAttribute('data-cp-idx'));
      if (!Number.isNaN(idx) && state.items[idx]) {
        commitSelection(state.items[idx]);
      }
    });

    state.els = els;
    return els;
  }

  function renderFilterBar() {
    const els = state.els;
    if (!els) return;
    const hasQuery = Boolean(state.query && state.query.trim());
    els.filters.innerHTML = FILTER_TABS.map((t) => {
      const cnt = state.tabCounts[t.id] || 0;
      const isAct = state.filter === t.id;
      const isEmpty = hasQuery && cnt === 0 && !isAct;
      const badge = cnt > 0 ? `<span class="sqx-cp-pill-cnt">${cnt}</span>` : '';
      return `<button type="button" class="sqx-cp-filter-chip${isAct ? ' is-active' : ''}${isEmpty ? ' is-empty' : ''}" data-cp-filter="${t.id}" role="tab" aria-selected="${isAct}">${esc(t.label)}${badge}</button>`;
    }).join('');
  }

  function getGroupHeading(type) {
    const base = GROUP_BASE_LABELS[type] || type;
    if (type === 'action') return base;
    const total = state.counts[type] || 0;
    return total > 0 ? `${base} (${total})` : base;
  }

  function refreshResults() {
    const els = state.els;
    if (!els) return;

    els.clearBtn.style.display = state.query ? 'inline-flex' : 'none';

    const res = collectResults(state.query, state.filter);
    state.items = res.items;
    state.tabCounts = res.tabCounts;
    state.counts = res.counts;
    state.tokens = res.tokens;

    renderFilterBar();

    if (state.activeIdx >= state.items.length) {
      state.activeIdx = Math.max(0, state.items.length - 1);
    }

    if (!state.items.length) {
      els.list.innerHTML = `
        <div style="padding:38px 16px;text-align:center;color:var(--n-ink-3);font-size:12.5px;line-height:1.6;">
          当前分类下无匹配结果，请调整关键词或按 <kbd class="sqx-dt-kbd">Tab</kbd> 切换分组
        </div>`;
      els.preview.innerHTML = renderPreview(null);
      els.count.textContent = '0 项匹配';
      return;
    }

    let html = '';
    let lastGroup = '';
    for (let i = 0; i < state.items.length; i++) {
      const it = state.items[i];
      if (it.type !== lastGroup) {
        lastGroup = it.type;
        html += `<div class="sqx-cp-group-label">${esc(getGroupHeading(it.type))}</div>`;
      }
      html += `
        <button type="button" class="sqx-cp-item${i === state.activeIdx ? ' is-active' : ''}" data-cp-idx="${i}" role="option" aria-selected="${i === state.activeIdx}">
          <span class="sqx-dt-dot" style="background:${esc(it.hex)};"></span>
          <div style="min-width:0;">
            <div class="sqx-cp-item-title">${highlightMatch(it.title, state.tokens)}</div>
            ${it.subtitle ? `<div class="sqx-cp-item-sub">${highlightMatch(it.subtitle, state.tokens)}</div>` : ''}
          </div>
          ${it.meta ? `<span class="sqx-cp-item-meta">${esc(it.meta)}</span>` : ''}
        </button>`;
    }

    els.list.innerHTML = html;
    const hasQuery = Boolean(state.query && state.query.trim());
    els.count.textContent = hasQuery
      ? `匹配 ${res.totalMatched} 项 · 展示前 ${state.items.length} 项`
      : `全库离线索引 · ${state.tabCounts.all || state.items.length} 项`;
    els.preview.innerHTML = renderPreview(state.items[state.activeIdx]);
  }

  function syncActiveSelection(shouldScroll) {
    const els = state.els;
    if (!els) return;
    const rows = els.list.querySelectorAll('[data-cp-idx]');
    let activeEl = null;
    for (let i = 0; i < rows.length; i++) {
      const isAct = Number(rows[i].getAttribute('data-cp-idx')) === state.activeIdx;
      rows[i].classList.toggle('is-active', isAct);
      rows[i].setAttribute('aria-selected', isAct ? 'true' : 'false');
      if (isAct) activeEl = rows[i];
    }
    if (shouldScroll && activeEl && typeof activeEl.scrollIntoView === 'function') {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
    els.preview.innerHTML = renderPreview(state.items[state.activeIdx] || null);
  }

  function executeStandaloneFallback(item) {
    if (!item || item.type !== 'action' || !item.payload) return;
    const act = item.payload.action;
    if (act === 'toggle-theme') {
      if (root.SQX_THEME && typeof root.SQX_THEME.toggleTheme === 'function') {
        try { root.SQX_THEME.toggleTheme(); } catch (_err) { /* ignore */ }
      } else if (typeof document !== 'undefined' && document.documentElement) {
        const next = getThemeSafe() === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        try { root.localStorage && root.localStorage.setItem('sqx_native_theme', next); } catch (_err) { /* ignore */ }
      }
    } else if (act === 'check-update') {
      if (root.SQX_UPDATER && typeof root.SQX_UPDATER.checkForUpdates === 'function') {
        try { root.SQX_UPDATER.checkForUpdates({ silent: false }); } catch (_err) { /* ignore */ }
      }
    } else if (act === 'toggle-sound') {
      if (root.SQX_HAPTICS && typeof root.SQX_HAPTICS.setSoundEnabled === 'function') {
        try { root.SQX_HAPTICS.setSoundEnabled(!isSoundOnSafe()); } catch (_err) { /* ignore */ }
      }
    }
    try {
      if (typeof root.dispatchEvent === 'function' && typeof root.CustomEvent === 'function') {
        root.dispatchEvent(new root.CustomEvent('sqx-command-palette-select', { detail: item }));
      }
    } catch (_err) {
      /* ignore */
    }
  }

  function bridgeDesktopActionIfUnhandled(act, beforeSnap) {
    if (typeof document === 'undefined') return;
    if (act === 'toggle-sidebar') {
      const dtRoot = document.querySelector('.sqx-dt-root');
      const afterCollapsed = dtRoot ? dtRoot.classList.contains('is-sidebar-collapsed') : null;
      if (dtRoot && afterCollapsed === beforeSnap.sidebarCollapsed) {
        const btn = document.querySelector('[data-action="toggle-sidebar"]');
        if (btn && typeof btn.click === 'function') btn.click();
      }
    } else if (act === 'check-update') {
      const nowChecking = Boolean(
        document.querySelector('[data-action="check-update"].is-checking') ||
        (root.SQX_UPDATER && typeof root.SQX_UPDATER.getState === 'function' && root.SQX_UPDATER.getState().status === 'checking')
      );
      if (!nowChecking && !beforeSnap.checkingUpdate) {
        const btn = document.querySelector('[data-action="check-update"]');
        if (btn && typeof btn.click === 'function') {
          btn.click();
        } else if (root.SQX_UPDATER && typeof root.SQX_UPDATER.checkForUpdates === 'function') {
          try { root.SQX_UPDATER.checkForUpdates({ silent: false }); } catch (_err) { /* ignore */ }
        }
      }
    } else if (act === 'cloud-sync') {
      const nowSyncing = Boolean(root.SQX_CLOUD && typeof root.SQX_CLOUD.getState === 'function' && root.SQX_CLOUD.getState().syncing);
      const modalOpen = Boolean(document.querySelector('.sqx-cloud-modal.is-open, .sqx-dt-cloud-overlay.is-open, [data-cloud-modal="open"]'));
      if (!nowSyncing && !modalOpen && !beforeSnap.cloudSyncing) {
        const btn = document.querySelector('[data-action="open-cloud"]');
        if (btn && typeof btn.click === 'function') {
          btn.click();
        } else if (root.SQX_CLOUD && typeof root.SQX_CLOUD.syncNow === 'function') {
          try { root.SQX_CLOUD.syncNow(); } catch (_err) { /* ignore */ }
        }
      }
    }
  }

  function commitSelection(item) {
    if (!item) return;
    const cleanItem = {
      type: item.type,
      id: item.id,
      title: item.title,
      subtitle: item.subtitle,
      meta: item.meta,
      hex: item.hex,
      payload: item.payload,
    };
    const act = cleanItem.type === 'action' && cleanItem.payload ? cleanItem.payload.action : '';
    const beforeSnap = act && typeof document !== 'undefined' ? {
      sidebarCollapsed: Boolean(document.querySelector('.sqx-dt-root.is-sidebar-collapsed')),
      checkingUpdate: Boolean(document.querySelector('[data-action="check-update"].is-checking')),
      cloudSyncing: Boolean(root.SQX_CLOUD && typeof root.SQX_CLOUD.getState === 'function' && root.SQX_CLOUD.getState().syncing),
    } : null;

    haptic('pluck');
    close();
    if (typeof state.onSelect === 'function') {
      state.onSelect(cleanItem);
      if (act && beforeSnap) {
        bridgeDesktopActionIfUnhandled(act, beforeSnap);
      }
    } else {
      executeStandaloneFallback(cleanItem);
    }
  }

  function moveActive(delta) {
    if (!state.items.length) return;
    state.activeIdx = (state.activeIdx + delta + state.items.length) % state.items.length;
    haptic('tick');
    syncActiveSelection(true);
  }

  function onGlobalKeyDown(e) {
    const keyLower = String(e.key || '').toLowerCase();
    const isCmdK = (e.metaKey || e.ctrlKey) && !e.altKey && keyLower === 'k';
    if (isCmdK) {
      e.preventDefault();
      e.stopPropagation();
      toggle();
      return;
    }

    if (!state.open) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close();
      return;
    }

    if (e.key === 'ArrowDown' || (e.ctrlKey && !e.metaKey && keyLower === 'n')) {
      e.preventDefault();
      moveActive(1);
      return;
    }

    if (e.key === 'ArrowUp' || (e.ctrlKey && !e.metaKey && keyLower === 'p')) {
      e.preventDefault();
      moveActive(-1);
      return;
    }

    if (e.key === 'PageDown') {
      e.preventDefault();
      if (!state.items.length) return;
      state.activeIdx = Math.min(state.items.length - 1, state.activeIdx + 6);
      haptic('tick');
      syncActiveSelection(true);
      return;
    }

    if (e.key === 'PageUp') {
      e.preventDefault();
      if (!state.items.length) return;
      state.activeIdx = Math.max(0, state.activeIdx - 6);
      haptic('tick');
      syncActiveSelection(true);
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      const idx = FILTER_TABS.findIndex((t) => t.id === state.filter);
      const step = e.shiftKey ? -1 : 1;
      const next = (idx + step + FILTER_TABS.length) % FILTER_TABS.length;
      state.filter = FILTER_TABS[next].id;
      state.activeIdx = 0;
      haptic('tick');
      refreshResults();
      return;
    }

    if (e.key === 'Enter' && !e.isComposing) {
      e.preventDefault();
      if (state.items[state.activeIdx]) {
        commitSelection(state.items[state.activeIdx]);
      }
    }
  }

  /* -------------------- Public API -------------------- */

  function init(opts) {
    if (opts && typeof opts.onSelect === 'function') {
      state.onSelect = opts.onSelect;
    }
    if (typeof document !== 'undefined' && document.body) {
      ensureDom();
      if (!state.initialized) {
        document.addEventListener('keydown', onGlobalKeyDown, true);
        state.initialized = true;
      }
    }
  }

  function open(initialArg) {
    if (typeof document === 'undefined' || !document.body) return;
    ensureDom();
    if (!state.initialized) {
      init({});
    }
    let initialQuery = '';
    let initialFilter = 'all';
    if (typeof initialArg === 'string') {
      initialQuery = initialArg;
    } else if (initialArg && typeof initialArg === 'object') {
      if (typeof initialArg.query === 'string') initialQuery = initialArg.query;
      if (typeof initialArg.filter === 'string' && FILTER_TABS.some((t) => t.id === initialArg.filter)) {
        initialFilter = initialArg.filter;
      }
    }

    state.lastFocused = document.activeElement;
    state.open = true;
    state.filter = initialFilter;
    state.query = initialQuery;
    state.activeIdx = 0;
    state.lastPointerX = -1;
    state.lastPointerY = -1;

    state.els.input.value = state.query;
    state.els.overlay.classList.add('is-open');
    refreshResults();
    warmLazyDatasetsInBackground();
    haptic('pluck');

    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => {
        if (state.els && state.els.input) {
          state.els.input.focus();
          state.els.input.select();
        }
      });
    }
  }

  function close() {
    if (!state.open) return;
    state.open = false;
    if (state.els && state.els.overlay) {
      state.els.overlay.classList.remove('is-open');
    }
    if (state.lastFocused && typeof state.lastFocused.focus === 'function') {
      try {
        state.lastFocused.focus();
      } catch (_err) {
        /* ignore */
      }
    }
    state.lastFocused = null;
  }

  function toggle(initialArg) {
    if (state.open) close();
    else open(initialArg);
  }

  function isOpen() {
    return state.open;
  }

  function getStats() {
    const idx = buildIndex();
    return Object.assign({ total: idx.totalItems }, idx.counts);
  }

  const paletteApi = {
    init,
    open,
    close,
    toggle,
    isOpen,
    refresh: refreshResults,
    getStats,
  };

  root.SQX_COMMAND_PALETTE = paletteApi;
  root.SQX_DESKTOP_PALETTE = paletteApi;
})(typeof window !== 'undefined' ? window : globalThis);
