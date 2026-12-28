import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { TaskList } from '@/components/journey/TaskList'
import { Button, buttonClass } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Loading, ProgressBar } from '@/components/ui/feedback'
import { PageHeader } from '@/components/ui/PageHeader'
import { SaveStatus } from '@/components/ui/SaveStatus'
import { useApp } from '@/hooks/useApp'
import { useAutosave } from '@/hooks/useAutosave'
import { useJourney, useWeekDetail } from '@/hooks/useData'
import { saveWeekReflection, setWeekCompleted } from '@/services/journeyService'
import { attempt } from '@/stores/uiStore'
import type { Week } from '@/types/entities'
import { formatRange } from '@/utils/date'
import { nextWeek, weekProgress } from '@/utils/journeyStats'
import { t } from '@/utils/language'
import { TOTAL_WEEKS, weekDates } from '@/utils/program'
import { NotFoundPage } from './NotFoundPage'

export function WeekDetailPage() {
  const number = Number(useParams().number)
  const { profile, today } = useApp()
  const detail = useWeekDetail(number)
  const journey = useJourney()
  if (detail === undefined || !journey) return <Loading />
  if (detail === null) return <NotFoundPage />

  const { week, phase, tasks } = detail
  const { from, to } = weekDates(profile.startDate, number)
  const progress = weekProgress(tasks)
  const recommended = nextWeek(journey.weeks)

  return (
    <>
      <PageHeader
        title={week.title}
        description={`${t(`Minggu ${number}, fase ${phase?.name}`, `Week ${number}, ${phase?.name} phase`)}. ${formatRange(from, to, 'long')}.`}
        back={{ to: '/journey', label: t('Perjalanan', 'Journey') }}
      />
      {recommended && recommended.number < number && !week.completedAt && (
        <p className="mb-6 max-w-prose rounded-control border border-line-strong px-4 py-3 text-sm text-silver">
          {t('Urutan yang disarankan: tutup dulu', 'Suggested order: first complete')}{' '}
          <Link to={`/journey/week/${recommended.number}`} className="text-accent underline underline-offset-2">
            {t('minggu', 'week')} {recommended.number}, {recommended.title}
          </Link>
          {t(
            '. Kamu tetap bisa membaca dan mengerjakan minggu ini sekarang.',
            '. You can still read this week and work on it now.',
          )}
        </p>
      )}
      <p className="mb-8 max-w-prose text-lg text-silver">{week.description}</p>

      <div className="grid items-start gap-x-12 gap-y-8 lg:grid-cols-[1fr_minmax(0,24rem)]">
        <Card title={t('Tugas', 'Tasks')} className="lg:sticky lg:top-10 lg:col-start-2">
          <ProgressBar value={progress.percent} label={`${t('Progres minggu', 'Progress in week')} ${number}`} />
          <p className="mt-2 mb-4 text-sm text-muted">
            {t(
              `${progress.done} dari ${progress.target} langkah. Centang mencatat tanggal hari ini.`,
              `${progress.done} of ${progress.target} steps. Checking a task records today's date.`,
            )}
          </p>
          <TaskList tasks={tasks} date={today} />
          <div className="mt-5 border-t border-line pt-5">
            {week.completedAt ? (
              <>
                <p className="mb-3 text-sm text-silver">
                  {t('Minggu ini sudah kamu tutup.', 'You have completed this week.')}
                </p>
                <Button
                  onClick={() =>
                    void attempt(setWeekCompleted(week.id, false), t('Minggu dibuka lagi.', 'Week reopened.'))
                  }
                >
                  {t('Buka lagi', 'Reopen')}
                </Button>
              </>
            ) : (
              <>
                <p className="mb-3 text-sm text-silver">
                  {progress.percent === 100
                    ? t(
                        'Semua langkah tercapai. Cocokkan dengan tanda berhasil, lalu tutup minggunya.',
                        'All steps are done. Compare them with the signs of success, then complete the week.',
                      )
                    : t(
                        'Kamu boleh menutup minggu walau belum semua langkah tercapai.',
                        'You can complete the week even if not every step is done.',
                      )}
                </p>
                <Button
                  variant={progress.percent === 100 ? 'primary' : 'secondary'}
                  onClick={() =>
                    void attempt(
                      setWeekCompleted(week.id, true),
                      t(`Minggu ${number} selesai.`, `Week ${number} complete.`),
                    )
                  }
                >
                  {t('Tandai minggu selesai', 'Mark week as complete')}
                </Button>
              </>
            )}
          </div>
        </Card>

        <div className="flex max-w-prose flex-col gap-8 lg:col-start-1 lg:row-start-1">
          <section>
            <h2 className="text-xl">{t('Tujuan', 'Goal')}</h2>
            <p className="mt-2 text-silver">{week.objective}</p>
          </section>
          <section>
            <h2 className="text-xl">{t('Panduan', 'Guidance')}</h2>
            <ul className="mt-2 flex flex-col gap-3 text-silver">
              {week.guidance.map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="text-xl">{t('Tanda berhasil', 'Signs of success')}</h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-silver marker:text-muted">
              {week.successCriteria.map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ul>
          </section>
          <WeekReflection key={week.id} week={week} />
        </div>
      </div>

      <nav aria-label={t('Pindah minggu', 'Change week')} className="mt-12 flex flex-wrap justify-between gap-3">
        {number > 1 ? (
          <Link to={`/journey/week/${number - 1}`} className={buttonClass()}>
            {t('Minggu', 'Week')} {number - 1}
          </Link>
        ) : (
          <span />
        )}
        {number < TOTAL_WEEKS && (
          <Link to={`/journey/week/${number + 1}`} className={buttonClass()}>
            {t('Minggu', 'Week')} {number + 1}
          </Link>
        )}
      </nav>
    </>
  )
}

function WeekReflection({ week }: { week: Week }) {
  const [text, setText] = useState(week.reflection)
  const { status } = useAutosave(text, (value, closing) =>
    saveWeekReflection(week.id, value, closing ? week : undefined),
  )
  return (
    <section>
      <h2 className="text-xl">{t('Refleksi', 'Reflection')}</h2>
      <label htmlFor="week-reflection" className="mt-2 mb-3 block text-silver">
        {week.reflectionPrompt}
      </label>
      <textarea
        id="week-reflection"
        className="control min-h-36 field-sizing-content"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <div className="mt-2">
        <SaveStatus status={status} />
      </div>
    </section>
  )
}
