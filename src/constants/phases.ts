export interface PhaseContent {
  number: number
  name: string
  description: string
  /** Lowercase, because they are shown joined into one sentence. */
  topics: string[]
}

/** Stored as they are. `localize` in db/seed.ts shows the English ones. */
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

export const PHASES_EN: PhaseContent[] = [
  {
    number: 1,
    name: 'Foundation',
    description:
      'Before changing anything, you learn to look at yourself honestly: which emotions come up, what sets them off, and what calm feels like without a screen.',
    topics: [
      'emotional awareness',
      'self-observation',
      'understanding personal reactions',
      'comfortable solitude',
      'reducing unnecessary distractions',
    ],
  },
  {
    number: 2,
    name: 'Composure',
    description:
      'Calm is tested when other people are around. This phase trains how you speak, listen, take criticism, disagree, and keep your boundaries.',
    topics: [
      'calm communication',
      'active listening',
      'handling criticism',
      'respectful disagreement',
      'personal boundaries',
    ],
  },
  {
    number: 3,
    name: 'Independence',
    description:
      'Being independent means you can decide, follow through, and learn on your own, and still know when to ask for help.',
    topics: [
      'independent decision-making',
      'discipline',
      'consistency',
      'completing responsibilities',
      'personal skill development',
    ],
  },
  {
    number: 4,
    name: 'Integration',
    description:
      'All the practice comes together here. You stay steady on hard days, show up for other people, and look at how far you have come.',
    topics: [
      'emotional stability',
      'empathy and loyalty',
      'habit integration',
      'taking initiative',
      'evaluating personal growth',
    ],
  },
]
