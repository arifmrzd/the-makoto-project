import { Link } from 'react-router'
import { HabitChecklist } from '@/components/habits/HabitChecklist'
import { FocusCard } from '@/components/home/FocusCard'
import { HomeHero } from '@/components/home/HomeHero'
import { QuickActions } from '@/components/home/QuickActions'
import { RecentJournalCard } from '@/components/home/RecentJournalCard'
import { StreakCard } from '@/components/habits/StreakCard'
import { WeekCard } from '@/components/home/WeekCard'
import { linkClass } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Loading } from '@/components/ui/feedback'
import { usePageTitle } from '@/components/ui/PageHeader'
import { useApp } from '@/hooks/useApp'
import { useDailyNote, useHabitData, useJournals, useJourney } from '@/hooks/useData'
import { overallStreaks } from '@/utils/habitStats'
import { t } from '@/utils/language'
import { getProgramPosition } from '@/utils/program'

export function HomePage() {
  usePageTitle(t('Beranda', 'Home'))
  const { profile, settings, today } = useApp()
  const habitData = useHabitData()
  const journey = useJourney()
  const note = useDailyNote(today)
  const journals = useJournals()

  if (!habitData || !journey || note === undefined || !journals) return <Loading />
  const { habits, logs } = habitData

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-12">
      <div className="mb-3 sm:col-span-2 lg:col-span-7">
        <HomeHero habits={habits} logs={logs} phases={journey.phases} />
      </div>
      <Card
        title={t('Kebiasaan hari ini', "Today's habits")}
        className="sm:col-span-2 lg:col-span-5"
        action={
          <Link to="/habits" className={`${linkClass} -my-2.5 -mr-2 px-2`}>
            {t('Kelola', 'Manage')}
          </Link>
        }
      >
        <HabitChecklist habits={habits} logs={logs} date={today} />
      </Card>
      <FocusCard key={today} date={today} stored={note} className="sm:col-span-2 lg:col-span-5" />
      <WeekCard
        weeks={journey.weeks}
        tasks={journey.tasks}
        position={getProgramPosition(profile.startDate, today)}
        className="lg:col-span-4"
      />
      <StreakCard
        streaks={overallStreaks(habits, logs, today, settings.successThreshold)}
        className="lg:col-span-3"
      />
      <RecentJournalCard journal={journals[0]} className="sm:col-span-2 lg:col-span-7" />
      <QuickActions today={today} className="sm:col-span-2 lg:col-span-5" />
    </div>
  )
}
