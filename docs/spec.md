# Spesifikasi: Ekstensi Chrome "Aksara Lampung Tooltip"

## Tujuan
Saat pengunjung memblok (highlight) satu sampai tiga kata di halaman web, muncul tooltip kecil berisi padanan kata dalam bahasa Lampung, ditulis dalam aksara Lampung bila font tersedia.

## Keputusan
| Hal | Keputusan |
|---|---|
| Cakupan | Hanya teks yang diblok, maksimal 3 kata dan 30 karakter |
| Sumber terjemahan | Kamus lokal `data/kamus.json` yang disusun dan diverifikasi sendiri |
| Runtime | Tidak ada panggilan jaringan, tidak ada AI, tidak ada layanan pihak ketiga |
| Privasi | Ekstensi tidak mengumpulkan atau mengirim data apa pun |
| Distribusi v1 | Load unpacked (gratis). Publikasi Chrome Web Store ditunda |
| Font aksara | Had Lampung, hanya jika lisensinya mengizinkan. Jika tidak, tampilkan latin saja |
| Platform | Chrome desktop, Manifest V3, JavaScript biasa tanpa framework |

## Perilaku
1. Pengguna memblok teks di halaman.
2. Jika teks berisi 1 sampai 3 kata dan 30 karakter atau kurang, ekstensi mencari entri dengan `id_word` yang sama (tanpa huruf besar-kecil).
3. Jika ditemukan, tooltip menampilkan:
   - kata asli,
   - padanan bahasa Lampung dalam latin,
   - padanan dalam aksara (jika font tersedia),
   - catatan, dan penanda "perlu dicek" jika `needs_review` bernilai true.
4. Jika tidak ditemukan, tooltip menampilkan "Belum ada padanan".
5. Tooltip hilang saat klik di luar atau tekan Esc.

## Format kamus (`data/kamus.json`)
Setiap entri:
```json
{
  "id_word": "air",
  "lampung_latin": "isi isi nama dalam latin (contoh, belum diverifikasi)",
  "aksara": "",
  "catatan": "",
  "sumber": "nama sumber atau 'disusun sendiri'",
  "needs_review": true
}
```

Aturan kamus:
- Semua entri baru diberi `needs_review: true` sampai diverifikasi penutur bahasa Lampung.
- Setiap entri wajib punya `sumber`. Jangan menulis padanan tanpa sumber.
- Dilarang menyalin data dari Google Translate atau layanan berbayar.
- Jangan menambah padanan yang belum yakin. Lebih baik entri sedikit tetapi benar.

## Keamanan dan izin browser
- Izin minimal di `manifest.json`: `activeTab` atau `scripting`. Jangan minta izin `<all_urls>` kalau tidak perlu.
- Tidak ada `eval`, tidak ada `innerHTML` dengan teks dari halaman.
- Tooltip tidak boleh mengganggu klik di halaman.

## Aksesibilitas
- Tooltip punya `role="tooltip"` atau `aria-live="polite"`.
- Teks latin selalu tampil, aksara hanya tambahan.

## Pengujian
- Load unpacked di `chrome://extensions`, lalu uji di minimal 5 halaman berbeda.
- Uji: highlight 1 kata, 3 kata, lebih dari 3 kata, kata yang tidak ada, dan tombol Esc.
- Pastikan tidak ada permintaan jaringan dari ekstensi (cek di DevTools, tab Network).

## Di luar cakupan v1
- Terjemahan kalimat panjang.
- Terjemahan lewat AI.
- Publikasi Chrome Web Store (dibahas setelah v1 stabil).
