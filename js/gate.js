import {pixelRatio} from "./motion.js?v=20261219";
import {gateLoop, reduced} from "./gate-motion.js?v=20261219";

/* Landing page (/) interactive Gothic kingdom diorama controller:
   - Strictly non-scrollable single-viewport experience (hhstack.com style)
   - Smooth mouse parallax + valley mist + drifting embers
   - 5 flying ravens: click to burst feathers & tumble/fall dead into the abyss
   - 4 blowing clouds: click to dissolve into mist & vanish
   - Castle tower lights: click to toggle physically-occluded castle lighting ON and OFF
   - Guided contextual hints + cinematic portal transition to /castle */
(() => {
  const gate = document.querySelector(".gateway");
  if (!gate) return;

  const rand = (min, max) => min + Math.random() * (max - min);
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

  // CSS keeps the diorama in one viewport without blocking pinch zoom.
  const landscape = gate.querySelector(".landscape");
  const photo = landscape.querySelector(".landscape-base img");
  const litLayer = landscape.querySelector(".landscape-lit");
  const mist = gate.querySelector(".valley-mist");
  const airCanvas = gate.querySelector(".air-canvas");
  const airCtx = airCanvas.getContext("2d");
  const castlePlane = gate.querySelector(".castle-plane");
  const towerTrigger = gate.querySelector(".tower-trigger");
  const cloudLayer = gate.querySelector(".cloud-layer");
  const skyLife = gate.querySelector(".sky-life");
  const skyEffects = gate.querySelector(".sky-effects");
  const crestTicks = gate.querySelector(".crest-ticks");
  const exploreCta = gate.querySelector("[data-enter-castle]");
  const portalOverlay = document.querySelector(".portal-transition");
  const hintBox = gate.querySelector("[data-scene-hint]");
  const hintText = gate.querySelector("[data-hint-text]");
  const statusEl = gate.querySelector("[data-tower-status]");

  let width = gate.clientWidth || window.innerWidth;
  let height = gate.clientHeight || window.innerHeight;

  /* =====================================================================
     1. PIXEL-ACCURATE CASTLE PLANE ALIGNMENT (1672x941 gerbang.webp)
     ===================================================================== */
  function alignCastle() {
    if (!photo.currentSrc) return;
    const portrait = photo.currentSrc.includes("gerbang-mobile");
    const start = portrait ? Math.floor(1672 * 0.33) : 0;
    const end = portrait ? Math.floor(1672 * 0.96) : 1672;
    const fw = landscape.clientWidth;
    const fh = landscape.clientHeight;
    const scale = Math.max(fw / (end - start), fh / 941);
    const [ox, oy] = getComputedStyle(photo)
      .objectPosition.split(" ")
      .map(parseFloat);

    Object.assign(castlePlane.style, {
      width: `${1672 * scale}px`,
      height: `${941 * scale}px`,
      left: `${((fw - (end - start) * scale) * ox) / 100 - start * scale}px`,
      top: `${((fh - 941 * scale) * oy) / 100}px`,
    });
  }
  photo.addEventListener("load", alignCastle);
  new ResizeObserver(alignCastle).observe(landscape);
  alignCastle();

  /* =====================================================================
     2. CAMERA PARALLAX + AMBIENT DUST/EMBER PARTICLES
     ===================================================================== */
  let px = 0;
  let py = 0;
  let tx = 0;
  let ty = 0;
  let motes = [];

  function initAir() {
    width = gate.clientWidth || window.innerWidth;
    height = gate.clientHeight || window.innerHeight;
    const dpr = Math.min(pixelRatio(width, height), 1.5);
    airCanvas.width = Math.round(width * dpr);
    airCanvas.height = Math.round(height * dpr);
    airCtx?.setTransform(dpr, 0, 0, dpr, 0, 0);

    motes = Array.from({ length: 34 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: rand(0.9, 2.3),
      vx: rand(6, 18),
      vy: rand(-10, -2.5),
      alpha: rand(0.14, 0.52),
      phase: rand(0, Math.PI * 2),
      warm: Math.random() > 0.55,
    }));
  }


  window.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "touch" || reduced.matches) return;
      tx = clamp((e.clientX / width - 0.5) * 2, -1, 1);
      ty = clamp((e.clientY / height - 0.5) * 2, -1, 1);
    },
    { passive: true },
  );

  /* =====================================================================
     3. PARTICLE BURST HELPERS (feathers, cloud wisps, tower sparks)
     ===================================================================== */
  function spawnEffect(kind, x, y, dx, dy, angle, spin, duration, peakAlpha) {
    if (skyEffects.children.length > 90) {
      skyEffects.firstElementChild?.remove();
    }
    const el = document.createElement("i");
    el.className = `sky-effect ${kind}`;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    skyEffects.append(el);

    const anim = el.animate(
      [
        {
          transform: `translate(0px, 0px) rotate(${angle}deg) scale(0.75)`,
          opacity: 0,
        },
        {
          transform: `translate(${dx * 0.22}px, ${dy * 0.18}px) rotate(${angle + spin * 0.25}deg) scale(1.06)`,
          opacity: peakAlpha,
          offset: 0.18,
        },
        {
          transform: `translate(${dx}px, ${dy}px) rotate(${angle + spin}deg) scale(${kind === "cloud-wisp" ? 1.55 : 0.85})`,
          opacity: 0,
        },
      ],
      { duration, easing: "cubic-bezier(0.2, 0.65, 0.3, 1)" },
    );
    anim.onfinish = () => el.remove();
  }

  /* =====================================================================
     4. PHOTOREALISTIC CASTLE TOWER LIGHTS (Toggle ON <-> OFF)
     ===================================================================== */
  let towersLit = false;

  towerTrigger.addEventListener("pointerenter", () => {
    gate.classList.add("tower-hover");
  });
  towerTrigger.addEventListener("pointerleave", () => {
    gate.classList.remove("tower-hover");
  });
  towerTrigger.addEventListener("focus", () => {
    gate.classList.add("tower-hover");
  });
  towerTrigger.addEventListener("blur", () => {
    gate.classList.remove("tower-hover");
  });

  function setTowerLights(nextOn, immediate = false) {
    towersLit = nextOn;
    castlePlane.classList.toggle("illuminated", towersLit);
    gate.classList.toggle("castle-lit", towersLit);
    towerTrigger.setAttribute("aria-pressed", String(towersLit));
    if (statusEl) {
      statusEl.innerHTML = towersLit
        ? `Menara <b>Menyala</b>`
        : `Menara <b>Padam</b>`;
    }

    if (!litLayer) return;

    if (window.gsap && !reduced.matches && !immediate) {
      gsap.killTweensOf(litLayer);
      if (towersLit) {
        // Realistic torch & chandelier ignition flicker curve
        const tl = gsap.timeline({
          onComplete: () => {
            litLayer.style.removeProperty("opacity");
          },
        });
        tl.to(litLayer, { opacity: 0.52, duration: 0.14, ease: "power2.out" })
          .to(litLayer, { opacity: 0.36, duration: 0.09, ease: "power1.in" })
          .to(litLayer, { opacity: 0.88, duration: 0.24, ease: "power2.out" })
          .to(litLayer, { opacity: 0.76, duration: 0.11, ease: "sine.inOut" })
          .to(litLayer, { opacity: 1, duration: 0.34, ease: "power2.out" });
      } else {
        // Torches dimming & extinguishing smoothly
        const tl = gsap.timeline({
          onComplete: () => {
            litLayer.style.removeProperty("opacity");
          },
        });
        tl.to(litLayer, { opacity: 0.48, duration: 0.16, ease: "power1.in" })
          .to(litLayer, { opacity: 0.62, duration: 0.1, ease: "power1.out" })
          .to(litLayer, { opacity: 0, duration: 0.44, ease: "power2.in" });
      }
    } else {
      litLayer.style.removeProperty("opacity");
    }
  }

  towerTrigger.addEventListener("click", (e) => {
    setTowerLights(!towersLit);
    const pan = clamp((e.clientX / width) * 2 - 1, -0.8, 0.8);
    window.CastleAudio?.playTowerLights(towersLit, pan);
    window.dispatchEvent(
      new CustomEvent("cursor-pulse", {
        detail: {
          color: towersLit
            ? "rgba(255, 214, 120, 0.92)"
            : "rgba(200, 200, 195, 0.65)",
        },
      }),
    );

    // Emit rising golden embers from the castle spires when turning ON
    if (towersLit && !reduced.matches) {
      const rect = towerTrigger.getBoundingClientRect();
      const gateRect = gate.getBoundingClientRect();
      for (let i = 0; i < 12; i++) {
        const sx = rect.left - gateRect.left + rand(rect.width * 0.15, rect.width * 0.85);
        const sy = rect.top - gateRect.top + rand(rect.height * 0.25, rect.height * 0.82);
        spawnEffect(
          "tower-spark",
          sx,
          sy,
          rand(-35, 45),
          rand(-140, -55),
          0,
          0,
          rand(1100, 1900),
          rand(0.65, 0.95),
        );
      }
    }
    markDiscovered("tower");
  });

  /* =====================================================================
     5. INTERACTIVE BLOWING CLOUDS (drift across sky, click -> vanish!)
     ===================================================================== */
  const cloudConfigs = [
    { x: 0.06, y: 0.09, w: 34, speed: 0.011, alpha: 0.72, scaleY: 1 },
    { x: 0.44, y: 0.05, w: 28, speed: 0.0085, alpha: 0.58, scaleY: 0.92 },
    { x: 0.72, y: 0.15, w: 30, speed: 0.0135, alpha: 0.65, scaleY: 1.05 },
    { x: 0.22, y: 0.21, w: 24, speed: 0.016, alpha: 0.48, scaleY: 0.88 },
  ];

  const clouds = cloudConfigs.map((cfg, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "drifting-cloud";
    btn.dataset.cursor = "interactive";
    btn.setAttribute("aria-label", `Hilangkan awan ${idx + 1}`);
    btn.style.width = `clamp(${Math.round(cfg.w * 5.2)}px, ${cfg.w}vw, ${Math.round(cfg.w * 15)}px)`;

    const img = document.createElement("img");
    img.src = "/assets/scene/awan.webp";
    img.alt = "";
    img.draggable = false;
    btn.append(img);
    cloudLayer.append(btn);

    const cloud = {
      btn,
      x: cfg.x,
      y: cfg.y,
      speed: cfg.speed,
      baseAlpha: cfg.alpha,
      bobPhase: rand(0, Math.PI * 2),
      vanished: false,
      respawnAt: 0,
    };

    btn.style.opacity = String(cloud.baseAlpha);

    btn.addEventListener("click", (e) => {
      if (cloud.vanished) return;
      cloud.vanished = true;
      btn.disabled = true;
      cloud.respawnAt = performance.now() + rand(11000, 15500);
      btn.classList.add("is-vanished");

      const r = btn.getBoundingClientRect();
      const g = gate.getBoundingClientRect();
      const cx = r.left - g.left + r.width * 0.5;
      const cy = r.top - g.top + r.height * 0.5;
      const pan = clamp((e.clientX / width) * 2 - 1, -0.85, 0.85);
      window.CastleAudio?.playCloudVanish(pan);
      window.dispatchEvent(
        new CustomEvent("cursor-pulse", {
          detail: { color: "rgba(232, 232, 228, 0.82)" },
        }),
      );

      // Spawn dissipating mist wisps blowing downwind
      if (!reduced.matches) {
        for (let k = 0; k < 7; k++) {
          spawnEffect(
            "cloud-wisp",
            cx + rand(-r.width * 0.35, r.width * 0.25),
            cy + rand(-24, 24),
            rand(90, 260),
            rand(-48, 22),
            rand(-8, 8),
            rand(-14, 14),
            rand(950, 1750),
            rand(0.32, 0.58),
          );
        }
      }

      if (window.gsap && !reduced.matches) {
        gsap.to(btn, {
          opacity: 0,
          scale: 1.44,
          filter: "blur(18px)",
          x: "+=72",
          y: "-=18",
          duration: 0.72,
          ease: "power2.out",
        });
      } else {
        btn.style.opacity = "0";
      }

      markDiscovered("cloud");
    });

    return cloud;
  });

  /* =====================================================================
     6. INTERACTIVE FLYING RAVENS (click -> feathers burst, tumble & fall dead!)
     ===================================================================== */
  const ravenSpecs = [
    { x: 0.24, y: 0.16, scale: 0.86, dir: 1, speed: 0.042 },
    { x: 0.56, y: 0.12, scale: 0.62, dir: -1, speed: 0.036 },
    { x: 0.78, y: 0.23, scale: 0.98, dir: -1, speed: 0.048 },
    { x: 0.38, y: 0.29, scale: 0.72, dir: 1, speed: 0.038 },
    { x: 0.88, y: 0.14, scale: 0.56, dir: -1, speed: 0.031 },
  ];

  const flock = ravenSpecs.map((spec, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "flying-raven";
    btn.dataset.cursor = "interactive";
    btn.setAttribute("aria-label", `Jatuhkan gagak terbang ${idx + 1}`);

    const c = document.createElement("canvas");
    c.width = 180;
    c.height = 122;
    c.setAttribute("aria-hidden", "true");
    btn.append(c);
    skyLife.append(btn);

    const bird = {
      btn,
      ctx: c.getContext("2d"),
      width: 0, height: 0,
      x: spec.x,
      y: spec.y,
      targetY: spec.y,
      dir: spec.dir,
      speed: spec.speed,
      scale: spec.scale,
      phase: rand(0, Math.PI * 2),
      glideTimer: rand(2, 5),
      hoverSlow: false,
      state: "flying", // "flying" | "falling" | "dead"
      vx: 0,
      vy: 0,
      rotation: 0,
      rotVel: 0,
      respawnAt: 0,
      opacity: 1,
    };

    btn.addEventListener("pointerenter", () => {
      if (bird.state === "flying") bird.hoverSlow = true;
    });
    btn.addEventListener("pointerleave", () => {
      bird.hoverSlow = false;
    });

    btn.addEventListener("click", (e) => {
      if (bird.state !== "flying") return;

      // Transition to falling / dead!
      btn.disabled = true;
      bird.state = "falling";
      bird.hoverSlow = false;
      bird.btn.classList.add("is-falling");
      bird.vx = bird.dir * rand(28, 76);
      bird.vy = -rand(68, 125); // brief startled upward recoil before plummeting
      bird.rotVel = (bird.dir >= 0 ? 1 : -1) * rand(320, 520);

      const r = btn.getBoundingClientRect();
      const g = gate.getBoundingClientRect();
      const cx = r.left - g.left + r.width * 0.5;
      const cy = r.top - g.top + r.height * 0.5;
      const pan = clamp((e.clientX / width) * 2 - 1, -0.85, 0.85);

      window.CastleAudio?.playRavenFall(pan);
      window.dispatchEvent(
        new CustomEvent("cursor-pulse", {
          detail: { color: "rgba(255, 210, 145, 0.85)" },
        }),
      );

      // Dramatic dark raven feather burst
      if (reduced.matches) {
        bird.state = "dead";
        bird.respawnAt = performance.now() + 11000;
        btn.style.opacity = "0";
        markDiscovered("raven");
        return;
      }
      const featherCount = 14;
      for (let f = 0; f < featherCount; f++) {
        spawnEffect(
          "feather",
          cx + rand(-16, 16),
          cy + rand(-12, 12),
          rand(-125, 125),
          rand(75, 240),
          rand(-40, 40),
          rand(-260, 260),
          rand(1200, 2350),
          rand(0.65, 0.96),
        );
      }

      // Nearby flying ravens startle slightly
      for (const other of flock) {
        if (other !== bird && other.state === "flying") {
          other.targetY = clamp(other.y - rand(0.03, 0.08), 0.07, 0.34);
        }
      }

      markDiscovered("raven");
    });

    return bird;
  });

  function drawRaven(b) {
    const c = b.ctx;
    if (!c) return;
    c.clearRect(0, 0, 180, 122);
    c.save();
    c.translate(90, 64);

    if (b.state === "falling") {
      // Limp, tumbled fallen raven pose (wings awkwardly tucked/splayed, lifeless)
      c.rotate((b.rotation * Math.PI) / 180);
      c.scale(b.dir * b.scale, b.scale);

      // Limp folded back wing
      c.fillStyle = "#2b2d2b";
      c.beginPath();
      c.moveTo(-6, 2);
      c.quadraticCurveTo(-24, -22, -42, -8);
      c.lineTo(-34, 6);
      c.closePath();
      c.fill();

      // Lifeless slumped body & drooping head/beak
      c.fillStyle = "#161817";
      c.beginPath();
      c.moveTo(-48, 8);
      c.lineTo(-18, -2);
      c.quadraticCurveTo(4, -8, 20, -1);
      c.quadraticCurveTo(30, 2, 36, 12);
      c.lineTo(46, 19); // drooping beak
      c.lineTo(31, 14);
      c.quadraticCurveTo(16, 14, -12, 9);
      c.lineTo(-42, 17);
      c.closePath();
      c.fill();

      // Front splayed dead wing trailing downward
      c.fillStyle = "#1f2120";
      c.beginPath();
      c.moveTo(-2, 3);
      c.quadraticCurveTo(-18, 22, -38, 30);
      c.lineTo(-30, 18);
      c.lineTo(-40, 22);
      c.lineTo(-24, 12);
      c.quadraticCurveTo(-14, 7, 4, 6);
      c.closePath();
      c.fill();

      c.restore();
      return;
    }

    // Alive flying raven with detailed fanned primary feathers & moonlit silver edge
    const bank = Math.sin(b.phase * 0.4) * 0.06;
    c.rotate(bank);
    c.scale(b.dir * b.scale, b.scale);

    const beat = Math.sin(b.phase);
    const tip = beat * 40;

    function drawWing(k, fill, rimColor) {
      c.fillStyle = fill;
      c.beginPath();
      c.moveTo(-4, 1);
      c.quadraticCurveTo(-6, -15 * k, -22, -19 * k);
      for (let i = 0; i < 5; i++) {
        c.lineTo(-45 - i * 2.3, tip * k + i * 1.9);
        c.lineTo(-38 - i * 1.8, tip * k + i * 1.9 + 3.4);
      }
      c.quadraticCurveTo(-29, 2, 4, 5);
      c.closePath();
      c.fill();

      // Subtle moonlight rim highlight along leading wing edge
      c.strokeStyle = rimColor;
      c.lineWidth = 1.1;
      c.beginPath();
      c.moveTo(-4, 0);
      c.quadraticCurveTo(-10, -15 * k, -43, tip * k);
      c.stroke();
    }

    drawWing(0.72, "#353835", "rgba(218, 215, 206, 0.22)");

    // Wedge tail + sleek raven torso + curved Gothic beak
    c.fillStyle = "#171918";
    c.beginPath();
    c.moveTo(-52, 11);
    c.lineTo(-22, -1);
    c.quadraticCurveTo(0, -10, 18, -6);
    c.quadraticCurveTo(28, -16, 36, -8);
    c.lineTo(50, -4);
    c.lineTo(35, -1);
    c.quadraticCurveTo(22, 11, -10, 8);
    c.lineTo(-46, 17);
    c.closePath();
    c.fill();

    drawWing(1.0, "#1e211f", "rgba(232, 228, 218, 0.34)");
    c.restore();
  }

  /* =====================================================================
     7. MAIN 60FPS DIORAMA LOOP (Parallax + Clouds + Ravens + Dust Motes)
     ===================================================================== */
  let lastFrame = performance.now();

  function tick(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrame) / 1000));
    lastFrame = now;

    if (!document.hidden) {
      if (reduced.matches) {
        px = py = tx = ty = 0;
        landscape.style.removeProperty("transform");
        mist.style.removeProperty("transform");
        crestTicks?.style.removeProperty("transform");
      }
      // Smooth camera parallax
      const ease = reduced.matches ? 1 : 1 - Math.exp(-6.5 * dt);
      px += (tx - px) * ease;
      py += (ty - py) * ease;

      if (!reduced.matches) {
        landscape.style.transform = `translate3d(${(-px * width * 0.017).toFixed(2)}px, ${(-py * height * 0.015).toFixed(2)}px, 0)`;
        mist.style.transform = `translate3d(${(px * width * 0.032).toFixed(2)}px, ${(py * height * 0.014).toFixed(2)}px, 0)`;
        if (crestTicks) {
          crestTicks.style.transform = `rotate(${(px * 16 + py * 5 + now * 0.003).toFixed(2)}deg)`;
        }
      }

      // Ambient drifting dust & embers canvas
      if (airCtx && !reduced.matches) {
        airCtx.clearRect(0, 0, width, height);
        for (const m of motes) {
          m.x += m.vx * dt;
          m.y += (m.vy + Math.sin(now * 0.001 + m.phase) * 4) * dt;
          if (m.x > width + 10) m.x = -10;
          if (m.y < -10) {
            m.y = height + 10;
            m.x = Math.random() * width;
          }
          const glow = towersLit && m.warm;
          airCtx.fillStyle = glow
            ? `rgba(255, 216, 134, ${(m.alpha * 1.15).toFixed(3)})`
            : `rgba(235, 232, 222, ${(m.alpha * 0.65).toFixed(3)})`;
          airCtx.beginPath();
          airCtx.arc(m.x, m.y, glow ? m.r * 1.15 : m.r, 0, Math.PI * 2);
          airCtx.fill();
        }
      }

      // Update blowing clouds
      for (const cl of clouds) {
        if (cl.vanished) {
          if (!reduced.matches && now >= cl.respawnAt) {
            cl.vanished = false;
            cl.btn.disabled = false;
            cl.x = -0.34;
            cl.btn.classList.remove("is-vanished");
            if (window.gsap) {
              gsap.killTweensOf(cl.btn);
              gsap.set(cl.btn, {
                scale: 1,
                filter: "blur(0px)",
                x: 0,
                y: 0,
              });
              gsap.to(cl.btn, {
                opacity: cl.baseAlpha,
                duration: 2.2,
                ease: "power1.out",
              });
            } else {
              cl.btn.style.opacity = String(cl.baseAlpha);
            }
          }
          continue;
        }
        if (!reduced.matches && cl.btn !== document.activeElement) {
          cl.x += cl.speed * dt;
          if (cl.x > 1.12) cl.x = -0.36;
        }
        const bob = reduced.matches
          ? 0
          : Math.sin(now * 0.00045 + cl.bobPhase) * 6;
        const cx = cl.x * width - px * width * 0.024;
        const cy = cl.y * height + bob - py * height * 0.012;
        cl.btn.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
      }

      // Update flying / falling / dead ravens
      for (const b of flock) {
        if (b.state === "dead") {
          if (!reduced.matches && now >= b.respawnAt) {
            // A distant new raven enters from the storm horizon
            b.state = "flying";
            b.btn.disabled = false;
            b.dir = Math.random() > 0.5 ? 1 : -1;
            b.x = b.dir === 1 ? -0.06 : 1.06;
            b.y = rand(0.1, 0.3);
            b.targetY = rand(0.11, 0.31);
            b.rotation = 0;
            b.opacity = 1;
            b.btn.classList.remove("is-falling");
            b.btn.style.opacity = "1";
          }
          continue;
        }

        if (b.state === "falling") {
          // Gravity tumble into the dark valley chasm
          b.vy += 860 * dt;
          b.x += (b.vx * dt) / width;
          b.y += (b.vy * dt) / height;
          b.rotation += b.rotVel * dt;

          if (b.y > 0.86) {
            b.opacity = clamp(1 - (b.y - 0.86) / 0.18, 0, 1);
            b.btn.style.opacity = b.opacity.toFixed(3);
          }

          if (b.y > 1.08) {
            b.state = "dead";
            b.btn.style.opacity = "0";
            b.respawnAt = now + rand(9500, 13500);
            continue;
          }

          const rx = Math.round(b.x * width - b.width * 0.5);
          const ry = Math.round(b.y * height - b.height * 0.5);
          b.btn.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
          drawRaven(b);
          continue;
        }

        // Normal flight
        if (!reduced.matches && b.btn !== document.activeElement) {
          const speedMult = b.hoverSlow ? 0.35 : 1;
          b.phase += dt * (5.6 * (b.hoverSlow ? 0.65 : 1));
          b.x += dt * b.dir * b.speed * speedMult;
          b.y += (b.targetY - b.y) * dt * 0.45;

          b.glideTimer -= dt;
          if (b.glideTimer <= 0) {
            b.glideTimer = rand(3.2, 6.5);
            b.targetY = rand(0.09, 0.32);
          }

          if (b.x < -0.08 && b.dir === -1) {
            b.dir = 1;
            b.targetY = rand(0.1, 0.3);
          } else if (b.x > 1.08 && b.dir === 1) {
            b.dir = -1;
            b.targetY = rand(0.1, 0.3);
          }
        }

        const lift = reduced.matches
          ? 0
          : Math.sin(b.phase * 0.35) * 7 + Math.sin(b.phase) * 2;
        const rx = Math.round(
          b.x * width - b.width * 0.5 - px * width * 0.01 * b.scale,
        );
        const ry = Math.round(b.y * height + lift - py * height * 0.008 * b.scale);
        b.btn.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
        drawRaven(b);
      }
    }
  }

  function resizeScene() {
    initAir();
    for (const bird of flock) {
      const canvas = bird.ctx?.canvas;
      if (!canvas) continue;
      bird.width = bird.btn.offsetWidth;
      bird.height = bird.btn.offsetHeight;
      const ratio = pixelRatio(bird.width, bird.height);
      canvas.width = Math.round(bird.width * ratio);
      canvas.height = Math.round(bird.height * ratio);
      bird.ctx.setTransform(canvas.width / 180, 0, 0, canvas.height / 122, 0, 0);
    }
  }

  resizeScene();
  const redraw = gateLoop(gate, tick, visible => {
    const idle = !visible || reduced.matches;
    gate.classList.toggle("idle", idle);
    window.gsap?.globalTimeline.paused(idle);
    if (idle) skyEffects.replaceChildren();
    if (reduced.matches) {
      window.gsap?.killTweensOf(litLayer);
      litLayer.style.removeProperty("opacity");
      for (const cloud of clouds) {
        window.gsap?.killTweensOf(cloud.btn);
        cloud.btn.style.opacity = cloud.vanished ? "0" : String(cloud.baseAlpha);
      }
      if (hintText) hintText.textContent = "Jelajahi karya di dalam kastil";
    }
  }, matchMedia("(pointer: coarse)").matches ? 30 : 60);
  new ResizeObserver(() => { resizeScene(); redraw(); }).observe(gate);

  /* =====================================================================
     8. CONTEXTUAL GUIDED HINTS (hhstack.com style)
     ===================================================================== */
  const hints = [
    { id: "move", text: "Sentuh lambang untuk melihat pantulan cahaya" },
    { id: "raven", text: "Sentuh salah satu gagak yang terbang" },
    { id: "cloud", text: "Sentuh awan untuk menyingkirkannya" },
    { id: "tower", text: "Sentuh menara untuk menyalakan lampu" },
  ];
  const discovered = new Set();
  let hintIdx = 0;

  function markDiscovered(id) {
    discovered.add(id);
    if (discovered.size >= 3 && hintBox) {
      hintBox.classList.add("is-switching");
      setTimeout(() => {
        if (hintText) hintText.textContent = "Masuk ke dalam kastil untuk menjelajahi karya";
        hintBox.classList.remove("is-switching");
      }, 360);
    }
  }

  if (hintBox && hintText) {
    setInterval(() => {
      if (gate.classList.contains("idle") || discovered.size >= 3) return;
      const pool = hints.filter((h) => !discovered.has(h.id));
      if (!pool.length) return;
      hintIdx = (hintIdx + 1) % pool.length;
      hintBox.classList.add("is-switching");
      setTimeout(() => {
        hintText.textContent = pool[hintIdx].text;
        hintBox.classList.remove("is-switching");
      }, 380);
    }, 4800);
  }

  /* =====================================================================
     9. CINEMATIC TRANSITION TO /castle (hhstack.com dive inspiration)
     ===================================================================== */
  if (exploreCta && portalOverlay) {
    window.addEventListener("pageshow", () => {
      exploreCta.classList.remove("is-activated");
      gate.classList.remove("is-entering");
      portalOverlay.classList.remove("is-active");
      window.dispatchEvent(new CustomEvent("cursor-diving", {detail: false}));
    });
    exploreCta.addEventListener("click", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
        return;
      }
      e.preventDefault();
      const targetHref = exploreCta.getAttribute("href") || "/castle";

      exploreCta.classList.add("is-activated");
      gate.classList.add("is-entering");
      window.CastleAudio?.playPortalEnter();
      window.dispatchEvent(new CustomEvent("cursor-diving", { detail: true }));
      window.dispatchEvent(
        new CustomEvent("cursor-pulse", {
          detail: { color: "rgba(255, 224, 150, 0.95)" },
        }),
      );

      if (reduced.matches) {
        window.location.href = targetHref;
        return;
      }

      setTimeout(() => {
        portalOverlay.classList.add("is-active");
      }, 240);

      setTimeout(() => {
        window.location.href = targetHref;
      }, 920);
    });
  }
})();
