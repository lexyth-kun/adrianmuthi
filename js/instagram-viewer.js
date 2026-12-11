/* Interactive Instagram Profile & Reels Viewer + Live Web Sandbox Controller
   Lets recruiters and clients browse every brand's Instagram Feeds AND play real Reels
   directly inside /castle, plus test-drive all 7 website showcases in a Desktop/Mobile frame. */
(() => {
  const IG_BRANDS = {
    lenos: {
      handle: "lenosskin",
      name: "Lenos Aesthetic Clinic",
      avatar: "/assets/work/lenos-1.webp",
      bio: "Klinik kecantikan & perawatan kulit premium. ✦ Visual feed & Reels dirancang oleh Adrian Muthi.",
      followers: "24.8K",
      feeds: [
        { src: "/assets/work/lenos-1.webp", likes: 412, caption: "Promo Juli Special Treatment Deals — palet putih-emas dengan daftar harga terstruktur agar pasien cepat memilih perawatan." },
        { src: "/assets/work/lenos-2.webp", likes: 389, caption: "Edukasi & promosi laser wajah dengan visual bersih dan hirarki tipografi elegan." },
        { src: "/assets/work/lenos-3.webp", likes: 521, caption: "Potret klinis dan detail layanan perawatan kulit untuk meningkatkan kepercayaan audiens." },
        { src: "/assets/work/lenos-4.webp", likes: 344, caption: "Seri visual treatment berkala dengan konsistensi warna brand Lenos Skin." },
        { src: "/assets/work/lenos-5.webp", likes: 476, caption: "Kampanye konsultasi gratis & penawaran bundling perawatan." },
        { src: "/assets/work/lenos-6.webp", likes: 398, caption: "Highlight hasil perawatan & tata letak informatif untuk feed Instagram." },
      ],
      reels: [
        { src: "/assets/work/reels/lenos-reel-1.mp4", poster: "/assets/work/reels/lenos-reel-1.webp", views: "18.4K", likes: 942, caption: "Reel promosi treatment Lenos Skin — pacing dinamis & hook visual 3 detik pertama." },
        { src: "/assets/work/reels/lenos-reel-2.mp4", poster: "/assets/work/reels/lenos-reel-2.webp", views: "14.2K", likes: 715, caption: "Cuplikan perawatan klinik & detail hasil treatment dalam format vertikal 9:16." },
        { src: "/assets/work/reels/lenos-reel-3.mp4", poster: "/assets/work/reels/lenos-reel-3.webp", views: "22.1K", likes: 1120, caption: "Reel edukasi skincare & ajakan reservasi konsultasi." },
      ],
    },
    canio: {
      handle: "canio.official",
      name: "CANIO Modest Wear",
      avatar: "/assets/work/canio-1.webp",
      bio: "Modest fashion editorial & koleksi grosir. ✦ Konten katalog feed & Reels oleh Adrian Muthi.",
      followers: "31.2K",
      feeds: [
        { src: "/assets/work/canio-1.webp", likes: 628, caption: "Aurelia Series — katalog lima warna busana dengan komposisi krem editorial yang memberi ruang pada motif kain." },
        { src: "/assets/work/canio-2.webp", likes: 540, caption: "Ragam pilihan warna dan detail potongan celana kulot CANIO." },
        { src: "/assets/work/canio-3.webp", likes: 495, caption: "Tampilan koleksi modest wear dalam tata letak katalog yang konsisten." },
        { src: "/assets/work/canio-4.webp", likes: 462, caption: "Detail tekstur dan warna bumi untuk seri busana harian." },
        { src: "/assets/work/canio-5.webp", likes: 518, caption: "Konten katalog promosi grosir dengan CTA pemesanan yang jelas." },
        { src: "/assets/work/canio-6.webp", likes: 589, caption: "Seri visual koleksi terbaru CANIO dengan nuansa hangat." },
      ],
      reels: [
        { src: "/assets/work/reels/canio-reel-1.mp4", poster: "/assets/work/reels/canio-reel-1.webp", views: "26.7K", likes: 1340, caption: "Reel showcase koleksi busana CANIO — menonjolkan jatuhnya bahan dan variasi warna." },
        { src: "/assets/work/reels/canio-reel-2.mp4", poster: "/assets/work/reels/canio-reel-2.webp", views: "19.5K", likes: 980, caption: "Styling lookbook pendek untuk media sosial modest wear." },
        { src: "/assets/work/reels/canio-reel-3.mp4", poster: "/assets/work/reels/canio-reel-3.webp", views: "21.9K", likes: 1095, caption: "Transisi outfit cepat & detail katalog grosir." },
      ],
    },
    batik: {
      handle: "batikputeraningrat",
      name: "Batik Putera Ningrat",
      avatar: "/assets/work/batik-1.webp",
      bio: "Finest Indonesian Batik Tulis. ✦ Produksi Reels fesyen & arah visual oleh Adrian Muthi.",
      followers: "42.5K",
      feeds: [
        { src: "/assets/work/batik-1.webp", likes: 782, caption: "Potret model mengenakan batik tulis eksklusif di interior kayu bernuansa emas." },
        { src: "/assets/work/batik-2.webp", likes: 694, caption: "Detail motif klasik Batik Putera Ningrat dengan pencahayaan mewah." },
        { src: "/assets/work/batik-3.webp", likes: 731, caption: "Komposisi koleksi batik formal untuk eksekutif dan acara kenegaraan." },
      ],
      reels: [
        { src: "/assets/work/reels/batik-reel-1.mp4", poster: "/assets/work/reels/batik-reel-1.webp", views: "38.6K", likes: 2140, caption: "Reel kampanye Batik Putera Ningrat — gerak kamera elegan memamerkan motif tulis." },
        { src: "/assets/work/reels/batik-reel-2.mp4", poster: "/assets/work/reels/batik-reel-2.webp", views: "29.4K", likes: 1620, caption: "Reel busana batik di ruang bernuansa emas dan kayu klasik." },
        { src: "/assets/work/reels/batik-reel-3.mp4", poster: "/assets/work/reels/batik-reel-3.webp", views: "33.1K", likes: 1890, caption: "Detail tenunan dan siluet pemakaian batik modern." },
      ],
    },
    aquanest: {
      handle: "aquanest.id",
      name: "AQUANEST Bird's Nest",
      avatar: "/assets/work/aquanest-1.webp",
      bio: "Minuman sarang burung walet siap minum. ✦ Seri kampanye & Reels oleh Adrian Muthi.",
      followers: "19.3K",
      feeds: [
        { src: "/assets/work/aquanest-1.webp", likes: 446, caption: "Minuman Sarang Burung Walet Original 80ml — visual kemasan bersih bernuansa merah muda segar." },
        { src: "/assets/work/aquanest-2.webp", likes: 392, caption: "Tata letak tanya jawab interaktif tentang manfaat sarang burung walet." },
        { src: "/assets/work/aquanest-3.webp", likes: 418, caption: "Desain pengenalan varian produk AQUANEST untuk audiens gaya hidup sehat." },
        { src: "/assets/work/aquanest-4.webp", likes: 365, caption: "Konten edukasi konsumsi rutin dan keunggulan kemasan praktis." },
        { src: "/assets/work/aquanest-5.webp", likes: 409, caption: "Highlight manfaat alami dengan tipografi ramah dan bersih." },
        { src: "/assets/work/aquanest-6.webp", likes: 433, caption: "Visual promosi paket hadiah dan bundling keluarga AQUANEST." },
      ],
      reels: [
        { src: "/assets/work/reels/aquanest-reel-1.mp4", poster: "/assets/work/reels/aquanest-reel-1.webp", views: "16.8K", likes: 830, caption: "Reel promosi kesegaran minuman sarang burung walet AQUANEST." },
        { src: "/assets/work/reels/aquanest-reel-2.mp4", poster: "/assets/work/reels/aquanest-reel-2.webp", views: "21.2K", likes: 1045, caption: "Storytelling manfaat produk dalam format video vertikal." },
      ],
    },
    property: {
      handle: "sil.properti",
      name: "Pasadena & Luxury Properti",
      avatar: "/assets/work/property-1.webp",
      bio: "Hunian modern & pemasaran real estat. ✦ Desain carousel & video tur oleh Adrian Muthi.",
      followers: "15.6K",
      feeds: [
        { src: "/assets/work/property-1.webp", likes: 356, caption: "Inside Pasadena Village — fasad arsitektur modern dengan tata letak penawaran hangat." },
        { src: "/assets/work/property-2.webp", likes: 329, caption: "Visual ruang keluarga luas untuk materi pemasaran properti." },
        { src: "/assets/work/property-3.webp", likes: 314, caption: "Detail area dapur & interior dalam seri carousel hunian." },
        { src: "/assets/work/property-4.webp", likes: 342, caption: "Sorotan fasilitas kawasan & akses strategis perumahan." },
        { src: "/assets/work/property-5.webp", likes: 308, caption: "Infografis skema kepemilikan & promo unit siap huni." },
        { src: "/assets/work/property-6.webp", likes: 374, caption: "Penutup carousel dengan ajakan kunjungan show unit." },
      ],
      reels: [
        { src: "/assets/work/reels/property-reel-1.mp4", poster: "/assets/work/reels/property-reel-1.webp", views: "24.5K", likes: 1180, caption: "Reel house tour singkat menampilkan fasad dan interior mewah." },
        { src: "/assets/work/reels/property-reel-2.mp4", poster: "/assets/work/reels/property-reel-2.webp", views: "19.1K", likes: 890, caption: "Highlight suasana lingkungan dan detail ruang hunian." },
      ],
    },
    dj: {
      handle: "djboboboyz",
      name: "DJ BoboBoyz · Live Visuals",
      avatar: "/assets/work/dj-1.webp",
      bio: "Stage visuals, event branding & recap Reels. ✦ Arah visual acara oleh Adrian Muthi.",
      followers: "28.9K",
      wide: true,
      feeds: [
        { src: "/assets/work/dj-1.webp", likes: 814, caption: "LIVE AT Kopi Se Indonesia — banner LED panggung berformat lebar dengan tipografi chrome ekspresif." },
        { src: "/assets/work/dj-2.webp", likes: 742, caption: "Banner acara House of Beats dengan pencahayaan panggung berenergi tinggi." },
        { src: "/assets/work/dj-3.webp", likes: 688, caption: "Komposisi potret penampil dan tipografi panggung." },
        { src: "/assets/work/dj-4.webp", likes: 795, caption: "Materi promosi event malam & pengumuman lineup penampil." },
      ],
      reels: [
        { src: "/assets/work/reels/dj-reel-1.mp4", poster: "/assets/work/reels/dj-reel-1.webp", views: "44.2K", likes: 2680, caption: "Motion & recap panggung DJ BoboBoyz — potongan ritmis mengikuti beat musik." },
        { src: "/assets/work/reels/dj-reel-3.mp4", poster: "/assets/work/reels/dj-reel-3.webp", views: "31.7K", likes: 1920, caption: "Teaser event vertikal dan atmosfer penonton live set." },
      ],
    },
    mandalia: {
      handle: "mandalia.clinic",
      name: "Mandalia Aestha Clinic",
      avatar: "/assets/work/mandalia-1.webp",
      bio: "Klinik kesehatan & edukasi medis ramah. ✦ Desain feed edukatif & Reels oleh Adrian Muthi.",
      followers: "17.4K",
      feeds: [
        { src: "/assets/work/mandalia-1.webp", likes: 512, caption: "Konten edukasi kesehatan populer — judul percakapan langsung menjawab keresahan pasien." },
        { src: "/assets/work/mandalia-2.webp", likes: 468, caption: "Kartu tanya jawab medis dengan ilustrasi bersih dan mudah dipahami." },
        { src: "/assets/work/mandalia-3.webp", likes: 421, caption: "Komposisi potret & informasi layanan klinik Mandalia." },
        { src: "/assets/work/mandalia-4.webp", likes: 389, caption: "Tips pencegahan harian dengan palet warna bumi yang menenangkan." },
        { src: "/assets/work/mandalia-5.webp", likes: 447, caption: "Seri carousel mitos vs fakta kesehatan." },
        { src: "/assets/work/mandalia-6.webp", likes: 405, caption: "Ajakan konsultasi medis profesional dengan alamat & kontak klinik." },
      ],
      reels: [
        { src: "/assets/work/reels/mandalia-reel-1.mp4", poster: "/assets/work/reels/mandalia-reel-1.webp", views: "27.3K", likes: 1410, caption: "Reel edukasi singkat bersama tenaga klinik Mandalia." },
        { src: "/assets/work/reels/mandalia-reel-3.mp4", poster: "/assets/work/reels/mandalia-reel-3.webp", views: "19.8K", likes: 960, caption: "Video vertikal tips kesehatan & profil layanan klinik." },
      ],
    },
  };

  /* =====================================================================
     1. RENDER AUTHENTIC INSTAGRAM VIEWER INTO EACH [data-ig-brand] HOST
     ===================================================================== */
  const modal = document.getElementById("ig-modal");
  const modalMedia = document.getElementById("ig-modal-media");
  const modalAvatar = document.getElementById("ig-modal-avatar");
  const modalHandle = document.getElementById("ig-modal-handle");
  const modalSub = document.getElementById("ig-modal-sub");
  const modalCaption = document.getElementById("ig-modal-caption");
  const modalLikeBtn = document.getElementById("ig-like-btn");
  const modalLikeCount = document.getElementById("ig-like-count");
  const modalSaveBtn = document.getElementById("ig-save-btn");
  const modalPrev = document.getElementById("ig-prev");
  const modalNext = document.getElementById("ig-next");

  let activeBrandKey = null;
  let activeMode = "feeds";
  let activeIndex = 0;
  const likedSet = new Set();
  const savedSet = new Set();

  function renderModalItem() {
    if (!activeBrandKey || !modal) return;
    const brand = IG_BRANDS[activeBrandKey];
    const items = activeMode === "reels" ? brand.reels : brand.feeds;
    const item = items[activeIndex];
    if (!item) return;

    // Pause any previously playing video
    modalMedia.querySelectorAll("video").forEach((v) => v.pause());
    modalMedia.innerHTML = "";

    if (activeMode === "reels") {
      const vid = document.createElement("video");
      vid.src = item.src;
      vid.poster = item.poster;
      vid.controls = true;
      vid.playsInline = true;
      vid.autoplay = true;
      vid.loop = true;
      modalMedia.append(vid);
      vid.play().catch(() => {});
    } else {
      const img = document.createElement("img");
      img.src = item.src;
      img.alt = item.caption;
      modalMedia.append(img);
    }

    modalAvatar.src = brand.avatar;
    modalHandle.textContent = `@${brand.handle}`;
    modalSub.textContent =
      activeMode === "reels"
        ? `Instagram Reels · ${item.views} tayangan`
        : `Instagram Feed · Slide ${activeIndex + 1} / ${items.length}`;
    modalCaption.innerHTML = `<strong>@${brand.handle}</strong> ${item.caption}`;

    const key = `${activeBrandKey}:${activeMode}:${activeIndex}`;
    const isLiked = likedSet.has(key);
    modalLikeBtn.classList.toggle("is-liked", isLiked);
    modalLikeBtn.querySelector("span").textContent = isLiked ? "♥" : "♡";
    modalLikeCount.textContent = String(item.likes + (isLiked ? 1 : 0));

    const isSaved = savedSet.has(key);
    modalSaveBtn.classList.toggle("is-saved", isSaved);
    modalSaveBtn.textContent = isSaved ? "★ Tersimpan" : "☆ Simpan";

    modalPrev.hidden = items.length <= 1;
    modalNext.hidden = items.length <= 1;
  }

  function openIgModal(brandKey, mode, index) {
    if (!modal || typeof modal.showModal !== "function") return;
    activeBrandKey = brandKey;
    activeMode = mode;
    activeIndex = index;
    renderModalItem();
    modal.showModal();
  }

  if (modal) {
    document.getElementById("ig-modal-close")?.addEventListener("click", () => modal.close());
    modal.addEventListener("click", (e) => { if (e.target === modal) modal.close(); });
    modal.addEventListener("close", () => {
      modalMedia.querySelectorAll("video").forEach((v) => v.pause());
      modalMedia.innerHTML = "";
    });

    modalPrev?.addEventListener("click", () => {
      const items = IG_BRANDS[activeBrandKey][activeMode];
      activeIndex = (activeIndex - 1 + items.length) % items.length;
      renderModalItem();
    });
    modalNext?.addEventListener("click", () => {
      const items = IG_BRANDS[activeBrandKey][activeMode];
      activeIndex = (activeIndex + 1) % items.length;
      renderModalItem();
    });

    modalLikeBtn?.addEventListener("click", () => {
      const key = `${activeBrandKey}:${activeMode}:${activeIndex}`;
      if (likedSet.has(key)) likedSet.delete(key);
      else likedSet.add(key);
      window.CastleAudio?.playClick();
      renderModalItem();
    });
    modalSaveBtn?.addEventListener("click", () => {
      const key = `${activeBrandKey}:${activeMode}:${activeIndex}`;
      if (savedSet.has(key)) savedSet.delete(key);
      else savedSet.add(key);
      window.CastleAudio?.playClick();
      renderModalItem();
    });
  }

  document.querySelectorAll("[data-ig-brand]").forEach((host) => {
    const key = host.dataset.igBrand;
    const brand = IG_BRANDS[key];
    if (!brand) return;

    const defaultTab = host.dataset.igDefault || "feeds";

    host.innerHTML = `
      <div class="ig-phone">
        <div class="ig-topbar">
          <span class="ig-handle-wrap">
            <span>@${brand.handle}</span>
            <span class="ig-verified" aria-hidden="true">✓</span>
          </span>
          <span class="ig-live-badge">Instagram Preview</span>
        </div>

        <div class="ig-profile-head">
          <div class="ig-avatar-ring">
            <img src="${brand.avatar}" alt="${brand.name}" loading="lazy" />
          </div>
          <div>
            <div class="ig-stats-row">
              <div class="ig-stat"><strong>${brand.feeds.length}</strong><span>Feeds</span></div>
              <div class="ig-stat"><strong>${brand.reels.length}</strong><span>Reels</span></div>
              <div class="ig-stat"><strong>${brand.followers}</strong><span>Reach</span></div>
            </div>
            <p class="ig-bio"><b>${brand.name}</b> — ${brand.bio}</p>
          </div>
        </div>

        <div class="ig-tabs" role="tablist">
          <button type="button" class="ig-tab-btn ${defaultTab === "feeds" ? "is-active" : ""}" data-tab="feeds" data-cursor="cta">
            <span>⊞</span> Feeds (${brand.feeds.length})
          </button>
          <button type="button" class="ig-tab-btn ${defaultTab === "reels" ? "is-active" : ""}" data-tab="reels" data-cursor="cta">
            <span>▶</span> Reels (${brand.reels.length})
          </button>
        </div>

        <div class="ig-grid-stage">
          <div class="ig-feed-grid" data-ig-grid></div>
        </div>
      </div>
    `;

    const gridEl = host.querySelector("[data-ig-grid]");
    const tabBtns = host.querySelectorAll(".ig-tab-btn");

    function renderGrid(mode) {
      if (mode === "reels") {
        gridEl.innerHTML = brand.reels
          .map(
            (r, i) => `
          <button type="button" class="ig-tile ig-tile--reel" data-open-mode="reels" data-open-idx="${i}" data-cursor="cta" aria-label="Putar Reel ${i + 1} ${brand.name}">
            <img src="${r.poster}" alt="${r.caption}" loading="lazy" />
            <span class="ig-reel-icon" aria-hidden="true">▶</span>
            <span class="ig-reel-pill">▶ ${r.views}</span>
            <span class="ig-tile-overlay">▶ Putar</span>
          </button>`,
          )
          .join("");
      } else {
        gridEl.innerHTML = brand.feeds
          .map(
            (f, i) => `
          <button type="button" class="ig-tile ${brand.wide ? "ig-tile--wide" : ""}" data-open-mode="feeds" data-open-idx="${i}" data-cursor="cta" aria-label="Buka Post ${i + 1} ${brand.name}">
            <img src="${f.src}" alt="${f.caption}" loading="lazy" />
            <span class="ig-tile-overlay">♥ ${f.likes}</span>
          </button>`,
          )
          .join("");
      }
    }

    tabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        tabBtns.forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        window.CastleAudio?.playClick();
        renderGrid(btn.dataset.tab);
      });
    });

    gridEl.addEventListener("click", (e) => {
      const tile = e.target.closest("[data-open-idx]");
      if (!tile) return;
      window.CastleAudio?.playClick();
      openIgModal(key, tile.dataset.openMode, Number(tile.dataset.openIdx));
    });

    renderGrid(defaultTab);
  });

  /* =====================================================================
     2. WEB PROJECTS FILTER & LIVE INTERACTIVE BROWSER SANDBOX MODAL
     ===================================================================== */
  const filterBtns = document.querySelectorAll("[data-web-filter]");
  const webCards = document.querySelectorAll("[data-web-group]");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      const target = btn.dataset.webFilter;
      webCards.forEach((card) => {
        card.hidden = target !== "all" && card.dataset.webGroup !== target;
      });
      window.CastleAudio?.playClick();
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    });
  });

  const sandboxModal = document.getElementById("web-sandbox-modal");
  const sandboxFrame = document.getElementById("sandbox-iframe");
  const sandboxUrl = document.getElementById("sandbox-url");
  const sandboxOpenFull = document.getElementById("sandbox-open-full");
  const sandboxWrap = document.getElementById("sandbox-frame-wrap");

  if (sandboxModal && sandboxFrame) {
    document.querySelectorAll("[data-preview-url]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const url = btn.dataset.previewUrl;
        const label = btn.dataset.previewDomain || url;
        sandboxUrl.textContent = label;
        sandboxOpenFull.href = url;
        sandboxFrame.src = `${url}?embed=1`;
        sandboxWrap.classList.remove("is-mobile");
        document.querySelectorAll("[data-sandbox-vp]").forEach((b) =>
          b.classList.toggle("is-active", b.dataset.sandboxVp === "desktop"),
        );
        window.CastleAudio?.playClick();
        sandboxModal.showModal();
      });
    });

    document.querySelectorAll("[data-sandbox-vp]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-sandbox-vp]").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        sandboxWrap.classList.toggle("is-mobile", btn.dataset.sandboxVp === "mobile");
      });
    });

    document.getElementById("sandbox-close")?.addEventListener("click", () => sandboxModal.close());
    sandboxModal.addEventListener("click", (e) => { if (e.target === sandboxModal) sandboxModal.close(); });
    sandboxModal.addEventListener("close", () => { sandboxFrame.src = "about:blank"; });
  }
})();
