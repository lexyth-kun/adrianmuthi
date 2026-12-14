import {about, brandURL, escapeText as esc, loadPortfolio} from "./portfolio.js?v=20261214-noir";
import {gallery} from "./gallery.js?v=20261214-noir";

const profile = document.querySelector("#profile");
if (profile) profile.innerHTML = about(true);

async function project(root) {
  const slug = root.dataset.brand || new URLSearchParams(location.search).get("brand");
  let brands;
  try {
    ({brands} = await loadPortfolio());
  } catch {
    root.textContent = "Katalog belum termuat. Coba muat ulang halaman.";
    return;
  }
  const i = brands.findIndex(b => b.slug === slug);
  if (i < 0) {
    location.replace("/castle#sosmed");
    return;
  }
  const brand = brands[i];
  const next = brands[(i + 1) % brands.length];
  document.title = brand.name + " | Portofolio Adrian Muthi";
  root.innerHTML = `<div class="project-intro">
    <div><p class="eyebrow">Portofolio · ${esc(brand.category)}</p>
      <h1>${esc(brand.name)}</h1><p>@${esc(brand.handle)}</p>
    </div>
    <div><p>${esc(brand.description)}</p><p class="scope">${esc(brand.scope)}</p></div>
  </div>
  <div class="work"></div>
  <a class="next" href="${esc(brandURL(next))}">
    <span class="eyebrow">Portofolio berikutnya</span><span>${esc(next.name)} →</span>
  </a>`;
  gallery(root.querySelector(".work"), [brand], true);
}

const root = document.querySelector("[data-brand]");
if (root) project(root);
