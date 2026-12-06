# Bloom with Iman · v0.22.0 — Little Garden Sanctuary

Aplikasi jurnal spiritual personal dengan nuansa pastel-pixel. Versi ini merapikan arsitektur React, memisahkan halaman berdasarkan fitur, menyatukan design system, dan memperbaiki layout untuk desktop, tablet, serta ponsel.

Little Garden Sanctuary: perbaikan layout, aset pixel, toast penyimpanan/penghapusan dan modal konfirmasi delete. Lihat [CHANGELOG-v0.22.0.md](CHANGELOG-v0.22.0.md) untuk perubahan, batasan dan checklist QA. Redesign sebelumnya: Cozy Pixel. Lihat [CHANGELOG-v0.21.0.md](CHANGELOG-v0.21.0.md) untuk perubahan dan batasan pengujian. Riwayat versi sebelumnya ada di [CHANGELOG-v0.20.1.md](CHANGELOG-v0.20.1.md).

## Teknologi

- React 19 + TypeScript
- Vite 6
- Tailwind CSS 4 (Vite plugin) + CSS design system
- Supabase Auth + PostgreSQL untuk sinkronisasi antarperangkat
- Lucide React dan pixel assets lokal

## Menjalankan aplikasi

Gunakan Node.js 22.12+ (lihat `.nvmrc`).

```bash
npm ci
npm run dev
```

Jika variabel Supabase belum diisi, aplikasi berjalan dalam **mode demo lokal**. Data demo hanya tersimpan di browser/perangkat yang sedang digunakan.

## Mengaktifkan sinkronisasi Supabase

1. Buat project Supabase.
2. Salin `.env.example` menjadi `.env.local`.
3. Isi URL dan anon key dari project Supabase.
4. Jalankan SQL migration sesuai kondisi project:
   - Project baru: jalankan `supabase/001_phase1.sql`, lalu `supabase/002_consistency.sql`, kemudian `supabase/003_goal_activity.sql`.
   - Project lama yang sudah memiliki tabel `daily_entries` dan `monthly_goals`: jalankan `supabase/002_consistency.sql` jika fungsi patch belum tersedia, lalu `supabase/003_goal_activity.sql`.
5. Aktifkan Google provider pada Supabase Authentication dan masukkan URL aplikasi ke daftar redirect URL.
6. Jalankan ulang aplikasi.

`003_goal_activity.sql` diperlukan untuk menyimpan riwayat progress manual pada fitur Goals. Jika migration ini belum dijalankan, halaman lain tetap dapat digunakan dan aplikasi akan menampilkan pemberitahuan pada bagian atas.

## Struktur source code

```text
src/
├── App.tsx
├── main.tsx
├── components/
│   ├── layout/                # App shell, sidebar, page intro, date controls
│   └── ui/                    # Pixel assets dan ikon reusable
├── features/
│   ├── auth/                  # Login Google dan session
│   ├── home/                  # Dashboard utama
│   ├── worship/               # Salat, kebiasaan, puasa, menstrual mode
│   ├── journal/               # Mood check-in dan jurnal harian
│   ├── calendar/              # Kalender dan catatan per tanggal
│   ├── goals/                 # Target, progress, riwayat, editor
│   └── settings/              # Akun, privasi, sinkronisasi
├── hooks/
│   └── useBloomData.ts        # Load, local demo storage, sync queue
├── lib/                       # Supabase client, date helpers, constants, domain helpers
├── styles/                    # Tokens, base, layout, components, pages, responsive
└── types/                     # Domain types

public/pixel/                  # Aset pixel art yang digunakan aplikasi
supabase/                      # SQL migrations dan RLS
 tests/                        # Unit tests untuk perhitungan Goals
```

## Fitur yang dipertahankan

- Dashboard harian dengan ringkasan salat, kebiasaan, goal, jurnal singkat, dan kalender mini.
- Tracker lima salat, kebiasaan harian, status puasa, serta menstrual mode.
- Jurnal dengan mood check-in, rasa syukur, refleksi, doa, pelajaran, dan niat esok hari.
- Kalender aktivitas per tanggal.
- Monthly Goals: target manual atau otomatis, pencatatan progress, riwayat, edit, filter, dan hapus.
- Sinkronisasi Supabase dengan antrean perubahan lokal, retry, serta peringatan sebelum meninggalkan halaman ketika ada perubahan yang belum tersinkron.

## Perintah

```bash
npm run dev       # Development server
npm run build     # TypeScript check + production build
npm run preview   # Preview hasil build
npm test          # Unit tests (Node.js 22 dengan type stripping)
```

## Catatan

- Jangan pernah memasukkan Supabase `service_role` key ke frontend. Gunakan anon/public key dan RLS.
- Data demo tidak tersinkron antarperangkat.
- Setelah deploy ke Vercel, tambahkan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` pada Environment Variables lalu redeploy.
