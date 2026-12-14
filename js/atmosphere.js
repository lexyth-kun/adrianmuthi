// Draw the light in a single pass. Only scroll input moves the architecture.
export function atmosphere(canvas, toggle, gallery) {
  const ctx = canvas.getContext("2d");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const scene = document.querySelector(".architecture");
  const cards = [...document.querySelectorAll(".portal")];
  const dust = Array.from({length: 94}, () => ({
    x: Math.random(), y: Math.random(), depth: Math.random(), phase: Math.random() * 6.28
  }));
  let paused = false;
  let width, height, frame, scrollFrame, lastTime, time = 0;

  function draw() {
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.translate(width * 0.1, height * 0.06);
    for (const slope of [0.35, 0.8, 1.15, 1.36, 1.7, 2.4]) {
      ctx.save();
      ctx.transform(1, 0, slope * width / height + 0.04 * Math.sin(time * 0.12 + slope), 1, 0, 0);
      const spread = width * 0.056;
      const ray = ctx.createLinearGradient(-spread, 0, spread, 0);
      ray.addColorStop(0, "rgba(255,247,220,0)");
      ray.addColorStop(0.52, "rgba(255,255,235,0.16)");
      ray.addColorStop(1, "rgba(255,250,230,0)");
      ctx.fillStyle = ray;
      ctx.fillRect(-spread, 0, spread * 2, height);
      ctx.restore();
    }
    ctx.restore();
    for (const p of dust) {
      const x = p.x * width + Math.cos(time * 0.21 + p.phase) * 20;
      const y = height - (p.y * height + time * (3 + 8 * p.depth)) % height;
      const radius = 0.65 + 1.75 * p.depth;
      ctx.globalAlpha = 0.55 + 0.4 * Math.sin(time + p.phase);
      ctx.fillStyle = p.depth < 0.3 ? "#d6af6b" : "#fff";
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

  function perspective() {
    scrollFrame = 0;
    if (paused || reduce.matches || gallery.open) return;
    const offset = Math.min(scrollY / (height * 2), 1);
    scene.style.transform = `scale(${1 + offset * 0.09})`;
    const positions = cards.map(el => (el.offsetTop + el.offsetHeight / 2 - scrollY) / height - 0.5);
    cards.forEach((card, index) => {
      const z = Math.max(-1, Math.min(1, positions[index]));
      card.style.transform = `translateY(${-z * 16}px) scale(${1 - Math.abs(z) * 0.065})`;
    });
  }

  function resize() {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    width = innerWidth;
    height = innerHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw();
    perspective();
  }

  function sync() {
    cancelAnimationFrame(frame);
    const stopped = paused || reduce.matches;
    document.documentElement.classList.toggle("still", stopped);
    toggle.setAttribute("aria-label", reduce.matches ? "Animasi dijeda sesuai pengaturan perangkat" :
      paused ? "Putar animasi" : "Jeda animasi");
    toggle.disabled = reduce.matches;
    if (stopped) {
      for (const item of [scene, ...cards]) item.style.removeProperty("transform");
    } else if (!gallery.open && !document.hidden && !document.querySelector("dialog[open]")) {
      lastTime = performance.now();
      perspective();
      frame = requestAnimationFrame(animate);
    }
  }

  toggle.addEventListener("click", () => { paused = !paused; sync(); });
  reduce.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  window.addEventListener("resize", resize);
  window.addEventListener("scroll", () => {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(perspective);
  }, {passive: true});
  resize();
  sync();
  return sync;
}
