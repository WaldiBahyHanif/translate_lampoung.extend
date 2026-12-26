# Aksara Lampung Tooltip

Ekstensi Chrome (Manifest V3) untuk menampilkan tooltip padanan kata bahasa Lampung (huruf Latin dan Aksara Lampung) saat pengguna memblok 1 sampai 3 kata (maksimal 30 karakter) di halaman web.

![Demo Aksara Lampung Tooltip di Wikipedia](docs/demo-wikipedia.png)

## Status Proyek

- **Kamus awal (15 entri) masih menunggu verifikasi penutur bahasa Lampung.** Seluruh entri di `data/kamus.json` dirujuk langsung dari [Kamus Bahasa Lampung](https://kamuslampung.kemendikdasmen.go.id) (Kantor Bahasa Provinsi Lampung, Kemendikdasmen) dan ditandai `"needs_review": true` (menampilkan lencana **perlu dicek** di tooltip).
- **Distribusi v1 menggunakan *Load unpacked*.** Publikasi ke Chrome Web Store sengaja ditunda sampai entri kamus diverifikasi oleh penutur bahasa Lampung.

## Cara Memuat Ekstensi (Load unpacked)

1. Buka Chrome dan kunjungi `chrome://extensions`.
2. Aktifkan **Developer mode** (tombol di kanan atas).
3. Klik **Load unpacked**.
4. Pilih folder `extension/` di dalam repositori ini.

## Cara Menggunakan

- Blok 1 sampai 3 kata (maksimal 30 karakter) di halaman web mana saja.
- Jika kata ada di kamus (misalnya *air*, *air minum*, *rumah*, *besar*, *baik*, *banyak*, *maaf*), tooltip menampilkan kata asli, padanan bahasa Lampung dalam huruf Latin, aksara Lampung, catatan dari kamus, serta penanda **perlu dicek** jika `needs_review` bernilai `true`.
- Jika kata belum ada di kamus, tooltip menampilkan `"Belum ada padanan"`.
- Klik di luar pilihan atau tekan tombol **Esc** untuk menutup tooltip.

## Memperbarui Kamus

1. Edit `data/kamus.json` sesuai aturan di `docs/spec.md` dan `data/README.md`.
2. Jalankan perintah berikut untuk membundel ulang data lokal ke dalam folder `extension/`:
   ```bash
   node scripts/sync-extension.mjs
   ```
3. Klik **Reload** pada ekstensi di `chrome://extensions`.

## Ukuran Bundel & Privasi

- **Izin minimal:** `permissions: []` dan **tanpa `web_accessible_resources`** (mencegah situs web mendeteksi/*fingerprint* ekstensi).
- **Nol panggilan jaringan:** tidak ada API eksternal, tidak ada AI runtime, tidak ada pengumpulan data, dan 0 permintaan dari ekstensi di DevTools tab Network.
- **Ukuran bundel lokal:** `kamus-data.js` (~3,5 KB), `font-data.js` (~79,6 KB), `content.js` (~8,5 KB), `tooltip.css` (~1,9 KB). Decoding font dan pemuatan `FontFace` dilakukan secara *lazy* hanya ketika pengguna pertama kali memblok 1–3 kata, sehingga tidak membebani pemuatan awal halaman web.

## Atribusi & Lisensi Font

- Font aksara Lampung yang dibundel adalah **`aksara-Lampung-Unila-v4rev2.ttf`** karya **Meizano, Martinus, dkk (Universitas Lampung)** dari repositori [meizano/ketikAksaraLampung](https://github.com/meizano/ketikAksaraLampung), dirilis di bawah **Apache License 2.0** (salinan lisensi tersedia di `extension/fonts/LICENSE-Apache-2.0.txt`).
- **Catatan kehati-hatian:** Metadata internal di dalam berkas `.ttf` masih menyimpan teks bawaan FontCreator (`Typeface © (your company). 2016. All Rights Reserved`). Sebelum publikasi ke Chrome Web Store, konfirmasi tertulis dari pemilik repositori disarankan untuk memastikan keselarasan lisensi.

Lihat [docs/decisions.md](docs/decisions.md) untuk rincian keputusan teknis, verifikasi kamus, dan status dokumen proposal Unicode.
