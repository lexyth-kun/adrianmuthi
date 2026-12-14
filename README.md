# Portofolio Adrian Ali Muthi

Situs statis ini memakai HTML, CSS, modul JavaScript, dan font lokal. Cloudflare Pages menyajikan isi repositori secara langsung. Pilih preset **None**, kosongkan perintah build, dan gunakan direktori keluaran `/`.

Untuk melihatnya di komputer sendiri, jalankan `python3 -m http.server 8000` dari direktori utama lalu buka [gerbang](http://localhost:8000/). Gunakan HTTP agar peramban bisa memuat modul dan katalog JSON.

## Navigasi

| Rute | Isi |
| --- | --- |
| `/` | Gerbang kastil, lambang 3D, awan, gagak, dan lampu menara |
| `/castle` | Empat kartu, tombol jeda animasi, dan suara latar |
| `/castle#web` | Lima website dengan pilihan layar 1440 dan 390 piksel |
| `/castle#sosmed` | Reels, desain feed, dan tampilan per brand |
| `/castle#tentang` dan `/profil.html` | Pengalaman, pendidikan, perangkat, dan CV |
| `/castle#kolaborasi` | Kontak, salin pesan, dan tautan ke aplikasi email |
| `/karya/<slug>.html` | Halaman tujuh brand awal |

Tekan Esc untuk menutup karya atau kembali ke ringkasan. Gunakan tombol panah kiri dan kanan untuk berpindah di antara karya yang lolos filter.

## Memperbarui karya

Semua daftar karya dibaca dari [data/portfolio.json](data/portfolio.json). Jumlah karya, filter, urutan galeri, dan tautan antarklien mengikuti isi `brands`. Gunakan nama berkas unik karena aset disimpan lama di cache peramban.

1. **Reel baru.** Simpan MP4 dan poster WebP di `assets/work/reels/`. Tambahkan satu objek ke `reels` milik brand yang sesuai. Isi `src`, `poster`, dan `note`. Gunakan poster vertikal 9∶16 dan tuliskan satu keputusan kreatif yang terlihat di video.
2. **Desain baru.** Simpan WebP di `assets/work/`. Tambahkan satu objek ke `feeds` dengan `src`, ukuran asli `width` dan `height` dalam piksel, serta `note`. Catatan juga dipakai sebagai teks alternatif. Gambar lebar mendapat satu baris penuh di galeri.
3. **Brand baru.** Salin satu objek di `brands`, beri `slug` unik dengan huruf kecil tanpa spasi, lalu isi `name`, `category`, `handle` tanpa @, `scope`, dan `description`. Hapus properti `page` dari salinan. Isi `feeds` dan `reels` atau gunakan `[]` jika belum ada karya di kategori itu. Tautan otomatis memakai `/karya/?brand=<slug>`. Tidak perlu membuat atau mengubah HTML.

Contoh entri yang sudah dipakai oleh Lenos Skin di `reels` dan `feeds`.

```json
{
  "src": "/assets/work/reels/lenos-reel-1.mp4",
  "poster": "/assets/work/reels/lenos-reel-1.webp",
  "note": "Ilustrasi jerawat sebagai tokoh utama membuka percakapan tentang masalah kulit."
}
```

```json
{
  "src": "/assets/work/lenos-1.webp",
  "width": 1062,
  "height": 1336,
  "note": "Harga promo Juli disusun sejajar dengan nama perawatan di sisi kiri potret."
}
```

Periksa sintaks dengan `python3 -m json.tool data/portfolio.json > /dev/null`. Buka galeri, pilih brand, dan uji tampilan penuh sebelum menerbitkan perubahan.

## Memperbarui website

Setiap objek `websites` memiliki `slug`, `name`, `url`, `category`, `description`, `tags`, `desktop`, `mobile`, dan `embedMode`. Tautan lama `/showcase/<slug>.html` membuka `/castle?site=<slug>#web`.

- Mode `live` memuat satu iframe ketika website dipilih. AMC dan CILPA memakai mode ini. Tombol **Lihat gambar** membuka tangkapan lokal. Situs juga beralih ke gambar saat koneksi terputus atau pemuatan melebihi 15 detik.
- Mode `preview-with-live-opt` menampilkan tangkapan halaman dan tautan ke website asli. DKV, Zaelzo, dan RuangKuis memakai mode ini karena membatasi iframe lintas domain. Setelah pemilik domain mengizinkan penyematan dari `https://adrianmuthi.my.id` dan pengujian berhasil, cukup ubah `embedMode` menjadi `live`. Peristiwa `load` iframe sendiri tidak bisa memastikan bahwa peramban mengizinkan penyematan.
- Ambil ulang tangkapan dari URL produksi dengan Playwright pada 1440 × 900 dan 390 × 844, skala piksel 1. Tunggu font dan animasi pembuka selesai. Simpan WebP ke `assets/previews/` dan perbarui jalur `desktop` dan `mobile`. Untuk gambar yang bisa digulir, `scroll.desktop` dan `scroll.mobile` masing-masing berisi `[jalurWebP, tinggiPiksel]`. Pada situs animasi, ambil bagian yang sudah muncul saat digulir. Pratinjau Zaelzo menggabungkan dua cuplikan halaman asli.

## Kontak

Formulir menyusun subjek dan isi pesan untuk aplikasi email pengunjung. Pengunjung memilih sendiri kapan mengirim. Jika akses papan klip ditolak, teks tersedia untuk disalin secara manual. Alamat bisnis Adrian adalah [business@adrianmuthi.my.id](mailto:business@adrianmuthi.my.id).
