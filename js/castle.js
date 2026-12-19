import {about, loadPortfolio, number, socialLinks} from "./portfolio.js?v=20261219";
import {atmosphere} from "./atmosphere.js?v=20261219";
import {websiteBrowser} from "./web.js?v=20261219";
import {gallery} from "./gallery.js?v=20261219";
import {contact} from "./contact.js?v=20261219";
import {finale} from "./finale.js?v=20261219";

const dialog = document.querySelector("#sheets");
const mast = document.querySelector(".mast");
const dock = document.querySelector(".dock");
const links = [...dock.querySelectorAll("a")];
const indicator = dock.querySelector(".indicator");
const overview = document.querySelector(".overview");
const title = document.querySelector("#sheet-title");
const back = document.querySelector("#return");
const scroll = document.querySelector(".sheet-scroll");
const sections = [...scroll.querySelectorAll("[data-sheet]")];
const titles = ["Website <i>Live</i>", "Social Media <i>&amp; Reels</i>", "Tentang <i>&amp; Pengalaman</i>", "<i>Kolaborasi</i>"];
const ending = finale({onDialog: () => syncMotion()});
const syncMotion = atmosphere(document.querySelector("#light"), document.querySelector("#motion"), dialog, ending);
let web, stopGallery, opener, current = -1;

sections[2].innerHTML = about();
sections[3].querySelector(".social-links").innerHTML = socialLinks;
contact(document.querySelector("#message"));

function markDestination() {
  links.forEach((link, i) => {
    if (i === current) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  const active = links[current];
  if (active) {
    indicator.style.transform = `translateX(${active.offsetLeft}px) scaleX(${active.offsetWidth / 100})`;
  }
}

function route() {
  const index = links.findIndex(link => link.hash === location.hash);
  if (index === current) return;
  if (current === 0) web?.close();
  if (current === 1) stopGallery?.();
  current = index;
  if (index < 0) {
    dialog.close();
    overview.before(mast);
    overview.after(dock);
    opener?.focus({preventScroll: true});
    opener = null;
  } else {
    sections.forEach((section, i) => { section.hidden = index !== i; });
    document.querySelector("#sheet-no").textContent = number(index + 1);
    title.innerHTML = titles[index];
    if (!dialog.open) {
      opener = document.activeElement === document.body ? links[index] : document.activeElement;
      // Keep one set of global controls, inside the native dialog's focus boundary.
      dialog.prepend(mast);
      dialog.append(dock);
      dialog.showModal();
    }
    scroll.scrollTop = 0;
    if (index === 0) web?.open();
    if (!dock.contains(document.activeElement)) back.focus({preventScroll: true});
  }
  markDestination();
  syncMotion();
  window.CastleAudio?.playClick();
}

function close() {
  history.pushState(null, "", location.pathname);
  route();
}

back.addEventListener("click", close);
dialog.addEventListener("cancel", event => {
  event.preventDefault();
  close();
});
dialog.addEventListener("click", event => {
  if (event.target === dialog) close();
});
window.addEventListener("hashchange", route);
window.addEventListener("popstate", route);
new ResizeObserver(markDestination).observe(dock);
document.fonts.ready.then(markDestination);
route();

async function populate() {
  let catalog;
  try {
    catalog = await loadPortfolio();
  } catch {
    for (const section of sections.slice(0, 2)) {
      section.innerHTML = '<p>Katalog belum termuat. <a href="">Muat ulang halaman</a>.</p>';
    }
    return;
  }
  const {websites, brands} = catalog;
  const count = brands.reduce((n, b) => n + b.reels.length, 0);
  document.querySelector("#totals").textContent = `${count} Reels untuk ${brands.length} klien.`;
  const previews = document.querySelector("[data-sites]");
  for (const [slug, device] of [["dkv", "desktop"], ["dj", "desktop"], ["amc", "mobile"]]) {
    const site = websites.find(item => item.slug === slug);
    if (!site) continue;
    const img = device === "mobile" ? new Image(390, 844) : new Image(1440, 900);
    img.loading = "lazy";
    img.alt = "";
    img.src = site[device];
    previews.append(img);
  }
  const campaign = document.querySelector("[data-campaign]");
  for (const slug of ["canio", "batik", "aquanest"]) {
    const item = brands.find(b => b.slug === slug)?.feeds[0];
    if (!item) continue;
    const img = new Image(item.width, item.height);
    img.loading = "lazy";
    img.alt = "";
    img.src = item.src;
    campaign.append(img);
  }
  web = websiteBrowser(sections[0], websites, brands);
  stopGallery = gallery(sections[1], brands);
  if (current === 0) web.open();
}
populate();
