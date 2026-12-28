import type { JournalTemplate, Mood } from '@/types/entities'

export const MOOD_LABELS: Record<Mood, string> = {
  calm: 'Tenang',
  happy: 'Senang',
  neutral: 'Biasa',
  tired: 'Lelah',
  anxious: 'Cemas',
  sad: 'Sedih',
  angry: 'Marah',
}

export const TEMPLATE_LABELS: Record<JournalTemplate, string> = {
  free: 'Jurnal bebas',
  daily: 'Refleksi harian',
  pause: 'Catatan P.A.U.S.E',
}

/** Answers are stored under these keys, so a key must never change once released. */
export const TEMPLATE_QUESTIONS: Record<JournalTemplate, { key: string; question: string }[]> = {
  free: [],
  daily: [
    { key: 'happened', question: 'Apa yang terjadi hari ini?' },
    { key: 'felt', question: 'Apa yang aku rasakan?' },
    { key: 'responded', question: 'Bagaimana aku merespons?' },
    { key: 'didWell', question: 'Apa yang aku lakukan dengan baik?' },
    { key: 'improve', question: 'Apa yang perlu aku perbaiki?' },
    { key: 'tomorrow', question: 'Apa yang akan aku lakukan besok?' },
  ],
  pause: [
    { key: 'pause', question: 'Apa yang terjadi, dan di titik mana aku berhenti sejenak?' },
    { key: 'acknowledge', question: 'Emosi apa yang muncul, dan di bagian tubuh mana terasa?' },
    { key: 'understand', question: 'Apa faktanya, apa tafsirku, dan apa penjelasan lain yang mungkin?' },
    { key: 'select', question: 'Pilihan apa saja yang aku punya, dan mana yang sesuai dengan nilaiku?' },
    { key: 'execute', question: 'Apa yang akhirnya aku lakukan, dan bagaimana hasilnya?' },
  ],
}
