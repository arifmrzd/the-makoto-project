import type { Dimension } from '@/types/entities'

export const DIMENSION_INFO: Record<Dimension, { label: string; description: string }> = {
  emotionalControl: {
    label: 'Kendali emosi',
    description: 'Mengenali emosi dan memilih cara menanggapinya, tanpa menekannya.',
  },
  communication: {
    label: 'Komunikasi',
    description: 'Bicara dengan jelas dan mendengarkan sampai selesai.',
  },
  independence: {
    label: 'Kemandirian',
    description: 'Memutuskan sendiri dan tahu kapan perlu meminta bantuan.',
  },
  discipline: {
    label: 'Disiplin',
    description: 'Menuntaskan tanggung jawab walau semangat sedang turun.',
  },
  selfConfidence: {
    label: 'Kepercayaan diri',
    description: 'Yakin pada kemampuan sendiri tanpa merendahkan orang lain.',
  },
  empathy: {
    label: 'Empati',
    description: 'Memahami perasaan orang lain dan menunjukkannya.',
  },
  personalGrowth: {
    label: 'Pertumbuhan diri',
    description: 'Belajar dari pengalaman dan berani mencoba hal baru.',
  },
}

export const SCORE_LABELS: Record<number, string> = {
  1: 'Perlu banyak perbaikan',
  2: 'Mulai membaik',
  3: 'Cukup konsisten',
  4: 'Berkembang baik',
  5: 'Konsisten dan menyatu',
}

export const ASSESSMENT_DISCLAIMER =
  'Skor ini adalah refleksi diri yang subjektif, bukan diagnosis psikologis. Bila kamu merasa berat dalam waktu lama, bicaralah dengan psikolog atau dokter.'
