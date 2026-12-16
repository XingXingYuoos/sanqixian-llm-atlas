/* ============================================================================
   三七弦 · Apple Sequoia / Monocle / 三七弦光学互动 SVG 视觉引擎 (apple-viz.js) v2.2
   导出契约：window.SQX_VIZ
     1. renderActivityRings / renderProgressRings({ quizDone, quizTarget, cardDone, cardTarget, studyMins, studyTarget, size })
     2. renderArchTopology(model, activeBlockId, components)
     3. renderRooflineSvg(vramResult, gpuObj)
     4. renderMasteryRadar({ arch, operators, systems, training }, size)
     5. renderHeatmap7d(history7d)
     6. renderMaskHeatmap(type, seqLen)
     7. renderSilkStringBanner({ tier, role, theme, compact, width, height })
     8. renderEbbinghausCurveSvg({ init, solid, fluent, mastered, due, theme })
   说明：零外部依赖 Vanilla JS，全面复用 tokens.css 语义变量，浅/深双外观实时自适应。
   ============================================================================ */
(function (global) {
  'use strict';

  var _uidSeq = 0;

  function nextUid(prefix) {
    _uidSeq = (_uidSeq + 1) % 1000000;
    return 'sqxv-' + prefix + '-' + _uidSeq;
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function num(val, fallback) {
    var n = Number(val);
    return Number.isFinite(n) ? n : (fallback == null ? 0 : fallback);
  }

  function clamp(val, min, max) {
    var n = num(val, min);
    if (n < min) return min;
    if (n > max) return max;
    return n;
  }

  function fmt(val, digits) {
    var n = num(val, 0);
    var d = digits == null ? 2 : digits;
    var s = n.toFixed(d);
    if (d > 0 && s.indexOf('.') !== -1) {
      s = s.replace(/\.?0+$/, '');
    }
    return s === '-0' ? '0' : s;
  }

  function trunc(str, maxLen) {
    var s = String(str == null ? '' : str).trim();
    if (!s || s.length <= maxLen) return s;
    return s.slice(0, Math.max(1, maxLen - 1)) + '…';
  }

  function isValidHex(color) {
    return typeof color === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(color.trim());
  }

  /* ==========================================================================
     1. Apple Watch / Fitness 三环活动图 · renderActivityRings
     ========================================================================== */

  function renderActivityRings(opts) {
    var cfg = opts && typeof opts === 'object' ? opts : {};
    var size = Math.round(clamp(num(cfg.size, 112), 64, 320));
    var uid = nextUid('ring');

    var quizDone = Math.max(0, num(cfg.quizDone, 0));
    var quizTarget = Math.max(1, num(cfg.quizTarget, 10));
    var cardDone = Math.max(0, num(cfg.cardDone, 0));
    var cardTarget = Math.max(1, num(cfg.cardTarget, 10));
    var studyMins = Math.max(0, num(cfg.studyMins, 0));
    var studyTarget = Math.max(1, num(cfg.studyTarget, 30));

    var pQuiz = clamp(quizDone / quizTarget, 0, 1);
    var pCard = clamp(cardDone / cardTarget, 0, 1);
    var pStudy = clamp(studyMins / studyTarget, 0, 1);
    var avgPct = Math.round(((pQuiz + pCard + pStudy) / 3) * 100);

    var streakDays = Math.max(0, Math.round(num(cfg.streakDays, 0)));
    var preferStreak = Boolean(cfg.preferStreak);

    var centerMain = cfg.centerLabel != null
      ? String(cfg.centerLabel)
      : (preferStreak && streakDays > 0 ? (streakDays + '天') : (avgPct + '%'));
    var centerSub = cfg.centerSub != null
      ? String(cfg.centerSub)
      : (streakDays > 0 && !preferStreak ? ('连学 ' + streakDays + '天') : (avgPct >= 100 ? '今日已达标' : '今日进度'));

    var cx = 60;
    var cy = 60;
    var strokeW = 9.2;

    var rings = [
      {
        id: 'quiz',
        label: '刷题 ' + Math.round(quizDone) + '/' + Math.round(quizTarget),
        r: 49,
        p: pQuiz,
        done: quizDone,
        color: 'var(--n-ring-quiz, #0071e3)',
        track: 'var(--n-ring-quiz-track, rgba(0, 113, 227, 0.13))'
      },
      {
        id: 'card',
        label: '识卡 ' + Math.round(cardDone) + '/' + Math.round(cardTarget),
        r: 37.5,
        p: pCard,
        done: cardDone,
        color: 'var(--n-ring-card, #139271)',
        track: 'var(--n-ring-card-track, rgba(19, 146, 113, 0.13))'
      },
      {
        id: 'study',
        label: '深学 ' + Math.round(studyMins) + '/' + Math.round(studyTarget) + ' 分钟',
        r: 26,
        p: pStudy,
        done: studyMins,
        color: 'var(--n-ring-study, #d4881a)',
        track: 'var(--n-ring-study-track, rgba(212, 136, 26, 0.15))'
      }
    ];

    var layers = '';
    for (var i = 0; i < rings.length; i++) {
      var rg = rings[i];
      var circ = 2 * Math.PI * rg.r;
      var hasVal = rg.done > 0 && rg.p > 0;
      var visP = hasVal ? clamp(rg.p, 0.035, 1) : 0;
      var dashOffset = circ * (1 - visP);

      // Leading cap coordinates for Apple Watch specular highlight & closure shadow
      var angle = -Math.PI / 2 + 2 * Math.PI * visP;
      var tipX = cx + rg.r * Math.cos(angle);
      var tipY = cy + rg.r * Math.sin(angle);

      layers += '<g data-ring="' + rg.id + '">';
      layers += '<title>' + esc(rg.label) + '</title>';
      // Translucent track
      layers += '<circle cx="' + cx + '" cy="' + cy + '" r="' + fmt(rg.r, 1) + '" fill="none" stroke="' + rg.track + '" stroke-width="' + fmt(strokeW, 1) + '"/>';
      // Progress arc
      layers += '<circle class="sqx-viz-ring-arc" cx="' + cx + '" cy="' + cy + '" r="' + fmt(rg.r, 1) + '"'
        + ' fill="none" stroke="' + rg.color + '" stroke-width="' + fmt(strokeW, 1) + '"'
        + ' stroke-linecap="round"'
        + ' stroke-dasharray="' + fmt(circ, 2) + '"'
        + ' stroke-dashoffset="' + fmt(dashOffset, 2) + '"'
        + ' stroke-opacity="' + (hasVal ? '1' : '0') + '"'
        + ' transform="rotate(-90 ' + cx + ' ' + cy + ')"/>';

      if (hasVal) {
        if (visP >= 0.85) {
          // Subtle overlap depth shadow beneath the rounded leading tip
          layers += '<circle cx="' + fmt(tipX, 2) + '" cy="' + fmt(tipY, 2) + '" r="4.6"'
            + ' fill="' + rg.color + '" filter="url(#' + uid + '-tip)"/>';
        }
        // Crisp optical specular dot on leading cap
        layers += '<circle cx="' + fmt(tipX, 2) + '" cy="' + fmt(tipY, 2) + '" r="1.9"'
          + ' fill="#ffffff" fill-opacity="0.46"/>';
      }
      layers += '</g>';
    }

    var ariaText = '今日三环进度：刷题 ' + Math.round(quizDone) + '/' + Math.round(quizTarget)
      + '，识卡 ' + Math.round(cardDone) + '/' + Math.round(cardTarget)
      + '，深学 ' + Math.round(studyMins) + '/' + Math.round(studyTarget) + ' 分钟';

    return '<svg class="sqx-viz-svg sqx-viz-rings" viewBox="0 0 120 120"'
      + ' width="' + size + '" height="' + size + '"'
      + ' style="width:' + size + 'px;height:' + size + 'px;max-width:100%"'
      + ' role="img" aria-label="' + esc(ariaText) + '" xmlns="http://www.w3.org/2000/svg">'
      + '<defs>'
      + '<filter id="' + uid + '-tip" x="-40%" y="-40%" width="180%" height="180%">'
      + '<feDropShadow dx="0" dy="0.8" stdDeviation="1.4" flood-color="#000000" flood-opacity="0.28"/>'
      + '</filter>'
      + '</defs>'
      // Editorial precision outer bezel & inner dial hairlines
      + '<circle cx="60" cy="60" r="56.2" fill="none" stroke="var(--n-hairline, rgba(29,29,31,0.08))" stroke-width="0.75"/>'
      + '<circle cx="60" cy="60" r="19" fill="none" stroke="var(--n-hairline, rgba(29,29,31,0.07))" stroke-width="0.65" stroke-dasharray="1.4 2.4"/>'
      + layers
      + '<text class="sqx-viz-num" x="60" y="57.5" text-anchor="middle" dominant-baseline="central"'
      + ' font-size="' + (centerMain.length > 4 ? '12.2' : '15.2') + '" font-weight="700" letter-spacing="-0.035em"'
      + ' fill="' + (avgPct > 0 || (preferStreak && streakDays > 0) ? 'var(--n-ink-1, #1d1d1f)' : 'var(--n-ink-2, #424245)') + '">' + esc(centerMain) + '</text>'
      + '<text class="sqx-viz-num" x="60" y="72.5" text-anchor="middle" dominant-baseline="central"'
      + ' font-size="7.4" font-weight="500" letter-spacing="0.02em" fill="var(--n-ink-3, #6e6e73)">' + esc(trunc(centerSub, 8)) + '</text>'
      + '</svg>';
  }

  /* ==========================================================================
     2. 架构数据流互动拓扑图 · renderArchTopology
     ========================================================================== */

  function pickComponentId(components, candidates, fallback) {
    if (Array.isArray(components) && components.length) {
      for (var i = 0; i < candidates.length; i++) {
        var target = candidates[i];
        for (var j = 0; j < components.length; j++) {
          var c = components[j];
          if (c && String(c.id || '') === target) {
            return target;
          }
        }
      }
    }
    return fallback;
  }

  function detectArchitecture(model, components) {
    var m = model && typeof model === 'object' ? model : {};
    var attnRaw = String(m.attention || '');
    var mixRaw = String(m.layerMix || '');
    var decRaw = String(m.decoder || '');
    var detailRaw = String(m.detail || '') + ' ' + String(m.summary || '');
    var concepts = Array.isArray(m.concepts) ? m.concepts.join(' ') : '';
    var compIds = Array.isArray(components)
      ? components.map(function (c) { return c && c.id ? String(c.id) : ''; }).join(' ')
      : '';
    var blob = [attnRaw, mixRaw, decRaw, detailRaw, concepts, compIds].join(' ');

    var isMLA = /\bMLA\b|Multi-head Latent|attn_mla/i.test(attnRaw + ' ' + mixRaw + ' ' + compIds);
    var isRecurrent = /Recurrent|mLSTM|No self-attention/i.test(decRaw + ' ' + attnRaw);
    var isHybrid = /DeltaNet|Mamba|Lightning|Kimi Delta|Linear|Hybrid|attn_linear/i.test(attnRaw + ' ' + decRaw + ' ' + mixRaw + ' ' + compIds);
    var totalB = num(m.totalB, 0);
    var activeB = num(m.activeB, 0);
    var isMoE = Boolean(m.isMoE)
      || /MoE|moe_router|moe_shared_expert/i.test(decRaw + ' ' + compIds)
      || (totalB > 0 && activeB > 0 && activeB < totalB * 0.99);
    var isMQA = /\bMQA\b|Multi-query|attn_mqa/i.test(attnRaw + ' ' + compIds);
    var isSWA = /sliding-window|\bSWA\b|chunked|attn_swa/i.test(attnRaw + ' ' + compIds);
    var isGQA = /\bGQA\b|Grouped|attn_gqa/i.test(attnRaw + ' ' + mixRaw + ' ' + compIds);
    var isLayerNorm = /LayerNorm/i.test(blob) && !/RMSNorm/i.test(blob);
    var hasMTP = /\bMTP\b|Multi-Token|多 Token 预测|mtp_head/i.test(blob);
    var isLearnedPos = /learned absolute/i.test(attnRaw);
    var isProprietary = Boolean(m.isProprietary) || (totalB <= 0 && /Proprietary|闭源|未公开/i.test(decRaw + ' ' + String(m.total || '')));

    return {
      isMLA: isMLA,
      isRecurrent: isRecurrent,
      isHybrid: isHybrid,
      isMoE: isMoE,
      isMQA: isMQA,
      isSWA: isSWA,
      isGQA: isGQA,
      isLayerNorm: isLayerNorm,
      hasMTP: hasMTP,
      isLearnedPos: isLearnedPos,
      isProprietary: isProprietary
    };
  }

  function renderArchTopology(model, activeBlockId, components) {
    var m = model && typeof model === 'object' ? model : {};
    var uid = nextUid('arch');
    var arch = detectArchitecture(m, components);
    var activeId = activeBlockId == null ? '' : String(activeBlockId).trim();

    var modelName = trunc(m.name || m.key || 'Transformer Decoder', 28);
    var companyDot = isValidHex(m.companyHex) ? m.companyHex : 'var(--n-accent, #0071e3)';

    // Architecture tag pill
    var archTag = '';
    if (arch.isMLA && arch.isMoE) archTag = 'MLA × MoE';
    else if (arch.isMLA) archTag = 'MLA 潜在压缩';
    else if (arch.isHybrid && arch.isMoE) archTag = 'Hybrid × MoE';
    else if (arch.isRecurrent) archTag = 'Recurrent State';
    else if (arch.isHybrid) archTag = 'Hybrid Linear';
    else if (arch.isMoE) archTag = 'Sparse MoE';
    else if (arch.isMQA) archTag = arch.isSWA ? 'MQA + SWA' : 'Dense MQA';
    else if (arch.isGQA) archTag = arch.isSWA ? 'GQA + SWA' : 'Dense GQA';
    else archTag = arch.isProprietary ? 'Proprietary' : 'Dense MHA';

    // Live model metadata badge (e.g., "671B / 37B · 68.6 KiB/tok")
    var metaParts = [];
    var totalStr = String(m.total || '').trim();
    var activeStr = String(m.active || '').trim();
    if (!arch.isProprietary && (totalStr || num(m.totalB, 0) > 0)) {
      var tDisp = totalStr || (fmt(m.totalB, 1) + 'B');
      if (arch.isMoE && (activeStr || num(m.activeB, 0) > 0)) {
        var aDisp = activeStr || (fmt(m.activeB, 1) + 'B');
        metaParts.push(tDisp + ' / ' + aDisp);
      } else {
        metaParts.push(tDisp + ' Dense');
      }
    } else if (arch.isProprietary) {
      metaParts.push('参数未公开');
    }

    var kvStr = String(m.kv || '').trim();
    if (kvStr && !/未公开|unknown|n\/a/i.test(kvStr)) {
      metaParts.push(kvStr + '/tok');
    } else if (m.contextLabel || m.context) {
      metaParts.push('Ctx ' + String(m.contextLabel || m.context));
    }
    var metaBadge = metaParts.join(' · ') || 'Decoder Stack';

    // Resolve clickable block IDs compatible with both 5-block & granular component inspector
    var idEmbed = pickComponentId(components, ['token_embed', 'token_input', 'pos_rope', 'embed'], 'embed');
    var idNorm = pickComponentId(components, ['norm_rms', 'norm_ln', 'final_norm', 'norm'], 'norm');
    var idAttnMain = pickComponentId(
      components,
      arch.isMLA
        ? ['attn_mla', 'attn_sparse', 'attn']
        : (arch.isHybrid || arch.isRecurrent)
          ? ['attn_linear', 'attn_gqa', 'attn']
          : ['attn_gqa', 'attn_mqa', 'attn_swa', 'attn_mha', 'attn_out_proj', 'attn'],
      'attn'
    );
    var idRope = pickComponentId(components, ['pos_rope', 'attn_mla', 'attn'], arch.isMLA ? idAttnMain : 'embed');
    var idFullAttn = pickComponentId(components, ['attn_mla', 'attn_gqa', 'attn_mha', 'attn'], idAttnMain);
    var idRouter = pickComponentId(components, ['moe_router', 'ffn_swiglu', 'ffn'], 'ffn');
    var idSharedExp = pickComponentId(components, ['moe_shared_expert', 'moe_router', 'ffn'], idRouter);
    var idRoutedExp = pickComponentId(components, ['moe_router', 'ffn_swiglu', 'ffn'], 'ffn');
    var idFfn = pickComponentId(components, ['ffn_swiglu', 'ffn_mlp', 'ffn'], 'ffn');
    var idHead = pickComponentId(components, arch.hasMTP ? ['mtp_head', 'lm_head', 'head'] : ['lm_head', 'head'], 'head');

    // Node definitions array so we can resolve active matching accurately
    var nodes = [];

    function addNode(cfg) {
      nodes.push(cfg);
    }

    // Col 1: Embed + RoPE (x: 12..90)
    addNode({
      blockId: idEmbed,
      role: 'embed',
      x: 12,
      y: 74,
      w: 78,
      h: 68,
      rx: 11,
      title: 'Embed',
      sub: arch.isLearnedPos ? 'Abs Pos' : '+ RoPE',
      tag: 'L0',
      tone: 'neutral',
      aria: '词元嵌入与位置编码'
    });

    // Col 2: Pre-RMSNorm (x: 104..168)
    addNode({
      blockId: idNorm,
      role: 'norm',
      x: 104,
      y: 78,
      w: 64,
      h: 60,
      rx: 10,
      title: arch.isLayerNorm ? 'LayerNorm' : 'RMSNorm',
      sub: 'Pre-Norm',
      tag: 'L2',
      tone: 'neutral',
      aria: '归一化与残差通道'
    });

    // Col 3: Sequence Mixer / Attention Stage (x: 176..338)
    var mixerGroupLabel = '';
    var mixerWires = '';
    if (arch.isMLA) {
      mixerGroupLabel = 'MLA 低秩潜在注意力';
      addNode({
        blockId: idAttnMain,
        role: 'attn',
        x: 182,
        y: 62,
        w: 76,
        h: 44,
        rx: 9,
        title: 'Down-Proj',
        sub: 'cKV [dc]',
        tone: 'indigo',
        aria: 'MLA 低秩下投影潜在向量'
      });
      addNode({
        blockId: idRope,
        role: 'attn_aux',
        x: 182,
        y: 116,
        w: 76,
        h: 44,
        rx: 9,
        title: 'Decoupled',
        sub: 'RoPE kᴿ',
        tone: 'amber',
        aria: 'MLA 解耦旋转位置编码路径'
      });
      addNode({
        blockId: idAttnMain,
        role: 'attn',
        x: 272,
        y: 68,
        w: 60,
        h: 86,
        rx: 10,
        title: 'Matrix',
        sub: 'Absorb',
        sub2: 'Attn',
        tone: 'accent',
        aria: 'MLA 矩阵吸收注意力计算'
      });
      // Fan-in from Norm -> twin MLA branches
      mixerWires += '<path class="sqx-viz-wire sqx-viz-wire--accent" d="M 168 108 C 174 108, 174 84, 181 84" stroke-width="1.35" marker-end="url(#' + uid + '-arr-a)"/>';
      mixerWires += '<path class="sqx-viz-wire" d="M 168 108 C 174 108, 174 138, 181 138" stroke-width="1.25" marker-end="url(#' + uid + '-arr)"/>';
      // Twin branches converging into Matrix Absorption Attn
      mixerWires += '<path class="sqx-viz-wire sqx-viz-wire--accent" d="M 258 84 C 265 84, 265 98, 271 98" stroke-width="1.35" marker-end="url(#' + uid + '-arr-a)"/>';
      mixerWires += '<path class="sqx-viz-wire" d="M 258 138 C 265 138, 265 122, 271 122" stroke-width="1.25" marker-end="url(#' + uid + '-arr)"/>';
      // Output to Residual 1
      mixerWires += '<path class="sqx-viz-wire sqx-viz-wire--accent" d="M 332 108 L 341 108" stroke-width="1.4" marker-end="url(#' + uid + '-arr-a)"/>';
    } else if (arch.isHybrid || arch.isRecurrent) {
      mixerGroupLabel = arch.isRecurrent ? 'mLSTM 恒定状态记忆' : '3:1 混合线性与全注意力';
      addNode({
        blockId: idAttnMain,
        role: 'attn',
        x: 184,
        y: 62,
        w: 146,
        h: 44,
        rx: 9,
        title: arch.isRecurrent ? 'mLSTM State' : '3× Linear State',
        sub: arch.isRecurrent ? 'O(1) 矩阵记忆 · 0 KV' : 'DeltaNet / SSM · O(1)',
        tone: 'cyan',
        aria: '线性状态空间混合层'
      });
      addNode({
        blockId: idFullAttn,
        role: 'attn_aux',
        x: 184,
        y: 116,
        w: 146,
        h: 44,
        rx: 9,
        title: arch.isRecurrent ? 'Gate Mixer' : '1× Full Attn',
        sub: arch.isRecurrent ? '指数门控读写通道' : 'Global 精确检索锚点',
        tone: 'accent',
        aria: '全局注意力检索锚点层'
      });
      mixerWires += '<path class="sqx-viz-wire sqx-viz-wire--accent" d="M 168 108 C 175 108, 175 84, 183 84" stroke-width="1.35" marker-end="url(#' + uid + '-arr-a)"/>';
      mixerWires += '<path class="sqx-viz-wire" d="M 168 108 C 175 108, 175 138, 183 138" stroke-width="1.25" marker-end="url(#' + uid + '-arr)"/>';
      mixerWires += '<path class="sqx-viz-wire sqx-viz-wire--accent" d="M 330 84 C 336 84, 336 105, 341 107" stroke-width="1.35"/>';
      mixerWires += '<path class="sqx-viz-wire" d="M 330 138 C 336 138, 336 111, 341 109" stroke-width="1.25"/>';
    } else {
      var attnTitle = arch.isMQA
        ? (arch.isSWA ? 'MQA + SWA' : 'MQA + KV')
        : arch.isGQA
          ? (arch.isSWA ? 'GQA + SWA' : 'GQA + KV')
          : 'MHA Self-Attn';
      var attnSub = kvStr && !/未公开|unknown/i.test(kvStr)
        ? ('KV ' + kvStr + '/tok')
        : (arch.isGQA ? '分组键值共享' : '多头自注意力');
      addNode({
        blockId: idAttnMain,
        role: 'attn',
        x: 184,
        y: 68,
        w: 146,
        h: 80,
        rx: 11,
        title: attnTitle,
        sub: attnSub,
        tag: 'L1 · MIXER',
        tone: 'accent',
        aria: '序列注意力与 KV 缓存层'
      });
      mixerWires += '<path class="sqx-viz-wire sqx-viz-wire--accent" d="M 168 108 L 183 108" stroke-width="1.4" marker-end="url(#' + uid + '-arr-a)"/>';
      mixerWires += '<path class="sqx-viz-wire sqx-viz-wire--accent" d="M 330 108 L 341 108" stroke-width="1.4" marker-end="url(#' + uid + '-arr-a)"/>';
    }

    // Col 4: FFN / MoE Stage (x: 368..536)
    var ffnGroupLabel = '';
    var ffnWires = '';
    if (arch.isMoE) {
      ffnGroupLabel = 'Sparse MoE 稀疏专家前馈';
      addNode({
        blockId: idRouter,
        role: 'ffn',
        x: 374,
        y: 78,
        w: 64,
        h: 60,
        rx: 10,
        title: 'Router',
        sub: 'Top-K',
        tone: 'purple',
        aria: 'MoE 稀疏路由门控'
      });
      addNode({
        blockId: idSharedExp,
        role: 'ffn_aux',
        x: 454,
        y: 62,
        w: 76,
        h: 44,
        rx: 9,
        title: 'Shared',
        sub: '共享专家',
        tone: 'green',
        aria: 'MoE 常驻共享专家'
      });
      addNode({
        blockId: idRoutedExp,
        role: 'ffn',
        x: 454,
        y: 116,
        w: 76,
        h: 44,
        rx: 9,
        title: 'Routed',
        sub: '稀疏专家',
        stacked: true,
        tone: 'purple',
        aria: 'MoE 条件路由专家群'
      });
      ffnWires += '<path class="sqx-viz-wire sqx-viz-wire--accent" d="M 359 108 L 373 108" stroke-width="1.4" marker-end="url(#' + uid + '-arr-a)"/>';
      // Fan-out Router -> Shared + Routed
      ffnWires += '<path class="sqx-viz-wire" d="M 438 108 C 446 108, 446 84, 453 84" stroke-width="1.25" marker-end="url(#' + uid + '-arr)"/>';
      ffnWires += '<path class="sqx-viz-wire sqx-viz-wire--accent" d="M 438 108 C 446 108, 446 138, 453 138" stroke-width="1.35" marker-end="url(#' + uid + '-arr-a)"/>';
      // Converge into Residual 2
      ffnWires += '<path class="sqx-viz-wire" d="M 530 84 C 538 84, 538 105, 539 107" stroke-width="1.2"/>';
      ffnWires += '<path class="sqx-viz-wire sqx-viz-wire--accent" d="M 530 138 C 538 138, 538 111, 539 109" stroke-width="1.35"/>';
    } else {
      addNode({
        blockId: idFfn,
        role: 'ffn',
        x: 378,
        y: 68,
        w: 148,
        h: 80,
        rx: 11,
        title: arch.isLayerNorm ? 'GELU MLP' : 'SwiGLU FFN',
        sub: arch.isLayerNorm ? '4× 稠密前馈' : '门控稠密前馈',
        tag: 'L3 · FFN',
        tone: 'purple',
        aria: '前馈记忆网络层'
      });
      ffnWires += '<path class="sqx-viz-wire sqx-viz-wire--accent" d="M 359 108 L 377 108" stroke-width="1.4" marker-end="url(#' + uid + '-arr-a)"/>';
      ffnWires += '<path class="sqx-viz-wire sqx-viz-wire--accent" d="M 526 108 L 539 108" stroke-width="1.4" marker-end="url(#' + uid + '-arr-a)"/>';
    }

    // Col 5: LM Head (x: 564..628)
    addNode({
      blockId: idHead,
      role: 'head',
      x: 564,
      y: 74,
      w: 64,
      h: 68,
      rx: 11,
      title: 'LM Head',
      sub: arch.hasMTP ? '+ MTP' : 'Logits',
      tag: 'L4',
      tone: 'neutral',
      aria: '词表投影与采样解码头'
    });

    // Determine exact match vs category alias match for activeBlockId
    var hasExactMatch = false;
    if (activeId) {
      for (var k = 0; k < nodes.length; k++) {
        if (nodes[k].blockId === activeId) {
          hasExactMatch = true;
          break;
        }
      }
    }

    function isNodeActive(node) {
      if (!activeId) return false;
      if (node.blockId === activeId) return true;
      if (hasExactMatch) return false;
      // Alias fallback when caller passes canonical 'embed'|'norm'|'attn'|'ffn'|'head'
      if (activeId === 'embed' && node.role === 'embed') return true;
      if (activeId === 'norm' && node.role === 'norm') return true;
      if (activeId === 'attn' && node.role === 'attn') return true;
      if (activeId === 'ffn' && node.role === 'ffn') return true;
      if (activeId === 'head' && node.role === 'head') return true;
      return false;
    }

    function toneAccent(tone) {
      if (tone === 'accent') return 'var(--n-accent, #0071e3)';
      if (tone === 'indigo') return 'var(--n-viz-indigo, #3961df)';
      if (tone === 'purple') return 'var(--n-viz-purple, #7048d6)';
      if (tone === 'green') return 'var(--n-ring-card, #139271)';
      if (tone === 'amber') return 'var(--n-ring-study, #d4881a)';
      if (tone === 'cyan') return 'var(--n-viz-cyan, #0e84a2)';
      return 'var(--n-ink-3, #6e6e73)';
    }

    function toneTint(tone) {
      if (tone === 'accent') return 'var(--n-accent-soft, rgba(0,113,227,0.11))';
      if (tone === 'indigo') return 'var(--n-viz-indigo-soft, rgba(57,97,223,0.12))';
      if (tone === 'purple') return 'var(--n-viz-purple-soft, rgba(112,72,214,0.12))';
      if (tone === 'green') return 'var(--n-green-soft, rgba(12,110,84,0.12))';
      if (tone === 'amber') return 'var(--n-amber-soft, rgba(180,83,9,0.12))';
      if (tone === 'cyan') return 'var(--n-viz-cyan-soft, rgba(14,132,162,0.12))';
      return 'transparent';
    }

    // Build enclosures for multi-node stages
    var enclosures = '';
    if (mixerGroupLabel) {
      enclosures += '<rect x="176" y="51" width="162" height="118" rx="12"'
        + ' fill="var(--n-viz-surface-subtle, #f5f5f7)" fill-opacity="0.55"'
        + ' stroke="var(--n-hairline-strong, rgba(29,29,31,0.14))" stroke-width="0.9" stroke-dasharray="3.5 3"/>';
      enclosures += '<text x="257" y="182" text-anchor="middle" font-size="8.2" font-weight="600"'
        + ' fill="var(--n-ink-3, #6e6e73)">' + esc(mixerGroupLabel) + '</text>';
    }
    if (ffnGroupLabel) {
      enclosures += '<rect x="368" y="51" width="168" height="118" rx="12"'
        + ' fill="var(--n-viz-surface-subtle, #f5f5f7)" fill-opacity="0.55"'
        + ' stroke="var(--n-hairline-strong, rgba(29,29,31,0.14))" stroke-width="0.9" stroke-dasharray="3.5 3"/>';
      enclosures += '<text x="452" y="182" text-anchor="middle" font-size="8.2" font-weight="600"'
        + ' fill="var(--n-ink-3, #6e6e73)">' + esc(ffnGroupLabel) + '</text>';
    }

    // Core spine & residual bypass arcs
    var wires = '';
    // Embed -> Norm
    wires += '<path class="sqx-viz-wire sqx-viz-wire--accent" d="M 90 108 L 103 108" stroke-width="1.4" marker-end="url(#' + uid + '-arr-a)"/>';
    // Residual bypass 1 (over Norm + Mixer into Residual 1 at x=350)
    wires += '<path class="sqx-viz-wire--residual" d="M 96 108 L 96 48 Q 96 40 104 40 L 342 40 Q 350 40 350 48 L 350 98" stroke-width="1.15" marker-end="url(#' + uid + '-arr)"/>';
    // Mixer internal wires
    wires += mixerWires;
    // Residual bypass 2 (over FFN/MoE into Residual 2 at x=548)
    wires += '<path class="sqx-viz-wire--residual" d="M 362 108 L 362 48 Q 362 40 370 40 L 540 40 Q 548 40 548 48 L 548 98" stroke-width="1.15" marker-end="url(#' + uid + '-arr)"/>';
    // FFN internal wires
    wires += ffnWires;
    // Residual 2 -> LM Head
    wires += '<path class="sqx-viz-wire sqx-viz-wire--accent" d="M 557 108 L 563 108" stroke-width="1.4" marker-end="url(#' + uid + '-arr-a)"/>';

    // Residual Add (+) junctions
    var junctions = '';
    var jCoords = [350, 548];
    for (var j = 0; j < jCoords.length; j++) {
      var jx = jCoords[j];
      junctions += '<g aria-label="残差相加">'
        + '<circle cx="' + jx + '" cy="108" r="8.5" fill="var(--n-viz-node-bg, #ffffff)" stroke="var(--n-viz-axis, rgba(29,29,31,0.2))" stroke-width="1.1"/>'
        + '<path d="M ' + (jx - 3.6) + ' 108 L ' + (jx + 3.6) + ' 108 M ' + jx + ' 104.4 L ' + jx + ' 111.6"'
        + ' stroke="var(--n-ink-2, #424245)" stroke-width="1.25" stroke-linecap="round"/>'
        + '</g>';
    }

    // Render interactive nodes
    var nodesMarkup = '';
    for (var n = 0; n < nodes.length; n++) {
      var nd = nodes[n];
      var active = isNodeActive(nd);
      var cxN = nd.x + nd.w / 2;
      var cyN = nd.y + nd.h / 2;
      var accent = toneAccent(nd.tone);
      var tint = toneTint(nd.tone);

      nodesMarkup += '<g class="sqx-viz-node' + (active ? ' is-active' : '') + '"'
        + ' data-viz-block="' + esc(nd.blockId) + '"'
        + ' role="button" tabindex="0"'
        + ' aria-label="' + esc(nd.aria + ' · ' + nd.title) + '"'
        + ' aria-pressed="' + (active ? 'true' : 'false') + '">';

      // Stacked depth card behind Routed Experts
      if (nd.stacked) {
        nodesMarkup += '<rect x="' + fmt(nd.x + 3.5, 1) + '" y="' + fmt(nd.y + 3.5, 1) + '"'
          + ' width="' + nd.w + '" height="' + nd.h + '" rx="' + nd.rx + '"'
          + ' fill="var(--n-viz-surface-subtle, #f5f5f7)" stroke="var(--n-hairline-strong, rgba(29,29,31,0.14))" stroke-width="0.9"/>';
      }

      // Soft focus/active outer accent halo
      nodesMarkup += '<rect class="sqx-viz-node-halo"'
        + ' x="' + fmt(nd.x - 3, 1) + '" y="' + fmt(nd.y - 3, 1) + '"'
        + ' width="' + fmt(nd.w + 6, 1) + '" height="' + fmt(nd.h + 6, 1) + '" rx="' + (nd.rx + 2.5) + '"'
        + ' fill="none" stroke="var(--n-accent, #0071e3)" stroke-width="2" stroke-opacity="0.34"/>';

      // Main card surface
      nodesMarkup += '<rect class="sqx-viz-node-box"'
        + ' x="' + nd.x + '" y="' + nd.y + '" width="' + nd.w + '" height="' + nd.h + '" rx="' + nd.rx + '"'
        + ' fill="var(--n-viz-node-bg, #ffffff)"'
        + ' stroke="' + (active ? 'var(--n-accent, #0071e3)' : 'var(--n-viz-node-stroke, rgba(29,29,31,0.11))') + '"'
        + ' stroke-width="' + (active ? '1.75' : '1') + '"'
        + ' filter="url(#' + uid + '-card)"/>';

      // Subtle optical tone header strip inside node
      if (nd.tone !== 'neutral') {
        nodesMarkup += '<rect x="' + fmt(nd.x + 1, 1) + '" y="' + fmt(nd.y + 1, 1) + '"'
          + ' width="' + fmt(nd.w - 2, 1) + '" height="' + fmt(nd.h - 2, 1) + '" rx="' + Math.max(4, nd.rx - 1) + '"'
          + ' fill="' + tint + '" opacity="' + (active ? '0.95' : '0.42') + '" pointer-events="none"/>';
      }

      // Precision top indicator pill bar
      nodesMarkup += '<rect x="' + fmt(cxN - 10, 1) + '" y="' + fmt(nd.y + 5.5, 1) + '" width="20" height="2.2" rx="1.1"'
        + ' fill="' + (active ? 'var(--n-accent, #0071e3)' : accent) + '" opacity="' + (active ? '1' : '0.62') + '"/>';

      // Typography inside node
      if (nd.sub2) {
        nodesMarkup += '<text x="' + fmt(cxN, 1) + '" y="' + fmt(cyN - 10, 1) + '" text-anchor="middle" dominant-baseline="central"'
          + ' font-size="9.6" font-weight="700" fill="var(--n-ink-1, #1d1d1f)">' + esc(nd.title) + '</text>';
        nodesMarkup += '<text x="' + fmt(cxN, 1) + '" y="' + fmt(cyN + 2.5, 1) + '" text-anchor="middle" dominant-baseline="central"'
          + ' font-size="9.2" font-weight="600" fill="' + accent + '">' + esc(nd.sub) + '</text>';
        nodesMarkup += '<text x="' + fmt(cxN, 1) + '" y="' + fmt(cyN + 15, 1) + '" text-anchor="middle" dominant-baseline="central"'
          + ' font-size="8.4" font-weight="500" fill="var(--n-ink-3, #6e6e73)">' + esc(nd.sub2) + '</text>';
      } else if (nd.tag && nd.h >= 66) {
        nodesMarkup += '<text class="sqx-viz-mono" x="' + fmt(cxN, 1) + '" y="' + fmt(nd.y + 18.5, 1) + '" text-anchor="middle" dominant-baseline="central"'
          + ' font-size="7.4" font-weight="600" letter-spacing="0.04em" fill="' + accent + '">' + esc(nd.tag) + '</text>';
        nodesMarkup += '<text x="' + fmt(cxN, 1) + '" y="' + fmt(cyN + 1.5, 1) + '" text-anchor="middle" dominant-baseline="central"'
          + ' font-size="10.4" font-weight="700" fill="var(--n-ink-1, #1d1d1f)">' + esc(nd.title) + '</text>';
        nodesMarkup += '<text class="sqx-viz-num" x="' + fmt(cxN, 1) + '" y="' + fmt(cyN + 16.5, 1) + '" text-anchor="middle" dominant-baseline="central"'
          + ' font-size="8.4" font-weight="500" fill="var(--n-ink-3, #6e6e73)">' + esc(nd.sub) + '</text>';
      } else {
        nodesMarkup += '<text x="' + fmt(cxN, 1) + '" y="' + fmt(cyN - 4.5, 1) + '" text-anchor="middle" dominant-baseline="central"'
          + ' font-size="9.8" font-weight="700" fill="var(--n-ink-1, #1d1d1f)">' + esc(nd.title) + '</text>';
        nodesMarkup += '<text class="sqx-viz-num" x="' + fmt(cxN, 1) + '" y="' + fmt(cyN + 9.5, 1) + '" text-anchor="middle" dominant-baseline="central"'
          + ' font-size="8.2" font-weight="500" fill="var(--n-ink-3, #6e6e73)">' + esc(nd.sub) + '</text>';
      }

      nodesMarkup += '</g>';
    }

    // Header badge width estimation
    var badgeW = clamp(metaBadge.length * 5.6 + 22, 92, 236);
    var badgeX = 628 - badgeW;

    return '<svg class="sqx-viz-svg sqx-viz-svg--fluid sqx-viz-arch" viewBox="0 0 640 218" width="100%"'
      + ' role="group" aria-label="' + esc(modelName + ' 架构数据流拓扑图') + '" xmlns="http://www.w3.org/2000/svg">'
      + '<defs>'
      + '<filter id="' + uid + '-card" x="-12%" y="-12%" width="124%" height="132%">'
      + '<feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#000000" flood-opacity="0.06"/>'
      + '</filter>'
      + '<marker id="' + uid + '-arr" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="5" markerHeight="5" orient="auto">'
      + '<path d="M 1 1.5 L 6.8 4 L 1 6.5 z" fill="var(--n-viz-wire, rgba(29,29,31,0.3))"/>'
      + '</marker>'
      + '<marker id="' + uid + '-arr-a" viewBox="0 0 8 8" refX="6.5" refY="4" markerWidth="5.2" markerHeight="5.2" orient="auto">'
      + '<path d="M 1 1.5 L 6.8 4 L 1 6.5 z" fill="var(--n-accent, #0071e3)"/>'
      + '</marker>'
      + '</defs>'
      // Subtle stage frame
      + '<rect x="1" y="1" width="638" height="216" rx="14" fill="var(--n-viz-surface, #ffffff)"'
      + ' stroke="var(--n-hairline, rgba(29,29,31,0.08))" stroke-width="1"/>'
      // Top metadata strip
      + '<circle cx="18" cy="18" r="4" fill="' + companyDot + '"/>'
      + '<text x="28" y="18.5" dominant-baseline="central" font-size="10.8" font-weight="700" letter-spacing="-0.015em"'
      + ' fill="var(--n-ink-1, #1d1d1f)">' + esc(modelName) + '</text>'
      + '<text class="sqx-viz-mono" x="28" y="31.5" dominant-baseline="central" font-size="8.2" font-weight="600"'
      + ' fill="var(--n-accent, #0071e3)">' + esc(archTag) + '</text>'
      // Right live model metadata pill
      + '<rect x="' + fmt(badgeX, 1) + '" y="9" width="' + fmt(badgeW, 1) + '" height="20" rx="10"'
      + ' fill="var(--n-viz-surface-subtle, #f5f5f7)" stroke="var(--n-hairline, rgba(29,29,31,0.08))" stroke-width="0.9"/>'
      + '<text class="sqx-viz-mono" x="' + fmt(badgeX + badgeW / 2, 1) + '" y="19.3" text-anchor="middle" dominant-baseline="central"'
      + ' font-size="8.6" font-weight="600" fill="var(--n-ink-2, #424245)">' + esc(metaBadge) + '</text>'
      // Residual caption on top bypass rail
      + '<text x="220" y="36.5" text-anchor="middle" font-size="7.4" font-weight="500" fill="var(--n-ink-4, #86868b)">Residual Skip</text>'
      + '<text x="454" y="36.5" text-anchor="middle" font-size="7.4" font-weight="500" fill="var(--n-ink-4, #86868b)">Residual Skip</text>'
      // Stage enclosures, wires, junctions, interactive nodes
      + enclosures
      + wires
      + junctions
      + nodesMarkup
      // Clean bottom micro-caption
      + '<text x="16" y="204" font-size="8.2" fill="var(--n-ink-4, #86868b)">点击任意架构模块 · 实时联动张量形状与公式</text>'
      + '<text x="624" y="204" text-anchor="end" font-size="8.2" fill="var(--n-ink-4, #86868b)">⊕ Pre-Norm 恒等梯度通道</text>'
      + '</svg>';
  }

  /* ==========================================================================
     3. Roofline 算术强度 + 显存构成堆叠图 · renderRooflineSvg
     ========================================================================== */

  function resolveGpuProfile(gpuObj, vramResult) {
    var g = gpuObj && typeof gpuObj === 'object' ? gpuObj : null;
    if (!g && vramResult && Array.isArray(vramResult.gpus) && vramResult.gpus.length) {
      // Default to H100 if present, else first GPU
      for (var i = 0; i < vramResult.gpus.length; i++) {
        if (/H100/i.test(String(vramResult.gpus[i].name || ''))) {
          g = vramResult.gpus[i];
          break;
        }
      }
      if (!g) g = vramResult.gpus[0];
    }
    var name = String((g && g.name) || 'H100 80GB');
    var vramGB = num(g && g.vramGB, 80);
    var bw = num(g && (g.bw || g.bandwidthGBs), 0);
    var peakTflops = num(g && (g.peakTflops || g.tflops), 0);

    if (bw <= 0 || peakTflops <= 0) {
      if (/B200/i.test(name)) {
        bw = bw || 8000;
        peakTflops = peakTflops || 2250;
      } else if (/H200/i.test(name)) {
        bw = bw || 4800;
        peakTflops = peakTflops || 989;
      } else if (/H100/i.test(name)) {
        bw = bw || 3350;
        peakTflops = peakTflops || 989;
      } else if (/A100/i.test(name)) {
        bw = bw || 2039;
        peakTflops = peakTflops || 312;
      } else if (/4090/i.test(name)) {
        bw = bw || 1008;
        peakTflops = peakTflops || 330;
      } else if (/5090/i.test(name)) {
        bw = bw || 1792;
        peakTflops = peakTflops || 419;
      } else if (/L40/i.test(name)) {
        bw = bw || 864;
        peakTflops = peakTflops || 362;
      } else {
        bw = bw || 2039;
        peakTflops = peakTflops || 312;
      }
    }

    var minCards = Math.max(1, Math.round(num(g && g.minCards, 1)));
    var tokPerSec = Math.max(0, Math.round(num(g && g.tokPerSec, 0)));
    var headroomGiB = g && g.headroomGiB != null && Number.isFinite(Number(g.headroomGiB))
      ? Number(g.headroomGiB)
      : null;

    var shortName = name.replace(/\s*\d+\s*GB/i, '').trim() || name;

    return {
      name: name,
      shortName: trunc(shortName, 12),
      vramGB: Math.max(1, vramGB),
      bw: Math.max(100, bw),
      peakTflops: Math.max(10, peakTflops),
      minCards: minCards,
      tokPerSec: tokPerSec,
      headroomGiB: headroomGiB
    };
  }

  function renderRooflineSvg(vramResult, gpuObj) {
    var vr = vramResult && typeof vramResult === 'object' ? vramResult : {};
    var gpu = resolveGpuProfile(gpuObj, vr);
    var uid = nextUid('roof');

    var undisclosed = Boolean(vr.undisclosed) || num(vr.totalGiB, 0) <= 0;
    var weightGiB = Math.max(0, num(vr.weightGiB, 0));
    var kvGiB = Math.max(0, num(vr.kvGiB, 0));
    var actGiB = Math.max(0, num(vr.actGiB, 0));
    var totalGiB = Math.max(0, num(vr.totalGiB, weightGiB + kvGiB + actGiB));

    var weightPct = totalGiB > 0 ? clamp(num(vr.weightPct, (weightGiB / totalGiB) * 100), 0, 100) : 0;
    var kvPct = totalGiB > 0 ? clamp(num(vr.kvPct, (kvGiB / totalGiB) * 100), 0, 100) : 0;
    var actPct = totalGiB > 0 ? clamp(num(vr.actPct, Math.max(0, 100 - weightPct - kvPct)), 0, 100) : 0;

    // Roofline physics (log10 x: [1, 1000] FLOPs/B, log10 y: [1, yMax] TFLOPS)
    var ridgeAI = (gpu.peakTflops * 1000) / gpu.bw; // FLOPs/Byte
    var bwTBs = gpu.bw / 1000; // TB/s = TFLOPS per (FLOP/B)

    // Estimate Decode operating arithmetic intensity cleanly
    var decodeAI = num(vr.arithmeticIntensity || vr.decodeAI, 0);
    if (decodeAI <= 0) {
      var batch = num(vr.batchSize, 0);
      if (batch <= 0) {
        batch = kvGiB >= 40 ? 16 : kvGiB >= 10 ? 8 : kvGiB >= 2 ? 4 : 1;
      }
      var wBytes = num(vr.weightBits, 0) > 0 ? (num(vr.weightBits, 8) / 8) : 1;
      var kvRatio = weightGiB > 0 ? clamp(kvGiB / weightGiB, 0, 4) : 0.2;
      // Decode AI ≈ 2 * B / (wBytes * (1 + kvRatio))
      decodeAI = clamp((2 * batch) / Math.max(0.35, wBytes * (1 + kvRatio * 0.65)), 1.2, 850);
    } else {
      decodeAI = clamp(decodeAI, 1, 950);
    }

    var decodePerf = Math.min(gpu.peakTflops, bwTBs * decodeAI);
    var isComputeBound = decodeAI >= ridgeAI;

    // Prefill reference dot sits cleanly on the compute ceiling past ridge point
    var prefillAI = clamp(ridgeAI * 1.85, Math.min(ridgeAI * 1.25, 820), 860);
    var prefillPerf = Math.min(gpu.peakTflops, bwTBs * prefillAI);

    // Log-log plot bounds inside Left Panel (x: 8..318, y: 8..204)
    var px0 = 42;
    var px1 = 302;
    var py0 = 54;
    var py1 = 152;
    var pw = px1 - px0;
    var ph = py1 - py0;

    var minLogX = 0; // 10^0 = 1
    var maxLogX = 3; // 10^3 = 1000
    var minLogY = 0; // 10^0 = 1 TFLOPS
    var maxLogY = Math.max(3, Math.log10(gpu.peakTflops * 1.55));

    function mapX(aiVal) {
      var lx = Math.log10(clamp(aiVal, 1, 1000));
      return px0 + ((lx - minLogX) / (maxLogX - minLogX)) * pw;
    }

    function mapY(tflopsVal) {
      var ly = Math.log10(clamp(tflopsVal, 1, Math.pow(10, maxLogY)));
      return py1 - ((ly - minLogY) / (maxLogY - minLogY)) * ph;
    }

    // Build Roofline curve points
    var xStart = mapX(1);
    var yStart = mapY(Math.min(gpu.peakTflops, bwTBs * 1));
    var xRidge = mapX(ridgeAI);
    var yCeiling = mapY(gpu.peakTflops);
    var xEnd = mapX(1000);

    var curvePts = fmt(xStart, 1) + ',' + fmt(yStart, 1)
      + ' ' + fmt(xRidge, 1) + ',' + fmt(yCeiling, 1)
      + ' ' + fmt(xEnd, 1) + ',' + fmt(yCeiling, 1);
    var areaPts = fmt(xStart, 1) + ',' + fmt(py1, 1) + ' ' + curvePts + ' ' + fmt(xEnd, 1) + ',' + fmt(py1, 1);

    // X and Y log grid lines & ticks (Row 1 ticks at py1 + 13, Row 2 X-axis unit at py1 + 27)
    var gridSvg = '';
    var xTicks = [1, 10, 100, 1000];
    var xLabels = ['1', '10', '100', '1K'];
    for (var xi = 0; xi < xTicks.length; xi++) {
      var gx = mapX(xTicks[xi]);
      gridSvg += '<line x1="' + fmt(gx, 1) + '" y1="' + py0 + '" x2="' + fmt(gx, 1) + '" y2="' + py1 + '"'
        + ' stroke="var(--n-viz-grid, rgba(29,29,31,0.08))" stroke-width="0.9"/>';
      gridSvg += '<text class="sqx-viz-num" x="' + fmt(gx, 1) + '" y="' + (py1 + 13) + '" text-anchor="middle"'
        + ' font-size="7.6" fill="var(--n-ink-4, #86868b)">' + xLabels[xi] + '</text>';
    }

    var yTicks = [1, 10, 100, 1000];
    var yLabels = ['1', '10', '100', '1K'];
    for (var yi = 0; yi < yTicks.length; yi++) {
      if (Math.log10(yTicks[yi]) > maxLogY) continue;
      var gy = mapY(yTicks[yi]);
      gridSvg += '<line x1="' + px0 + '" y1="' + fmt(gy, 1) + '" x2="' + px1 + '" y2="' + fmt(gy, 1) + '"'
        + ' stroke="var(--n-viz-grid, rgba(29,29,31,0.08))" stroke-width="0.9"/>';
      gridSvg += '<text class="sqx-viz-num" x="' + (px0 - 5) + '" y="' + fmt(gy + 2.5, 1) + '" text-anchor="end"'
        + ' font-size="7.6" fill="var(--n-ink-4, #86868b)">' + yLabels[yi] + '</text>';
    }

    // Operating point coordinates
    var opX = mapX(decodeAI);
    var opY = mapY(decodePerf);
    var preX = mapX(prefillAI);
    var preY = mapY(prefillPerf);
    var opColor = isComputeBound ? 'var(--n-ring-card, #139271)' : 'var(--n-ring-study, #d4881a)';

    // Ridge-point callout pill placed strictly in open headroom band (y: 33..48) above ceiling (>= 59)
    var ridgeText = '拐点 ' + Math.round(ridgeAI) + ' F/B';
    var ridgePillW = Math.max(68, Math.round(16 + (ridgeText.length - 2) * 4.8 + 14));
    var ridgePillH = 15;
    var ridgePillY = 33;
    var ridgePillX = clamp(xRidge - ridgePillW * 0.62, px0 + 4, px1 - ridgePillW - 2);
    var ridgeLeaderX = clamp(xRidge, ridgePillX + 8, ridgePillX + ridgePillW - 8);

    // Smart Decode callout placed strictly in open area below slope / ceiling so zero stroke crosses text
    var opLabelAnchor = opX > (px1 - 78) ? 'end' : 'start';
    var opLabelX = opX > (px1 - 78) ? (px1 - 4) : (opX + 10);
    var opLabelY = opX > (px1 - 78)
      ? Math.min(py1 - 7, Math.max(yCeiling + 26, opY + 18))
      : Math.min(py1 - 6, opY + (isComputeBound ? 15 : 12));

    var leftPanel = ''
      + '<rect x="8" y="8" width="310" height="196" rx="12"'
      + ' fill="var(--n-viz-surface-subtle, #f5f5f7)" stroke="var(--n-hairline, rgba(29,29,31,0.08))" stroke-width="0.9"/>'
      // Header
      + '<text x="20" y="24" font-size="9.6" font-weight="700" fill="var(--n-ink-1, #1d1d1f)">Roofline 算术强度</text>'
      + '<text class="sqx-viz-mono" x="306" y="24" text-anchor="end" font-size="8.2" font-weight="600"'
      + ' fill="var(--n-ink-3, #6e6e73)">' + esc(gpu.shortName + ' · ' + Math.round(gpu.peakTflops) + ' TF') + '</text>'
      // Axis labels (Y-axis centered on plot; X-axis unit cleanly on Row 2 below Row 1 tick labels)
      + '<text x="18" y="' + fmt((py0 + py1) / 2, 1) + '" text-anchor="middle" font-size="7.2" fill="var(--n-ink-4, #86868b)" transform="rotate(-90 18 ' + fmt((py0 + py1) / 2, 1) + ')">TFLOPS</text>'
      + '<text x="' + fmt((px0 + px1) / 2, 1) + '" y="' + (py1 + 27) + '" text-anchor="middle" font-size="7.2" fill="var(--n-ink-4, #86868b)">FLOPs / Byte (对数刻度)</text>'
      // Grid & axes
      + gridSvg
      + '<path d="M ' + px0 + ' ' + py0 + ' L ' + px0 + ' ' + py1 + ' L ' + px1 + ' ' + py1 + '"'
      + ' fill="none" stroke="var(--n-viz-axis, rgba(29,29,31,0.17))" stroke-width="1"/>'
      // Area under roofline
      + '<polygon points="' + areaPts + '" fill="url(#' + uid + '-area)"/>'
      // Memory-bound slope + Compute-bound ceiling
      + '<line x1="' + fmt(xStart, 1) + '" y1="' + fmt(yStart, 1) + '" x2="' + fmt(xRidge, 1) + '" y2="' + fmt(yCeiling, 1) + '"'
      + ' stroke="var(--n-accent, #0071e3)" stroke-width="2.1" stroke-linecap="round"/>'
      + '<line x1="' + fmt(xRidge, 1) + '" y1="' + fmt(yCeiling, 1) + '" x2="' + fmt(xEnd, 1) + '" y2="' + fmt(yCeiling, 1) + '"'
      + ' stroke="var(--n-ring-card, #139271)" stroke-width="2.1" stroke-linecap="round"/>'
      // Ridge point vertical dashed marker + crisp upper leader line + pill badge in open whitespace
      + '<line x1="' + fmt(xRidge, 1) + '" y1="' + fmt(yCeiling, 1) + '" x2="' + fmt(xRidge, 1) + '" y2="' + py1 + '"'
      + ' stroke="var(--n-viz-axis, rgba(29,29,31,0.28))" stroke-width="1" stroke-dasharray="3 2.5"/>'
      + '<line x1="' + fmt(ridgeLeaderX, 1) + '" y1="' + (ridgePillY + ridgePillH) + '" x2="' + fmt(xRidge, 1) + '" y2="' + fmt(yCeiling - 3.6, 1) + '"'
      + ' stroke="var(--n-viz-axis, rgba(29,29,31,0.34))" stroke-width="0.9" stroke-dasharray="2 2"/>'
      + '<circle cx="' + fmt(xRidge, 1) + '" cy="' + fmt(yCeiling, 1) + '" r="2.8" fill="var(--n-viz-surface, #ffffff)" stroke="var(--n-accent, #0071e3)" stroke-width="1.4"/>'
      + '<rect x="' + fmt(ridgePillX, 1) + '" y="' + ridgePillY + '" width="' + ridgePillW + '" height="' + ridgePillH + '" rx="7.5"'
      + ' fill="var(--n-viz-node-bg, rgba(255,255,255,0.95))" stroke="var(--n-viz-axis, rgba(29,29,31,0.18))" stroke-width="0.85"/>'
      + '<text class="sqx-viz-num" x="' + fmt(ridgePillX + ridgePillW / 2, 1) + '" y="' + fmt(ridgePillY + ridgePillH / 2 + 0.3, 1) + '"'
      + ' text-anchor="middle" dominant-baseline="central" font-size="7.4" font-weight="600" fill="var(--n-ink-2, #424245)">' + ridgeText + '</text>';

    if (!undisclosed) {
      // Prefill subtle hollow dot on ceiling
      leftPanel += '<g>'
        + '<title>Prefill 阶段参考工作点：算力受限区</title>'
        + '<circle cx="' + fmt(preX, 1) + '" cy="' + fmt(preY, 1) + '" r="3.2" fill="var(--n-viz-surface, #ffffff)" stroke="var(--n-ring-card, #139271)" stroke-width="1.5"/>'
        + '<text x="' + fmt(Math.min(preX, px1 - 14), 1) + '" y="' + fmt(preY + 12, 1) + '" text-anchor="middle" font-size="7.2" fill="var(--n-ring-card, #139271)">Prefill</text>'
        + '</g>';

      // Active Decode glowing operating dot
      leftPanel += '<g>'
        + '<title>当前 Decode 工作点：' + fmt(decodeAI, 1) + ' FLOPs/B · ' + fmt(decodePerf, 1) + ' TFLOPS</title>'
        + '<circle class="sqx-viz-point" cx="' + fmt(opX, 1) + '" cy="' + fmt(opY, 1) + '" r="9.5" fill="' + opColor + '" fill-opacity="0.18"/>'
        + '<circle class="sqx-viz-point" cx="' + fmt(opX, 1) + '" cy="' + fmt(opY, 1) + '" r="4.5" fill="' + opColor + '" stroke="var(--n-viz-surface, #ffffff)" stroke-width="1.6"/>'
        + '<text class="sqx-viz-num" x="' + fmt(opLabelX, 1) + '" y="' + fmt(opLabelY, 1) + '" text-anchor="' + opLabelAnchor + '"'
        + ' font-size="8.0" font-weight="700" fill="var(--n-ink-1, #1d1d1f)">Decode · ' + fmt(decodeAI, 1) + ' F/B</text>'
        + '</g>';
    }

    // Bottom status bar of Left Panel
    var regimeText = undisclosed
      ? '硬件基准曲线 · 闭源模型未公开权重'
      : (isComputeBound ? '算力受限 Compute-Bound' : '带宽受限 Memory-Bound');
    var regimeColor = undisclosed
      ? 'var(--n-ink-3, #6e6e73)'
      : (isComputeBound ? 'var(--n-ring-card, #139271)' : 'var(--n-ring-study, #d4881a)');

    leftPanel += '<circle cx="22" cy="194" r="3" fill="' + regimeColor + '"/>'
      + '<text x="29" y="194.5" dominant-baseline="central" font-size="8" font-weight="600" fill="' + regimeColor + '">' + esc(regimeText) + '</text>';
    if (!undisclosed && gpu.tokPerSec > 0) {
      leftPanel += '<text class="sqx-viz-mono" x="306" y="194.5" text-anchor="end" dominant-baseline="central"'
        + ' font-size="8.2" font-weight="600" fill="var(--n-ink-2, #424245)">≈ ' + gpu.tokPerSec + ' tok/s</text>';
    }

    // ---------------- Right Panel: Stacked VRAM Breakdown (x: 328..552, y: 8..204) ----------------
    var clusterCapGB = gpu.minCards * gpu.vramGB;
    var barX = 342;
    var barY = 50;
    var barW = 196;
    var barH = 22;

    var rightPanel = ''
      + '<rect x="328" y="8" width="224" height="196" rx="12"'
      + ' fill="var(--n-viz-surface-subtle, #f5f5f7)" stroke="var(--n-hairline, rgba(29,29,31,0.08))" stroke-width="0.9"/>'
      + '<text x="342" y="24" font-size="9.6" font-weight="700" fill="var(--n-ink-1, #1d1d1f)">显存构成 VRAM</text>'
      + '<text class="sqx-viz-mono" x="538" y="24" text-anchor="end" font-size="10" font-weight="700"'
      + ' fill="var(--n-ink-1, #1d1d1f)">' + (undisclosed ? '未公开' : (fmt(totalGiB, 1) + ' GiB')) + '</text>';

    if (undisclosed) {
      rightPanel += '<rect x="' + barX + '" y="' + barY + '" width="' + barW + '" height="' + barH + '" rx="7"'
        + ' fill="var(--n-viz-heat-0, rgba(29,29,31,0.06))"/>'
        + '<text x="440" y="112" text-anchor="middle" font-size="9.2" font-weight="600" fill="var(--n-ink-2, #424245)">官方未披露参数与 KV 维度</text>'
        + '<text x="440" y="129" text-anchor="middle" font-size="8.2" fill="var(--n-ink-3, #6e6e73)">切换任意开源模型即可实时演算</text>'
        + '<text class="sqx-viz-mono" x="440" y="194.5" text-anchor="middle" dominant-baseline="central" font-size="8.2" fill="var(--n-ink-3, #6e6e73)">'
        + esc(gpu.name + ' · ' + Math.round(gpu.bw) + ' GB/s') + '</text>';
    } else {
      var scaleMax = Math.max(totalGiB, clusterCapGB, 1) * 1.06;
      var wW = (weightGiB / scaleMax) * barW;
      var kW = (kvGiB / scaleMax) * barW;
      var aW = (actGiB / scaleMax) * barW;
      var capX = barX + clamp((clusterCapGB / scaleMax) * barW, 6, barW - 2);
      var isOverCap = totalGiB > clusterCapGB;

      rightPanel += '<clipPath id="' + uid + '-bar"><rect x="' + barX + '" y="' + barY + '" width="' + barW + '" height="' + barH + '" rx="6.5"/></clipPath>';
      // Track background
      rightPanel += '<rect x="' + barX + '" y="' + barY + '" width="' + barW + '" height="' + barH + '" rx="6.5"'
        + ' fill="var(--n-viz-heat-0, rgba(29,29,31,0.06))"/>';
      // 3 stacked bar segments
      rightPanel += '<g clip-path="url(#' + uid + '-bar)">'
        + '<rect class="sqx-viz-bar-seg" x="' + fmt(barX, 1) + '" y="' + barY + '" width="' + fmt(wW, 2) + '" height="' + barH + '" fill="var(--n-ring-quiz, #0071e3)"><title>权重 Weights: ' + fmt(weightGiB, 1) + ' GiB (' + fmt(weightPct, 1) + '%)</title></rect>'
        + '<rect class="sqx-viz-bar-seg" x="' + fmt(barX + wW, 2) + '" y="' + barY + '" width="' + fmt(kW, 2) + '" height="' + barH + '" fill="var(--n-ring-card, #139271)"><title>KV Cache: ' + fmt(kvGiB, 2) + ' GiB (' + fmt(kvPct, 1) + '%)</title></rect>'
        + '<rect class="sqx-viz-bar-seg" x="' + fmt(barX + wW + kW, 2) + '" y="' + barY + '" width="' + fmt(aW, 2) + '" height="' + barH + '" fill="var(--n-ring-study, #d4881a)"><title>激活与缓冲: ' + fmt(actGiB, 1) + ' GiB (' + fmt(actPct, 1) + '%)</title></rect>'
        + '</g>';

      // GPU capacity red hairline
      rightPanel += '<line x1="' + fmt(capX, 1) + '" y1="' + (barY - 5) + '" x2="' + fmt(capX, 1) + '" y2="' + (barY + barH + 5) + '"'
        + ' stroke="var(--n-danger, #d1453d)" stroke-width="1.6" stroke-dasharray="3 2"/>'
        + '<text class="sqx-viz-mono" x="' + fmt(clamp(capX, barX + 34, barX + barW - 2), 1) + '" y="' + (barY - 8.5) + '"'
        + ' text-anchor="' + (capX > barX + barW - 44 ? 'end' : 'middle') + '" font-size="7.4" font-weight="600"'
        + ' fill="var(--n-danger, #d1453d)">' + (isOverCap ? '超显存 ' : '容量 ') + Math.round(clusterCapGB) + 'GB</text>';

      // 3-row breakdown table
      var rows = [
        { label: '权重 Weights', gib: fmt(weightGiB, 1) + ' GiB', pct: fmt(weightPct, 1) + '%', color: 'var(--n-ring-quiz, #0071e3)' },
        { label: 'KV Cache', gib: fmt(kvGiB, kvGiB < 10 ? 2 : 1) + ' GiB', pct: fmt(kvPct, 1) + '%', color: 'var(--n-ring-card, #139271)' },
        { label: '激活与缓冲', gib: fmt(actGiB, 1) + ' GiB', pct: fmt(actPct, 1) + '%', color: 'var(--n-ring-study, #d4881a)' }
      ];

      for (var r = 0; r < rows.length; r++) {
        var ry = 102 + r * 24;
        rightPanel += '<circle cx="347" cy="' + (ry - 0.5) + '" r="3.4" fill="' + rows[r].color + '"/>'
          + '<text x="356" y="' + ry + '" dominant-baseline="central" font-size="8.8" font-weight="500" fill="var(--n-ink-2, #424245)">' + rows[r].label + '</text>'
          + '<text class="sqx-viz-mono" x="492" y="' + ry + '" text-anchor="end" dominant-baseline="central" font-size="8.6" font-weight="600" fill="var(--n-ink-1, #1d1d1f)">' + rows[r].gib + '</text>'
          + '<text class="sqx-viz-mono" x="538" y="' + ry + '" text-anchor="end" dominant-baseline="central" font-size="8.4" fill="var(--n-ink-3, #6e6e73)">' + rows[r].pct + '</text>';
        if (r < rows.length - 1) {
          rightPanel += '<line x1="342" y1="' + (ry + 12) + '" x2="538" y2="' + (ry + 12) + '" stroke="var(--n-hairline, rgba(29,29,31,0.08))" stroke-width="0.75"/>';
        }
      }

      // Footer hardware summary & headroom
      var headroom = gpu.headroomGiB != null ? gpu.headroomGiB : (clusterCapGB - totalGiB);
      var hrColor = headroom < 0 ? 'var(--n-danger, #d1453d)' : 'var(--n-ring-card, #139271)';
      var hrText = headroom < 0 ? ('缺口 ' + fmt(Math.abs(headroom), 1) + 'G') : ('余量 +' + fmt(headroom, 1) + 'G');
      rightPanel += '<text class="sqx-viz-mono" x="342" y="194.5" dominant-baseline="central" font-size="8.2" font-weight="600" fill="var(--n-ink-2, #424245)">'
        + esc(gpu.minCards + '× ' + gpu.shortName) + '</text>'
        + '<text class="sqx-viz-mono" x="538" y="194.5" text-anchor="end" dominant-baseline="central" font-size="8.2" font-weight="600" fill="' + hrColor + '">'
        + esc(hrText) + '</text>';
    }

    return '<svg class="sqx-viz-svg sqx-viz-svg--fluid sqx-viz-roofline" viewBox="0 0 560 212" width="100%"'
      + ' role="img" aria-label="' + esc('Roofline 算术强度与显存构成图：总显存 ' + fmt(totalGiB, 1) + ' GiB') + '" xmlns="http://www.w3.org/2000/svg">'
      + '<defs>'
      + '<linearGradient id="' + uid + '-area" x1="0" y1="0" x2="0" y2="1">'
      + '<stop offset="0%" stop-color="var(--n-accent, #0071e3)" stop-opacity="0.16"/>'
      + '<stop offset="100%" stop-color="var(--n-accent, #0071e3)" stop-opacity="0.01"/>'
      + '</linearGradient>'
      + '</defs>'
      + '<rect x="1" y="1" width="558" height="210" rx="14" fill="var(--n-viz-surface, #ffffff)"'
      + ' stroke="var(--n-hairline, rgba(29,29,31,0.08))" stroke-width="1"/>'
      + leftPanel
      + rightPanel
      + '</svg>';
  }

  /* ==========================================================================
     4. Apple Health 四维掌握度雷达图 · renderMasteryRadar
     ========================================================================== */

  function renderMasteryRadar(scores, size) {
    var sc = scores && typeof scores === 'object' ? scores : {};
    var safeSize = Math.round(clamp(num(size, 180), 110, 360));
    var uid = nextUid('radar');

    var vals = [
      { key: 'arch', label: '架构', v: clamp(num(sc.arch, 0), 0, 100), dx: 0, dy: -1 },
      { key: 'operators', label: '算子', v: clamp(num(sc.operators != null ? sc.operators : sc.arena, 0), 0, 100), dx: 1, dy: 0 },
      { key: 'systems', label: '推理', v: clamp(num(sc.systems != null ? sc.systems : sc.serving, 0), 0, 100), dx: 0, dy: 1 },
      { key: 'training', label: '训练', v: clamp(num(sc.training != null ? sc.training : sc.posttrain, 0), 0, 100), dx: -1, dy: 0 }
    ];

    var cx = 110;
    var cy = 110;
    var R = 58;

    // 3 concentric editorial guide polygons (33%, 66%, 100%) + crisp outer hairline ring
    var guides = '<circle cx="' + cx + '" cy="' + cy + '" r="' + fmt(R + 3.5, 1) + '" fill="none"'
      + ' stroke="var(--n-hairline, rgba(29,29,31,0.065))" stroke-width="0.7" stroke-dasharray="1.8 2.8"/>';
    var levels = [0.333, 0.666, 1.0];
    for (var l = 0; l < levels.length; l++) {
      var rL = R * levels[l];
      var ptsL = vals.map(function (a) {
        return fmt(cx + a.dx * rL, 1) + ',' + fmt(cy + a.dy * rL, 1);
      }).join(' ');
      guides += '<polygon points="' + ptsL + '" fill="' + (l === 2 ? 'var(--n-viz-surface-subtle, #f5f5f7)' : 'none') + '"'
        + ' fill-opacity="' + (l === 2 ? '0.42' : '0') + '"'
        + ' stroke="' + (l === 2 ? 'var(--n-viz-axis, rgba(29,29,31,0.16))' : 'var(--n-viz-grid, rgba(29,29,31,0.075))') + '"'
        + ' stroke-width="' + (l === 2 ? '0.95' : '0.75') + '"/>';
    }

    // Cross hairlines & subtle cardinal end-ticks
    guides += '<line x1="' + cx + '" y1="' + (cy - R) + '" x2="' + cx + '" y2="' + (cy + R) + '"'
      + ' stroke="var(--n-viz-grid, rgba(29,29,31,0.085))" stroke-width="0.8"/>';
    guides += '<line x1="' + (cx - R) + '" y1="' + cy + '" x2="' + (cx + R) + '" y2="' + cy + '"'
      + ' stroke="var(--n-viz-grid, rgba(29,29,31,0.085))" stroke-width="0.8"/>';

    // Data polygon & glowing vertex dots (strict honest 0% rendering)
    var dataPts = [];
    var dots = '';
    var sum = 0;
    for (var i = 0; i < vals.length; i++) {
      var item = vals[i];
      sum += item.v;
      var hasScore = item.v > 0;
      // Keep minimum visual radius 4px when 0 so center origin stays optically neat without false inflation
      var rV = hasScore ? Math.max(5.5, (item.v / 100) * R) : 3.8;
      var vx = cx + item.dx * rV;
      var vy = cy + item.dy * rV;
      dataPts.push(fmt(vx, 1) + ',' + fmt(vy, 1));

      if (hasScore) {
        dots += '<g><title>' + item.label + '：' + Math.round(item.v) + '%</title>'
          + '<circle class="sqx-viz-point" cx="' + fmt(vx, 1) + '" cy="' + fmt(vy, 1) + '" r="6"'
          + ' fill="var(--n-accent, #0071e3)" fill-opacity="0.18"/>'
          + '<circle class="sqx-viz-point" cx="' + fmt(vx, 1) + '" cy="' + fmt(vy, 1) + '" r="3.0"'
          + ' fill="var(--n-accent, #0071e3)" stroke="var(--n-viz-surface, #ffffff)" stroke-width="1.35"/>'
          + '</g>';
      } else {
        dots += '<g><title>' + item.label + '：0%</title>'
          + '<circle class="sqx-viz-point" cx="' + fmt(vx, 1) + '" cy="' + fmt(vy, 1) + '" r="2.2"'
          + ' fill="var(--n-viz-surface, #ffffff)" stroke="var(--n-ink-4, #86868b)" stroke-opacity="0.55" stroke-width="1.1"/>'
          + '</g>';
      }
    }

    var hasAnyScore = sum > 0;
    function radarPctFill(v) {
      return v > 0 ? 'var(--n-accent, #0071e3)' : 'var(--n-ink-3, #6e6e73)';
    }

    // Axis labels with refined editorial typography & tabular percentages
    var labels = ''
      // Top: 架构
      + '<text x="110" y="20.5" text-anchor="middle" font-size="10.2" font-weight="600" letter-spacing="0.02em" fill="var(--n-ink-2, #424245)">架构</text>'
      + '<text class="sqx-viz-num" x="110" y="33.5" text-anchor="middle" font-size="9.8" font-weight="700" fill="' + radarPctFill(vals[0].v) + '">' + Math.round(vals[0].v) + '%</text>'
      // Right: 算子
      + '<text x="177" y="104.5" text-anchor="start" font-size="10.2" font-weight="600" letter-spacing="0.02em" fill="var(--n-ink-2, #424245)">算子</text>'
      + '<text class="sqx-viz-num" x="177" y="118" text-anchor="start" font-size="9.8" font-weight="700" fill="' + radarPctFill(vals[1].v) + '">' + Math.round(vals[1].v) + '%</text>'
      // Bottom: 推理
      + '<text x="110" y="186.5" text-anchor="middle" font-size="10.2" font-weight="600" letter-spacing="0.02em" fill="var(--n-ink-2, #424245)">推理</text>'
      + '<text class="sqx-viz-num" x="110" y="199.5" text-anchor="middle" font-size="9.8" font-weight="700" fill="' + radarPctFill(vals[2].v) + '">' + Math.round(vals[2].v) + '%</text>'
      // Left: 训练
      + '<text x="43" y="104.5" text-anchor="end" font-size="10.2" font-weight="600" letter-spacing="0.02em" fill="var(--n-ink-2, #424245)">训练</text>'
      + '<text class="sqx-viz-num" x="43" y="118" text-anchor="end" font-size="9.8" font-weight="700" fill="' + radarPctFill(vals[3].v) + '">' + Math.round(vals[3].v) + '%</text>';

    var ariaText = '四维掌握度：架构 ' + Math.round(vals[0].v) + '%，算子 ' + Math.round(vals[1].v)
      + '%，推理 ' + Math.round(vals[2].v) + '%，训练 ' + Math.round(vals[3].v) + '%';

    return '<svg class="sqx-viz-svg sqx-viz-radar" viewBox="0 0 220 220"'
      + ' width="' + safeSize + '" height="' + safeSize + '"'
      + ' style="width:' + safeSize + 'px;height:' + safeSize + 'px;max-width:100%"'
      + ' role="img" aria-label="' + esc(ariaText) + '" xmlns="http://www.w3.org/2000/svg">'
      + '<defs>'
      + '<linearGradient id="' + uid + '-fill" x1="0" y1="0" x2="0" y2="1">'
      + '<stop offset="0%" stop-color="var(--n-accent, #0071e3)" stop-opacity="0.24"/>'
      + '<stop offset="100%" stop-color="var(--n-accent, #0071e3)" stop-opacity="0.06"/>'
      + '</linearGradient>'
      + '</defs>'
      + guides
      + '<polygon class="sqx-viz-radar-poly" points="' + dataPts.join(' ') + '"'
      + ' fill="' + (hasAnyScore ? ('url(#' + uid + '-fill)') : 'var(--n-viz-heat-0, rgba(29,29,31,0.05))') + '"'
      + ' stroke="' + (hasAnyScore ? 'var(--n-accent, #0071e3)' : 'var(--n-viz-axis, rgba(29,29,31,0.22))') + '"'
      + ' stroke-width="' + (hasAnyScore ? '1.85' : '1.1') + '"'
      + (hasAnyScore ? '' : ' stroke-dasharray="2.5 2"')
      + ' stroke-linejoin="round"/>'
      + dots
      + '<circle cx="' + cx + '" cy="' + cy + '" r="1.6" fill="var(--n-viz-axis, rgba(29,29,31,0.22))"/>'
      + labels
      + '</svg>';
  }

  /* ==========================================================================
     5. 七日学习连续性极简热力条 · renderHeatmap7d
     ========================================================================== */

  var WEEKDAY_ZH = ['日', '一', '二', '三', '四', '五', '六'];

  function normalizeHistory7d(history7d) {
    var raw = Array.isArray(history7d) ? history7d.slice(-7) : [];
    var now = new Date();
    var out = [];
    var explicitToday = false;

    for (var j = 0; j < raw.length; j++) {
      if (raw[j] && typeof raw[j] === 'object' && raw[j].isToday) {
        explicitToday = true;
        break;
      }
    }

    var pad = Math.max(0, 7 - raw.length);
    for (var i = 0; i < 7; i++) {
      var src = i < pad ? null : raw[i - pad];
      var d = new Date(now.getTime() - (6 - i) * 86400000);
      var defaultLabel = WEEKDAY_ZH[d.getDay()];

      var count = 0;
      var level = null;
      var label = defaultLabel;
      var isToday = explicitToday ? false : (i === 6);
      var dateStr = '';

      if (typeof src === 'number') {
        count = Math.max(0, Math.round(num(src, 0)));
      } else if (src && typeof src === 'object') {
        var rawVal = src.count != null ? src.count
          : src.value != null ? src.value
            : src.done != null ? src.done
              : src.mins != null ? src.mins
                : (src.active ? 1 : 0);
        count = Math.max(0, Math.round(num(rawVal, 0)));
        if (src.level != null && Number.isFinite(Number(src.level))) {
          level = clamp(Math.round(Number(src.level)), 0, 3);
        }
        if (src.label) {
          label = String(src.label);
        } else if (src.day) {
          label = String(src.day);
        } else if (src.date) {
          dateStr = String(src.date);
          var parsed = new Date(dateStr + (dateStr.length === 10 ? 'T12:00:00' : ''));
          if (!isNaN(parsed.getTime())) {
            label = WEEKDAY_ZH[parsed.getDay()];
          }
        }
        if (src.isToday) isToday = true;
      }

      if (level == null) {
        level = count <= 0 ? 0 : count <= 2 ? 1 : count <= 6 ? 2 : 3;
      }

      out.push({
        label: trunc(label, 3),
        count: count,
        level: level,
        isToday: isToday,
        date: dateStr
      });
    }
    return out;
  }

  function renderHeatmap7d(history7d) {
    var days = normalizeHistory7d(history7d);
    var fills = [
      'var(--n-viz-heat-0, rgba(29, 29, 31, 0.055))',
      'var(--n-viz-heat-1, rgba(0, 113, 227, 0.22))',
      'var(--n-viz-heat-2, rgba(0, 113, 227, 0.52))',
      'var(--n-viz-heat-3, rgba(0, 113, 227, 0.90))'
    ];

    var cellW = 32;
    var cellH = 32;
    var pitch = 42;
    var startX = 6;
    var startY = 6;

    var cells = '';
    var activeDays = 0;

    for (var i = 0; i < days.length; i++) {
      var item = days[i];
      if (item.count > 0 || item.level > 0) activeDays++;
      var x = startX + i * pitch;
      var cx = x + cellW / 2;
      var cy = startY + cellH / 2;
      var textFill = item.level >= 2 ? '#ffffff' : 'var(--n-accent, #0071e3)';
      var tip = (item.date ? (item.date + ' · ') : ('周' + item.label + ' · '))
        + (item.count > 0 ? ('完成 ' + item.count + ' 项') : '静默未打卡');

      cells += '<g class="sqx-viz-cell">';
      cells += '<title>' + esc(tip) + '</title>';
      cells += '<rect x="' + x + '" y="' + startY + '" width="' + cellW + '" height="' + cellH + '" rx="9"'
        + ' fill="' + fills[item.level] + '"'
        + ' stroke="' + (item.isToday ? 'var(--n-accent, #0071e3)' : 'var(--n-hairline, rgba(29,29,31,0.06))') + '"'
        + ' stroke-width="' + (item.isToday ? '1.5' : '0.8') + '"/>';

      if (item.count > 0) {
        cells += '<text class="sqx-viz-num" x="' + cx + '" y="' + fmt(cy + 0.5, 1) + '" text-anchor="middle" dominant-baseline="central"'
          + ' font-size="10.5" font-weight="700" fill="' + textFill + '">' + (item.count > 99 ? '99+' : item.count) + '</text>';
      } else {
        cells += '<circle cx="' + cx + '" cy="' + cy + '" r="1.6" fill="var(--n-ink-4, #86868b)" fill-opacity="0.35"/>';
      }

      // Weekday label
      cells += '<text x="' + cx + '" y="51.5" text-anchor="middle" dominant-baseline="central"'
        + ' font-size="9" font-weight="' + (item.isToday ? '700' : '500') + '"'
        + ' fill="' + (item.isToday ? 'var(--n-ink-1, #1d1d1f)' : 'var(--n-ink-3, #6e6e73)') + '">' + esc(item.label) + '</text>';

      // Today indicator dot
      if (item.isToday) {
        cells += '<circle cx="' + cx + '" cy="62" r="2.3" fill="var(--n-accent, #0071e3)"/>';
      }
      cells += '</g>';
    }

    return '<svg class="sqx-viz-svg sqx-viz-svg--fluid sqx-viz-heatmap" viewBox="0 0 296 68" width="100%"'
      + ' role="img" aria-label="近七日学习记录，活跃 ' + activeDays + ' 天" xmlns="http://www.w3.org/2000/svg">'
      + cells
      + '</svg>';
  }

  /* ==========================================================================
     6. 算子掩码与路由可视化矩阵 · renderMaskHeatmap
     ========================================================================== */

  function resolveMaskMode(type) {
    var s = String(type || 'causal').trim().toLowerCase();
    if (/mla|latent|absorb/.test(s)) return 'mla';
    if (/gqa|mqa|group/.test(s)) return 'gqa';
    if (/moe|router|expert|topk/.test(s)) return 'moe';
    if (/slid|swa|band|window|flash/.test(s)) return 'sliding';
    return 'causal';
  }

  function estimateTextWidth(str, fontSize) {
    var s = String(str || '');
    var w = 0;
    for (var i = 0; i < s.length; i++) {
      var code = s.charCodeAt(i);
      w += code > 255 ? fontSize * 1.02 : fontSize * 0.56;
    }
    return w;
  }

  function renderMaskHeatmap(type, seqLen) {
    var mode = resolveMaskMode(type);
    var N = Math.round(clamp(num(seqLen, 8), 4, 12));

    var gridLeft = 52;
    var gridTop = 44;
    var gridSize = 176;
    var gap = 3;
    var cell = (gridSize - gap * (N - 1)) / N;

    var modeMeta = {
      causal: {
        title: 'Causal Attention Mask',
        badge: 'j ≤ i 可见',
        rowPrefix: 'Q',
        colPrefix: 'K',
        legend: [
          { color: 'var(--n-accent, #0071e3)', label: '因果可见权重' },
          { color: 'var(--n-viz-heat-0, rgba(29,29,31,0.06))', label: '未来掩码 (−∞)' }
        ]
      },
      sliding: {
        title: 'Sliding Window (SWA)',
        badge: 'W=' + Math.max(2, Math.round(N / 2)) + ' 局部带状',
        rowPrefix: 'Q',
        colPrefix: 'K',
        legend: [
          { color: 'var(--n-ring-card, #139271)', label: '窗口内可见' },
          { color: 'var(--n-viz-heat-1, rgba(0,113,227,0.22))', label: '已滑出历史' },
          { color: 'var(--n-viz-heat-0, rgba(29,29,31,0.06))', label: '未来 (−∞)' }
        ]
      },
      mla: {
        title: 'MLA Latent Compression',
        badge: 'cKV + RoPE kᴿ',
        rowPrefix: 't',
        colPrefix: 'd',
        legend: [
          { color: 'var(--n-viz-indigo, #3961df)', label: '压缩潜在 cKV' },
          { color: 'var(--n-ring-study, #d4881a)', label: '解耦 RoPE kᴿ' },
          { color: 'var(--n-viz-heat-0, rgba(29,29,31,0.06))', label: '省去的全量 KV' }
        ]
      },
      gqa: {
        title: 'GQA Head Grouping',
        badge: N + 'Q → ' + Math.max(2, Math.floor(N / 2)) + 'KV 共享',
        rowPrefix: 'Q',
        colPrefix: 'KV',
        legend: [
          { color: 'var(--n-accent, #0071e3)', label: '同组 Q 共享 1 份 KV' },
          { color: 'var(--n-ring-card, #139271)', label: '带宽降为 1/g' }
        ]
      },
      moe: {
        title: 'MoE Top-K Routing',
        badge: 'Shared + Top-2',
        rowPrefix: 't',
        colPrefix: 'E',
        legend: [
          { color: 'var(--n-ring-card, #139271)', label: 'Shared 常驻专家' },
          { color: 'var(--n-viz-purple, #7048d6)', label: 'Top-2 路由激活' }
        ]
      }
    };

    var meta = modeMeta[mode];
    var winW = Math.max(2, Math.round(N / 2));
    var gqaGroups = Math.max(2, Math.floor(N / 2));
    var gqaPalette = [
      'var(--n-accent, #0071e3)',
      'var(--n-ring-card, #139271)',
      'var(--n-ring-study, #d4881a)',
      'var(--n-viz-purple, #7048d6)',
      'var(--n-viz-cyan, #0e84a2)',
      'var(--n-viz-indigo, #3961df)'
    ];

    var cellsSvg = '';
    var colLabels = '';
    var rowLabels = '';

    // Row & column labels
    for (var idx = 0; idx < N; idx++) {
      var cx = gridLeft + idx * (cell + gap) + cell / 2;
      var cy = gridTop + idx * (cell + gap) + cell / 2;

      var cLabel = '';
      if (mode === 'mla') {
        if (idx === 0 || idx === 1) cLabel = 'c' + idx;
        else if (idx === 2) cLabel = 'kᴿ';
        else cLabel = '·';
      } else if (mode === 'gqa') {
        var grp = Math.floor((idx * gqaGroups) / N);
        cLabel = idx % Math.max(1, Math.round(N / gqaGroups)) === 0 ? ('G' + grp) : '';
      } else if (mode === 'moe') {
        cLabel = idx === 0 ? 'S' : ('E' + idx);
      } else {
        cLabel = meta.colPrefix + idx;
      }

      if (cLabel) {
        colLabels += '<text class="sqx-viz-mono" x="' + fmt(cx, 1) + '" y="' + (gridTop - 6) + '" text-anchor="middle"'
          + ' font-size="7.5" font-weight="600" fill="' + (mode === 'mla' && idx < 3 ? 'var(--n-ink-1, #1d1d1f)' : 'var(--n-ink-3, #6e6e73)') + '">'
          + esc(cLabel) + '</text>';
      }

      rowLabels += '<text class="sqx-viz-mono" x="' + (gridLeft - 6) + '" y="' + fmt(cy + 0.5, 1) + '" text-anchor="end" dominant-baseline="central"'
        + ' font-size="7.5" font-weight="600" fill="var(--n-ink-3, #6e6e73)">' + esc(meta.rowPrefix + idx) + '</text>';
    }

    // Matrix cells
    for (var r = 0; r < N; r++) {
      // Deterministic balanced Top-2 expert indices for MoE (columns 1..N-1)
      var routedCount = Math.max(2, N - 1);
      var e1 = 1 + ((r * 2) % routedCount);
      var e2 = 1 + ((r * 2 + 2 + (r % 2)) % routedCount);
      if (e2 === e1) e2 = 1 + (e1 % routedCount);

      for (var c = 0; c < N; c++) {
        var x = gridLeft + c * (cell + gap);
        var y = gridTop + r * (cell + gap);
        var fill = 'var(--n-viz-heat-0, rgba(29, 29, 31, 0.06))';
        var opacity = 1;
        var stroke = 'none';
        var tip = '';
        var glyph = '';

        if (mode === 'causal') {
          if (c <= r) {
            var recency = 1 - ((r - c) / Math.max(1, N));
            fill = 'var(--n-accent, #0071e3)';
            opacity = +(0.34 + recency * 0.62).toFixed(2);
            tip = 'Q' + r + ' → K' + c + ' 可见 (因果允许)';
          } else {
            fill = 'var(--n-viz-heat-0, rgba(29, 29, 31, 0.055))';
            tip = 'Q' + r + ' → K' + c + ' 掩码 (−∞)';
          }
        } else if (mode === 'sliding') {
          if (c <= r && (r - c) < winW) {
            var prox = 1 - ((r - c) / Math.max(1, winW));
            fill = 'var(--n-ring-card, #139271)';
            opacity = +(0.42 + prox * 0.54).toFixed(2);
            tip = 'Q' + r + ' → K' + c + ' 滑窗内激活 (距离 ' + (r - c) + ')';
          } else if (c <= r) {
            fill = 'var(--n-viz-heat-1, rgba(0, 113, 227, 0.22))';
            opacity = 0.45;
            tip = 'Q' + r + ' → K' + c + ' 超出窗口 (可释放 KV)';
          } else {
            fill = 'var(--n-viz-heat-0, rgba(29, 29, 31, 0.055))';
            tip = 'Q' + r + ' → K' + c + ' 未来掩码 (−∞)';
          }
        } else if (mode === 'mla') {
          if (c === 0 || c === 1) {
            fill = 'var(--n-viz-indigo, #3961df)';
            opacity = c === 0 ? 0.88 : 0.68;
            tip = 'Token ' + r + ' · 缓存低秩潜在向量 cKV[' + c + ']';
          } else if (c === 2) {
            fill = 'var(--n-ring-study, #d4881a)';
            opacity = 0.86;
            tip = 'Token ' + r + ' · 解耦 RoPE 位置键 kᴿ';
          } else {
            fill = 'var(--n-viz-heat-0, rgba(29, 29, 31, 0.05))';
            stroke = 'var(--n-hairline, rgba(29, 29, 31, 0.07))';
            tip = 'Token ' + r + ' · 传统 MHA 冗余 KV（MLA 已压缩省去）';
          }
        } else if (mode === 'gqa') {
          var qGroup = Math.floor((r * gqaGroups) / N);
          var kGroup = Math.floor((c * gqaGroups) / N);
          if (qGroup === kGroup) {
            fill = gqaPalette[qGroup % gqaPalette.length];
            opacity = c % 2 === 0 ? 0.86 : 0.62;
            tip = 'Query 头 Q' + r + ' 复用 KV 组 G' + qGroup;
          } else {
            fill = 'var(--n-viz-heat-0, rgba(29, 29, 31, 0.055))';
            tip = '非对应 KV 组';
          }
        } else if (mode === 'moe') {
          if (c === 0) {
            fill = 'var(--n-ring-card, #139271)';
            opacity = 0.82;
            glyph = 'S';
            tip = 'Token ' + r + ' → Shared 常驻共享专家 (100% 激活)';
          } else if (c === e1) {
            fill = 'var(--n-viz-purple, #7048d6)';
            opacity = 0.92;
            glyph = '1';
            tip = 'Token ' + r + ' → Expert E' + c + ' (Top-1 门控 0.62)';
          } else if (c === e2) {
            fill = 'var(--n-viz-purple, #7048d6)';
            opacity = 0.56;
            glyph = '2';
            tip = 'Token ' + r + ' → Expert E' + c + ' (Top-2 门控 0.38)';
          } else {
            fill = 'var(--n-viz-heat-0, rgba(29, 29, 31, 0.055))';
            tip = 'Token ' + r + ' → Expert E' + c + ' 未路由 (0 FLOPs)';
          }
        }

        cellsSvg += '<g class="sqx-viz-cell">'
          + '<title>' + esc(tip) + '</title>'
          + '<rect x="' + fmt(x, 1) + '" y="' + fmt(y, 1) + '" width="' + fmt(cell, 1) + '" height="' + fmt(cell, 1) + '" rx="4"'
          + ' fill="' + fill + '" fill-opacity="' + opacity + '"'
          + (stroke !== 'none' ? (' stroke="' + stroke + '" stroke-width="0.7" stroke-dasharray="2 1.5"') : '')
          + '/>';
        if (glyph && cell >= 14) {
          cellsSvg += '<text class="sqx-viz-mono" x="' + fmt(x + cell / 2, 1) + '" y="' + fmt(y + cell / 2 + 0.5, 1) + '"'
            + ' text-anchor="middle" dominant-baseline="central" font-size="7.6" font-weight="700" fill="#ffffff" pointer-events="none">'
            + glyph + '</text>';
        }
        cellsSvg += '</g>';
      }
    }

    // MLA compression bracket highlight on right side of compressed strip
    var extraOverlay = '';
    if (mode === 'mla' && N >= 4) {
      var divX = gridLeft + 3 * (cell + gap) - gap / 2;
      extraOverlay += '<line x1="' + fmt(divX, 1) + '" y1="' + (gridTop - 2) + '" x2="' + fmt(divX, 1) + '" y2="' + (gridTop + gridSize + 2) + '"'
        + ' stroke="var(--n-accent, #0071e3)" stroke-width="1.2" stroke-dasharray="3 2.5"/>';
      extraOverlay += '<text x="' + fmt(divX + (gridLeft + gridSize - divX) / 2, 1) + '" y="' + fmt(gridTop + gridSize / 2, 1) + '"'
        + ' text-anchor="middle" dominant-baseline="central" font-size="8.6" font-weight="600"'
        + ' fill="var(--n-ink-3, #6e6e73)" pointer-events="none">KV 体积压减 ~93%</text>';
    }

    // Compact centered bottom legend
    var legWidths = [];
    var totalLegW = 0;
    for (var lw = 0; lw < meta.legend.length; lw++) {
      var itemW = 11 + estimateTextWidth(meta.legend[lw].label, 7.6);
      legWidths.push(itemW);
      totalLegW += itemW + (lw > 0 ? 12 : 0);
    }
    var legendSvg = '';
    var legX = Math.max(14, (280 - totalLegW) / 2);
    for (var lg = 0; lg < meta.legend.length; lg++) {
      var itemL = meta.legend[lg];
      legendSvg += '<rect x="' + fmt(legX, 1) + '" y="234" width="7.5" height="7.5" rx="2.2" fill="' + itemL.color + '"/>';
      legendSvg += '<text x="' + fmt(legX + 10.5, 1) + '" y="238" dominant-baseline="central" font-size="7.6" font-weight="500"'
        + ' fill="var(--n-ink-3, #6e6e73)">' + esc(itemL.label) + '</text>';
      legX += legWidths[lg] + 12;
    }

    return '<svg class="sqx-viz-svg sqx-viz-svg--fluid sqx-viz-mask" viewBox="0 0 280 256" width="100%"'
      + ' role="img" aria-label="' + esc(meta.title + ' ' + N + '×' + N + ' 矩阵可视化') + '" xmlns="http://www.w3.org/2000/svg">'
      + '<rect x="1" y="1" width="278" height="254" rx="14" fill="var(--n-viz-surface, #ffffff)"'
      + ' stroke="var(--n-hairline, rgba(29,29,31,0.08))" stroke-width="1"/>'
      // Header
      + '<text x="16" y="19.5" dominant-baseline="central" font-size="10" font-weight="700" fill="var(--n-ink-1, #1d1d1f)">' + esc(meta.title) + '</text>'
      + '<text class="sqx-viz-mono" x="264" y="19.5" text-anchor="end" dominant-baseline="central" font-size="8" font-weight="600"'
      + ' fill="var(--n-accent, #0071e3)">' + esc(meta.badge) + '</text>'
      // Labels + Matrix
      + colLabels
      + rowLabels
      + cellsSvg
      + extraOverlay
      + legendSvg
      + '</svg>';
  }

  /* ==========================================================================
     7. 三七弦 · 四角色四弦动态共鸣底纹引擎 · renderSilkStringBanner / syncSilkStringBannerRole
     ========================================================================== */

  var SILK_ROLE_ORDER = ['researcher', 'engineer', 'beginner', 'product'];
  var SILK_FIELD_ANGLES = [-2.85, 2.45, -2.35, 3.15];
  var SILK_FIELD_SHIFTS = [-4.5, 2.8, 4.8, -3.2];

  function getSilkRolePalettes(isDark) {
    return [
      { key: 'researcher', main: isDark ? '#7AA4FF' : '#3961DF', bright: isDark ? '#B8D0FF' : '#587EF0', deep: isDark ? '#4A6EC9' : '#2546B2' },
      { key: 'engineer',   main: isDark ? '#3ED1A4' : '#139271', bright: isDark ? '#82EED2' : '#23B28C', deep: isDark ? '#208A6B' : '#0C6E54' },
      { key: 'beginner',   main: isDark ? '#E2BC72' : '#B68632', bright: isDark ? '#F4DAA4' : '#D4A24A', deep: isDark ? '#9E7732' : '#855E1C' },
      { key: 'product',    main: isDark ? '#A588FF' : '#7048D6', bright: isDark ? '#D0BFFF' : '#8E6AE6', deep: isDark ? '#6A4EB5' : '#522FB0' }
    ];
  }

  function computeSilkRoleStep(prevIdx, nextIdx) {
    var diff = nextIdx - prevIdx;
    if (diff > 2) diff -= 4;
    else if (diff < -2) diff += 4;
    else if (diff === -2) diff = 2;
    return diff;
  }

  function normalizeSilkRole(role) {
    var r = String(role || 'researcher').trim().toLowerCase();
    if (/research|scientist|paper|academic|algo/.test(r)) return 'researcher';
    if (/engineer|infra|system|sys|dev/.test(r)) return 'engineer';
    if (/begin|learn|student|interview|novice/.test(r)) return 'beginner';
    if (/product|pm|design|leader|biz/.test(r)) return 'product';
    return 'researcher';
  }

  function sampleHarmonicPath(w, baseY, amp, freq, phase, sag, samples) {
    var count = samples || 28;
    var x0 = -28;
    var span = w + 56;
    var pts = [];
    for (var i = 0; i <= count; i++) {
      var u = i / count;
      var x = x0 + u * span;
      var env = 0.32 + 0.68 * Math.sin(Math.PI * clamp(u * 0.96 + 0.02, 0, 1));
      var catenary = sag * 4 * u * (1 - u);
      var wave = Math.sin(u * Math.PI * freq + phase) * amp * env;
      pts.push({ x: x, y: baseY + catenary + wave });
    }
    var d = 'M ' + fmt(pts[0].x, 1) + ' ' + fmt(pts[0].y, 1);
    for (var j = 1; j < pts.length - 1; j++) {
      var mx = (pts[j].x + pts[j + 1].x) * 0.5;
      var my = (pts[j].y + pts[j + 1].y) * 0.5;
      d += ' Q ' + fmt(pts[j].x, 1) + ' ' + fmt(pts[j].y, 1) + ', ' + fmt(mx, 1) + ' ' + fmt(my, 1);
    }
    var last = pts[pts.length - 1];
    d += ' T ' + fmt(last.x, 1) + ' ' + fmt(last.y, 1);
    return d;
  }

  function evalHarmonicY(u, baseY, amp, freq, phase, sag) {
    var env = 0.32 + 0.68 * Math.sin(Math.PI * clamp(u * 0.96 + 0.02, 0, 1));
    var catenary = sag * 4 * u * (1 - u);
    var wave = Math.sin(u * Math.PI * freq + phase) * amp * env;
    return baseY + catenary + wave;
  }

  function getFourStrandPose(activeIdx, strandIdx, compact) {
    var s = compact ? 0.55 : 1.0;
    // Each role re-orients, fans & translates the 4 strings into a distinct harmonic chord
    var poses = [
      // active 0: researcher (算法深研) — top string rises into focus, lower three fan downward
      [
        { tx:  14, ty:   7, rot:  2.35 },
        { tx: -12, ty:  10, rot: -2.10 },
        { tx:  15, ty:   8, rot:  1.85 },
        { tx: -10, ty:   5, rot: -2.65 }
      ],
      // active 1: engineer (系统工程) — second string centers, upper/lower counter-tilt
      [
        { tx: -16, ty:  -9, rot: -2.80 },
        { tx:  18, ty:   3, rot: -1.95 },
        { tx: -14, ty:  11, rot:  2.55 },
        { tx:  12, ty:   7, rot: -1.75 }
      ],
      // active 2: beginner (零基础) — third string lifts smoothly, top two open upward
      [
        { tx:  12, ty:  -7, rot:  2.40 },
        { tx: -17, ty: -12, rot: -2.75 },
        { tx: -10, ty:  -4, rot:  2.85 },
        { tx:  18, ty:  10, rot: -2.30 }
      ],
      // active 3: product (产品决策) — bottom string sweeps upward into open stage
      [
        { tx: -11, ty:  -6, rot: -2.05 },
        { tx:  16, ty: -10, rot:  2.65 },
        { tx: -15, ty: -13, rot: -2.55 },
        { tx:  20, ty: -14, rot: -3.10 }
      ]
    ];
    var p = (poses[activeIdx] && poses[activeIdx][strandIdx]) || { tx: 0, ty: 0, rot: 0 };
    return { tx: p.tx * s, ty: p.ty * s, rot: p.rot };
  }

  function renderSilkStringBanner(opts) {
    var cfg = opts && typeof opts === 'object' ? opts : {};
    var uid = nextUid('silk');
    var tier = clamp(Math.round(num(cfg.tier, 1)), 1, 7);
    var activeRole = normalizeSilkRole(cfg.role);
    var activeIdx = SILK_ROLE_ORDER.indexOf(activeRole);
    if (activeIdx < 0) activeIdx = 0;
    var compact = Boolean(cfg.compact);
    var isDark = String(cfg.theme || 'light').trim().toLowerCase() === 'dark';
    var w = Math.round(clamp(num(cfg.width != null ? cfg.width : undefined, compact ? 360 : 640), 220, 1440));
    var h = Math.round(clamp(num(cfg.height != null ? cfg.height : undefined, compact ? 128 : 120), 56, 320));

    // Four role-calibrated print-ink palettes harmonized with Liquid Glass light & dark-obsidian canvases
    var inkStroke = isDark ? '#E6ECF7' : '#161D2E';
    var rolePalettes = getSilkRolePalettes(isDark);
    var activePal = rolePalettes[activeIdx];
    var tickColor = isDark ? 'rgba(226, 234, 248, 0.15)' : 'rgba(15, 38, 84, 0.11)';

    var cy = h * 0.50;
    var vSpread = h * (compact ? 0.34 : 0.36);

    // Exactly 4 silk strings corresponding 1-to-1 to the 4 roles
    // Resonance beads sit cleanly in the unobstructed right-hand optical stage (x = 62%..88%)
    var strandSpecs = [
      { idx: 0, role: 'researcher', baseY: cy - vSpread * 0.86, amp: 8.2 * (h / 120), freq: 1.44, phase: 0.20, sag: -2.8 * (h / 120), nodeU: [0.64, 0.84] },
      { idx: 1, role: 'engineer',   baseY: cy - vSpread * 0.29, amp: 9.2 * (h / 120), freq: 1.68, phase: 1.08, sag: -0.8 * (h / 120), nodeU: [0.68, 0.87] },
      { idx: 2, role: 'beginner',   baseY: cy + vSpread * 0.29, amp: 8.8 * (h / 120), freq: 1.54, phase: 2.04, sag:  1.1 * (h / 120), nodeU: [0.65, 0.85] },
      { idx: 3, role: 'product',    baseY: cy + vSpread * 0.86, amp: 8.0 * (h / 120), freq: 1.64, phase: 2.92, sag:  2.8 * (h / 120), nodeU: [0.70, 0.89] }
    ];

    // Field-level sweeping rotation & vertical breathing per role
    var fieldRot = SILK_FIELD_ANGLES[activeIdx];
    var fieldTy = SILK_FIELD_SHIFTS[activeIdx] * (compact ? 0.55 : 1.0);
    var compassRot = activeIdx * 90;
    var innerCompassRot = -activeIdx * 60;

    // Build defs: whisper-soft over left greeting/switcher, luminous crescendo across the unobstructed right half
    var defsSvg = '<defs>'
      + '<linearGradient id="' + uid + '-dormant" x1="0" y1="0" x2="1" y2="0">'
      + '<stop offset="0%" stop-color="' + inkStroke + '" stop-opacity="0.04"/>'
      + '<stop offset="42%" stop-color="' + inkStroke + '" stop-opacity="0.16"/>'
      + '<stop offset="76%" stop-color="' + inkStroke + '" stop-opacity="0.66"/>'
      + '<stop offset="100%" stop-color="' + inkStroke + '" stop-opacity="0.22"/>'
      + '</linearGradient>';

    for (var gi = 0; gi < rolePalettes.length; gi++) {
      var rp = rolePalettes[gi];
      defsSvg += '<linearGradient id="' + uid + '-lit-' + gi + '" x1="0" y1="0" x2="1" y2="0">'
        + '<stop offset="0%" stop-color="' + rp.deep + '" stop-opacity="0.04"/>'
        + '<stop offset="38%" stop-color="' + rp.main + '" stop-opacity="' + (isDark ? '0.20' : '0.13') + '"/>'
        + '<stop offset="56%" stop-color="' + rp.main + '" stop-opacity="' + (isDark ? '0.64' : '0.48') + '"/>'
        + '<stop offset="74%" stop-color="' + rp.bright + '" stop-opacity="0.96"/>'
        + '<stop offset="88%" stop-color="' + rp.main + '" stop-opacity="0.90"/>'
        + '<stop offset="100%" stop-color="' + rp.deep + '" stop-opacity="0.28"/>'
        + '</linearGradient>'
        + '<linearGradient id="' + uid + '-pulse-' + gi + '" x1="0" y1="0" x2="1" y2="0">'
        + '<stop offset="0%" stop-color="' + rp.bright + '" stop-opacity="0.08"/>'
        + '<stop offset="32%" stop-color="' + rp.bright + '" stop-opacity="' + (isDark ? '0.32' : '0.24') + '"/>'
        + '<stop offset="58%" stop-color="' + rp.bright + '" stop-opacity="' + (isDark ? '0.95' : '0.88') + '"/>'
        + '<stop offset="86%" stop-color="' + (isDark ? '#FFFFFF' : rp.bright) + '" stop-opacity="' + (isDark ? '0.98' : '0.94') + '"/>'
        + '<stop offset="100%" stop-color="' + rp.main + '" stop-opacity="0.22"/>'
        + '</linearGradient>'
        + '<radialGradient id="' + uid + '-glow-' + gi + '" cx="50%" cy="50%" r="50%">'
        + '<stop offset="0%" stop-color="' + rp.bright + '" stop-opacity="' + (isDark ? '0.56' : '0.42') + '"/>'
        + '<stop offset="55%" stop-color="' + rp.main + '" stop-opacity="0.14"/>'
        + '<stop offset="100%" stop-color="' + rp.main + '" stop-opacity="0"/>'
        + '</radialGradient>';
    }

    defsSvg += '<radialGradient id="' + uid + '-ambient" cx="' + (compact ? '82%' : '84%') + '" cy="' + (compact ? '48%' : '50%') + '" r="44%">'
      + '<stop offset="0%" stop-color="' + activePal.main + '" stop-opacity="' + (isDark ? '0.17' : '0.11') + '"/>'
      + '<stop offset="62%" stop-color="' + activePal.main + '" stop-opacity="0.025"/>'
      + '<stop offset="100%" stop-color="' + activePal.main + '" stop-opacity="0"/>'
      + '</radialGradient></defs>';

    // Dual-ring precision acoustic compass anchored inside right showcase stage (zero viewBox clipping on 360x128 & desktop)
    var arcCx = w * (compact ? 0.82 : 0.84);
    var arcCy = h * (compact ? 0.48 : 0.50);
    var arcR1 = h * (compact ? 0.30 : 0.34);
    var arcR2 = h * (compact ? 0.42 : 0.46);
    var arcRInner = h * (compact ? 0.18 : 0.21);
    var innerArcLen = Math.PI * 2 * arcRInner;
    var needleOut = compact ? 4.5 : 5.5;
    var needleIn = compact ? 3.5 : 4.5;
    var jewelR = compact ? '2.0' : '2.3';
    var compassOrigin = fmt(arcCx, 1) + 'px ' + fmt(arcCy, 1) + 'px';
    var compassSvg = '<g class="sqx-silk-compass-wrap" style="transform-origin:' + compassOrigin + ';">'
      // Outer ring rotates +90deg per role with 4 cardinal role ticks + active meridian jewel
      + '<g class="sqx-silk-compass" data-cx="' + fmt(arcCx, 1) + '" data-cy="' + fmt(arcCy, 1) + '"'
      + ' style="transform-origin:' + compassOrigin + ';transform:rotate(' + compassRot + 'deg);">'
      + '<circle class="sqx-silk-compass-ring" cx="' + fmt(arcCx, 1) + '" cy="' + fmt(arcCy, 1) + '" r="' + fmt(arcR1, 1) + '"'
      + ' fill="none" stroke="' + activePal.main + '" stroke-opacity="' + (isDark ? '0.32' : '0.26') + '" stroke-width="0.9" stroke-dasharray="2.4 3.6"/>'
      + '<circle cx="' + fmt(arcCx, 1) + '" cy="' + fmt(arcCy, 1) + '" r="' + fmt(arcR2, 1) + '"'
      + ' fill="none" stroke="' + tickColor + '" stroke-width="0.65"/>'
      // 4 cardinal harmonic notches matching the 4 roles
      + '<line class="sqx-silk-compass-needle" x1="' + fmt(arcCx, 1) + '" y1="' + fmt(arcCy - arcR1 - needleOut, 1) + '" x2="' + fmt(arcCx, 1) + '" y2="' + fmt(arcCy - arcR1 + needleIn, 1) + '" stroke="' + activePal.main + '" stroke-opacity="0.82" stroke-width="1.35" stroke-linecap="round"/>'
      + '<circle class="sqx-silk-compass-dot" cx="' + fmt(arcCx, 1) + '" cy="' + fmt(arcCy - arcR2, 1) + '" r="' + jewelR + '" fill="' + activePal.main + '" fill-opacity="' + (isDark ? '0.90' : '0.78') + '"/>'
      + '<line x1="' + fmt(arcCx + arcR1 - 3.5, 1) + '" y1="' + fmt(arcCy, 1) + '" x2="' + fmt(arcCx + arcR1 + 3.5, 1) + '" y2="' + fmt(arcCy, 1) + '" stroke="' + tickColor + '" stroke-width="0.85" stroke-linecap="round"/>'
      + '<line x1="' + fmt(arcCx, 1) + '" y1="' + fmt(arcCy + arcR1 - 3.5, 1) + '" x2="' + fmt(arcCx, 1) + '" y2="' + fmt(arcCy + arcR1 + 3.5, 1) + '" stroke="' + tickColor + '" stroke-width="0.85" stroke-linecap="round"/>'
      + '<line x1="' + fmt(arcCx - arcR1 - 3.5, 1) + '" y1="' + fmt(arcCy, 1) + '" x2="' + fmt(arcCx - arcR1 + 3.5, 1) + '" y2="' + fmt(arcCy, 1) + '" stroke="' + tickColor + '" stroke-width="0.85" stroke-linecap="round"/>'
      + '</g>'
      // Inner vernier arc counter-rotates -60deg per role for horological mechanical depth
      + '<g class="sqx-silk-compass-inner"'
      + ' style="transform-origin:' + compassOrigin + ';transform:rotate(' + innerCompassRot + 'deg);">'
      + '<circle class="sqx-silk-compass-arc" cx="' + fmt(arcCx, 1) + '" cy="' + fmt(arcCy, 1) + '" r="' + fmt(arcRInner, 1) + '"'
      + ' fill="none" stroke="' + activePal.main + '" stroke-opacity="' + (isDark ? '0.46' : '0.36') + '" stroke-width="1.05" stroke-linecap="round"'
      + ' stroke-dasharray="' + fmt(innerArcLen * 0.34, 1) + ' ' + fmt(innerArcLen * 0.66, 1) + '"/>'
      + '</g>'
      + '</g>';

    // Minimal vernier reference hairlines (top/bottom quiet framing)
    var topRailY = compact ? 7 : 9;
    var botRailY = h - (compact ? 7 : 9);
    var ticksSvg = '<line x1="' + fmt(w * 0.50, 1) + '" y1="' + topRailY + '" x2="' + fmt(w - 16, 1) + '" y2="' + topRailY + '" stroke="' + tickColor + '" stroke-width="0.6"/>'
      + '<line x1="' + fmt(w * 0.54, 1) + '" y1="' + botRailY + '" x2="' + fmt(w - 16, 1) + '" y2="' + botRailY + '" stroke="' + tickColor + '" stroke-width="0.6"/>';

    // Render the 4 role strings (each with inner damped-vibe group, dormant + lit + traveling pulse + resonance beads)
    var strandsSvg = '';
    for (var si = 0; si < strandSpecs.length; si++) {
      var sp = strandSpecs[si];
      var rpCur = rolePalettes[si];
      var isLit = si === activeIdx;
      var pose = getFourStrandPose(activeIdx, si, compact);
      var pathD = sampleHarmonicPath(w, sp.baseY, sp.amp, sp.freq, sp.phase, sp.sag, 34);
      var originX = fmt(w * 0.78, 1);
      var originY = fmt(sp.baseY, 1);
      var tf = 'translate(' + fmt(pose.tx, 1) + 'px, ' + fmt(pose.ty, 1) + 'px) rotate(' + fmt(pose.rot, 2) + 'deg)';

      // 2 harmonic beads on each strand (only glow brightly when this role's strand is lit)
      var beadsSvg = '';
      for (var bi = 0; bi < sp.nodeU.length; bi++) {
        var uPos = sp.nodeU[bi];
        var nx = -28 + uPos * (w + 56);
        var ny = evalHarmonicY(uPos, sp.baseY, sp.amp, sp.freq, sp.phase, sp.sag);
        var haloR = compact ? 6.8 : 9.8;
        var ringR = compact ? 3.2 : 4.3;
        var coreR = compact ? 1.55 : 2.10;
        beadsSvg += '<g class="sqx-silk-bead">'
          + '<circle class="sqx-silk-bead-halo" cx="' + fmt(nx, 1) + '" cy="' + fmt(ny, 1) + '" r="' + fmt(haloR, 1) + '" fill="url(#' + uid + '-glow-' + si + ')"/>'
          + '<circle class="sqx-silk-bead-ring" cx="' + fmt(nx, 1) + '" cy="' + fmt(ny, 1) + '" r="' + fmt(ringR, 1) + '" fill="none" stroke="' + rpCur.main + '" stroke-width="0.85"/>'
          + '<circle class="sqx-silk-bead-core" cx="' + fmt(nx, 1) + '" cy="' + fmt(ny, 1) + '" r="' + fmt(coreR, 2) + '" fill="' + rpCur.bright + '"/>'
          + '<circle class="sqx-silk-bead-dim" cx="' + fmt(nx, 1) + '" cy="' + fmt(ny, 1) + '" r="1.2" fill="' + inkStroke + '" fill-opacity="' + (isDark ? '0.22' : '0.16') + '"/>'
          + '</g>';
      }

      strandsSvg += '<g class="sqx-silk-strand' + (isLit ? ' is-lit' : '') + '"'
        + ' data-strand-idx="' + si + '" data-role-key="' + sp.role + '"'
        + ' style="transform-origin:' + originX + 'px ' + originY + 'px;transform:' + tf + ';">'
        + '<g class="sqx-silk-vibe">'
        // Soft ambient aura path (visible when lit)
        + '<path class="sqx-silk-aura" d="' + pathD + '" fill="none" stroke="url(#' + uid + '-lit-' + si + ')" stroke-width="' + (compact ? '3.4' : '4.4') + '" stroke-linecap="round"/>'
        // Dormant hairline path
        + '<path class="sqx-silk-dormant" d="' + pathD + '" fill="none" stroke="url(#' + uid + '-dormant)" stroke-width="' + (compact ? '0.9' : '1.05') + '" stroke-linecap="round"/>'
        // Lit primary crisp strand path
        + '<path class="sqx-silk-lit" d="' + pathD + '" fill="none" stroke="url(#' + uid + '-lit-' + si + ')" stroke-width="' + (compact ? '1.45' : '1.75') + '" stroke-linecap="round"/>'
        // Traveling luminous pulse sweeping left-to-right on role activation (pure GPU vector, zero filter/blur)
        + '<path class="sqx-silk-pulse" d="' + pathD + '" fill="none" stroke="url(#' + uid + '-pulse-' + si + ')" stroke-width="' + (compact ? '1.8' : '2.15') + '" stroke-linecap="round" pathLength="100" stroke-dasharray="18 120" stroke-dashoffset="120"/>'
        + beadsSvg
        + '</g>'
        + '</g>';
    }

    var fieldOriginX = fmt(w * 0.78, 1);
    var fieldOriginY = fmt(cy, 1);
    var fieldTf = 'translateY(' + fmt(fieldTy, 1) + 'px) rotate(' + fmt(fieldRot, 2) + 'deg)';

    return '<svg class="sqx-viz-svg sqx-viz-silk-banner" data-silk-uid="' + uid + '" data-active-role="' + activeRole + '"'
      + ' data-compass-deg="' + compassRot + '" data-inner-deg="' + innerCompassRot + '"'
      + ' data-compact="' + (compact ? '1' : '0') + '" data-tier="' + tier + '" data-theme="' + (isDark ? 'dark' : 'light') + '"'
      + ' viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">'
      + defsSvg
      + '<rect class="sqx-silk-ambient-rect" x="0" y="0" width="' + w + '" height="' + h + '" fill="url(#' + uid + '-ambient)"/>'
      + compassSvg
      + ticksSvg
      + '<g class="sqx-silk-field" style="transform-origin:' + fieldOriginX + 'px ' + fieldOriginY + 'px;transform:' + fieldTf + ';">'
      + strandsSvg
      + '</g>'
      + '</svg>';
  }

  function syncSilkStringBannerRole(containerEl, nextRole) {
    if (!containerEl) return false;
    var svg = (containerEl.classList && containerEl.classList.contains('sqx-viz-silk-banner'))
      ? containerEl
      : (containerEl.querySelector ? containerEl.querySelector('.sqx-viz-silk-banner') : null);
    if (!svg) return false;

    var roleKey = normalizeSilkRole(nextRole);
    var prevRole = svg.getAttribute('data-active-role');
    if (prevRole === roleKey) return true;

    var prevIdx = SILK_ROLE_ORDER.indexOf(normalizeSilkRole(prevRole));
    if (prevIdx < 0) prevIdx = 0;
    var activeIdx = SILK_ROLE_ORDER.indexOf(roleKey);
    if (activeIdx < 0) activeIdx = 0;
    var compact = svg.getAttribute('data-compact') === '1';
    var isDark = svg.getAttribute('data-theme') === 'dark';

    var step = computeSilkRoleStep(prevIdx, activeIdx);
    var rawCompassDeg = svg.getAttribute('data-compass-deg');
    var rawInnerDeg = svg.getAttribute('data-inner-deg');
    var prevCompassDeg = (rawCompassDeg !== null && rawCompassDeg !== '' && Number.isFinite(Number(rawCompassDeg)))
      ? Number(rawCompassDeg)
      : (prevIdx * 90);
    var prevInnerDeg = (rawInnerDeg !== null && rawInnerDeg !== '' && Number.isFinite(Number(rawInnerDeg)))
      ? Number(rawInnerDeg)
      : (-prevIdx * 60);
    var nextCompassDeg = prevCompassDeg + step * 90;
    var nextInnerDeg = prevInnerDeg - step * 60;

    svg.setAttribute('data-active-role', roleKey);
    svg.setAttribute('data-compass-deg', String(nextCompassDeg));
    svg.setAttribute('data-inner-deg', String(nextInnerDeg));

    var rolePalettes = getSilkRolePalettes(isDark);
    var activeColor = rolePalettes[activeIdx].main;

    // Smoothly rotate & shift the 4-string harmonic field
    var fieldEl = svg.querySelector('.sqx-silk-field');
    if (fieldEl) {
      fieldEl.style.transform = 'translateY(' + fmt(SILK_FIELD_SHIFTS[activeIdx] * (compact ? 0.55 : 1.0), 1) + 'px) rotate(' + fmt(SILK_FIELD_ANGLES[activeIdx], 2) + 'deg)';
    }

    // Trigger subtle horological tuning pulse on compass wrap, then smoothly counter-rotate dual rings
    var compassWrap = svg.querySelector('.sqx-silk-compass-wrap');
    if (compassWrap) {
      compassWrap.classList.remove('is-tuning');
      void compassWrap.getBoundingClientRect();
      compassWrap.classList.add('is-tuning');
    }

    var compassEl = svg.querySelector('.sqx-silk-compass');
    if (compassEl) {
      compassEl.style.transform = 'rotate(' + nextCompassDeg + 'deg)';
      var dashedRing = compassEl.querySelector('.sqx-silk-compass-ring');
      if (dashedRing) dashedRing.setAttribute('stroke', activeColor);
      var needle = compassEl.querySelector('.sqx-silk-compass-needle');
      if (needle) needle.setAttribute('stroke', activeColor);
      var jewel = compassEl.querySelector('.sqx-silk-compass-dot');
      if (jewel) jewel.setAttribute('fill', activeColor);
    }
    var innerCompassEl = svg.querySelector('.sqx-silk-compass-inner');
    if (innerCompassEl) {
      innerCompassEl.style.transform = 'rotate(' + nextInnerDeg + 'deg)';
      var innerArc = innerCompassEl.querySelector('.sqx-silk-compass-arc');
      if (innerArc) innerArc.setAttribute('stroke', activeColor);
    }

    // Update ambient radial tint stop colors smoothly
    var uid = svg.getAttribute('data-silk-uid');
    if (uid) {
      var ambGrad = svg.querySelector('#' + uid + '-ambient');
      if (ambGrad) {
        var stops = ambGrad.querySelectorAll('stop');
        for (var k = 0; k < stops.length; k++) stops[k].setAttribute('stop-color', activeColor);
      }
    }

    // Reposition, tilt, light up the active strand and trigger harmonic pluck vibration + traveling pulse
    var strands = svg.querySelectorAll('.sqx-silk-strand');
    for (var i = 0; i < strands.length; i++) {
      var el = strands[i];
      var sIdx = Number(el.getAttribute('data-strand-idx'));
      var isLit = sIdx === activeIdx;
      var pose = getFourStrandPose(activeIdx, sIdx, compact);
      el.style.transform = 'translate(' + fmt(pose.tx, 1) + 'px, ' + fmt(pose.ty, 1) + 'px) rotate(' + fmt(pose.rot, 2) + 'deg)';
      el.classList.toggle('is-lit', isLit);
      el.classList.remove('is-plucking');
      if (isLit) {
        void el.getBoundingClientRect();
        el.classList.add('is-plucking');
      }
    }
    return true;
  }

  /* ==========================================================================
     8. 艾宾浩斯遗忘与间隔强化曲线 · renderEbbinghausCurveSvg
     ========================================================================== */

  function renderEbbinghausCurveSvg(stats) {
    var st = stats && typeof stats === 'object' ? stats : {};
    var uid = nextUid('ebb');

    var cInit = Math.max(0, Math.round(num(st.init, 0)));
    var cSolid = Math.max(0, Math.round(num(st.solid, 0)));
    var cFluent = Math.max(0, Math.round(num(st.fluent, 0)));
    var cMastered = Math.max(0, Math.round(num(st.mastered, 0)));
    var cDue = Math.max(0, Math.round(num(st.due, 0)));

    var explicitDark = st.theme != null && String(st.theme).trim().toLowerCase() === 'dark';

    // Theme-aware tokens (explicitDark guarantees legibility on dark atmospheric cards even in light mode)
    var inkMain = explicitDark ? '#F2EFE9' : 'var(--n-ink-1, #1d1d1f)';
    var inkSub = explicitDark ? 'rgba(242, 239, 233, 0.72)' : 'var(--n-ink-2, #424245)';
    var inkMute = explicitDark ? 'rgba(242, 239, 233, 0.48)' : 'var(--n-ink-4, #86868b)';
    var gridColor = explicitDark ? 'rgba(242, 239, 233, 0.09)' : 'var(--n-viz-grid, rgba(29, 29, 31, 0.08))';
    var baselineColor = explicitDark ? 'rgba(242, 239, 233, 0.30)' : 'var(--n-viz-wire, rgba(29, 29, 31, 0.24))';
    var pillBg = explicitDark ? 'rgba(26, 28, 36, 0.92)' : 'var(--n-viz-node-bg, rgba(255, 255, 255, 0.95))';
    var pillStroke = explicitDark ? 'rgba(242, 239, 233, 0.14)' : 'var(--n-hairline-strong, rgba(29, 29, 31, 0.12))';
    var nodeCoreStroke = explicitDark ? '#141519' : 'var(--n-viz-surface, #ffffff)';
    var goldColor = explicitDark ? '#D4B16A' : 'var(--n-gold, #A9823C)';
    var jadeColor = explicitDark ? '#34D399' : 'var(--n-ring-card, #139271)';
    var accentColor = explicitDark ? '#5AC8FA' : 'var(--n-accent, #0071e3)';
    var dueColor = explicitDark ? '#F3B652' : 'var(--n-amber, #b45309)';

    var plotLeft = 24;
    var plotRight = 324;
    var plotBottom = 73;

    // 4 well-spaced checkpoints with guaranteed vertical headroom below top legend (y=9) and above baseline (y=73)
    var checkpoints = [
      { key: 'init',     label: '初识', time: '12h', count: cInit,     x: 58,  y: 57,   color: goldColor },
      { key: 'solid',    label: '巩固', time: '3d',  count: cSolid,    x: 142, y: 49.5, color: accentColor },
      { key: 'fluent',   label: '熟练', time: '7d',  count: cFluent,   x: 226, y: 42,   color: jadeColor },
      { key: 'mastered', label: '牢记', time: '30d', count: cMastered, x: 304, y: 35.5, color: jadeColor }
    ];

    // Smooth decaying natural forgetting curve R(t) = e^(-t/S)
    var decayPath = 'M 24 25 C 34 48, 45 59, 58 63.5 C 84 68, 114 69.5, 142 70.2 C 176 71.1, 202 71.6, 226 71.9 C 258 72.2, 284 72.4, 324 72.6';

    // Smooth reinforced spaced-repetition retention envelope rising through the 4 checkpoints
    var reinforcedPath = 'M 24 61.5'
      + ' C 36 60.2, 46 58.6, 58 57'
      + ' C 86 53.5, 114 52.8, 142 49.5'
      + ' C 170 46.2, 198 45.2, 226 42'
      + ' C 252 39, 278 37.5, 304 35.5'
      + ' C 312 34.9, 318 34.5, 324 34.2';

    var areaPath = reinforcedPath + ' L ' + plotRight + ' ' + plotBottom + ' L ' + plotLeft + ' ' + plotBottom + ' Z';

    // Subtle horizontal guide grid
    var gridSvg = ''
      + '<line x1="' + plotLeft + '" y1="26" x2="' + plotRight + '" y2="26" stroke="' + gridColor + '" stroke-width="0.7" stroke-dasharray="2 3"/>'
      + '<line x1="' + plotLeft + '" y1="50" x2="' + plotRight + '" y2="50" stroke="' + gridColor + '" stroke-width="0.7" stroke-dasharray="2 3"/>'
      + '<line x1="' + plotLeft + '" y1="' + plotBottom + '" x2="' + plotRight + '" y2="' + plotBottom + '" stroke="' + gridColor + '" stroke-width="0.9"/>'
      + '<text class="sqx-viz-mono" x="20" y="28" text-anchor="end" font-size="6.4" fill="' + inkMute + '">100</text>'
      + '<text class="sqx-viz-mono" x="20" y="52" text-anchor="end" font-size="6.4" fill="' + inkMute + '">50</text>'
      + '<text class="sqx-viz-mono" x="20" y="74.5" text-anchor="end" font-size="6.4" fill="' + inkMute + '">0</text>';

    // Top compact legend strip (strictly within y: 5..13, leaving >= 4px clear air above highest count pill)
    var dueCaption = cDue > 0 ? ('待复习 ' + cDue) : '记忆曲线稳态';
    var legendSvg = ''
      + '<line x1="24" y1="9" x2="38" y2="9" stroke="' + baselineColor + '" stroke-width="1.2" stroke-dasharray="2.5 2"/>'
      + '<text x="42" y="9.4" dominant-baseline="central" font-size="7.0" font-weight="500" fill="' + inkMute + '">自然遗忘</text>'
      + '<line x1="82" y1="9" x2="96" y2="9" stroke="url(#' + uid + '-stroke)" stroke-width="1.8" stroke-linecap="round"/>'
      + '<text x="100" y="9.4" dominant-baseline="central" font-size="7.0" font-weight="600" fill="' + inkSub + '">间隔强化</text>'
      + '<text class="sqx-viz-mono" x="324" y="9.4" text-anchor="end" dominant-baseline="central" font-size="7.0" font-weight="600"'
      + ' fill="' + (cDue > 0 ? dueColor : inkMute) + '">' + esc(dueCaption) + '</text>';

    // Checkpoint nodes, vertical drop ticks, live count pills & 2-row bottom labels
    var nodesSvg = '';
    for (var ci = 0; ci < checkpoints.length; ci++) {
      var cp = checkpoints[ci];
      var active = cp.count > 0;
      var countStr = cp.count > 999 ? '999+' : String(cp.count);
      var pillW = Math.max(20, countStr.length * 5.6 + 10);
      var pillH = 11.5;
      var pillX = cp.x - pillW / 2;
      var pillY = cp.y - 18.5;

      nodesSvg += '<g>'
        + '<title>' + esc(cp.label + '（' + cp.time + '）：' + cp.count + ' 项') + '</title>'
        // Drop guideline to axis
        + '<line x1="' + fmt(cp.x, 1) + '" y1="' + fmt(cp.y + 4, 1) + '" x2="' + fmt(cp.x, 1) + '" y2="' + plotBottom + '"'
        + ' stroke="' + (active ? cp.color : gridColor) + '" stroke-opacity="' + (active ? '0.32' : '0.85') + '" stroke-width="0.8" stroke-dasharray="1.8 2"/>';

      // Node glow + dot (strict honest 0 state)
      if (active) {
        nodesSvg += '<circle cx="' + fmt(cp.x, 1) + '" cy="' + fmt(cp.y, 1) + '" r="6.4" fill="' + cp.color + '" fill-opacity="0.20"/>'
          + '<circle cx="' + fmt(cp.x, 1) + '" cy="' + fmt(cp.y, 1) + '" r="3.1" fill="' + cp.color + '" stroke="' + nodeCoreStroke + '" stroke-width="1.3"/>';
      } else {
        nodesSvg += '<circle cx="' + fmt(cp.x, 1) + '" cy="' + fmt(cp.y, 1) + '" r="2.6" fill="' + nodeCoreStroke + '" stroke="' + baselineColor + '" stroke-width="1.15"/>';
      }

      // Live count pill cleanly above node
      nodesSvg += '<rect x="' + fmt(pillX, 1) + '" y="' + fmt(pillY, 1) + '" width="' + fmt(pillW, 1) + '" height="' + pillH + '" rx="5.75"'
        + ' fill="' + pillBg + '" stroke="' + (active ? cp.color : pillStroke) + '" stroke-opacity="' + (active ? '0.45' : '0.85') + '" stroke-width="0.75"/>'
        + '<text class="sqx-viz-mono" x="' + fmt(cp.x, 1) + '" y="' + fmt(pillY + pillH / 2 + 0.3, 1) + '"'
        + ' text-anchor="middle" dominant-baseline="central" font-size="7.2" font-weight="' + (active ? '700' : '500') + '"'
        + ' fill="' + (active ? inkMain : inkMute) + '">' + esc(countStr) + '</text>';

      // Bottom stage name & interval label
      nodesSvg += '<text x="' + fmt(cp.x, 1) + '" y="82.5" text-anchor="middle" dominant-baseline="central"'
        + ' font-size="7.4" font-weight="' + (active ? '600' : '500') + '" fill="' + (active ? inkSub : inkMute) + '">' + esc(cp.label) + '</text>'
        + '<text class="sqx-viz-mono" x="' + fmt(cp.x, 1) + '" y="91.5" text-anchor="middle" dominant-baseline="central"'
        + ' font-size="6.4" font-weight="500" fill="' + inkMute + '">' + esc(cp.time) + '</text>'
        + '</g>';
    }

    var ariaText = '艾宾浩斯记忆曲线：初识 ' + cInit + '，巩固 ' + cSolid + '，熟练 ' + cFluent + '，牢记 ' + cMastered + (cDue > 0 ? ('，待复习 ' + cDue) : '');

    return '<svg class="sqx-viz-svg sqx-viz-svg--fluid sqx-viz-ebbinghaus" viewBox="0 0 340 96" width="100%"'
      + ' role="img" aria-label="' + esc(ariaText) + '" xmlns="http://www.w3.org/2000/svg">'
      + '<defs>'
      + '<linearGradient id="' + uid + '-stroke" x1="0" y1="0" x2="1" y2="0">'
      + '<stop offset="0%" stop-color="' + goldColor + '"/>'
      + '<stop offset="52%" stop-color="' + accentColor + '"/>'
      + '<stop offset="100%" stop-color="' + jadeColor + '"/>'
      + '</linearGradient>'
      + '<linearGradient id="' + uid + '-area" x1="0" y1="0" x2="0" y2="1">'
      + '<stop offset="0%" stop-color="' + jadeColor + '" stop-opacity="' + (explicitDark ? '0.20' : '0.16') + '"/>'
      + '<stop offset="65%" stop-color="' + goldColor + '" stop-opacity="' + (explicitDark ? '0.07' : '0.06') + '"/>'
      + '<stop offset="100%" stop-color="' + goldColor + '" stop-opacity="0"/>'
      + '</linearGradient>'
      + '</defs>'
      + legendSvg
      + gridSvg
      // Area gradient fill under reinforced retention curve
      + '<path d="' + areaPath + '" fill="url(#' + uid + '-area)"/>'
      // Smooth decaying dashed baseline curve
      + '<path d="' + decayPath + '" fill="none" stroke="' + baselineColor + '" stroke-width="1.15" stroke-dasharray="3 2.5" stroke-linecap="round"/>'
      // Reinforced spaced-repetition memory curve
      + '<path d="' + reinforcedPath + '" fill="none" stroke="url(#' + uid + '-stroke)" stroke-width="1.9" stroke-linecap="round"/>'
      + nodesSvg
      + '</svg>';
  }

  var api = {
    version: '2.2.0',
    renderActivityRings: renderActivityRings,
    renderProgressRings: renderActivityRings,
    renderArchTopology: renderArchTopology,
    renderRooflineSvg: renderRooflineSvg,
    renderMasteryRadar: renderMasteryRadar,
    renderHeatmap7d: renderHeatmap7d,
    renderMaskHeatmap: renderMaskHeatmap,
    renderSilkStringBanner: renderSilkStringBanner,
    syncSilkStringBannerRole: syncSilkStringBannerRole,
    renderEbbinghausCurveSvg: renderEbbinghausCurveSvg
  };

  global.SQX_VIZ = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
