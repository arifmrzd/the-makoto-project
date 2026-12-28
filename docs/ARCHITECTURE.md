# Arsitektur

Aplikasi satu halaman (SPA) statis. Tidak ada server. Semua data ada di IndexedDB perangkat.

## Lapisan

```
pages, components   tampilan, tanpa akses database
      |
hooks               langganan data (useLiveQuery) dan perilaku UI
      |
services            validasi Zod, transaksi, aturan tulis
      |
db                  skema Dexie, koneksi, data awal

utils               fungsi murni: tanggal, runtunan, progres, filter
constants           konten 12 minggu, kebiasaan, prinsip, P.A.U.S.E
types               skema Zod dan interface tiap entitas
stores              Zustand: toast, bilah samping, filter jurnal
```

Arah impor hanya ke bawah. ESLint menolak impor `dexie` dan `@/db` dari `app`, `pages`, `components`, `hooks`, dan `stores`.

## Folder

```
src/
  app/          router, kerangka halaman, penjaga onboarding
  components/   ui/ untuk elemen dasar, sisanya per fitur
  pages/        satu berkas per rute
  db/ services/ hooks/ stores/ types/ utils/ constants/ styles/
```

Tes berada di samping kode (`*.test.ts`). Tes ujung ke ujung ada di `e2e/`.

## Alur data

1. Komponen memanggil service, misalnya `setHabitCompletion(habitId, date, true)`.
2. Service memvalidasi masukan dan menulis dalam transaksi.
3. Dexie memberi tahu `useLiveQuery`. Semua tampilan yang memakai data itu ikut segar, termasuk tab lain.
4. Angka turunan (persen, runtunan, rata-rata) selalu dihitung dari baris asli oleh `utils`. Tidak ada angka turunan yang disimpan.

Kontrol yang langsung menyimpan memakai `useShownValue`: pilihan berubah seketika, lalu kembali ke nilai tersimpan kalau penyimpanan gagal.

## Rute

Router memakai hash (`/#/journey`).

| Rute | Halaman |
| --- | --- |
| `/onboarding` | Onboarding |
| `/` | Beranda |
| `/journey`, `/journey/week/:number` | Perjalanan, detail minggu |
| `/habits`, `/habits/day/:date`, `/habits/:habitId` | Kebiasaan, detail hari, detail kebiasaan |
| `/journal`, `/journal/:journalId`, `/journal/:journalId/edit` | Jurnal, detail, penyunting |
| `/journal/new` | Membuat id baru, lalu pindah ke penyunting |
| `/analytics`, `/analytics/assessment` | Analitik, asesmen mingguan |
| `/profile` | Profil |
| `/profile/code`, `/profile/pause` | Personal Code, P.A.U.S.E |
| `/profile/settings`, `/profile/data` | Pengaturan, data dan cadangan |
| `*` | Tidak ditemukan |

Kerangka aplikasi memuat profil dan pengaturan sekali. Tanpa onboarding yang selesai, semua rute dialihkan ke `/onboarding`.

Router membaca pengaturan sebelum halaman mana pun tampil. Alasannya: `liveQuery` milik Dexie diam saja kalau database tidak bisa dibuka, dan layar akan memuat selamanya. Pembacaan biasa melaporkan galatnya, jadi `ErrorPage` muncul.

## Simpan otomatis

`useAutosave` menyimpan 600 ms setelah ketikan terakhir. Ia juga menyimpan saat penyunting ditutup, tab disembunyikan, dan halaman pergi.

Halaman yang pergi butuh perlakuan khusus. Chrome membatalkan semua tulisan IndexedDB yang belum selesai saat itu, jadi teks terakhir bisa hilang. Karena itu `putSafely` (`src/db/database.ts`) bekerja begini:

1. Salin baris ke `localStorage`, yang ditulis seketika, dengan kunci `makoto-unsaved/<tabel>/<id>`.
2. Tulis ke IndexedDB. Setelah selesai, hapus salinannya.
3. Kalau salinan masih ada saat aplikasi dibuka lagi, masukkan ke database, kecuali baris di sana lebih baru.

Salinan hanya hidup sebentar dan tetap di perangkat yang sama.

## PWA

- `vite-plugin-pwa` membuat manifest dan Service Worker (Workbox `generateSW`).
- Semua aset hasil build masuk precache, termasuk potongan kode yang dimuat belakangan. Setelah kunjungan pertama, seluruh fitur jalan tanpa jaringan.
- Navigasi apa pun jatuh ke `index.html` dari cache.
- Data pengguna tidak pernah masuk cache Service Worker.
- **Pembaruan.** Versi baru diunduh lalu menunggu. `UpdatePrompt` menawarkan "Muat ulang". Setelah disetujui, Service Worker baru mengambil alih dan halaman dimuat ulang. Sebelum itu versi lama tetap jalan.
- **Skrip utama yang terputus.** Chrome sesekali memutus skrip yang sedang dikirim Service Worker, dan layar tetap kosong. Skrip kecil di `index.html` memuat ulang satu kali. Kalau gagal lagi, muncul pesan dan tombol. Uji beban: 7 dari 9.782 muatan terputus, semuanya pulih sendiri.
- **`index.html` dibuka dengan klik dua kali.** Modul JavaScript tidak jalan dari `file://`. Skrip yang sama mengenalinya dan memberi cara yang benar. Versi `file://` sengaja tidak dibuat, karena datanya akan terpisah dari aplikasi yang terpasang.

## Keputusan teknis

| Keputusan | Alasan |
| --- | --- |
| Hash router dan `base: './'` | Hosting statis apa pun bisa dipakai, termasuk subfolder GitHub Pages, tanpa aturan rewrite. Muat ulang di halaman dalam tidak pernah 404 |
| TypeScript 6.0, bukan 7.1 | `typescript-eslint` 8 baru mendukung TypeScript di bawah 6.1 |
| Tipe diturunkan dari skema Zod | Satu definisi untuk validasi dan tipe, tidak bisa berbeda |
| Periode aktif per kebiasaan | Arsip dan pemulihan tidak mengubah persentase hari yang sudah lewat |
| Log menyimpan `completed: false`, bukan dihapus | Membedakan hari yang dicatat nol dari hari tanpa catatan |
| Catatan P.A.U.S.E menjadi jurnal | Pencarian, kalender, dan cadangan langsung berlaku tanpa tabel tambahan |
| Filter jurnal disimpan di memori, bukan di URL | Kata pencarian dan suasana hati tidak masuk riwayat browser |
| GitHub Pages lewat GitHub Actions | Gratis, HTTPS, dan tidak butuh akun lain. Push ke `main` menjalankan tes, build, lalu terbit |
| Manifest tanpa `id` | Di subfolder, `./` dibaca sebagai akar domain, jadi aplikasi bisa tertukar dengan PWA lain di sana. Tanpa `id`, identitasnya `start_url` |
| Service Worker mode `prompt` | Pembaruan tidak memuat ulang halaman saat pengguna sedang menulis |
| `clientsClaim: true` | Tanpa ini, kunjungan pertama baru siap offline setelah dimuat ulang |
| Halaman Analitik dimuat terpisah | Recharts sepertiga dari seluruh kode dan hanya dipakai di sana |
| Peringatan Vite "chunk di atas 500 kB" dibiarkan | Berkas itu diunduh sekali, lalu selalu dibaca dari perangkat |
| Tema dicerminkan ke `localStorage` | IndexedDB asinkron. Tanpa cermin, layar berkedip saat dibuka |
| Pengingat hanya saat aplikasi hidup | Notifikasi terjadwal butuh server push, dan V1 tanpa backend |
| Toast juga dipasang di dalam dialog | Pesan di luar dialog modal menjadi redup, tidak bisa ditekan, dan tidak dibacakan pembaca layar |
| Font dibundel (subset Latin) | Tidak ada permintaan jaringan ke pihak ketiga |

## Desain

Pembacaan: aplikasi latihan harian pribadi untuk satu orang, dalam bahasa visual almanak malam. ENERGY 1, RHYTHM 2, MOTION 1.

Motifnya fase bulan, dan motif itu membawa data. Bagian terang bulan sama persis dengan porsi yang selesai. Bulan terisi dari bawah karena di dekat khatulistiwa sabit muda memang tampak telentang. Cincin putus-putus berarti tidak ada catatan, cakram gelap berarti nol.

| Pilihan | Alasan |
| --- | --- |
| Malam sebagai tema bawaan | Identitas produk, dan refleksi dilakukan sebelum tidur. Tema siang tetap ada untuk dipakai di luar ruangan |
| Biru `#8BA9D6` hanya untuk aksi dan fokus | Satu aksen, supaya hal yang bisa ditekan langsung terlihat |
| Bulan besar di Beranda tanpa kartu | Satu titik fokus per layar. Kartu dipakai untuk hal pendukung |
| Jarak antarbagian lebih lebar daripada jarak dalam bagian | Kelompok terbaca dari ruang kosong, tanpa garis tambahan |
| Kartu datar tanpa bayangan | Beda warna permukaan sudah cukup memisahkan. Bayangan hanya untuk dialog, toast, dan pesan pembaruan yang memang melayang |
| Radius 16px kartu, 10px kontrol | Wadah dan kontrol dapat dibedakan dari bentuknya |
| Space Grotesk, Inter, Geist Mono | Ditetapkan spesifikasi. Mono hanya untuk angka |
| Ikon Lucide | Ditetapkan spesifikasi. Dipakai di navigasi dan tombol aksi, tidak sebagai hiasan kartu |
| Tata letak bento di Beranda | Ditetapkan spesifikasi. Ukuran kartu mengikuti seberapa sering isinya dipakai |
| Grafik memakai warna bulan (`--moon-lit`, `--moon-past`) | Satu bahasa dengan Beranda dan kalender: terang berarti selesai. Asesmen pembanding digambar lebih redup, dan bedanya diuji untuk buta warna di kedua tema |
| Kartu dimensi memakai container query | Lebarnya berubah saat bilah samping dilipat, bukan hanya karena lebar layar |
| Satu gerak: bulan di Beranda tumbuh ke nilainya dalam 0,9 detik | Mata langsung tertuju ke hasil hari ini, lalu layar diam. Semua gerak mati kalau perangkat meminta gerak dikurangi |

Token warna (tema malam dan siang) ada di `src/styles/index.css`. Semua pasangan teks lolos WCAG AA di kedua tema.
