/* =========================================================
   IDEADOCK — AERO 24 / FLUX VELOCITY
   Optimized Global Cursor Animation Engine
   Batch 24.9.5.1R
========================================================= */

const CONFIG = Object.freeze({
  size: 24,
  intensity: 3,
  trailLength: 35,
  trailLifetime: 480,
  maxParticles: 100,
  maxDpr: 2,
  spring: 0.25,
  damping: 0.63,
});

const BASE_SHAPE = [
  [0, 0],
  [27, 8],
  [15, 12],
  [10, 27],
  [6, 15],
  [0, 0],
];

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

const lerp = (from, to, amount) => from + (to - from) * amount;

function colorLuminance(color) {
  const values = color.match(/[\d.]+/g);

  if (!values || values.length < 3) {
    return null;
  }

  const [r, g, b, a = 1] = values.map(Number);

  if (a < 0.7) {
    return null;
  }

  return (r * 0.2126 + g * 0.7152 + b * 0.0722) / 255;
}

function isDarkSurface(element) {
  let current = element;

  while (current instanceof Element) {
    const style = window.getComputedStyle(current);

    const luminance = colorLuminance(style.backgroundColor);

    if (luminance !== null) {
      return luminance < 0.4;
    }

    current = current.parentElement;
  }

  return false;
}

function getInteraction(element) {
  if (!(element instanceof Element)) {
    return "default";
  }

  if (
    element.closest(
      [
        "iframe",
        "video[controls]",
        "[data-native-cursor]",
        "textarea",
        "select",
        "input",
        '[contenteditable]:not([contenteditable="false"])',
        '[role="textbox"]',
        '[role="slider"]',
        '[role="combobox"]',
      ].join(","),
    )
  ) {
    return "native";
  }

  if (element.closest(':disabled, [aria-disabled="true"]')) {
    return "native";
  }

  if (element.closest('[aria-busy="true"], [data-cursor="loading"]')) {
    return "loading";
  }

  const cursor = window.getComputedStyle(element).cursor;

  if (
    [
      "text",
      "vertical-text",
      "not-allowed",
      "no-drop",
      "col-resize",
      "row-resize",
      "ew-resize",
      "ns-resize",
      "nesw-resize",
      "nwse-resize",
      "n-resize",
      "s-resize",
      "e-resize",
      "w-resize",
      "ne-resize",
      "nw-resize",
      "se-resize",
      "sw-resize",
      "zoom-in",
      "zoom-out",
      "crosshair",
      "none",
    ].includes(cursor)
  ) {
    return "native";
  }

  if (
    element.closest('[draggable="true"], [data-cursor="drag"]') ||
    cursor === "grab" ||
    cursor === "grabbing"
  ) {
    return "drag";
  }

  if (
    element.closest(
      'a[href], button, [role="button"], [role="link"], [data-cursor="interactive"]',
    ) ||
    cursor === "pointer"
  ) {
    return "interactive";
  }

  return "default";
}

export function createCursorEngine(canvas) {
  const context = canvas.getContext("2d", {
    alpha: true,
  });

  if (!context) {
    return () => {};
  }

  const root = document.documentElement;

  const settleMs = 1200;
  const idleCheckMs = 350;

  let width = 0;
  let height = 0;

  let frameId = 0;
  let idleTimer = 0;

  let destroyed = false;

  let lastFrame = 0;
  let activeUntil = 0;

  let lastSurfaceCheck = 0;
  let lastTarget = null;

  let lastScrollY = window.scrollY;

  const state = {
    x: 0,
    y: 0,

    targetX: 0,
    targetY: 0,

    previousX: 0,
    previousY: 0,

    velocityX: 0,
    velocityY: 0,

    springVX: 0,
    springVY: 0,

    rotation: 0,
    rotationVelocity: 0,

    scale: 1,
    stretch: 1,
    squash: 1,

    opacity: 0,

    clickImpulse: 0,
    doubleImpulse: 0,
    scrollImpulse: 0,

    holdTime: 0,

    visible: false,
    initialized: false,
    pressed: false,
    dragging: false,
    selecting: false,

    mode: "default",
    dark: false,

    shape: BASE_SHAPE.map((point) => [...point]),

    trail: [],
    particles: [],
  };

  /* =====================================================
     CANVAS RESOLUTION
  ===================================================== */

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;

    const dpr = Math.min(window.devicePixelRatio || 1, CONFIG.maxDpr);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    context.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (state.initialized) {
      lastTarget = null;
      wake();
    }
  }

  function setActive(active) {
    root.classList.toggle("id-aero-cursor-active", active);
  }

  /* =====================================================
     DEMAND-DRIVEN ANIMATION SCHEDULING
  ===================================================== */

  function wake() {
    if (destroyed || document.hidden) {
      return;
    }

    activeUntil = performance.now() + settleMs;

    clearTimeout(idleTimer);

    idleTimer = 0;

    if (frameId) {
      return;
    }

    lastFrame = 0;

    frameId = requestAnimationFrame(render);
  }

  function scheduleIdleCheck() {
    if (destroyed || document.hidden || !state.initialized || idleTimer) {
      return;
    }

    idleTimer = window.setTimeout(() => {
      idleTimer = 0;

      if (destroyed || document.hidden || !state.initialized) {
        return;
      }

      const target = document.elementFromPoint(state.targetX, state.targetY);

      if (!target) {
        reset();
        return;
      }

      const oldMode = state.mode;
      const oldDark = state.dark;
      const oldVisible = state.visible;

      inspectTarget(target, performance.now());

      state.visible = state.mode !== "native";

      const appearanceChanged =
        oldMode !== state.mode ||
        oldDark !== state.dark ||
        oldVisible !== state.visible;

      if (appearanceChanged) {
        wake();
      } else {
        scheduleIdleCheck();
      }
    }, idleCheckMs);
  }

  /* =====================================================
     RESET AND RESOURCE CLEANUP
  ===================================================== */

  function reset() {
    clearTimeout(idleTimer);

    idleTimer = 0;
    activeUntil = 0;
    lastFrame = 0;

    state.visible = false;
    state.initialized = false;
    state.pressed = false;
    state.dragging = false;
    state.selecting = false;

    state.opacity = 0;
    state.holdTime = 0;

    state.clickImpulse = 0;
    state.doubleImpulse = 0;
    state.scrollImpulse = 0;

    state.velocityX = 0;
    state.velocityY = 0;

    state.springVX = 0;
    state.springVY = 0;

    state.rotation = 0;
    state.rotationVelocity = 0;

    state.scale = 1;
    state.stretch = 1;
    state.squash = 1;

    state.mode = "default";
    state.dark = false;

    state.shape = BASE_SHAPE.map((point) => [...point]);

    state.trail.length = 0;
    state.particles.length = 0;

    lastTarget = null;
    lastSurfaceCheck = 0;
    lastScrollY = window.scrollY;

    setActive(false);

    context.clearRect(0, 0, width, height);

    if (frameId) {
      cancelAnimationFrame(frameId);

      frameId = 0;
    }
  }

  /* =====================================================
     ADAPTIVE CURSOR AND SURFACE DETECTION
  ===================================================== */

  function inspectTarget(target, now) {
    if (target === lastTarget && now - lastSurfaceCheck < 120) {
      return;
    }

    /*
      Temporarily restore native cursor styles
      so computed cursor detection stays accurate.
    */

    const wasActive = root.classList.contains("id-aero-cursor-active");

    if (wasActive) {
      setActive(false);
    }

    state.mode = state.selecting ? "native" : getInteraction(target);

    state.dark = isDarkSurface(target);

    lastTarget = target;
    lastSurfaceCheck = now;

    if (state.mode === "native") {
      state.visible = false;
      state.opacity = 0;

      state.trail.length = 0;
      state.particles.length = 0;

      context.clearRect(0, 0, width, height);
    }

    setActive(state.initialized && state.mode !== "native");
  }

  /* =====================================================
     PARTICLE CREATION
  ===================================================== */

  function createParticles(x, y, count, power = 1) {
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;

      const speed = (1.2 + Math.random() * 3.8) * power;

      state.particles.push({
        x,
        y,

        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,

        size: 0.6 + Math.random() * 1.5,

        life: 1,

        decay: 0.025 + Math.random() * 0.035,

        dark: state.dark,
      });
    }

    if (state.particles.length > CONFIG.maxParticles) {
      state.particles.splice(0, state.particles.length - CONFIG.maxParticles);
    }
  }

  /* =====================================================
     POINTER MOVEMENT
  ===================================================== */

  function onPointerMove(event) {
    if (event.pointerType !== "mouse") {
      reset();
      return;
    }

    const now = performance.now();

    if (!state.initialized) {
      state.x = event.clientX;
      state.y = event.clientY;

      state.previousX = event.clientX;
      state.previousY = event.clientY;

      state.targetX = event.clientX;
      state.targetY = event.clientY;

      state.initialized = true;
    }

    if (state.pressed && !(event.buttons & 1)) {
      state.pressed = false;
      state.dragging = false;
      state.selecting = false;
      state.holdTime = 0;

      lastTarget = null;
    }

    inspectTarget(event.target, now);

    state.targetX = event.clientX;
    state.targetY = event.clientY;

    state.visible = state.mode !== "native";

    if (state.pressed && Math.hypot(event.movementX, event.movementY) > 1) {
      state.dragging = true;
    }

    if (state.visible) {
      const previous = state.trail[state.trail.length - 1];

      if (
        !previous ||
        Math.hypot(previous.x - event.clientX, previous.y - event.clientY) >=
          1.5
      ) {
        state.trail.push({
          x: event.clientX,
          y: event.clientY,
          time: now,
          dark: state.dark,
        });

        if (state.trail.length > CONFIG.trailLength) {
          state.trail.shift();
        }
      }
    }

    setActive(state.visible);

    wake();
  }

  /* =====================================================
     CLICK AND HOLD INTERACTIONS
  ===================================================== */

  function onPointerDown(event) {
    if (
      event.pointerType !== "mouse" ||
      event.button !== 0 ||
      !state.initialized
    ) {
      return;
    }

    lastTarget = null;

    inspectTarget(event.target, performance.now());

    if (state.mode === "native") {
      return;
    }

    state.visible = true;
    state.pressed = true;
    state.holdTime = 0;
    state.clickImpulse = 1;

    createParticles(event.clientX, event.clientY, 10, 0.85);

    wake();
  }

  function onPointerUp(event) {
    if (event.pointerType !== "mouse" || (!state.pressed && !state.selecting)) {
      return;
    }

    state.pressed = false;
    state.dragging = false;
    state.selecting = false;
    state.holdTime = 0;

    state.clickImpulse = -0.65;

    lastTarget = null;

    inspectTarget(event.target, performance.now());

    state.visible = state.mode !== "native";

    wake();
  }

  function onDoubleClick(event) {
    if (!state.visible || state.mode === "native") {
      return;
    }

    state.doubleImpulse = 1;
    state.clickImpulse = 1.25;

    createParticles(event.clientX, event.clientY, 24, 1.45);

    wake();
  }

  /* =====================================================
     SCROLL INTERACTIONS
  ===================================================== */

  function onWheel(event) {
    if (!state.visible) {
      return;
    }

    state.scrollImpulse = clamp(
      state.scrollImpulse + event.deltaY * 0.003,
      -1.5,
      1.5,
    );

    wake();
  }

  function onScroll() {
    const currentY = window.scrollY;

    if (state.initialized) {
      state.scrollImpulse = clamp(
        state.scrollImpulse + (currentY - lastScrollY) * 0.004,
        -1.5,
        1.5,
      );

      lastTarget = null;

      wake();
    }

    lastScrollY = currentY;
  }

  /* =====================================================
     WINDOW AND ACCESSIBILITY EVENTS
  ===================================================== */

  function onPointerOut(event) {
    if (!event.relatedTarget) {
      reset();
    }
  }

  function onVisibilityChange() {
    if (document.hidden) {
      reset();
    }
  }

  function onSelectionChange() {
    const selection = window.getSelection();

    if (selection && !selection.isCollapsed && state.pressed) {
      state.selecting = true;
      state.mode = "native";
      state.visible = false;
      state.opacity = 0;

      state.trail.length = 0;
      state.particles.length = 0;

      lastTarget = null;

      setActive(false);

      context.clearRect(0, 0, width, height);

      wake();
    }
  }

  /* =====================================================
     TRAIL RENDERING
  ===================================================== */

  function drawTrail(now) {
    state.trail = state.trail.filter(
      (point) => now - point.time < CONFIG.trailLifetime,
    );

    if (state.trail.length < 2) {
      return;
    }

    context.lineCap = "round";
    context.lineJoin = "round";

    for (let i = 1; i < state.trail.length; i += 1) {
      const previous = state.trail[i - 1];
      const current = state.trail[i];

      const age = now - current.time;

      const life = 1 - age / CONFIG.trailLifetime;

      const progress = i / state.trail.length;

      const opacity = life * progress * 0.78 * state.opacity;

      const rgb = current.dark ? "147,197,253" : "37,99,235";

      context.beginPath();

      context.moveTo(previous.x, previous.y);

      context.lineTo(current.x, current.y);

      context.strokeStyle = `rgba(${rgb},${opacity})`;

      context.lineWidth = 0.35 + progress * life * 2.2;

      context.stroke();
    }
  }

  /* =====================================================
     PARTICLE RENDERING
  ===================================================== */

  function drawParticles(dt) {
    state.particles = state.particles.filter((particle) => particle.life > 0);

    for (const particle of state.particles) {
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;

      particle.vx *= Math.pow(0.94, dt);
      particle.vy *= Math.pow(0.94, dt);

      particle.vy += 0.025 * dt;

      particle.life -= particle.decay * dt;

      const life = Math.max(0, particle.life);

      const rgb = particle.dark ? "147,197,253" : "37,99,235";

      context.beginPath();

      context.arc(particle.x, particle.y, particle.size * life, 0, Math.PI * 2);

      context.fillStyle = `rgba(${rgb},${life * 0.85})`;

      context.fill();
    }
  }

  /* =====================================================
     AERO SHAPE DEFORMATION
  ===================================================== */

  function updateShape(speed, dt) {
    const hover = state.mode === "interactive";

    const loading = state.mode === "loading";

    const drag = state.dragging || state.mode === "drag";

    const energy = clamp(speed * 0.018 * CONFIG.intensity, 0, 0.75);

    const amount = 1 - Math.pow(0.8, dt);

    BASE_SHAPE.forEach(([x, y], index) => {
      let nx = x;
      let ny = y;

      if (index === 0 || index === 5) {
        nx = 0;
        ny = 0;
      } else {
        if (hover) {
          nx *= 1.1;
          ny *= 1.08;
        }

        if (drag) {
          nx *= 0.92;
          ny *= 1.18;
        }

        if (loading) {
          nx *= 0.9;
          ny *= 0.9;
        }

        nx += Math.sin(index * 1.8) * energy * 2.2;

        ny += Math.cos(index * 1.4) * energy * 1.8;
      }

      const point = state.shape[index];

      point[0] = lerp(point[0], nx, amount);

      point[1] = lerp(point[1], ny, amount);
    });
  }

  /* =====================================================
     AERO CURSOR DRAWING
  ===================================================== */

  function drawCursor(now) {
    if (state.opacity < 0.01) {
      return;
    }

    const shape = state.shape;

    const size = CONFIG.size / 28;

    const loading = state.mode === "loading";

    const loadingPulse = loading ? 1 + Math.sin(now * 0.008) * 0.09 : 1;

    context.save();

    context.globalAlpha = state.opacity;

    /*
      The cursor tip remains at the actual
      mouse position to preserve click accuracy.
    */

    context.translate(state.targetX, state.targetY);

    context.rotate(state.rotation);

    context.scale(
      size * state.scale * state.stretch * loadingPulse,

      size * state.scale * state.squash * loadingPulse,
    );

    context.beginPath();

    context.moveTo(shape[0][0], shape[0][1]);

    for (let i = 1; i < shape.length - 1; i += 1) {
      const current = shape[i];
      const next = shape[i + 1];

      const midX = (current[0] + next[0]) / 2;

      const midY = (current[1] + next[1]) / 2;

      context.quadraticCurveTo(current[0], current[1], midX, midY);
    }

    context.quadraticCurveTo(shape[5][0], shape[5][1], 0, 0);

    context.closePath();

    context.fillStyle = state.dark
      ? "rgba(219,234,254,0.18)"
      : "rgba(255,255,255,0.85)";

    context.strokeStyle = state.dark ? "#bfdbfe" : "#2563eb";

    context.lineWidth = 1.35;
    context.lineJoin = "round";

    context.shadowColor = state.dark
      ? "rgba(96,165,250,0.45)"
      : "rgba(37,99,235,0.18)";

    context.shadowBlur = 3;

    context.fill();
    context.stroke();

    context.restore();
  }

  /* =====================================================
     OPTIMIZED MAIN RENDER LOOP
  ===================================================== */

  function render(now) {
    frameId = 0;

    if (destroyed || document.hidden) {
      return;
    }

    const dt = lastFrame ? clamp((now - lastFrame) / 16.667, 0.25, 2) : 1;

    lastFrame = now;

    /*
      Recheck the element under the pointer
      while the animation engine is active.
    */

    if (state.initialized && (!lastTarget || now - lastSurfaceCheck > 120)) {
      const target = document.elementFromPoint(state.targetX, state.targetY);

      if (!target) {
        reset();
        return;
      }

      inspectTarget(target, now);

      state.visible = state.mode !== "native";
    }

    const blend = 1 - Math.pow(0.75, dt);

    const dx = state.targetX - state.previousX;

    const dy = state.targetY - state.previousY;

    state.velocityX = lerp(state.velocityX, dx / dt, blend);

    state.velocityY = lerp(state.velocityY, dy / dt, blend);

    state.previousX = state.targetX;
    state.previousY = state.targetY;

    state.springVX =
      (state.springVX + (state.targetX - state.x) * CONFIG.spring * dt) *
      Math.pow(CONFIG.damping, dt);

    state.springVY =
      (state.springVY + (state.targetY - state.y) * CONFIG.spring * dt) *
      Math.pow(CONFIG.damping, dt);

    state.x += state.springVX * dt;
    state.y += state.springVY * dt;

    const speed = Math.hypot(state.velocityX, state.velocityY);

    /*
      Hold compression saturates at 20
      normalized animation frames.
    */

    if (state.pressed) {
      state.holdTime = Math.min(20, state.holdTime + dt);
    }

    const compression = state.pressed
      ? Math.min(0.24, state.holdTime * 0.012)
      : 0;

    const hoverScale = state.mode === "interactive" ? 1.08 : 1;

    const targetScale = hoverScale - compression - state.clickImpulse * 0.14;

    state.scale = lerp(state.scale, targetScale, blend);

    state.stretch = lerp(
      state.stretch,

      1 + clamp(speed * 0.014, 0, 0.55) + (state.dragging ? 0.16 : 0),

      blend,
    );

    state.squash = lerp(
      state.squash,

      1 - clamp(speed * 0.006, 0, 0.24) + Math.abs(state.scrollImpulse) * 0.08,

      blend,
    );

    const targetRotation =
      clamp(state.velocityX * 0.025 + state.velocityY * 0.012, -0.7, 0.7) +
      state.scrollImpulse * 0.23 +
      Math.sin(state.doubleImpulse * Math.PI) * 1.8;

    state.rotationVelocity =
      (state.rotationVelocity + (targetRotation - state.rotation) * 0.2 * dt) *
      Math.pow(0.65, dt);

    state.rotation += state.rotationVelocity * dt;

    state.clickImpulse *= Math.pow(0.86, dt);

    state.doubleImpulse *= Math.pow(0.95, dt);

    state.scrollImpulse *= Math.pow(0.89, dt);

    state.opacity = lerp(
      state.opacity,
      state.visible ? 1 : 0,
      1 - Math.pow(0.65, dt),
    );

    updateShape(speed, dt);

    context.clearRect(0, 0, width, height);

    if (state.mode !== "native") {
      drawTrail(now);
      drawParticles(dt);
      drawCursor(now);
    }

    /*
      Keep rendering only while an effect
      requires additional animation frames.

      A stationary cursor retains its final
      canvas image instead of redrawing
      the same image indefinitely.
    */

    const effectsSettling = state.initialized && now < activeUntil;

    const loadingActive = state.visible && state.mode === "loading";

    const holdActive = state.visible && state.pressed && state.holdTime < 20;

    const fading = !state.visible && state.opacity > 0.01;

    const particlesActive = state.particles.length > 0;

    const trailActive = state.trail.length > 0;

    if (
      effectsSettling ||
      loadingActive ||
      holdActive ||
      fading ||
      particlesActive ||
      trailActive
    ) {
      frameId = requestAnimationFrame(render);
    } else {
      lastFrame = 0;

      scheduleIdleCheck();
    }
  }

  /* =====================================================
     ENGINE INITIALIZATION
  ===================================================== */

  resize();

  window.addEventListener("resize", resize);

  window.addEventListener("pointermove", onPointerMove, { passive: true });

  window.addEventListener("pointerdown", onPointerDown, { passive: true });

  window.addEventListener("pointerup", onPointerUp, { passive: true });

  window.addEventListener("pointercancel", reset);

  window.addEventListener("pointerout", onPointerOut);

  window.addEventListener("dblclick", onDoubleClick);

  window.addEventListener("wheel", onWheel, { passive: true });

  window.addEventListener("scroll", onScroll, {
    passive: true,
    capture: true,
  });

  window.addEventListener("blur", reset);

  document.addEventListener("visibilitychange", onVisibilityChange);

  document.addEventListener("selectionchange", onSelectionChange);

  /* =====================================================
     COMPLETE ENGINE DESTRUCTION
  ===================================================== */

  return function destroy() {
    destroyed = true;

    reset();

    window.removeEventListener("resize", resize);

    window.removeEventListener("pointermove", onPointerMove);

    window.removeEventListener("pointerdown", onPointerDown);

    window.removeEventListener("pointerup", onPointerUp);

    window.removeEventListener("pointercancel", reset);

    window.removeEventListener("pointerout", onPointerOut);

    window.removeEventListener("dblclick", onDoubleClick);

    window.removeEventListener("wheel", onWheel);

    window.removeEventListener("scroll", onScroll, true);

    window.removeEventListener("blur", reset);

    document.removeEventListener("visibilitychange", onVisibilityChange);

    document.removeEventListener("selectionchange", onSelectionChange);
  };
}
