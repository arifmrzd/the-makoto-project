import { useLiveQuery } from 'dexie-react-hooks'
import { listAssessments } from '@/services/assessmentService'
import { countRecords, createBackup } from '@/services/backupService'
import { getDailyNote } from '@/services/dailyNoteService'
import { listHabitLogs, listHabits } from '@/services/habitService'
import { getJournal, listJournals } from '@/services/journalService'
import { getWeekDetail, listPhases, listTasks, listWeeks } from '@/services/journeyService'
import type { DateKey } from '@/types/entities'

// Every hook returns `undefined` while loading, and `null` when a single record does not exist.

export function useHabitData() {
  return useLiveQuery(async () => {
    const [habits, logs] = await Promise.all([listHabits(), listHabitLogs()])
    return { habits, logs }
  })
}

export function useJourney() {
  return useLiveQuery(async () => {
    const [phases, weeks, tasks] = await Promise.all([listPhases(), listWeeks(), listTasks()])
    return { phases, weeks, tasks }
  })
}

export const useWeekDetail = (number: number) => useRecord(number, getWeekDetail)

export const useDailyNote = (date: DateKey) => useRecord(date, getDailyNote)

export const useJournals = () => useLiveQuery(listJournals)

export const useJournal = (id: string) => useRecord(id, getJournal)

export const useAssessments = () => useLiveQuery(listAssessments)

export const useRecordCounts = () => useLiveQuery(async () => countRecords((await createBackup()).data))

/** `useLiveQuery` keeps the previous key's result until the new one loads, so results carry their key. */
function useRecord<K extends string | number, T>(key: K, load: (key: K) => Promise<T | null | undefined>) {
  const result = useLiveQuery(async () => ({ key, record: (await load(key)) ?? null }), [key])
  return Object.is(result?.key, key) ? result?.record : undefined
}
