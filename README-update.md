# Update v0.20.0 — Codebase Refactor

- Memecah halaman Home, Worship, Journal, Calendar, Goals, Settings, dan Login ke folder fitur masing-masing.
- Memindahkan proses auth ke `useAuth` dan pengelolaan data/sinkronisasi ke `useBloomData`.
- Memisahkan tipe domain, konstanta, helper tanggal, helper ibadah, dan model goal.
- Menyatukan styling menjadi tokens, base, layout, components, pages, dan responsive.
- Menata ulang grid dashboard Home dan breakpoint untuk tablet/ponsel.
- Menangani tabel `goal_activity` yang belum dimigrasikan tanpa memblokir halaman lainnya.
- Menjaga penghapusan riwayat aktivitas goal tetap konsisten saat target dihapus.
- Menambahkan script unit test untuk perhitungan goal.
