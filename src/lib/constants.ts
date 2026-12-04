import type { PageName } from '../types';

export const PRAYERS = ['Subuh', 'Zuhur', 'Asar', 'Magrib', 'Isya'] as const;
export const PRAYER_ASSETS = ['subuh', 'zuhur', 'asar', 'magrib', 'isya'] as const;

export const HABITS = [
  'Duha',
  'Tahajud',
  'Witir',
  'Zikir pagi',
  'Zikir petang',
  'Tilawah',
  'Sedekah',
  'Istigfar & selawat',
] as const;

export const JOURNAL_FIELDS = [
  {
    key: 'gratitude',
    title: 'Alhamdulillah for…',
    placeholder: 'Tulis hal yang kamu syukuri hari ini',
    helper: 'Syukur kecil juga berarti besar di sisi Allah.',
    asset: 'new-sprout.svg',
  },
  {
    key: 'reflection',
    title: 'My spiritual reflection',
    placeholder: 'Bagaimana perjalanan ibadahmu hari ini?',
    helper: 'Tuliskan dengan jujur, lembut, dan tanpa menghakimi diri sendiri.',
    asset: 'ref-book.webp',
  },
  {
    key: 'prayer',
    title: 'Dear Allah…',
    placeholder: 'Curahan hati dan doa',
    helper: 'Boleh singkat, boleh panjang, yang penting tulus.',
    asset: 'ref-moon.webp',
  },
  {
    key: 'lesson',
    title: 'A lesson from today',
    placeholder: 'Pelajaran yang kamu dapat hari ini',
    helper: 'Satu pelajaran kecil bisa menjadi bekal yang indah.',
    asset: 'new-flower.svg',
  },
  {
    key: 'intention',
    title: 'Tomorrow, I’ll try to…',
    placeholder: 'Niat baik untuk esok hari',
    helper: 'Fokus pada satu langkah kecil yang realistis.',
    asset: 'new-sprout.svg',
  },
] as const;

export const MOODS = [
  '🥰 Bahagia',
  '😌 Tenang',
  '🤍 Bersyukur',
  '😔 Sedih',
  '😣 Cemas',
  '😴 Lelah',
] as const;

export const REMINDERS = [
  {
    title: 'Pelan-pelan juga tidak apa-apa',
    body: 'Istiqamah dibangun dari langkah kecil yang diulang dengan tulus.',
  },
  {
    title: 'Tak perlu sempurna untuk kembali',
    body: 'Hari ini tetap kesempatan yang baik untuk memulai lagi.',
  },
  {
    title: 'Ibadahmu adalah perjalanan',
    body: 'Bukan kompetisi, bukan angka semata, tetapi ruang bertumbuh.',
  },
];

export const NAV_ITEMS: { name: PageName; icon: string; label: string }[] = [
  { name: 'Home', icon: 'home', label: 'Today' },
  { name: 'Calendar', icon: 'calendar', label: 'Moments' },
  { name: 'Worship', icon: 'heart', label: 'Acts' },
  { name: 'Journal', icon: 'journal', label: 'Reflections' },
  { name: 'Goals', icon: 'target', label: 'Intentions' },
  { name: 'Settings', icon: 'settings', label: 'Space' },
];

export const FASTING_OPTIONS = [
  // Puasa Wajib
  'Ramadan',
  'Qada',
  'Nazar',
  'Kafarat',

  // Puasa Sunnah
  'Senin',
  'Kamis',
  'Senin-Kamis',
  'Ayyamul Bidh',
  'Syawal',
  'Arafah',
  'Tarwiyah',
  'Asyura',
  "Tasu'a",
  'Rajab',
  'Sya’ban',
  'Daud',
  'Awal Zulhijah',

  // Kondisi khusus
  'Berhalangan',
  'Tidak puasa',
] as const;

export const GOAL_UNITS = ['halaman', 'hari', 'kali', 'menit', 'ayat', 'Juz'] as const;
