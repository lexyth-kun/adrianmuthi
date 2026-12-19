import {watchVisibility} from "./motion.js?v=20261219";

const preference = matchMedia("(prefers-reduced-motion: reduce)");
const button = document.querySelector(".gate-motion");
let paused = false;
const listeners = new Set();
export const reduced = {
  get matches() { return paused || preference.matches; }
};

function sync() {
  document.documentElement.classList.toggle("still", reduced.matches);
  button.hidden = preference.matches;
  button.setAttribute("aria-label", paused ? "Putar animasi" : "Jeda animasi");
  for (const update of listeners) update();
}
button.addEventListener("click", () => { paused = !paused; sync(); });
preference.addEventListener("change", sync);
sync();

// Each layer can redraw once on resize in still mode, without a polling loop.
export function gateLoop(target, draw, onState, fps = 60) {
  let frame = 0, visible = false, last = 0;
  const interval = 1000 / fps - 1;
  function tick(now) {
    if (now - last >= interval) {
      last = now;
      draw(now);
    }
    frame = requestAnimationFrame(tick);
  }
  function update() {
    cancelAnimationFrame(frame);
    onState?.(visible);
    if (!visible) return;
    last = performance.now();
    draw(last);
    if (!reduced.matches) frame = requestAnimationFrame(tick);
  }
  listeners.add(update);
  watchVisibility(target, value => { visible = value; update(); });
  return update;
}
