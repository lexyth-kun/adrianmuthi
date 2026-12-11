/* Reusable WebGL2 Liquid Glass Refraction & Metaball Engine
   Inspired by liquidglass.onemorethink.dev (WebGL2 GLSL ES 3.00):
   - Single shared offscreen WebGL2 context blitted into per-element 2D canvases
   - Rounded-rect SDF + polynomial smooth-min metaball fusion (melt)
   - Bevel height profile t^(1/1.4) + finite-difference surface normals
   - Rim optical refraction + RGB chromatic aberration dispersion
   - Hardware mipmap variable blur (textureLod) + Fresnel rim + cursor specular + press glow
   - Analytical damped harmonic springs with out-of-phase X/Y wobble
   - Graceful automatic CSS backdrop-filter fallback when WebGL2 is unavailable */
(() => {
  const VERTEX_SRC = `#version 300 es
    out vec2 vUv;
    void main() {
      vec2 pos[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
      vec2 p = pos[gl_VertexID];
      vUv = p * 0.5 + 0.5;
      gl_Position = vec4(p, 0.0, 1.0);
    }
  `;

  const FRAGMENT_SRC = `#version 300 es
    precision highp float;

    in vec2 vUv;
    out vec4 outColor;

    uniform sampler2D uBack;
    uniform vec2 uResolution;   // Canvas CSS px size (including margin)
    uniform vec2 uHostSize;     // Glass pill/card CSS px size
    uniform vec2 uBackRect;     // Backdrop texture coverage in CSS px
    uniform vec2 uBackOffset;   // Offset of canvas top-left inside backdrop texture
    uniform float uRadius;      // Corner radius in CSS px
    uniform float uBevel;       // Bevel thickness in CSS px
    uniform float uRefract;     // Edge refraction strength in CSS px
    uniform float uDisp;        // Chromatic aberration dispersion
    uniform float uBlurCenter;  // Center mipmap LOD blur
    uniform float uBlurEdge;    // Edge mipmap LOD blur
    uniform float uSat;         // Saturation boost
    uniform vec4 uTint;         // rgba tint color
    uniform vec2 uPointer;      // Local pointer position relative to center (CSS px)
    uniform float uHover;       // Hover spring [0..1]
    uniform float uPress;       // Press spring [0..1]
    uniform vec2 uMeltOffset;   // Optional neighbor/droplet offset relative to center
    uniform vec2 uMeltSize;     // Optional neighbor/droplet half-size (0 if none)
    uniform float uMeltK;       // Smooth-min fusion radius
    uniform float uDark;        // 1.0 dark mode, 0.0 light mode

    float sdRoundBox(vec2 p, vec2 b, float r) {
      vec2 q = abs(p) - b + r;
      return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
    }

    // Polynomial smooth-min union for liquid metaball fusion
    float smin(float a, float b, float k) {
      if (k <= 0.001) return min(a, b);
      float h = clamp(0.5 + 0.5 * (a - b) / k, 0.0, 1.0);
      return mix(a, b, h) - k * h * (1.0 - h);
    }

    float mapShape(vec2 p) {
      vec2 halfSize = uHostSize * 0.5;
      float r = min(uRadius, min(halfSize.x, halfSize.y));
      float d = sdRoundBox(p, halfSize, r);
      if (uMeltSize.x > 0.5 && uMeltSize.y > 0.5) {
        float mr = min(uMeltSize.x, uMeltSize.y);
        float d2 = sdRoundBox(p - uMeltOffset, uMeltSize, mr);
        d = smin(d, d2, uMeltK);
      }
      return d;
    }

    float bevelHeight(vec2 p) {
      float d = mapShape(p);
      float t = pow(clamp(-d / max(uBevel, 1.0), 0.0, 1.0), 0.7142857);
      return sqrt(max(0.0, 1.0 - (1.0 - t) * (1.0 - t)));
    }

    vec3 adjustSaturation(vec3 col, float sat) {
      float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
      return mix(vec3(lum), col, sat);
    }

    vec3 sampleBack(vec2 pxPos, float lod) {
      vec2 uv = (uBackOffset + pxPos) / max(uBackRect, vec2(1.0));
      uv = clamp(uv, vec2(0.002), vec2(0.998));
      return textureLod(uBack, uv, lod).rgb;
    }

    void main() {
      // Canvas pixel coordinate (top-down CSS px)
      vec2 fragPx = vec2(vUv.x, 1.0 - vUv.y) * uResolution;
      vec2 p = fragPx - uResolution * 0.5;

      float dist = mapShape(p);

      // Soft physical drop shadow outside SDF
      float shadowDist = mapShape(p - vec2(0.0, 10.0));
      float nearSh = exp(-max(shadowDist, 0.0) * 0.16) * (uDark > 0.5 ? 0.42 : 0.16);
      float farSh  = exp(-max(shadowDist, 0.0) * 0.055) * (uDark > 0.5 ? 0.28 : 0.10);
      float shadowAlpha = clamp((nearSh + farSh) * smoothstep(-2.0, 3.0, dist), 0.0, 0.65);

      // Anti-aliased SDF interior mask
      float aa = 1.15;
      float inside = 1.0 - smoothstep(-aa, aa, dist);

      if (inside < 0.001) {
        outColor = vec4(0.0, 0.0, 0.0, shadowAlpha);
        return;
      }

      // Finite-difference surface normal from curved bevel heightfield
      float e = 1.35;
      float hC = bevelHeight(p);
      float gx = (bevelHeight(p + vec2(e, 0.0)) - bevelHeight(p - vec2(e, 0.0))) / (2.0 * e);
      float gy = (bevelHeight(p + vec2(0.0, e)) - bevelHeight(p - vec2(0.0, e))) / (2.0 * e);
      vec3 normal = normalize(vec3(-gx * 26.0, -gy * 26.0, 1.0));

      // Rim refraction band + optical displacement
      float bendEdge = 1.0 - smoothstep(0.0, max(uBevel * 0.85, 6.0), -dist);
      vec2 gradDir = normalize(vec2(gx, gy) + vec2(1e-5));
      float refractStrength = uRefract * (1.0 - uPress * 0.16);
      vec2 bend = -gradDir * refractStrength * pow(bendEdge, 1.55);

      // Subtle center lens magnification
      vec2 magShift = -p * (0.032 * hC);
      vec2 samplePos = fragPx + bend + magShift;

      // Variable mipmap LOD blur (sharper center, richer refractive blur on rim)
      float lod = max(mix(uBlurCenter, uBlurEdge, pow(bendEdge, 1.35)), 0.0);

      // RGB chromatic aberration dispersion along the refractive bend vector
      float split = uDisp * 0.42;
      float r = sampleBack(samplePos + bend * split, lod).r;
      float g = sampleBack(samplePos, lod).g;
      float b = sampleBack(samplePos - bend * split, lod).b;
      vec3 refracted = adjustSaturation(vec3(r, g, b), uSat);

      // Adaptive surface tint
      vec3 glassCol = mix(refracted, uTint.rgb, uTint.a);

      // Top studio sky reflection & inner depth shading
      float topRefl = (1.0 - smoothstep(-0.1, 0.8, normal.y)) * (1.0 - normal.x * 0.14);
      glassCol += vec3(1.0, 0.98, 0.95) * topRefl * (uDark > 0.5 ? 0.11 : 0.18);

      // Inner bevel shadow crease
      float innerCrease = smoothstep(0.0, 1.0, bendEdge) * (1.0 - smoothstep(0.7, 1.0, bendEdge));
      glassCol *= (1.0 - innerCrease * (uDark > 0.5 ? 0.16 : 0.07));

      // Fresnel grazing specular rim + cursor-aimed directional highlight
      float fresnel = pow(clamp(1.0 - normal.z, 0.0, 1.0), 4.2);
      vec2 lightVec = normalize(uPointer - p + vec2(1e-4));
      float cursorSpec = pow(max(dot(normalize(normal.xy + vec2(1e-4)), lightVec), 0.0), 3.0);
      float studioRim = pow(max(dot(normalize(normal.xy + vec2(1e-4)), normalize(vec2(-0.65, -0.76))), 0.0), 2.5);
      float rimLine = smoothstep(2.6, 0.2, abs(dist + 0.6));

      vec3 rimTint = uDark > 0.5 ? vec3(1.0, 0.96, 0.88) : vec3(1.0, 1.0, 1.0);
      glassCol += rimTint * fresnel * (0.28 + studioRim * 0.35 + cursorSpec * 0.45 * (0.35 + uHover * 0.65));
      glassCol += rimTint * rimLine * (0.24 + studioRim * 0.42 + cursorSpec * 0.38);

      // Warm subtle bottom caustic
      float bottomCaustic = smoothstep(0.25, 0.95, normal.y) * bendEdge;
      glassCol += vec3(1.0, 0.92, 0.78) * bottomCaustic * 0.14;

      // Interactive press radial light injection
      if (uPress > 0.005 || uHover > 0.01) {
        float ptrDist = length(p - uPointer);
        float radius = max(max(uHostSize.x, uHostSize.y) * 0.75, 48.0);
        float radial = exp(-pow(ptrDist / radius, 2.0) * 2.4);
        glassCol += vec3(1.0, 0.97, 0.92) * radial * (uHover * 0.09 + uPress * 0.28);
      }

      // Composite glass over outer drop shadow with premultiplied alpha
      vec3 finalRgb = mix(vec3(0.0), clamp(glassCol, 0.0, 1.35), inside);
      float finalA = max(inside, shadowAlpha);
      outColor = vec4(finalRgb * finalA, finalA);
    }
  `;

  function stepSpring(state, target, omega, zeta, dt) {
    const x = state.value - target;
    const v = state.vel;
    if (Math.abs(x) < 0.0005 && Math.abs(v) < 0.0005) {
      state.value = target;
      state.vel = 0;
      return false;
    }
    const accel = -omega * omega * x - 2 * zeta * omega * v;
    state.vel += accel * dt;
    state.value += state.vel * dt;
    return true;
  }

  class LiquidGlassEngine {
    constructor() {
      this.surfaces = new Set();
      this.rafId = 0;
      this.lastTime = performance.now();
      this.backdropCanvas = document.createElement("canvas");
      this.backdropCtx = this.backdropCanvas.getContext("2d");
      this.glCanvas = document.createElement("canvas");
      this.gl = this.glCanvas.getContext("webgl2", {
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
      });
      this.ready = false;
      this.backdropDrawer = null;

      if (this.gl) {
        this._initGL();
      }
    }

    _initGL() {
      const gl = this.gl;
      const vs = gl.createShader(gl.VERTEX_SHADER);
      gl.shaderSource(vs, VERTEX_SRC);
      gl.compileShader(vs);
      const fs = gl.createShader(gl.FRAGMENT_SHADER);
      gl.shaderSource(fs, FRAGMENT_SRC);
      gl.compileShader(fs);

      if (
        !gl.getShaderParameter(vs, gl.COMPILE_STATUS) ||
        !gl.getShaderParameter(fs, gl.COMPILE_STATUS)
      ) {
        return;
      }

      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

      this.program = prog;
      this.vao = gl.createVertexArray();
      this.tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, this.tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(
        gl.TEXTURE_2D,
        gl.TEXTURE_MIN_FILTER,
        gl.LINEAR_MIPMAP_LINEAR,
      );
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

      const names = [
        "uBack",
        "uResolution",
        "uHostSize",
        "uBackRect",
        "uBackOffset",
        "uRadius",
        "uBevel",
        "uRefract",
        "uDisp",
        "uBlurCenter",
        "uBlurEdge",
        "uSat",
        "uTint",
        "uPointer",
        "uHover",
        "uPress",
        "uMeltOffset",
        "uMeltSize",
        "uMeltK",
        "uDark",
      ];
      this.u = {};
      names.forEach((n) => {
        this.u[n] = gl.getUniformLocation(prog, n);
      });

      this.ready = true;
    }

    setBackdrop(width, height, drawFn) {
      this.backdropDrawer = drawFn;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      // Power-of-two-friendly mipmap texture size capped for speed
      const tw = Math.min(1024, Math.max(256, Math.round(width * dpr)));
      const th = Math.min(1024, Math.max(256, Math.round(height * dpr)));
      this.backCssW = width;
      this.backCssH = height;
      this.backdropCanvas.width = tw;
      this.backdropCanvas.height = th;

      this.refreshBackdrop();
    }

    refreshBackdrop() {
      if (!this.ready || !this.backdropDrawer) return;
      const ctx = this.backdropCtx;
      const tw = this.backdropCanvas.width;
      const th = this.backdropCanvas.height;
      ctx.save();
      ctx.setTransform(tw / this.backCssW, 0, 0, th / this.backCssH, 0, 0);
      this.backdropDrawer(ctx, this.backCssW, this.backCssH);
      ctx.restore();

      const gl = this.gl;
      gl.bindTexture(gl.TEXTURE_2D, this.tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        this.backdropCanvas,
      );
      gl.generateMipmap(gl.TEXTURE_2D);
      this.requestFrame();
    }

    attach(el, opts = {}) {
      if (!this.ready) return null;
      const margin = opts.margin ?? 22;
      const canvas = document.createElement("canvas");
      canvas.className = "lg-webgl-layer";
      canvas.setAttribute("aria-hidden", "true");
      Object.assign(canvas.style, {
        position: "absolute",
        left: `-${margin}px`,
        top: `-${margin}px`,
        width: `calc(100% + ${margin * 2}px)`,
        height: `calc(100% + ${margin * 2}px)`,
        pointerEvents: "none",
        zIndex: "-1",
      });
      if (getComputedStyle(el).position === "static") {
        el.style.position = "relative";
      }
      el.style.isolation = "isolate";
      el.prepend(canvas);

      const surface = {
        el,
        canvas,
        ctx: canvas.getContext("2d"),
        margin,
        opts: {
          radius: opts.radius ?? 999,
          bevel: opts.bevel ?? 26,
          refract: opts.refract ?? 22,
          disp: opts.disp ?? 0.22,
          blurCenter: opts.blurCenter ?? 0.45,
          blurEdge: opts.blurEdge ?? 1.85,
          sat: opts.sat ?? 1.35,
          tint: opts.tint ?? [1, 1, 1, 0.08],
          dark: opts.dark ?? 1,
          container: opts.container ?? null,
          meltTarget: opts.meltTarget ?? null,
          meltK: opts.meltK ?? 24,
        },
        pointer: { x: 0, y: -30 },
        hover: { value: 0, vel: 0 },
        press: { value: 0, vel: 0 },
        wobbleX: { value: 1, vel: 0 },
        wobbleY: { value: 1, vel: 0 },
        targetHover: 0,
        targetPress: 0,
        targetScaleX: 1,
        targetScaleY: 1,
        dirty: true,
      };

      el.addEventListener("pointerenter", () => {
        surface.targetHover = 1;
        surface.targetScaleX = 1.03;
        surface.targetScaleY = 1.02;
        this.requestFrame();
      });
      el.addEventListener("pointerleave", () => {
        surface.targetHover = 0;
        surface.targetPress = 0;
        surface.targetScaleX = 1;
        surface.targetScaleY = 1;
        this.requestFrame();
      });
      el.addEventListener("pointerdown", (e) => {
        const r = el.getBoundingClientRect();
        surface.pointer.x = e.clientX - (r.left + r.width * 0.5);
        surface.pointer.y = e.clientY - (r.top + r.height * 0.5);
        surface.targetPress = 1;
        surface.targetScaleX = 0.97;
        surface.targetScaleY = 0.96;
        this.requestFrame();
      });
      window.addEventListener("pointerup", () => {
        if (surface.targetPress > 0) {
          surface.targetPress = 0;
          surface.targetScaleX = surface.targetHover ? 1.03 : 1;
          surface.targetScaleY = surface.targetHover ? 1.02 : 1;
          this.requestFrame();
        }
      });
      el.addEventListener(
        "pointermove",
        (e) => {
          const r = el.getBoundingClientRect();
          surface.pointer.x = e.clientX - (r.left + r.width * 0.5);
          surface.pointer.y = e.clientY - (r.top + r.height * 0.5);
          surface.dirty = true;
          this.requestFrame();
        },
        { passive: true },
      );

      this.surfaces.add(surface);
      el.setAttribute("data-glass-ready", "true");
      this.requestFrame();
      return surface;
    }

    requestFrame() {
      if (!this.rafId && this.ready) {
        this.lastTime = performance.now();
        this.rafId = requestAnimationFrame((t) => this._tick(t));
      }
    }

    _tick(now) {
      this.rafId = 0;
      const dt = Math.min(0.035, Math.max(0.001, (now - this.lastTime) / 1000));
      this.lastTime = now;

      let keepRunning = false;
      const gl = this.gl;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      gl.useProgram(this.program);
      gl.bindVertexArray(this.vao);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.tex);
      gl.uniform1i(this.u.uBack, 0);

      for (const s of this.surfaces) {
        const m1 = stepSpring(s.hover, s.targetHover, 14, 0.72, dt);
        const m2 = stepSpring(s.press, s.targetPress, 16, 0.6, dt);
        // Out-of-phase X/Y springs create organic liquid-gel wobble
        const m3 = stepSpring(s.wobbleX, s.targetScaleX, 17, 0.42, dt);
        const m4 = stepSpring(s.wobbleY, s.targetScaleY, 12, 0.34, dt);

        if (m1 || m2 || m3 || m4) {
          keepRunning = true;
          s.dirty = true;
        }
        if (!s.dirty) continue;
        s.dirty = false;

        const rect = s.el.getBoundingClientRect();
        if (rect.width < 4 || rect.height < 4) continue;

        const cRect = s.opts.container
          ? s.opts.container.getBoundingClientRect()
          : { left: 0, top: 0 };

        const cw = rect.width + s.margin * 2;
        const ch = rect.height + s.margin * 2;
        const pw = Math.round(cw * dpr);
        const ph = Math.round(ch * dpr);

        if (s.canvas.width !== pw || s.canvas.height !== ph) {
          s.canvas.width = pw;
          s.canvas.height = ph;
        }
        if (this.glCanvas.width < pw || this.glCanvas.height < ph) {
          this.glCanvas.width = Math.max(this.glCanvas.width, pw);
          this.glCanvas.height = Math.max(this.glCanvas.height, ph);
        }

        // Optional cross-element SDF metaball neighbor
        let meltOx = 0;
        let meltOy = 0;
        let meltSx = 0;
        let meltSy = 0;
        if (s.opts.meltTarget) {
          const mr = s.opts.meltTarget.getBoundingClientRect();
          const cx1 = rect.left + rect.width * 0.5;
          const cy1 = rect.top + rect.height * 0.5;
          const cx2 = mr.left + mr.width * 0.5;
          const cy2 = mr.top + mr.height * 0.5;
          meltOx = cx2 - cx1;
          meltOy = cy2 - cy1;
          meltSx = mr.width * 0.5;
          meltSy = mr.height * 0.5;
        }

        gl.enable(gl.SCISSOR_TEST);
        gl.viewport(0, 0, pw, ph);
        gl.scissor(0, 0, pw, ph);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);

        gl.uniform2f(this.u.uResolution, cw, ch);
        gl.uniform2f(
          this.u.uHostSize,
          rect.width * s.wobbleX.value,
          rect.height * s.wobbleY.value,
        );
        gl.uniform2f(this.u.uBackRect, this.backCssW || 1, this.backCssH || 1);
        gl.uniform2f(
          this.u.uBackOffset,
          rect.left - cRect.left - s.margin,
          rect.top - cRect.top - s.margin,
        );
        gl.uniform1f(this.u.uRadius, s.opts.radius);
        gl.uniform1f(this.u.uBevel, s.opts.bevel + s.press.value * 8);
        gl.uniform1f(this.u.uRefract, s.opts.refract);
        gl.uniform1f(this.u.uDisp, s.opts.disp);
        gl.uniform1f(this.u.uBlurCenter, s.opts.blurCenter);
        gl.uniform1f(this.u.uBlurEdge, s.opts.blurEdge);
        gl.uniform1f(this.u.uSat, s.opts.sat);
        gl.uniform4fv(this.u.uTint, s.opts.tint);
        gl.uniform2f(this.u.uPointer, s.pointer.x, s.pointer.y);
        gl.uniform1f(this.u.uHover, s.hover.value);
        gl.uniform1f(this.u.uPress, s.press.value);
        gl.uniform2f(this.u.uMeltOffset, meltOx, meltOy);
        gl.uniform2f(this.u.uMeltSize, meltSx, meltSy);
        gl.uniform1f(this.u.uMeltK, s.opts.meltK);
        gl.uniform1f(this.u.uDark, s.opts.dark);

        gl.drawArrays(gl.TRIANGLES, 0, 3);

        // Blit the WebGL scissor rect cleanly into the element's 2D canvas
        s.ctx.clearRect(0, 0, pw, ph);
        s.ctx.drawImage(
          this.glCanvas,
          0,
          this.glCanvas.height - ph,
          pw,
          ph,
          0,
          0,
          pw,
          ph,
        );
      }

      if (keepRunning) {
        this.rafId = requestAnimationFrame((t) => this._tick(t));
      }
    }
  }

  window.LiquidGlassEngine = LiquidGlassEngine;
})();
