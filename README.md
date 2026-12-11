# Adrian Muthi — Interactive Castle Portfolio

Portofolio interaktif Adrian Ali Muthi dengan estetika kastil monokrom bergaya sinematik:

- **Gerbang (`/`)**: Satu layar penuh terkunci (*non-scrollable*) dengan kursor hover responsif bergaya spring/velocity squash, lambang 3D *extruded bevel* dengan sapuan cahaya mengikuti arah kursor, 5 gagak terbang yang dapat diklik hingga jatuh ke jurang, 4 awan bertiup yang dapat diklik hingga menghilang, serta 14 jendela menara kastil yang bisa dinyalakan dan dimatikan.
- **Kastil (`/castle`)**: Pengalaman *scroll-driven* menggunakan GSAP 3.13 + ScrollTrigger — membuka pintu katedral 3D ke lorong gelap kastil di mana setiap guliran menyalakan lilin dan menyingkap satu per satu dari 7 karya portofolio klien, diikuti ruang pengalaman kerja, hingga footer ajakan kolaborasi ke `business@adrianmuthi.my.id`.
- **Profil & Studi Kasus (`/profil.html`, `/karya/*.html`)**: Halaman ringkasan profesional yang siap cetak (A4) beserta 7 studi kasus proyek lengkap dengan lightbox dan reel video.

## Menjalankan Secara Lokal

```bash
python3 -m http.server 3000
```

Buka `http://localhost:3000` untuk Gerbang dan `http://localhost:3000/castle` untuk halaman Kastil.

## Deploy ke Cloudflare Pages

1. Di dashboard **Cloudflare → Workers & Pages**, pilih **Create → Pages → Connect to Git**.
2. Pilih repositori `lexyth-kun/adrianmuthi` dan branch `main`.
3. Pengaturan build:
   - **Framework preset**: `None`
   - **Build command**: *(kosongkan)*
   - **Build output directory**: `/` *(atau kosongkan — seluruh file website berada di akar repositori)*
4. Klik **Save and Deploy**. Cloudflare Pages otomatis melayani `/` (`index.html`), `/castle` (`castle/index.html`), `/profil` (`profil.html`), dan `/karya/*`.
5. Tambahkan custom domain `adrianmuthi.my.id` di tab **Custom domains**.

## Struktur Berkas

| Berkas / Folder        | Fungsi                                                                     |
| ---------------------- | -------------------------------------------------------------------------- |
| `index.html`           | Halaman gerbang 1 layar penuh tanpa scroll                                 |
| `castle/index.html`    | Halaman `/castle` scroll-driven GSAP dengan lilin menyala & 7 portofolio   |
| `profil.html`          | Halaman profil ringkas & cetak PDF                                         |
| `karya/*.html`         | 7 halaman studi kasus proyek klien                                         |
| `css/`                 | `base.css`, `cursor.css`, `gate.css`, `castle.css`                         |
| `js/`                  | `cursor.js`, `sound.js`, `logo3d.js`, `gate.js`, `castle.js`, `main.js`    |
| `assets/`              | Ilustrasi kastil, logo, 7 portofolio, font lokal, dan GSAP 3.13 lokal      |
| `_headers`             | Header cache untuk Cloudflare Pages                                        |

## Kontak & Kolaborasi

Email bisnis: [business@adrianmuthi.my.id](mailto:business@adrianmuthi.my.id)