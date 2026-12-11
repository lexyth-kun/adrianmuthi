/* /castle — Master GSAP 3.13 + ScrollTrigger Scroll-Driven Castle Choreography:
   - Act 0: 3D opening cathedral doors (pintu.webp -> aula.webp)
   - Acts 1..7: 7 pinned dark castle chambers; scrolling ignites each candle & illuminates one portfolio
   - Interactive plate switcher, Batik reel playback, and full-res lightbox inside chambers
   - Cursor-following lantern warmth & ambient floating castle embers
   - Interactive Finale "Stir the Embers" particle sandbox + one-click email copy */
(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Clear smooth entry veil once page renders
  const entryVeil = document.querySelector(".castle-entry-veil");
  if (entryVeil) {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        entryVeil.classList.add("is-cleared");
      });
    });
  }

  /* =====================================================================
     1. CURSOR LANTERN GLOW + AMBIENT RISING CASTLE EMBERS
     ===================================================================== */
  const lantern = document.querySelector(".lantern-cursor");
  if (lantern && !reduced.matches) {
    window.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType === "touch") return;
        lantern.style.setProperty("--lx", `${e.clientX}px`);
        lantern.style.setProperty("--ly", `${e.clientY}px`);
        lantern.classList.add("is-active");
      },
      { passive: true },
    );
    document.addEventListener("pointerleave", () => {
      lantern.classList.remove("is-active");
    });
  }

  const embersCanvas = document.querySelector(".castle-embers");
  if (embersCanvas && !reduced.matches) {
    const eCtx = embersCanvas.getContext("2d");
    let ew = 0;
    let eh = 0;
    let sparks = [];

    function resizeEmbers() {
      ew = window.innerWidth;
      eh = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      embersCanvas.width = Math.round(ew * dpr);
      embersCanvas.height = Math.round(eh * dpr);
      eCtx?.setTransform(dpr, 0, 0, dpr, 0, 0);

      sparks = Array.from({ length: 32 }, () => ({
        x: Math.random() * ew,
        y: Math.random() * eh,
        r: 0.8 + Math.random() * 1.9,
        vy: -(8 + Math.random() * 18),
        vx: (Math.random() - 0.5) * 10,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.12 + Math.random() * 0.42,
      }));
    }
    window.addEventListener("resize", resizeEmbers, { passive: true });
    resizeEmbers();

    let lastE = performance.now();
    function tickEmbers(now) {
      const dt = Math.min(0.05, (now - lastE) / 1000);
      lastE = now;
      if (!document.hidden && eCtx) {
        eCtx.clearRect(0, 0, ew, eh);
        for (const s of sparks) {
          s.y += s.vy * dt;
          s.x += (s.vx + Math.sin(now * 0.0011 + s.phase) * 9) * dt;
          if (s.y < -12) {
            s.y = eh + 12;
            s.x = Math.random() * ew;
          }
          if (s.x < -12) s.x = ew + 12;
          if (s.x > ew + 12) s.x = -12;
          eCtx.fillStyle = `rgba(255, 208, 122, ${s.alpha.toFixed(3)})`;
          eCtx.beginPath();
          eCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          eCtx.fill();
        }
      }
      requestAnimationFrame(tickEmbers);
    }
    requestAnimationFrame(tickEmbers);
  }

  /* =====================================================================
     2. INTERACTIVE PLATE SWITCHER & LIGHTBOX INSIDE EACH CHAMBER
     ===================================================================== */
  const lightbox = document.querySelector(".lightbox");
  const lightboxImg = lightbox?.querySelector("img");
  let lightboxOpener = null;

  function openLightbox(src, alt, opener) {
    if (!lightbox || !lightboxImg || typeof lightbox.showModal !== "function")
      return;
    lightboxOpener = opener || null;
    lightboxImg.src = src;
    lightboxImg.alt = alt || "";
    lightbox.showModal();
    lightbox.querySelector("button")?.focus();
  }

  if (lightbox) {
    lightbox.querySelector("button")?.addEventListener("click", () => {
      lightbox.close();
    });
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) lightbox.close();
    });
    lightbox.addEventListener("close", () => {
      if (lightboxImg) lightboxImg.removeAttribute("src");
      lightboxOpener?.focus({ preventScroll: true });
    });
  }

  document.querySelectorAll(".chamber").forEach((chamber) => {
    const viewport = chamber.querySelector(".artwork-viewport");
    const mainImg = viewport?.querySelector("img");
    const mainVideo = viewport?.querySelector("video");
    const caption = chamber.querySelector(".plate-caption");
    const zoomBtn = chamber.querySelector(".artwork-zoom-btn");
    const thumbs = chamber.querySelectorAll(".plate-thumb");

    thumbs.forEach((btn) => {
      btn.addEventListener("click", () => {
        thumbs.forEach((t) => t.classList.remove("is-active"));
        btn.classList.add("is-active");
        window.CastleAudio?.playClick();

        const isVideo = btn.dataset.type === "video";
        const src = btn.dataset.src;
        const cap = btn.dataset.caption || "";
        if (caption) caption.textContent = cap;

        if (isVideo && mainVideo) {
          if (mainImg) mainImg.hidden = true;
          mainVideo.hidden = false;
          if (zoomBtn) zoomBtn.hidden = true;
          mainVideo.play().catch(() => {});
        } else if (mainImg) {
          if (mainVideo) {
            mainVideo.pause();
            mainVideo.hidden = true;
          }
          mainImg.hidden = false;
          if (zoomBtn) zoomBtn.hidden = false;
          mainImg.style.opacity = "0.25";
          mainImg.src = src;
          mainImg.alt = cap;
          mainImg.onload = () => {
            mainImg.style.opacity = "1";
          };
          setTimeout(() => {
            mainImg.style.opacity = "1";
          }, 120);
        }
      });
    });

    if (zoomBtn && mainImg) {
      zoomBtn.addEventListener("click", () => {
        openLightbox(mainImg.currentSrc || mainImg.src, mainImg.alt, zoomBtn);
      });
    }
  });

  /* =====================================================================
     3. CHAMBER HUD & SPINE STATE SYNC
     ===================================================================== */
  const hudTag = document.querySelector("[data-hud-chamber]");
  const spineNodes = Array.from(document.querySelectorAll(".spine-node"));

  function setActiveSpine(id, label) {
    if (hudTag && label) hudTag.textContent = label;
    spineNodes.forEach((node) => {
      const match = node.dataset.target === id;
      node.classList.toggle("is-active", match);
    });
  }

  function markSpineLit(id) {
    const node = spineNodes.find((n) => n.dataset.target === id);
    if (node) node.classList.add("is-lit");
  }

  /* =====================================================================
     4. MASTER GSAP 3.13 + SCROLLTRIGGER CHOREOGRAPHY
     ===================================================================== */
  if (window.gsap && window.ScrollTrigger && !reduced.matches) {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });

    // Continuous deep-corridor camera glide across entire castle scroll
    const corridorImg = document.querySelector(".castle-corridor-img");
    if (corridorImg) {
      gsap.fromTo(
        corridorImg,
        { scale: 1.0, yPercent: 0 },
        {
          scale: 1.34,
          yPercent: -4,
          ease: "none",
          scrollTrigger: {
            trigger: ".castle-main",
            start: "top top",
            end: "bottom bottom",
            scrub: 1.1,
          },
        },
      );
    }

    // ACT 0: Massive Gothic Double Doors swinging open into the hall
    const threshold = document.querySelector("#aula-masuk");
    if (threshold) {
      const doorTl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: threshold,
          start: "top top",
          end: "+=130%",
          pin: true,
          scrub: 0.7,
          anticipatePin: 1,
          onEnter: () => setActiveSpine("aula-masuk", "Gerbang Aula"),
          onEnterBack: () => setActiveSpine("aula-masuk", "Gerbang Aula"),
        },
      });

      doorTl
        .fromTo(
          ".door-seam-glow",
          { opacity: 0, scaleY: 0.3 },
          { opacity: 1, scaleY: 1, duration: 0.22 },
          0,
        )
        .to(
          ".threshold-copy",
          { opacity: 0, y: -42, scale: 0.96, duration: 0.3 },
          0.04,
        )
        .fromTo(
          ".door-left",
          { rotationY: 0 },
          { rotationY: 88, duration: 0.75, ease: "power1.inOut" },
          0.1,
        )
        .fromTo(
          ".door-right",
          { rotationY: 0 },
          { rotationY: -88, duration: 0.75, ease: "power1.inOut" },
          0.1,
        )
        .fromTo(
          ".doors-portal",
          { scale: 1 },
          { scale: 1.56, duration: 0.82 },
          0.08,
        )
        .to(
          ".door-seam-glow",
          { opacity: 0, duration: 0.24 },
          0.55,
        )
        .to(
          ".doors-portal, .threshold-veil",
          { autoAlpha: 0, duration: 0.2 },
          0.74,
        );
    }

    // ACTS 1..7: Seven Candlelit Portfolio Chambers
    const chambers = Array.from(document.querySelectorAll(".chamber"));
    const chamberTriggers = new Map();

    chambers.forEach((chamber, index) => {
      const id = chamber.id;
      const title = chamber.dataset.chamberLabel || `Karya ${index + 1}`;
      const isRight = chamber.classList.contains("chamber--right");

      const darkness = chamber.querySelector(".chamber-darkness");
      const lightPool = chamber.querySelector(".chamber-light-pool");
      const numeral = chamber.querySelector(".chamber-numeral");
      const halo = chamber.querySelector(".candle-halo");
      const spark = chamber.querySelector(".candle-spark");
      const flameWrap = chamber.querySelector(".candle-flame-wrap");
      const candleLabel = chamber.querySelector(".candle-label");
      const artwork = chamber.querySelector(".artwork-stage");
      const metaItems = chamber.querySelectorAll(".chamber-meta > *");

      let soundTriggered = false;

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          id: `chamber-${index + 1}`,
          trigger: chamber,
          start: "top top",
          end: "+=145%",
          pin: true,
          scrub: 0.75,
          anticipatePin: 1,
          onUpdate: (self) => {
            const p = self.progress;
            const lit = p > 0.14 && p < 0.88;
            chamber.classList.toggle("is-lit", lit);
            if (lit && !soundTriggered) {
              soundTriggered = true;
              markSpineLit(id);
              window.CastleAudio?.playCandleIgnite(index);
            } else if (p <= 0.04 || p >= 0.96) {
              soundTriggered = false;
            }
          },
          onEnter: () => setActiveSpine(id, title),
          onEnterBack: () => setActiveSpine(id, title),
        },
      });

      chamberTriggers.set(id, tl.scrollTrigger);

      // Phase A (0.00 -> 0.26): Darkness -> Spark -> Candle Flame Blooms -> Firelight Pool Floods Chamber
      tl.fromTo(
        spark,
        { opacity: 0, scale: 0.15 },
        { opacity: 1, scale: 1.5, duration: 0.08, ease: "power2.out" },
        0.04,
      )
        .to(spark, { opacity: 0, scale: 2.2, duration: 0.09 }, 0.12)
        .fromTo(
          flameWrap,
          { opacity: 0, scale: 0 },
          { opacity: 1, scale: 1, duration: 0.18, ease: "back.out(1.6)" },
          0.07,
        )
        .fromTo(
          halo,
          { opacity: 0, scale: 0.18 },
          { opacity: 1, scale: 1, duration: 0.22, ease: "power2.out" },
          0.09,
        )
        .fromTo(
          lightPool,
          { opacity: 0, scale: 0.16 },
          { opacity: 1, scale: 1.12, duration: 0.28, ease: "power2.out" },
          0.1,
        )
        .fromTo(
          darkness,
          { opacity: 0.93 },
          { opacity: 0.2, duration: 0.28, ease: "power1.out" },
          0.1,
        )
        .fromTo(
          candleLabel,
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.16 },
          0.18,
        )
        .fromTo(
          numeral,
          { opacity: 0, scale: 0.92 },
          { opacity: 1, scale: 1, duration: 0.24 },
          0.16,
        )

        // Phase B (0.20 -> 0.50): Illuminated Portfolio Emerges from Shadow
        .fromTo(
          artwork,
          {
            opacity: 0,
            y: 52,
            scale: 0.91,
            rotateY: isRight ? -8 : 8,
            filter: "brightness(0.16)",
          },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            rotateY: 0,
            filter: "brightness(1)",
            duration: 0.28,
            ease: "power2.out",
          },
          0.2,
        )
        .fromTo(
          metaItems,
          { opacity: 0, y: 26 },
          {
            opacity: 1,
            y: 0,
            duration: 0.22,
            stagger: 0.04,
            ease: "power2.out",
          },
          0.24,
        )

        // Phase C (0.50 -> 0.78): Illuminated Contemplation Hold (subtle breathing)
        .to(lightPool, { scale: 1.18, duration: 0.26 }, 0.5)

        // Phase D (0.80 -> 1.00): Candle Dims & Chamber Folds Back Into Castle Depth
        .to(
          artwork,
          {
            opacity: 0.08,
            y: -36,
            scale: 0.94,
            filter: "brightness(0.24)",
            duration: 0.2,
            ease: "power1.in",
          },
          0.8,
        )
        .to(
          metaItems,
          { opacity: 0, y: -20, duration: 0.16, stagger: 0.02 },
          0.8,
        )
        .to(
          [flameWrap, halo],
          { opacity: 0.18, scale: 0.35, duration: 0.18 },
          0.82,
        )
        .to(lightPool, { opacity: 0.06, scale: 0.45, duration: 0.2 }, 0.8)
        .to(numeral, { opacity: 0, duration: 0.16 }, 0.8)
        .to(candleLabel, { opacity: 0, duration: 0.14 }, 0.8)
        .to(darkness, { opacity: 0.92, duration: 0.2 }, 0.8);
    });

    // ACT 8: Web & Digital Products Atelier reveal
    const webSection = document.querySelector("#web-projects");
    if (webSection) {
      ScrollTrigger.create({
        trigger: webSection,
        start: "top 55%",
        end: "bottom 45%",
        onEnter: () => setActiveSpine("web-projects", "Web & Apps (7)"),
        onEnterBack: () => setActiveSpine("web-projects", "Web & Apps (7)"),
      });

      gsap.from("#web-projects .web-card", {
        opacity: 0,
        y: 34,
        duration: 0.65,
        stagger: 0.08,
        ease: "power2.out",
        scrollTrigger: {
          trigger: "#web-projects .web-grid",
          start: "top 84%",
          once: true,
        },
      });
    }

    // ACT 9: Study section reveals
    const studySection = document.querySelector("#pengalaman");
    if (studySection) {
      ScrollTrigger.create({
        trigger: studySection,
        start: "top 55%",
        end: "bottom 45%",
        onEnter: () => setActiveSpine("pengalaman", "Pengalaman"),
        onEnterBack: () => setActiveSpine("pengalaman", "Pengalaman"),
      });

      gsap.from("#pengalaman .role", {
        opacity: 0,
        y: 30,
        duration: 0.7,
        stagger: 0.12,
        ease: "power2.out",
        scrollTrigger: {
          trigger: "#pengalaman .role-list",
          start: "top 82%",
          once: true,
        },
      });
    }

    // ACT 9: Grand Collaboration Finale reveal
    const finaleSection = document.querySelector("#kolaborasi");
    if (finaleSection) {
      ScrollTrigger.create({
        trigger: finaleSection,
        start: "top 58%",
        onEnter: () => setActiveSpine("kolaborasi", "Kolaborasi"),
        onEnterBack: () => setActiveSpine("kolaborasi", "Kolaborasi"),
      });

      gsap.from(".finale-content > *", {
        opacity: 0,
        y: 28,
        duration: 0.75,
        stagger: 0.09,
        ease: "power2.out",
        scrollTrigger: {
          trigger: ".finale-content",
          start: "top 80%",
          once: true,
        },
      });
    }

    // Spine & Talk button smooth scroll directly into each chamber's illuminated plateau!
    function jumpToTarget(targetId) {
      const st = chamberTriggers.get(targetId);
      if (st) {
        // Scroll straight to progress ~0.62 where the candle is fully lit & artwork is centered!
        const targetY = st.start + (st.end - st.start) * 0.62;
        window.scrollTo({ top: targetY, behavior: "smooth" });
        return;
      }
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }

    spineNodes.forEach((btn) => {
      btn.addEventListener("click", () => {
        window.CastleAudio?.playClick();
        jumpToTarget(btn.dataset.target);
      });
    });

    document.querySelectorAll("[data-scroll-to]").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        window.CastleAudio?.playClick();
        jumpToTarget(el.dataset.scrollTo);
      });
    });

    // Support direct hash navigation like /castle#karya-lenos
    if (window.location.hash) {
      const targetId = window.location.hash.slice(1);
      setTimeout(() => jumpToTarget(targetId), 250);
    }
  } else {
    // Reduced-motion simple jump
    spineNodes.forEach((btn) => {
      btn.addEventListener("click", () => {
        document
          .getElementById(btn.dataset.target)
          ?.scrollIntoView({ behavior: "auto" });
      });
    });
  }

  /* =====================================================================
     5. ONE-CLICK COPY EMAIL (business@adrianmuthi.my.id)
     ===================================================================== */
  const copyBtn = document.querySelector("[data-copy-email]");
  if (copyBtn) {
    const emailAddr = "business@adrianmuthi.my.id";
    const labelSpan = copyBtn.querySelector("span");
    let resetTimer = 0;

    copyBtn.addEventListener("click", async () => {
      window.CastleAudio?.playClick();
      try {
        await navigator.clipboard.writeText(emailAddr);
      } catch {
        const ta = document.createElement("textarea");
        ta.value = emailAddr;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.append(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }
      if (labelSpan) labelSpan.textContent = "Email Tersalin ✓";
      window.dispatchEvent(
        new CustomEvent("cursor-pulse", {
          detail: { color: "rgba(255, 226, 152, 0.95)" },
        }),
      );
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        if (labelSpan) labelSpan.textContent = "Salin Email";
      }, 2400);
    });
  }

  /* =====================================================================
     6. INTERACTIVE FINALE "STIR THE EMBERS" PHYSICS CANVAS (hhstack.com homage)
     ===================================================================== */
  const sandbox = document.querySelector(".finale-sandbox");
  const sandCanvas = sandbox?.querySelector("canvas");
  if (sandbox && sandCanvas && !reduced.matches) {
    const sCtx = sandCanvas.getContext("2d");
    let sw = 0;
    let sh = 0;
    let particles = [];
    const mouse = { x: -999, y: -999, vx: 0, vy: 0, active: false };

    const COLORS = ["#f2d89f", "#d6a452", "#ede8dc", "#6f695d", "#b57432"];
    const SHAPES = ["circle", "ring", "diamond", "triangle", "bar"];

    function initSandbox() {
      const r = sandbox.getBoundingClientRect();
      sw = r.width || window.innerWidth;
      sh = r.height || 180;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      sandCanvas.width = Math.round(sw * dpr);
      sandCanvas.height = Math.round(sh * dpr);
      sCtx?.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(95, Math.max(46, Math.round(sw / 16)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * sw,
        y: sh * 0.35 + Math.random() * sh * 0.58,
        vx: (Math.random() - 0.5) * 16,
        vy: (Math.random() - 0.5) * 10,
        size: 3.5 + Math.random() * 6.5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 1.4,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        shape: SHAPES[Math.floor(Math.random() * SHAPES.length)],
        alpha: 0.45 + Math.random() * 0.5,
      }));
    }

    new ResizeObserver(initSandbox).observe(sandbox);
    initSandbox();

    sandbox.addEventListener(
      "pointermove",
      (e) => {
        const r = sandbox.getBoundingClientRect();
        const nx = e.clientX - r.left;
        const ny = e.clientY - r.top;
        mouse.vx = nx - mouse.x;
        mouse.vy = ny - mouse.y;
        mouse.x = nx;
        mouse.y = ny;
        mouse.active = true;
      },
      { passive: true },
    );

    sandbox.addEventListener("pointerleave", () => {
      mouse.active = false;
    });

    let lastS = performance.now();
    let sandboxVisible = false;
    new IntersectionObserver(([entry]) => {
      sandboxVisible = entry.isIntersecting;
    }).observe(sandbox);

    function drawSandbox(now) {
      const dt = Math.min(0.05, (now - lastS) / 1000);
      lastS = now;

      if (sandboxVisible && !document.hidden && sCtx) {
        sCtx.clearRect(0, 0, sw, sh);

        for (const p of particles) {
          if (mouse.active) {
            const dx = p.x - mouse.x;
            const dy = p.y - mouse.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 115 && dist > 0.1) {
              const force = (1 - dist / 115) * 18;
              p.vx += (dx / dist) * force + mouse.vx * 0.22;
              p.vy += (dy / dist) * force + mouse.vy * 0.22;
              p.vrot += (mouse.vx * 0.015) * (1 - dist / 115);
            }
          }

          // Gentle float + soft bottom settle + friction
          p.vy += 12 * dt;
          p.vx *= 0.965;
          p.vy *= 0.965;
          p.vrot *= 0.97;

          p.x += p.vx * dt * 6;
          p.y += p.vy * dt * 6;
          p.rot += p.vrot * dt * 2;

          if (p.x < 10) {
            p.x = 10;
            p.vx *= -0.6;
          } else if (p.x > sw - 10) {
            p.x = sw - 10;
            p.vx *= -0.6;
          }
          if (p.y < 14) {
            p.y = 14;
            p.vy *= -0.5;
          } else if (p.y > sh - 12) {
            p.y = sh - 12;
            p.vy *= -0.45;
          }

          sCtx.save();
          sCtx.translate(p.x, p.y);
          sCtx.rotate(p.rot);
          sCtx.globalAlpha = p.alpha;
          sCtx.fillStyle = p.color;
          sCtx.strokeStyle = p.color;
          sCtx.lineWidth = 1.25;

          const s = p.size;
          if (p.shape === "circle") {
            sCtx.beginPath();
            sCtx.arc(0, 0, s * 0.55, 0, Math.PI * 2);
            sCtx.fill();
          } else if (p.shape === "ring") {
            sCtx.beginPath();
            sCtx.arc(0, 0, s * 0.72, 0, Math.PI * 2);
            sCtx.stroke();
          } else if (p.shape === "diamond") {
            sCtx.beginPath();
            sCtx.moveTo(0, -s);
            sCtx.lineTo(s * 0.68, 0);
            sCtx.lineTo(0, s);
            sCtx.lineTo(-s * 0.68, 0);
            sCtx.closePath();
            sCtx.fill();
          } else if (p.shape === "triangle") {
            sCtx.beginPath();
            sCtx.moveTo(0, -s * 0.85);
            sCtx.lineTo(s * 0.78, s * 0.68);
            sCtx.lineTo(-s * 0.78, s * 0.68);
            sCtx.closePath();
            sCtx.stroke();
          } else {
            sCtx.fillRect(-s * 0.9, -1.2, s * 1.8, 2.4);
          }
          sCtx.restore();
        }
        mouse.vx *= 0.8;
        mouse.vy *= 0.8;
      }

      requestAnimationFrame(drawSandbox);
    }
    requestAnimationFrame(drawSandbox);
  }
})();
