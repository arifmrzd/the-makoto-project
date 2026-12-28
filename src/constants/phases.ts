export interface PhaseContent {
  number: number
  name: string
  description: string
  /** Lowercase, because they are shown joined into one sentence. */
  topics: string[]
}

export const PHASES: PhaseContent[] = [
  {
    number: 1,
    name: 'Fondasi',
    description:
      'Sebelum mengubah apa pun, kamu belajar melihat diri sendiri dengan jujur: emosi apa yang muncul, apa pemicunya, dan bagaimana rasanya tenang tanpa layar.',
    topics: [
      'kesadaran emosi',
      'mengamati diri',
      'memahami reaksi pribadi',
      'nyaman dalam kesendirian',
      'mengurangi distraksi',
    ],
  },
  {
    number: 2,
    name: 'Ketenangan',
    description:
      'Ketenangan diuji saat ada orang lain. Fase ini melatih cara bicara, mendengar, menerima kritik, berbeda pendapat, dan menjaga batasan.',
    topics: [
      'komunikasi yang tenang',
      'mendengarkan secara aktif',
      'menghadapi kritik',
      'berbeda pendapat dengan hormat',
      'batasan pribadi',
    ],
  },
  {
    number: 3,
    name: 'Kemandirian',
    description:
      'Mandiri berarti bisa memutuskan, menepati, dan belajar dengan tenaga sendiri, sambil tetap tahu kapan perlu meminta bantuan.',
    topics: [
      'keputusan mandiri',
      'disiplin',
      'konsistensi',
      'menuntaskan tanggung jawab',
      'keterampilan pribadi',
    ],
  },
  {
    number: 4,
    name: 'Integrasi',
    description:
      'Semua latihan bertemu di sini. Kamu menjaga kestabilan di hari berat, hadir untuk orang lain, dan menilai seberapa jauh kamu berjalan.',
    topics: [
      'kestabilan emosi',
      'empati dan kesetiaan',
      'integrasi kebiasaan',
      'mengambil inisiatif',
      'evaluasi pertumbuhan',
    ],
  },
]
