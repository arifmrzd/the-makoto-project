# Laporan uji rilis

28 Desember 2026. Google Chrome 159, Windows 11, Node 26.15.

## Hasil

| Pemeriksaan | Hasil |
| --- | --- |
| Tes unit dan integrasi, `npm test` | 197 lolos, 0 gagal |
| Tes browser, `npm run test:e2e` | 96 lolos, 0 gagal, ukuran ponsel dan desktop |
| TypeScript, ESLint, build | Tanpa galat. Satu peringatan ukuran berkas, alasannya di [ARCHITECTURE.md](ARCHITECTURE.md#keputusan-teknis) |
| Klik semua kontrol | 438 langkah di alamat terbitan, 0 gagal, 0 pesan konsol |
| Aksesibilitas | 18 halaman, dua tema, dua lebar. 20 catatan sisa sudah diperiksa dan aman: 12 grup bawaan browser atau Recharts tanpa nama, 8 ikon kalender yang memakai cincin fokus milik browser |
| Halangan pemasangan menurut Chrome | Tidak ada |

## Tanpa server dan tanpa internet

1. Aplikasi dibuka sekali dari server lokal.
2. Server dimatikan, jaringan diputus, Chrome ditutup.
3. Chrome dibuka lagi. Onboarding, centang kebiasaan, jurnal, minggu, analitik, asesmen, P.A.U.S.E, dan data semuanya jalan.
4. Chrome ditutup dan dibuka sekali lagi. Centang dan jurnal masih ada.

Tidak ada pesan galat. Selama 15 halaman dibuka dan dipakai, aplikasi hanya menghubungi alamatnya sendiri. Tidak ada tautan ke luar.

## Alamat terbitan

https://arifmrzd.github.io/the-makoto-project/

- Chrome tidak melaporkan halangan pemasangan. Aplikasi dikenali lewat alamatnya sendiri, tidak tertukar dengan situs lain di domain itu.
- Dibuka sekali dengan ukuran ponsel, lalu internet diputus dan browser ditutup. Setelah dibuka lagi, onboarding, kebiasaan, jurnal, dan semua halaman jalan, dan data bertahan.
- Isi berkasnya sama dengan build lokal yang dites.

## Belum diuji

- Safari dan Firefox.
- Pemasangan di ponsel sungguhan.

## Catatan klik

Dijalankan empat kali: tema Malam dan Siang, ukuran ponsel (109 langkah) dan desktop (110 langkah). Semuanya berhasil.

### Onboarding

| Yang dilakukan | Yang terjadi |
| --- | --- |
| Lihat programnya | empat fase tampil |
| Kembali | langkah pertama |
| Siapkan program saya | formulir, Kembali, lalu daftar fase |
| Kirim kosong | "Nama wajib diisi" |
| Nama, moto, tanggal, Mulai program | Beranda |

### Menu

| Yang dilakukan | Yang terjadi |
| --- | --- |
| Menu Perjalanan | Perjalanan |
| Menu Kebiasaan | Kebiasaan |
| Menu Jurnal | Jurnal |
| Menu Analitik | Analitik |
| Menu Profil | Profil |
| Menu Beranda | Selamat malam, Arif |
| Lewati ke isi halaman | fokus pindah ke isi |
| Ciutkan menu (desktop saja) | hanya ikon, menu tetap jalan, lalu lebar lagi |

### Beranda

| Yang dilakukan | Yang terjadi |
| --- | --- |
| Bulan hari ke-1 | Senin, 4 Januari 2027 |
| Bulan hari ke-3 | Rabu, 6 Januari 2027 |
| Bulan hari ke-7 | Minggu, 10 Januari 2027 |
| Hari yang belum tiba | centang mati, fokus boleh ditulis |
| Tujuh kebiasaan dicentang satu per satu | persen naik sampai 100% |
| Satu centang dilepas | 86% |
| Fokus hari ini | Tersimpan, bertahan setelah muat ulang |
| Kelola | Kebiasaan |
| Buka minggu 1 | Memberi nama pada emosi |
| Tulis refleksi hari ini | Refleksi harian |
| Jalani P.A.U.S.E | P.A.U.S.E |
| Isi asesmen mingguan | Asesmen mingguan |
| Buka detail hari ini | Rabu, 6 Januari 2027 |
| Jurnal terakhir | jurnal itu |

### Perjalanan

| Yang dilakukan | Yang terjadi |
| --- | --- |
| 12 minggu dibuka satu per satu, tautan kembali jalan | jalan |
| Minggu 1, semua tugas dicentang | langkah bertambah |
| Minggu 1, Tandai minggu selesai | pesan, tombol pesan ditutup |
| Minggu 1, Buka lagi | bisa ditutup lagi |
| Minggu 1, refleksi | Tersimpan, bertahan setelah muat ulang |
| Minggu 1, Minggu 2 | maju, saran minggu 1, lalu kembali |
| Minggu 2, tombol Minggu 1 | mundur |

### Kebiasaan

| Yang dilakukan | Yang terjadi |
| --- | --- |
| Tambah kebiasaan | dialog, Escape menutup, fokus kembali |
| Dialog Batal | tertutup |
| Nama kosong | pesan, lalu tersimpan |
| Delapan centang bisa dilepas dan dipasang | jalan |
| Kalender bulan sebelumnya dan berikutnya | jalan |
| Tanggal di kalender | detail hari |
| Tautan riwayat | detail kebiasaan |
| Detail kebiasaan, Ubah | nama baru |
| Detail kebiasaan, kalender mundur dan maju, tanggal | detail hari |
| Detail kebiasaan, Arsipkan lalu Batal | tetap aktif |
| Detail kebiasaan, Arsipkan | pesan, Aktifkan lagi, lalu aktif |
| Daftar arsip dibuka, nama | detail, Aktifkan lagi, lalu kembali ke daftar hari ini |

### Detail hari

| Yang dilakukan | Yang terjadi |
| --- | --- |
| Sebelumnya dan Berikutnya | jalan |
| Centang kebiasaan hari lampau | "1 dari 7" |
| Tugas minggu dicentang | jalan |
| Fokus dan catatan | Tersimpan, bertahan |
| Tulis refleksi untuk tanggal ini | penyunting bertanggal sama |
| Tautan jurnal | jurnal itu |

### Jurnal

| Yang dilakukan | Yang terjadi |
| --- | --- |
| Tulis refleksi harian | enam pertanyaan |
| Tulis bebas | penyunting, tanggal depan ditolak |
| Penyunting, delapan pilihan suasana hati | jalan |
| Penyunting, judul, isi, tag, status simpan, Selesai | terbaca |
| Baca jurnal, Ubah | penyunting berisi teks |
| Cari | 1 dari 2, Hapus saringan, lalu semua |
| Tidak ada yang cocok | penjelasan |
| Buka saringan | suasana hati, tag, dari, sampai |
| Kalender dibuka | tanggal menyaring, bulan pindah, ditutup |
| Daftar | jurnal, Hapus lalu Batal, lalu tetap ada |
| Baca jurnal, Hapus jurnal | hilang dari daftar |

### Analitik dan asesmen

| Yang dilakukan | Yang terjadi |
| --- | --- |
| Analitik kosong, Isi asesmen | formulir, kembali, lalu Analitik |
| Asesmen, kirim kosong | tujuh pesan, fokus ke yang pertama |
| Asesmen, tujuh dimensi x lima skor bisa dipilih | jalan |
| Asesmen, refleksi dan Simpan | Analitik |
| Asesmen kedua | perbandingan muncul |
| Asesmen, riwayat dibuka | refleksi terbaca |
| Analitik, pilih asesmen lain, pembanding, tanpa pembanding | jalan |
| Analitik, tiga rentang | jalan |
| Analitik, delapan pilihan skor | judul grafik ikut |
| Analitik, Buka perjalanan | Perjalanan |

### Profil

| Yang dilakukan | Yang terjadi |
| --- | --- |
| Ubah profil: nama kosong | pesan, simpan, lalu nama baru |
| Dialog Batal | tertutup |
| Personal Code | halaman, kembali, lalu Profil |
| P.A.U.S.E | halaman, kembali, lalu Profil |
| Pengaturan | halaman, kembali, lalu Profil |
| Data dan cadangan | halaman, kembali, lalu Profil |

### P.A.U.S.E

| Yang dilakukan | Yang terjadi |
| --- | --- |
| Lima huruf | langkahnya |
| Contoh situasi | teks contoh berganti |
| Tulis, Lanjut empat kali, Sebelumnya | tulisan masih ada |
| Selesai dan baca catatan | jurnal, lalu Catatan sebelumnya, lalu jurnal |
| P.A.U.S.E tanpa tulisan, Ulangi dari awal | langkah pertama |

### Pengaturan

| Yang dilakukan | Yang terjadi |
| --- | --- |
| Tema Ikuti perangkat | tampilan gelap |
| Tema Siang | tampilan terang |
| Tema Malam | tampilan gelap |
| Ambang 50% | minimal 4 selesai |
| Ambang 60% | minimal 5 selesai |
| Ambang 80% | minimal 6 selesai |
| Ambang 100% | minimal 7 selesai |
| Ambang 70% | minimal 5 selesai |
| Pengingat dicentang | jam muncul, jam baru bertahan setelah muat ulang |
| Jam dikosongkan | pesan |
| Pengingat dimatikan | jam hilang |
| Tautan kembali | Profil |

### Data dan cadangan

| Yang dilakukan | Yang terjadi |
| --- | --- |
| Data, Unduh cadangan | berkas berisi 10 tabel, waktu tercatat |
| Data, berkas salah | alasan, tidak ada yang berubah |
| Data, berkas benar | tabel perbandingan, Batal, lalu hilang |
| Data, Unduh data sekarang | berkas |
| Data, Ganti semua data: Batal | tetap, Ya, lalu pesan pulih |
| Data, Minta penyimpanan permanen | jawaban browser tampil |
| Data, Hapus semua data: Batal, kata salah | pesan |
| Data, ketik HAPUS | onboarding, tidak ada sisa |

### Keadaan khusus

| Yang dilakukan | Yang terjadi |
| --- | --- |
| Halaman tak dikenal, Kembali ke Beranda | jalan |
| Skrip utama hilang | penjelasan, Muat ulang, lalu aplikasi terbuka |
| Penyimpanan diblokir | penjelasan, Rincian teknis terbuka, Muat ulang memuat ulang |
| Versi baru, Nanti | pesan hilang, aplikasi tetap jalan |
| Versi baru, Muat ulang | halaman dimuat ulang |

## Gerbang antislop

Kartu bento, ikon Lucide, dan tiga huruf itu biasanya ditandai antislop. Ketiganya diminta spesifikasi, jadi dipertahankan.

### Wajib

| Aturan | Hasil | Bukti |
| --- | --- | --- |
| R-02 tanda pisah panjang | Lulus | Tidak ada di 157 berkas (`src`, `e2e`, `docs`, `public`, README, `index.html`) |
| R-03 ponsel | Lulus | 15 alamat di lebar 320, 360, 430, 768, 1024, dan 1440 piksel, dua tema: tidak ada geser samping. 508 kontrol diukur di lebar 360 dan 1280, semuanya minimal 44 piksel |
| R-17 angka | Lulus | Semua dihitung dari catatan. Tanpa catatan, yang tampil penjelasan, bukan nol |
| R-18 testimoni | Lulus | Tidak ada |
| R-23 aset | Lulus | Ikon aplikasi diminta spesifikasi bagian 9. Bentuk bulannya dirancang untuk proyek ini dan boleh diganti, berkasnya di `public/` |
| R-24 menu | Lulus | Enam menu, semuanya membuka halaman nyata |
| R-25 kontras | Lulus | 18 halaman, dua tema, dua lebar: tidak ada teks di bawah batas. Paling rendah 3,46, yaitu huruf P.A.U.S.E berukuran 48 dan 72 piksel, batasnya 3 |
| R-26 kontrol mati | Lulus | Tidak ada. Lihat catatan klik |
| R-27 keadaan | Lulus | Kosong, memuat, dan galat ada di semua halaman data. Penyimpanan diblokir dan skrip hilang juga dijelaskan |
| R-28 FAQ | Lulus | Tidak ada |
| R-32 papan ketik | Lulus | Tab dijalankan di semua halaman dan cincin fokus selalu terlihat. Escape menutup dialog, lalu fokus kembali ke tombol asal |
| R-33 skrip penambal | Lulus | Tidak ada. Tampilan ditulis langsung di `src/` |
| R-34 tema | Lulus | Malam dan Siang sama-sama diklik, diukur kontrasnya, dan dilihat |
| R-35 dijalankan dan diklik | Lulus | 438 langkah di build terakhir, 0 gagal, 0 pesan konsol |
| R-36 klaim | Lulus | Tidak ada klaim keamanan, kepatuhan, atau kecepatan |
| R-37 arah desain | Lulus | Dari spesifikasi bagian 5. Pembacaannya ada di [ARCHITECTURE.md](ARCHITECTURE.md#desain) |
| R-38 isi nyata | Lulus | 12 minggu ditulis penuh. Tidak ada TODO atau teks contoh |
| R-39 semantik | Lulus | Nama kontrol, label, urutan judul, id, kursor, dan bahasa diperiksa di semua halaman. Gerak mati kalau perangkat memintanya |
| R-40 media | Lulus | Tidak ada gambar, video, iframe, atau skrip pihak ketiga. Kecepatan tidak diukur, jadi tidak diklaim |

### Teknik yang butuh alasan

| Aturan | Hasil | Bukti |
| --- | --- | --- |
| R-01 gradien | Lulus | Tidak ada |
| R-04 ikon | Lulus | Lucide diminta spesifikasi bagian 4. Dipakai di menu dan tombol aksi, tidak sebagai hiasan kartu |
| R-06 huruf | Lulus | Tiga huruf ditetapkan spesifikasi bagian 5. Mono hanya untuk angka. Tidak ada label kapital berjarak lebar |
| R-07 pola latar | Lulus | Tidak ada |
| R-08 panah | Lulus | Satu, di tautan kembali, dan artinya memang kembali |
| R-09 lencana | Lulus | Tidak ada |
| R-10 kaca | Lulus | Tidak ada efek blur |
| R-12 bayangan | Lulus | Hanya pada yang melayang: dialog, toast, pesan pembaruan, keterangan grafik |
| R-13 pendar | Lulus | Tidak ada |
| R-14 kartu | Lulus | Ukuran kartu Beranda mengikuti seberapa sering isinya dipakai |
| R-19 gerak | Lulus | Satu gerak: bulan di Beranda tumbuh ke nilainya dalam 0,9 detik. Grafik tidak bergerak |
| R-22 ilustrasi | Lulus | Tidak ada. Bulan adalah data |

### Hidup, bukan sekadar bersih

| Aturan | Hasil | Bukti |
| --- | --- | --- |
| Dial | Lulus | ENERGY 1, RHYTHM 2, MOTION 1, ditulis sebelum membangun |
| Sesuai dial | Lulus | Tenang, susunan tiap halaman mengikuti isinya, satu gerak |
| Titik fokus | Lulus | Beranda: bulan besar. Halaman lain: judul, lalu isi utamanya |
| Ruang kosong | Lulus | Jarak antarbagian lebih lebar daripada jarak di dalam bagian |
| Aksen | Lulus | Satu biru untuk aksi dan fokus |
| Motif | Lulus | Fase bulan, porsi terangnya sama dengan porsi yang selesai |
| Pembacaan desain | Lulus | Almanak malam untuk latihan harian satu orang |

### Pengerjaan dan konsistensi

| Aturan | Hasil | Bukti |
| --- | --- | --- |
| C-1 niat | Lulus | Tiap keputusan besar punya alasan tertulis di ARCHITECTURE.md |
| C-2 fungsi | Lulus | Semua kontrol bekerja |
| C-3 isi | Lulus | Tidak ada bagian yang hanya mengisi templat |
| C-4 ketahanan | Lulus | Dites kosong, penuh, galat, offline, dua tema, enam lebar, tanpa tetikus |
| C-5 bukti | Lulus | Tidak ada angka atau klaim karangan |
| R-05 tata letak | Lulus | Kartu bento diminta spesifikasi bagian 5 dan hanya dipakai di Beranda. Halaman lain berupa daftar, kalender, formulir, dan bacaan |
| R-11 radius | Lulus | 16 piksel untuk kartu, 10 piksel untuk kontrol |
| R-15 tombol | Lulus | Menyebut aksinya, misalnya "Siapkan program saya" dan "Unduh cadangan" |
| R-16 kata jualan | Lulus | Tidak ada |
| R-20 identitas | Lulus | Bulan telentang khas langit khatulistiwa, dan isinya data pengguna |
| R-21 tema gelap | Lulus | Bawaan malam karena identitas produk dan refleksi sebelum tidur. Siang dan Ikuti perangkat tersedia |
| R-29 warna | Lulus | Biru malam, perak, satu aksen biru, ditambah merah untuk hapus dan galat |
| R-30 tiruan | Lulus | Tidak meniru produk lain |
| R-31 alasan | Lulus | Tertulis di ARCHITECTURE.md bagian Desain |
