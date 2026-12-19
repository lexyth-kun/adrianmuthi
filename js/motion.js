// Bound the number of shaded pixels even on very large or high-density displays.
const coarse = matchMedia("(pointer: coarse)");
const modest = navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 4;
export function pixelRatio(width, height, gl) {
  const small = coarse.matches || innerWidth <= 760;
  const constrained = modest || (gl && gl.getParameter(gl.MAX_TEXTURE_SIZE) <= 4096);
  const cap = constrained ? 1.25 : small ? 1.5 : 2;
  const budget = constrained ? 2_000_000 : 4_000_000;
  return Math.min(devicePixelRatio || 1, cap, Math.sqrt(budget / Math.max(1, width * height)));
}

// IO does not fire when a tab is backgrounded. Both conditions must hold.
export function watchVisibility(target, change) {
  let visible = false;
  const sync = () => change(visible && !document.hidden);
  new IntersectionObserver(entries => {
    visible = entries.at(-1).isIntersecting;
    sync();
  }).observe(target);
  document.addEventListener("visibilitychange", sync);
}
