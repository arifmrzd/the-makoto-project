import type { Dimension } from '@/types/entities'
import { t } from '@/utils/language'

export const DIMENSION_INFO: Record<Dimension, { label: string; description: string }> = {
  emotionalControl: {
    label: t('Kendali emosi', 'Emotional control'),
    description: t(
      'Mengenali emosi dan memilih cara menanggapinya, tanpa menekannya.',
      'Recognizing emotions and choosing how to respond, without suppressing them.',
    ),
  },
  communication: {
    label: t('Komunikasi', 'Communication'),
    description: t('Bicara dengan jelas dan mendengarkan sampai selesai.', 'Speaking clearly and listening to the end.'),
  },
  independence: {
    label: t('Kemandirian', 'Independence'),
    description: t(
      'Memutuskan sendiri dan tahu kapan perlu meminta bantuan.',
      'Deciding for yourself and knowing when to ask for help.',
    ),
  },
  discipline: {
    label: t('Disiplin', 'Discipline'),
    description: t(
      'Menuntaskan tanggung jawab walau semangat sedang turun.',
      'Following through on responsibilities even when motivation is low.',
    ),
  },
  selfConfidence: {
    label: t('Kepercayaan diri', 'Self-confidence'),
    description: t(
      'Yakin pada kemampuan sendiri tanpa merendahkan orang lain.',
      'Trusting your own ability without looking down on others.',
    ),
  },
  empathy: {
    label: t('Empati', 'Empathy'),
    description: t('Memahami perasaan orang lain dan menunjukkannya.', 'Understanding how others feel and showing it.'),
  },
  personalGrowth: {
    label: t('Pertumbuhan diri', 'Personal growth'),
    description: t(
      'Belajar dari pengalaman dan berani mencoba hal baru.',
      'Learning from experience and daring to try new things.',
    ),
  },
}

export const SCORE_LABELS: Record<number, string> = {
  1: t('Perlu banyak perbaikan', 'Needs significant improvement'),
  2: t('Mulai membaik', 'Beginning to improve'),
  3: t('Cukup konsisten', 'Moderately consistent'),
  4: t('Berkembang baik', 'Developing well'),
  5: t('Konsisten dan menyatu', 'Consistent and integrated'),
}

export const ASSESSMENT_DISCLAIMER = t(
  'Skor ini adalah refleksi diri yang subjektif, bukan diagnosis psikologis. Bila kamu merasa berat dalam waktu lama, bicaralah dengan psikolog atau dokter.',
  'This score is a subjective self-reflection, not a psychological diagnosis. If you have been feeling weighed down for a long time, talk to a psychologist or a doctor.',
)
