/*!
 * 三七弦 · 大模型图鉴 — 零依赖出版级数学公式排版引擎 (SQX_MATH v1.0.0)
 * 覆盖：独立显示公式块（分式/上下标对齐/大型求和算符/横线根号/变量斜体与算符正体）、
 * 行内公式排版（严格保护蛇形代码标识符、URL 与 CLI 参数）以及 SVG <tspan> 公式标注。
 */
(function (root) {
  'use strict';

  const VERSION = '1.0.0';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* 明确保持原样、绝不拆解下标的程序/系统标识符 */
  const CODE_IDENT_SET = new Set([
    'logical_blk', 'phys_blk', 'block_table', 'req_id', 'topk_idx', 'topk_w',
    'group_mask', 'top_k', 'KV_Cache', 'KV_Memory', 'Context_Max',
    'max_seq_len', 'num_kv_heads', 'kv_lora_rank', 'num_local_experts',
    'gpu_cache_usage_perc', 'num_preemptions_total', 'num_requests_waiting',
    'max_num_seqs', 'max_num_batched_tokens', 'max_model_len',
    'batch_size', 'seq_len', 'head_dim', 'vocab_size', 'hidden_size',
    'n_routed_experts', 'num_experts_per_tok', 'rope_theta', 'rms_norm_eps',
    'use_cache', 'tie_word_embeddings', 'torch_dtype', 'model_type'
  ]);

  /* 公式中应保持正体的算符、函数名、单位与缩写 */
  const UPRIGHT_WORDS = new Set([
    'softmax', 'Softmax', 'RMSNorm', 'LayerNorm', 'RoPE', 'Concat', 'concat',
    'TopK', 'TopM', 'Top2', 'Top1', 'ReLU', 'SiLU', 'GELU', 'SwiGLU', 'Sigmoid',
    'exp', 'log', 'ln', 'mean', 'std', 'var', 'sign', 'min', 'max', 'argmax', 'argmin',
    'SDPA', 'Act', 'SharedFFN', 'SharedLMHead', 'Expert', 'Dispatch', 'Tokenizer',
    'Attention', 'Attn', 'MHA', 'GQA', 'MQA', 'MLA', 'MoE', 'FFN', 'DPO', 'GRPO', 'PPO',
    'BF16', 'FP16', 'FP8', 'INT8', 'INT4', 'NVFP4', 'HBM', 'BW', 'RDMA',
    'Bytes', 'Waste', 'Util', 'AI', 'TTFT', 'TPOT', 'FLOPs', 'MaxNodes',
    'PeakCompute', 'Selection', 'Weight', 'Update', 'Scheduler', 'Chunked',
    'Prefill', 'Decode', 'Mixtral', 'DeepSeek', 'Llama', 'Qwen', 'TRM', 'Emb',
    'vs', 'else', 'token', 'tokens', 'EOS', 'SSD', 'KV', 'Cache', 'Memory',
    'Image', 'Audio', 'Video', 'Context', 'Max', 'NumBlocks', 'KiB', 'MiB', 'GiB', 'GB', 'MB', 'KB'
  ]);

  /* 不可斜体化的黑板粗体与大算符 */
  const BLACKBOARD_SET = new Set(['ℝ', 'ℕ', 'ℤ', 'ℚ', 'ℂ', '𝔼', 'ℙ']);

  /* 小写希腊字母（出版标准斜体） */
  const GREEK_ITALIC = /^[αβγδεζηθικλμνξοπρςστυφχψω]$/;

  /* 分式两侧不得包含的明显单位/非分式词对 */
  const NON_FRAC_RE = /^(?:FP\d+|BF\d+|INT\d+|H\d+|A\d+|L\d+|K|V|Q|O|MB|GB|KB|KiB|MiB|GiB|TB|ms|s|tok)$/i;

  function isWordChar(ch) {
    return ch && /[A-Za-z0-9_]/.test(ch);
  }

  function isGreekOrMathLetter(ch) {
    return ch && /[A-Za-zα-ωΑ-Ωℝℕℤℚℂ𝔼ℙ∇∂]/.test(ch);
  }

  function isCombiningAccent(ch) {
    return ch && /[\u0300-\u036f′'']/.test(ch);
  }

  function isProtectedIdent(token) {
    if (!token) return false;
    if (CODE_IDENT_SET.has(token)) return true;
    /* 三个及以上下划线片段必为代码变量名（如 max_num_batched_tokens） */
    const parts = token.split('_');
    if (parts.length >= 3 && parts.every((p) => /^[A-Za-z0-9]+$/.test(p))) return true;
    return false;
  }

  function readBraced(str, start) {
    if (str[start] !== '{') return null;
    let depth = 0;
    for (let i = start; i < str.length; i++) {
      if (str[i] === '{') depth++;
      else if (str[i] === '}') {
        depth--;
        if (depth === 0) {
          return { content: str.slice(start + 1, i), next: i + 1 };
        }
      }
    }
    return null;
  }

  function readBalanced(str, start, openCh, closeCh) {
    if (str[start] !== openCh) return null;
    let depth = 0;
    for (let i = start; i < str.length; i++) {
      if (str[i] === openCh) depth++;
      else if (str[i] === closeCh) {
        depth--;
        if (depth === 0) {
          return { content: str.slice(start + 1, i), next: i + 1 };
        }
      }
    }
    return null;
  }

  /* 从下标或上标符号后的位置读取单个脚本参数 */
  function readSingleScript(str, pos, kind, isDisplay) {
    if (pos >= str.length) return null;
    if (str[pos] === '{') {
      const br = readBraced(str, pos);
      if (br) return { raw: br.content, braced: true, next: br.next };
    }
    if (kind === '^') {
      /* 非花括号上标：支持 T / ⊤ / 单个字母 / 连续数字 / 简单符号 */
      const rest = str.slice(pos);
      const m = rest.match(/^(?:[0-9]+|[A-Za-zα-ωΑ-Ω\*⊤][′']?)/);
      if (m) return { raw: m[0], braced: false, next: pos + m[0].length };
      return null;
    }
    /* 非花括号下标：先排除多段代码变量 */
    const rest = str.slice(pos);
    const m = rest.match(/^([A-Za-z0-9α-ωΑ-ΩθπμεΔΩ\?]+)(['′])?/);
    if (!m) return null;
    /* 如果紧接着又来一个下划线加字母，说明属于三段式 snake_case，放弃拆分 */
    const afterIdx = pos + m[0].length;
    if (str[afterIdx] === '_' && /[A-Za-z0-9]/.test(str[afterIdx + 1] || '')) {
      return null;
    }
    return { raw: m[1], trailingPrime: m[2] || '', braced: false, next: afterIdx };
  }

  /* 读取紧跟在原子后面的下标与/或上标（任意先后顺序，并兼容 Unicode ᵀ） */
  function readSubSup(str, start, isDisplay) {
    let i = start;
    let sub = null;
    let sup = null;
    let trailingPrime = '';

    for (let round = 0; round < 2; round++) {
      if (i >= str.length) break;
      const ch = str[i];
      if (ch === '_' && sub == null) {
        const sc = readSingleScript(str, i + 1, '_', isDisplay);
        if (!sc) break;
        sub = sc.raw;
        if (sc.trailingPrime) trailingPrime += sc.trailingPrime;
        i = sc.next;
      } else if (ch === '^' && sup == null) {
        const sc = readSingleScript(str, i + 1, '^', isDisplay);
        if (!sc) break;
        sup = sc.raw;
        i = sc.next;
      } else if (ch === 'ᵀ' && sup == null) {
        sup = '⊤';
        i += 1;
      } else {
        break;
      }
    }

    if (sub == null && sup == null) return null;
    return { sub, sup, trailingPrime, next: i };
  }

  function formatScriptContent(raw, kind, isDisplay) {
    if (kind === '^' && (raw === 'T' || raw === '⊤')) {
      return '<span class="sqx-mtrans">⊤</span>';
    }
    /* 在花括号上下标内部，将紧贴单字母间的短横线（如 n-m, t-1, i-j, k-1, n − m）转为数学减号 */
    const normalized = raw.replace(/([A-Za-z0-9])\s*-\s*([A-Za-z0-9])/g, (full, a, b) => {
      if (a.length === 1 && b.length === 1) return `${a}−${b}`;
      return full;
    });
    return parseExpr(normalized, isDisplay, true);
  }

  function wrapBaseWithScripts(baseHtml, sub, sup, trailingPrime, isDisplay) {
    const primeHtml = trailingPrime ? '<span class="sqx-mprime">′</span>' : '';
    if (sub != null && sup != null) {
      const supHtml = formatScriptContent(sup, '^', isDisplay);
      const subHtml = formatScriptContent(sub, '_', isDisplay);
      return `${baseHtml}${primeHtml}<span class="sqx-ms"><span class="sqx-ms-sup">${supHtml}</span><span class="sqx-ms-sub">${subHtml}</span></span>`;
    }
    if (sup != null) {
      const supHtml = formatScriptContent(sup, '^', isDisplay);
      const cls = (sup === 'T' || sup === '⊤') ? 'sqx-msup sqx-msup--t' : 'sqx-msup';
      return `${baseHtml}${primeHtml}<sup class="${cls}">${supHtml}</sup>`;
    }
    if (sub != null) {
      const subHtml = formatScriptContent(sub, '_', isDisplay);
      return `${baseHtml}${primeHtml}<sub class="sqx-msub">${subHtml}</sub>`;
    }
    return `${baseHtml}${primeHtml}`;
  }

  function formatAtomText(tok, isDisplay, inScript) {
    if (!tok) return '';
    if (BLACKBOARD_SET.has(tok)) {
      return `<span class="sqx-mbb">${esc(tok)}</span>`;
    }
    if (!isDisplay) {
      /* 行内模式：仅在已明确为数学表达式上下文内给单字母变量轻斜体 */
      if (inScript && /^[A-Za-z]$/.test(tok)) {
        return `<var class="sqx-mv">${esc(tok)}</var>`;
      }
      return esc(tok);
    }
    /* 独立公式块模式 */
    if (UPRIGHT_WORDS.has(tok)) {
      return `<span class="sqx-mop">${esc(tok)}</span>`;
    }
    /* 带修饰音符或撇号的单字母数学符号：q̃, c̄, h′, s' */
    if (/^[A-Za-z][\u0300-\u036f′']*$/.test(tok) || GREEK_ITALIC.test(tok)) {
      const normalized = tok.replace(/'/g, '′');
      return `<var class="sqx-mv">${esc(normalized)}</var>`;
    }
    if (/^[A-Z]{2,}$/.test(tok) || /^[A-Za-z]{2,}$/.test(tok)) {
      /* 上下标里的多字母英文标签（如 comb, naive, down, head, kv, aux, blk, decode）用正体 */
      return `<span class="sqx-mop">${esc(tok)}</span>`;
    }
    return esc(tok);
  }

  /* 在独立公式块中拆分顶层数学分式 `numerator / denominator` */
  function trySplitFraction(str) {
    /* 找到所有处于括号深度 0 的 ` / `（严格要求两侧有空格且排除 `//`） */
    let depthParen = 0;
    let depthBracket = 0;
    let depthBrace = 0;
    const candidates = [];

    for (let i = 1; i < str.length - 1; i++) {
      const ch = str[i];
      if (ch === '(') depthParen++;
      else if (ch === ')') depthParen = Math.max(0, depthParen - 1);
      else if (ch === '[') depthBracket++;
      else if (ch === ']') depthBracket = Math.max(0, depthBracket - 1);
      else if (ch === '{') depthBrace++;
      else if (ch === '}') depthBrace = Math.max(0, depthBrace - 1);
      else if (
        ch === '/' &&
        depthParen === 0 && depthBracket === 0 && depthBrace === 0 &&
        str[i - 1] === ' ' && str[i + 1] === ' ' &&
        str[i - 2] !== '/' && str[i + 2] !== '/'
      ) {
        candidates.push(i);
      }
    }
    if (candidates.length === 0) return null;

    /* 找第一个合法数学分式段 */
    const REL_STOP = new Set(['=', '≈', '≤', '≥', '≪', '≫', '⇒', '→', '←', '∝', '+', '−', ',', ';', ':', '|']);
    for (const slashIdx of candidates) {
      /* 向左扫描分子边界 */
      let l = slashIdx - 1;
      let dp = 0, db = 0, dc = 0;
      while (l >= 0) {
        const ch = str[l];
        if (ch === ')') dp++;
        else if (ch === '(') { if (dp === 0) break; dp--; }
        else if (ch === ']') db++;
        else if (ch === '[') { if (db === 0) break; db--; }
        else if (ch === '}') dc++;
        else if (ch === '{') { if (dc === 0) break; dc--; }
        else if (dp === 0 && db === 0 && dc === 0) {
          if (REL_STOP.has(ch)) break;
          if (ch === '-' && str[l - 1] === ' ' && str[l + 1] === ' ') break;
        }
        l--;
      }
      const numStart = l + 1;
      const numRaw = str.slice(numStart, slashIdx).trim();

      /* 向右扫描分母边界 */
      let r = slashIdx + 1;
      while (r < str.length && str[r] === ' ') r++;
      let hasDenAtom = false;
      dp = 0; db = 0; dc = 0;
      while (r < str.length) {
        const ch = str[r];
        if (ch === '(') {
          /* 若分母已有完整项且左括号前有空格，多为尾随注释（如 (常达 60%–80%)、(< 1% @ 1K)、(FP16 下...)），于此截断 */
          if (dp === 0 && db === 0 && dc === 0 && hasDenAtom && str[r - 1] === ' ') break;
          dp++;
          hasDenAtom = true;
        } else if (ch === ')') { if (dp === 0) break; dp--; }
        else if (ch === '[') { db++; hasDenAtom = true; }
        else if (ch === ']') { if (db === 0) break; db--; }
        else if (ch === '{') { dc++; hasDenAtom = true; }
        else if (ch === '}') { if (dc === 0) break; dc--; }
        else if (dp === 0 && db === 0 && dc === 0) {
          if (REL_STOP.has(ch)) break;
          if (ch === '-' && str[r - 1] === ' ' && str[r + 1] === ' ') break;
          if (ch === ' ' && str[r + 1] === ' ' && str[r + 2] === ' ') break;
          if (ch !== ' ') hasDenAtom = true;
        }
        r++;
      }
      const denEnd = r;
      const denRaw = str.slice(slashIdx + 1, denEnd).trim();

      if (!numRaw || !denRaw) continue;
      /* 中文说明或明显单位斜杠不做堆叠分式 */
      if (/[\u4e00-\u9fff]/.test(numRaw) || /[\u4e00-\u9fff]/.test(denRaw)) continue;
      if (NON_FRAC_RE.test(numRaw) && NON_FRAC_RE.test(denRaw)) continue;

      return {
        before: str.slice(0, numStart),
        num: stripOuterParens(numRaw),
        den: stripOuterParens(denRaw),
        after: str.slice(denEnd),
      };
    }
    return null;
  }

  function stripOuterParens(s) {
    const t = s.trim();
    if (t.length >= 2 && t[0] === '(' && t[t.length - 1] === ')') {
      const bal = readBalanced(t, 0, '(', ')');
      if (bal && bal.next === t.length) return bal.content.trim();
    }
    return t;
  }

  /* 核验某个含下划线词组在行内文本中是否应当做下标渲染 */
  function shouldFormatPlainSub(base, subRaw, fullWord, isDisplay) {
    if (isProtectedIdent(fullWord)) return false;
    if (isDisplay) return true;
    /* 行内模式：允许单字母/希腊/修饰字母为底（d_ff, d_model, d_k, n_kv, c_KV, h_t, R_m, L_DPO 等） */
    if (/^[A-Za-zα-ωΑ-Ω∇Σ][\u0300-\u036f′']*$/.test(base)) return true;
    /* 也允许少量明确数学多字母前缀 */
    if (/^(?:Bytes|TPOT|BW|HBM|Attn|TopK|Expert|TRM|Waste|Util|AI|FLOPs|MaxNodes)$/.test(base)) return true;
    return false;
  }

  /* 核心递归表达式解析器（输入为未转义原始文本，输出为安全转义 HTML） */
  function parseExpr(str, isDisplay, inScript, inFrac) {
    if (!str) return '';

    /* 仅在独立公式块顶层（非上下标、非已嵌套分式内）执行分式识别 */
    if (isDisplay && !inScript && !inFrac) {
      const frac = trySplitFraction(str);
      if (frac) {
        return (
          parseExpr(frac.before, true, false, false) +
          `<span class="sqx-mfrac"><span class="sqx-mnum">${parseExpr(frac.num, true, false, true)}</span><span class="sqx-mden">${parseExpr(frac.den, true, false, true)}</span></span>` +
          parseExpr(frac.after, true, false, false)
        );
      }
    }

    let out = '';
    let i = 0;
    const len = str.length;

    while (i < len) {
      const ch = str[i];

      /* 1) 保护 URL / 路由哈希 / CLI 参数 / 文件名，绝不破坏 */
      if ((ch === 'h' && /^https?:\/\/\S+/.test(str.slice(i))) || (ch === '#' && /^#\/[A-Za-z0-9_\-\/?=&]+/.test(str.slice(i)))) {
        const m = str.slice(i).match(/^(?:https?:\/\/[^\s)）]+|#\/[A-Za-z0-9_\-\/?=&]+)/);
        if (m) {
          out += esc(m[0]);
          i += m[0].length;
          continue;
        }
      }
      if (ch === '-' && str[i + 1] === '-' && /[a-z]/.test(str[i + 2] || '')) {
        const m = str.slice(i).match(/^--[a-z0-9][a-z0-9_-]*/i);
        if (m) {
          out += esc(m[0]);
          i += m[0].length;
          continue;
        }
      }

      /* 2) 根号 √(...) 或 √atom */
      if (ch === '√') {
        if (str[i + 1] === '(') {
          const bal = readBalanced(str, i + 1, '(', ')');
          if (bal) {
            out += `<span class="sqx-msqrt"><span class="sqx-mrad" aria-hidden="true">√</span><span class="sqx-mrad-body">${parseExpr(bal.content, isDisplay, inScript)}</span></span>`;
            i = bal.next;
            continue;
          }
        }
        const mRad = str.slice(i + 1).match(/^(?:[0-9]+(?:\.[0-9]+)?|[A-Za-zα-ωΑ-Ω](?:_(?:\{[^}]+\}|[A-Za-z0-9]+))?)/);
        if (mRad) {
          out += `<span class="sqx-msqrt"><span class="sqx-mrad" aria-hidden="true">√</span><span class="sqx-mrad-body">${parseExpr(mRad[0], isDisplay, true)}</span></span>`;
          i += 1 + mRad[0].length;
          continue;
        }
        out += '√';
        i += 1;
        continue;
      }

      /* 3) 求和算符 Σ / ∑ */
      if (ch === 'Σ' || ch === '∑') {
        const ss = readSubSup(str, i + 1, isDisplay);
        if (ss && isDisplay && !inScript) {
          const topHtml = ss.sup != null ? `<span class="sqx-mlim-top">${formatScriptContent(ss.sup, '^', true)}</span>` : '';
          const botHtml = ss.sub != null ? `<span class="sqx-mlim-bot">${formatScriptContent(ss.sub, '_', true)}</span>` : '';
          out += `<span class="sqx-mlim">${topHtml}<span class="sqx-mbigop">∑</span>${botHtml}</span>`;
          i = ss.next;
          continue;
        }
        if (ss) {
          out += wrapBaseWithScripts('<span class="sqx-mi-op">∑</span>', ss.sub, ss.sup, ss.trailingPrime, isDisplay);
          i = ss.next;
          continue;
        }
        out += isDisplay && !inScript ? '<span class="sqx-mbigop">∑</span>' : '∑';
        i += 1;
        continue;
      }

      /* 4) 圆括号 / 方括号 / 集合花括号后紧跟上标或下标（如 (W_i^{UQ})^T, (R_m · q)ᵀ, {0,…,V-1}^{B×T_q}） */
      if (ch === '(' || ch === '[' || ch === '{') {
        const closeCh = ch === '(' ? ')' : (ch === '[' ? ']' : '}');
        const bal = readBalanced(str, i, ch, closeCh);
        if (bal) {
          const innerHtml = parseExpr(bal.content, isDisplay, inScript, inFrac);
          const groupHtml = `${esc(ch)}${innerHtml}${esc(closeCh)}`;
          const ss = readSubSup(str, bal.next, isDisplay);
          if (ss) {
            out += wrapBaseWithScripts(groupHtml, ss.sub, ss.sup, ss.trailingPrime, isDisplay);
            i = ss.next;
            continue;
          }
          out += groupHtml;
          i = bal.next;
          continue;
        }
      }

      /* 5) 数字后跟上标（如 10^{14}, 2^{10}, 10^6） */
      if (/[0-9]/.test(ch)) {
        const mNum = str.slice(i).match(/^[0-9]+(?:,[0-9]{3})*(?:\.[0-9]+)?/);
        if (mNum) {
          const nextIdx = i + mNum[0].length;
          if (str[nextIdx] === '^' || str[nextIdx] === 'ᵀ') {
            const ss = readSubSup(str, nextIdx, isDisplay);
            if (ss && ss.sup != null) {
              out += wrapBaseWithScripts(esc(mNum[0]), ss.sub, ss.sup, ss.trailingPrime, isDisplay);
              i = ss.next;
              continue;
            }
          }
          out += esc(mNum[0]);
          i = nextIdx;
          continue;
        }
      }

      /* 6) 字母 / 希腊 / 黑板粗体 / 带组合修饰符的数学符号（含可选下标与上标） */
      if (isGreekOrMathLetter(ch)) {
        /* 先检查是否为完整 snake_case 标识符或文件名（如 config.json, max_seq_len） */
        const mFile = str.slice(i).match(/^[A-Za-z][A-Za-z0-9_-]*\.[a-z]{2,5}\b/);
        if (mFile && /^(?:json|py|js|css|html|md|sh|txt|yaml|yml|pt|safetensors|bin)$/i.test(mFile[0].split('.').pop())) {
          out += esc(mFile[0]);
          i += mFile[0].length;
          continue;
        }

        /* 保护带连字符的型号/版本标记（如 DeepSeek-V3、Llama-3、GQA-8）保持正体 */
        const mModelTag = str.slice(i).match(/^[A-Za-z][A-Za-z0-9]*(?:-[A-Za-z0-9.]+)+/);
        if (mModelTag && /[A-Za-z]{2,}/.test(mModelTag[0]) && !/^[A-Za-z]-[A-Za-z]$/.test(mModelTag[0])) {
          out += isDisplay ? `<span class="sqx-mop">${esc(mModelTag[0])}</span>` : esc(mModelTag[0]);
          i += mModelTag[0].length;
          continue;
        }

        const mSnake = str.slice(i).match(/^[A-Za-z][A-Za-z0-9]*(?:_[A-Za-z0-9]+)+/);
        if (mSnake && isProtectedIdent(mSnake[0])) {
          out += esc(mSnake[0]);
          i += mSnake[0].length;
          continue;
        }

        /* 读取基础符号：单个黑板/希腊/修饰字母，或连续 ASCII 词 */
        let base = '';
        let nextIdx = i;
        if (BLACKBOARD_SET.has(ch) || /[α-ωΑ-Ω∇∂]/.test(ch)) {
          base = ch;
          nextIdx = i + 1;
          while (nextIdx < len && isCombiningAccent(str[nextIdx])) {
            base += str[nextIdx];
            nextIdx++;
          }
        } else {
          const mWord = str.slice(i).match(/^[A-Za-z]+(?:[\u0300-\u036f′']*(?=[_^ᵀ]|[^A-Za-z0-9]))?/);
          if (mWord) {
            base = mWord[0];
            nextIdx = i + base.length;
          } else {
            base = ch;
            nextIdx = i + 1;
          }
        }

        /* 特殊处理：如 `QK^T` 紧邻字母后带 ^T 或 ᵀ，只把最后一个符号或整组挂上标 */
        const peek = str[nextIdx];
        if (peek === '_' || peek === '^' || peek === 'ᵀ') {
          const ss = readSubSup(str, nextIdx, isDisplay);
          if (ss) {
            const fullCandidate = ss.sub != null && !str.slice(nextIdx).startsWith('_{') ? `${base}_${ss.sub}` : '';
            const allowSub = ss.sub == null || str.slice(nextIdx).includes('_{') || shouldFormatPlainSub(base, ss.sub, fullCandidate, isDisplay);
            if (allowSub) {
              /* 若为 display 模式下的 `QK^T`（base="QK", sup="⊤"），拆成 Q·K^⊤ 视觉更自然 */
              if (base === 'QK' && ss.sup === '⊤' && ss.sub == null) {
                out += formatAtomText('Q', isDisplay, inScript) + wrapBaseWithScripts(formatAtomText('K', isDisplay, inScript), null, '⊤', '', isDisplay);
              } else {
                const baseHtml = formatAtomText(base, isDisplay, inScript);
                out += wrapBaseWithScripts(baseHtml, ss.sub, ss.sup, ss.trailingPrime, isDisplay);
              }
              i = ss.next;
              continue;
            }
          }
        }

        /* 无上下标时的普通词/变量排版 */
        if (isDisplay && !inScript && /^[A-Za-z]+$/.test(base) && base.length === 2 && !UPRIGHT_WORDS.has(base) && /^[QKVPXW][QKVPXWT]$/.test(base)) {
          /* 如 `QK`, `PV`, `XW` 拆分为两个斜体矩阵符号 */
          out += formatAtomText(base[0], true, false) + formatAtomText(base[1], true, false);
        } else {
          out += formatAtomText(base, isDisplay, inScript);
        }
        i = nextIdx;
        continue;
      }

      /* 7) 独立公式块内的二元关系与运算符号微间距美化 */
      if (isDisplay && !inScript) {
        if (ch === '-' && str[i - 1] === ' ' && (str[i + 1] === ' ' || i === len - 1)) {
          out += '<span class="sqx-mbin">−</span>';
          i += 1;
          continue;
        }
        if ('=≈≤≥≪≫⇒→←∝+−×·⊙⊗∈'.includes(ch)) {
          const pad = '=≈≤≥≪≫⇒→←∝∈'.includes(ch) ? 'sqx-mrel' : 'sqx-mbin';
          out += `<span class="${pad}">${esc(ch)}</span>`;
          i += 1;
          continue;
        }
      }

      /* 8) 其余字符安全转义 */
      out += esc(ch);
      i += 1;
    }

    return out;
  }

  /* 独立公式块入口（.sqx-formula-plate / .ls-formula-eq / .sci-formula-math） */
  function renderBlock(raw) {
    const text = String(raw == null ? '' : raw).trim();
    if (!text) return '';

    /* 识别顶层子句分隔符：`   vs   `、`   |   `、`;   `（多空格分号） */
    const tokens = [];
    let buf = '';
    let dp = 0, db = 0, dc = 0;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (ch === '(') dp++;
      else if (ch === ')') dp = Math.max(0, dp - 1);
      else if (ch === '[') db++;
      else if (ch === ']') db = Math.max(0, db - 1);
      else if (ch === '{') dc++;
      else if (ch === '}') dc = Math.max(0, dc - 1);

      if (dp === 0 && db === 0 && dc === 0) {
        const rest = text.slice(i);
        const mVs = rest.match(/^\s{2,}vs\s{2,}/);
        if (mVs) {
          tokens.push({ type: 'clause', text: buf.trim() });
          tokens.push({ type: 'vs' });
          buf = '';
          i += mVs[0].length - 1;
          continue;
        }
        const mBar = rest.match(/^\s{2,}\|\s{2,}/);
        if (mBar) {
          tokens.push({ type: 'clause', text: buf.trim() });
          tokens.push({ type: 'bar' });
          buf = '';
          i += mBar[0].length - 1;
          continue;
        }
        const mSemi = rest.match(/^;\s{2,}/);
        if (mSemi) {
          tokens.push({ type: 'clause', text: buf.trim() });
          tokens.push({ type: 'semi' });
          buf = '';
          i += mSemi[0].length - 1;
          continue;
        }
      }
      buf += ch;
    }
    if (buf.trim()) tokens.push({ type: 'clause', text: buf.trim() });

    const html = tokens.map((tk) => {
      if (tk.type === 'vs') return '<span class="sqx-mvs">vs</span>';
      if (tk.type === 'bar') return '<span class="sqx-mbar" aria-hidden="true"></span>';
      if (tk.type === 'semi') return '<span class="sqx-msemi">;<span class="sqx-msep" aria-hidden="true"></span></span>';
      return `<span class="sqx-mclause">${parseExpr(tk.text, true, false)}</span>`;
    }).join('');

    return `<span class="sqx-mblock">${html}</span>`;
  }

  /* 行内正文/表元/选项/解析公式排版入口 */
  function renderInline(raw) {
    const text = String(raw == null ? '' : raw);
    if (!text) return '';
    /* 快速短路：不含任何数学脚本/根号/转置记号时直接返回转义文本，零额外开销 */
    if (!/[_^√ᵀ]/.test(text)) return esc(text);
    return parseExpr(text, false, false);
  }

  /* SVG <text> 专用 <tspan> 上下标排版（服务 tech-diagrams.js） */
  function renderSvgText(raw) {
    const text = String(raw == null ? '' : raw);
    if (!text) return '';
    if (!/[_^ᵀ]/.test(text)) return esc(text);

    let out = '';
    let i = 0;
    const len = text.length;
    while (i < len) {
      const ch = text[i];
      if (isGreekOrMathLetter(ch) || ch === ')' || ch === ']') {
        let base = ch;
        let nextIdx = i + 1;
        if (/[A-Za-z]/.test(ch)) {
          const mSnake = text.slice(i).match(/^[A-Za-z][A-Za-z0-9]*(?:_[A-Za-z0-9]+)+/);
          if (mSnake && isProtectedIdent(mSnake[0])) {
            out += esc(mSnake[0]);
            i += mSnake[0].length;
            continue;
          }
          const mW = text.slice(i).match(/^[A-Za-z]+/);
          if (mW) { base = mW[0]; nextIdx = i + base.length; }
        }
        const peek = text[nextIdx];
        if (peek === '_' || peek === '^' || peek === 'ᵀ') {
          const ss = readSubSup(text, nextIdx, false);
          if (ss) {
            const fullCand = ss.sub != null ? `${base}_${ss.sub}` : '';
            const allow = ss.sub == null || text.slice(nextIdx).includes('_{') || shouldFormatPlainSub(base, ss.sub, fullCand, false);
            if (allow) {
              out += esc(base);
              if (ss.sub != null) {
                out += `<tspan dy="3" font-size="74%">${esc(ss.sub)}</tspan><tspan dy="-3">&#8203;</tspan>`;
              }
              if (ss.sup != null) {
                const supDisp = (ss.sup === 'T' || ss.sup === '⊤') ? '⊤' : ss.sup;
                out += `<tspan dy="-3.5" font-size="74%">${esc(supDisp)}</tspan><tspan dy="3.5">&#8203;</tspan>`;
              }
              i = ss.next;
              continue;
            }
          }
        }
        out += esc(base);
        i = nextIdx;
        continue;
      }
      out += esc(ch);
      i += 1;
    }
    return out;
  }

  root.SQX_MATH = {
    version: VERSION,
    renderBlock,
    renderInline,
    renderSvgText,
  };
})(window);
