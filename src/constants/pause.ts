import { t } from '@/utils/language'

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
    title: t('Berhenti sejenak', 'Pause'),
    summary: t('Beri jarak beberapa detik sebelum bereaksi.', 'Stop for a few seconds before reacting.'),
    detail: t(
      'Letakkan ponsel, tarik napas perlahan, dan biarkan tubuhmu turun dulu. Kamu tidak membatalkan respons. Kamu hanya menundanya sampai bisa memilih.',
      'Put your phone down, breathe slowly, and let your body settle first. You are not canceling your response. You are only putting it off until you can choose.',
    ),
  },
  {
    key: 'acknowledge',
    letter: 'A',
    term: 'Acknowledge',
    title: t('Akui emosinya', 'Acknowledge'),
    summary: t('Sebut emosi yang muncul dengan namanya.', 'Recognize the emotion and call it by its name.'),
    detail: t(
      'Marah, malu, takut, dan kecewa semuanya sah. Mengakui emosi membuatnya lebih mudah ditangani, sedangkan emosi yang ditolak sering keluar lewat cara lain.',
      'Anger, shame, fear, and disappointment are all valid. An emotion you acknowledge is easier to handle, while one you reject often comes out some other way.',
    ),
  },
  {
    key: 'understand',
    letter: 'U',
    term: 'Understand',
    title: t('Pahami situasinya', 'Understand'),
    summary: t(
      'Pisahkan fakta dari tafsir, lalu cari kemungkinan penyebabnya.',
      'Separate fact from interpretation, then look for possible causes.',
    ),
    detail: t(
      'Tanyakan apa yang benar-benar terjadi, apa yang kamu tambahkan sendiri, dan apa yang mungkin sedang dialami orang lain. Memahami bukan berarti membenarkan.',
      'Ask what really happened, what you added yourself, and what the other person might be going through. Understanding is not the same as approving.',
    ),
  },
  {
    key: 'select',
    letter: 'S',
    term: 'Select',
    title: t('Pilih respons', 'Select'),
    summary: t(
      'Pikirkan dua atau tiga pilihan, lalu ambil yang paling sesuai dengan nilaimu.',
      'Think of two or three options, then choose the one that fits your values best.',
    ),
    detail: t(
      'Ukuran sederhananya: pilihan mana yang masih kamu setujui besok pagi? Meminta waktu, menetapkan batasan, dan meminta bantuan juga termasuk pilihan.',
      'A simple test: which option will you still agree with tomorrow morning? Asking for time, setting a boundary, and asking for help are options too.',
    ),
  },
  {
    key: 'execute',
    letter: 'E',
    term: 'Execute',
    title: t('Jalankan dengan sadar', 'Execute'),
    summary: t(
      'Lakukan pilihanmu dengan jelas dan bertanggung jawab.',
      'Carry out your choice clearly and responsibly.',
    ),
    detail: t(
      'Sampaikan apa yang kamu rasakan dan butuhkan dengan kalimat yang jelas. Kalau hasilnya meleset, akui dan perbaiki. Itu tetap bagian dari latihan.',
      'Say what you feel and need in clear sentences. If it goes wrong, own it and make it right. That is still part of the practice.',
    ),
  },
]

export const PAUSE_SCENARIOS: { id: string; title: string; examples: Record<PauseKey, string> }[] = [
  {
    id: 'criticism',
    title: t('Dikritik di depan rekan kerja', 'Criticized in front of coworkers'),
    examples: {
      pause: t(
        'Kamu menaruh pena, menarik napas dua kali, dan belum menjawab.',
        'You put down your pen, take two breaths, and do not answer yet.',
      ),
      acknowledge: t(
        'Kamu berkata dalam hati: "Aku malu dan tersinggung. Wajahku panas."',
        'You tell yourself: "I am embarrassed and hurt. My face is hot."',
      ),
      understand: t(
        'Faktanya, laporanmu terlambat sehari. Tafsirmu, atasan ingin mempermalukanmu. Mungkin ia sendiri sedang dikejar tenggat.',
        'The fact is that your report was a day late. Your interpretation is that your boss wants to humiliate you. They may be chasing a deadline themselves.',
      ),
      select: t(
        'Pilihannya: membantah sekarang, diam lalu memendam, atau mengakui keterlambatan dan mengajak bicara setelah rapat. Kamu memilih yang terakhir.',
        'Your options: argue now, stay silent and bottle it up, or admit the delay and ask to talk after the meeting. You choose the last one.',
      ),
      execute: t(
        '"Betul, laporannya terlambat. Saya kirim sore ini." Setelah rapat kamu menyampaikan bahwa kritik di depan umum membuatmu tidak nyaman.',
        '"You are right, the report is late. I will send it this afternoon." After the meeting you say that being criticized in public made you uncomfortable.',
      ),
    },
  },
  {
    id: 'message',
    title: t('Pesan tidak kunjung dibalas', 'A message that gets no reply'),
    examples: {
      pause: t(
        'Kamu mengunci ponsel dan tidak mengirim pesan kelima.',
        'You lock your phone and do not send a fifth message.',
      ),
      acknowledge: t(
        'Kamu mengakui: "Aku cemas dan merasa diabaikan."',
        'You admit: "I am anxious and I feel ignored."',
      ),
      understand: t(
        'Faktanya, pesan terkirim enam jam lalu. Kamu belum tahu alasannya. Ia mungkin sibuk, lelah, atau memang butuh jarak.',
        'The fact is that the message was sent six hours ago. You do not know the reason yet. They may be busy, tired, or in need of some distance.',
      ),
      select: t(
        'Pilihannya: menuntut balasan, pura-pura tidak peduli, atau menunggu sampai besok lalu bertanya baik-baik. Kamu memilih menunggu.',
        'Your options: demand a reply, pretend you do not care, or wait until tomorrow and ask kindly. You choose to wait.',
      ),
      execute: t(
        'Besoknya kamu menulis: "Kemarin aku agak khawatir karena belum ada kabar. Semua baik-baik saja?"',
        'The next day you write: "I was a bit worried yesterday because I had not heard from you. Is everything okay?"',
      ),
    },
  },
  {
    id: 'family',
    title: t('Berdebat dengan keluarga', 'An argument with family'),
    examples: {
      pause: t(
        '"Aku butuh sepuluh menit. Nanti kita lanjutkan." Kamu minum air dan duduk.',
        '"I need ten minutes. We can continue after that." You drink some water and sit down.',
      ),
      acknowledge: t(
        'Kamu menyadari: "Aku marah, dan di bawahnya ada rasa tidak didengar."',
        'You notice: "I am angry, and underneath it I feel unheard."',
      ),
      understand: t(
        'Faktanya, kalian berbeda pendapat soal pilihan kuliah. Orang tuamu mungkin takut kamu kesulitan nanti.',
        'The fact is that you disagree about what to study. Your parents may be afraid that you will struggle later.',
      ),
      select: t(
        'Pilihannya: meninggikan suara, mengalah sambil kesal, atau mendengar kekhawatiran mereka lalu menjelaskan rencanamu. Kamu memilih yang terakhir.',
        'Your options: raise your voice, give in and resent it, or hear their worries and then explain your plan. You choose the last one.',
      ),
      execute: t(
        'Kamu kembali sesuai janji, mendengarkan dulu, lalu menjelaskan rencanamu lengkap dengan biaya dan jadwalnya.',
        'You come back as promised, listen first, then explain your plan, including the costs and the schedule.',
      ),
    },
  },
]
