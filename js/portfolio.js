// Both the individual pages and the castle read the same static catalog.
export async function loadPortfolio() {
  const response = await fetch("/data/portfolio.json?v=20261219");
  if (!response.ok) throw new Error("Katalog tidak tersedia");
  return response.json();
}

export const number = n => String(n).padStart(2, "0");
export const siteURL = site => "/castle/?site=" + encodeURIComponent(site.slug) + "#web";
export const brandURL = brand => brand.page || "/karya/?brand=" + encodeURIComponent(brand.slug);

export function escapeText(text) {
  return String(text).replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

export const socialLinks = `
  <a href="https://www.instagram.com/itsdrians" target="_blank" rel="noopener noreferrer">Instagram ↗</a>
  <a href="https://github.com/lexyth-kun" target="_blank" rel="noopener noreferrer">GitHub ↗</a>`;

const roles = [
  ["Bisnis", "Founder", "Al Muthi Creative (AMC)", "Saya mengembangkan toko digital, pembayaran QRIS AMC Pay, bot pemesanan, dan koleksi prompt AI. Saya juga membangun aplikasi keuangan Utuh dan AMC Auto-Catat untuk Android."],
  ["Pendidikan", "Guru DKV", "SMK Bina Bangsa", "Saya mengajar kelas 10 dan 11, menyusun materi praktik desain, serta membangun portal silabus dan kuis interaktif."],
  ["Proyek agensi", "Desainer & Web Developer", "PT. Kunproduction Digital Agency", "Saya merancang materi kampanye dan microsite untuk Lenos Skin Clinic, Canio Boutique, dan DJ BoboBoyz."],
  ["Studio", "CFO", "CILPA", "Saya mengelola arus kas dan laporan keuangan serta mengembangkan identitas visual studio."],
  ["Pendidikan formal", "S1 DKV", "Universitas Muhammadiyah Tangerang", "Angkatan 2023"]
];

const stack = [
  ["Web & Interaksi", "Astro 5, HTML, CSS, JavaScript, WebGL, GSAP"],
  ["Desain Visual", "Figma, Photoshop, Illustrator, Canva"],
  ["Infrastruktur", "Cloudflare Pages, Workers, D1"],
  ["Aplikasi & Otomasi", "Android, QRIS, bot WhatsApp dan Telegram"]
];

export function about(profile = false) {
  const path = profile ? "/castle/" : "";
  const heading = profile ? "h2" : "h4";
  return `<div class="spread about">
    <div>
      ${profile ? '<p class="eyebrow">Profil profesional</p><h1>Adrian Ali <i>Muthi.</i></h1>' :
        '<p class="eyebrow">Tentang saya</p><h3>Adrian Ali <i>Muthi.</i></h3>'}
      <p class="bio">Saya Web Developer, Vibe Coder, dan desainer. Saya mendirikan Al Muthi Creative (AMC) dan mengajar DKV di SMK Bina Bangsa.</p>
      <p class="bio">Di kelas, saya membuat portal agar siswa bisa mengulang materi praktik. Di AMC, saya menghubungkan katalog, pemesanan lewat chat, dan pembayaran QRIS.</p>
      <div class="actions">
        <a class="pill dark" href="${path}#web">Studi kasus web</a>
        <a class="pill" download href="/assets/profil-adrian-muthi.pdf?v=20261219">Unduh CV (PDF) ↓</a>
        <a class="pill" href="${path}#kolaborasi">Kolaborasi</a>
      </div>
      <div class="social-links">${socialLinks}</div>
    </div>
    <ol class="timeline">
      ${roles.map(([period, role, company, detail]) => `<li>
        <p class="eyebrow">${period}</p>
        <${heading}>${role} <span>· ${company}</span></${heading}><p>${detail}</p>
      </li>`).join("")}
    </ol>
  </div>
  <div class="stack">${stack.map(([group, list]) => `<div>
    <${heading} class="eyebrow">${group}</${heading}><p>${list}</p>
  </div>`).join("")}</div>`;
}
