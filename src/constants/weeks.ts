export interface WeekContent {
  number: number
  title: string
  description: string
  objective: string
  guidance: string[]
  dailyTasks: string[]
  weeklyTasks: string[]
  successCriteria: string[]
  reflectionPrompt: string
}

/** Days per week a daily task should be done. Two free days keep one bad day from failing the week. */
export const DAILY_TASK_TARGET = 5

/** Stored as they are. `localize` in db/seed.ts shows the ones in weeks.en.ts. */
export const WEEKS: WeekContent[] = [
  {
    number: 1,
    title: 'Memberi nama pada emosi',
    description:
      'Banyak orang menjawab "baik-baik saja" sebelum sempat mengecek. Minggu ini kamu berhenti sebentar dan menyebut apa yang sebenarnya terasa.',
    objective:
      'Mampu menyebut emosi yang sedang dirasakan dengan kata yang spesifik, beserta tanda di tubuh yang menyertainya.',
    guidance: [
      'Pakai kata yang lebih tepat daripada "kesal" atau "senang". Kecewa, tersinggung, lega, cemas, dan bangga adalah emosi yang berbeda dan butuh tanggapan yang berbeda.',
      'Perhatikan tubuhmu. Rahang mengeras, napas pendek, atau bahu naik sering muncul lebih dulu daripada pikiranmu.',
      'Tugasmu hanya mencatat. Emosi yang tidak enak tidak perlu segera diperbaiki, dan tidak perlu disembunyikan.',
    ],
    dailyTasks: ['Catat satu emosi dan pemicunya', 'Periksa keadaan tubuh selama satu menit'],
    weeklyTasks: [
      'Tulis 10 kata emosi yang paling sering kamu alami',
      'Ceritakan satu perasaanmu dengan jujur kepada orang yang kamu percaya',
    ],
    successCriteria: [
      'Ada catatan emosi pada sedikitnya 5 hari.',
      'Kamu bisa menyebut emosi tanpa langsung menilainya baik atau buruk.',
      'Kamu mengenali sedikitnya satu tanda tubuh yang muncul saat tegang.',
    ],
    reflectionPrompt: 'Emosi apa yang paling sering muncul minggu ini, dan kapan biasanya ia datang?',
  },
  {
    number: 2,
    title: 'Membaca pola reaksi',
    description:
      'Reaksi yang terasa spontan biasanya punya pola. Minggu ini kamu melacak urutannya: kejadian, pikiran, perasaan, lalu tindakan.',
    objective: 'Mengenali dua pola reaksi pribadi dan pemicu yang paling sering menyalakannya.',
    guidance: [
      'Setelah kejadian yang mengganggu, tulis empat baris: apa yang terjadi, apa yang kamu pikirkan, apa yang kamu rasakan, dan apa yang kamu lakukan.',
      'Pisahkan fakta dari tafsir. "Dia membalas dengan satu kata" adalah fakta. "Dia marah padaku" adalah tafsir.',
      'Cari pengulangannya, jangan cari siapa yang salah. Pola yang sudah terlihat lebih mudah diubah.',
    ],
    dailyTasks: [
      'Tulis satu kejadian dalam empat baris: kejadian, pikiran, perasaan, tindakan',
      'Ambil tiga napas sebelum membalas pesan yang mengganggu',
    ],
    weeklyTasks: [
      'Tandai dua pemicu yang muncul lebih dari sekali',
      'Jalani panduan P.A.U.S.E untuk satu kejadian nyata',
    ],
    successCriteria: [
      'Kamu bisa menyebut dua pemicu utamamu.',
      'Sedikitnya sekali kamu memilih respons yang berbeda dari kebiasaan.',
      'Kamu bisa membedakan fakta dan tafsir dalam catatanmu.',
    ],
    reflectionPrompt:
      'Dalam situasi apa kamu paling cepat bereaksi, dan apa yang sebenarnya sedang kamu lindungi?',
  },
  {
    number: 3,
    title: 'Nyaman sendiri, jauh dari layar',
    description:
      'Sendiri tidak sama dengan kesepian. Minggu ini kamu berlatih menikmati waktu sendiri dan mengurangi hal yang mencuri perhatianmu.',
    objective:
      'Menjalani waktu hening yang terencana setiap hari dan memangkas satu sumber distraksi utama.',
    guidance: [
      'Mulai dari 15 menit. Berjalan kaki, menyeduh teh, atau duduk di teras sudah cukup, asalkan ponsel tidak ikut.',
      'Gelisah di menit-menit awal itu wajar. Perhatikan rasanya, lalu biarkan lewat.',
      'Tetap jaga hubunganmu. Waktu sendiri membuatmu lebih hadir saat bertemu orang lain, jadi jangan dipakai untuk menghindari mereka.',
    ],
    dailyTasks: [
      'Luangkan 15 menit sendirian tanpa layar',
      'Jauhkan ponsel 30 menit sebelum tidur',
    ],
    weeklyTasks: [
      'Matikan notifikasi dari aplikasi yang paling sering mengganggu',
      'Habiskan satu jam bersama seseorang tanpa melihat ponsel',
    ],
    successCriteria: [
      'Waktu hening berjalan sedikitnya 5 hari.',
      'Satu sumber distraksi benar-benar berkurang.',
      'Kamu tetap berhubungan dengan orang terdekat sepanjang minggu.',
    ],
    reflectionPrompt:
      'Apa yang muncul di kepalamu saat tidak ada layar? Apa yang ingin kamu pertahankan dari minggu ini?',
  },
  {
    number: 4,
    title: 'Bicara tenang, dengar sampai selesai',
    description:
      'Percakapan lebih sering rusak karena tergesa-gesa daripada karena niat buruk. Minggu ini kamu memperlambat bicara dan mendengar penuh.',
    objective: 'Menyampaikan maksud dengan kalimat yang jelas dan mendengarkan tanpa memotong.',
    guidance: [
      'Bicarakan dirimu, jangan menuduh. "Aku kewalahan kalau tugasnya datang mendadak" lebih mudah diterima daripada "Kamu selalu mendadak".',
      'Sebelum menjawab, ulangi inti ucapan lawan bicara dengan kalimatmu sendiri. Kalau keliru, mereka akan membetulkan.',
      'Kamu boleh terdengar tegas atau sedih. Yang dilatih adalah memilih kata dengan sadar, bukan menyembunyikan perasaan.',
    ],
    dailyTasks: [
      'Dengarkan satu orang sampai selesai tanpa memotong',
      'Rangkum ucapan lawan bicara sebelum menanggapi',
    ],
    weeklyTasks: [
      'Sampaikan satu hal yang selama ini kamu tunda, memakai kalimat "aku"',
      'Tanyakan kepada orang terdekat: bagaimana rasanya bicara denganku?',
    ],
    successCriteria: [
      'Kamu merangkum ucapan orang lain dalam sedikitnya 5 percakapan.',
      'Satu hal yang tertunda sudah tersampaikan.',
      'Kamu mendapat masukan langsung tentang caramu berkomunikasi.',
    ],
    reflectionPrompt:
      'Percakapan mana yang berjalan lebih baik dari biasanya? Apa yang kamu lakukan berbeda?',
  },
  {
    number: 5,
    title: 'Kritik dan perbedaan pendapat',
    description:
      'Kritik terasa seperti serangan karena menyentuh hal yang kita pedulikan. Minggu ini kamu mengambil isinya dan tetap hormat saat tidak setuju.',
    objective:
      'Menanggapi kritik dengan pertanyaan, dan menyatakan ketidaksetujuan tanpa merendahkan.',
    guidance: [
      'Saat dikritik, ajukan satu pertanyaan sebelum membela diri. "Bagian mana yang paling mengganggu?" memberimu waktu dan informasi.',
      'Sakit hati setelah dikritik itu wajar. Akui dulu rasanya, lalu saring isinya: ambil yang benar, lepaskan yang tidak.',
      'Saat tidak setuju, sebutkan dulu bagian yang kamu pahami dari pendapat mereka. Baru sampaikan pendapatmu beserta alasannya.',
    ],
    dailyTasks: [
      'Cari satu hal yang masuk akal dari pendapat yang tidak kamu setujui',
      'Ajukan satu pertanyaan sebelum membantah atau membela diri',
    ],
    weeklyTasks: [
      'Minta kritik yang jujur dari orang yang kamu hormati',
      'Sampaikan satu ketidaksetujuan secara terbuka dan sopan',
    ],
    successCriteria: [
      'Kamu menerima satu kritik tanpa menyerang balik atau menghilang.',
      'Kamu menyatakan satu ketidaksetujuan tanpa merendahkan orangnya.',
      'Kamu bisa menyebut satu perubahan yang lahir dari masukan orang lain.',
    ],
    reflectionPrompt:
      'Kritik mana yang masih mengganjal? Bagian mana yang benar, dan bagian mana yang boleh kamu lepaskan?',
  },
  {
    number: 6,
    title: 'Menetapkan batasan',
    description:
      'Batasan memberi tahu orang lain cara memperlakukanmu dengan baik. Minggu ini kamu mengenali batasanmu dan mengucapkannya.',
    objective: 'Menyampaikan batasan pribadi dengan kalimat yang singkat, jelas, dan sopan.',
    guidance: [
      'Lelah, kesal, atau terpaksa yang berulang biasanya menandai batasan yang belum diucapkan.',
      'Kalimatnya cukup pendek: "Aku tidak bisa malam ini. Besok sore aku bisa bantu satu jam." Kamu tidak perlu alasan panjang.',
      'Batasan berlaku dua arah. Hormati juga penolakan orang lain tanpa membuat mereka merasa bersalah.',
    ],
    dailyTasks: [
      'Catat satu momen saat kamu berkata ya padahal ingin berkata tidak, atau sebaliknya',
      'Berhenti bekerja atau belajar pada jam yang sudah kamu tetapkan',
    ],
    weeklyTasks: [
      'Tulis tiga batasan yang penting bagimu: waktu, tenaga, dan privasi',
      'Ucapkan satu batasan kepada orang yang perlu tahu',
    ],
    successCriteria: [
      'Tiga batasan sudah tertulis.',
      'Satu batasan sudah diucapkan langsung.',
      'Kamu menghormati satu batasan orang lain tanpa mendesak.',
    ],
    reflectionPrompt:
      'Batasan mana yang paling sulit kamu ucapkan? Apa yang kamu khawatirkan akan terjadi?',
  },
  {
    number: 7,
    title: 'Memutuskan sendiri',
    description:
      'Menunggu persetujuan semua orang berarti membiarkan orang lain memutuskan untukmu. Minggu ini kamu memilih dengan sadar dan menanggung hasilnya.',
    objective:
      'Membuat keputusan berdasarkan nilai dan informasi yang cukup, lalu bertanggung jawab atas akibatnya.',
    guidance: [
      'Untuk keputusan kecil, beri batas waktu dua menit. Simpan tenagamu untuk keputusan yang sulit dibatalkan.',
      'Untuk keputusan besar, tulis tiga hal: pilihan yang ada, akibat terburuk yang masih bisa kamu tanggung, dan nilai yang ingin kamu jaga.',
      'Meminta pendapat itu sehat. Dengarkan, putuskan sendiri, dan jangan menyalahkan pemberi saran kalau hasilnya meleset.',
    ],
    dailyTasks: [
      'Ambil satu keputusan kecil tanpa meminta persetujuan',
      'Tulis alasan di balik satu pilihan hari ini',
    ],
    weeklyTasks: [
      'Putuskan satu hal yang sudah tertunda lebih dari dua minggu',
      'Tinjau satu keputusan lama: apa hasilnya, dan apa yang kamu pelajari?',
    ],
    successCriteria: [
      'Satu keputusan yang tertunda sudah diambil.',
      'Kamu bisa menjelaskan alasan keputusanmu dalam dua kalimat.',
      'Kamu mengakui satu hasil yang kurang baik tanpa menyalahkan orang lain.',
    ],
    reflectionPrompt: 'Keputusan mana yang paling terasa milikmu sendiri minggu ini? Kenapa?',
  },
  {
    number: 8,
    title: 'Disiplin yang bisa diulang',
    description:
      'Disiplin bertahan kalau ukurannya masuk akal. Minggu ini kamu menuntaskan tanggung jawab dengan ritme yang sanggup kamu ulang.',
    objective:
      'Menyelesaikan tanggung jawab utama setiap hari dan tetap konsisten pada hari yang tidak ideal.',
    guidance: [
      'Pilih satu tanggung jawab utama setiap pagi. Kerjakan sebelum hal lain yang lebih mudah.',
      'Siapkan versi minimum. Kalau rencana satu jam gagal, kerjakan sepuluh menit supaya ritmenya tetap hidup.',
      'Satu hari terlewat tidak menghapus apa pun. Kembali besok, tanpa hukuman dan tanpa menggandakan beban.',
    ],
    dailyTasks: [
      'Selesaikan tanggung jawab utama sebelum membuka hiburan',
      'Tulis rencana besok dalam tiga baris sebelum tidur',
    ],
    weeklyTasks: [
      'Tuntaskan satu pekerjaan yang menggantung',
      'Tulis versi minimum untuk dua kebiasaan terpentingmu',
    ],
    successCriteria: [
      'Tanggung jawab utama selesai pada sedikitnya 5 hari.',
      'Satu pekerjaan yang menggantung sudah tuntas.',
      'Pada hari yang berat, kamu menjalankan versi minimum dan tidak berhenti total.',
    ],
    reflectionPrompt:
      'Apa yang paling sering menggagalkan rencanamu, dan versi minimum apa yang masih bisa kamu jalankan?',
  },
  {
    number: 9,
    title: 'Membangun satu keterampilan',
    description:
      'Percaya diri yang sehat tumbuh dari kemampuan yang benar-benar dilatih. Minggu ini kamu memilih satu keterampilan dan berlatih dengan terarah.',
    objective: 'Memulai latihan satu keterampilan dengan target kecil yang bisa diukur.',
    guidance: [
      'Pilih satu saja. Keterampilan yang berguna untuk hidupmu sekarang lebih baik daripada yang terlihat mengesankan.',
      'Latih bagian yang sulit secara terpisah, 25 menit sekali duduk. Mengulang bagian yang sudah bisa terasa enak, tetapi jarang membuatmu maju.',
      'Cari masukan dari orang yang lebih mahir. Meminta bantuan termasuk cara belajar mandiri.',
    ],
    dailyTasks: ['Latihan terarah selama 25 menit', 'Tulis satu hal yang hari ini lebih kamu pahami'],
    weeklyTasks: [
      'Tentukan satu keterampilan dan target terukur untuk empat minggu',
      'Tunjukkan hasil latihan kepada satu orang dan minta masukan',
    ],
    successCriteria: [
      'Keterampilan dan targetnya sudah tertulis.',
      'Latihan berjalan sedikitnya 5 hari.',
      'Kamu menerima satu masukan dan tahu langkah latihan berikutnya.',
    ],
    reflectionPrompt:
      'Kemajuan kecil apa yang bisa kamu tunjukkan minggu ini? Bagian mana yang masih sulit?',
  },
  {
    number: 10,
    title: 'Stabil di hari yang berat',
    description:
      'Stabil berarti bisa goyah lalu kembali. Minggu ini kamu merapikan kebiasaan yang menopangmu dan menyiapkan rencana untuk hari yang sulit.',
    objective:
      'Memiliki rangkaian kebiasaan inti dan rencana pemulihan yang bisa dipakai saat emosi sedang berat.',
    guidance: [
      'Rangkai kebiasaan yang sudah jalan. Tempelkan yang baru pada yang lama, misalnya menulis rencana tepat setelah sarapan.',
      'Tulis rencana hari berat saat kamu sedang tenang: tanda awalnya, satu hal yang menenangkan tubuh, dan satu orang yang bisa dihubungi.',
      'Menangis, marah, atau minta ditemani tidak membatalkan kestabilanmu. Kalau beban terasa berat berminggu-minggu, bicaralah dengan psikolog atau dokter.',
    ],
    dailyTasks: [
      'Jalankan rangkaian pagi atau malam yang sama',
      'Sebut emosi terkuat hari ini dan tulis apa yang kamu butuhkan',
    ],
    weeklyTasks: [
      'Tulis rencana hari berat dalam lima baris',
      'Tinjau semua kebiasaanmu: pertahankan, kecilkan, atau arsipkan',
    ],
    successCriteria: [
      'Rangkaian kebiasaan berjalan sedikitnya 5 hari.',
      'Rencana hari berat sudah tertulis dan mudah ditemukan.',
      'Kamu pulih dari satu momen sulit tanpa menekan perasaanmu.',
    ],
    reflectionPrompt: 'Saat minggu ini terasa berat, apa yang benar-benar membantumu kembali?',
  },
  {
    number: 11,
    title: 'Hadir untuk orang lain',
    description:
      'Kesetiaan terlihat dari hal kecil yang ditepati. Minggu ini kamu bergerak lebih dulu: bertanya, membantu, dan menepati janji.',
    objective:
      'Mengambil inisiatif untuk merawat hubungan yang penting, dengan empati dan tanpa mengabaikan batasanmu.',
    guidance: [
      'Tanyakan dulu apa yang dibutuhkan. "Kamu mau didengar, atau mau dibantu cari jalan keluar?" mencegah banyak salah paham.',
      'Ambil langkah pertama. Banyak hubungan renggang karena dua pihak sama-sama menunggu.',
      'Janjikan yang sanggup kamu tepati. Kalau keadaan berubah, beri tahu lebih awal.',
    ],
    dailyTasks: [
      'Tanyakan kabar satu orang dan dengarkan jawabannya',
      'Tepati satu janji kecil, termasuk kepada diri sendiri',
    ],
    weeklyTasks: [
      'Hubungi lebih dulu seseorang yang sudah lama tidak kamu sapa',
      'Bantu satu orang tanpa diminta',
    ],
    successCriteria: [
      'Kamu memulai sedikitnya satu percakapan yang selama ini kamu tunggu.',
      'Janji minggu ini ditepati, atau perubahannya sudah dikabarkan.',
      'Kamu membantu tanpa melanggar batasanmu sendiri.',
    ],
    reflectionPrompt:
      'Siapa yang merasa lebih didengar karena kehadiranmu minggu ini? Apa yang kamu pelajari darinya?',
  },
  {
    number: 12,
    title: 'Menilai sejauh mana kamu berjalan',
    description:
      'Minggu terakhir dipakai untuk melihat ke belakang dengan jujur, merayakan yang tumbuh, dan memilih apa yang dibawa pulang.',
    objective:
      'Menilai perkembangan selama 12 minggu memakai catatanmu sendiri dan menyusun rencana lanjutan.',
    guidance: [
      'Baca ulang jurnal dari minggu pertama. Cari perubahan pada caramu merespons, sekecil apa pun.',
      'Bandingkan asesmen pertama dan terakhir di halaman Analitik. Skor yang turun pun berguna, karena bisa berarti kamu menilai diri dengan lebih jujur.',
      'Pilih tiga kebiasaan untuk dilanjutkan. Tiga yang bertahan lebih berguna daripada sepuluh yang ditinggalkan bulan depan.',
    ],
    dailyTasks: [
      'Baca ulang catatan dari satu minggu program',
      'Tulis satu perubahan yang kamu sadari pada dirimu',
    ],
    weeklyTasks: [
      'Isi asesmen lalu bandingkan dengan yang pertama',
      'Tulis rencana tiga bulan ke depan dalam satu halaman',
    ],
    successCriteria: [
      'Kamu bisa menyebut tiga perubahan nyata beserta contohnya.',
      'Asesmen terakhir sudah terisi dan dibandingkan.',
      'Tiga kebiasaan lanjutan sudah dipilih.',
    ],
    reflectionPrompt:
      'Apa bedanya dirimu hari ini dengan dirimu di minggu pertama? Apa yang ingin kamu jaga?',
  },
]
