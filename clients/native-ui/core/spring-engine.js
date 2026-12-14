/* ============================================================================
   三七弦 · 物理弹簧与原生手势引擎 (spring-engine.js)
   契约：window.SQX_SPRING
   提供：
     - createSpring({ value, stiffness, damping, mass, onUpdate, onRest })
     - attachSwipeCard(el, { onDrag, onCommit, onCancel, onTap })
     - attachSnapSheet(sheetEl, handleEl, { detents, initial, onChange })
     - attachRulerScrubber(el, { values, index, onChange })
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

  global.SQX_SPRING = {
    createSpring: createSpring,
    attachSwipeCard: attachSwipeCard,
    attachSnapSheet: attachSnapSheet,
    attachRulerScrubber: attachRulerScrubber,
    attachSlidingIndicator: attachSlidingIndicator,
    attachVerticalScrub: attachVerticalScrub
  };
})(typeof window !== 'undefined' ? window : globalThis);
