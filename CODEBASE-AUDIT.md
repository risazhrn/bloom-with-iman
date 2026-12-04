# Codebase audit & refactor — v0.20.0

## Ringkasan kondisi versi sebelumnya

Versi yang ditinjau adalah `v0.19 — Home Dashboard Balance`.

1. **Tanggung jawab terlalu terkumpul.** `src/main.tsx` menampung autentikasi, pemuatan data, antrean sinkronisasi, perhitungan goal, navigasi, dan JSX seluruh halaman. Perubahan UI berpotensi mengganggu logika penyimpanan.
2. **Styling bertumpuk.** `style.css`, `productivity.css`, `home-refinement.css`, dan `home-balance.css` memiliki aturan yang saling mengoreksi. Sulit mengetahui aturan final untuk satu komponen.
3. **Pemisahan komponen belum konsisten.** Beberapa komponen sudah dipisah, tetapi halaman dan dialog Goals masih berada dalam file aplikasi yang besar.
4. **Ketergantungan migration progress terlalu ketat.** Pembacaan `goal_activity` digabung dengan pembacaan data inti. Jika migration progress belum tersedia, kegagalan tabel tersebut dapat menggagalkan pemuatan semua halaman.
5. **Penyimpanan demo belum memiliki versi skema.** Key localStorage lama dipakai tanpa migrasi eksplisit.
6. **Layout responsive memiliki banyak override.** Grid dashboard dan beberapa breakpoint tersebar di beberapa stylesheet, sehingga perbaikan satu ukuran layar berisiko memengaruhi ukuran lain.

## Perubahan pada v0.20.0

- Memecah halaman menjadi `HomePage`, `WorshipPage`, `JournalPage`, `CalendarPage`, `GoalsPage`, `SettingsPage`, dan `LoginPage`.
- Memindahkan autentikasi ke `features/auth/useAuth.ts`.
- Memindahkan data access, local demo storage, antrean perubahan, retry, dan Supabase sync ke `hooks/useBloomData.ts`.
- Memisahkan domain types, constants, date helpers, entry helpers, dan goal model.
- Memisahkan reusable layout dan UI components.
- Mengganti stylesheet bertumpuk dengan `styles/index.css` yang mengatur urutan tokens, base, layout, components, pages, dan responsive.
- Menyusun ulang dashboard Home menjadi grid 3 kolom desktop, 2 kolom tablet, dan 1 kolom mobile.
- Menambahkan bottom navigation mobile dengan safe-area padding.
- Memperbaiki ukuran grid salat, mood check-in, kalender, daftar goal, form, dan modal di layar kecil.
- Mempertahankan key localStorage lama melalui migrasi ke key `bloom-demo:v1:*`.
- Menangani tabel `goal_activity` yang belum dimigrasikan secara terpisah. Halaman ibadah dan jurnal tetap bisa dibuka, disertai pesan migration yang jelas.
- Mengandalkan trigger SQL yang sudah ada untuk membersihkan riwayat saat goal cloud dihapus; mode demo juga membersihkan riwayat lokal.
- Menambahkan test tanggal dan perhitungan goal.

## Struktur baru

```text
src/
├── App.tsx
├── main.tsx
├── components/
│   ├── layout/
│   └── ui/
├── features/
│   ├── auth/
│   ├── home/
│   ├── worship/
│   ├── journal/
│   ├── calendar/
│   ├── goals/
│   └── settings/
├── hooks/
├── lib/
├── styles/
└── types/
```

## Pemeriksaan yang berhasil

- 28 file TypeScript/TSX berhasil diproses oleh TypeScript transpiler tanpa syntax error.
- 7 stylesheet berhasil diparse oleh PostCSS.
- Semua import lokal dan referensi pixel asset yang diperiksa ditemukan.
- 9 unit tests lulus untuk navigasi tanggal, panjang bulan, dan perhitungan progress goal.

## Batas verifikasi

Build produksi Vite dan pengujian visual browser belum dapat dijalankan pada sesi ini karena dependency npm tidak berhasil diunduh/di-install (proses `npm install` timeout). Pemeriksaan di atas bukan pengganti `npm run build` pada lingkungan yang sudah memiliki dependency.

Belum dilakukan pengujian langsung terhadap project Supabase milik pengguna. Setelah dependency terpasang, verifikasi lanjutan yang disarankan:

1. Jalankan `npm install` dan `npm run build`.
2. Uji login Google dan redirect URL Supabase.
3. Uji simpan/edit/hapus progress goal pada dua browser/perangkat.
4. Uji saat offline, online kembali, dan saat ada perubahan yang masih antre.
5. Periksa layout pada lebar 320px, 375px, 768px, 1024px, dan desktop.
