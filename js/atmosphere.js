// Draw the light in a single pass. Only scroll input moves the architecture.
export function atmosphere(canvas, toggle, gallery) {
  const ctx = canvas.getContext("2d");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const scene = document.querySelector(".architecture");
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
  let paused = false;
  let width, height, fade, frame, scrollFrame, lastTime, time = 0;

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
    fade = ctx.createLinearGradient(0, 0, 0, height);
    fade.addColorStop(0, "transparent");
    fade.addColorStop(0.24, "black");
    fade.addColorStop(0.82, "transparent");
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
