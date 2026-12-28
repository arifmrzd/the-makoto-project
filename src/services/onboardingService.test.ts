import { describe, expect, it } from 'vitest'
import { db } from '@/db/database'
import { onboard, TODAY, freshDatabase } from '@/test/db'
import { habitSchema, phaseSchema, taskSchema, weekSchema } from '@/types/entities'
import { completeOnboarding } from './onboardingService'

freshDatabase()

const input = { displayName: ' Arif ', motto: 'Tenang', startDate: '2027-01-04' }

describe('completeOnboarding', () => {
  it('stores the profile and marks onboarding as done', async () => {
    await completeOnboarding(input, TODAY)
    expect(await db.userProfile.toArray()).toMatchObject([
      { displayName: 'Arif', motto: 'Tenang', startDate: '2027-01-04' },
    ])
    const [settings] = await db.appSettings.toArray()
    expect(settings).toMatchObject({ successThreshold: 70, theme: 'dark' })
    expect(settings?.onboardingCompletedAt).not.toBeNull()
  })

  it('seeds four phases, twelve weeks, and seven habits that pass validation', async () => {
    await completeOnboarding(input, TODAY)
    const [phases, weeks, tasks, habits] = await Promise.all([
      db.phases.toArray(),
      db.weeks.toArray(),
      db.tasks.toArray(),
      db.habits.toArray(),
    ])
    expect([phases.length, weeks.length, habits.length]).toEqual([4, 12, 7])
    phases.forEach((row) => phaseSchema.parse(row))
    weeks.forEach((row) => weekSchema.parse(row))
    tasks.forEach((row) => taskSchema.parse(row))
    habits.forEach((row) => habitSchema.parse(row))
  })

  it('gives every week full content and both kinds of tasks', async () => {
    await completeOnboarding(input, TODAY)
    for (const week of await db.weeks.toArray()) {
      const tasks = await db.tasks.where({ weekId: week.id }).toArray()
      const texts = [week.title, week.description, week.objective, week.reflectionPrompt, ...week.guidance]
      expect(texts.every((text) => text.trim().length > 10)).toBe(true)
      expect(week.guidance.length).toBeGreaterThanOrEqual(3)
      expect(week.successCriteria.length).toBeGreaterThanOrEqual(3)
      expect(new Set(tasks.map(({ cadence }) => cadence))).toEqual(new Set(['daily', 'weekly']))
    }
  })

  it('does not duplicate or overwrite seeded rows when it runs again', async () => {
    await onboard()
    const week = await db.weeks.where({ number: 1 }).first()
    await db.weeks.update(week!.id, { reflection: 'Catatanku' })
    await onboard()
    expect(await db.weeks.count()).toBe(12)
    expect(await db.habits.count()).toBe(7)
    expect((await db.weeks.get(week!.id))?.reflection).toBe('Catatanku')
  })

  it('makes habits active from the start date when that date has passed, otherwise from today', async () => {
    await onboard('2027-01-04')
    expect((await db.habits.toArray())[0]?.activePeriods).toEqual([{ from: '2027-01-04', to: null }])
    await db.habits.clear()
    await onboard('2027-02-01')
    expect((await db.habits.toArray())[0]?.activePeriods).toEqual([{ from: TODAY, to: null }])
  })

  it('saves nothing when the input is invalid', async () => {
    await expect(completeOnboarding({ ...input, displayName: '  ' }, TODAY)).rejects.toThrow('Nama wajib diisi')
    await expect(completeOnboarding({ ...input, startDate: '0202-01-01' }, TODAY)).rejects.toThrow('Tanggal mulai')
    expect(await db.weeks.count()).toBe(0)
    expect(await db.appSettings.count()).toBe(0)
  })
})
