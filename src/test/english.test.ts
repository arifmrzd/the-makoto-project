import { afterEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_HABITS } from '@/constants/habits'
import { WEEKS } from '@/constants/weeks'
import { db } from '@/db/database'
import { greetingFor } from '@/hooks/useClock'
import { parseBackup } from '@/services/backupService'
import { createHabit, listHabits, updateHabit } from '@/services/habitService'
import { getWeekDetail, listPhases, listTasks, listWeeks, saveWeekReflection } from '@/services/journeyService'
import { completeOnboarding } from '@/services/onboardingService'
import { showReminder } from '@/services/reminderService'
import { habitSchema, phaseSchema, taskSchema, weekSchema } from '@/types/entities'
import { formatScore } from '@/utils/assessmentStats'
import { formatDate, formatRange, formatTimestamp } from '@/utils/date'
import { describeProgram } from '@/utils/program'
import { freshDatabase, onboard, TODAY } from './db'

// Runs before the imports above. The language is fixed as soon as a module reads it.
vi.hoisted(() => {
  document.documentElement.lang = 'en'
})

freshDatabase()

describe('the program in English', () => {
  /** Every text in a row, without ids and dates. */
  const texts = (row: object) =>
    Object.entries(row)
      .filter(([key]) => ['name', 'title', 'description', 'topics', 'objective', 'guidance', 'successCriteria', 'reflectionPrompt'].includes(key))
      .flatMap(([, value]) => value as string | string[])

  it('shows every built-in text in English and leaves the stored rows alone', async () => {
    await onboard()
    const stored = [db.phases, db.weeks, db.tasks, db.habits].map((table) => table.toArray())
    const before = (await Promise.all(stored)).flat()
    const shown = [...(await listPhases()), ...(await listWeeks()), ...(await listTasks()), ...(await listHabits())]

    expect(shown).toHaveLength(before.length)
    for (const row of shown) {
      const original = before.find(({ id }) => id === row.id)!
      expect(texts(row)).toHaveLength(texts(original).length)
      expect(texts(row).filter((text) => texts(original).includes(text))).toEqual([])
    }
    expect(shown.map(({ id }) => id)).toContain((await getWeekDetail(1))!.week.id)
    expect(before.find(({ id }) => id === shown.at(-1)!.id)).toMatchObject(DEFAULT_HABITS.at(-1)!)
  })

  it('is valid data, so a form or a backup accepts it', async () => {
    await onboard()
    ;(await listPhases()).forEach((row) => phaseSchema.parse(row))
    ;(await listWeeks()).forEach((row) => weekSchema.parse(row))
    ;(await listTasks()).forEach((row) => taskSchema.parse(row))
    ;(await listHabits()).forEach((row) => habitSchema.parse(row))
  })

  it('shows one week with its phase and tasks in the same language', async () => {
    await onboard()
    const detail = (await getWeekDetail(1))!
    expect(detail.phase?.name).toBe('Foundation')
    expect(WEEKS[0]!.title).not.toBe(detail.week.title)
    expect(detail.tasks.map(({ title }) => title)).not.toEqual([...WEEKS[0]!.dailyTasks, ...WEEKS[0]!.weeklyTasks])
  })

  it('never translates what the user wrote', async () => {
    await onboard()
    const [first] = await listHabits()
    await updateHabit(first!.id, { name: 'Bangun jam lima', description: first!.description })
    await createHabit(DEFAULT_HABITS[1]!, TODAY)
    const { week } = (await getWeekDetail(1))!
    await saveWeekReflection(week.id, WEEKS[0]!.reflectionPrompt)

    const habits = await listHabits()
    expect(habits[0]).toMatchObject({ name: 'Bangun jam lima', description: first!.description })
    expect(habits.at(-1)).toMatchObject(DEFAULT_HABITS[1]!)
    expect((await getWeekDetail(1))!.week.reflection).toBe(WEEKS[0]!.reflectionPrompt)
  })
})

describe('dates, numbers, and counted things in English', () => {
  it('writes the day first and uses a decimal point', () => {
    // The comma depends on the version of the browser's language data.
    expect(formatDate('2027-01-06', 'full')).toMatch(/^Wednesday,? 6 January 2027$/)
    expect(formatRange('2026-12-28', '2027-01-03')).toBe('28 Dec to 3 Jan')
    expect(formatRange('2026-12-21', '2026-12-27', 'long')).toBe('21 to 27 December 2026')
    expect(formatTimestamp('2027-01-06T13:05:00.000Z')).toBe('6 January 2027 at 20:05')
    expect(formatScore(3.4)).toBe('3.4')
  })

  it.each([
    [3, 'Good evening'],
    [4, 'Good morning'],
    [11, 'Good morning'],
    [12, 'Good afternoon'],
    [17, 'Good afternoon'],
    [18, 'Good evening'],
  ])('at %d says %s', (hour, greeting) => {
    expect(greetingFor(hour)).toBe(greeting)
  })

  it('describes the program, with one day in the singular', async () => {
    await onboard()
    const phases = await listPhases()
    expect(describeProgram('2027-01-04', '2027-01-27', phases)).toBe('Week 4 of 12, Composure phase')
    expect(describeProgram('2027-01-04', '2027-01-01', phases)).toBe('The program starts on 4 January 2027, in 3 days')
    expect(describeProgram('2027-01-04', '2027-01-03', phases)).toBe('The program starts on 4 January 2027, in 1 day')
    expect(describeProgram('2027-01-04', '2027-03-29', phases)).toBe('The 12-week schedule is over')
  })
})

describe('messages in English', () => {
  afterEach(() => void vi.unstubAllGlobals())

  it('explains rejected input and files', async () => {
    const input = { displayName: ' ', motto: 'Calm', startDate: TODAY }
    await expect(completeOnboarding(input, TODAY)).rejects.toThrow('Enter a name')
    expect(() => parseBackup('{}')).toThrow('This file is not a THE MAKOTO PROJECT backup.')
  })

  it('reminds in English', async () => {
    const showNotification = vi.fn(() => Promise.resolve())
    vi.stubGlobal('Notification', { permission: 'granted' })
    vi.stubGlobal('navigator', { serviceWorker: { ready: Promise.resolve({ showNotification }) } })
    await onboard()
    await showReminder(TODAY)
    expect(showNotification).toHaveBeenCalledExactlyOnceWith(
      'Time to look back on your day',
      expect.objectContaining({ body: '7 habits are still open today.' }),
    )
  })
})
