export type PauseKey = 'pause' | 'acknowledge' | 'understand' | 'select' | 'execute'

export const PAUSE_STEPS: {
  key: PauseKey
  letter: string
  term: string
  title: string
  summary: string
  detail: string
}[] = [
  {
    key: 'pause',
    letter: 'P',
    term: 'Pause',
    title: 'Berhenti sejenak',
    summary: 'Beri jarak beberapa detik sebelum bereaksi.',
    detail:
      'Letakkan ponsel, tarik napas perlahan, dan biarkan tubuhmu turun dulu. Kamu tidak membatalkan respons. Kamu hanya menundanya sampai bisa memilih.',
  },
  {
    key: 'acknowledge',
    letter: 'A',
    term: 'Acknowledge',
    title: 'Akui emosinya',
    summary: 'Sebut emosi yang muncul dengan namanya.',
    detail:
      'Marah, malu, takut, dan kecewa semuanya sah. Mengakui emosi membuatnya lebih mudah ditangani, sedangkan emosi yang ditolak sering keluar lewat cara lain.',
  },
  {
    key: 'understand',
    letter: 'U',
    term: 'Understand',
    title: 'Pahami situasinya',
    summary: 'Pisahkan fakta dari tafsir, lalu cari kemungkinan penyebabnya.',
    detail:
      'Tanyakan apa yang benar-benar terjadi, apa yang kamu tambahkan sendiri, dan apa yang mungkin sedang dialami orang lain. Memahami bukan berarti membenarkan.',
  },
  {
    key: 'select',
    letter: 'S',
    term: 'Select',
    title: 'Pilih respons',
    summary: 'Pikirkan dua atau tiga pilihan, lalu ambil yang paling sesuai dengan nilaimu.',
    detail:
      'Ukuran sederhananya: pilihan mana yang masih kamu setujui besok pagi? Meminta waktu, menetapkan batasan, dan meminta bantuan juga termasuk pilihan.',
  },
  {
    key: 'execute',
    letter: 'E',
    term: 'Execute',
    title: 'Jalankan dengan sadar',
    summary: 'Lakukan pilihanmu dengan jelas dan bertanggung jawab.',
    detail:
      'Sampaikan apa yang kamu rasakan dan butuhkan dengan kalimat yang jelas. Kalau hasilnya meleset, akui dan perbaiki. Itu tetap bagian dari latihan.',
  },
]

export const PAUSE_SCENARIOS: { id: string; title: string; examples: Record<PauseKey, string> }[] = [
  {
    id: 'criticism',
    title: 'Dikritik di depan rekan kerja',
    examples: {
      pause: 'Kamu menaruh pena, menarik napas dua kali, dan belum menjawab.',
      acknowledge: 'Kamu berkata dalam hati: "Aku malu dan tersinggung. Wajahku panas."',
      understand:
        'Faktanya, laporanmu terlambat sehari. Tafsirmu, atasan ingin mempermalukanmu. Mungkin ia sendiri sedang dikejar tenggat.',
      select:
        'Pilihannya: membantah sekarang, diam lalu memendam, atau mengakui keterlambatan dan mengajak bicara setelah rapat. Kamu memilih yang terakhir.',
      execute:
        '"Betul, laporannya terlambat. Saya kirim sore ini." Setelah rapat kamu menyampaikan bahwa kritik di depan umum membuatmu tidak nyaman.',
    },
  },
  {
    id: 'message',
    title: 'Pesan tidak kunjung dibalas',
    examples: {
      pause: 'Kamu mengunci ponsel dan tidak mengirim pesan kelima.',
      acknowledge: 'Kamu mengakui: "Aku cemas dan merasa diabaikan."',
      understand:
        'Faktanya, pesan terkirim enam jam lalu. Kamu belum tahu alasannya. Ia mungkin sibuk, lelah, atau memang butuh jarak.',
      select:
        'Pilihannya: menuntut balasan, pura-pura tidak peduli, atau menunggu sampai besok lalu bertanya baik-baik. Kamu memilih menunggu.',
      execute: 'Besoknya kamu menulis: "Kemarin aku agak khawatir karena belum ada kabar. Semua baik-baik saja?"',
    },
  },
  {
    id: 'family',
    title: 'Berdebat dengan keluarga',
    examples: {
      pause: '"Aku butuh sepuluh menit. Nanti kita lanjutkan." Kamu minum air dan duduk.',
      acknowledge: 'Kamu menyadari: "Aku marah, dan di bawahnya ada rasa tidak didengar."',
      understand:
        'Faktanya, kalian berbeda pendapat soal pilihan kuliah. Orang tuamu mungkin takut kamu kesulitan nanti.',
      select:
        'Pilihannya: meninggikan suara, mengalah sambil kesal, atau mendengar kekhawatiran mereka lalu menjelaskan rencanamu. Kamu memilih yang terakhir.',
      execute: 'Kamu kembali sesuai janji, mendengarkan dulu, lalu menjelaskan rencanamu lengkap dengan biaya dan jadwalnya.',
    },
  },
]
