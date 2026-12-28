import type { Assessment } from '@/types/entities'
import type { WeekSummary } from '@/utils/analytics'
import { formatScore } from '@/utils/assessmentStats'
import { formatRange } from '@/utils/date'

interface WeeklyTableProps {
  weeks: WeekSummary[]
  scoreOf: (assessment: Assessment) => number
}

const COLUMNS = ['Kebiasaan', 'Tugas', 'Jurnal', 'Skor']

export function WeeklyTable({ weeks, scoreOf }: WeeklyTableProps) {
  return (
    <table className="w-full text-xs sm:text-sm">
      <caption className="sr-only">Kebiasaan, tugas, jurnal, dan skor tiap minggu, terbaru di atas</caption>
      <thead>
        <tr className="border-b border-line text-muted">
          <th scope="col" className="py-2 text-left font-normal">
            Minggu
          </th>
          {COLUMNS.map((column) => (
            <th key={column} scope="col" className="py-2 pl-2 text-right font-normal">
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-line">
        {weeks.toReversed().map(({ number, from, to, habitRate, recordedDays, tasks, journals, assessment }) => (
          <tr key={from}>
            <th scope="row" className="py-2.5 text-left font-normal">
              {number && <span className="block text-sm font-medium whitespace-nowrap">Minggu {number}</span>}
              <span className="text-silver">{formatRange(from, to)}</span>
            </th>
            <td className="py-2.5 pl-2 text-right">
              {habitRate === null ? (
                <Missing>tidak ada catatan</Missing>
              ) : (
                <>
                  <span className="numeric">{habitRate}%</span>
                  <span className="block text-xs text-muted">{recordedDays} hari tercatat</span>
                </>
              )}
            </td>
            <td className="numeric pl-2 text-right">{tasks}</td>
            <td className="numeric pl-2 text-right">{journals}</td>
            <td className="pl-2 text-right">
              {assessment ? (
                <span className="numeric">{formatScore(scoreOf(assessment))}</span>
              ) : (
                <Missing>belum diisi</Missing>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function Missing({ children }: { children: string }) {
  return <span className="text-xs text-muted">{children}</span>
}
