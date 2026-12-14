// Both the individual pages and the castle read the same static catalog.
export async function loadPortfolio() {
  const response = await fetch("/data/portfolio.json");
  if (!response.ok) throw new Error("Katalog tidak tersedia");
  return response.json();
}

export const number = n => String(n).padStart(2, "0");
export const brandURL = brand => brand.page || "/karya/?brand=" + encodeURIComponent(brand.slug);

export function escapeText(text) {
  return String(text).replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

export const socialLinks = `
  <a href="https://www.instagram.com/itsdrians" target="_blank" rel="noopener noreferrer">Instagram ↗</a>
  <a href="https://www.linkedin.com/in/adrian-muthi-601899377/" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>`;

const roles = [
  ["2025 – Sekarang", "Creative", "PT Kunproduction Digital Agency", "Merancang kampanye, menyusun strategi konten dan memproduksi Reels untuk klien agensi."],
  ["Pengajar DKV", "Guru DKV", "SMK Bina Bangsa", "Mengajar desain komunikasi visual serta membangun portal materi dan kuis untuk kelas."],
  ["2024 – Sekarang", "CFO", "CILPA", "Mengelola arus kas dan laporan keuangan serta mengembangkan identitas visual studio."],
  ["Usaha Mandiri", "Founder & CEO", "Al Muthi Creative", "Membangun toko produk digital dengan pengelolaan stok, pesanan otomatis dan pembayaran QRIS."],
  ["Pendidikan", "S1 DKV", "Universitas Muhammadiyah Tangerang", "Angkatan 2023"]
];

const stack = [
  ["Web & Interaktif", "HTML, CSS, JS, GSAP, WebGL, Cloudflare Pages"],
  ["Desain Visual", "Figma, Photoshop, Illustrator, Canva"],
  ["Reels & Video", "Premiere Pro, After Effects, CapCut"],
  ["Tools & Otomasi", "Pakasir QRIS, WhatsApp Bot, Telegram Bot"]
];

export function about(profile = false) {
  const path = profile ? "/castle" : "";
  const heading = profile ? "h2" : "h4";
  return `<div class="spread about">
    <div>
      ${profile ? '<p class="eyebrow">Profil profesional</p><h1>Adrian Ali <i>Muthi.</i></h1>' :
        '<p class="eyebrow">Adrian Ali Muthi</p><h3>Desain yang kuat. <i>Web yang <span>benar-benar</span> berjalan.</i></h3>'}
      <p class="bio">Saya Adrian, desainer visual dan pengembang web. Saya merancang kampanye dan memproduksi Reels untuk brand kecantikan, fesyen, dan produk konsumen.</p>
      <p class="bio">Di luar studio, saya mengajar DKV di SMK Bina Bangsa, mengelola keuangan CILPA, dan menjalankan toko digital Al Muthi Creative.</p>
      <div class="actions">
        <a class="pill dark" href="${path}#web">Lihat Website Live</a>
        <a class="pill" download href="/assets/profil-adrian-muthi.pdf">Unduh CV (PDF) ↓</a>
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
