import {reduced} from "./gate-motion.js?v=20261219";

/* hhstack.com-inspired trailing ring cursor with exponential damping,
   velocity-direction stretch & squash, contextual states, and click shockwave. */
(() => {
  const coarse = window.matchMedia("(hover: none), (pointer: coarse)");
  if (coarse.matches) return;


  const root = document.createElement("div");
  root.className = "hero-cursor";
  root.setAttribute("aria-hidden", "true");
  root.dataset.surface = document.body.classList.contains("paper-page")
    ? "light"
    : "dark";
  root.dataset.state = "idle";
  root.dataset.press = "false";

  const ring = document.createElement("div");
  ring.className = "hero-cursor-ring";
  const echo = document.createElement("div");
  echo.className = "hero-cursor-echo";
  const pulse = document.createElement("div");
  pulse.className = "hero-cursor-pulse";
  const dot = document.createElement("div");
  dot.className = "hero-cursor-dot";

  root.append(echo, pulse, ring, dot);
  document.body.append(root);

  let targetX = -100;
  let targetY = -100;
  let x = -100;
  let y = -100;
  let prevTargetX = -100;
  let prevTargetY = -100;
  let vx = 0;
  let vy = 0;
  let angle = 0;
  let scale = 1;
  let stretch = 0;
  let visible = false;
  let pressed = false;
  let state = "idle";
  let rafId = 0;
  let lastTime = performance.now();

  const STATE_SCALE = {
    idle: 1,
    cta: 0.82,
    logo: 0.8,
    interactive: 1.18,
  };

  function detectSurface(el) {
    if (!el) return root.dataset.surface;
    const zoned = el.closest("[data-cursor-surface]");
    if (zoned) return zoned.dataset.cursorSurface;
    if (el.closest(".footer") && document.body.classList.contains("paper-page"))
      return "dark";
    return document.body.classList.contains("paper-page") ? "light" : "dark";
  }

  function detectState(el) {
    if (!el) return "idle";
    const explicit = el.closest("[data-cursor]");
    if (explicit) return explicit.dataset.cursor;
    if (
      el.closest(
        "a, button, summary, input, textarea, [role='button'], .enlarge",
      )
    ) {
      return "cta";
    }
    return "idle";
  }

  function firePulse(color) {
    if (reduced.matches) return;
    pulse.style.borderColor =
      color ||
      (root.dataset.surface === "light"
        ? "rgba(26, 27, 25, 0.65)"
        : state === "logo" || state === "interactive"
          ? "rgba(255, 224, 158, 0.82)"
          : "rgba(242, 237, 226, 0.72)");
    pulse.animate(
      [
        { transform: `scale(${(scale * 0.88).toFixed(3)})`, opacity: 0.56 },
        { transform: `scale(${(scale * 1.58).toFixed(3)})`, opacity: 0 },
      ],
      { duration: 380, easing: "cubic-bezier(0.22, 0.72, 0.25, 1)" },
    );
  }

  function tick(now) {
    rafId = 0;
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    // Exponential damping (matching hhstack posRate: 16, scaleRate: 18)
    const posEase = reduced.matches ? 1 : 1 - Math.exp(-16 * dt);
    const scaleEase = reduced.matches ? 1 : 1 - Math.exp(-18 * dt);

    x += (targetX - x) * posEase;
    y += (targetY - y) * posEase;

    const dx = targetX - prevTargetX;
    const dy = targetY - prevTargetY;
    prevTargetX = targetX;
    prevTargetY = targetY;

    const rawSpeed = Math.hypot(dx, dy);
    const deadzoneSpeed = Math.max(0, rawSpeed - 2.5);
    const uiDamp = state === "cta" ? 0.12 : state === "logo" ? 0.35 : 1;
    const targetStretch = reduced.matches
      ? 0
      : Math.min(0.62, deadzoneSpeed * 0.022 * uiDamp);

    if (deadzoneSpeed > 0.2) {
      vx = dx;
      vy = dy;
      angle = Math.atan2(vy, vx);
    }

    stretch += (targetStretch - stretch) * (1 - Math.exp(-14 * dt));

    const speedBonus =
      state === "logo" && rawSpeed > 3 ? -0.06 : 0;
    const desiredScale =
      (STATE_SCALE[state] || 1) * (pressed ? 0.78 : 1) + speedBonus;
    scale += (desiredScale - scale) * scaleEase;

    const sx = scale * (1 + stretch);
    const sy = scale * (1 - 0.42 * stretch);
    const deg = (angle * 180) / Math.PI;

    root.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
    ring.style.transform = `rotate(${deg.toFixed(2)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;

    if (
      visible && !reduced.matches &&
      (Math.abs(targetX - x) > 0.08 ||
        Math.abs(targetY - y) > 0.08 ||
        Math.abs(desiredScale - scale) > 0.002 ||
        stretch > 0.002)
    ) {
      rafId = requestAnimationFrame(tick);
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) return;
    cancelAnimationFrame(rafId);
    rafId = 0;
    visible = false;
    root.classList.remove("is-visible");
  });

  function wake() {
    if (document.hidden || reduced.matches) return;
    if (!rafId) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  }

  window.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "touch") return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) {
        x = prevTargetX = targetX;
        y = prevTargetY = targetY;
        visible = true;
        root.classList.add("is-visible");
      }
      const under = e.target instanceof Element ? e.target : null;
      const nextState = detectState(under);
      const nextSurface = detectSurface(under);
      if (nextState !== state) {
        state = nextState;
        root.dataset.state = state;
      }
      if (nextSurface !== root.dataset.surface) {
        root.dataset.surface = nextSurface;
      }
      wake();
    },
    { passive: true },
  );

  window.addEventListener(
    "pointerdown",
    (e) => {
      if (e.pointerType === "touch") return;
      pressed = true;
      root.dataset.press = "true";
      wake();
    },
    { passive: true },
  );

  window.addEventListener(
    "pointerup",
    (e) => {
      if (e.pointerType === "touch") return;
      pressed = false;
      root.dataset.press = "false";
      firePulse();
      wake();
    },
    { passive: true },
  );

  document.addEventListener("pointerleave", () => {
    visible = false;
    root.classList.remove("is-visible");
  });

  window.addEventListener("blur", () => {
    pressed = false;
    root.dataset.press = "false";
    visible = false;
    root.classList.remove("is-visible");
  });

  // Allow scene interactions to trigger tinted shockwaves or diving z-index
  window.addEventListener("cursor-pulse", (e) => {
    firePulse(e.detail?.color);
  });

  window.addEventListener("cursor-diving", (e) => {
    root.classList.toggle("is-diving", Boolean(e.detail));
  });
})();
