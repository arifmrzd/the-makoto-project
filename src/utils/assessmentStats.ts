import { DIMENSIONS, type Scores } from '@/types/entities'

export function averageScore(scores: Scores): number {
  return DIMENSIONS.reduce((sum, dimension) => sum + scores[dimension], 0) / DIMENSIONS.length
}

const oneDecimal = new Intl.NumberFormat('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

export const formatScore = (score: number) => oneDecimal.format(score)
