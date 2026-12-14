import {escapeText as esc, number} from "./portfolio.js?v=20261214-noir";

export function websiteBrowser(root, sites) {
  const query = new URLSearchParams(location.search).get("site");
  let selected = sites.find(site => site.slug === query) || sites[0];
  let viewport = matchMedia("(max-width: 640px)").matches ? "mobile" : "desktop";
  let preferImage = false;
  let timeout, snapshot;
  const scroller = root.parentElement;

  root.innerHTML = `
    <div class="browser" tabindex="-1" role="region" aria-label="Pratinjau website">
      <div class="browser-bar">
        <span class="address" aria-live="polite"></span>
        <div class="devices" role="group" aria-label="Ukuran layar">
          <button data-size="desktop" title="Desktop 1440px">
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="4" width="20" height="13" rx="2"/><path d="M12 17v3m-4 0h8"/></svg>Desktop <small>1440px</small>
          </button>
          <button data-size="mobile" title="Mobile 390px">
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 19h2"/></svg>Mobile <small>390px</small>
          </button>
        </div>
        <button class="circle reload" aria-label="Muat Ulang" title="Muat Ulang">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10a8 8 0 1 0-1 7m1-13v6h-6"/></svg>
        </button>
        <a class="pill dark visit" target="_blank" rel="noopener noreferrer">Buka Live ↗</a>
      </div>
      <div class="theater">
        <button class="circle glass" data-step="-1" aria-label="Website sebelumnya">←</button>
        <div class="viewport"></div>
        <button class="circle glass" data-step="1" aria-label="Website berikutnya">→</button>
      </div>
      <div class="browser-foot">
        <span class="status" role="status"></span>
        <button class="swap"></button>
        <a target="_blank" rel="noopener noreferrer" class="full-link">Buka Website Live ↗</a>
      </div>
    </div>
    <div class="list-head"><h3>Semua <i>website</i></h3><span class="eyebrow">01 / ${number(sites.length)}</span></div>
    <div class="projects">
      ${sites.map((site, i) => `<article data-site="${site.slug}">
        <img src="${site.desktop}" loading="lazy" alt="Halaman depan ${esc(site.name)}" width="1440" height="900">
        <div class="project-copy">
          <p class="eyebrow">${number(i + 1)} · ${esc(site.category)}</p>
          <h4>${esc(site.name)}</h4>
          <p>${esc(site.description)}</p>
          <ul class="tags">${site.tags.map(tag => `<li>${esc(tag)}</li>`).join("")}</ul>
          <div class="actions">
            <button class="pill dark select-site" aria-label="Lihat Portofolio ${esc(site.name)}">Lihat Portofolio</button>
            <a class="pill" href="${site.url}" target="_blank" rel="noopener noreferrer" aria-label="Buka Live ${esc(site.name)}">Buka Live ↗</a>
          </div>
        </div>
      </article>`).join("")}
    </div>`;

  const find = selector => root.querySelector(selector);
  const browser = find(".browser");
  const stage = find(".viewport");
  const status = find(".status");
  const swap = find(".swap");
  const liveLink = find(".full-link");
  const switches = [...root.querySelectorAll("[data-size]")];
  const cards = [...root.querySelectorAll("[data-site]")];

  function scale() {
    const frame = stage.querySelector("iframe");
    if (frame) frame.style.transform = `scale(${stage.clientWidth / Number(frame.width)})`;
  }
  new ResizeObserver(scale).observe(stage);

  function clear() {
    clearTimeout(timeout);
    stage.replaceChildren();
    stage.classList.remove("loading");
    stage.removeAttribute("tabindex");
    stage.removeAttribute("role");
    stage.removeAttribute("aria-label");
  }

  function display() {
    clear();
    const site = selected;
    const live = site.embedMode === "live";
    const showImage = !live || preferImage || !navigator.onLine;
    const desktop = viewport === "desktop";
    const width = desktop ? 1440 : 390;
    const height = desktop ? 900 : 844;
    browser.dataset.viewport = viewport;
    const address = find(".address");
    const {protocol, host} = new URL(site.url);
    address.title = site.url;
    address.innerHTML = `<span><span class="protocol">${protocol}//</span>${esc(host)}</span>`;
    address.classList.toggle("long", host.length > 20);
    find(".visit").href = liveLink.href = site.url;
    switches.forEach(button => button.setAttribute("aria-pressed", button.dataset.size === viewport));
    cards.forEach(card => card.classList.toggle("selected", card.dataset.site === site.slug));
    find(".list-head span").textContent = number(sites.indexOf(site) + 1) + " / " + number(sites.length);
    swap.hidden = !live;
    swap.textContent = showImage ? "Coba versi live" : "Lihat gambar";
    liveLink.hidden = live && !showImage;
    status.classList.toggle("is-live", !showImage);
    // Keep just the selected live viewport ready if the connection drops.
    if (live && snapshot?.getAttribute("src") !== site[viewport]) {
      snapshot = new Image(width, height);
      snapshot.src = site[viewport];
    }
    if (showImage) {
      const [src, h] = (!live && site.scroll?.[viewport]) || [site[viewport], height];
      const img = live ? snapshot : new Image(width, h);
      img.alt = `Pratinjau halaman ${site.name} (${viewport})`;
      if (!live) img.src = src;
      if (h > height) {
        stage.tabIndex = 0;
        stage.setAttribute("role", "group");
        stage.setAttribute("aria-label", "Gulir pratinjau " + site.name);
      }
      stage.append(img);
      stage.scrollTop = 0;
      status.textContent = "Pratinjau Halaman Asli";
      return;
    }

    status.textContent = "Memuat " + site.name;
    stage.classList.add("loading");
    const frame = document.createElement("iframe");
    frame.title = `${site.name}, ${viewport} ${width}px`;
    frame.width = width;
    frame.height = height;
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    if (site.url === "https://amc.web.id") {
      // AMC uses device tilt in its interactive header.
      frame.allow = "accelerometer https://amc.web.id; gyroscope https://amc.web.id";
    }
    frame.addEventListener("load", () => {
      if (!frame.isConnected) return;
      clearTimeout(timeout);
      stage.classList.remove("loading");
      status.textContent = "Live · " + site.name;
    }, {once: true});
    // Only sites that explicitly allow framing get an iframe. A cross-origin
    // load event alone cannot tell us whether the browser refused a frame.
    frame.src = site.url;
    stage.append(frame);
    scale();
    timeout = setTimeout(() => {
      preferImage = true;
      display();
    }, 15000);
  }

  for (const control of switches) {
    control.addEventListener("click", () => {
      if (control.dataset.size === viewport) return;
      viewport = control.dataset.size;
      display();
    });
  }
  swap.addEventListener("click", () => {
    preferImage = Boolean(stage.querySelector("iframe"));
    display();
  });
  find(".reload").addEventListener("click", () => { preferImage = false; display(); });
  window.addEventListener("offline", () => {
    if (stage.querySelector("iframe")) display();
  });
  for (const button of root.querySelectorAll("[data-step]")) {
    button.addEventListener("click", () => {
      const index = sites.indexOf(selected) + Number(button.dataset.step);
      selected = sites[(index + sites.length) % sites.length];
      preferImage = false;
      display();
    });
  }
  cards.forEach((card, index) => {
    card.addEventListener("click", event => {
      if (event.target.closest("a")) return;
      selected = sites[index];
      preferImage = false;
      display();
      browser.focus({preventScroll: true});
      scroller.scrollTo({top: 0, behavior: document.documentElement.classList.contains("still") ? "instant" : "smooth"});
    });
  });
  return {open: display, close: clear};
}
