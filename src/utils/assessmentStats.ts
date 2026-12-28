import { DIMENSIONS, type Scores } from '@/types/entities'
import { locale } from './language'

export function averageScore(scores: Scores): number {
  return DIMENSIONS.reduce((sum, dimension) => sum + scores[dimension], 0) / DIMENSIONS.length
}

const oneDecimal = new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })

export const formatScore = (score: number) => oneDecimal.format(score)
