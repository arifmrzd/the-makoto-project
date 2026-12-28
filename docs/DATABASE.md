# Database

IndexedDB lewat Dexie. Nama database: `makoto_project_db`. Versi skema: 1.

Definisi yang dipakai kode:

- Bentuk dan validasi data: `src/types/entities.ts` (skema Zod, lalu `interface` TypeScript diturunkan dari skema itu).
- Tabel, indeks, dan migrasi: `src/db/schema.ts`.
- Koneksi: `src/db/database.ts`.
- Data awal: `src/db/seed.ts`, isinya dari `src/constants/`.

## Aturan umum

- Kunci utama adalah UUID. Id `dailyNotes` dibentuk dari tanggalnya, supaya dua simpanan bersamaan bertemu di satu baris.
- `createdAt`, `updatedAt`, `completedAt` adalah timestamp ISO 8601 (UTC).
- `date` dan `startDate` adalah tanggal lokal `YYYY-MM-DD`.
- UI tidak pernah menyentuh Dexie. ESLint menolak impor `dexie` atau `@/db` dari `app`, `pages`, `components`, `hooks`, dan `stores`.
- Semua masukan divalidasi Zod di service sebelum ditulis.
- Operasi yang menyentuh lebih dari satu baris atau tabel berjalan dalam satu transaksi `rw`.

## Tabel

| Tabel | Isi | Indeks |
| --- | --- | --- |
| `userProfile` | Nama, moto, tanggal mulai. Satu baris | `id` |
| `phases` | 4 fase | `id`, `&number` |
| `weeks` | 12 minggu: konten, refleksi, status selesai | `id`, `&number`, `phaseId` |
| `tasks` | Tugas tiap minggu dan tanggal pengerjaannya | `id`, `weekId` |
| `habits` | Kebiasaan dan periode aktifnya | `id`, `order` |
| `habitLogs` | Satu baris per kebiasaan per tanggal | `id`, `&[habitId+date]`, `date` |
| `journals` | Jurnal bebas, refleksi harian, catatan P.A.U.S.E | `id`, `date`, `template` |
| `assessments` | Skor 7 dimensi per pengisian | `id`, `date` |
| `dailyNotes` | Fokus dan catatan per tanggal | `id`, `&date` |
| `appSettings` | Tema, ambang, pengingat, status onboarding. Satu baris | `id` |

`&` berarti unik. Indeks unik `[habitId+date]` membuat log ganda ditolak oleh database, bukan hanya oleh kode.

## Relasi

```
phases 1 -- 3 weeks 1 -- n tasks
habits 1 -- n habitLogs
```

`journals`, `assessments`, dan `dailyNotes` berdiri sendiri dan terhubung lewat tanggal.

## Data awal

Fase, minggu, tugas, dan kebiasaan bawaan memakai UUID tetap (`src/db/seed.ts`). Penanaman hanya menambah baris yang belum ada, jadi aman dijalankan ulang dan tidak menimpa progres.

`userProfile` dan `appSettings` memakai satu UUID tetap agar tidak pernah lebih dari satu baris.

## Versi dan migrasi

Daftar versi ada di `MIGRATIONS` pada `src/db/schema.ts`. Aturannya:

1. Versi yang sudah dirilis tidak boleh diubah.
2. Perubahan tabel, indeks, atau bentuk data menambah entri baru dengan nomor berikutnya. Isi `upgrade` bila baris lama perlu diubah.
3. Dexie menjalankan semua versi yang terlewat secara berurutan dalam satu transaksi. Bila gagal, database tetap di versi lama.
4. Tiap migrasi wajib punya tes di `src/db/migrations.test.ts`: isi database versi lama, buka dengan versi baru, periksa datanya.
5. Naikkan juga penanganan cadangan versi lama di `src/services/backupService.ts`.
6. Kalau bentuk baris berubah, ubah juga salinan `makoto-unsaved/` yang mungkin ditinggalkan versi lama (lihat di bawah).

Contoh:

```ts
{
  version: 2,
  stores: { journals: 'id, date, template, mood' },
  upgrade: (tx) => tx.table('journals').toCollection().modify((row) => { row.mood ??= null }),
}
```

## Di luar IndexedDB

`localStorage` hanya dipakai untuk hal yang harus dibaca atau ditulis seketika:

| Kunci | Isi |
| --- | --- |
| `makoto-theme` | Cermin tema, dibaca sebelum layar pertama digambar |
| `makoto-ui` | Bilah samping dilipat atau tidak |
| `makoto-unsaved/<tabel>/<id>` | Salinan satu baris yang sedang ditulis saat halaman ditutup. Dihapus setelah tulisan selesai, atau dipulihkan saat aplikasi dibuka lagi. Alasannya ada di [ARCHITECTURE.md](ARCHITECTURE.md#simpan-otomatis) |

Reset menghapus semua kunci itu. `sessionStorage` hanya menyimpan `makoto-retried`, tanda bahwa halaman sudah mencoba memuat ulang sekali.

## Format cadangan

```json
{
  "app": "the-makoto-project",
  "schemaVersion": 1,
  "exportedAt": "2027-01-05T13:00:00.000Z",
  "data": { "userProfile": [], "phases": [], "weeks": [], "tasks": [], "habits": [],
            "habitLogs": [], "journals": [], "assessments": [], "dailyNotes": [], "appSettings": [] }
}
```

Impor memeriksa: JSON sah, identitas aplikasi, versi skema, bentuk tiap baris, ID ganda, log ganda, dan relasi yang menggantung. Baru setelah itu pratinjau tampil. Penggantian data berjalan dalam satu transaksi, jadi kegagalan di tengah jalan tidak mengubah apa pun.

## Risiko

Browser dapat menghapus penyimpanan situs: saat pengguna membersihkan data, saat ruang habis, atau saat memakai mode privat. Aplikasi meminta penyimpanan persisten (`navigator.storage.persist`) saat onboarding, dan lagi lewat tombol di halaman Data dan cadangan. Izin itu tidak dijamin. Cadangan JSON berkala adalah satu-satunya perlindungan yang pasti.
