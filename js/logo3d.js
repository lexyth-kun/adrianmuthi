import {pixelRatio} from "./motion.js?v=20261219";
import {gateLoop, reduced} from "./gate-motion.js?v=20261219";

/* True 3D Beveled Extruded Metallic Logo Renderer for adrian-mark.png
   Computes a smooth chamfered bevel heightfield + normal map from the logo's alpha mask,
   then renders a 20-step 3D parallax extrusion + cursor-angle directional metallic light sweep
   via WebGL1 (with graceful 2D Canvas fallback). */
(() => {
  const canvas = document.querySelector("[data-logo3d]");
  const stage = document.querySelector("[data-logo-stage]");
  if (!canvas || !stage) return;

  const LOGO_SRC = "/assets/scene/adrian-mark.png";

  // Smooth spring-tracked cursor state
  let targetTiltX = 0;
  let targetTiltY = 0;
  let tiltX = 0;
  let tiltY = 0;
  let targetLightX = 0.5;
  let targetLightY = 0.35;
  let lightX = 0.5;
  let lightY = 0.35;
  let sweepDirX = 0.78;
  let sweepDirY = 0.62;
  let targetSweepDirX = 0.78;
  let targetSweepDirY = 0.62;
  let sweepPos = 0.5;
  let targetSweepPos = 0.5;
  let hoverEnergy = 0;
  let targetHover = 0;
  let pulseTime = -10;
  let lastPointer = null;
  let prevFrameTime = performance.now();

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  let active = false;
  function updateFromPointer(e) {
    if (!active || reduced.matches) return;
    const rect = stage.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    const vw = window.innerWidth || 1;
    const vh = window.innerHeight || 1;

    const inside =
      e.clientX >= rect.left - 32 &&
      e.clientX <= rect.right + 32 &&
      e.clientY >= rect.top - 32 &&
      e.clientY <= rect.bottom + 32;

    targetHover = inside ? 1 : 0.25;

    // 3D tilt responds softly across the whole viewport and deepens near the crest
    const nx = clamp((e.clientX - cx) / (inside ? rect.width * 0.55 : vw * 0.55), -1, 1);
    const ny = clamp((e.clientY - cy) / (inside ? rect.height * 0.55 : vh * 0.55), -1, 1);
    targetTiltX = nx;
    targetTiltY = ny;

    // Normalized light point inside canvas UV [0..1]
    targetLightX = clamp((e.clientX - rect.left) / rect.width, -0.35, 1.35);
    targetLightY = clamp((e.clientY - rect.top) / rect.height, -0.35, 1.35);

    // Direction of cursor travel drives the light sweep orientation
    if (lastPointer) {
      const dx = e.clientX - lastPointer.x;
      const dy = e.clientY - lastPointer.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 1.5) {
        targetSweepDirX = dx / dist;
        targetSweepDirY = dy / dist;
        if (inside && dist > 6) {
          window.CastleAudio?.playLogoShimmer((e.clientX / vw) * 2 - 1);
        }
      }
    }
    lastPointer = { x: e.clientX, y: e.clientY };

    // Project pointer offset onto the current sweep direction for smooth cursor-tracking gleam
    const relX = (e.clientX - cx) / (rect.width * 0.65);
    const relY = (e.clientY - cy) / (rect.height * 0.65);
    const proj = relX * targetSweepDirX + relY * targetSweepDirY;
    targetSweepPos = clamp(0.5 + proj * 0.55, -0.25, 1.25);
  }

  window.addEventListener("pointermove", updateFromPointer, { passive: true });
  stage.addEventListener("click", (e) => {
    if (e.detail) updateFromPointer(e);
    if (!reduced.matches) pulseTime = 0;
    window.CastleAudio?.playLogoPulse();
    window.dispatchEvent(
      new CustomEvent("cursor-pulse", {
        detail: { color: "rgba(255, 226, 160, 0.92)" },
      }),
    );
  });
  stage.addEventListener("pointerleave", () => {
    targetHover = 0.15;
  });

  /**
   * Build a 512x512 RGBA height+normal texture directly from adrian-mark.png:
   * R = normal.x (encoded 0..255)
   * G = normal.y (encoded 0..255)
   * B = bevel height (0 at outside, smoothly ramping to 255 on plateau)
   * A = clean anti-aliased alpha mask
   */
  function buildBevelData(img) {
    const size = 512;
    const off = document.createElement("canvas");
    off.width = size;
    off.height = size;
    const ctx = off.getContext("2d", { willReadFrequently: true });
    ctx.clearRect(0, 0, size, size);

    // Center logo with generous margin so 3D extrusion never clips at canvas borders
    const pad = 76;
    const avail = size - pad * 2;
    const ratio = img.width / img.height;
    let dw = avail;
    let dh = avail / ratio;
    if (dh > avail) {
      dh = avail;
      dw = avail * ratio;
    }
    const ox = (size - dw) * 0.5;
    const oy = (size - dh) * 0.5;
    ctx.drawImage(img, ox, oy, dw, dh);

    const src = ctx.getImageData(0, 0, size, size).data;
    const n = size * size;
    const dist = new Float32Array(n);
    const INF = 1e4;

    for (let i = 0; i < n; i++) {
      const a = src[i * 4 + 3] / 255;
      dist[i] = a > 0.35 ? INF : 0;
    }

    // Two-pass Chamfer distance transform (very fast, accurate bevel edge distance)
    const SQRT2 = 1.41421356;
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      const up = row - size;
      for (let x = 1; x < size - 1; x++) {
        const idx = row + x;
        let d = dist[idx];
        if (d === 0) continue;
        const d1 = dist[idx - 1] + 1;
        const d2 = dist[up + x] + 1;
        const d3 = dist[up + x - 1] + SQRT2;
        const d4 = dist[up + x + 1] + SQRT2;
        if (d1 < d) d = d1;
        if (d2 < d) d = d2;
        if (d3 < d) d = d3;
        if (d4 < d) d = d4;
        dist[idx] = d;
      }
    }
    for (let y = size - 2; y >= 1; y--) {
      const row = y * size;
      const dn = row + size;
      for (let x = size - 2; x >= 1; x--) {
        const idx = row + x;
        let d = dist[idx];
        if (d === 0) continue;
        const d1 = dist[idx + 1] + 1;
        const d2 = dist[dn + x] + 1;
        const d3 = dist[dn + x + 1] + SQRT2;
        const d4 = dist[dn + x - 1] + SQRT2;
        if (d1 < d) d = d1;
        if (d2 < d) d = d2;
        if (d3 < d) d = d3;
        if (d4 < d) d = d4;
        dist[idx] = d;
      }
    }

    // Smooth chamfered profile: curved 3D bevel width ~15px in 512px space
    const bevelRadius = 15.5;
    const height = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const t = clamp(dist[i] / bevelRadius, 0, 1);
      // Smooth curved bevel shoulder (sculpted chiseled metal look)
      height[i] = Math.sin(t * Math.PI * 0.5);
    }

    // Light 3x3 box blur on heightfield for silky specular reflections on bevel curves
    const smoothH = new Float32Array(n);
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        smoothH[i] =
          (height[i - size - 1] +
            height[i - size] * 2 +
            height[i - size + 1] +
            height[i - 1] * 2 +
            height[i] * 4 +
            height[i + 1] * 2 +
            height[i + size - 1] +
            height[i + size] * 2 +
            height[i + size + 1]) /
          16;
      }
    }

    // Compute normals via Sobel gradient
    const out = new Uint8Array(n * 4);
    const strength = 4.6;
    for (let y = 1; y < size - 1; y++) {
      const row = y * size;
      for (let x = 1; x < size - 1; x++) {
        const i = row + x;
        const gx =
          smoothH[i - size + 1] +
          2 * smoothH[i + 1] +
          smoothH[i + size + 1] -
          (smoothH[i - size - 1] + 2 * smoothH[i - 1] + smoothH[i + size - 1]);
        const gy =
          smoothH[i + size - 1] +
          2 * smoothH[i + size] +
          smoothH[i + size + 1] -
          (smoothH[i - size - 1] + 2 * smoothH[i - size] + smoothH[i - size + 1]);

        let nx = -gx * strength;
        let ny = -gy * strength;
        let nz = 1.0;
        const len = Math.hypot(nx, ny, nz) || 1;
        nx /= len;
        ny /= len;
        nz /= len;

        const o = i * 4;
        out[o] = Math.round((nx * 0.5 + 0.5) * 255);
        out[o + 1] = Math.round((ny * 0.5 + 0.5) * 255);
        out[o + 2] = Math.round(smoothH[i] * 255);
        out[o + 3] = src[o + 3];
      }
    }

    return { size, data: out };
  }

  function run(draw, gl) {
    function resize() {
      const size = Math.max(canvas.clientWidth, canvas.clientHeight);
      const side = Math.max(1, Math.round(size * pixelRatio(size, size, gl)));
      if (canvas.width !== side || canvas.height !== side) {
        canvas.width = side;
        canvas.height = side;
        gl?.viewport(0, 0, side, side);
      }
    }
    resize();
    const refresh = gateLoop(canvas, draw, visible => {
      active = visible;
      if (reduced.matches) {
        tiltX = tiltY = targetTiltX = targetTiltY = 0;
        targetLightX = 0.5;
        targetLightY = 0.35;
        targetSweepPos = 0.5;
        pulseTime = -10;
      }
    }, gl && !matchMedia("(pointer: coarse)").matches ? 60 : 30);
    new ResizeObserver(() => { resize(); refresh(); }).observe(canvas);
  }

  function startWebGL(img) {
    const gl =
      canvas.getContext("webgl", {
        alpha: true,
        antialias: false,
        depth: false,
        powerPreference: "low-power",
        premultipliedAlpha: true,
      }) ||
      canvas.getContext("experimental-webgl", {
        alpha: true,
        antialias: false,
        depth: false,
        powerPreference: "low-power",
        premultipliedAlpha: true,
      });

    if (!gl) return false;

    const vsSrc = `
      attribute vec2 aPos;
      varying vec2 vUv;
      void main() {
        vUv = aPos * 0.5 + 0.5;
        vUv.y = 1.0 - vUv.y;
        gl_Position = vec4(aPos, 0.0, 1.0);
      }
    `;

    const fsSrc = `
      precision highp float;
      varying vec2 vUv;
      uniform sampler2D uBevel;
      uniform vec2 uTilt;
      uniform vec2 uLight;
      uniform vec2 uSweepDir;
      uniform float uSweepPos;
      uniform float uHover;
      uniform float uTime;
      uniform float uPulse;

      vec3 shadeFace(vec2 uv, vec4 sampleVal) {
        vec2 nXY = sampleVal.rg * 2.0 - 1.0;
        float nz = sqrt(max(0.05, 1.0 - dot(nXY, nXY)));
        vec3 N = normalize(vec3(nXY.x, -nXY.y, nz));
        float h = sampleVal.b;

        // Perspective-tilted view vector
        vec3 V = normalize(vec3(-uTilt.x * 0.35, uTilt.y * 0.35, 1.0));

        // Cursor-tracking primary directional light
        vec3 L = normalize(vec3((uLight.x - uv.x) * 2.1, -(uLight.y - uv.y) * 2.1, 0.72));
        vec3 H = normalize(L + V);

        // Ambient cathedral top-left moon rim light
        vec3 L2 = normalize(vec3(-0.55, 0.75, 0.65));
        vec3 H2 = normalize(L2 + V);

        // Subtle brushed pewter-silver micro grain
        float grain = sin(uv.x * 260.0 + uv.y * 95.0) * 0.015 + sin(uv.y * 340.0) * 0.01;

        // Base sculpted antique silver / brushed titanium tone
        vec3 silverDark = vec3(0.42, 0.41, 0.39);
        vec3 silverMid  = vec3(0.76, 0.74, 0.70);
        vec3 champagne  = vec3(1.00, 0.90, 0.72);
        vec3 pearl      = vec3(0.98, 0.98, 1.00);

        float diff1 = max(dot(N, L), 0.0);
        float diff2 = max(dot(N, L2), 0.0);
        float spec1 = pow(max(dot(N, H), 0.0), 42.0);
        float specBevel = pow(max(dot(N, H), 0.0), 16.0) * (1.0 - h * 0.75);
        float spec2 = pow(max(dot(N, H2), 0.0), 28.0);

        // Fresnel edge highlight on bevel ridge
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.4);

        // Directional cursor-following light sweep ribbon
        vec2 centered = uv - 0.5;
        float proj = dot(centered, normalize(uSweepDir)) + 0.5;
        float bandDist = abs(proj - uSweepPos);
        float sheenCore = exp(-pow(bandDist / 0.085, 2.0));
        float sheenHalo = exp(-pow(bandDist / 0.24, 2.0));
        float sheenBoost = mix(0.32, 1.15, uHover);

        // Gentle idle breathing glint when cursor is away
        float idleProj = dot(centered, normalize(vec2(0.72, 0.69))) + 0.5;
        float idleSweep = mod(uTime * 0.22, 2.2) - 0.55;
        float idleSheen = exp(-pow((idleProj - idleSweep) / 0.14, 2.0)) * (1.0 - uHover * 0.75) * 0.42;

        // Click radial champagne shockwave
        float pRing = 0.0;
        if (uPulse >= 0.0 && uPulse < 1.2) {
          float r = length(uv - 0.5);
          float wave = abs(r - uPulse * 0.65);
          pRing = exp(-pow(wave / 0.07, 2.0)) * (1.0 - uPulse / 1.2) * 1.1;
        }

        vec3 col = mix(silverDark, silverMid, 0.38 + diff1 * 0.42 + diff2 * 0.26 + grain);
        // Deepen engraved inner bevel edge slightly for crisp 3D relief
        col *= mix(0.78, 1.05, smoothstep(0.0, 0.55, h));

        col += pearl * spec1 * 0.72;
        col += champagne * specBevel * (0.45 + uHover * 0.55);
        col += pearl * spec2 * 0.3;
        col += mix(pearl, champagne, 0.45) * fresnel * 0.42;
        col += mix(champagne, pearl, 0.55) * (sheenCore * 0.82 + sheenHalo * 0.24) * sheenBoost;
        col += champagne * idleSheen;
        col += champagne * pRing;

        return clamp(col, 0.0, 1.25);
      }

      void main() {
        // True 3D perspective tilt warp
        vec2 p = vUv - 0.5;
        float persp = 1.0 + (p.x * uTilt.x * 0.14 + p.y * uTilt.y * 0.14);
        vec2 frontUv = p * persp + 0.5;

        // Extrusion direction shifts visibly opposite to camera tilt + subtle static downward/right thickness
        vec2 extrudeVec = vec2(-uTilt.x * 0.036 + 0.008, -uTilt.y * 0.036 + 0.015);

        vec4 front = texture2D(uBevel, clamp(frontUv, 0.0, 1.0));
        float frontAlpha = smoothstep(0.32, 0.68, front.a);

        vec3 finalCol = vec3(0.0);
        float finalAlpha = 0.0;

        // 1. Render 20 stacked 3D extrusion depth slices (back-to-front)
        const int STEPS = 20;
        for (int i = STEPS; i >= 1; i--) {
          float t = float(i) / float(STEPS); // 1.0 = deepest back, near 0 = just behind front
          vec2 sliceUv = frontUv + extrudeVec * t;
          if (sliceUv.x < 0.0 || sliceUv.x > 1.0 || sliceUv.y < 0.0 || sliceUv.y > 1.0) continue;
          vec4 s = texture2D(uBevel, sliceUv);
          float a = smoothstep(0.36, 0.64, s.a);
          if (a > 0.01) {
            // Side wall lighting based on gradient normal + depth AO + cursor gleam
            vec2 sideN = normalize(s.rg * 2.0 - 1.0 + vec2(0.0001));
            vec2 lightDir2D = normalize(uLight - sliceUv + vec2(0.0001));
            float rim = max(dot(sideN, lightDir2D), 0.0);
            float depthShade = mix(0.62, 0.16, t);
            vec3 wallBase = mix(vec3(0.14, 0.14, 0.13), vec3(0.56, 0.52, 0.45), depthShade);
            vec3 wallLit = wallBase + vec3(0.95, 0.84, 0.62) * pow(rim, 2.2) * (0.28 + uHover * 0.35) * (1.0 - t * 0.45);
            finalCol = mix(finalCol, wallLit, a);
            finalAlpha = max(finalAlpha, a);
          }
        }

        // 2. Composite crisp 3D beveled front face over the extruded body
        if (frontAlpha > 0.01) {
          vec3 faceCol = shadeFace(frontUv, front);
          finalCol = mix(finalCol, faceCol, frontAlpha);
          finalAlpha = max(finalAlpha, frontAlpha);
        }

        gl_FragColor = vec4(finalCol * finalAlpha, finalAlpha);
      }
    `;

    function compile(type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    }

    const vs = compile(gl.VERTEX_SHADER, vsSrc);
    const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return false;

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;

    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );

    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const bevel = buildBevelData(img);
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      bevel.size,
      bevel.size,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      bevel.data,
    );

    const uBevel = gl.getUniformLocation(prog, "uBevel");
    const uTilt = gl.getUniformLocation(prog, "uTilt");
    const uLight = gl.getUniformLocation(prog, "uLight");
    const uSweepDir = gl.getUniformLocation(prog, "uSweepDir");
    const uSweepPos = gl.getUniformLocation(prog, "uSweepPos");
    const uHover = gl.getUniformLocation(prog, "uHover");
    const uTime = gl.getUniformLocation(prog, "uTime");
    const uPulse = gl.getUniformLocation(prog, "uPulse");

    gl.uniform1i(uBevel, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    function render(now) {
      const dt = Math.min(0.05, Math.max(0.001, (now - prevFrameTime) / 1000));
      prevFrameTime = now;

      const ease = reduced.matches ? 1 : 1 - Math.exp(-9 * dt);
      const lightEase = reduced.matches ? 1 : 1 - Math.exp(-13 * dt);

      tiltX += (targetTiltX - tiltX) * ease;
      tiltY += (targetTiltY - tiltY) * ease;
      lightX += (targetLightX - lightX) * lightEase;
      lightY += (targetLightY - lightY) * lightEase;
      sweepDirX += (targetSweepDirX - sweepDirX) * ease;
      sweepDirY += (targetSweepDirY - sweepDirY) * ease;
      sweepPos += (targetSweepPos - sweepPos) * lightEase;
      hoverEnergy += (targetHover - hoverEnergy) * ease;

      if (pulseTime >= 0 && pulseTime < 1.3) {
        pulseTime += dt * 1.4;
      }

      const idleBreathX = reduced.matches ? 0 : Math.sin(now * 0.00075) * 0.14;
      const idleBreathY = reduced.matches ? 0 : Math.cos(now * 0.00055) * 0.1;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.uniform2f(uTilt, tiltX * 0.95 + idleBreathX, tiltY * 0.95 + idleBreathY);
      gl.uniform2f(uLight, lightX, lightY);
      gl.uniform2f(uSweepDir, sweepDirX, sweepDirY);
      gl.uniform1f(uSweepPos, sweepPos);
      gl.uniform1f(uHover, hoverEnergy);
      gl.uniform1f(uTime, now * 0.001);
      gl.uniform1f(uPulse, pulseTime);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    run(render, gl);
    return true;
  }

  // Fallback 2D Canvas 3D extruded bevel renderer if WebGL is disabled
  function startCanvas2D(img) {
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      // A failed shader can leave the canvas bound to WebGL.
      canvas.style.background = "center / 70% auto no-repeat url(" + LOGO_SRC + ")";
      return;
    }

    function draw(now) {
      const dt = Math.min(0.05, (now - prevFrameTime) / 1000);
      prevFrameTime = now;
      const ease = 1 - Math.exp(-10 * dt);
      tiltX += (targetTiltX - tiltX) * ease;
      tiltY += (targetTiltY - tiltY) * ease;
      sweepPos += (targetSweepPos - sweepPos) * ease;

      const s = canvas.width;
      ctx.clearRect(0, 0, s, s);
      const pad = s * 0.15;
      const avail = s - pad * 2;
      const ratio = img.width / img.height;
      const dw = ratio >= 1 ? avail : avail * ratio;
      const dh = ratio >= 1 ? avail / ratio : avail;
      const ox = (s - dw) * 0.5;
      const oy = (s - dh) * 0.5;

      // Extruded depth slices
      const steps = 12;
      for (let i = steps; i >= 1; i--) {
        const t = i / steps;
        const dx = (-tiltX * s * 0.025 + s * 0.006) * t;
        const dy = (-tiltY * s * 0.025 + s * 0.012) * t;
        ctx.save();
        ctx.globalAlpha = 0.25 + (1 - t) * 0.35;
        ctx.filter = `brightness(${Math.round(35 + (1 - t) * 35)}%)`;
        ctx.drawImage(img, ox + dx, oy + dy, dw, dh);
        ctx.restore();
      }
      ctx.drawImage(img, ox, oy, dw, dh);
    }
    run(draw);
  }

  const img = new Image();
  img.decoding = "async";
  img.onload = () => {
    if (!startWebGL(img)) {
      startCanvas2D(img);
    }
  };
  img.src = LOGO_SRC;
})();
