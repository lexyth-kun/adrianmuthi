import {pixelRatio, watchVisibility} from "./motion.js?v=20261219";
// The closing stage after the four cards: an edge cue, a moonlit arch of
// faceted light that parts around the pointer and the copy, the "next chapter"
// call to action, and a held monogram that opens a small room of light.
import {pageTop} from "./atmosphere.js?v=20261219";

const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const smooth = (v, a, b) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;
const GOLD = [217, 184, 120], EMBER = [255, 226, 168], MOON = [230, 226, 216];

// Track one pointer or finger in viewport coordinates, including while the
// finger is scrolling the page (pointer events are cancelled by panning).
function trackPointer(target = window) {
  const state = {x: 0, y: 0, active: false};
  const set = (x, y) => { state.x = x; state.y = y; state.active = true; };
  target.addEventListener("pointermove", e => { if (e.pointerType !== "touch") set(e.clientX, e.clientY); }, {passive: true});
  target.addEventListener("pointerdown", e => set(e.clientX, e.clientY), {passive: true});
  target.addEventListener("touchstart", e => set(e.touches[0].clientX, e.touches[0].clientY), {passive: true});
  target.addEventListener("touchmove", e => set(e.touches[0].clientX, e.touches[0].clientY), {passive: true});
  const release = () => { state.active = false; };
  target.addEventListener("touchend", release, {passive: true});
  target.addEventListener("touchcancel", release, {passive: true});
  document.documentElement.addEventListener("pointerleave", release);
  window.addEventListener("blur", release);
  return state;
}

function glowSprite(rgb) {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 64;
  const g = sprite.getContext("2d");
  const fill = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  fill.addColorStop(0, `rgba(${rgb}, 0.55)`);
  fill.addColorStop(0.35, `rgba(${rgb}, 0.16)`);
  fill.addColorStop(1, `rgba(${rgb}, 0)`);
  g.fillStyle = fill;
  g.fillRect(0, 0, 64, 64);
  return sprite;
}

// Lancet arch: two arcs centred on the springline, meeting in a point.
function lancet(cx, base, spring, apex, half) {
  const rise = spring - apex;
  const c = (rise * rise - half * half) / (2 * half);
  const radius = half + c;
  const end = Math.atan2(-rise, -c);
  const jamb = base - spring, arc = radius * (end + Math.PI);
  const total = 2 * (jamb + arc);
  return {
    point(t) {
      let d = t * total, side = -1;
      if (d > total / 2) { d = total - d; side = 1; }
      if (d < jamb) return [cx + side * half, base - d];
      const phi = -Math.PI + (d - jamb) / radius;
      return [cx - side * (c + radius * Math.cos(phi)), spring + radius * Math.sin(phi)];
    },
    trace(ctx) {
      ctx.moveTo(cx - half, base);
      ctx.lineTo(cx - half, spring);
      ctx.arc(cx + c, spring, radius, Math.PI, Math.PI + (end + Math.PI));
      ctx.arc(cx - c, spring, radius, -(end + Math.PI), 0);
      ctx.lineTo(cx + half, base);
    }
  };
}

function particleField(canvas) {
  const ctx = canvas.getContext("2d");
  const sprites = [glowSprite(GOLD), glowSprite(EMBER), glowSprite(MOON)];
  const colors = [GOLD, EMBER, MOON];
  let W = 1, H = 1, parts = [], outer, inner, time = 0;
  let rings = [];
  const view = {assemble: 1, reveal: 1, shift: 0, rects: [], offset: 0};

  function seed() {
    const small = W < 700;
    const count = small ? 124 : 156;
    const base = H * 0.97, spring = H * (small ? 0.4 : 0.44), apex = H * (small ? 0.075 : 0.07);
    const half = Math.min(small ? W / 2 - 14 : W * 0.3, (spring - apex) * 0.9, 340);
    outer = lancet(W / 2, base, spring, apex, half);
    inner = lancet(W / 2, base, spring + H * 0.03, apex + H * 0.09, half * 0.8);
    parts = Array.from({length: count}, (_, i) => {
      const ring = i < count * 0.42 ? outer : i < count * 0.64 ? inner : null;
      const order = ring === outer ? i / (count * 0.42) : ring ? (i - count * 0.42) / (count * 0.22) : 0;
      const [ax, ay] = ring ? ring.point(order) : [Math.random() * W, Math.random() * H];
      const sx = Math.random() * W, sy = Math.random() * H;
      const tone = Math.random();
      return {
        ring: ring === outer ? 1 : ring ? 2 : 0, order,
        ax: ax + (Math.random() - 0.5) * 8, ay: ay + (Math.random() - 0.5) * 8, sx, sy,
        x: sx, y: sy, vx: 0, vy: 0,
        size: (ring ? 1.6 : 1.1) + Math.random() * (ring ? 2.4 : 1.8),
        spin: Math.random() * TAU, turn: (Math.random() - 0.5) * 0.6,
        phase: Math.random() * TAU, drift: 3 + Math.random() * 9,
        color: tone < 0.48 ? 0 : tone < 0.7 ? 1 : 2
      };
    });
    rings = [1, 2].map(ring => parts.filter(p => p.ring === ring));
    settle();
  }

  function home(p) {
    const a = p.ring ? view.assemble : 0;
    return [
      lerp(p.sx, p.ax, a) + Math.cos(time * 0.4 + p.phase) * p.drift,
      lerp(p.sy, p.ay, a) + Math.sin(time * 0.33 + p.phase) * p.drift
    ];
  }

  function settle() {
    for (const p of parts) [p.x, p.y] = home(p);
  }

  function step(dt, pointer) {
    time += dt / 60;
    const reach = W < 700 ? 96 : 150, pad = 16;
    const strength = view.reveal;
    for (const p of parts) {
      const [hx, hy] = home(p);
      let fx = (hx - p.x) * 0.035, fy = (hy - p.y) * 0.035;
      if (pointer.power > 0.01) {
        const dx = p.x - pointer.x, dy = p.y - pointer.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d < reach) {
          const f = (1 - d / reach) ** 2 * 3.2 * pointer.power;
          fx += dx / d * f;
          fy += dy / d * f;
        }
      }
      if (strength > 0.05) {
        for (const r of view.rects) {
          const top = r.y + view.shift - pad, bottom = r.y + r.h + view.shift + pad;
          const left = r.x - pad, right = r.x + r.w + pad;
          if (p.x < left || p.x > right || p.y < top || p.y > bottom) continue;
          const push = [p.x - left, right - p.x, p.y - top, bottom - p.y];
          const m = Math.min(...push), f = Math.min(m, 36) * 0.06 * strength;
          if (m === push[0]) fx -= f; else if (m === push[1]) fx += f;
          else if (m === push[2]) fy -= f; else fy += f;
        }
      }
      p.vx = (p.vx + fx * dt) * 0.86 ** dt;
      p.vy = (p.vy + fy * dt) * 0.86 ** dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.spin += p.turn * 0.02 * dt + (Math.abs(p.vx) + Math.abs(p.vy)) * 0.01;
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    const a = view.assemble;
    if (outer && a > 0.01) {
      // Moonlight pouring through the arch, faint as breath.
      ctx.save();
      ctx.beginPath();
      outer.trace(ctx);
      ctx.closePath();
      const moon = ctx.createLinearGradient(0, H * 0.05, 0, H);
      moon.addColorStop(0, `rgba(${MOON}, ${0.085 * a})`);
      moon.addColorStop(0.55, `rgba(${MOON}, ${0.03 * a})`);
      moon.addColorStop(1, `rgba(${MOON}, 0)`);
      ctx.fillStyle = moon;
      ctx.fill();
      ctx.restore();
      // Tracery: join neighbours along each ring so the arch stretches like thread.
      ctx.lineWidth = 0.8;
      for (const ring of [1, 2]) {
        const list = rings[ring - 1];
        ctx.strokeStyle = `rgba(${ring === 1 ? GOLD : MOON}, ${(ring === 1 ? 0.2 : 0.11) * a ** 4})`;
        ctx.beginPath();
        list.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
        ctx.stroke();
      }
    }
    ctx.globalCompositeOperation = "lighter";
    for (const p of parts) {
      const twinkle = 0.55 + 0.45 * Math.sin(time * 1.7 + p.phase);
      const r = p.size * 7;
      ctx.globalAlpha = twinkle * 0.8;
      ctx.drawImage(sprites[p.color], p.x - r, p.y - r, r * 2, r * 2);
    }
    ctx.globalCompositeOperation = "source-over";
    // Each mote is a cut gem: a lit facet and a shadowed facet.
    for (const p of parts) {
      const c = colors[p.color], s = p.size, cos = Math.cos(p.spin), sin = Math.sin(p.spin);
      const pt = (x, y) => [p.x + x * cos - y * sin, p.y + x * sin + y * cos];
      const top = pt(0, -s * 1.7), right = pt(s, 0), bottom = pt(0, s * 1.7), left = pt(-s, 0);
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = `rgb(${c})`;
      ctx.beginPath(); ctx.moveTo(...top); ctx.lineTo(...right); ctx.lineTo(...bottom); ctx.closePath(); ctx.fill();
      ctx.fillStyle = `rgba(${c.map(v => v * 0.45 | 0)}, 1)`;
      ctx.beginPath(); ctx.moveTo(...top); ctx.lineTo(...left); ctx.lineTo(...bottom); ctx.closePath(); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  return {
    view,
    resize(w, h) {
      if (!w || !h) return;
      const ratio = pixelRatio(w, h);
      if (parts.length && w === W && h === H && canvas.width === Math.round(w * ratio)) return;
      const reseed = Math.abs(w - W) > 1 || Math.abs(h - H) > 120 || !parts.length;
      W = w; H = h;
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (reseed) seed();
      draw();
    },
    step, draw, settle
  };
}

// Press and hold for ~0.8s; keyboard activation opens straight away.
function holdKey(key, open, isStill) {
  const fill = key.querySelector(".fill");
  const length = 2 * Math.PI * 54;
  let value = 0, holding = false, start = 0, raf = 0;
  const paint = () => { fill.style.strokeDashoffset = (length * (1 - value)).toFixed(2); };
  function tick(now) {
    if (holding) {
      value = Math.min(1, (now - start) / 800);
      if (value >= 1) {
        holding = false;
        value = 0;
        paint();
        raf = 0;
        key.classList.remove("holding");
        open();
        return;
      }
    } else {
      value = Math.max(0, value - 0.05);
    }
    paint();
    raf = value > 0 || holding ? requestAnimationFrame(tick) : 0;
  }
  key.addEventListener("pointerdown", e => {
    if (e.button || isStill()) return;
    holding = true;
    start = performance.now() - value * 800;
    key.classList.add("holding");
    key.setPointerCapture?.(e.pointerId);
    if (!raf) raf = requestAnimationFrame(tick);
  });
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    key.addEventListener(type, () => {
      holding = false;
      key.classList.remove("holding");
      if (!raf && value > 0) raf = requestAnimationFrame(tick);
    });
  }
  key.addEventListener("click", e => { if (e.detail === 0 || isStill()) open(); });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) return;
    cancelAnimationFrame(raf);
    raf = value = 0;
    holding = false;
    key.classList.remove("holding");
    paint();
  });
  key.addEventListener("contextmenu", e => e.preventDefault());
  paint();
}

// Three generative rooms drawn on one canvas, all steered by the hand.
const MODES = ["Sinar Katedral", "Tenun Emas Malam", "Prisma Obsidian"];

function sanctumRoom(dialog, isStill, onChange) {
  const canvas = dialog.querySelector(".sanctum-canvas");
  const ctx = canvas.getContext("2d");
  const name = dialog.querySelector("#sanctum-name");
  const count = dialog.querySelector(".sanctum-count");
  const next = dialog.querySelector(".sanctum-next");
  const pointer = trackPointer(dialog);
  const hand = {x: 0, y: 0};
  let W = 1, H = 1, mode = 0, frame = 0, last = 0, time = 0;
  let motes = [], shards = [], visible = false;

  function size() {
    W = innerWidth; H = innerHeight;
    const ratio = pixelRatio(W, H);
    canvas.width = Math.round(W * ratio);
    canvas.height = Math.round(H * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    hand.x = W * 0.5; hand.y = H * 0.62;
    motes = Array.from({length: W < 700 ? 170 : 260}, () => ({
      x: Math.random() * W, y: Math.random() * H, v: 0.15 + Math.random() * 0.5,
      phase: Math.random() * TAU, size: 0.6 + Math.random() * 1.6
    }));
    const cell = W < 700 ? 64 : 92;
    const cols = Math.ceil(W / cell) + 1, rows = Math.ceil(H / cell) + 1;
    const grid = [];
    for (let r = 0; r <= rows; r++) {
      for (let c = 0; c <= cols; c++) {
        const edge = r === 0 || c === 0 || r === rows || c === cols;
        grid.push({
          x: c * cell + (edge ? 0 : (Math.random() - 0.5) * cell * 0.7) - cell * 0.5,
          y: r * cell + (edge ? 0 : (Math.random() - 0.5) * cell * 0.7) - cell * 0.5,
          phase: Math.random() * TAU
        });
      }
    }
    shards = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = r * (cols + 1) + c, a = grid[i], b = grid[i + 1], d = grid[i + cols + 1], e = grid[i + cols + 2];
        const tris = (r + c) % 2 ? [[a, b, e], [a, e, d]] : [[a, b, d], [b, e, d]];
        for (const pts of tris) {
          const angle = Math.random() * TAU, tone = Math.random();
          shards.push({pts, nx: Math.cos(angle), ny: Math.sin(angle),
            tint: tone < 0.62 ? GOLD : tone < 0.9 ? MOON : [150, 104, 52], depth: 0.35 + Math.random() * 0.65});
        }
      }
    }
  }

  function cathedral() {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#0b0c0f");
    bg.addColorStop(1, "#060708");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    const ww = Math.min(W * 0.2, 170, H * 0.15), wh = ww * 1.9;
    const sx = W * 0.5, sy = H * 0.05 + wh * 0.5;
    // Halo behind the window, then the lancet glass, mullions and rose.
    const halo = ctx.createRadialGradient(sx, sy, 0, sx, sy, ww * 2.4);
    halo.addColorStop(0, "rgba(255, 226, 168, 0.12)");
    halo.addColorStop(1, "rgba(255, 226, 168, 0)");
    ctx.fillStyle = halo;
    ctx.fillRect(sx - ww * 2.4, sy - ww * 2.4, ww * 4.8, ww * 4.8);
    const win = lancet(sx, sy + wh * 0.5, sy - wh * 0.05, sy - wh * 0.5, ww / 2);
    ctx.beginPath(); win.trace(ctx); ctx.closePath();
    const glass = ctx.createLinearGradient(0, sy - wh * 0.5, 0, sy + wh * 0.5);
    glass.addColorStop(0, "rgba(255, 226, 168, 0.62)");
    glass.addColorStop(1, "rgba(230, 226, 216, 0.2)");
    ctx.fillStyle = glass; ctx.fill();
    ctx.strokeStyle = "#07080a"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(sx, sy - wh * 0.08); ctx.lineTo(sx, sy + wh * 0.5);
    ctx.moveTo(sx - ww / 2, sy + wh * 0.16); ctx.lineTo(sx + ww / 2, sy + wh * 0.16); ctx.stroke();
    ctx.beginPath(); ctx.arc(sx, sy - wh * 0.22, ww * 0.17, 0, TAU); ctx.stroke();
    // Volumetric shafts leave across the glass and swing toward the hand.
    const oy = sy + wh * 0.2;
    const aim = Math.atan2(hand.y - oy, hand.x - sx);
    const length = Math.hypot(W, H) * 1.3;
    ctx.globalCompositeOperation = "lighter";
    const shafts = [];
    for (let i = 0; i < 7; i++) {
      const angle = aim + (i - 3) * 0.06 + Math.sin(time * 0.3 + i * 1.7) * 0.015;
      const ox = sx + (i - 3) / 3 * ww * 0.36;
      shafts.push(angle);
      for (const [spread, alpha] of [[0.07, 0.035], [0.028, 0.075]]) {
        const width = spread * (W < 700 ? 1.4 : 1) * (0.8 + 0.4 * Math.abs(Math.sin(i * 2.3)));
        const ray = ctx.createLinearGradient(ox, oy, ox + Math.cos(angle) * length * 0.75, oy + Math.sin(angle) * length * 0.75);
        ray.addColorStop(0, `rgba(255, 226, 168, ${alpha * 0.5})`);
        ray.addColorStop(0.12, `rgba(255, 226, 168, ${alpha})`);
        ray.addColorStop(1, "rgba(255, 226, 168, 0)");
        ctx.fillStyle = ray;
        ctx.beginPath();
        ctx.moveTo(ox - ww * 0.06, oy);
        ctx.lineTo(ox + Math.cos(angle - width) * length, oy + Math.sin(angle - width) * length);
        ctx.lineTo(ox + Math.cos(angle + width) * length, oy + Math.sin(angle + width) * length);
        ctx.lineTo(ox + ww * 0.06, oy);
        ctx.fill();
      }
    }
    // A pool of light where the shafts meet the hand.
    const pool = ctx.createRadialGradient(hand.x, hand.y, 0, hand.x, hand.y, Math.min(W, H) * 0.32);
    pool.addColorStop(0, "rgba(255, 226, 168, 0.12)");
    pool.addColorStop(1, "rgba(255, 226, 168, 0)");
    ctx.fillStyle = pool;
    ctx.fillRect(0, 0, W, H);
    // Gold dust only shows where a shaft catches it.
    for (const m of motes) {
      const angle = Math.atan2(m.y - oy, m.x - sx);
      let lit = 0;
      for (const a of shafts) lit = Math.max(lit, Math.exp(-((angle - a) ** 2) / 0.006));
      const size = m.size * (1 + lit * 0.8);
      ctx.globalAlpha = 0.08 + 0.92 * lit * (0.65 + 0.35 * Math.sin(time * 2 + m.phase));
      ctx.fillStyle = lit > 0.35 ? "#ffe2a8" : "#e6e2d8";
      ctx.fillRect(m.x, m.y, size, size);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

  function weave() {
    ctx.fillStyle = "#07080a";
    ctx.fillRect(0, 0, W, H);
    const reach = Math.min(W, H) * 0.22;
    const sheen = ctx.createRadialGradient(hand.x, hand.y, 0, hand.x, hand.y, Math.max(W, H) * 0.7);
    sheen.addColorStop(0, "rgba(255, 226, 168, 0.95)");
    sheen.addColorStop(0.25, "rgba(217, 184, 120, 0.5)");
    sheen.addColorStop(1, "rgba(217, 184, 120, 0.08)");
    const silver = ctx.createRadialGradient(hand.x, hand.y, 0, hand.x, hand.y, Math.max(W, H) * 0.8);
    silver.addColorStop(0, "rgba(230, 226, 216, 0.55)");
    silver.addColorStop(1, "rgba(230, 226, 216, 0.05)");
    const part = (x, y) => {
      const dx = x - hand.x, dy = y - hand.y;
      return Math.exp(-(dx * dx + dy * dy) / (2 * reach * reach));
    };
    ctx.lineWidth = 1;
    const rows = W < 700 ? 30 : 42, step = W < 700 ? 10 : 14;
    ctx.strokeStyle = sheen;
    for (let i = 0; i < rows; i++) {
      const y0 = (i + 0.5) / rows * H;
      ctx.beginPath();
      for (let x = -step; x <= W + step; x += step) {
        const wave = Math.sin(x * 0.006 + time * 0.8 + i * 0.42) * 16 + Math.sin(x * 0.017 - time * 1.3 + i) * 5;
        const y = y0 + wave + Math.sign(y0 - hand.y || 1) * part(x, y0) * reach * 0.55;
        x === -step ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.strokeStyle = silver;
    ctx.globalAlpha = 0.7;
    const cols = W < 700 ? 16 : 26;
    for (let i = 0; i < cols; i++) {
      const x0 = (i + 0.5) / cols * W;
      ctx.beginPath();
      for (let y = -step; y <= H + step; y += step) {
        const wave = Math.sin(y * 0.008 - time * 0.6 + i * 0.7) * 12;
        const x = x0 + wave + Math.sign(x0 - hand.x || 1) * part(x0, y) * reach * 0.45;
        y === -step ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function prism() {
    ctx.fillStyle = "#060708";
    ctx.fillRect(0, 0, W, H);
    const reach = Math.max(W, H) * 0.55;
    ctx.lineJoin = "round";
    for (const s of shards) {
      const pts = s.pts.map(p => {
        let x = p.x + Math.sin(time * 0.5 + p.phase) * 3, y = p.y + Math.cos(time * 0.4 + p.phase) * 3;
        const dx = x - hand.x, dy = y - hand.y, d = Math.hypot(dx, dy) || 1;
        const lens = Math.max(0, 1 - d / 160) * 18;
        return [x + dx / d * lens, y + dy / d * lens];
      });
      const cx = (pts[0][0] + pts[1][0] + pts[2][0]) / 3, cy = (pts[0][1] + pts[1][1] + pts[2][1]) / 3;
      const lx = hand.x - cx, ly = hand.y - cy, d = Math.hypot(lx, ly) || 1;
      const facing = Math.max(0, (s.nx * lx + s.ny * ly) / d);
      const glow = facing ** 2 * Math.max(0, 1 - d / reach) * s.depth;
      const [r, g, b] = s.tint;
      ctx.fillStyle = `rgb(${10 + r * glow * 0.62 | 0}, ${11 + g * glow * 0.62 | 0}, ${14 + b * glow * 0.62 | 0})`;
      ctx.beginPath();
      ctx.moveTo(...pts[0]); ctx.lineTo(...pts[1]); ctx.lineTo(...pts[2]); ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = `rgba(217, 184, 120, ${0.05 + glow * 0.7})`;
      ctx.stroke();
    }
    const halo = ctx.createRadialGradient(hand.x, hand.y, 0, hand.x, hand.y, 220);
    halo.addColorStop(0, "rgba(255, 226, 168, 0.16)");
    halo.addColorStop(1, "rgba(255, 226, 168, 0)");
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "source-over";
  }

  const painters = [cathedral, weave, prism];

  function render() {
    painters[mode]();
  }

  function loop(now) {
    const dt = Math.min(3, (now - last) / 16.67 || 1);
    last = now;
    const target = pointer.active ? pointer : {x: W * 0.5 + Math.cos(time * 0.25) * W * 0.18, y: H * 0.6 + Math.sin(time * 0.31) * H * 0.12};
    hand.x = lerp(hand.x, target.x, 1 - 0.88 ** dt);
    hand.y = lerp(hand.y, target.y, 1 - 0.88 ** dt);
    time += dt / 60;
    for (const m of motes) {
      m.y -= m.v * dt * 0.4;
      m.x += Math.sin(time + m.phase) * 0.2 * dt + (m.x - hand.x) * 0.0006 * dt;
      if (m.y < -4) { m.y = H + 4; m.x = Math.random() * W; }
    }
    render();
    frame = requestAnimationFrame(loop);
  }

  function label() {
    const n = String(mode + 1).padStart(2, "0");
    name.textContent = MODES[mode];
    count.textContent = `${n} / 03`;
    next.textContent = `${n} / 03 · Berikutnya ↻`;
  }

  function sync() {
    cancelAnimationFrame(frame);
    frame = 0;
    if (!dialog.open || !visible || isStill()) return;
    last = performance.now();
    frame = requestAnimationFrame(loop);
  }
  watchVisibility(canvas, value => { visible = value; sync(); });
  next.addEventListener("click", () => {
    mode = (mode + 1) % MODES.length;
    label();
    render();
    window.CastleAudio?.playClick();
  });
  dialog.querySelector(".sanctum-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => {
    cancelAnimationFrame(frame);
    frame = 0;
    onChange();
  });
  window.addEventListener("resize", () => { if (dialog.open) { size(); render(); } });

  function open() {
    if (dialog.open) return;
    size();
    label();
    dialog.showModal();
    onChange();
    render();
    window.CastleAudio?.playClick();
  }
  return {open, sync};
}

export function finale({onDialog = () => {}} = {}) {
  const section = document.querySelector(".ending");
  if (!section) return null;
  const pin = section.querySelector(".ending-pin");
  const canvas = section.querySelector(".ending-field");
  const avoid = [...section.querySelectorAll("[data-ending-avoid]")];
  const key = section.querySelector(".monogram-key");
  const sanctum = document.querySelector(".noir-sanctum");
  const field = particleField(canvas);
  const pointer = trackPointer();
  const ripple = {x: -1e4, y: -1e4, power: 0};
  let still = true, visible = false, frame = 0, last = 0;
  let top = 0, span = 1, H = innerHeight, lift = 0, base = [], pinTop = 0;
  const written = {};

  const room = sanctumRoom(sanctum, () => still, onDialog);
  holdKey(key, room.open, () => still);
  const hint = section.querySelector("#egg-hint");
  const holdHint = hint.innerHTML;
  let fieldWidth = 0, fieldHeight = 0;

  function write(name, value) {
    if (written[name] === value) return;
    written[name] = value;
    if (name.startsWith("--")) section.style.setProperty(name, value);
    else if (name === "ending") {
      if (value) document.body.dataset.ending = value;
      else delete document.body.dataset.ending;
    } else section.classList.toggle(name, value);
  }

  function measure() {
    H = innerHeight;
    top = pageTop(section);
    span = Math.max(1, section.offsetHeight - H);
    lift = Math.min(84, Math.max(36, H * 0.08));
    base = avoid.map(el => {
      let x = 0, y = 0;
      for (let node = el; node && node !== pin; node = node.offsetParent) { x += node.offsetLeft; y += node.offsetTop; }
      return {x, y, w: el.offsetWidth, h: el.offsetHeight};
    });
    field.view.rects = base;
    fieldWidth = pin.clientWidth;
    fieldHeight = pin.clientHeight;
    if (visible) field.resize(fieldWidth, fieldHeight);
  }

  // Called from the shared scroll frame. No layout reads, only writes.
  function update(y) {
    if (still) return 0;
    const approach = clamp((y + H - top) / H);
    const progress = clamp((y - top) / span);
    pinTop = y < top ? top - y : Math.min(0, top + span - y);
    const cue = smooth(approach, 0.18, 0.62) * (1 - smooth(progress, 0.14, 0.24));
    const glow = Math.max(smooth(approach, 0.35, 1) * 0.5, smooth(progress, 0, 0.3));
    const reveal = smooth(progress, 0.66, 0.92);
    const egg = smooth(progress, 0.9, 1);
    write("--cue", cue.toFixed(3));
    write("--field", glow.toFixed(3));
    write("--reveal", reveal.toFixed(3));
    write("--egg", egg.toFixed(3));
    write("is-revealed", reveal > 0.2);
    write("egg-ready", egg > 0.15);
    write("ending", approach >= 1 && progress > 0.24 ? "full" : approach > 0.5 ? "near" : "");
    field.view.assemble = smooth(progress, 0.08, 0.6);
    field.view.reveal = reveal;
    field.view.shift = (1 - reveal) * 34 - egg * lift;
    return progress;
  }

  function loop(now) {
    const dt = Math.min(3, (now - last) / 16.67 || 1);
    last = now;
    const target = pointer.active ? 1 : 0;
    ripple.power = lerp(ripple.power, target, 1 - 0.9 ** dt);
    if (pointer.active) { ripple.x = pointer.x; ripple.y = pointer.y - pinTop; }
    field.step(dt, ripple);
    field.draw();
    frame = requestAnimationFrame(loop);
  }

  function sync(isStill) {
    still = isStill;
    room.sync();
    if (visible) field.resize(fieldWidth, fieldHeight);
    if (still) hint.textContent = "Tekan lambang A untuk membuka ruang cahaya";
    else if (!hint.firstElementChild) hint.innerHTML = holdHint;
    section.toggleAttribute("data-motion", !still);
    if (still) {
      for (const name of ["--cue", "--field", "--reveal", "--egg"]) section.style.removeProperty(name);
      for (const name of Object.keys(written)) delete written[name];
      section.classList.remove("is-revealed", "egg-ready");
      delete document.body.dataset.ending;
      field.view.assemble = 1;
      field.view.reveal = 0;
      field.view.shift = 0;
    }
    const run = !still && visible && !document.hidden && !document.querySelector("dialog[open]");
    if (run && !frame) {
      last = performance.now();
      frame = requestAnimationFrame(loop);
    } else if (!run && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
    if (still && visible) {
      field.settle();
      field.draw();
    }
  }

  watchVisibility(canvas, value => {
    visible = value;
    sync(still);
  });

  return {measure, update, sync};
}
