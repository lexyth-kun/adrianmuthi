/* Procedural Web Audio atmosphere & spatial SFX engine for Adrian Muthi's Castle.
   Starts muted until toggled; gracefully no-ops when AudioContext is unavailable. */
(() => {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  const toggleBtn = document.querySelector("[data-sound-toggle]");
  const mode = document.body.dataset.soundMode || "gate";

  const api = {
    enabled: false,
    playRavenFall() {},
    playCloudVanish() {},
    playTowerLights() {},
    playLogoShimmer() {},
    playLogoPulse() {},
    playPortalEnter() {},
    playCandleIgnite() {},
    playClick() {},
  };
  window.CastleAudio = api;

  if (!AudioCtx) {
    if (toggleBtn) toggleBtn.hidden = true;
    return;
  }

  let ctx = null;
  let masterGain = null;
  let ambientGain = null;
  let noiseBuffer = null;
  let lastShimmer = 0;

  function makeNoiseBuffer(audioCtx, seconds = 4) {
    const length = Math.floor(audioCtx.sampleRate * seconds);
    const buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.04 * white) / 1.04;
      data[i] = last * 2.8;
    }
    return buffer;
  }

  function initAudio() {
    if (ctx) return;
    ctx = new AudioCtx();
    masterGain = ctx.createGain();
    masterGain.gain.value = 0;

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.ratio.value = 4;
    masterGain.connect(comp).connect(ctx.destination);

    noiseBuffer = makeNoiseBuffer(ctx, 5);

    // Continuous ambient bed: windswept cliffside on gate, hushed resonant cathedral inside castle
    ambientGain = ctx.createGain();
    ambientGain.gain.value = mode === "castle" ? 0.24 : 0.34;
    ambientGain.connect(masterGain);

    const wind = ctx.createBufferSource();
    wind.buffer = noiseBuffer;
    wind.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = mode === "castle" ? "bandpass" : "lowpass";
    filter.frequency.value = mode === "castle" ? 210 : 420;
    filter.Q.value = mode === "castle" ? 1.4 : 0.8;

    // Gentle LFO breathing on the wind/hall filter
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = mode === "castle" ? 0.09 : 0.14;
    lfoGain.gain.value = mode === "castle" ? 55 : 140;
    lfo.connect(lfoGain).connect(filter.frequency);
    lfo.start();

    wind.connect(filter).connect(ambientGain);
    wind.start();

    if (mode === "castle") {
      // Subtle low gothic drone (D2 + A2 harmonic whisper)
      const droneGain = ctx.createGain();
      droneGain.gain.value = 0.045;
      droneGain.connect(ambientGain);
      [73.42, 110.0].forEach((freq) => {
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.value = freq;
        osc.connect(droneGain);
        osc.start();
      });
    }
  }

  function createPanner(pan = 0) {
    if (!ctx || typeof ctx.createStereoPanner !== "function")
      return masterGain;
    const p = ctx.createStereoPanner();
    p.pan.value = Math.max(-0.85, Math.min(0.85, pan));
    p.connect(masterGain);
    return p;
  }

  function updateToggleUI() {
    if (!toggleBtn) return;
    toggleBtn.setAttribute("aria-pressed", String(api.enabled));
    const label = toggleBtn.querySelector("[data-sound-label]");
    if (label) {
      label.textContent = api.enabled ? "On" : "Off";
      toggleBtn.setAttribute("aria-label", "Sound " + label.textContent);
    }
  }

  async function setEnabled(next) {
    try {
      if (next) {
        initAudio();
        if (ctx.state === "suspended") await ctx.resume();
      }
      api.enabled = next;
      sessionStorage.setItem("am_sound", next ? "on" : "off");
      if (ctx && masterGain) {
        masterGain.gain.setTargetAtTime(next ? 0.8 : 0, ctx.currentTime, 0.16);
      }
      updateToggleUI();
    } catch {
      api.enabled = false;
      updateToggleUI();
    }
  }

  if (toggleBtn) {
    toggleBtn.hidden = false;
    updateToggleUI();
    toggleBtn.addEventListener("click", () => setEnabled(!api.enabled));
  }

  // Mute cleanly on tab hide
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && api.enabled && ctx && masterGain) {
      masterGain.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
    } else if (!document.hidden && api.enabled && ctx && masterGain) {
      ctx.resume().catch(() => {});
      masterGain.gain.setTargetAtTime(0.8, ctx.currentTime, 0.25);
    }
  });

  api.playRavenFall = (pan = 0) => {
    if (!api.enabled || !ctx) return;
    const t = ctx.currentTime;
    const dest = createPanner(pan);

    // Harsh descending raven caw
    const osc = ctx.createOscillator();
    const filt = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.exponentialRampToValueAtTime(190, t + 0.34);

    filt.type = "bandpass";
    filt.frequency.setValueAtTime(980, t);
    filt.frequency.exponentialRampToValueAtTime(340, t + 0.34);
    filt.Q.value = 3.2;

    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.11, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.38);

    osc.connect(filt).connect(g).connect(dest);
    osc.start(t);
    osc.stop(t + 0.4);

    // Feather flutter noise burst
    const n = ctx.createBufferSource();
    n.buffer = noiseBuffer;
    const nf = ctx.createBiquadFilter();
    nf.type = "highpass";
    nf.frequency.value = 950;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.14, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    n.connect(nf).connect(ng).connect(dest);
    n.start(t, Math.random() * 2, 0.3);
  };

  api.playCloudVanish = (pan = 0) => {
    if (!api.enabled || !ctx) return;
    const t = ctx.currentTime;
    const dest = createPanner(pan);

    const n = ctx.createBufferSource();
    n.buffer = noiseBuffer;
    const f = ctx.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.setValueAtTime(620, t);
    f.frequency.exponentialRampToValueAtTime(180, t + 0.55);
    f.Q.value = 1.6;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.22, t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.62);

    n.connect(f).connect(g).connect(dest);
    n.start(t, Math.random() * 2, 0.65);
  };

  api.playTowerLights = (on, pan = 0.45) => {
    if (!api.enabled || !ctx) return;
    const t = ctx.currentTime;
    const dest = createPanner(pan);
    const notes = on ? [293.66, 440, 587.33] : [440, 293.66, 220];

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, t + i * 0.075);
      g.gain.setValueAtTime(0.001, t + i * 0.075);
      g.gain.linearRampToValueAtTime(0.075, t + i * 0.075 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0008, t + i * 0.075 + 0.85);
      osc.connect(g).connect(dest);
      osc.start(t + i * 0.075);
      osc.stop(t + i * 0.075 + 0.9);
    });
  };

  api.playLogoShimmer = (pan = 0) => {
    if (!api.enabled || !ctx) return;
    const now = performance.now();
    if (now - lastShimmer < 420) return;
    lastShimmer = now;

    const t = ctx.currentTime;
    const dest = createPanner(pan);
    [760, 1140, 1520].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.022 / (idx + 1), t + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.62);
      osc.connect(g).connect(dest);
      osc.start(t);
      osc.stop(t + 0.65);
    });
  };

  api.playLogoPulse = () => {
    if (!api.enabled || !ctx) return;
    const t = ctx.currentTime;
    [380, 570, 760, 1140].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.055 / (idx + 1), t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.15);
      osc.connect(g).connect(masterGain);
      osc.start(t);
      osc.stop(t + 1.2);
    });
  };

  api.playPortalEnter = () => {
    if (!api.enabled || !ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(146.83, t);
    osc.frequency.exponentialRampToValueAtTime(73.42, t + 0.9);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.18, t + 0.14);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.95);
    osc.connect(g).connect(masterGain);
    osc.start(t);
    osc.stop(t + 1.0);
  };

  api.playCandleIgnite = (index = 0) => {
    if (!api.enabled || !ctx) return;
    const t = ctx.currentTime;
    // Soft flame whoosh
    const n = ctx.createBufferSource();
    n.buffer = noiseBuffer;
    const f = ctx.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.setValueAtTime(320, t);
    f.frequency.exponentialRampToValueAtTime(840, t + 0.14);
    f.frequency.exponentialRampToValueAtTime(240, t + 0.42);
    f.Q.value = 1.8;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.14, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
    n.connect(f).connect(g).connect(masterGain);
    n.start(t, Math.random() * 2, 0.48);

    // Subtle warm harmonic glow note progressing up a gothic minor pentatonic scale
    const scale = [220, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25];
    const freq = scale[index % scale.length];
    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    og.gain.setValueAtTime(0.0001, t + 0.04);
    og.gain.linearRampToValueAtTime(0.042, t + 0.12);
    og.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    osc.connect(og).connect(masterGain);
    osc.start(t + 0.04);
    osc.stop(t + 0.95);
  };

  api.playClick = () => {
    if (!api.enabled || !ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(620, t);
    osc.frequency.exponentialRampToValueAtTime(280, t + 0.06);
    g.gain.setValueAtTime(0.05, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
    osc.connect(g).connect(masterGain);
    osc.start(t);
    osc.stop(t + 0.08);
  };
})();
