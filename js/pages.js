import {about, brandURL, escapeText as esc, loadPortfolio, siteURL} from "./portfolio.js?v=20261219";
import {gallery} from "./gallery.js?v=20261219";

const profile = document.querySelector("#profile");
if (profile) {
  profile.innerHTML = about(true);
  const highlights = document.querySelector("#highlights");
  loadPortfolio().then(({websites}) => {
    const cases = websites.filter(site => site.year === 2026 && site.caseStudy);
    highlights.querySelector("ul").innerHTML = cases.map(site => `<li>
      <a href="${siteURL(site)}">
        <img loading="lazy" src="${esc(site.desktop)}" alt="" width="1440" height="900">
        <span>${esc(site.name)}<small>${esc(site.category)}</small></span>
        <span aria-hidden="true">↗</span>
      </a></li>`).join("");
    highlights.hidden = !cases.length;
  }).catch(() => { highlights.hidden = true; });
}

async function project(root) {
  const slug = root.dataset.brand || new URLSearchParams(location.search).get("brand");
  let brands, websites;
  try {
    ({brands, websites} = await loadPortfolio());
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
  const site = websites.find(item => item.brand === brand.slug);
  const next = brands[(i + 1) % brands.length];
  document.title = brand.name + " | Portofolio Adrian Muthi";
  root.innerHTML = `<div class="project-intro">
    <div><p class="eyebrow">Portofolio · ${esc(brand.category)}</p>
      <h1>${esc(brand.name)}</h1><p>@${esc(brand.handle)}</p>
    </div>
    <div><p>${esc(brand.description)}</p><p class="scope">${esc(brand.scope)}</p>
      ${site ? `<a class="pill" href="${siteURL(site)}">Studi kasus website ${site.year} ↗</a>` : ""}
    </div>
  </div>
  <div class="work"></div>
  <a class="next" href="${esc(brandURL(next))}">
    <span class="eyebrow">Portofolio berikutnya</span><span>${esc(next.name)} →</span>
  </a>`;
  gallery(root.querySelector(".work"), [brand], true);
}

const root = document.querySelector("[data-brand]");
if (root) project(root);
