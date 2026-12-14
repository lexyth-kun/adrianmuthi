import {brandURL, escapeText as esc, number} from "./portfolio.js?v=20261214-noir";

const canHover = matchMedia("(hover: hover) and (pointer: fine)");
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const playIcon = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m7 4 13 8-13 8z"/></svg>';

function lightbox() {
  const box = document.createElement("dialog");
  box.className = "viewer";
  box.setAttribute("aria-labelledby", "media-brand");
  box.setAttribute("aria-describedby", "media-note");
  box.innerHTML = `
    <div class="viewer-top">
      <span class="eyebrow" id="media-brand"></span>
      <button class="circle" aria-label="Tutup karya" autofocus>×</button>
    </div>
    <div class="media-stage"></div>
    <div class="viewer-foot">
      <p id="media-note" aria-live="polite"></p>
      <div class="pager">
        <button class="circle" aria-label="Karya sebelumnya">←</button>
        <span></span>
        <button class="circle" aria-label="Karya berikutnya">→</button>
      </div>
    </div>`;
  document.body.append(box);
  const stage = box.querySelector(".media-stage");
  const [close, previous, next] = box.querySelectorAll("button");
  let items, index;

  function show(step) {
    index = (index + step + items.length) % items.length;
    const {brand, src, poster, note, width, height} = items[index];
    box.dataset.type = poster ? "reel" : "feed";
    box.querySelector("#media-brand").textContent = brand.name + (poster ? " · Reels" : " · Desain");
    box.querySelector("#media-note").textContent = note;
    box.querySelector(".pager span").textContent = number(index + 1) + " / " + number(items.length);
    previous.disabled = next.disabled = items.length === 1;
    stage.replaceChildren();
    if (poster) {
      const player = document.createElement("video");
      Object.assign(player, {controls: true, playsInline: true, width: 540, height: 960, preload: "none", poster});
      player.setAttribute("aria-label", note);
      player.src = src;
      stage.append(player);
      player.play().catch(() => {}); // The native play button remains available.
    } else {
      const image = new Image(width || 1080, height || 1350);
      image.src = src;
      image.alt = note;
      stage.append(image);
    }
  }

  close.addEventListener("click", () => box.close());
  previous.addEventListener("click", () => show(-1));
  next.addEventListener("click", () => show(1));
  box.addEventListener("keydown", event => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    show(event.key === "ArrowRight" ? 1 : -1);
  });
  box.addEventListener("click", event => {
    if (event.target !== box) return;
    const r = box.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) box.close();
  });
  box.addEventListener("close", () => {
    if (!box.open) stage.replaceChildren();
  });
  return {
    open(list, start) {
      items = list;
      index = start;
      show(0);
      box.showModal();
    },
    close() { if (box.open) box.close(); }
  };
}

// One active hover video for the whole collection. A poster alone never fetches MP4 data.
function hoverPreview(grid) {
  let preview, timer;
  function stop() {
    clearTimeout(timer);
    preview?.pause();
    preview?.remove();
    preview = null;
  }
  const motion = () => !reduce.matches && !document.documentElement.classList.contains("still");
  grid.addEventListener("pointerover", event => {
    const tile = event.target.closest("[data-video]");
    if (!tile || tile.contains(event.relatedTarget) || event.pointerType !== "mouse" || !canHover.matches || !motion()) return;
    stop();
    timer = setTimeout(() => {
      if (!tile.matches(":hover") || !motion() || document.hidden) return;
      const video = document.createElement("video");
      Object.assign(video, {
        muted: true, playsInline: true, loop: true, preload: "none", width: 540, height: 960,
        poster: tile.querySelector("img").src, src: tile.dataset.video
      });
      video.setAttribute("aria-hidden", "true");
      tile.append(video);
      preview = video;
      video.play().catch(() => video.remove());
    }, 210);
  });
  grid.addEventListener("pointerout", event => {
    const tile = event.target.closest("[data-video]");
    if (tile && !tile.contains(event.relatedTarget)) stop();
  });
  document.addEventListener("visibilitychange", stop);
  reduce.addEventListener("change", stop);
  return stop;
}

export function gallery(root, brands, detail = false) {
  const viewer = lightbox();
  let mode = "reels";
  let filter = "";
  let lists;
  if (!detail) {
    root.innerHTML = `<div class="gallery-tools">
      <div class="modes" role="group" aria-label="Tampilan karya">
        <button data-mode="reels">Reels <span></span></button>
        <button data-mode="feeds">Desain &amp; Feed <span></span></button>
        <button data-mode="grid">Grid 3×3 per Brand</button>
      </div>
      <div class="brands" role="group" aria-label="Filter brand">
        <button data-filter="">Semua</button>
        ${brands.map(b => `<button data-filter="${esc(b.slug)}">${esc(b.name)}</button>`).join("")}
      </div>
    </div>`;
  }
  const grid = document.createElement("div");
  grid.className = "collection";
  root.append(grid);
  const stop = hoverPreview(grid);

  function collection(type, client = null) {
    const isReel = type === "reels";
    const cards = lists[type].map((item, i) => {
      const {src, poster, brand, note, width = 1080, height = 1350} = item;
      if (client && client !== brand) return "";
      const label = (isReel ? "Putar Reel" : "Perbesar desain") + " " + brand.name + ", " + note;
      return `<button class="tile ${width > height ? "wide" : ""}" data-index="${i}" data-kind="${type}"
        ${isReel ? `data-video="${esc(src)}"` : ""} aria-label="${esc(label)}" aria-haspopup="dialog">
        <img src="${esc(poster || src)}" loading="lazy" alt="${esc(note)}"
          width="${isReel ? 540 : width}" height="${isReel ? 960 : height}">
        ${isReel ? `<span class="play-icon">${playIcon}</span>` : ""}
        ${!client && !detail ? `<span class="byline">${esc(brand.name)}</span>` : ""}
      </button>`;
    }).join("");
    if (!cards) return "";
    return `<div class="tiles ${type}">${cards}</div>`;
  }

  function render() {
    stop();
    const clients = brands.filter(b => !filter || b.slug === filter);
    const gather = key => clients.flatMap(brand => brand[key].map(item => ({...item, brand})));
    lists = {feeds: gather("feeds"), reels: gather("reels")};
    if (detail) {
      grid.innerHTML = ["feeds", "reels"].map(key => lists[key].length ?
        `<section><div class="list-head"><h2>${key === "feeds" ? "Desain <i>&amp; Feed</i>" : "<i>Reels</i>"}</h2>
        <span class="eyebrow">${number(lists[key].length)} karya</span></div>${collection(key)}</section>` : "").join("");
      return;
    }
    for (const button of root.querySelectorAll("[data-mode]")) {
      const key = button.dataset.mode;
      button.setAttribute("aria-pressed", key === mode);
      if (key !== "grid") button.querySelector("span").textContent = `(${lists[key].length})`;
    }
    for (const button of root.querySelectorAll("[data-filter]")) {
      button.setAttribute("aria-pressed", button.dataset.filter === filter);
    }
    if (mode !== "grid") {
      grid.innerHTML = collection(mode) || "<p>Belum ada karya dalam tampilan ini.</p>";
      return;
    }
    grid.innerHTML = clients.map(brand => `<article class="cohesion">
      <div class="brand-intro">
        <p class="eyebrow">${esc(brand.category)}</p>
        <h3>${esc(brand.name)}</h3>
        <p>@${esc(brand.handle)}</p><p>${esc(brand.scope)}</p>
        <a class="pill dark" href="${esc(brandURL(brand))}">Lihat Portofolio ↗</a>
      </div>
      <div>${collection("feeds", brand)}
        ${brand.reels.length ? `<h4 class="eyebrow">Reels</h4>${collection("reels", brand)}` : ""}
      </div>
    </article>`).join("");
  }

  root.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;
    const {mode: selected, filter: slug, kind, index} = button.dataset;
    if (kind) {
      stop();
      viewer.open(lists[kind], Number(index));
    } else if (selected || slug !== undefined) {
      mode = selected || mode;
      filter = slug ?? filter;
      render();
    }
  });
  render();
  return () => { stop(); viewer.close(); };
}
