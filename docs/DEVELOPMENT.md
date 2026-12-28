# Pengembangan

## Perintah

| Perintah | Guna |
| --- | --- |
| `npm install` | Pasang dependensi |
| `npm run dev` | Server pengembangan |
| `npm run build` | Cek tipe lalu build produksi ke `dist/` |
| `npm run preview` | Sajikan hasil build, termasuk Service Worker |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript tanpa keluaran |
| `npm test` | Tes unit dan integrasi (Vitest, jsdom, fake-indexeddb) |
| `npm run test:e2e` | Build, lalu tes ujung ke ujung di Google Chrome yang terpasang, ukuran ponsel dan desktop |

Butuh Node 22.22 atau lebih baru.

## Kebiasaan kerja

- Tes ditulis sebelum kode untuk `utils`, `services`, dan `db`.
- Komponen tidak menyentuh database. Tambahkan fungsi di `services`, lalu hook di `hooks`.
- Teks antarmuka berbahasa Indonesia. Nama kode berbahasa Inggris.
- Tanggal kalender selalu string `YYYY-MM-DD` dari `src/utils/date.ts`. Jangan memakai `toISOString()` untuk tanggal kalender, karena hasilnya UTC.

## Rencana implementasi

| Tahap | Isi | Selesai bila |
| --- | --- | --- |
| 1. Inspeksi dan rencana | Empat dokumen ini | Keputusan tercatat |
| 2. Fondasi | Vite, TypeScript, Tailwind, router, token, elemen UI, Dexie, PWA | Lint, tipe, tes skema, dan build lolos |
| 3. Fitur inti | Onboarding, Beranda, Perjalanan, Kebiasaan, detail hari | Data bertahan setelah muat ulang |
| 4. Pengembangan diri | Jurnal, P.A.U.S.E, Personal Code, asesmen | CRUD dan validasi teruji |
| 5. Analitik dan data | Grafik, ekspor, impor, pengaturan, reset | Impor gagal tidak merusak data |
| 6. QA dan rilis | Tes offline, instalasi, tampilan ponsel, README | Semua kriteria penerimaan punya bukti |

## Kondisi yang paling mungkin menggigit

Tiap butir punya tes.

1. Aplikasi terbuka melewati tengah malam: hari ini harus berganti sendiri.
2. Kebiasaan diarsipkan lalu dipulihkan: runtunan dan riwayat lama tidak berubah.
3. Tab ditutup saat jurnal sedang ditulis: teks terakhir harus tersimpan.
4. Berkas cadangan rusak atau dari aplikasi lain: data lama tidak tersentuh.
5. Tanggal mulai di masa depan, atau program sudah lewat 12 minggu: Beranda dan Perjalanan tetap masuk akal.
6. Browser membatalkan tulisan saat tab ditutup: salinannya dipulihkan saat aplikasi dibuka lagi.
7. Browser memutus skrip utama: halaman mencoba sekali lagi, lalu menjelaskan.
8. Versi baru terbit saat jurnal sedang ditulis: tidak ada teks yang hilang.
9. Browser memblokir penyimpanan: ada penjelasan, bukan layar yang memuat selamanya.
10. `index.html` dibuka dengan klik dua kali: pesannya memberi cara yang benar dan tidak menyalahkan internet.
11. Ada situs lain di domain yang sama: identitas aplikasi dan klik pengingat tidak tertukar.

## Tes yang diminta spesifikasi

| Butir | Tes |
| --- | --- |
| Penyelesaian kebiasaan, penolakan log ganda | `habitService.test.ts`, `migrations.test.ts` |
| Progres harian, runtunan | `habitStats.test.ts` |
| Validasi asesmen, rata-rata skor | `assessmentService.test.ts`, `assessmentStats.test.ts` |
| Progres perjalanan | `journeyStats.test.ts`, `journeyService.test.ts` |
| Ekspor JSON, validasi impor | `backupService.test.ts` |
| Migrasi database | `migrations.test.ts` |
| Pemasangan daring, buka lagi tanpa jaringan | `e2e/offline.spec.ts` |
| Data bertahan setelah muat ulang | `e2e/core.spec.ts`, `e2e/journal.spec.ts` |
| Tampilan ponsel | Semua tes `e2e/` jalan dua kali, sebagai Pixel 7 dan sebagai desktop. `e2e/offline.spec.ts` memeriksa 15 alamat di lebar 320 sampai 1440 piksel |
| Keadaan kosong, masukan salah | `e2e/analytics.spec.ts`, `e2e/journal.spec.ts`, `e2e/core.spec.ts` |
| Impor dan ekspor | `e2e/backup.spec.ts` |

## Bukti kriteria penerimaan

Hasil terakhir, 28 Desember 2026: 197 tes unit dan 94 tes browser lolos. Tipe, lint, dan build bersih. Semua tombol, tautan, dan kolom juga diklik satu per satu di dua tema, ukuran ponsel dan desktop: 438 langkah tanpa satu pun gagal. Rinciannya di [QA.md](QA.md).

| Kriteria | Bukti |
| --- | --- |
| Enam menu utama berfungsi | `offline.spec.ts` membuka semua halaman. Tiap menu punya tes alurnya sendiri |
| Onboarding menyiapkan aplikasi | `core.spec.ts` "onboarding asks for a name", `onboardingService.test.ts` |
| 12 minggu punya isi nyata | `onboardingService.test.ts` "gives every week full content and both kinds of tasks" |
| 7 kebiasaan bawaan | `onboardingService.test.ts`, `core.spec.ts` "ticking habits" |
| Riwayat kebiasaan bertahan | `core.spec.ts` "survives a reload", "past days can be filled in later" |
| Jurnal: buat, baca, ubah, hapus | `journal.spec.ts`, `journalService.test.ts` |
| Panduan P.A.U.S.E | `journal.spec.ts` "walks through five steps and keeps the notes" |
| Asesmen mingguan | `journal.spec.ts` "needs all seven scores and never replaces an earlier one" |
| Analitik memakai data asli | `analytics.spec.ts` "starts empty and then shows only what was recorded", `analytics.test.ts` |
| Ekspor dan impor | `backup.spec.ts`, `backupService.test.ts` |
| Bisa dipasang | `offline.spec.ts` "is installable": Chrome tidak melaporkan satu pun halangan. Pemasangan di ponsel sungguhan belum dicoba |
| Fitur inti jalan tanpa jaringan | `offline.spec.ts`, termasuk saat kunjungan pertama |
| Data bertahan setelah muat ulang | `core.spec.ts`, `journal.spec.ts` "is not lost" |
| Tata letak ponsel dan desktop | `offline.spec.ts` "every page fits the screen", di kedua tema |
| Tidak ada galat TypeScript atau build | `npm run typecheck`, `npm run lint`, `npm run build` |
| README lengkap | [README.md](../README.md) |
