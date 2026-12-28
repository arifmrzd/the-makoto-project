import type { JournalTemplate, Mood } from '@/types/entities'
import { t } from '@/utils/language'

export const MOOD_LABELS: Record<Mood, string> = {
  calm: t('Tenang', 'Calm'),
  happy: t('Senang', 'Happy'),
  neutral: t('Biasa', 'Neutral'),
  tired: t('Lelah', 'Tired'),
  anxious: t('Cemas', 'Anxious'),
  sad: t('Sedih', 'Sad'),
  angry: t('Marah', 'Angry'),
}

export const TEMPLATE_LABELS: Record<JournalTemplate, string> = {
  free: t('Jurnal bebas', 'Free entry'),
  daily: t('Refleksi harian', 'Daily reflection'),
  pause: t('Catatan P.A.U.S.E', 'P.A.U.S.E note'),
}

/** Answers are stored under these keys, so a key must never change once released. */
export const TEMPLATE_QUESTIONS: Record<JournalTemplate, { key: string; question: string }[]> = {
  free: [],
  daily: [
    { key: 'happened', question: t('Apa yang terjadi hari ini?', 'What happened today?') },
    { key: 'felt', question: t('Apa yang aku rasakan?', 'What did I feel?') },
    { key: 'responded', question: t('Bagaimana aku merespons?', 'How did I respond?') },
    { key: 'didWell', question: t('Apa yang aku lakukan dengan baik?', 'What did I do well?') },
    { key: 'improve', question: t('Apa yang perlu aku perbaiki?', 'What should I improve?') },
    { key: 'tomorrow', question: t('Apa yang akan aku lakukan besok?', 'What will I do tomorrow?') },
  ],
  pause: [
    {
      key: 'pause',
      question: t(
        'Apa yang terjadi, dan di titik mana aku berhenti sejenak?',
        'What happened, and at which point did I pause?',
      ),
    },
    {
      key: 'acknowledge',
      question: t(
        'Emosi apa yang muncul, dan di bagian tubuh mana terasa?',
        'Which emotion came up, and where in my body did I feel it?',
      ),
    },
    {
      key: 'understand',
      question: t(
        'Apa faktanya, apa tafsirku, dan apa penjelasan lain yang mungkin?',
        'What are the facts, what is my interpretation, and what else could explain it?',
      ),
    },
    {
      key: 'select',
      question: t(
        'Pilihan apa saja yang aku punya, dan mana yang sesuai dengan nilaiku?',
        'What options do I have, and which one fits my values?',
      ),
    },
    {
      key: 'execute',
      question: t(
        'Apa yang akhirnya aku lakukan, dan bagaimana hasilnya?',
        'What did I do in the end, and how did it turn out?',
      ),
    },
  ],
}
