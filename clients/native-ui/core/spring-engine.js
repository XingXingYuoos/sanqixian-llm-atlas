/* ============================================================================
   三七弦 · 物理弹簧与原生手势引擎 (spring-engine.js) v2.2 Editorial Craft
   契约：window.SQX_SPRING
   提供：
     - createSpring({ value, stiffness, damping, mass, onUpdate, onRest })
     - attachSwipeCard(el, { onDrag, onCommit, onCancel, onTap })
     - attachSnapSheet(sheetEl, handleEl, { detents, initial, onChange })
     - attachRulerScrubber(el, { values, index, onChange })
     - attachSlidingIndicator(containerEl, itemSelector, indicatorClass)
     - attachVerticalScrub(containerEl, itemSelector, options)
     - attachGlidingPill(containerEl, itemSelector, activeClass, opts)
     - attachCardSwipePhysics(cardEl, { thresholdX, thresholdY, onProgress, onCommit, enabled })
   ============================================================================ */
(function (global) {
  'use strict';

  var REST_EPS = 1e-3;
  var MAX_DT = 0.032;

  var raf = typeof global.requestAnimationFrame === 'function'
    ? function (cb) { return global.requestAnimationFrame(cb); }
    : function (cb) { return setTimeout(function () { cb(nowMs()); }, 16); };

  var caf = typeof global.cancelAnimationFrame === 'function'
    ? function (id) { return global.cancelAnimationFrame(id); }
    : function (id) { return clearTimeout(id); };

  function nowMs() {
    if (typeof global.performance !== 'undefined' && typeof global.performance.now === 'function') {
      return global.performance.now();
    }
    return Date.now();
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function rubberBand(overshoot, limit) {
    var d = Math.abs(overshoot);
    var c = limit || 90;
    return (d * c) / (d + c * 2.15);
  }

  function callHaptic(name) {
    try {
      if (global.SQX_HAPTICS && typeof global.SQX_HAPTICS[name] === 'function') {
        global.SQX_HAPTICS[name]();
      }
    } catch (_err) {
      // Haptics are strictly non-fatal.
    }
  }

  function safeSetPointerCapture(el, pointerId) {
    try {
      if (el && typeof el.setPointerCapture === 'function') {
        el.setPointerCapture(pointerId);
      }
    } catch (_err) {
      // Synthetic pointer events may not have active capture slots.
    }
  }

  function safeReleasePointerCapture(el, pointerId) {
    try {
      if (el && typeof el.releasePointerCapture === 'function') {
        el.releasePointerCapture(pointerId);
      }
    } catch (_err) {
      // Ignore if already released.
    }
  }

  /**
   * Real damped harmonic oscillator stepped via requestAnimationFrame.
   * Uses 2-substep semi-implicit Euler with clamped dt <= 0.032s.
   */
  function createSpring(options) {
    var opts = options || {};
    var x = Number.isFinite(opts.value) ? opts.value : 0;
    var target = x;
    var v = 0;
    var stiffness = Number.isFinite(opts.stiffness) && opts.stiffness > 0 ? opts.stiffness : 260;
    var damping = Number.isFinite(opts.damping) && opts.damping > 0 ? opts.damping : 26;
    var mass = Number.isFinite(opts.mass) && opts.mass > 0 ? opts.mass : 1;
    var onUpdate = typeof opts.onUpdate === 'function' ? opts.onUpdate : null;
    var onRest = typeof opts.onRest === 'function' ? opts.onRest : null;

    var rafId = null;
    var lastTime = 0;
    var running = false;

    function isAtRest() {
      return Math.abs(target - x) < REST_EPS && Math.abs(v) < REST_EPS;
    }

    function step(ts) {
      if (!running) return;
      var t = typeof ts === 'number' ? ts : nowMs();
      var rawDt = lastTime ? (t - lastTime) / 1000 : 1 / 60;
      lastTime = t;
      var dt = clamp(rawDt > 0 ? rawDt : 1 / 60, 0.001, MAX_DT);

      // 2-substep semi-implicit Euler for unconditional high-stiffness stability.
      var subDt = dt * 0.5;
      for (var i = 0; i < 2; i++) {
        var force = -stiffness * (x - target) - damping * v;
        var accel = force / mass;
        v += accel * subDt;
        x += v * subDt;
      }

      if (isAtRest()) {
        x = target;
        v = 0;
        running = false;
        rafId = null;
        if (onUpdate) onUpdate(x);
        if (onRest) onRest(x);
        return;
      }

      if (onUpdate) onUpdate(x);
      if (running) {
        rafId = raf(step);
      }
    }

    function ensureRunning() {
      if (running) return;
      running = true;
      lastTime = nowMs();
      rafId = raf(step);
    }

    function stop() {
      if (rafId !== null) {
        caf(rafId);
        rafId = null;
      }
      running = false;
      v = 0;
    }

    function setTarget(nextVal) {
      if (!Number.isFinite(nextVal)) return;
      target = nextVal;
      if (isAtRest()) {
        x = target;
        v = 0;
        stop();
        if (onUpdate) onUpdate(x);
        if (onRest) onRest(x);
        return;
      }
      ensureRunning();
    }

    function impulse(vel) {
      if (!Number.isFinite(vel)) return;
      v += vel;
      if (!isAtRest()) {
        ensureRunning();
      }
    }

    function jump(nextVal) {
      if (!Number.isFinite(nextVal)) return;
      stop();
      x = nextVal;
      target = nextVal;
      v = 0;
      if (onUpdate) onUpdate(x);
    }

    function get() {
      return x;
    }

    return {
      setTarget: setTarget,
      impulse: impulse,
      jump: jump,
      get: get,
      stop: stop
    };
  }

  /**
   * Pointer-driven physics swipe card (mouse drag + touch swipe parity).
   */
  function attachSwipeCard(el, callbacks) {
    if (!el) {
      return function noop() {};
    }
    var cb = callbacks || {};
    var onDrag = typeof cb.onDrag === 'function' ? cb.onDrag : null;
    var onCommit = typeof cb.onCommit === 'function' ? cb.onCommit : null;
    var onCancel = typeof cb.onCancel === 'function' ? cb.onCancel : null;
    var onTap = typeof cb.onTap === 'function' ? cb.onTap : null;

    var prevTouchAction = el.style ? el.style.touchAction : '';
    if (el.style) {
      el.style.touchAction = 'pan-y';
    }

    var activePointerId = null;
    var isTracking = false;
    var isDragging = false;
    var isCommitting = false;
    var startedOnInteractive = false;
    var suppressNextClick = false;
    var suppressClickUntil = 0;
    var destroyed = false;

    var startX = 0;
    var startY = 0;
    var downClientX = 0;
    var downClientY = 0;
    var startTime = 0;
    var curX = 0;
    var curY = 0;
    var maxDist = 0;
    var samples = [];

    var springX = null;
    var springY = null;

    function stopSprings() {
      if (springX) { springX.stop(); springX = null; }
      if (springY) { springY.stop(); springY = null; }
    }

    function computeProgress(dx) {
      return clamp(dx / 115, -1, 1);
    }

    function applyDragState(dx, dy, applyDefaultTransform) {
      curX = dx;
      curY = dy;
      var prog = computeProgress(dx);
      if (applyDefaultTransform && el.style) {
        var rot = dx * 0.045;
        el.style.transform = 'translate3d(' + dx.toFixed(2) + 'px, ' + dy.toFixed(2) + 'px, 0) rotate(' + rot.toFixed(2) + 'deg)';
      }
      if (onDrag) {
        onDrag(dx, dy, prog);
      }
    }

    function pushSample(x, y, t) {
      samples.push({ x: x, y: y, t: t });
      var cutoff = t - 90;
      while (samples.length > 2 && samples[0].t < cutoff) {
        samples.shift();
      }
    }

    function computeVelocity() {
      if (samples.length < 2) return { vx: 0, vy: 0 };
      var newest = samples[samples.length - 1];
      var oldest = samples[0];
      var dt = newest.t - oldest.t;
      if (dt < 4) return { vx: 0, vy: 0 };
      return {
        vx: (newest.x - oldest.x) / dt,
        vy: (newest.y - oldest.y) / dt
      };
    }

    function isInteractiveChild(target) {
      if (!target || target === el || typeof target.closest !== 'function') return false;
      var found = target.closest('button, a, input, textarea, select, [data-no-swipe]');
      return Boolean(found && found !== el);
    }

    function isHardNoSwipeChild(target) {
      if (!target || target === el || typeof target.closest !== 'function') return false;
      var found = target.closest('input, textarea, select, [data-no-swipe]');
      return Boolean(found && found !== el);
    }

    function onClickCapture(e) {
      if (!suppressNextClick) return;
      suppressNextClick = false;
      if (nowMs() <= suppressClickUntil) {
        e.preventDefault();
        e.stopPropagation();
        if (typeof e.stopImmediatePropagation === 'function') {
          e.stopImmediatePropagation();
        }
      }
    }

    function onPointerDown(e) {
      if (destroyed || isCommitting) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (activePointerId !== null) return;
      if (isHardNoSwipeChild(e.target)) return;

      suppressNextClick = false;
      if (Math.abs(curX) > 0.5 || Math.abs(curY) > 0.5) {
        stopSprings();
      }
      activePointerId = e.pointerId;
      isTracking = true;
      isDragging = false;
      startedOnInteractive = isInteractiveChild(e.target);
      downClientX = e.clientX;
      downClientY = e.clientY;
      startX = e.clientX - curX;
      startY = e.clientY - curY;
      startTime = nowMs();
      maxDist = 0;
      samples = [{ x: e.clientX, y: e.clientY, t: startTime }];
    }

    function onPointerMove(e) {
      if (destroyed || !isTracking || e.pointerId !== activePointerId) return;
      var t = nowMs();
      var rawDx = e.clientX - downClientX;
      var rawDy = e.clientY - downClientY;
      var travel = Math.hypot(rawDx, rawDy);
      if (travel > maxDist) maxDist = travel;
      pushSample(e.clientX, e.clientY, t);

      if (!isDragging) {
        var hasHorizontalIntent = Math.abs(rawDx) > 8 && Math.abs(rawDx) > Math.abs(rawDy) * 1.15;
        if (!hasHorizontalIntent) {
          return;
        }
        stopSprings();
        isDragging = true;
        suppressNextClick = true;
        suppressClickUntil = t + 480;
        if (el.style) {
          el.style.willChange = 'transform';
        }
        safeSetPointerCapture(el, e.pointerId);
      }

      var dx = e.clientX - startX;
      var dy = (e.clientY - startY) * 0.72;
      applyDragState(dx, dy, true);
    }

    function springBack(vxMs, vyMs) {
      stopSprings();
      var startDx = curX;
      var startDy = curY;

      if (Math.abs(startDx) < 0.5 && Math.abs(startDy) < 0.5) {
        curX = 0;
        curY = 0;
        if (el.style) {
          el.style.transform = '';
          el.style.willChange = '';
        }
        if (onDrag) onDrag(0, 0, 0);
        return;
      }

      var restedX = false;
      var restedY = false;

      function syncBack() {
        applyDragState(curX, curY, true);
      }

      function checkDone() {
        if (restedX && restedY && !destroyed) {
          curX = 0;
          curY = 0;
          if (el.style) {
            el.style.transform = '';
            el.style.willChange = '';
          }
          if (onDrag) onDrag(0, 0, 0);
        }
      }

      springX = createSpring({
        value: startDx,
        stiffness: 290,
        damping: 26,
        mass: 1,
        onUpdate: function (val) {
          curX = val;
          syncBack();
        },
        onRest: function () {
          restedX = true;
          checkDone();
        }
      });
      springY = createSpring({
        value: startDy,
        stiffness: 290,
        damping: 26,
        mass: 1,
        onUpdate: function (val) {
          curY = val;
          syncBack();
        },
        onRest: function () {
          restedY = true;
          checkDone();
        }
      });

      springX.impulse(clamp(vxMs * 1000, -1800, 1800));
      springY.impulse(clamp(vyMs * 1000, -1200, 1200));
      springX.setTarget(0);
      springY.setTarget(0);
    }

    function flyOut(dir, vxMs, vyMs) {
      stopSprings();
      isCommitting = true;
      var sign = dir === 'right' ? 1 : -1;
      var cardW = (el.offsetWidth || 340);
      var vw = (global.innerWidth || 440);
      var exitThreshold = Math.max(cardW * 1.15, vw * 0.72, 340);
      var flyTargetX = sign * (exitThreshold + 140);
      var flyTargetY = curY + clamp(vyMs * 180, -110, 110);
      var committed = false;

      function finishCommit() {
        if (committed || destroyed) return;
        committed = true;
        stopSprings();
        if (el.style) {
          el.style.willChange = '';
        }
        if (onCommit) {
          onCommit(dir);
        }
      }

      springX = createSpring({
        value: curX,
        stiffness: 350,
        damping: 30,
        mass: 1,
        onUpdate: function (val) {
          curX = val;
          applyDragState(curX, curY, true);
          if (Math.abs(curX) >= exitThreshold) {
            finishCommit();
          }
        },
        onRest: finishCommit
      });

      springY = createSpring({
        value: curY,
        stiffness: 220,
        damping: 26,
        mass: 1,
        onUpdate: function (val) {
          curY = val;
        }
      });

      var launchVel = sign * Math.max(Math.abs(vxMs * 1000), 950);
      springX.impulse(clamp(launchVel, -2800, 2800));
      springY.impulse(clamp(vyMs * 800, -1000, 1000));
      springX.setTarget(flyTargetX);
      springY.setTarget(flyTargetY);
    }

    function finishPointer(e, cancelled) {
      if (destroyed || !isTracking || e.pointerId !== activePointerId) return;
      var wasDragging = isDragging;
      isTracking = false;
      isDragging = false;
      activePointerId = null;

      var t = nowMs();
      var duration = t - startTime;
      pushSample(e.clientX, e.clientY, t);

      if (!wasDragging) {
        var travel = Math.hypot(e.clientX - downClientX, e.clientY - downClientY);
        if (!cancelled && maxDist < 8 && travel < 8 && duration < 300) {
          if (!startedOnInteractive && onTap) {
            onTap();
          }
        }
        return;
      }

      safeReleasePointerCapture(el, e.pointerId);
      suppressNextClick = true;
      suppressClickUntil = t + 400;

      var vel = computeVelocity();

      if (cancelled) {
        springBack(0, 0);
        if (onCancel) onCancel();
        return;
      }

      if (curX > 92 || (vel.vx > 0.55 && curX > -16)) {
        flyOut('right', vel.vx, vel.vy);
        return;
      }
      if (curX < -92 || (vel.vx < -0.55 && curX < 16)) {
        flyOut('left', vel.vx, vel.vy);
        return;
      }

      springBack(vel.vx, vel.vy);
      if (onCancel) onCancel();
    }

    function onPointerUp(e) { finishPointer(e, false); }
    function onPointerCancel(e) { finishPointer(e, true); }
    function onDragStart(e) { e.preventDefault(); }

    el.addEventListener('click', onClickCapture, true);
    el.addEventListener('pointerdown', onPointerDown);
    el.addEventListener('pointermove', onPointerMove);
    el.addEventListener('pointerup', onPointerUp);
    el.addEventListener('pointercancel', onPointerCancel);
    el.addEventListener('dragstart', onDragStart);
    if (typeof global.addEventListener === 'function') {
      global.addEventListener('pointerup', onPointerUp);
      global.addEventListener('pointercancel', onPointerCancel);
    }

    return function destroy() {
      destroyed = true;
      stopSprings();
      el.removeEventListener('click', onClickCapture, true);
      el.removeEventListener('pointerdown', onPointerDown);
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerup', onPointerUp);
      el.removeEventListener('pointercancel', onPointerCancel);
      el.removeEventListener('dragstart', onDragStart);
      if (typeof global.removeEventListener === 'function') {
        global.removeEventListener('pointerup', onPointerUp);
        global.removeEventListener('pointercancel', onPointerCancel);
      }
      if (el.style) {
        el.style.touchAction = prevTouchAction;
        el.style.willChange = '';
      }
    };
  }

  /**
   * 3-detent vertical bottom snap sheet with velocity-projected snapping
   * and rubber-band resistance beyond min/max detents.
   */
  function attachSnapSheet(sheetEl, handleEl, options) {
    if (!sheetEl) {
      return {
        snapTo: function () {},
        destroy: function () {}
      };
    }

    var opts = options || {};
    var rawDetents = Array.isArray(opts.detents) && opts.detents.length ? opts.detents : [0.22, 0.56, 0.88];
    var detents = rawDetents.map(function (d) { return clamp(Number(d) || 0.22, 0.08, 0.98); }).sort(function (a, b) { return a - b; });
    var onChange = typeof opts.onChange === 'function' ? opts.onChange : null;
    var onProgress = typeof opts.onProgress === 'function' ? opts.onProgress : null;
    var dragTarget = handleEl || sheetEl;

    var currentIdx = clamp(Number.isInteger(opts.initial) ? opts.initial : 0, 0, detents.length - 1);
    var destroyed = false;
    var activePointerId = null;
    var isDragging = false;
    var startClientY = 0;
    var startTranslateY = 0;
    var curTranslateY = 0;
    var startTime = 0;
    var maxDist = 0;
    var samples = [];

    var prevTouchAction = dragTarget.style ? dragTarget.style.touchAction : '';
    if (dragTarget.style) {
      dragTarget.style.touchAction = 'none';
    }

    function getMetrics() {
      var parent = sheetEl.offsetParent || sheetEl.parentElement;
      var ph = parent && parent !== global.document.body && parent !== global.document.documentElement
        ? parent.clientHeight : 0;
      var containerH = ph > 120 ? ph : (global.innerHeight || 800);
      var rectH = typeof sheetEl.getBoundingClientRect === 'function'
        ? sheetEl.getBoundingClientRect().height : 0;
      var maxDetent = detents[detents.length - 1] || 0.88;
      var sheetH = (sheetEl.offsetHeight || rectH) > 80 ? (sheetEl.offsetHeight || rectH) : containerH * maxDetent;
      var ys = detents.map(function (frac) {
        return Math.max(0, sheetH - frac * containerH);
      });
      return {
        containerH: containerH,
        sheetH: sheetH,
        ys: ys,
        minY: ys[ys.length - 1],
        maxY: ys[0]
      };
    }

    function renderTranslateY(y, metrics) {
      curTranslateY = y;
      var m = metrics || getMetrics();
      var span = Math.max(1, m.maxY - m.minY);
      var progress = clamp((m.maxY - y) / span, 0, 1);
      if (sheetEl.style) {
        sheetEl.style.transform = 'translate3d(0, ' + y.toFixed(2) + 'px, 0)';
        sheetEl.style.setProperty('--sheet-progress', progress.toFixed(3));
      }
      if (onProgress) {
        onProgress(progress);
      }
    }

    var sheetSpring = createSpring({
      value: 0,
      stiffness: 300,
      damping: 32,
      mass: 1,
      onUpdate: function (val) {
        if (!destroyed) renderTranslateY(val);
      },
      onRest: function () {
        if (!destroyed && sheetEl.style) {
          sheetEl.style.willChange = '';
        }
      }
    });

    function setDetentImmediate(idx) {
      var m = getMetrics();
      currentIdx = clamp(idx, 0, detents.length - 1);
      if (sheetEl.dataset) {
        sheetEl.dataset.detent = String(currentIdx);
      }
      sheetSpring.jump(m.ys[currentIdx]);
    }

    var initFrame = null;

    function snapTo(idx, extra) {
      if (destroyed) return;
      if (initFrame !== null) {
        caf(initFrame);
        initFrame = null;
      }
      var m = getMetrics();
      var nextIdx = clamp(Math.round(idx), 0, detents.length - 1);
      var changed = nextIdx !== currentIdx;
      currentIdx = nextIdx;
      if (sheetEl.dataset) {
        sheetEl.dataset.detent = String(currentIdx);
      }
      if (sheetEl.style) {
        sheetEl.style.willChange = 'transform';
      }
      if (extra && Number.isFinite(extra.velocity)) {
        sheetSpring.impulse(clamp(extra.velocity, -2400, 2400));
      }
      sheetSpring.setTarget(m.ys[currentIdx]);
      if (changed) {
        if (extra && extra.interactive) callHaptic('tick');
        if (onChange) onChange(currentIdx);
      }
    }

    function pushSample(y, t) {
      samples.push({ y: y, t: t });
      var cutoff = t - 90;
      while (samples.length > 2 && samples[0].t < cutoff) {
        samples.shift();
      }
    }

    function computeVy() {
      if (samples.length < 2) return 0;
      var newest = samples[samples.length - 1];
      var oldest = samples[0];
      var dt = newest.t - oldest.t;
      return dt >= 4 ? (newest.y - oldest.y) / dt : 0;
    }

    function onPointerDown(e) {
      if (destroyed) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (activePointerId !== null) return;

      if (initFrame !== null) {
        caf(initFrame);
        initFrame = null;
      }
      sheetSpring.stop();
      activePointerId = e.pointerId;
      isDragging = true;
      startClientY = e.clientY;
      startTranslateY = curTranslateY;
      startTime = nowMs();
      maxDist = 0;
      samples = [{ y: e.clientY, t: startTime }];

      if (sheetEl.style) {
        sheetEl.style.willChange = 'transform';
      }
      safeSetPointerCapture(dragTarget, e.pointerId);
    }

    function onPointerMove(e) {
      if (destroyed || !isDragging || e.pointerId !== activePointerId) return;
      var t = nowMs();
      var dy = e.clientY - startClientY;
      if (Math.abs(dy) > maxDist) maxDist = Math.abs(dy);
      pushSample(e.clientY, t);

      var m = getMetrics();
      var nextY = startTranslateY + dy;
      if (nextY < m.minY) {
        nextY = m.minY - rubberBand(m.minY - nextY, 85);
      } else if (nextY > m.maxY) {
        nextY = m.maxY + rubberBand(nextY - m.maxY, 85);
      }
      sheetSpring.jump(nextY);
      renderTranslateY(nextY, m);
    }

    function finishDrag(e, cancelled) {
      if (destroyed || !isDragging || e.pointerId !== activePointerId) return;
      safeReleasePointerCapture(dragTarget, e.pointerId);
      isDragging = false;
      activePointerId = null;

      var t = nowMs();
      var duration = t - startTime;
      pushSample(e.clientY, t);
      var vy = cancelled ? 0 : computeVy();

      if (!cancelled && maxDist < 6 && duration < 260) {
        var nextCycle = (currentIdx + 1) % detents.length;
        snapTo(nextCycle, { interactive: true });
        return;
      }

      var m = getMetrics();
      var projectedY = curTranslateY + vy * 180;
      var bestIdx = currentIdx;
      var bestDist = Infinity;
      for (var i = 0; i < m.ys.length; i++) {
        var d = Math.abs(m.ys[i] - projectedY);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      snapTo(bestIdx, { velocity: vy * 1000, interactive: true });
    }

    function onPointerUp(e) { finishDrag(e, false); }
    function onPointerCancel(e) { finishDrag(e, true); }
    function onResize() {
      if (!destroyed && !isDragging) {
        setDetentImmediate(currentIdx);
      }
    }

    dragTarget.addEventListener('pointerdown', onPointerDown);
    dragTarget.addEventListener('pointermove', onPointerMove);
    dragTarget.addEventListener('pointerup', onPointerUp);
    dragTarget.addEventListener('pointercancel', onPointerCancel);
    if (typeof global.addEventListener === 'function') {
      global.addEventListener('resize', onResize);
    }

    // Initial position + post-layout alignment frame.
    setDetentImmediate(currentIdx);
    initFrame = raf(function () {
      initFrame = null;
      if (!destroyed && !isDragging) {
        setDetentImmediate(currentIdx);
      }
    });

    function destroy() {
      destroyed = true;
      if (initFrame !== null) {
        caf(initFrame);
        initFrame = null;
      }
      sheetSpring.stop();
      dragTarget.removeEventListener('pointerdown', onPointerDown);
      dragTarget.removeEventListener('pointermove', onPointerMove);
      dragTarget.removeEventListener('pointerup', onPointerUp);
      dragTarget.removeEventListener('pointercancel', onPointerCancel);
      if (typeof global.removeEventListener === 'function') {
        global.removeEventListener('resize', onResize);
      }
      if (dragTarget.style) {
        dragTarget.style.touchAction = prevTouchAction;
      }
    }

    return {
      snapTo: function (idx) { snapTo(idx, { interactive: false }); },
      destroy: destroy
    };
  }

  /**
   * Horizontal pointer-drag tactile ruler scrubber (~34px per step),
   * inertial settle, click-to-jump, and Left/Right arrow keyboard control.
   */
  function attachRulerScrubber(el, options) {
    if (!el) {
      return {
        setIndex: function () {},
        destroy: function () {}
      };
    }

    var opts = options || {};
    var values = Array.isArray(opts.values) && opts.values.length ? opts.values.slice() : [0, 1];
    var maxIdx = Math.max(0, values.length - 1);
    var STEP_PX = Number.isFinite(opts.stepPx) && opts.stepPx > 8 ? opts.stepPx : 34;
    var onChange = typeof opts.onChange === 'function' ? opts.onChange : null;
    var onDragState = typeof opts.onDragState === 'function' ? opts.onDragState : null;

    var curIdx = clamp(Number.isInteger(opts.index) ? opts.index : 0, 0, maxIdx);
    var curPos = curIdx;
    var destroyed = false;
    var activePointerId = null;
    var isDragging = false;
    var dragStateActive = false;
    var startX = 0;
    var startPos = 0;
    var startTime = 0;
    var maxDist = 0;
    var samples = [];
    var suppressChange = false;

    var prevTouchAction = el.style ? el.style.touchAction : '';
    if (el.style) {
      el.style.touchAction = 'pan-y';
    }
    if (typeof el.setAttribute === 'function') {
      if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
      if (!el.hasAttribute('role')) el.setAttribute('role', 'slider');
      el.setAttribute('aria-valuemin', '0');
      el.setAttribute('aria-valuemax', String(maxIdx));
    }

    function syncVisual(pos) {
      curPos = pos;
      var pct = maxIdx > 0 ? clamp(pos / maxIdx, 0, 1) : 0;
      if (el.style) {
        el.style.setProperty('--sqx-ruler-pos', pos.toFixed(3));
        el.style.setProperty('--sqx-ruler-pct', (pct * 100).toFixed(2) + '%');
        el.style.setProperty('--sqx-ruler-offset', (-pos * STEP_PX).toFixed(2) + 'px');
      }
      var nearest = clamp(Math.round(pos), 0, maxIdx);
      if (el.dataset) {
        el.dataset.index = String(nearest);
      }
      if (typeof el.setAttribute === 'function') {
        el.setAttribute('aria-valuenow', String(nearest));
        if (values[nearest] !== undefined) {
          el.setAttribute('aria-valuetext', String(values[nearest]));
        }
      }
      if (nearest !== curIdx) {
        curIdx = nearest;
        if (!suppressChange) {
          callHaptic('tick');
          if (onChange) onChange(curIdx, values[curIdx]);
        }
      }
    }

    function emitDragState(active) {
      if (!onDragState) return;
      onDragState(Boolean(active), curIdx, values[curIdx], curPos);
    }

    var rulerSpring = createSpring({
      value: curIdx,
      stiffness: 320,
      damping: 30,
      mass: 1,
      onUpdate: function (val) {
        if (!destroyed) {
          syncVisual(val);
          if (dragStateActive) {
            emitDragState(true);
          }
        }
      },
      onRest: function () {
        if (!destroyed && !isDragging && dragStateActive) {
          dragStateActive = false;
          emitDragState(false);
        }
      }
    });

    function setIndex(idx) {
      if (destroyed) return;
      var next = clamp(Math.round(Number(idx) || 0), 0, maxIdx);
      suppressChange = true;
      curIdx = next;
      rulerSpring.jump(next);
      syncVisual(next);
      suppressChange = false;
    }

    function pushSample(x, t) {
      samples.push({ x: x, t: t });
      var cutoff = t - 90;
      while (samples.length > 2 && samples[0].t < cutoff) {
        samples.shift();
      }
    }

    function computeVx() {
      if (samples.length < 2) return 0;
      var newest = samples[samples.length - 1];
      var oldest = samples[0];
      var dt = newest.t - oldest.t;
      return dt >= 4 ? (newest.x - oldest.x) / dt : 0;
    }

    function onPointerDown(e) {
      if (destroyed) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (activePointerId !== null) return;

      rulerSpring.stop();
      activePointerId = e.pointerId;
      isDragging = true;
      dragStateActive = true;
      startX = e.clientX;
      startPos = curPos;
      startTime = nowMs();
      maxDist = 0;
      samples = [{ x: e.clientX, t: startTime }];
      safeSetPointerCapture(el, e.pointerId);
      emitDragState(true);
    }

    function onPointerMove(e) {
      if (destroyed || !isDragging || e.pointerId !== activePointerId) return;
      var t = nowMs();
      var dx = e.clientX - startX;
      if (Math.abs(dx) > maxDist) maxDist = Math.abs(dx);
      pushSample(e.clientX, t);

      var rawPos = startPos + dx / STEP_PX;
      var clampedPos = rawPos;
      if (rawPos < 0) {
        clampedPos = -rubberBand(-rawPos, 1.4);
      } else if (rawPos > maxIdx) {
        clampedPos = maxIdx + rubberBand(rawPos - maxIdx, 1.4);
      }
      rulerSpring.jump(clampedPos);
      syncVisual(clampedPos);
      emitDragState(true);
    }

    function finishScrub(e, cancelled) {
      if (destroyed || !isDragging || e.pointerId !== activePointerId) return;
      safeReleasePointerCapture(el, e.pointerId);
      isDragging = false;
      activePointerId = null;

      var t = nowMs();
      var duration = t - startTime;
      pushSample(e.clientX, t);

      if (cancelled) {
        rulerSpring.setTarget(clamp(Math.round(curPos), 0, maxIdx));
        return;
      }

      // Click-to-jump on clean tap.
      if (maxDist < 6 && duration < 260) {
        var jumpIdx = curIdx;
        var tickNode = e.target && typeof e.target.closest === 'function'
          ? e.target.closest('[data-idx], [data-index], [data-step]') : null;
        if (tickNode) {
          var rawAttr = tickNode.getAttribute('data-idx')
            || tickNode.getAttribute('data-index')
            || tickNode.getAttribute('data-step');
          var parsed = parseInt(rawAttr, 10);
          if (Number.isFinite(parsed)) {
            jumpIdx = clamp(parsed, 0, maxIdx);
          }
        } else if (typeof el.getBoundingClientRect === 'function') {
          var rect = el.getBoundingClientRect();
          if (rect.width > 0) {
            var ratio = clamp((e.clientX - rect.left) / rect.width, 0, 1);
            jumpIdx = clamp(Math.round(ratio * maxIdx), 0, maxIdx);
          }
        }
        rulerSpring.setTarget(jumpIdx);
        return;
      }

      // Inertial settle along release velocity.
      var vx = computeVx(); // px/ms
      var projectedPos = curPos + (vx * 140) / STEP_PX;
      var targetIdx = clamp(Math.round(projectedPos), 0, maxIdx);
      rulerSpring.impulse(clamp((vx * 1000) / STEP_PX, -28, 28));
      rulerSpring.setTarget(targetIdx);
    }

    function onPointerUp(e) { finishScrub(e, false); }
    function onPointerCancel(e) { finishScrub(e, true); }

    function onKeyDown(e) {
      if (destroyed) return;
      var nextIdx = curIdx;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
        nextIdx = clamp(curIdx + 1, 0, maxIdx);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
        nextIdx = clamp(curIdx - 1, 0, maxIdx);
      } else if (e.key === 'Home') {
        nextIdx = 0;
      } else if (e.key === 'End') {
        nextIdx = maxIdx;
      } else {
        return;
      }
      e.preventDefault();
      if (nextIdx !== curIdx) {
        rulerSpring.setTarget(nextIdx);
      }
    }

    el.addEventListener('pointerdown', onPointerDown);
    el.addEventListener('pointermove', onPointerMove);
    el.addEventListener('pointerup', onPointerUp);
    el.addEventListener('pointercancel', onPointerCancel);
    el.addEventListener('keydown', onKeyDown);

    // Sync initial state silently.
    suppressChange = true;
    syncVisual(curIdx);
    suppressChange = false;

    function destroy() {
      if (dragStateActive) {
        dragStateActive = false;
        emitDragState(false);
      }
      destroyed = true;
      rulerSpring.stop();
      el.removeEventListener('pointerdown', onPointerDown);
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerup', onPointerUp);
      el.removeEventListener('pointercancel', onPointerCancel);
      el.removeEventListener('keydown', onKeyDown);
      if (el.style) {
        el.style.touchAction = prevTouchAction;
      }
    }

    return {
      setIndex: setIndex,
      destroy: destroy
    };
  }

  /**
   * Apple Fluid / Emil Kowalski style spring-driven sliding capsule indicator
   * for segmented controls and bottom navigation bars.
   * Positions strictly via GPU transform: translate3d(x, y, 0) + width/height.
   */
  function attachSlidingIndicator(containerEl, itemSelector, indicatorClass) {
    if (!containerEl) {
      return {
        update: function () {},
        destroy: function () {}
      };
    }

    var resolvedSelector = itemSelector;
    var resolvedClass = indicatorClass;
    if (itemSelector && typeof itemSelector === 'object') {
      resolvedSelector = itemSelector.itemSelector || itemSelector.activeSelector || itemSelector.selector || '';
      resolvedClass = itemSelector.indicatorClass || itemSelector.className || indicatorClass;
    }

    var cls = String(resolvedClass || 'sqx-sliding-indicator').trim();
    var sel = (typeof resolvedSelector === 'string' && resolvedSelector.trim())
      ? resolvedSelector.trim()
      : '.is-active, [aria-selected="true"], [aria-pressed="true"], [data-active="true"]';
    var doc = (containerEl.ownerDocument) || global.document;
    var destroyed = false;
    var hasInitialized = false;
    var createdByUs = false;

    var prevPosition = containerEl.style ? containerEl.style.position : '';
    try {
      var computedPos = typeof global.getComputedStyle === 'function'
        ? global.getComputedStyle(containerEl).position
        : (containerEl.style ? containerEl.style.position : '');
      if (!computedPos || computedPos === 'static') {
        if (containerEl.style) containerEl.style.position = 'relative';
      }
    } catch (_err) {
      if (containerEl.style && !containerEl.style.position) {
        containerEl.style.position = 'relative';
      }
    }

    var indicator = null;
    if (typeof containerEl.querySelector === 'function' && cls) {
      var firstClass = cls.split(/\s+/)[0];
      if (firstClass) {
        indicator = containerEl.querySelector('.' + firstClass);
      }
    }
    if (!indicator && doc && typeof doc.createElement === 'function') {
      indicator = doc.createElement('div');
      indicator.className = cls;
      if (typeof indicator.setAttribute === 'function') {
        indicator.setAttribute('aria-hidden', 'true');
      }
      if (containerEl.firstChild && typeof containerEl.insertBefore === 'function') {
        containerEl.insertBefore(indicator, containerEl.firstChild);
      } else if (typeof containerEl.appendChild === 'function') {
        containerEl.appendChild(indicator);
      }
      createdByUs = true;
    }

    if (indicator && indicator.style) {
      indicator.style.position = 'absolute';
      indicator.style.top = '0';
      indicator.style.left = '0';
      indicator.style.pointerEvents = 'none';
      indicator.style.willChange = 'transform, width';
      indicator.style.opacity = '0';
    }

    var curX = 0;
    var curY = 0;
    var curW = 0;
    var curH = 0;

    function applyGeometry() {
      if (destroyed || !indicator || !indicator.style) return;
      var yStr = Math.abs(curY) < 0.25 ? '0' : curY.toFixed(2) + 'px';
      indicator.style.transform = 'translate3d(' + curX.toFixed(2) + 'px, ' + yStr + ', 0)';
      indicator.style.width = Math.max(0, curW).toFixed(2) + 'px';
      if (curH > 0) {
        indicator.style.height = curH.toFixed(2) + 'px';
      }
      indicator.style.opacity = curW > 0.5 ? '1' : '0';
    }

    // Critically damped Apple Fluid springs (ζ ≈ 1.00).
    var springCfg = { stiffness: 420, damping: 41, mass: 1 };
    var springX = createSpring({
      value: 0, stiffness: springCfg.stiffness, damping: springCfg.damping, mass: springCfg.mass,
      onUpdate: function (v) { curX = v; applyGeometry(); }
    });
    var springY = createSpring({
      value: 0, stiffness: springCfg.stiffness, damping: springCfg.damping, mass: springCfg.mass,
      onUpdate: function (v) { curY = v; applyGeometry(); }
    });
    var springW = createSpring({
      value: 0, stiffness: springCfg.stiffness, damping: springCfg.damping, mass: springCfg.mass,
      onUpdate: function (v) { curW = v; applyGeometry(); }
    });
    var springH = createSpring({
      value: 0, stiffness: springCfg.stiffness, damping: springCfg.damping, mass: springCfg.mass,
      onUpdate: function (v) { curH = v; applyGeometry(); }
    });

    function isNodeActive(n) {
      if (!n) return false;
      if (n.classList && (n.classList.contains('is-active') || n.classList.contains('active'))) return true;
      if (typeof n.getAttribute === 'function') {
        return n.getAttribute('aria-selected') === 'true'
          || n.getAttribute('aria-pressed') === 'true'
          || n.getAttribute('aria-current') === 'page'
          || n.getAttribute('aria-current') === 'true'
          || n.getAttribute('data-active') === 'true';
      }
      return false;
    }

    function findActiveTarget() {
      if (!containerEl || typeof containerEl.querySelectorAll !== 'function') return null;
      var nodes = containerEl.querySelectorAll(sel);
      if (!nodes || !nodes.length) return null;
      if (nodes.length > 1) {
        for (var i = 0; i < nodes.length; i++) {
          if (isNodeActive(nodes[i])) return nodes[i];
        }
      }
      return nodes[0];
    }

    function measureTarget(target) {
      if (!target) return null;
      if (typeof target.getBoundingClientRect === 'function' && typeof containerEl.getBoundingClientRect === 'function') {
        var cRect = containerEl.getBoundingClientRect();
        var tRect = target.getBoundingClientRect();
        if (tRect.width > 0 || tRect.height > 0) {
          var scrollL = containerEl.scrollLeft || 0;
          var scrollT = containerEl.scrollTop || 0;
          var clientL = containerEl.clientLeft || 0;
          var clientT = containerEl.clientTop || 0;
          return {
            x: (tRect.left - cRect.left) + scrollL - clientL,
            y: (tRect.top - cRect.top) + scrollT - clientT,
            w: tRect.width,
            h: tRect.height
          };
        }
      }
      var w = target.offsetWidth || 0;
      var h = target.offsetHeight || 0;
      if (w <= 0 && h <= 0) return null;
      return {
        x: target.offsetLeft || 0,
        y: target.offsetTop || 0,
        w: w,
        h: h
      };
    }

    var initRaf = null;

    function update(instant) {
      if (destroyed) return;
      if (initRaf !== null) {
        caf(initRaf);
        initRaf = null;
      }
      var target = (instant && typeof instant === 'object') ? instant : findActiveTarget();
      var forceInstant = (instant === true) || !hasInitialized;
      var box = measureTarget(target);
      if (!box) {
        if (indicator && indicator.style) indicator.style.opacity = '0';
        return;
      }

      if (forceInstant) {
        hasInitialized = true;
        curX = box.x;
        curY = box.y;
        curW = box.w;
        curH = box.h;
        springX.jump(box.x);
        springY.jump(box.y);
        springW.jump(box.w);
        springH.jump(box.h);
        applyGeometry();
      } else {
        springX.setTarget(box.x);
        springY.setTarget(box.y);
        springW.setTarget(box.w);
        springH.setTarget(box.h);
      }
    }

    var resizeObserver = null;
    if (typeof global.ResizeObserver === 'function') {
      try {
        resizeObserver = new global.ResizeObserver(function () {
          if (!destroyed) update(true);
        });
        resizeObserver.observe(containerEl);
      } catch (_err) {
        resizeObserver = null;
      }
    }

    function onResize() {
      if (!destroyed) update(true);
    }
    if (typeof global.addEventListener === 'function') {
      global.addEventListener('resize', onResize);
    }

    // Immediate jump + post-paint layout check (zero initial flash).
    update(true);
    initRaf = raf(function () {
      initRaf = null;
      if (!destroyed) update(true);
    });

    function destroy() {
      destroyed = true;
      caf(initRaf);
      springX.stop();
      springY.stop();
      springW.stop();
      springH.stop();
      if (resizeObserver && typeof resizeObserver.disconnect === 'function') {
        resizeObserver.disconnect();
      }
      if (typeof global.removeEventListener === 'function') {
        global.removeEventListener('resize', onResize);
      }
      if (createdByUs && indicator && indicator.parentNode) {
        indicator.parentNode.removeChild(indicator);
      }
      if (containerEl.style) {
        containerEl.style.position = prevPosition;
      }
    }

    return {
      update: update,
      destroy: destroy
    };
  }

  /**
   * Vertical finger silk-string scrub primitive for the 5-layer architecture spine.
   * Activates only after > 10px vertical travel so < 8px taps peel/select normally.
   * Fires SQX_HAPTICS.tick() + onScrubIndex(idx, itemEl) on each layer crossing.
   */
  function attachVerticalScrub(containerEl, itemSelector, options) {
    if (!containerEl) {
      return {
        destroy: function () {}
      };
    }

    var opts = options || {};
    var sel = itemSelector || '[data-block-id], [data-layer-idx], .sqx-spine-node, button';
    var onScrubIndex = typeof opts.onScrubIndex === 'function' ? opts.onScrubIndex : null;
    var onEnd = typeof opts.onEnd === 'function' ? opts.onEnd : null;

    var destroyed = false;
    var activePointerId = null;
    var isTracking = false;
    var isScrubbing = false;
    var downX = 0;
    var downY = 0;
    var lastIdx = -1;
    var suppressNextClick = false;
    var suppressClickUntil = 0;

    var prevTouchAction = containerEl.style ? containerEl.style.touchAction : '';
    if (containerEl.style) {
      containerEl.style.touchAction = 'none';
    }

    function getItems() {
      if (!containerEl || typeof containerEl.querySelectorAll !== 'function') return [];
      var nodes = containerEl.querySelectorAll(sel);
      return nodes ? Array.prototype.slice.call(nodes) : [];
    }

    function resolveIndexAtY(clientY) {
      var items = getItems();
      if (!items.length) return { idx: -1, el: null };

      var bestIdx = 0;
      var bestDist = Infinity;

      for (var i = 0; i < items.length; i++) {
        var el = items[i];
        if (!el || typeof el.getBoundingClientRect !== 'function') continue;
        var rect = el.getBoundingClientRect();
        if (clientY >= rect.top && clientY <= rect.bottom) {
          return { idx: i, el: el };
        }
        var center = rect.top + rect.height * 0.5;
        var dist = Math.abs(clientY - center);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = i;
        }
      }
      return { idx: bestIdx, el: items[bestIdx] || null };
    }

    function notifyIndexAt(clientY) {
      var hit = resolveIndexAtY(clientY);
      if (hit.idx < 0 || hit.idx === lastIdx) return;
      lastIdx = hit.idx;
      callHaptic('tick');
      if (onScrubIndex) {
        onScrubIndex(hit.idx, hit.el);
      }
    }

    function onClickCapture(e) {
      if (!suppressNextClick) return;
      suppressNextClick = false;
      if (nowMs() <= suppressClickUntil) {
        e.preventDefault();
        e.stopPropagation();
        if (typeof e.stopImmediatePropagation === 'function') {
          e.stopImmediatePropagation();
        }
      }
    }

    function onPointerDown(e) {
      if (destroyed) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (activePointerId !== null) return;

      suppressNextClick = false;
      activePointerId = e.pointerId;
      isTracking = true;
      isScrubbing = false;
      downX = e.clientX;
      downY = e.clientY;
      lastIdx = -1;
    }

    function onPointerMove(e) {
      if (destroyed || !isTracking || e.pointerId !== activePointerId) return;
      var dx = e.clientX - downX;
      var dy = e.clientY - downY;

      if (!isScrubbing) {
        if (Math.abs(dy) <= 10 || Math.abs(dy) < Math.abs(dx)) {
          return;
        }
        isScrubbing = true;
        suppressNextClick = true;
        suppressClickUntil = nowMs() + 480;
        safeSetPointerCapture(containerEl, e.pointerId);
      }

      notifyIndexAt(e.clientY);
    }

    function finishScrub(e) {
      if (destroyed || !isTracking || e.pointerId !== activePointerId) return;
      var wasScrubbing = isScrubbing;
      var finalIdx = lastIdx;
      isTracking = false;
      isScrubbing = false;
      activePointerId = null;

      if (wasScrubbing) {
        safeReleasePointerCapture(containerEl, e.pointerId);
        suppressNextClick = true;
        suppressClickUntil = nowMs() + 400;
        if (onEnd) {
          onEnd(finalIdx);
        }
      }
    }

    function onPointerUp(e) { finishScrub(e); }
    function onPointerCancel(e) { finishScrub(e); }

    containerEl.addEventListener('click', onClickCapture, true);
    containerEl.addEventListener('pointerdown', onPointerDown);
    containerEl.addEventListener('pointermove', onPointerMove);
    containerEl.addEventListener('pointerup', onPointerUp);
    containerEl.addEventListener('pointercancel', onPointerCancel);
    if (typeof global.addEventListener === 'function') {
      global.addEventListener('pointerup', onPointerUp);
      global.addEventListener('pointercancel', onPointerCancel);
    }

    function destroy() {
      destroyed = true;
      containerEl.removeEventListener('click', onClickCapture, true);
      containerEl.removeEventListener('pointerdown', onPointerDown);
      containerEl.removeEventListener('pointermove', onPointerMove);
      containerEl.removeEventListener('pointerup', onPointerUp);
      containerEl.removeEventListener('pointercancel', onPointerCancel);
      if (typeof global.removeEventListener === 'function') {
        global.removeEventListener('pointerup', onPointerUp);
        global.removeEventListener('pointercancel', onPointerCancel);
      }
      if (containerEl.style) {
        containerEl.style.touchAction = prevTouchAction;
      }
    }

    return {
      destroy: destroy
    };
  }

  /**
   * Lightweight gliding spring pill indicator (.sqx-gliding-indicator) for
   * segmented controls, tabs, and filter pills.
   * Measures offsetLeft/offsetTop/offsetWidth/offsetHeight (with rect fallback)
   * and glides via damped spring CSS transition with zero layout shift or overflow.
   */
  function attachGlidingPill(containerEl, itemSelector, activeClass, opts) {
    if (!containerEl) {
      return {
        sync: function () {},
        destroy: function () {}
      };
    }

    var cfg = opts && typeof opts === 'object' ? opts : {};
    var itemSel = (typeof itemSelector === 'string' && itemSelector.trim())
      ? itemSelector.trim()
      : 'button, a, [role="tab"], [data-tab]';
    var rawActive = (typeof activeClass === 'string' && activeClass.trim())
      ? activeClass.trim().replace(/^\./, '')
      : 'is-active';
    var pillClass = String(cfg.indicatorClass || 'sqx-gliding-indicator').trim();
    var insetX = Number.isFinite(cfg.insetX) ? cfg.insetX : 0;
    var insetY = Number.isFinite(cfg.insetY) ? cfg.insetY : 0;
    var onSync = typeof cfg.onSync === 'function' ? cfg.onSync : null;

    var doc = containerEl.ownerDocument || global.document;
    var destroyed = false;
    var hasSynced = false;
    var createdByUs = false;
    var pendingRaf = null;
    var instantReleaseRaf = null;

    var prevPosition = containerEl.style ? containerEl.style.position : '';
    var adjustedPosition = false;
    try {
      var compPos = typeof global.getComputedStyle === 'function'
        ? global.getComputedStyle(containerEl).position
        : (containerEl.style ? containerEl.style.position : '');
      if (!compPos || compPos === 'static') {
        if (containerEl.style) {
          containerEl.style.position = 'relative';
          adjustedPosition = true;
        }
      }
    } catch (_err) {
      if (containerEl.style && !containerEl.style.position) {
        containerEl.style.position = 'relative';
        adjustedPosition = true;
      }
    }

    var pill = null;
    var primaryClass = pillClass.split(/\s+/)[0] || 'sqx-gliding-indicator';
    if (typeof containerEl.querySelector === 'function') {
      pill = containerEl.querySelector(':scope > .' + primaryClass) || containerEl.querySelector('.' + primaryClass);
    }
    if (!pill && doc && typeof doc.createElement === 'function') {
      pill = doc.createElement('div');
      pill.className = pillClass;
      if (typeof pill.setAttribute === 'function') {
        pill.setAttribute('aria-hidden', 'true');
      }
      if (containerEl.firstChild && typeof containerEl.insertBefore === 'function') {
        containerEl.insertBefore(pill, containerEl.firstChild);
      } else if (typeof containerEl.appendChild === 'function') {
        containerEl.appendChild(pill);
      }
      createdByUs = true;
    }

    if (pill && pill.style) {
      pill.style.position = 'absolute';
      pill.style.top = '0';
      pill.style.left = '0';
      pill.style.pointerEvents = 'none';
      pill.style.opacity = '0';
      if (!pill.style.transition) {
        pill.style.transition = 'transform 320ms cubic-bezier(0.22, 1.05, 0.36, 1), width 320ms cubic-bezier(0.22, 1.05, 0.36, 1), height 320ms cubic-bezier(0.22, 1.05, 0.36, 1), opacity 160ms ease';
      }
    }

    function matchesActive(node) {
      if (!node) return false;
      if (node.classList && node.classList.contains(rawActive)) return true;
      if (node.classList && (node.classList.contains('is-active') || node.classList.contains('active'))) return true;
      if (typeof node.getAttribute === 'function') {
        return node.getAttribute('aria-selected') === 'true'
          || node.getAttribute('aria-pressed') === 'true'
          || node.getAttribute('aria-current') === 'page'
          || node.getAttribute('aria-current') === 'true'
          || node.getAttribute('data-active') === 'true';
      }
      return false;
    }

    function findActiveItem() {
      if (!containerEl || typeof containerEl.querySelectorAll !== 'function') return null;
      var items = containerEl.querySelectorAll(itemSel);
      if (!items || !items.length) return null;
      for (var i = 0; i < items.length; i++) {
        if (items[i] !== pill && items[i].classList && items[i].classList.contains(rawActive)) {
          return items[i];
        }
      }
      for (var j = 0; j < items.length; j++) {
        if (items[j] !== pill && matchesActive(items[j])) {
          return items[j];
        }
      }
      return null;
    }

    function measureItem(el) {
      if (!el) return null;
      var w = el.offsetWidth || 0;
      var h = el.offsetHeight || 0;
      if (el.offsetParent === containerEl && (w > 0 || h > 0)) {
        return {
          x: (el.offsetLeft || 0) + insetX,
          y: (el.offsetTop || 0) + insetY,
          w: Math.max(0, w - insetX * 2),
          h: Math.max(0, h - insetY * 2)
        };
      }
      if (typeof el.getBoundingClientRect === 'function' && typeof containerEl.getBoundingClientRect === 'function') {
        var cRect = containerEl.getBoundingClientRect();
        var tRect = el.getBoundingClientRect();
        if (tRect.width > 0 || tRect.height > 0) {
          var sL = containerEl.scrollLeft || 0;
          var sT = containerEl.scrollTop || 0;
          var cL = containerEl.clientLeft || 0;
          var cT = containerEl.clientTop || 0;
          return {
            x: (tRect.left - cRect.left) + sL - cL + insetX,
            y: (tRect.top - cRect.top) + sT - cT + insetY,
            w: Math.max(0, tRect.width - insetX * 2),
            h: Math.max(0, tRect.height - insetY * 2)
          };
        }
      }
      if (w > 0 || h > 0) {
        return {
          x: (el.offsetLeft || 0) + insetX,
          y: (el.offsetTop || 0) + insetY,
          w: Math.max(0, w - insetX * 2),
          h: Math.max(0, h - insetY * 2)
        };
      }
      return null;
    }

    function sync(instant) {
      if (destroyed || !pill || !pill.style) return;
      var target = (instant && typeof instant === 'object') ? instant : findActiveItem();
      var box = measureItem(target);
      if (!box || box.w <= 0 || box.h <= 0) {
        pill.style.opacity = '0';
        return;
      }

      var shouldSnap = (instant === true) || !hasSynced;
      if (shouldSnap && pill.classList) {
        pill.classList.add('is-instant');
      }

      pill.style.width = box.w.toFixed(2) + 'px';
      pill.style.height = box.h.toFixed(2) + 'px';
      pill.style.transform = 'translate3d(' + box.x.toFixed(2) + 'px, ' + box.y.toFixed(2) + 'px, 0)';
      pill.style.opacity = '1';
      hasSynced = true;

      if (shouldSnap && pill.classList) {
        if (instantReleaseRaf !== null) caf(instantReleaseRaf);
        instantReleaseRaf = raf(function () {
          instantReleaseRaf = raf(function () {
            instantReleaseRaf = null;
            if (!destroyed && pill && pill.classList) {
              pill.classList.remove('is-instant');
            }
          });
        });
      }

      if (onSync) {
        onSync(box, target);
      }
    }

    function scheduleSync(instant) {
      if (destroyed) return;
      if (pendingRaf !== null) caf(pendingRaf);
      pendingRaf = raf(function () {
        pendingRaf = null;
        if (!destroyed) sync(instant);
      });
    }

    function onClick() {
      scheduleSync(false);
    }

    function onResize() {
      scheduleSync(true);
    }

    containerEl.addEventListener('click', onClick);
    if (typeof global.addEventListener === 'function') {
      global.addEventListener('resize', onResize);
    }

    var resizeObserver = null;
    if (typeof global.ResizeObserver === 'function') {
      try {
        resizeObserver = new global.ResizeObserver(function () {
          if (!destroyed) scheduleSync(true);
        });
        resizeObserver.observe(containerEl);
      } catch (_err) {
        resizeObserver = null;
      }
    }

    var mutationObserver = null;
    if (typeof global.MutationObserver === 'function') {
      try {
        mutationObserver = new global.MutationObserver(function (records) {
          if (destroyed) return;
          for (var m = 0; m < records.length; m++) {
            if (records[m].target !== pill) {
              scheduleSync(false);
              return;
            }
          }
        });
        mutationObserver.observe(containerEl, {
          attributes: true,
          subtree: true,
          attributeFilter: ['class', 'aria-selected', 'aria-pressed', 'aria-current', 'data-active']
        });
      } catch (_err) {
        mutationObserver = null;
      }
    }

    // Immediate snap + post-layout alignment
    sync(true);
    scheduleSync(true);

    function destroy() {
      destroyed = true;
      if (pendingRaf !== null) { caf(pendingRaf); pendingRaf = null; }
      if (instantReleaseRaf !== null) { caf(instantReleaseRaf); instantReleaseRaf = null; }
      containerEl.removeEventListener('click', onClick);
      if (typeof global.removeEventListener === 'function') {
        global.removeEventListener('resize', onResize);
      }
      if (resizeObserver && typeof resizeObserver.disconnect === 'function') {
        resizeObserver.disconnect();
      }
      if (mutationObserver && typeof mutationObserver.disconnect === 'function') {
        mutationObserver.disconnect();
      }
      if (createdByUs && pill && pill.parentNode) {
        pill.parentNode.removeChild(pill);
      }
      if (adjustedPosition && containerEl.style) {
        containerEl.style.position = prevPosition;
      }
    }

    return {
      sync: sync,
      destroy: destroy
    };
  }

  /**
   * 1:1 3-direction touch/mouse pointer-drag card swipe physics for Mobile Bubeidanci:
   *   - Right (dx > 0): 'know'
   *   - Left  (dx < 0): 'forget'
   *   - Up    (dy < 0): 'fuzzy'
   * Cleanly yields vertical drags when inside a scrollable revealed card body,
   * delivers live directional ratio feedback, spring fly-out, and elastic snap-back.
   */
  function attachCardSwipePhysics(cardEl, opts) {
    if (!cardEl) {
      return {
        destroy: function () {},
        triggerFlyOut: function (_dir, cb) { if (typeof cb === 'function') cb(_dir); },
        reset: function () {}
      };
    }

    var cfg = opts && typeof opts === 'object' ? opts : {};
    var thresholdX = Number.isFinite(cfg.thresholdX) && cfg.thresholdX > 20 ? cfg.thresholdX : 92;
    var thresholdY = Number.isFinite(cfg.thresholdY) && cfg.thresholdY > 20 ? cfg.thresholdY : 76;
    var allowUpSwipe = cfg.allowUpSwipe !== false;
    var onProgress = typeof cfg.onProgress === 'function' ? cfg.onProgress : null;
    var onCommit = typeof cfg.onCommit === 'function' ? cfg.onCommit : null;
    var onCancel = typeof cfg.onCancel === 'function' ? cfg.onCancel : null;
    var onTap = typeof cfg.onTap === 'function' ? cfg.onTap : null;

    function isEnabled() {
      if (typeof cfg.enabled === 'function') {
        try { return Boolean(cfg.enabled()); } catch (_err) { return true; }
      }
      return cfg.enabled !== false;
    }

    function normalizeDir(dir) {
      var s = String(dir || '').trim().toLowerCase();
      if (s === 'know' || s === 'right') return 'know';
      if (s === 'forget' || s === 'left') return 'forget';
      if (s === 'fuzzy' || s === 'up') return 'fuzzy';
      return 'know';
    }

    var prevTouchAction = cardEl.style ? cardEl.style.touchAction : '';
    if (cardEl.style) {
      cardEl.style.touchAction = 'pan-y';
    }

    var destroyed = false;
    var activePointerId = null;
    var isTracking = false;
    var isDragging = false;
    var isCommitting = false;
    var lockAxis = null; // 'x' | 'y' | null
    var crossedThreshold = false;
    var startedOnInteractive = false;
    var scrollContainer = null;
    var suppressNextClick = false;
    var suppressClickUntil = 0;

    var downClientX = 0;
    var downClientY = 0;
    var startX = 0;
    var startY = 0;
    var startTime = 0;
    var curX = 0;
    var curY = 0;
    var maxDist = 0;
    var samples = [];

    var springX = null;
    var springY = null;

    function stopSprings() {
      if (springX) { springX.stop(); springX = null; }
      if (springY) { springY.stop(); springY = null; }
    }

    function isHardNoSwipe(target) {
      if (!target || target === cardEl || typeof target.closest !== 'function') return false;
      var found = target.closest('input, textarea, select, [data-no-swipe]');
      return Boolean(found && found !== cardEl);
    }

    function isInteractiveEl(target) {
      if (!target || target === cardEl || typeof target.closest !== 'function') return false;
      var found = target.closest('button, a, input, textarea, select, label, [role="button"], [data-no-swipe]');
      return Boolean(found && found !== cardEl);
    }

    function findScrollableContainer(startNode) {
      var doc = cardEl.ownerDocument || global.document || null;
      var body = doc ? doc.body : null;
      var node = startNode;
      while (node && node !== doc && node !== body) {
        if (node.scrollHeight > node.clientHeight + 2) {
          var oy = '';
          try {
            oy = typeof global.getComputedStyle === 'function' ? global.getComputedStyle(node).overflowY : '';
          } catch (_err) {
            oy = '';
          }
          if (oy === 'auto' || oy === 'scroll' || oy === 'overlay') {
            return node;
          }
        }
        if (node === cardEl) break;
        node = node.parentElement;
      }
      return null;
    }

    function computeState(dx, dy, axisOverride) {
      var axis = axisOverride || lockAxis;
      var dir = null;
      var ratio = 0;

      if (axis === 'y' || (!axis && allowUpSwipe && dy < -10 && Math.abs(dy) > Math.abs(dx))) {
        if (dy < -10) {
          dir = 'fuzzy';
          ratio = clamp(Math.abs(dy) / thresholdY, 0, 1);
        }
      } else {
        if (dx > 10) {
          dir = 'know';
          ratio = clamp(Math.abs(dx) / thresholdX, 0, 1);
        } else if (dx < -10) {
          dir = 'forget';
          ratio = clamp(Math.abs(dx) / thresholdX, 0, 1);
        }
      }

      return { dir: dir, ratio: ratio, dx: dx, dy: dy };
    }

    function applyTransform(dx, dy, extraOpacity, axisOverride) {
      curX = dx;
      curY = dy;
      var axis = axisOverride || lockAxis;
      var rot = axis === 'y'
        ? clamp(dx * 0.024, -6, 6)
        : clamp(dx * 0.044, -15, 15);
      if (cardEl.style) {
        cardEl.style.transform = 'translate3d(' + dx.toFixed(2) + 'px, ' + dy.toFixed(2) + 'px, 0) rotate(' + rot.toFixed(2) + 'deg)';
        if (extraOpacity != null) {
          cardEl.style.opacity = String(clamp(extraOpacity, 0, 1).toFixed(3));
        }
      }
      var st = computeState(dx, dy, axis);
      if (isDragging) {
        if (st.ratio >= 1 && !crossedThreshold) {
          crossedThreshold = true;
          callHaptic('tick');
        } else if (st.ratio < 0.85 && crossedThreshold) {
          crossedThreshold = false;
        }
      }
      if (onProgress) {
        onProgress(st);
      }
    }

    function pushSample(x, y, t) {
      samples.push({ x: x, y: y, t: t });
      var cutoff = t - 90;
      while (samples.length > 2 && samples[0].t < cutoff) {
        samples.shift();
      }
    }

    function computeVelocity() {
      if (samples.length < 2) return { vx: 0, vy: 0 };
      var newest = samples[samples.length - 1];
      var oldest = samples[0];
      var dt = newest.t - oldest.t;
      if (dt < 4) return { vx: 0, vy: 0 };
      return {
        vx: (newest.x - oldest.x) / dt,
        vy: (newest.y - oldest.y) / dt
      };
    }

    function reset() {
      stopSprings();
      isTracking = false;
      isDragging = false;
      isCommitting = false;
      lockAxis = null;
      crossedThreshold = false;
      activePointerId = null;
      curX = 0;
      curY = 0;
      if (cardEl.style) {
        cardEl.style.transform = '';
        cardEl.style.opacity = '';
        cardEl.style.willChange = '';
      }
      if (onProgress) {
        onProgress({ dir: null, ratio: 0, dx: 0, dy: 0 });
      }
    }

    function springBack(vxMs, vyMs) {
      stopSprings();
      var startDx = curX;
      var startDy = curY;

      if (Math.abs(startDx) < 0.5 && Math.abs(startDy) < 0.5) {
        curX = 0;
        curY = 0;
        lockAxis = null;
        if (cardEl.style) {
          cardEl.style.transform = '';
          cardEl.style.opacity = '';
          cardEl.style.willChange = '';
        }
        if (onProgress) onProgress({ dir: null, ratio: 0, dx: 0, dy: 0 });
        return;
      }

      var restedX = false;
      var restedY = false;

      function checkDone() {
        if (restedX && restedY && !destroyed) {
          curX = 0;
          curY = 0;
          lockAxis = null;
          if (cardEl.style) {
            cardEl.style.transform = '';
            cardEl.style.opacity = '';
            cardEl.style.willChange = '';
          }
          if (onProgress) onProgress({ dir: null, ratio: 0, dx: 0, dy: 0 });
        }
      }

      springX = createSpring({
        value: startDx,
        stiffness: 310,
        damping: 25,
        mass: 1,
        onUpdate: function (val) {
          curX = val;
          applyTransform(curX, curY, null);
        },
        onRest: function () {
          restedX = true;
          checkDone();
        }
      });
      springY = createSpring({
        value: startDy,
        stiffness: 310,
        damping: 25,
        mass: 1,
        onUpdate: function (val) {
          curY = val;
          applyTransform(curX, curY, null);
        },
        onRest: function () {
          restedY = true;
          checkDone();
        }
      });

      springX.impulse(clamp((vxMs || 0) * 1000, -1600, 1600));
      springY.impulse(clamp((vyMs || 0) * 1000, -1400, 1400));
      springX.setTarget(0);
      springY.setTarget(0);
    }

    function runFlyOut(dir, vel, customCb, fireOnCommit) {
      if (destroyed || isCommitting) return;
      var normDir = normalizeDir(dir);
      stopSprings();
      isCommitting = true;
      isTracking = false;
      isDragging = false;
      activePointerId = null;

      var axis = normDir === 'fuzzy' ? 'y' : 'x';
      lockAxis = axis;

      var cardW = cardEl.offsetWidth || 340;
      var cardH = cardEl.offsetHeight || 420;
      var vw = global.innerWidth || 440;
      var vh = global.innerHeight || 820;

      var exitX = Math.max(cardW * 1.18, vw * 0.78, 350);
      var exitY = Math.max(cardH * 1.05, vh * 0.62, 340);

      var targetX = normDir === 'know' ? (exitX + 120) : (normDir === 'forget' ? -(exitX + 120) : curX * 0.4);
      var targetY = normDir === 'fuzzy' ? -(exitY + 120) : (curY + clamp(((vel && vel.vy) || 0) * 160, -90, 90) - 18);

      if (cardEl.style) {
        cardEl.style.willChange = 'transform, opacity';
      }

      var finished = false;
      function finishCommit() {
        if (finished || destroyed) return;
        finished = true;
        stopSprings();
        isCommitting = false;
        if (cardEl.style) {
          cardEl.style.willChange = '';
        }
        if (typeof customCb === 'function') {
          customCb(normDir);
        } else if (fireOnCommit && onCommit) {
          onCommit(normDir);
        }
      }

      function computeFlyOpacity() {
        var progress = axis === 'y'
          ? clamp(Math.abs(curY) / exitY, 0, 1)
          : clamp(Math.abs(curX) / exitX, 0, 1);
        return progress > 0.55 ? clamp(1 - ((progress - 0.55) / 0.45) * 0.85, 0.12, 1) : 1;
      }

      springX = createSpring({
        value: curX,
        stiffness: 360,
        damping: 30,
        mass: 1,
        onUpdate: function (val) {
          curX = val;
          applyTransform(curX, curY, computeFlyOpacity(), axis);
          if (axis === 'x' && Math.abs(curX) >= exitX) {
            finishCommit();
          }
        },
        onRest: function () {
          if (axis === 'x') finishCommit();
        }
      });

      springY = createSpring({
        value: curY,
        stiffness: 340,
        damping: 30,
        mass: 1,
        onUpdate: function (val) {
          curY = val;
          applyTransform(curX, curY, computeFlyOpacity(), axis);
          if (axis === 'y' && Math.abs(curY) >= exitY) {
            finishCommit();
          }
        },
        onRest: function () {
          if (axis === 'y') finishCommit();
        }
      });

      var vxMs = (vel && vel.vx) || 0;
      var vyMs = (vel && vel.vy) || 0;
      if (axis === 'x') {
        var signX = normDir === 'know' ? 1 : -1;
        springX.impulse(clamp(signX * Math.max(Math.abs(vxMs * 1000), 1050), -3000, 3000));
        springY.impulse(clamp(vyMs * 700, -900, 900));
      } else {
        springY.impulse(clamp(-Math.max(Math.abs(vyMs * 1000), 1050), -3000, -1050));
        springX.impulse(clamp(vxMs * 500, -700, 700));
      }
      springX.setTarget(targetX);
      springY.setTarget(targetY);
    }

    function triggerFlyOut(dir, cb) {
      runFlyOut(dir, { vx: 0, vy: 0 }, cb, typeof cb !== 'function');
    }

    function onClickCapture(e) {
      if (!suppressNextClick) return;
      suppressNextClick = false;
      if (nowMs() <= suppressClickUntil) {
        e.preventDefault();
        e.stopPropagation();
        if (typeof e.stopImmediatePropagation === 'function') {
          e.stopImmediatePropagation();
        }
      }
    }

    function onPointerDown(e) {
      if (destroyed || isCommitting || !isEnabled()) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (activePointerId !== null) return;
      if (isHardNoSwipe(e.target)) return;

      suppressNextClick = false;
      if (Math.abs(curX) > 0.5 || Math.abs(curY) > 0.5) {
        stopSprings();
      }
      activePointerId = e.pointerId;
      isTracking = true;
      isDragging = false;
      lockAxis = null;
      crossedThreshold = false;
      startedOnInteractive = isInteractiveEl(e.target);
      scrollContainer = findScrollableContainer(e.target);
      downClientX = e.clientX;
      downClientY = e.clientY;
      startX = e.clientX - curX;
      startY = e.clientY - curY;
      startTime = nowMs();
      maxDist = 0;
      samples = [{ x: e.clientX, y: e.clientY, t: startTime }];
    }

    function onPointerMove(e) {
      if (destroyed || !isTracking || e.pointerId !== activePointerId) return;
      var t = nowMs();
      var rawDx = e.clientX - downClientX;
      var rawDy = e.clientY - downClientY;
      var travel = Math.hypot(rawDx, rawDy);
      if (travel > maxDist) maxDist = travel;
      pushSample(e.clientX, e.clientY, t);

      if (!isDragging) {
        var absX = Math.abs(rawDx);
        var absY = Math.abs(rawDy);

        if (absX > 8 && absX >= absY * 1.1) {
          lockAxis = 'x';
        } else if (absY > 10 && absY > absX * 1.15) {
          // Downward drag or scrollable card body -> yield cleanly to native scroll
          if (!allowUpSwipe || rawDy > 0) {
            isTracking = false;
            activePointerId = null;
            return;
          }
          if (scrollContainer && (scrollContainer.scrollHeight > scrollContainer.clientHeight + 2)) {
            isTracking = false;
            activePointerId = null;
            return;
          }
          lockAxis = 'y';
        } else {
          return;
        }

        stopSprings();
        isDragging = true;
        suppressNextClick = true;
        suppressClickUntil = t + 480;
        if (cardEl.style) {
          cardEl.style.willChange = 'transform';
        }
        safeSetPointerCapture(cardEl, e.pointerId);
      }

      if (lockAxis === 'x') {
        var dxX = e.clientX - startX;
        var dyX = (e.clientY - startY) * 0.36;
        applyTransform(dxX, dyX, null, 'x');
      } else {
        var dxY = (e.clientX - startX) * 0.28;
        var rawUpY = e.clientY - startY;
        var dyY = rawUpY > 0 ? rubberBand(rawUpY, 44) : rawUpY;
        applyTransform(dxY, dyY, null, 'y');
      }
    }

    function finishPointer(e, cancelled) {
      if (destroyed || !isTracking || e.pointerId !== activePointerId) return;
      var wasDragging = isDragging;
      var axis = lockAxis;
      isTracking = false;
      isDragging = false;
      activePointerId = null;

      var t = nowMs();
      var duration = t - startTime;
      pushSample(e.clientX, e.clientY, t);

      if (!wasDragging) {
        var travel = Math.hypot(e.clientX - downClientX, e.clientY - downClientY);
        if (!cancelled && maxDist < 8 && travel < 8 && duration < 300) {
          if (!startedOnInteractive && onTap) {
            onTap();
          }
        }
        return;
      }

      safeReleasePointerCapture(cardEl, e.pointerId);
      suppressNextClick = true;
      suppressClickUntil = t + 420;

      var vel = computeVelocity();

      if (cancelled) {
        springBack(0, 0);
        if (onCancel) onCancel();
        return;
      }

      if (axis === 'x') {
        if (curX >= thresholdX || (vel.vx > 0.52 && curX > 24)) {
          runFlyOut('know', vel, null, true);
          return;
        }
        if (curX <= -thresholdX || (vel.vx < -0.52 && curX < -24)) {
          runFlyOut('forget', vel, null, true);
          return;
        }
      } else if (axis === 'y' && allowUpSwipe) {
        if (curY <= -thresholdY || (vel.vy < -0.52 && curY < -20)) {
          runFlyOut('fuzzy', vel, null, true);
          return;
        }
      }

      springBack(vel.vx, vel.vy);
      if (onCancel) onCancel();
    }

    function onPointerUp(e) { finishPointer(e, false); }
    function onPointerCancel(e) { finishPointer(e, true); }
    function onDragStart(e) { e.preventDefault(); }

    cardEl.addEventListener('click', onClickCapture, true);
    cardEl.addEventListener('pointerdown', onPointerDown);
    cardEl.addEventListener('pointermove', onPointerMove);
    cardEl.addEventListener('pointerup', onPointerUp);
    cardEl.addEventListener('pointercancel', onPointerCancel);
    cardEl.addEventListener('dragstart', onDragStart);
    if (typeof global.addEventListener === 'function') {
      global.addEventListener('pointerup', onPointerUp);
      global.addEventListener('pointercancel', onPointerCancel);
    }

    function destroy() {
      destroyed = true;
      stopSprings();
      cardEl.removeEventListener('click', onClickCapture, true);
      cardEl.removeEventListener('pointerdown', onPointerDown);
      cardEl.removeEventListener('pointermove', onPointerMove);
      cardEl.removeEventListener('pointerup', onPointerUp);
      cardEl.removeEventListener('pointercancel', onPointerCancel);
      cardEl.removeEventListener('dragstart', onDragStart);
      if (typeof global.removeEventListener === 'function') {
        global.removeEventListener('pointerup', onPointerUp);
        global.removeEventListener('pointercancel', onPointerCancel);
      }
      if (cardEl.style) {
        cardEl.style.touchAction = prevTouchAction;
        cardEl.style.willChange = '';
      }
    }

    return {
      destroy: destroy,
      triggerFlyOut: triggerFlyOut,
      reset: reset
    };
  }

  global.SQX_SPRING = {
    createSpring: createSpring,
    attachSwipeCard: attachSwipeCard,
    attachSnapSheet: attachSnapSheet,
    attachRulerScrubber: attachRulerScrubber,
    attachSlidingIndicator: attachSlidingIndicator,
    attachVerticalScrub: attachVerticalScrub,
    attachGlidingPill: attachGlidingPill,
    attachCardSwipePhysics: attachCardSwipePhysics
  };
})(typeof window !== 'undefined' ? window : globalThis);
