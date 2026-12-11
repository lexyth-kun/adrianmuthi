# Adrian Muthi — Interactive Castle Portfolio & Web Showcase

Portofolio profesional Adrian Ali Muthi yang dirancang khusus untuk **melamar kerja dan pitching klien**:

- **Gerbang (`/`)**: Satu layar penuh terkunci (*non-scrollable*) ala `hhstack.com` dengan custom hover cursor, lambang 3D *extruded bevel* dengan sapuan cahaya sesuai kursor, 5 gagak terbang (klik → jatuh & mati), 4 awan bertiup (klik → menghilang), dan 14 jendela menara kastil (klik → menyala/padam).
- **Kastil (`/castle`)**: Pengalaman *scroll-driven* GSAP 3.13 + ScrollTrigger:
  - **7 Ruang Lilin Instagram & Reels**: Setiap lilin menyala menyingkap **simulasi profil Instagram interaktif** (tab `Feeds` + tab `Reels` dengan pemutar video vertikal asli, like, simpan, & modal detail) untuk 7 klien: *Lenos Skin*, *CANIO*, *Batik Putera Ningrat*, *AQUANEST*, *Properti*, *DJ BoboBoyz*, dan *Mandalia*.
  - **Atelier 7 Website Interaktif** (`#web-projects`, lengkap *Live Desktop/Mobile Sandbox*):
    1. `amc.web.id` — Al Muthi Creative (Bisnis sendiri · **WebGL2 Liquid Glass** + simulasi QRIS)
    2. `zaelzo.biz.id` — Zaelzo E-Commerce (Client · **Editorial Minimalism** + keranjang belanja)
    3. `cilpa.biz.id` — CILPA (Client · **Tactile Claymorphism** + pemilih varian)
    4. `dkv.smkbinabangsa.biz.id` — Portal Bahan Ajar Guru DKV SMK Bina Bangsa (**Swiss EdTech Minimalism**)
    5. `quiz.smkbinabangsa.biz.id` — Quiz Arena menyerupai Wayground (**Tactile Skeuomorphism**, 5 soal DKV playable!)
    6. `AETHER 01` — Awwwards Concept #01 (**WebGL2 Liquid Glass** lensa seret + fusi *metaball* + dial hardware skeuomorphic)
    7. `KINETIC '26` — Awwwards Concept #02 (**Neo-Brutalism** + generator tiket langsung)
  - **Pengalaman Kerja & Mengajar** + **Footer Kolaborasi** langsung ke `business@adrianmuthi.my.id`.

## Deploy ke Cloudflare Pages

1. Hubungkan repositori `lexyth-kun/adrianmuthi` (branch `main`) di **Cloudflare → Workers & Pages → Pages**.
2. Pengaturan build: **Framework preset**: `None`, **Build command**: *(kosongkan)*, **Build output directory**: `/` *(atau kosongkan)*.
3. Seluruh rute (`/`, `/castle`, `/profil`, `/showcase/*`, `/karya/*`) langsung aktif.

## Kontak & Kolaborasi

Email bisnis: [business@adrianmuthi.my.id](mailto:business@adrianmuthi.my.id)