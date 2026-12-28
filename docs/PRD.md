# PRD: THE MAKOTO PROJECT

Dokumen ini merangkum spesifikasi produk dan mencatat aturan yang belum diputuskan di sana.

## Tujuan

Aplikasi pengembangan diri pribadi, 12 minggu, untuk satu orang di satu perangkat. Moto: "Quiet mind. Strong will. Meaningful life."

Sikap yang dilatih terinspirasi dari kualitas tenang, mandiri, dan empatik yang lekat pada Makoto Yuki (Persona 3). Aplikasi tidak mengajak pengguna meniru tokoh fiksi, menekan emosi, atau menarik diri dari orang lain. Semua teks harus lolos aturan itu.

## Pengguna

Satu orang, tanpa akun, bahasa Indonesia. Dipakai sebentar tiap pagi dan malam, paling sering dari ponsel Android.

## Ruang lingkup V1

| Modul | Isi |
| --- | --- |
| Onboarding | Tujuan, penjelasan program, nama, moto, tanggal mulai, inisialisasi data |
| Beranda | Sapaan, tanggal, fase, minggu, progres harian, checklist, runtunan, fokus, progres minggu, jurnal terakhir, aksi cepat |
| Perjalanan | 4 fase, 12 minggu berisi konten penuh, tugas, kriteria, refleksi |
| Kebiasaan | 7 bawaan, kebiasaan buatan sendiri, arsip, riwayat, kalender, runtunan |
| Jurnal | Buat, baca, ubah, hapus, suasana hati, tag, filter tanggal, cari, kalender, template refleksi, simpan otomatis |
| P.A.U.S.E | Panduan 5 langkah, contoh, pertanyaan, catatan pengalaman |
| Personal Code | 10 prinsip |
| Asesmen | 7 dimensi, skala 1 sampai 5, riwayat |
| Analitik | Radar, tren, kebiasaan, runtunan, ringkasan, perbandingan, progres perjalanan |
| Profil, Pengaturan, Data | Identitas, tema, ambang, pengingat, ekspor, impor, reset |

Di luar V1: akun, backend, sinkronisasi awan, banyak pengguna.

## Aturan yang diputuskan

1. **Tanggal.** Semua hitungan harian memakai tanggal kalender lokal perangkat, format `YYYY-MM-DD`.
2. **Kebiasaan aktif.** Tiap kebiasaan menyimpan periode aktifnya. Kebiasaan dihitung pada sebuah tanggal hanya jika tanggal itu masuk salah satu periode. Mengarsipkan atau menambah kebiasaan tidak mengubah hari yang sudah lewat. Tujuh kebiasaan bawaan aktif sejak hari onboarding, atau sejak tanggal mulai bila tanggal itu lebih awal. Kebiasaan yang diarsipkan tetap dihitung hari ini bila sudah terlanjur selesai.
3. **Hari berhasil.** `selesai x 100 >= ambang x jumlah kebiasaan aktif`. Ambang bawaan 70, pilihannya 50, 60, 70, 80, dan 100. Mengubah ambang menghitung ulang semua hari, dan pengaturan memberi tahu hal ini.
4. **Runtunan.** Jumlah hari berhasil berturut-turut. Hari ini menambah runtunan bila sudah berhasil, tetapi tidak memutusnya sebelum hari berakhir. Hari tanpa kebiasaan aktif dilewati. Runtunan terpanjang tidak pernah hilang karena satu hari terlewat.
5. **Data kosong bukan nol.** Hari atau minggu tanpa catatan ditampilkan sebagai "tidak ada catatan", bukan 0%. Begitu sebuah rentang punya catatan, hari lampau yang kosong di dalamnya dihitung tidak selesai, dan jumlah hari yang tercatat ikut ditampilkan. Hari ini baru dihitung setelah ada catatannya.
6. **Minggu program.** Hari ke-1 adalah tanggal mulai. Minggu ke-n berisi hari `7(n-1)+1` sampai `7n`. Tanggal mulai boleh di masa depan atau masa lalu. Minggu di Analitik mengikuti minggu program, bukan minggu kalender.
7. **Tugas mingguan.** Tugas harian punya target jumlah hari, tugas mingguan targetnya satu. Progres minggu adalah jumlah langkah tercapai dibagi total target.
8. **Menutup minggu.** Pengguna sendiri yang menandai minggu selesai, dan boleh membukanya lagi. Progres perjalanan adalah minggu selesai dibagi 12.
9. **Urutan disarankan, bukan dikunci.** Minggu mana pun bisa dibuka. Halaman minggu memberi tahu jika belum sampai jadwalnya.
10. **Asesmen.** Tiap pengisian menjadi entri baru. Entri lama tidak pernah ditimpa. Skor adalah refleksi subjektif, bukan diagnosis.
11. **P.A.U.S.E.** Catatan pengalaman disimpan sebagai jurnal dengan template `pause`, sehingga ikut pencarian, kalender, dan cadangan.
12. **Impor.** Impor selalu mengganti semua data, setelah berkas valid, pratinjau tampil, dan pengguna menyetujui. Bila gagal di tengah jalan, data lama tetap utuh.
13. **Simpan otomatis.** Jurnal, catatan harian, dan refleksi minggu tersimpan sendiri, dan statusnya terlihat. Teks yang diketik tepat sebelum tab ditutup tidak boleh hilang.
14. **Pembaruan.** Versi baru menunggu persetujuan pengguna, supaya tulisan yang sedang dikerjakan tidak terputus.
15. **Pengingat.** Tanpa server, browser hanya bisa memunculkan notifikasi selama aplikasi terbuka atau berjalan di latar. Pengaturan menyatakan batas ini.

## Kriteria penerimaan

Mengikuti bagian 15 spesifikasi. Bukti tiap butir dicatat di [DEVELOPMENT.md](DEVELOPMENT.md).
