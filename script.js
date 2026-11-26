const scenes = document.querySelectorAll(".scene");
const character = document.querySelector("#character");
const overlay = document.querySelector("#transition-overlay");
const karyaItems = document.querySelectorAll("#scene-8 .karya-item");
const scene8Videos = document.querySelectorAll("#scene-8 video[data-scene-video]");
const gameContainer = document.querySelector("#game-container");
const zoneTitleWrap = document.querySelector("#mmo-zone-title");
const zoneKicker = document.querySelector("#mmo-zone-kicker");
const zoneName = document.querySelector("#mmo-zone-name");

let isInitialLoading = true;
const INITIAL_LOADING_DURATION = 6000;

const portalHint = document.createElement("div");
portalHint.id = "portal-hint";
portalHint.innerHTML = `<div class="portal-arrow-icon" aria-hidden="true">↑</div>`;
gameContainer.appendChild(portalHint);

const detailHud = document.querySelector("#detail-hud");
const hudKicker = document.querySelector("#hud-kicker");
const hudTitle = document.querySelector("#hud-title");
const hudDesc = document.querySelector("#hud-desc");
const hudLinks = document.querySelector("#hud-links");
const hudStats = document.querySelector("#hud-stats");
const hudBars = document.querySelector("#hud-bars");
const hudIcons = document.querySelector("#hud-icons");
const hudList = document.querySelector("#hud-list");
let isHudOpen = false;
let activeHudSpot = null;

const actionHint = document.createElement("div");
actionHint.id = "detail-hint";
actionHint.innerHTML = `<div class="action-arrow-icon" aria-hidden="true">↓</div>`;
gameContainer.appendChild(actionHint);

const mobileControls = document.createElement("div");
mobileControls.id = "mobile-controls";
mobileControls.setAttribute("aria-label", "Kontrol mobile");
mobileControls.innerHTML = `
    <div class="mobile-pad mobile-pad-left">
        <button type="button" class="mobile-control-btn" data-control="left" aria-label="Jalan kiri">←</button>
        <button type="button" class="mobile-control-btn" data-control="right" aria-label="Jalan kanan">→</button>
    </div>
    <div class="mobile-pad mobile-pad-right">
        <button type="button" class="mobile-control-btn" data-control="up" aria-label="Lompat atau masuk portal">↑</button>
        <button type="button" class="mobile-control-btn" data-control="down" aria-label="Interaksi atau buka HUD">↓</button>
    </div>
`;
gameContainer.appendChild(mobileControls);

const portfolioHud = document.createElement("section");
portfolioHud.id = "portfolio-hud";
portfolioHud.setAttribute("aria-hidden", "true");
portfolioHud.innerHTML = `
    <div class="portfolio-hud-frame">
        <button class="portfolio-close" type="button" aria-label="Tutup galeri portfolio">×</button>
        <div class="portfolio-hud-head">
            <span id="portfolio-hud-kicker">CLIENT PORTFOLIO</span>
            <strong id="portfolio-hud-title">Portfolio</strong>
            <p id="portfolio-hud-desc">Portfolio visual dan reels pilihan.</p>
        </div>
        <div id="portfolio-hud-grid" class="portfolio-hud-grid"></div>
        <div class="portfolio-hud-footer">↓ / E buka galeri • klik karya untuk preview besar • ESC tutup</div>
    </div>
    <div id="portfolio-preview" aria-hidden="true">
        <button class="portfolio-preview-close" type="button" aria-label="Tutup preview">×</button>
        <div id="portfolio-preview-content"></div>
    </div>
`;
gameContainer.appendChild(portfolioHud);

const portfolioHudTitle = portfolioHud.querySelector("#portfolio-hud-title");
const portfolioHudKicker = portfolioHud.querySelector("#portfolio-hud-kicker");
const portfolioHudDesc = portfolioHud.querySelector("#portfolio-hud-desc");
const portfolioHudGrid = portfolioHud.querySelector("#portfolio-hud-grid");
const portfolioPreview = portfolioHud.querySelector("#portfolio-preview");
const portfolioPreviewContent = portfolioHud.querySelector("#portfolio-preview-content");
let isPortfolioHudOpen = false;

const FREE_HUD_SCENES = ["scene-sekolah", "scene-universitas", "scene-cilpa", "scene-kun", "scene-amc"];

const HUD_SPOTS = {
    "scene-1": [
        { id: "scene-1-computer", x: "46vw", width: "16vw", hintX: "46vw", hintBottom: 205 }
    ],
    "scene-2": [
        { id: "scene-2-social", x: "26vw", width: "16vw", hintX: "26vw", hintBottom: 208 },
        { id: "scene-2-bio", x: "74vw", width: "16vw", hintX: "74vw", hintBottom: 165 }
    ],
    "scene-3": [
        { id: "scene-3-personal", x: "32vw", width: "16vw", hintX: "32vw", hintBottom: 208 },
        { id: "scene-3-software", x: "72vw", width: "16vw", hintX: "72vw", hintBottom: 196 }
    ],
    "scene-5": [
        { id: "scene-5", x: "63vw", width: "14vw", hintX: "63vw", hintBottom: 205 }
    ],
    "scene-6": [
        { id: "scene-6", x: "30vw", width: "16vw", hintX: "30vw", hintBottom: 225 }
    ],
    "scene-7": [
        { id: "scene-7", x: "40vw", width: "16vw", hintX: "40vw", hintBottom: 195 }
    ]
};



/*
  ACTION_SPOTS = sistem interaksi kontekstual.
  Tombol aksi/detail: E atau ArrowDown.
  - hudKey dipakai untuk membuka data HUD/detail sesuai objek terdekat.
  - sprite akan memakai asset sprite khusus jika tersedia.
    Jika file belum ada, CSS otomatis fallback ke sprite idle.
*/
let isActionPlaying = false;
let activeActionSpot = null;

const ACTION_SPOTS = {
    "scene-1": [
        { id: "scene-1-computer", hudKey: "scene-1-computer", x: "46vw", width: "16vw", hintX: "46vw", hintBottom: 205, hint: "main PC", sprite: "sprite-pc", delay: 260 },
    ],
    "scene-2": [
        { id: "scene-2-social", hudKey: "scene-2-social", x: "26vw", width: "16vw", hintX: "26vw", hintBottom: 208, hint: "buka social hub", sprite: "sprite-phone", delay: 260 },
        { id: "scene-2-bio", hudKey: "scene-2-bio", x: "74vw", width: "16vw", hintX: "74vw", hintBottom: 165, hint: "baca bio", sprite: "sprite-read", delay: 260 }
    ],
    "scene-3": [
        { id: "scene-3-personal", hudKey: "scene-3-personal", x: "32vw", width: "16vw", hintX: "32vw", hintBottom: 208, hint: "cek skill", sprite: "sprite-check", delay: 240 },
        { id: "scene-3-software", hudKey: "scene-3-software", x: "72vw", width: "16vw", hintX: "72vw", hintBottom: 196, hint: "buka software", sprite: "sprite-pc", delay: 240 }
    ],
    "scene-5": [
        { id: "scene-5", hudKey: "scene-5", x: "63vw", width: "14vw", hintX: "63vw", hintBottom: 205, hint: "cek CILPA", sprite: "sprite-check", delay: 240 }
    ],
    "scene-6": [
        { id: "scene-6", hudKey: "scene-6", x: "30vw", width: "16vw", hintX: "30vw", hintBottom: 225, hint: "briefing agency", sprite: "sprite-pc", delay: 240 }
    ],
    "scene-7": [
        { id: "scene-7", hudKey: "scene-7", x: "40vw", width: "16vw", hintX: "40vw", hintBottom: 195, hint: "cek AMC", sprite: "sprite-pc", delay: 240 }
    ],
    "scene-port-lenos": [
        { id: "portfolio-lenos", type: "portfolioGallery", client: "lenos", x: "100vw", width: "178vw", hintX: "100vw", hintBottom: 188, sprite: "sprite-check", delay: 180 }
    ],
    "scene-port-aquanest": [
        { id: "portfolio-aquanest", type: "portfolioGallery", client: "aquanest", x: "100vw", width: "178vw", hintX: "100vw", hintBottom: 188, sprite: "sprite-check", delay: 180 }
    ],
    "scene-port-canio": [
        { id: "portfolio-canio", type: "portfolioGallery", client: "canio", x: "100vw", width: "178vw", hintX: "100vw", hintBottom: 188, sprite: "sprite-check", delay: 180 }
    ],
    "scene-port-property": [
        { id: "portfolio-property", type: "portfolioGallery", client: "property", x: "100vw", width: "178vw", hintX: "100vw", hintBottom: 188, sprite: "sprite-check", delay: 180 }
    ],
    "scene-port-batik": [
        { id: "portfolio-batik", type: "portfolioGallery", client: "batik", x: "100vw", width: "178vw", hintX: "100vw", hintBottom: 188, sprite: "sprite-check", delay: 180 }
    ],
    "scene-port-dj": [
        { id: "portfolio-dj", type: "portfolioGallery", client: "dj", x: "100vw", width: "178vw", hintX: "100vw", hintBottom: 188, sprite: "sprite-check", delay: 180 }
    ],
    "scene-port-mandalia": [
        { id: "portfolio-mandalia", type: "portfolioGallery", client: "mandalia", x: "100vw", width: "178vw", hintX: "100vw", hintBottom: 188, sprite: "sprite-check", delay: 180 }
    ],
    "scene-sekolah": [
        { id: "scene-sd", hudKey: "scene-sd", x: "50vw", width: "70vw", hintX: "50vw", hintBottom: 190, hint: "buka memori SD", sprite: "sprite-read", delay: 260 },
        { id: "scene-smp", hudKey: "scene-smp", x: "150vw", width: "70vw", hintX: "150vw", hintBottom: 190, hint: "buka memori SMP", sprite: "sprite-read", delay: 260 },
        { id: "scene-sma", hudKey: "scene-sma", x: "250vw", width: "70vw", hintX: "250vw", hintBottom: 190, hint: "buka memori SMA", sprite: "sprite-read", delay: 260 }
    ],
    "scene-universitas": [
        { id: "scene-universitas", hudKey: "scene-universitas", x: "100vw", width: "150vw", hintX: "100vw", hintBottom: 190, hint: "belajar di kampus", sprite: "sprite-read", delay: 260 }
    ],
    "scene-cilpa": [
        { id: "scene-cilpa", hudKey: "scene-cilpa", x: "100vw", width: "150vw", hintX: "100vw", hintBottom: 190, hint: "cek laporan", sprite: "sprite-check", delay: 260 }
    ],
    "scene-kun": [
        { id: "scene-kun", hudKey: "scene-kun", x: "100vw", width: "150vw", hintX: "100vw", hintBottom: 190, hint: "kerja kreatif", sprite: "sprite-pc", delay: 260 }
    ],
    "scene-amc": [
        { id: "scene-amc", hudKey: "scene-amc", x: "100vw", width: "150vw", hintX: "100vw", hintBottom: 190, hint: "kelola toko", sprite: "sprite-pc", delay: 260 }
    ]
};

const PORTFOLIO_CLIENTS = {
    lenos: { title: "Lenos Skin Portfolio", theme: "lenos", slug: "lenos", desc: "Galeri hasil desain sosial media dan reels untuk brand Lenos Skin dengan nuansa putih dan emas elegan." },
    aquanest: { title: "AQUANEST Portfolio", theme: "aquanest", slug: "aquanest", desc: "Kumpulan desain campaign dan reels AQUANEST bernuansa pink soft pastel yang fresh dan friendly." },
    canio: { title: "CANIO Portfolio", theme: "canio", slug: "canio", desc: "Galeri konten fashion CANIO dengan nuansa cream dan emas yang lembut, modest, dan elegan." },
    property: { title: "Property Portfolio", theme: "property", slug: "property", desc: "Kumpulan materi promosi properti dengan tampilan elegan, premium, dan clean." },
    batik: { title: "Batik Putera Ningrat Portfolio", theme: "batik", slug: "batik", counts: { designs: 0, reels: 3 }, desc: "Galeri reels Batik Putera Ningrat dengan nuansa cokelat emas yang mewah dan heritage." },
    dj: { title: "DJ BoboBoyz Portfolio", theme: "dj", slug: "dj", designRatio: "wide", counts: { designs: 6, reels: 4 }, desc: "Kumpulan visual 3:1 dan reels DJ BoboBoyz dengan aksen ungu neon yang energetic." },
    mandalia: { title: "Mandalia Portfolio", theme: "mandalia", slug: "mandalia", desc: "Galeri desain dan reels Mandalia dengan nuansa putih, cokelat, dan emas yang profesional." }
};

const PORTFOLIO_MEDIA_COUNT = { designs: 6, reels: 3 };

const HUD_DETAILS = {
            "scene-1-computer": {
        theme: "landscape",
        kicker: "BIODATA",
        title: "Adrian Ali Muthi",
        desc: "Lahir di Jakarta pada 18 Maret 2004. Saat ini saya menempuh pendidikan sebagai Mahasiswa Desain Komunikasi Visual Universitas Muhammadiyah Tangerang angkatan 2023.",
        stats: [
            { label: "Lahir", value: "2004" },
            { label: "Kampus", value: "UMT" },
            { label: "Jurusan", value: "DKV" }
        ],
        bars: [
            { label: "Desain", value: 95, tone: "cyan" },
            { label: "Programming", value: 75, tone: "code" },
            { label: "Marketing", value: 50, tone: "gold" }
        ],
        icons: [
            { label: "Profil", src: "assets/icons/profile.png", tone: "cyan" },
            { label: "Jakarta", src: "assets/icons/location.png", tone: "blue" },
            { label: "DKV", src: "assets/icons/dkv.png", tone: "gold" },
            { label: "Creative", src: "assets/icons/creative.png", tone: "pink" }
        ],
        list: ["Mahasiswa DKV UMT angkatan 2023.", "Berfokus pada desain visual, branding, dan media digital."]
    },
    "scene-2-social": {
        theme: "landscape",
        kicker: "SOCIAL HUB",
        title: "Connect With Me",
        desc: "Saya menaruh akses cepat ke kanal komunikasi dan media sosial utama agar pengunjung bisa langsung terhubung dengan saya.",
        links: [
            { label: "Facebook", src: "assets/icons/facebook.png", href: "https://www.facebook.com/kateshikikato3", tone: "facebook" },
            { label: "Instagram", src: "assets/icons/instagram.png", href: "https://www.instagram.com/itsdrians", tone: "instagram" },
            { label: "WhatsApp", src: "assets/icons/whatsapp.png", href: "https://wa.me/6285156566177", tone: "whatsapp" }
        ],
        icons: [
            { label: "Email", src: "assets/icons/email.png", tone: "cyan" },
            { label: "Portfolio", src: "assets/icons/portfolio.png", tone: "blue" },
            { label: "Kontak", src: "assets/icons/contact.png", tone: "green" }
        ],
        list: ["Terbuka untuk kolaborasi, proyek kreatif, dan komunikasi profesional."]
    },
    "scene-2-bio": {
        theme: "landscape",
        kicker: "BIO",
        title: "Creative Profile",
        desc: "Saya membangun personal branding melalui karya visual, eksplorasi desain, pengalaman kerja kreatif, serta pengembangan bisnis digital yang terintegrasi dengan web interaktif.",
        stats: [
            { label: "Fokus", value: "Visual" },
            { label: "Media", value: "Digital" },
            { label: "Karier", value: "Creative" }
        ],
        icons: [
            { label: "Profil", src: "assets/icons/profile.png", tone: "cyan" },
            { label: "Desain", src: "assets/icons/design.png", tone: "pink" },
            { label: "Bisnis", src: "assets/icons/business.png", tone: "gold" }
        ],
        list: ["Menggabungkan desain, branding, dan pengalaman digital dalam satu identitas personal."]
    },
    "scene-3-personal": {
        theme: "landscape",
        kicker: "SKILL",
        title: "Personal Skills",
        desc: "Kemampuan utama saya berfokus pada desain sebagai keahlian terkuat, didukung kemampuan programming yang baik serta pemahaman dasar di bidang marketing.",
        bars: [
            { label: "Desain", value: 95, tone: "cyan" },
            { label: "Programming", value: 75, tone: "code" },
            { label: "Marketing", value: 50, tone: "gold" }
        ],
        icons: [
            { label: "Desain", src: "assets/icons/design.png", tone: "cyan" },
            { label: "Programming", src: "assets/icons/programming.png", tone: "code" },
            { label: "Marketing", src: "assets/icons/marketing.png", tone: "gold" },
            { label: "Analytics", src: "assets/icons/analytics.png", tone: "green" }
        ],
        list: ["Desain menjadi kompetensi paling dominan dalam proses kreatif saya."]
    },
    "scene-3-software": {
        theme: "landscape",
        kicker: "SOFTWARE",
        title: "Creative Tools",
        desc: "Tools yang paling sering saya gunakan untuk mendukung proses desain, editing, produksi konten, dan pengembangan visual digital.",
        bars: [
            { label: "Photoshop", value: 92, tone: "ps" },
            { label: "Illustrator", value: 88, tone: "ai" },
            { label: "Canva", value: 90, tone: "canva" },
            { label: "CapCut", value: 86, tone: "capcut" },
            { label: "Programming", value: 75, tone: "code" }
        ],
        icons: [
            { label: "Photoshop", src: "assets/icons/photoshop.png", tone: "ps" },
            { label: "Illustrator", src: "assets/icons/illustrator.png", tone: "ai" },
            { label: "Canva", src: "assets/icons/canva.png", tone: "canva" },
            { label: "CapCut", src: "assets/icons/capcut.png", tone: "capcut" },
            { label: "Figma", src: "assets/icons/figma.png", tone: "pink" },
            { label: "Programming", src: "assets/icons/programming.png", tone: "code" }
        ],
        list: ["Software dipilih untuk mendukung workflow desain yang cepat, rapi, dan adaptif."]
    },
    "scene-4": {
        theme: "landscape",
        kicker: "PORTAL",
        title: "Education Portals",
        desc: "Gunakan portal untuk masuk ke area pendidikan sekolah atau universitas.",
        list: []
    },
    "scene-sd": {
        theme: "sd",
        kicker: "DETAIL / SD",
        title: "SDN Karang Tengah 5",
        desc: "Periode pendidikan dasar yang menjadi fondasi awal dalam proses belajar dan pembentukan karakter.",
        stats: [
            { label: "Jenjang", value: "SD" },
            { label: "Tahun", value: "2010–2016" },
            { label: "Status", value: "Selesai" }
        ],
        bars: [
            { label: "Disiplin", value: 80 },
            { label: "Rasa Ingin Tahu", value: 84 },
            { label: "Perkembangan", value: 78 }
        ],
        icons: [
            { label: "Sekolah", src: "assets/icons/school.png", tone: "gold" },
            { label: "Buku", src: "assets/icons/book.png", tone: "cyan" },
            { label: "Prestasi", src: "assets/icons/trophy.png", tone: "gold" }
        ],
        list: ["Menjadi tahap awal pembentukan kebiasaan belajar dan disiplin pribadi."]
    },
    "scene-smp": {
        theme: "smp",
        kicker: "DETAIL / SMP",
        title: "MTs Da'arul Falah",
        desc: "Fase pendidikan menengah pertama yang memperkuat adaptasi, kedisiplinan, serta perkembangan minat belajar.",
        stats: [
            { label: "Jenjang", value: "SMP" },
            { label: "Tahun", value: "2016–2019" },
            { label: "Status", value: "Selesai" }
        ],
        bars: [
            { label: "Disiplin", value: 85 },
            { label: "Adaptasi", value: 82 },
            { label: "Aktivitas", value: 78 }
        ],
        icons: [
            { label: "Sekolah", src: "assets/icons/school.png", tone: "green" },
            { label: "Buku", src: "assets/icons/book.png", tone: "cyan" },
            { label: "Progress", src: "assets/icons/growth.png", tone: "green" }
        ],
        list: ["Masa transisi yang memperkuat perkembangan akademik dan karakter."]
    },
    "scene-sma": {
        theme: "sma",
        kicker: "DETAIL / SMA",
        title: "SMAN 3 Kota Tangerang",
        desc: "Tahap pendidikan menengah atas yang memperjelas arah minat, kreativitas, dan kesiapan menuju dunia perkuliahan.",
        stats: [
            { label: "Jenjang", value: "SMA" },
            { label: "Tahun", value: "2019–2022" },
            { label: "Status", value: "Selesai" }
        ],
        bars: [
            { label: "Kepemimpinan", value: 80 },
            { label: "Kreativitas", value: 86 },
            { label: "Akademik", value: 79 }
        ],
        icons: [
            { label: "Sekolah", src: "assets/icons/school.png", tone: "blue" },
            { label: "Prestasi", src: "assets/icons/trophy.png", tone: "gold" },
            { label: "Progress", src: "assets/icons/growth.png", tone: "green" }
        ],
        list: ["Menjadi fase penting sebelum melanjutkan studi ke perguruan tinggi."]
    },
    "scene-universitas": {
        theme: "universitas",
        kicker: "UNIVERSITAS",
        title: "DKV UMT 2023",
        desc: "Saya adalah Mahasiswa Desain Komunikasi Visual Universitas Muhammadiyah Tangerang angkatan 2023 yang berfokus pada komunikasi visual, eksplorasi ide kreatif, dan pengembangan project desain.",
        stats: [
            { label: "Jurusan", value: "DKV" },
            { label: "Kampus", value: "UMT" },
            { label: "Angkatan", value: "2023" }
        ],
        bars: [
            { label: "Komunikasi Visual", value: 92 },
            { label: "Creative Thinking", value: 88 },
            { label: "Project Design", value: 84 }
        ],
        icons: [
            { label: "Kampus", src: "assets/icons/university.png", tone: "gold" },
            { label: "DKV", src: "assets/icons/dkv.png", tone: "cyan" },
            { label: "Graduation", src: "assets/icons/graduation.png", tone: "blue" }
        ],
        list: ["Menempuh studi DKV sambil aktif membangun pengalaman kreatif dan portfolio digital."]
    },
    "scene-5": {
        theme: "cilpa",
        kicker: "CILPA",
        title: "CFO @ CILPA",
        desc: "CILPA adalah bisnis yang dibangun bersama rekan kuliah dan dipimpin oleh dosen saya. Sejak 2024 hingga sekarang, saya berperan sebagai CFO dengan tanggung jawab utama pada pengelolaan keuangan, administrasi, cashflow, dan laporan internal.",
        stats: [
            { label: "Posisi", value: "CFO" },
            { label: "Sejak", value: "2024" },
            { label: "Fokus", value: "Finance" }
        ],
        bars: [
            { label: "Cashflow", value: 90 },
            { label: "Administrasi", value: 88 },
            { label: "Pelaporan", value: 84 }
        ],
        icons: [
            { label: "CILPA", src: "assets/icons/cilpa.png", tone: "lilac" },
            { label: "Finance", src: "assets/icons/finance.png", tone: "gold" },
            { label: "Calculator", src: "assets/icons/calculator.png", tone: "cyan" },
            { label: "Document", src: "assets/icons/document.png", tone: "blue" }
        ],
        list: ["Mengelola keuangan dan administrasi untuk mendukung kestabilan operasional bisnis."]
    },
    "scene-6": {
        theme: "kun",
        kicker: "KUNPRODUCTION",
        title: "Creative @ Kunproduction",
        desc: "PT. Kunproduction Digital Agency adalah tempat saya bekerja sejak 2025 hingga sekarang sebagai Creative. Saya terlibat dalam pembuatan desain, visual campaign, strategi konten, serta pengembangan pendekatan pemasaran untuk berbagai brand dan client.",
        stats: [
            { label: "Posisi", value: "Creative" },
            { label: "Sejak", value: "2025" },
            { label: "Brand", value: "11" }
        ],
        bars: [
            { label: "Design", value: 92 },
            { label: "Creative Direction", value: 88 },
            { label: "Client Handling", value: 82 }
        ],
        icons: [
            { label: "Kunproduction", src: "assets/icons/kunproduction.png", tone: "red" },
            { label: "Creative", src: "assets/icons/creative.png", tone: "gold" },
            { label: "Design", src: "assets/icons/design.png", tone: "blue" },
            { label: "Marketing", src: "assets/icons/marketing.png", tone: "red" },
            { label: "Analytics", src: "assets/icons/analytics.png", tone: "blue" }
        ],
        list: ["Saat ini menangani kebutuhan kreatif dan strategi visual untuk 11 brand."]
    },
    "scene-7": {
        theme: "amc",
        kicker: "AL MUTHI CREATIVE",
        title: "CEO @ Al Muthi Creative",
        desc: "Al Muthi Creative adalah usaha digital yang saya bangun sendiri. Fokus utamanya adalah penjualan akun premium seperti Adobe CC Pro, CapCut Pro, Canva Pro, ChatGPT Plus, Spotify, dan Netflix, disertai pengelolaan website dengan sistem order otomatis serta alur pembayaran yang terintegrasi.",
        stats: [
            { label: "Posisi", value: "CEO" },
            { label: "Brand", value: "AMC" },
            { label: "Payment", value: "QRIS" }
        ],
        bars: [
            { label: "Website", value: 90 },
            { label: "Automation", value: 87 },
            { label: "Service", value: 92 }
        ],
        icons: [
            { label: "AMC", src: "assets/icons/amc.png", tone: "cyan" },
            { label: "CEO", src: "assets/icons/ceo.png", tone: "gold" },
            { label: "Website", src: "assets/icons/website.png", tone: "blue" },
            { label: "Robot", src: "assets/icons/robot.png", tone: "cyan" },
            { label: "Payment", src: "assets/icons/payment.png", tone: "gold" },
            { label: "Product", src: "assets/icons/product.png", tone: "green" }
        ],
        list: ["Menggabungkan produk digital, website, otomasi order, dan sistem pembayaran dalam satu bisnis."]
    },
    "scene-8": {
        theme: "landscape",
        kicker: "GALLERY",
        title: "Selected Works",
        desc: "Saya mengumpulkan karya pilihan di bagian ini untuk menunjukkan kemampuan visual, eksplorasi desain, dan project unggulan yang pernah saya kerjakan.",
        icons: [
            { label: "Portfolio", src: "assets/icons/portfolio.png", tone: "cyan" },
            { label: "Design", src: "assets/icons/design.png", tone: "pink" },
            { label: "Creative", src: "assets/icons/creative.png", tone: "gold" }
        ],
        list: []
    },
    "scene-cilpa": {
        theme: "cilpa",
        kicker: "CILPA DETAIL",
        title: "Finance & Operations",
        desc: "Di CILPA, saya berfokus mengelola finance, administrasi, dokumen, dan pemantauan cashflow agar operasional bisnis tetap rapi dan terstruktur.",
        bars: [
            { label: "Cashflow", value: 90 },
            { label: "Document", value: 88 },
            { label: "Operations", value: 84 }
        ],
        icons: [
            { label: "Finance", src: "assets/icons/finance.png", tone: "lilac" },
            { label: "Calculator", src: "assets/icons/calculator.png", tone: "cyan" },
            { label: "Document", src: "assets/icons/document.png", tone: "gold" }
        ],
        list: ["Berperan menjaga alur administrasi dan keuangan tetap tertib dan terpantau."]
    },
    "scene-kun": {
        theme: "kun",
        kicker: "AGENCY DETAIL",
        title: "Brand Handling",
        desc: "Di PT. Kunproduction Digital Agency, saya menjalankan peran sebagai Creative dengan mengembangkan visual campaign, desain konten, dan kebutuhan komunikasi brand secara kreatif dan strategis.",
        bars: [
            { label: "Visual", value: 91 },
            { label: "Campaign", value: 84 },
            { label: "Client", value: 82 }
        ],
        icons: [
            { label: "Creative", src: "assets/icons/creative.png", tone: "gold" },
            { label: "Design", src: "assets/icons/design.png", tone: "red" },
            { label: "Marketing", src: "assets/icons/marketing.png", tone: "blue" },
            { label: "Analytics", src: "assets/icons/analytics.png", tone: "gold" }
        ],
        list: ["Mengerjakan visual brand dengan pendekatan kreatif yang disesuaikan pada kebutuhan client."]
    },
    "scene-amc": {
        theme: "amc",
        kicker: "AMC DETAIL",
        title: "Digital Store System",
        desc: "Saya membangun Al Muthi Creative dengan sistem katalog produk digital, bot order, pengelolaan stok akun, serta alur pembayaran dan transaksi otomatis yang saya kelola sendiri.",
        bars: [
            { label: "Catalog", value: 89 },
            { label: "Bot Order", value: 86 },
            { label: "Payment", value: 90 }
        ],
        icons: [
            { label: "Website", src: "assets/icons/website.png", tone: "cyan" },
            { label: "Robot", src: "assets/icons/robot.png", tone: "blue" },
            { label: "Payment", src: "assets/icons/payment.png", tone: "gold" },
            { label: "Adobe CC", src: "assets/icons/adobe-cc.png", tone: "red" },
            { label: "Canva", src: "assets/icons/canva.png", tone: "canva" },
            { label: "CapCut", src: "assets/icons/capcut.png", tone: "capcut" },
            { label: "ChatGPT", src: "assets/icons/chatgpt.png", tone: "green" },
            { label: "Spotify", src: "assets/icons/spotify.png", tone: "green" },
            { label: "Netflix", src: "assets/icons/netflix.png", tone: "red" }
        ],
        list: ["Menampilkan perpaduan antara produk digital, website, otomatisasi order, dan sistem pembayaran."]
    }
};

function resolveSceneUnit(value, sceneWidth = currentSceneEl.offsetWidth) {
    if (typeof value === "number") return value;
    if (typeof value !== "string") return 0;
    if (value.endsWith("vw")) return (parseFloat(value) / 100) * window.innerWidth;
    if (value.endsWith("%")) return (parseFloat(value) / 100) * sceneWidth;
    return parseFloat(value) || 0;
}

function getNearbyActionSpot() {
    const spots = ACTION_SPOTS[currentSceneEl.id] || [];
    const charCenter = charX + (character.offsetWidth / 2);
    return spots.find(spot => {
        const center = resolveSceneUnit(spot.x);
        const width = resolveSceneUnit(spot.width || 140);
        return Math.abs(charCenter - center) <= width / 2;
    }) || null;
}

function getNearbyHudSpot() {
    const actionSpot = activeActionSpot || getNearbyActionSpot();
    if (actionSpot && actionSpot.hudKey) return actionSpot;

    const spots = HUD_SPOTS[currentSceneEl.id] || [];
    const charCenter = charX + (character.offsetWidth / 2);
    return spots.find(spot => {
        const center = resolveSceneUnit(spot.x);
        const width = resolveSceneUnit(spot.width || 140);
        return Math.abs(charCenter - center) <= width / 2;
    }) || null;
}

function getSceneHudKey() {
    const nearbySpot = activeActionSpot || getNearbyHudSpot();
    if (nearbySpot) return nearbySpot.hudKey || nearbySpot.id;

    if (currentSceneEl.id === "scene-sekolah") {
        if (charX < window.innerWidth * 0.9) return "scene-sd";
        if (charX < window.innerWidth * 1.8) return "scene-smp";
        return "scene-sma";
    }
    return currentSceneEl.id;
}

function setSectionState(el, hasContent, renderer) {
    if (!el) return;
    if (!hasContent) {
        el.innerHTML = "";
        el.style.display = "none";
        return;
    }
    el.style.display = "";
    renderer();
}

function buildPortfolioMedia(client) {
    const slug = client.slug;
    const counts = { ...PORTFOLIO_MEDIA_COUNT, ...(client.counts || {}) };
    const designRatio = client.designRatio || "portrait";
    const designs = Array.from({ length: counts.designs }, (_, i) => ({
        type: "design",
        ratio: designRatio,
        label: `Desain ${String(i + 1).padStart(2, "0")}`,
        src: `assets/d-${slug}${i + 1}.png`
    }));
    const reels = Array.from({ length: counts.reels }, (_, i) => ({
        type: "reel",
        label: `Reels ${String(i + 1).padStart(2, "0")}`,
        src: `assets/r-${slug}${i + 1}.mp4`
    }));
    return { designs, reels, counts };
}

function createPortfolioCard(item, index) {
    const isReel = item.type === "reel";
    const safeLabel = item.label.replace(/"/g, "&quot;");
    const mediaMarkup = isReel
        ? `<video muted loop playsinline preload="metadata" onerror="this.style.display='none'; this.previousElementSibling.style.display='grid';"><source src="${item.src}" type="video/mp4"></video>`
        : `<img src="${item.src}" alt="${safeLabel}" loading="lazy" onerror="this.style.display='none'; this.previousElementSibling.style.display='grid';">`;

    return `
        <button class="portfolio-card ${isReel ? "is-reel" : `is-design is-${item.ratio || "portrait"}-design`}" type="button" data-src="${item.src}" data-type="${item.type}" data-label="${safeLabel}">
            <span class="portfolio-missing">${item.src.replace("assets/", "")}</span>
            ${mediaMarkup}
            <span class="portfolio-card-tag">${isReel ? "REELS" : "DESIGN"}</span>
            <strong>${item.label}</strong>
        </button>
    `;
}

function renderPortfolioHud(clientKey) {
    const client = PORTFOLIO_CLIENTS[clientKey] || PORTFOLIO_CLIENTS.lenos;
    const media = buildPortfolioMedia(client);
    const panels = [];

    portfolioHud.setAttribute("data-theme", client.theme);
    portfolioHud.setAttribute("data-client", clientKey || client.slug);
    portfolioHudKicker.textContent = "CLIENT PORTFOLIO";
    portfolioHudTitle.textContent = client.title;
    portfolioHudDesc.textContent = client.desc;

    portfolioHudGrid.className = "portfolio-hud-grid";
    if (media.counts.designs === 0) portfolioHudGrid.classList.add("portfolio-hud-grid-reels-only");

    if (media.counts.designs > 0) {
        const panelNumber = String(panels.length + 1).padStart(2, "0");
        panels.push(`
            <section class="portfolio-panel portfolio-panel-designs">
                <div class="portfolio-panel-title"><span>${panelNumber}</span><b>Desain Sosmed</b><small>${media.counts.designs} file PNG</small></div>
                <div class="portfolio-card-grid design-grid">
                    ${media.designs.map(createPortfolioCard).join("")}
                </div>
            </section>
        `);
    }

    if (media.counts.reels > 0) {
        const panelNumber = String(panels.length + 1).padStart(2, "0");
        panels.push(`
            <section class="portfolio-panel portfolio-panel-reels">
                <div class="portfolio-panel-title"><span>${panelNumber}</span><b>Reels</b><small>${media.counts.reels} file MP4</small></div>
                <div class="portfolio-card-grid reel-grid">
                    ${media.reels.map(createPortfolioCard).join("")}
                </div>
            </section>
        `);
    }

    portfolioHudGrid.innerHTML = panels.join("");

    portfolioHudGrid.querySelectorAll(".portfolio-card").forEach(card => {
        card.addEventListener("click", () => openPortfolioPreview({
            type: card.dataset.type,
            src: card.dataset.src,
            label: card.dataset.label
        }));
    });
}

function openPortfolioHud(clientKey) {
    if (isInitialLoading || isTransitioning || !portfolioHud) return;
    renderPortfolioHud(clientKey);
    isPortfolioHudOpen = true;
    isActionPlaying = false;
    keys.right = false;
    keys.left = false;
    character.className = "sprite-idle";
    portalHint.classList.remove("show");
    actionHint.classList.remove("show");
    portfolioHud.classList.add("show");
    portfolioHud.setAttribute("aria-hidden", "false");
}

function closePortfolioPreview() {
    if (!portfolioPreview) return;
    portfolioPreview.classList.remove("show");
    portfolioPreview.setAttribute("aria-hidden", "true");
    portfolioPreviewContent.querySelectorAll("video").forEach(video => video.pause());
    portfolioPreviewContent.innerHTML = "";
}

function closePortfolioHud() {
    if (!portfolioHud) return;
    closePortfolioPreview();
    isPortfolioHudOpen = false;
    portfolioHud.classList.remove("show");
    portfolioHud.setAttribute("aria-hidden", "true");
    portfolioHud.removeAttribute("data-client");
    portfolioHud.querySelectorAll("video").forEach(video => video.pause());
    portfolioHudGrid.innerHTML = "";
    activeActionSpot = null;
    character.className = "sprite-idle";
}

function openPortfolioPreview(item) {
    if (!portfolioPreview || !portfolioPreviewContent) return;
    const isReel = item.type === "reel";
    const content = isReel
        ? `<video class="portfolio-preview-media" controls autoplay loop playsinline src="${item.src}"></video>`
        : `<img class="portfolio-preview-media" src="${item.src}" alt="${item.label}">`;

    portfolioPreviewContent.innerHTML = `
        <div class="portfolio-preview-box">
            <span>${isReel ? "REELS PREVIEW" : "DESIGN PREVIEW"}</span>
            <strong>${item.label}</strong>
            ${content}
        </div>
    `;
    portfolioPreview.classList.add("show");
    portfolioPreview.setAttribute("aria-hidden", "false");
}

portfolioHud.querySelector(".portfolio-close")?.addEventListener("click", closePortfolioHud);
portfolioHud.querySelector(".portfolio-preview-close")?.addEventListener("click", closePortfolioPreview);
portfolioPreview?.addEventListener("click", (event) => {
    if (event.target === portfolioPreview) closePortfolioPreview();
});

function renderHudContent() {
    const key = getSceneHudKey();
    const data = HUD_DETAILS[key] || HUD_DETAILS[currentSceneEl.id] || HUD_DETAILS["scene-1-computer"];
    if (!detailHud) return;

    const theme = data.theme || "landscape";
    detailHud.className = `hud-theme-${theme}`;

    hudKicker.textContent = data.kicker || "DETAIL";
    hudTitle.textContent = data.title || "Detail";
    hudDesc.textContent = data.desc || "";

    setSectionState(hudLinks, Array.isArray(data.links) && data.links.length, () => {
        hudLinks.innerHTML = data.links.map(item => `
            <a class="hud-link hud-tone-${item.tone || 'cyan'}" href="${item.href}" target="_blank" rel="noopener noreferrer" aria-label="${item.label}">
                <span class="hud-link-icon">
                    ${item.src ? `<img class="hud-link-img" src="${item.src}" alt="${item.label}" onerror="this.style.display='none'; this.nextElementSibling.style.display='inline-grid';">` : ""}
                    <span class="hud-icon-fallback" style="${item.src ? 'display:none' : ''}">${item.short || item.label?.slice(0,2) || 'GO'}</span>
                </span>
                <span class="hud-link-label">${item.label}</span>
            </a>
        `).join("");
    });

    setSectionState(hudStats, Array.isArray(data.stats) && data.stats.length, () => {
        hudStats.innerHTML = data.stats.map(item => `<div><b>${item.value}</b><span>${item.label}</span></div>`).join("");
    });

    setSectionState(hudBars, Array.isArray(data.bars) && data.bars.length, () => {
        hudBars.innerHTML = data.bars.map(item => `
            <div class="hud-bar-row">
                <div class="hud-bar-top"><span>${item.label}</span><b>${item.value}%</b></div>
                <div class="hud-bar-track"><i class="hud-bar-fill hud-tone-${item.tone || 'cyan'}" style="width:${item.value}%"></i></div>
            </div>
        `).join("");
    });

    setSectionState(hudIcons, Array.isArray(data.icons) && data.icons.length, () => {
        hudIcons.innerHTML = data.icons.map(item => `
            <div class="hud-icon-card hud-tone-${item.tone || 'cyan'}">
                <span class="hud-icon-pixel">
                    ${item.src ? `<img class="hud-icon-img" src="${item.src}" alt="${item.label}" onerror="this.style.display='none'; this.nextElementSibling.style.display='inline-grid';">` : ""}
                    <span class="hud-icon-fallback" style="${item.src ? 'display:none' : ''}">${item.short || item.label?.slice(0,2) || 'IC'}</span>
                </span>
                <small>${item.label}</small>
            </div>
        `).join("");
    });

    setSectionState(hudList, Array.isArray(data.list) && data.list.length, () => {
        hudList.innerHTML = data.list.map(item => `<li>${item}</li>`).join("");
    });
}

function updateDetailHint(cameraX) {
    if (isInitialLoading || isTransitioning || isHudOpen || isPortfolioHudOpen || isActionPlaying) {
        activeActionSpot = null;
        actionHint.classList.remove("show");
        return;
    }

    const nearbyAction = getNearbyActionSpot();
    activeActionSpot = nearbyAction;

    if (!nearbyAction) {
        actionHint.classList.remove("show");
        return;
    }

    const screenX = resolveSceneUnit(nearbyAction.hintX || nearbyAction.x) - cameraX;
    const theme = MAP_META[currentSceneEl.id]?.theme || "cyan-magenta";
    actionHint.setAttribute("data-theme", theme);
    actionHint.style.left = `${screenX}px`;
    actionHint.style.bottom = `${nearbyAction.hintBottom || 185}px`;
    actionHint.classList.add("show");
}


function endAction(resetSprite = true) {
    isActionPlaying = false;
    if (resetSprite && !isHudOpen) {
        character.className = "sprite-idle";
    }
}

function performAction() {
    if (isInitialLoading || isTransitioning) return;

    if (isHudOpen) {
        closeDetailHud();
        return;
    }

    const action = activeActionSpot || getNearbyActionSpot();
    if (!action) return;

    activeActionSpot = action;
    isActionPlaying = true;
    keys.right = false;
    keys.left = false;
    actionHint.classList.remove("show");
    portalHint.classList.remove("show");

    character.className = action.sprite || "sprite-idle";

    window.setTimeout(() => {
        if (!isActionPlaying || isHudOpen) return;

        if (action.type === "portfolioGallery") {
            openPortfolioHud(action.client);
        } else if (action.hudKey) {
            openDetailHud(action);
        } else {
            endAction(true);
        }
    }, action.delay || 520);
}

function openInfoDetail() {
    if (isInitialLoading || isTransitioning || isPortfolioHudOpen) return;

    if (isHudOpen) {
        closeDetailHud();
        return;
    }

    activeActionSpot = getNearbyActionSpot();
    openDetailHud();
}

function openDetailHud(action = null) {
    if (isInitialLoading || isTransitioning || isPortfolioHudOpen || !detailHud) return;
    const nearbySpot = action || getNearbyHudSpot();
    const canOpenFreely = FREE_HUD_SCENES.includes(currentSceneEl.id);
    if (!nearbySpot && !canOpenFreely) return;

    activeActionSpot = nearbySpot || activeActionSpot;
    activeHudSpot = nearbySpot;
    renderHudContent();
    isHudOpen = true;
    isActionPlaying = false;
    keys.right = false;
    keys.left = false;
    character.className = action?.sprite || "sprite-idle";
    portalHint.classList.remove("show");
    actionHint.classList.remove("show");
    detailHud.classList.add("show");
    detailHud.setAttribute("aria-hidden", "false");
}

function closeDetailHud() {
    if (!detailHud) return;
    isHudOpen = false;
    isActionPlaying = false;
    detailHud.classList.remove("show");
    detailHud.setAttribute("aria-hidden", "true");
    activeHudSpot = null;
    activeActionSpot = null;
    character.className = "sprite-idle";
}

function toggleDetailHud() {
    if (isHudOpen) closeDetailHud();
    else openDetailHud();
}

let currentSceneIndex = 0;
let currentSceneEl = scenes[0];
let charX = 100;
let isTransitioning = false;
let isJumping = false;
let lastDirection = 1;
let currentFloor = 0;
let keys = { right: false, left: false };
let speed = 15;

const INTERIOR_FLOOR_Y = 0;
const SUB_LEVEL_IDS = ["scene-sekolah", "scene-universitas", "scene-cilpa", "scene-kun", "scene-amc"];
const CHARACTER_BASE_BOTTOM = 85;
const MAP_META = {
    "scene-1": { kicker: "CURRENT MAP", name: "LEXYTH'S ROOM", theme: "cyan-magenta" },
    "scene-2": { kicker: "CURRENT MAP", name: "SOCIAL LOUNGE", theme: "cyan-magenta" },
    "scene-3": { kicker: "CURRENT MAP", name: "SKILL STATION", theme: "cyan-magenta" },
    "scene-4": { kicker: "CURRENT MAP", name: "EDUCATION ISLANDS", theme: "nature" },
    "scene-5": { kicker: "CURRENT MAP", name: "CILPA OFFICE", theme: "violet" },
    "scene-6": { kicker: "CURRENT MAP", name: "KUNPRODUCTION STUDIO", theme: "kunpro" },
    "scene-7": { kicker: "CURRENT MAP", name: "AL MUTHI CREATIVE", theme: "amc" },
    "scene-8": { kicker: "CURRENT MAP", name: "PORTFOLIO GATEWAY", theme: "gold" },
    "scene-sekolah": { kicker: "CURRENT MAP", name: "SDN KARANG TENGAH 5", theme: "nature" },
    "scene-universitas": { kicker: "CURRENT MAP", name: "UNIVERSITAS MUHAMMADIYAH TANGERANG", theme: "nature" },
    "scene-cilpa": { kicker: "CURRENT MAP", name: "CILPA OFFICE", theme: "violet" },
    "scene-kun": { kicker: "CURRENT MAP", name: "KUNPRODUCTION STUDIO", theme: "kunpro" },
    "scene-amc": { kicker: "CURRENT MAP", name: "AMC SHOP", theme: "amc" },
    "scene-port-lenos": { kicker: "CURRENT MAP", name: "LENOS SKIN PORTFOLIO", theme: "lenos" },
    "scene-port-aquanest": { kicker: "CURRENT MAP", name: "AQUANEST PORTFOLIO", theme: "aquanest" },
    "scene-port-canio": { kicker: "CURRENT MAP", name: "CANIO PORTFOLIO", theme: "canio" },
    "scene-port-property": { kicker: "CURRENT MAP", name: "PROPERTY PORTFOLIO", theme: "property" },
    "scene-port-batik": { kicker: "CURRENT MAP", name: "BATIK PUTERA NINGRAT PORTFOLIO", theme: "batik" },
    "scene-port-dj": { kicker: "CURRENT MAP", name: "DJ BOBOBOYZ PORTFOLIO", theme: "dj" },
    "scene-port-mandalia": { kicker: "CURRENT MAP", name: "MANDALIA PORTFOLIO", theme: "mandalia" }
};
let lastSchoolMapName = "";

const SCHOOL_MAP_AREAS = [
    {
        min: 0,
        max: 34,
        name: "SDN KARANG TENGAH 5"
    },
    {
        min: 34,
        max: 67,
        name: "MTs DAARUL FALAH"
    },
    {
        min: 67,
        max: 100,
        name: "SMAN 3 KOTA TANGERANG"
    }
];


function isSubLevelScene(sceneOrId) {
    const id = typeof sceneOrId === "string" ? sceneOrId : sceneOrId.id;
    return SUB_LEVEL_IDS.includes(id);
}

let activeZoneTitleKey = "";

function getSceneMapMeta(sceneId = currentSceneEl.id) {
    return MAP_META[sceneId] || {
        kicker: "CURRENT MAP",
        name: sceneId.replace(/-/g, " ").toUpperCase(),
        theme: "cyan-magenta"
    };
}

function updateZoneTitle(overrideMeta = null) {
    if (!zoneName || !zoneKicker) return;
    const meta = overrideMeta || getSceneMapMeta(currentSceneEl.id);
    const theme = meta.theme || "cyan-magenta";
    const kicker = meta.kicker || "CURRENT MAP";
    const name = meta.name || "UNKNOWN AREA";
    const nextKey = `${kicker}|${name}|${theme}`;

    if (activeZoneTitleKey === nextKey) return;
    activeZoneTitleKey = nextKey;

    zoneKicker.textContent = kicker;
    zoneName.textContent = name;

    if (gameContainer) gameContainer.setAttribute("data-map-theme", theme);
    if (portalHint) portalHint.setAttribute("data-theme", theme);
    if (actionHint) actionHint.setAttribute("data-theme", theme);

    if (zoneTitleWrap) {
        zoneTitleWrap.dataset.theme = theme;
        zoneTitleWrap.classList.remove("show");
        requestAnimationFrame(() => zoneTitleWrap.classList.add("show"));
    }
}
function updateSchoolMapTitle() {
    if (!zoneName || !zoneKicker) return;
    if (currentSceneEl.id !== "scene-sekolah") return;

    const characterCenter = charX + (character.offsetWidth / 2);
    const sceneWidth = currentSceneEl.offsetWidth;
    const characterPercent = (characterCenter / sceneWidth) * 100;

    const currentSchoolArea = SCHOOL_MAP_AREAS.find(area => {
        return characterPercent >= area.min && characterPercent < area.max;
    });

    if (!currentSchoolArea) return;

    if (lastSchoolMapName !== currentSchoolArea.name) {
        lastSchoolMapName = currentSchoolArea.name;
        zoneKicker.textContent = "CURRENT MAP";
        zoneName.textContent = currentSchoolArea.name;
    }
}

function updatePortfolioPortalMapTitle(nearbyDoor = null) {
    if (currentSceneEl.id !== "scene-8") return;

    if (!nearbyDoor || !nearbyDoor.classList.contains("portfolio-door")) {
        updateZoneTitle();
        return;
    }

    const targetId = nearbyDoor.dataset.target;
    const targetMeta = getSceneMapMeta(targetId);
    const portalName = nearbyDoor.dataset.zoneName || targetMeta.name.replace(/ PORTFOLIO$/i, "");

    updateZoneTitle({
        kicker: "CURRENT MAP",
        name: `${portalName} Portfolio`.toUpperCase(),
        theme: targetMeta.theme || "gold"
    });
}


function bootInitialLoading() {
    document.querySelectorAll("video").forEach(video => {
        video.preload = "auto";
    });

    overlay.classList.add("initial-loading");
    gsap.set(overlay, { opacity: 1 });

    const finishLoading = () => {
        setTimeout(() => {
            gsap.to(overlay, {
                opacity: 0,
                duration: 0.65,
                ease: "power1.out",
                onComplete: () => {
                    overlay.classList.remove("initial-loading");
                    overlay.style.pointerEvents = "none";
                    isInitialLoading = false;
                }
            });
        }, INITIAL_LOADING_DURATION);
    };

    if (document.readyState === "complete") {
        finishLoading();
    } else {
        window.addEventListener("load", finishLoading, { once: true });
    }
}

function getNearbyDoor() {
    const doors = currentSceneEl.querySelectorAll(".door-trigger");
    const charCenter = charX + (character.offsetWidth / 2);
    let nearbyDoor = null;

    doors.forEach(door => {
        if (nearbyDoor) return;

        const rect = door.getBoundingClientRect();
        const sceneRect = currentSceneEl.getBoundingClientRect();
        const doorLeft = rect.left - sceneRect.left;
        const doorRight = doorLeft + rect.width;
        const doorBottom = window.innerHeight - rect.bottom;
        const charBottom = Math.abs(currentFloor) + CHARACTER_BASE_BOTTOM;
        const isSameHeight = Math.abs(doorBottom - charBottom) < 55;
        const isInDoorArea = charCenter >= doorLeft - 18 && charCenter <= doorRight + 18;

        if (isInDoorArea && isSameHeight) {
            nearbyDoor = door;
        }
    });

    return nearbyDoor;
}

function updatePortalHint(screenX) {
    if (isInitialLoading || isTransitioning) {
        portalHint.classList.remove("show");
        return;
    }

    const nearbyDoor = getNearbyDoor();
    if (!nearbyDoor) {
        updatePortfolioPortalMapTitle(null);
        portalHint.classList.remove("show");
        return;
    }

    updatePortfolioPortalMapTitle(nearbyDoor);

    const hintLeft = screenX + (character.offsetWidth / 2);
    const hintBottom = CHARACTER_BASE_BOTTOM + Math.abs(currentFloor) + character.offsetHeight - 8;
    const hintText = portalHint.querySelector(".hint-text");
    if (hintText) {
        hintText.textContent = isSubLevelScene(currentSceneEl) ? "untuk keluar" : "untuk masuk";
    }

    portalHint.style.left = `${hintLeft}px`;
    portalHint.style.bottom = `${hintBottom}px`;
    portalHint.classList.add("show");
}

let popupStatus = new Array(karyaItems.length).fill(false);

function resetGalleryItems() {
    popupStatus.fill(false);
    gsap.set(karyaItems, { opacity: 0, scale: 0.92 });
}

function pauseScene8Videos(resetToStart = true) {
    scene8Videos.forEach(video => {
        video.pause();
        if (resetToStart) {
            try { video.currentTime = 0; } catch (error) {}
        }
    });
}

function playScene8Videos() {
    scene8Videos.forEach(video => {
        try { video.currentTime = 0; } catch (error) {}
        const playPromise = video.play();
        if (playPromise && typeof playPromise.catch === "function") {
            playPromise.catch(() => {});
        }
    });
}

function getTargetFloor(options = {}) {
    const { allowJumpPlatforms = false } = options;
    const obstacles = currentSceneEl.querySelectorAll(".obstacle");
    const charCenter = charX + (character.offsetWidth / 2);
    let maxFloor = 0;

    obstacles.forEach(obs => {
        const rect = obs.getBoundingClientRect();
        const sceneRect = currentSceneEl.getBoundingClientRect();
        const obsLeft = rect.left - sceneRect.left;
        const obsRight = obsLeft + rect.width;
        const requiresJump = obs.getAttribute("data-requires-jump") === "true";

        if (charCenter >= obsLeft && charCenter <= obsRight) {
            const canStandHere = !requiresJump || allowJumpPlatforms || currentFloor < 0;
            if (!canStandHere) return;

            const obsHeight = parseInt(obs.getAttribute("data-height"), 10) || 100;
            if (obsHeight > maxFloor) maxFloor = obsHeight;
        }
    });

    return -maxFloor;
}

function switchScene(direction) {
    if (isInitialLoading || isTransitioning || isHudOpen) return;
    const nextIndex = currentSceneIndex + direction;
    if (nextIndex < 0 || nextIndex > 7) return;

    isTransitioning = true;
    keys.right = false;
    keys.left = false;
    character.className = "sprite-idle";
    portalHint.classList.remove("show");
    actionHint.classList.remove("show");
    closeDetailHud();
    closePortfolioHud();

    gsap.to(overlay, {
        opacity: 1,
        duration: 0.6,
        onComplete: () => {
            if (currentSceneEl.id === "scene-8") pauseScene8Videos(true);
            currentSceneEl.classList.remove("active");
            currentSceneIndex = nextIndex;
            currentSceneEl = scenes[currentSceneIndex];
            currentSceneEl.classList.add("active");

            if (direction === 1) {
                charX = 50;
            } else {
                charX = currentSceneEl.offsetWidth - 200;
            }

            if (currentSceneEl.id === "scene-8") {
                gsap.set(currentSceneEl, { x: 0 });
                resetGalleryItems();
                playScene8Videos();
            }

            currentFloor = getTargetFloor({ allowJumpPlatforms: false });
            gsap.set(character, { y: currentFloor });
            updateZoneTitle();

            setTimeout(() => {
                gsap.to(overlay, {
                    opacity: 0,
                    duration: 0.4,
                    onComplete: () => { isTransitioning = false; }
                });
            }, 500);
        }
    });
}

function enterRoom(targetId, spawnPos) {
    if (isInitialLoading || isTransitioning || isHudOpen) return;
    isTransitioning = true;
    keys.right = false;
    keys.left = false;
    character.className = "sprite-idle";
    portalHint.classList.remove("show");
    actionHint.classList.remove("show");
    closeDetailHud();
    closePortfolioHud();

    gsap.to(overlay, {
        opacity: 1,
        duration: 0.6,
        onComplete: () => {
            if (currentSceneEl.id === "scene-8") pauseScene8Videos(true);
            currentSceneEl.classList.remove("active");
            currentSceneEl = document.getElementById(targetId);
            currentSceneEl.classList.add("active");

            const idx = Array.from(scenes).indexOf(currentSceneEl);
            if (idx <= 7) currentSceneIndex = idx;

            if (typeof spawnPos === "string" && spawnPos.includes("vw")) {
                charX = (parseFloat(spawnPos) / 100) * window.innerWidth;
            } else {
                charX = parseFloat(spawnPos);
            }

            gsap.set(currentSceneEl, { x: 0 });

            if (targetId === "scene-8") {
                resetGalleryItems();
                playScene8Videos();
            }

            currentFloor = getTargetFloor({ allowJumpPlatforms: false });
            if (isSubLevelScene(targetId)) currentFloor = INTERIOR_FLOOR_Y;

            gsap.set(character, { y: currentFloor });
            updateZoneTitle();

            setTimeout(() => {
                gsap.to(overlay, {
                    opacity: 0,
                    duration: 0.4,
                    onComplete: () => { isTransitioning = false; }
                });
            }, 500);
        }
    });
}

function jump() {
    if (isInitialLoading || isJumping || isTransitioning || isActionPlaying) return;

    const doors = currentSceneEl.querySelectorAll(".door-trigger");
    const charCenter = charX + (character.offsetWidth / 2);
    let isEnteringDoor = false;

    doors.forEach(door => {
        const rect = door.getBoundingClientRect();
        const sceneRect = currentSceneEl.getBoundingClientRect();
        const doorLeft = rect.left - sceneRect.left;
        const doorRight = doorLeft + rect.width;

        const doorBottom = window.innerHeight - rect.bottom;
        const charBottom = Math.abs(currentFloor) + CHARACTER_BASE_BOTTOM;
        const isSameHeight = Math.abs(doorBottom - charBottom) < 50;

        if (charCenter >= doorLeft && charCenter <= doorRight && isSameHeight) {
            const targetRoom = door.getAttribute("data-target");
            const spawnPos = door.getAttribute("data-spawn") || "100";
            enterRoom(targetRoom, spawnPos);
            isEnteringDoor = true;
        }
    });

    if (isEnteringDoor) return;

    isJumping = true;
    character.className = lastDirection === 1 ? "sprite-jump1" : "sprite-jump2";

    const jumpPeak = currentFloor - 250;
    gsap.to(character, {
        y: jumpPeak,
        duration: 0.35,
        ease: "power1.out",
        onComplete: () => {
            const landingFloor = getTargetFloor({ allowJumpPlatforms: true });
            gsap.to(character, {
                y: landingFloor,
                duration: 0.35,
                ease: "power1.in",
                onComplete: () => {
                    isJumping = false;
                    currentFloor = landingFloor;
                    if (keys.right || keys.left) {
                        character.className = lastDirection === 1 ? "sprite-walk1" : "sprite-walk2";
                    } else {
                        character.className = "sprite-idle";
                    }
                }
            });
        }
    });
}

function updateScene8Gallery() {
    karyaItems.forEach((item, index) => {
        const rect = item.getBoundingClientRect();
        const sceneRect = currentSceneEl.getBoundingClientRect();
        const itemCenterX = (rect.left - sceneRect.left) + (rect.width / 2);

        if (!popupStatus[index] && Math.abs(charX - itemCenterX) < window.innerWidth * 0.65) {
            popupStatus[index] = true;
            gsap.to(item, {
                opacity: 1,
                scale: 1,
                duration: 0.55,
                ease: "power2.out"
            });
        }
    });
}

function update() {
    if (!isTransitioning && !isInitialLoading && !isHudOpen && !isPortfolioHudOpen && !isActionPlaying) {
        let isMoving = false;
        const sceneWidth = currentSceneEl.offsetWidth;
        const isMainWorld = Array.from(scenes).indexOf(currentSceneEl) <= 7;
        const isSubLevel = isSubLevelScene(currentSceneEl);

        if (keys.right) {
            charX += speed;
            lastDirection = 1;
            isMoving = true;
            if (isMainWorld && charX > sceneWidth - 100 && currentSceneIndex < 7 && !isSubLevel) {
                switchScene(1);
            } else if (charX > sceneWidth - 100) {
                charX = sceneWidth - 100;
            }
        }

        if (keys.left) {
            charX -= speed;
            lastDirection = -1;
            isMoving = true;
            if (isMainWorld && charX < 20 && !isSubLevel) {
                if (currentSceneIndex > 0) switchScene(-1);
                else charX = 20;
            } else if (charX < 20) {
                charX = 20;
            }
        }

        let cameraX = 0;
        if (sceneWidth > window.innerWidth) {
            cameraX = Math.max(0, Math.min(charX - window.innerWidth / 2, sceneWidth - window.innerWidth));
            gsap.set(currentSceneEl, { x: -cameraX });
        }

        const screenX = charX - cameraX;
        gsap.set(character, { x: screenX });

        if (currentSceneEl.id === "scene-8") {
            updateScene8Gallery();
        }

        updatePortalHint(screenX);
        if (!getNearbyDoor()) updateDetailHint(cameraX);
        else actionHint.classList.remove("show");

        if (!isJumping) {
            character.className = isMoving
                ? (lastDirection === 1 ? "sprite-walk1" : "sprite-walk2")
                : "sprite-idle";

            let newFloor = getTargetFloor({ allowJumpPlatforms: false });
            if (isSubLevel) newFloor = INTERIOR_FLOOR_Y;

            if (newFloor > currentFloor) {
                isJumping = true;
                character.className = lastDirection === 1 ? "sprite-jump1" : "sprite-jump2";
                gsap.to(character, {
                    y: newFloor,
                    duration: 0.3,
                    ease: "power1.in",
                    onComplete: () => {
                        isJumping = false;
                        currentFloor = newFloor;
                        character.className = isMoving
                            ? (lastDirection === 1 ? "sprite-walk1" : "sprite-walk2")
                            : "sprite-idle";
                    }
                });
            } else if (newFloor < currentFloor) {
                gsap.set(character, { y: newFloor });
                currentFloor = newFloor;
            }
        }
    } else {
        portalHint.classList.remove("show");
        actionHint.classList.remove("show");
    }
updateSchoolMapTitle(); 
    requestAnimationFrame(update);
}

bootInitialLoading();
resetGalleryItems();
pauseScene8Videos(true);
updateZoneTitle();
requestAnimationFrame(update);

window.addEventListener("keydown", (e) => {
    if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Escape", "KeyE"].includes(e.code)) e.preventDefault();
    if (isInitialLoading) return;

    if (e.code === "Escape") {
        if (portfolioPreview?.classList.contains("show")) {
            closePortfolioPreview();
        } else if (isPortfolioHudOpen) {
            closePortfolioHud();
        } else {
            closeDetailHud();
            endAction(true);
        }
        return;
    }

    if (isPortfolioHudOpen) return;

    if (e.code === "KeyE" || e.code === "ArrowDown") {
        performAction();
        return;
    }

    if (isHudOpen || isActionPlaying) return;
    if (e.code === "Space" || e.code === "ArrowUp") jump();
    if (e.code === "ArrowRight") keys.right = true;
    if (e.code === "ArrowLeft") keys.left = true;
});

window.addEventListener("keyup", (e) => {
    if (e.code === "ArrowRight") keys.right = false;
    if (e.code === "ArrowLeft") keys.left = false;
});

let scrollTimeout;
window.addEventListener("wheel", (e) => {
    if (isInitialLoading || isTransitioning || isHudOpen || isPortfolioHudOpen || isActionPlaying) return;
    if (e.deltaY > 0) {
        keys.right = true;
        keys.left = false;
    } else if (e.deltaY < 0) {
        keys.left = true;
        keys.right = false;
    }

    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => {
        keys.right = false;
        keys.left = false;
    }, 100);
});

function setMobileMove(control, isPressed) {
    if (isInitialLoading || isTransitioning) return;
    if (isHudOpen || isPortfolioHudOpen || isActionPlaying) return;

    if (control === "left") {
        keys.left = isPressed;
        if (isPressed) keys.right = false;
    }

    if (control === "right") {
        keys.right = isPressed;
        if (isPressed) keys.left = false;
    }
}

function runMobileTap(control) {
    if (isInitialLoading || isTransitioning) return;

    if (control === "up") {
        if (!isHudOpen && !isPortfolioHudOpen && !isActionPlaying) jump();
        return;
    }

    if (control === "down") {
        if (!isPortfolioHudOpen) performAction();
    }
}

mobileControls?.querySelectorAll(".mobile-control-btn").forEach(button => {
    const control = button.dataset.control;

    button.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        button.setPointerCapture?.(event.pointerId);
        if (control === "left" || control === "right") {
            setMobileMove(control, true);
        } else {
            runMobileTap(control);
        }
    });

    const stopControl = () => {
        if (control === "left" || control === "right") setMobileMove(control, false);
    };

    button.addEventListener("pointerup", stopControl);
    button.addEventListener("pointercancel", stopControl);
    button.addEventListener("pointerleave", stopControl);
});
