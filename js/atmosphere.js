import {pixelRatio, watchVisibility} from "./motion.js?v=20261219";
// Draw the light in a single pass. Only scroll input moves the architecture.
const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const smooth = (v, a, b) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// Document offset that ignores transforms, so cached layout survives the fold.
export function pageTop(el) {
  let y = 0;
  for (let node = el; node; node = node.offsetParent) y += node.offsetTop;
  return y;
}

// ScreenBelt: cards ride a conveyor that bends back over a cylinder in the
// top third of the viewport. Fold angle theta(u) eases toward TM without
// ever reaching it, so the exit fade always lands before the card is edge-on.
const TM = 1.32, TE = 2.3, P = 2.4;
const FOLD_LINE = 0.34;
const THETA_END = TM * (1 - Math.exp(-TE / TM));

function beltPose(top, h, view) {
  // Tall cards would already cross the 34% line while centred, so the fold
  // line drops just enough to keep the centred card perfectly flat.
  const fold = Math.min(view * FOLD_LINE, Math.max(view * 0.12, (view - h) / 2 - 8));
  const rise = (1 - clamp((view - top) / (view * 0.42))) ** 2;
  const u = clamp((fold - top) / (fold + h * 0.9));
  const theta = TM * (1 - Math.exp(-(TE * u ** P) / TM));
  const s = Math.sin(theta);
  return {
    rx: theta * 57.29578 - 5 * rise,
    z: -32 * rise - s * h * 0.2,
    y: -s * h * 0.05,
    cf: 0.72 * theta / THETA_END,
    exit: 1 - smooth(u, 0.6, 0.97)
  };
}

export function atmosphere(canvas, toggle, gallery, ending) {
  const ctx = canvas.getContext("2d");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const scene = document.querySelector(".architecture");
  const corridor = document.querySelector(".corridor");
  const cards = [...document.querySelectorAll(".portal")];
  // Each shaft starts along the upper right windows and falls toward the aisle.
  const beams = [
    {x: 0.92, slope: 0.86, width: 0.046, alpha: 0.045},
    {x: 1.01, slope: 0.91, width: 0.072, alpha: 0.07},
    {x: 1.13, slope: 0.96, width: 0.032, alpha: 0.055},
    {x: 1.24, slope: 1.02, width: 0.086, alpha: 0.04}
  ];
  const dust = Array.from({length: 94}, () => ({
    x: Math.random(), y: Math.random(), depth: Math.random(), phase: Math.random() * 6.28
  }));
  let paused = false, stopped = true, visible = false, active = false;
  let width, height, fade, frame, scrollFrame, lastTime, time = 0;
  let layout = [], corridorTop = 0;
  const written = cards.map(() => ({}));

  function draw() {
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    for (const beam of beams) {
      ctx.save();
      const slope = beam.slope + 0.012 * Math.sin(time * 0.12 + beam.x);
      ctx.transform(1, 0, -slope * width / height, 1, width * beam.x, 0);
      const spread = width * beam.width;
      const ray = ctx.createLinearGradient(-spread, 0, spread, 0);
      ray.addColorStop(0, "rgba(224, 228, 235, 0)");
      ray.addColorStop(0.52, `rgba(224, 228, 235, ${beam.alpha})`);
      ray.addColorStop(1, "rgba(224, 228, 235, 0)");
      ctx.fillStyle = ray;
      ctx.fillRect(-spread, 0, spread * 2, height);
      ctx.restore();
    }
    ctx.globalCompositeOperation = "destination-in";
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
    for (const p of dust) {
      const x = p.x * width + Math.cos(time * 0.21 + p.phase) * 20;
      const y = height - (p.y * height + time * (2 + 5 * p.depth)) % height;
      const radius = 0.45 + 1.1 * p.depth;
      ctx.globalAlpha = 0.56 + 0.32 * Math.sin(time * 0.65 + p.phase);
      ctx.fillStyle = p.depth < 0.14 ? "rgba(217, 184, 120, 0.64)" : "rgba(240, 236, 228, 0.42)";
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function animate(now) {
    if (now - lastTime >= 1000 / 30) {
      time += Math.min(70, now - lastTime) / 1000;
      lastTime = now;
      draw();
    }
    frame = requestAnimationFrame(animate);
  }

  // Layout reads happen here only, never inside the scroll frame.
  function measure() {
    layout = cards.map(el => ({top: pageTop(el), h: el.offsetHeight}));
    corridorTop = pageTop(corridor);
    ending?.measure();
  }

  function perspective() {
    scrollFrame = 0;
    if (!active) return;
    // Read and compute everything first…
    const y = scrollY;
    const poses = layout.map(({top, h}) => beltPose(top - y, h, height));
    const progress = ending ? ending.update(y) : 0;
    const scale = 1 + Math.min(y / (height * 2), 1) * 0.09 + 0.13 * smooth(progress, 0.18, 0.86);
    // …then write, skipping values that did not change.
    scene.style.transform = `scale(${scale.toFixed(4)})`;
    if (progress === 0) {
      corridor.style.perspectiveOrigin = `50% ${Math.round(y - corridorTop + height * 0.5)}px`;
    }
    poses.forEach((pose, i) => {
      const card = cards[i], last = written[i];
      const transform = `translate3d(0, ${pose.y.toFixed(2)}px, ${pose.z.toFixed(2)}px) rotateX(${pose.rx.toFixed(3)}deg)`;
      const cf = pose.cf.toFixed(3), exit = pose.exit.toFixed(3);
      const events = pose.exit < 0.15 ? "none" : "";
      if (last.transform !== transform) card.style.transform = last.transform = transform;
      if (last.cf !== cf) card.style.setProperty("--cf", last.cf = cf);
      if (last.exit !== exit) card.style.setProperty("--exit", last.exit = exit);
      if (last.events !== events) card.style.pointerEvents = last.events = events;
    });
  }

  function resize() {
    width = innerWidth;
    height = innerHeight;
    const ratio = pixelRatio(width, height);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    fade = ctx.createLinearGradient(0, 0, 0, height);
    fade.addColorStop(0, "transparent");
    fade.addColorStop(0.24, "black");
    fade.addColorStop(0.82, "transparent");
    measure();
    if (visible) draw();
    perspective();
  }

  function rest() {
    scene.style.removeProperty("transform");
    corridor.style.removeProperty("perspective-origin");
    cards.forEach((card, i) => {
      for (const prop of ["transform", "--cf", "--exit", "pointer-events"]) card.style.removeProperty(prop);
      written[i] = {};
    });
  }

  function sync() {
    cancelAnimationFrame(frame);
    cancelAnimationFrame(scrollFrame);
    scrollFrame = 0;
    const still = paused || reduce.matches;
    const changed = still !== stopped;
    stopped = still;
    document.documentElement.classList.toggle("still", still);
    toggle.setAttribute("aria-label", reduce.matches ? "Animasi dijeda sesuai pengaturan perangkat" :
      paused ? "Putar animasi" : "Jeda animasi");
    toggle.disabled = reduce.matches;
    active = visible && !still && !gallery.open && !document.querySelector("dialog[open]");
    ending?.sync(still);
    if (changed) measure();
    if (still) {
      rest();
      if (visible) draw();
    } else if (active) {
      lastTime = performance.now();
      perspective();
      frame = requestAnimationFrame(animate);
    }
  }

  toggle.addEventListener("click", () => { paused = !paused; sync(); });
  reduce.addEventListener("change", sync);
  watchVisibility(canvas, value => { visible = value; sync(); });
  window.addEventListener("resize", resize);
  window.addEventListener("scroll", () => {
    if (active && !scrollFrame) scrollFrame = requestAnimationFrame(perspective);
  }, {passive: true});
  // Fonts and lazy images can change card heights after the first measure.
  new ResizeObserver(() => { measure(); perspective(); }).observe(document.querySelector(".overview"));
  resize();
  sync();
  return sync;
}
