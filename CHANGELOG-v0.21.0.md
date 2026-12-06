# v0.21.0 — Cozy Pixel UI

Baseline: v0.20.1. Implementasi source code berdasarkan mockup Home dan Settings.

## Perubahan
- Tema bersama: warna blush/cream/rose/plum, sudut pixel dekoratif, outline dan shadow, kontrol dan modal. Gaya baru ada di `src/styles/cozy-pixel.css`, diimpor setelah stylesheet responsif.
- Sidebar: divider hati, ilustrasi taman dari aset lokal, active/hover state. Bottom navigation tetap pada ponsel; ornamen disembunyikan pada viewport kecil/pendek.
- Home: dekorasi masjid di header, banner motivasi dengan awan dan ilustrasi lama, tiga stat card, CTA sejajar, kartu worship/journal/calendar dan goals. Kalender mini menampilkan jumlah baris sesuai bulan.
- Dashboard: tiga kolom >=1340px, dua kolom 1025–1339px, satu kolom <=1024px. Goals lebar penuh pada desktop besar. Semua data dan aksi tetap dinamis.
- Settings: welcome banner ringkas dengan copy baru, profil, privacy dan cloud sync, tombol sinkronisasi utama dan logout sekunder untuk mengurangi salah klik; copy demo sesuai mode lokal.
- Modal: tampilan baru tanpa mengubah native dialog, penanganan fokus, Escape, backdrop dan body scroll lock.
- Menggunakan kembali ilustrasi yang tersedia. Tiga SVG dekoratif kecil ditambah; ilustrasi `v17/prayer-rug.png` dihapus karena tidak lagi digunakan setelah ikon worship diganti.
- Tidak ada perubahan skema database, autentikasi, storage key, dan kontrak data. Tidak menggunakan nama, tanggal, atau isi jurnal statis dari mockup.

## Verifikasi
- TypeScript `tsc --noEmit` lulus dengan dependensi dari baseline.
- `npm test`: 14/14 lulus, termasuk referensi aset.
- Parser CSS: tidak ada kesalahan sintaks yang terdeteksi pada stylesheet baru.
- `npm ci` di lingkungan ini gagal; build Vite tidak dapat diselesaikan karena paket native Rollup Linux tidak tersedia pada dependensi baseline. Lockfile tetap menyertakan paket platform Linux dan Windows.
- Chromium dapat dibuka, tetapi navigasi ke server lokal diblokir (`ERR_BLOCKED_BY_ADMINISTRATOR`), sehingga hasil visual/responsif/hover/modal belum terverifikasi secara langsung. Pengujian cloud Supabase juga belum dilakukan.
- Mockup merupakan referensi desain, bukan jaminan kesamaan piksel. Perbedaan: ilustrasi yang tersedia dipakai kembali, banner Settings dibuat lebih ringkas dengan teks, logout dibuat sebagai aksi sekunder, dekorasi dikurangi pada layar kecil.

## Menjalankan
Ekstrak, gunakan Node.js 22.12+, salin `.env.local` dari project sebelumnya bila menggunakan cloud, lalu `npm ci`, `npm run dev`. Jalankan `npm test` dan `npm run build` sebelum deploy. Tidak ada migrasi database baru. ZIP tidak menyertakan node_modules, dist, .git, maupun `.env.local`.
