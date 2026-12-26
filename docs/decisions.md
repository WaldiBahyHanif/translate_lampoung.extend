# Keputusan Teknis dan Catatan v1

Dokumen ini mencatat keputusan implementasi, hasil verifikasi kamus, pemeriksaan lisensi font, status Unicode, serta mitigasi privasi *fingerprinting*.

## 1. Verifikasi Kamus (`data/kamus.json`)

**Keputusan:**
- Kamus awal hanya memuat **15 entri** yang telah diperiksa langsung pada situs resmi **Kamus Bahasa Lampung** (`https://kamuslampung.kemendikdasmen.go.id`), yaitu: *air* (`wai`), *air minum* (`wai ngimun`), *rumah* (`lamban`), *tidur* (`pedem`), *pergi* (`lapah`), *berjalan* (`lapah`), *kamu* (`niku`), *besar* (`balak`), *baik* (`helau`), *bagus* (`helau`), *banyak* (`nayah`), *apa* (`api`), *siapa* (`sapa`), *maaf* (`tabik`), dan *salam hormat* (`tabik pun`).
- Entri yang sebelumnya sempat dicoba namun tidak ditemukan saat pencarian langsung di `kamuslampung.kemendikdasmen.go.id` (seperti *mangan*, *nginum*, *nyak*, *dipa*, *mahap*, ejaan *way*, serta frasa yang belum terverifikasi langsung) **telah dikeluarkan** dari `data/kamus.json`.
- Situs `kamuslampung.kemendikdasmen.go.id` tidak menampilkan label dialek (Dialek A / Dialek O) pada entri-entri tersebut; oleh karena itu kolom `catatan` hanya mencantumkan kelas kata dan arti persis sesuai kamus, tanpa mengarang pembagian dialek.
- Seluruh entri tetap memiliki `"needs_review": true` hingga diverifikasi langsung oleh penutur bahasa Lampung.

## 2. Lisensi Font Aksara Lampung

**Keputusan:**
- **Had Lampung** **tidak** disertakan karena varian gratisnya bersifat *Free for Personal Use* dan varian komersialnya berbayar, tanpa lisensi redistribusi terbuka standar.
- Ekstensi menggunakan **`aksara-Lampung-Unila-v4rev2.ttf`** (karya Meizano, Martinus, dkk — Universitas Lampung) dari repository `https://github.com/meizano/ketikAksaraLampung`.
- **Verifikasi lisensi:** File [extension/fonts/LICENSE-Apache-2.0.txt](../extension/fonts/LICENSE-Apache-2.0.txt) telah dicocokkan langsung (*exact match*) dengan file `LICENSE` di `https://github.com/meizano/ketikAksaraLampung/blob/master/LICENSE` (**Apache License 2.0**).
- **Catatan metadata internal TTF:** Tabel `name` di dalam file `.ttf` masih memuat teks bawaan FontCreator (`Typeface © (your company). 2016. All Rights Reserved`) dengan `Manufacturer: Meizano, Martinus, dkk`, sementara pemilik repository (`meizano`) menerbitkan repository beserta font tersebut di bawah lisensi Apache-2.0. Jika ekstensi akan dipublikasikan ke Chrome Web Store, disarankan tetap mengonfirmasi ulang kepada penulis (`meizano`) sebagai kehati-hatian ekstra.

## 3. Status Proposal Unicode Aksara Lampung

- Hingga saat ini, Aksara Lampung **belum resmi masuk ke dalam Unicode Standard**, sehingga font Unicode standar seperti *Noto Sans Lampung* belum tersedia.
- Nomor dokumen proposal Unicode yang telah diverifikasi langsung (HTTP 200 di `www.unicode.org`):
  - `L2/16-073` (`https://www.unicode.org/L2/L2016/16073-lampung.pdf`)
  - `L2/22-044` (`https://www.unicode.org/L2/L2022/22044-lampung.pdf`)
  - `L2/26-194` (`https://www.unicode.org/L2/L2026/26194-lampungic.pdf`)
- Karena font `aksara-Lampung-Unila-v4rev2.ttf` menggunakan pemetaan karakter ASCII (bukan Unicode), elemen aksara hanya ditampilkan jika pemuatan font via `new FontFace("AksaraLampungUnila", bytes)` berhasil, dan diberi `aria-hidden="true"` agar *screen reader* hanya membacakan padanan huruf Latin.

## 4. Penghapusan `web_accessible_resources` (Anti-Fingerprinting & Zero Network)

**Keputusan:** Menghapus seluruh blok `web_accessible_resources` dari `extension/manifest.json`.

**Alasan:**
- Mengekspos `data/kamus.json` atau file font melalui `web_accessible_resources` dengan `"matches": ["<all_urls>"]` memungkinkan situs web mana pun mendeteksi (*fingerprint*) bahwa ekstensi ini terpasang di browser pengguna.
- Sebagai gantinya, skrip `scripts/sync-extension.mjs` membundel:
  - `data/kamus.json` → `extension/kamus-data.js` (dimuat di *isolated world* content script sebelum `content.js`, tidak dapat diakses oleh JavaScript halaman web).
  - `extension/fonts/aksara-Lampung-Unila-v4rev2.ttf` → `extension/font-data.js` (dimuat langsung dari memori lokal lewat `new FontFace("AksaraLampungUnila", Uint8Array)`, tanpa `data:` URL dan tanpa `web_accessible_resources`).
- Dampaknya:
  1. Tidak ada file ekstensi yang diekspos ke situs web (`web_accessible_resources` dihapus sepenuhnya).
  2. Tab **Network** di DevTools mencatat **0 permintaan dari ekstensi** (baik eksternal, `chrome-extension://`, maupun `data:`).
  3. Ukuran bundel lokal tetap ringan (`kamus-data.js` ~3,45 KB, `font-data.js` ~79,56 KB, `content.js` ~8,5 KB, `tooltip.css` ~1,85 KB), dan decoding font (`atob` + `FontFace`) dilakukan secara *lazy* hanya saat pengguna pertama kali memblok 1–3 kata sehingga tidak memperlambat pemuatan halaman.
  4. Jika pemuatan font gagal di suatu lingkungan, `content.js` otomatis *fallback* ke padanan huruf Latin saja.

## 5. Keamanan, Privasi, dan Aksesibilitas

- `permissions` di `extension/manifest.json` tetap kosong (`[]`).
- Tidak ada panggilan jaringan, tidak ada AI runtime, tidak ada pengumpulan data.
- Tidak ada `eval` dan tidak ada `innerHTML` (seluruh DOM tooltip memakai `document.createElement` + `textContent`).
- Tooltip menggunakan `pointer-events: none`, `role="tooltip"`, dan `aria-live="polite"`.
- Tooltip hanya tampil untuk pilihan **1–3 kata** dan **maksimal 30 karakter**, serta hilang saat klik di luar, menekan `Esc`, `scroll`, atau `resize`.
