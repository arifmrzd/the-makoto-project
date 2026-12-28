# THE MAKOTO PROJECT

Aplikasi pengembangan diri 12 minggu untuk satu orang: kebiasaan harian, jurnal, latihan P.A.U.S.E, asesmen mingguan, dan analitik. Setelah kunjungan pertama, aplikasi jalan tanpa internet. Semua data tinggal di perangkatmu. Tidak ada akun, server, atau pelacak.

**Buka aplikasinya: https://arifmrzd.github.io/the-makoto-project/**

> Quiet mind. Strong will. Meaningful life.

Sikap yang dilatih terinspirasi dari ketenangan, kemandirian, dan empati Makoto Yuki di Persona 3. Ini proyek pribadi. Tidak terkait dengan Atlus atau SEGA, dan tidak memakai gambar, musik, atau teks dari gimnya.

## Menjalankan di komputer

Butuh [Node.js](https://nodejs.org) 22.22 atau lebih baru.

```powershell
npm install
```

```powershell
npm run build
```

```powershell
npm run preview
```

Buka http://localhost:4173. Setelah terbuka sekali, terminal boleh ditutup. Aplikasi tetap bisa dibuka di alamat itu, tanpa server dan tanpa internet. Supaya punya ikon sendiri, [pasang ke perangkat](#memasang-ke-perangkat).

- **Kapan internet dipakai:** saat `npm install`, saat pertama kali membuka alamat hosting, dan saat mengambil versi baru. Selain itu tidak pernah.
- **`index.html` tidak bisa dibuka dengan klik dua kali.** Browser melarang aplikasi jalan langsung dari berkas. Ini bukan soal internet.
- **Alamat `localhost:4173` juga dipakai proyek Vite lain.** Untuk pemakaian harian, pakai https://arifmrzd.github.io/the-makoto-project/.

Untuk mengubah kode, pakai mode pengembangan di http://localhost:5173. Pemasangan dan mode offline tidak aktif di sana.

```powershell
npm run dev
```

## Memakai aplikasi

Pertama kali dibuka, aplikasi menanyakan nama panggilan, moto, dan tanggal mulai. Tujuh kebiasaan awal dan isi 12 minggu langsung disiapkan.

| Menu | Isi |
| --- | --- |
| Beranda | Progres hari ini, daftar kebiasaan, fokus harian, runtunan, minggu yang sedang jalan |
| Perjalanan | 4 fase dan 12 minggu: tujuan, panduan, tugas, tanda berhasil, refleksi |
| Kebiasaan | Tambah, ubah, arsipkan, pulihkan, dan isi hari yang terlewat lewat kalender |
| Jurnal | Tulis, cari, saring menurut suasana hati, tag, dan tanggal. Tersimpan sendiri saat kamu mengetik |
| Analitik | Asesmen mingguan 7 dimensi dan grafik dari data yang kamu catat |
| Profil | Personal Code, P.A.U.S.E, pengaturan, data dan cadangan |

Satu hari dihitung berhasil kalau minimal 70% kebiasaan aktif selesai. Ambang ini bisa diubah di Profil > Pengaturan.

Asesmen adalah refleksi pribadi, bukan diagnosis. Kalau perasaanmu berat dan berlangsung lama, bicaralah dengan orang yang kamu percaya atau tenaga profesional.

### Memasang ke perangkat

Buka https://arifmrzd.github.io/the-makoto-project/ di perangkatnya, lalu:

- **Android, Chrome:** menu titik tiga, lalu Tambahkan ke layar utama atau Instal aplikasi.
- **Komputer, Chrome atau Edge:** ikon pasang di ujung kanan bilah alamat.
- **iPhone, Safari:** tombol Bagikan, lalu Tambahkan ke Layar Utama. Belum pernah dites.

## Cadangan

**Data hanya ada di browser yang kamu pakai.** Data itu hilang kalau kamu membersihkan data situs, menghapus browser, atau memakai mode privat. Browser juga boleh menghapusnya saat ruang perangkat habis. Tidak ada server, jadi tidak ada yang bisa mengembalikannya selain berkas cadanganmu. Buat cadangan seminggu sekali.

Semua ini ada di Profil > Data dan cadangan:

- **Membuat cadangan:** tekan Unduh cadangan. Berkas `makoto-cadangan-<tanggal>.json` berisi semua data, termasuk isi jurnal, dan tidak dikunci. Simpan di tempat yang hanya bisa kamu buka, sebaiknya di luar perangkat ini.
- **Memulihkan:** pilih berkasnya, periksa pratinjaunya, lalu setujui. Pemulihan **mengganti** semua data di perangkat itu, tidak menggabungkan. Berkas yang rusak atau dari aplikasi lain ditolak, dan data lama tidak tersentuh.
- **Pindah perangkat atau pindah alamat situs:** buat cadangan di tempat lama, pulihkan di tempat baru.
- **Mulai dari awal:** menghapus semuanya setelah kamu mengetik HAPUS.

## Menerbitkan

Setiap push ke cabang `main` menjalankan tes unit, membangun aplikasi, lalu menerbitkannya ke GitHub Pages. Kalau tes atau build gagal, versi lama tetap tayang. Prosesnya ada di [.github/workflows/deploy.yml](.github/workflows/deploy.yml).

Mau pakai hosting lain? Jalankan `npm run build`, lalu unggah isi folder `dist/` ke hosting statis mana pun.

- **HTTPS wajib.** Tanpa HTTPS, browser menolak pemasangan dan mode offline. Pengecualiannya hanya `localhost`.
- **Subfolder boleh.** Contohnya `https://nama.github.io/makoto/`. Tidak perlu aturan pengalihan alamat.
- **Jangan simpan `index.html` dan `sw.js` lama-lama di cache server.** Berkas di `assets/` boleh, karena namanya berubah tiap kali isinya berubah.
- **Data menempel pada alamat.** Ganti domain berarti mulai kosong. Minta cadangan dibuat dulu di alamat lama.
- **Satu domain, satu tempat penyimpanan.** Semua situs di `nama.github.io` berbagi penyimpanan browser. Membersihkan data situs untuk satu situs menghapus semuanya, dan kode di situs lain di domain itu bisa membaca jurnal ini. Jangan pasang skrip pihak ketiga di sana, atau pakai domain sendiri.
- **Pembaruan:** terbitkan build baru. Saat aplikasi dibuka lagi, muncul pesan "Versi baru sudah siap". Versi lama tetap jalan sampai kamu menekan Muat ulang, jadi tulisan tidak terpotong.

Hasil build sudah dites di server statis lokal, di akar dan di subfolder. Belum dites di penyedia hosting tertentu.

## Batas versi ini

- Pengingat hanya muncul selama aplikasi terbuka atau masih hidup di latar. Notifikasi terjadwal butuh server, dan aplikasi ini tidak punya.
- Data tidak tersinkron antar perangkat.
- Semua tes dijalankan di Chrome, dengan ukuran layar ponsel, tablet, dan desktop. Safari dan Firefox belum dites.

## Untuk pengembang

| Dokumen | Isi |
| --- | --- |
| [docs/PRD.md](docs/PRD.md) | Ruang lingkup dan aturan produk |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Lapisan kode, rute, dan alasan tiap keputusan |
| [docs/DATABASE.md](docs/DATABASE.md) | Tabel, migrasi, format cadangan |
| [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) | Perintah, tes, dan bukti kriteria penerimaan |
| [docs/QA.md](docs/QA.md) | Laporan uji rilis dan catatan klik tiap kontrol |
