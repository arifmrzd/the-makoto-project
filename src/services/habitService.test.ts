import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_HABITS_EN } from '@/constants/habits'
import { db } from '@/db/database'
import { onboard, TODAY, freshDatabase } from '@/test/db'
import { overallStreaks } from '@/utils/habitStats'
import {
  archiveHabit,
  createHabit,
  listHabits,
  restoreHabit,
  setHabitCompletion,
  updateHabit,
} from './habitService'

freshDatabase()

beforeEach(async () => {
  // Only the clock is faked: IndexedDB still needs real timers.
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(`${TODAY}T10:00:00`) })
  await onboard()
})
afterEach(() => void vi.useRealTimers())

const firstHabit = async () => (await listHabits())[0]!

describe('setHabitCompletion', () => {
  it('stores one row per habit and date, however often it is called', async () => {
    const { id } = await firstHabit()
    await Promise.all([
      setHabitCompletion(id, TODAY, true),
      setHabitCompletion(id, TODAY, true),
      setHabitCompletion(id, TODAY, true),
    ])
    expect(await db.habitLogs.toArray()).toMatchObject([{ habitId: id, date: TODAY, completed: true }])
  })

  it('keeps the row as recorded when the habit is unchecked', async () => {
    const { id } = await firstHabit()
    await setHabitCompletion(id, TODAY, true)
    await setHabitCompletion(id, TODAY, false)
    expect(await db.habitLogs.toArray()).toMatchObject([{ habitId: id, date: TODAY, completed: false }])
  })

  it('refuses future dates, broken dates, and unknown habits', async () => {
    const { id } = await firstHabit()
    await expect(setHabitCompletion(id, '2027-01-07', true)).rejects.toThrow('belum tiba')
    await expect(setHabitCompletion(id, '2027-02-31', true)).rejects.toThrow('Tanggal tidak valid')
    await expect(setHabitCompletion(crypto.randomUUID(), TODAY, true)).rejects.toThrow('tidak ditemukan')
    expect(await db.habitLogs.count()).toBe(0)
  })
})

describe('custom habits', () => {
  it('adds a habit after the existing ones, active from today', async () => {
    await createHabit({ name: ' Minum air ', description: '' }, TODAY)
    expect((await listHabits()).at(-1)).toMatchObject({
      name: 'Minum air',
      order: 7,
      activePeriods: [{ from: TODAY, to: null }],
    })
  })

  it('edits the name without touching history', async () => {
    const { id, activePeriods } = await firstHabit()
    await setHabitCompletion(id, TODAY, true)
    await updateHabit(id, { name: 'Rencana pagi', description: 'Tiga baris' })
    expect(await db.habits.get(id)).toMatchObject({ name: 'Rencana pagi', activePeriods })
    expect(await db.habitLogs.count()).toBe(1)
  })

  it('shows a built-in text in this language again after an edit in the other one', async () => {
    const { id, name } = await firstHabit()
    await updateHabit(id, { name: DEFAULT_HABITS_EN[0]!.name, description: 'Three lines' })
    expect(await firstHabit()).toMatchObject({ name, description: 'Three lines' })
  })

  it('rejects an empty name', async () => {
    await expect(createHabit({ name: '   ', description: '' }, TODAY)).rejects.toThrow('wajib diisi')
    expect(await db.habits.count()).toBe(7)
  })
})

describe('archiving', () => {
  it('ends the active period yesterday and keeps the logs', async () => {
    const { id } = await firstHabit()
    await setHabitCompletion(id, '2027-01-05', true)
    await archiveHabit(id, TODAY)
    expect((await db.habits.get(id))?.activePeriods).toEqual([{ from: '2027-01-04', to: '2027-01-05' }])
    expect(await db.habitLogs.count()).toBe(1)
  })

  it('still counts today when the habit was already done today', async () => {
    const { id } = await firstHabit()
    await setHabitCompletion(id, TODAY, true)
    await archiveHabit(id, TODAY)
    expect((await db.habits.get(id))?.activePeriods).toEqual([{ from: '2027-01-04', to: TODAY }])
  })

  it('leaves no active period for a habit created and archived on the same day', async () => {
    const habit = await createHabit({ name: 'Salah buat', description: '' }, TODAY)
    await archiveHabit(habit.id, TODAY)
    expect((await db.habits.get(habit.id))?.activePeriods).toEqual([])
  })

  it('continues the same period when restored right away, or opens a new one later', async () => {
    const { id } = await firstHabit()
    await archiveHabit(id, TODAY)
    await restoreHabit(id, TODAY)
    expect((await db.habits.get(id))?.activePeriods).toEqual([{ from: '2027-01-04', to: null }])

    await archiveHabit(id, TODAY)
    await restoreHabit(id, '2027-01-20')
    expect((await db.habits.get(id))?.activePeriods).toEqual([
      { from: '2027-01-04', to: '2027-01-05' },
      { from: '2027-01-20', to: null },
    ])
  })

  it('does not change the streak that was already earned', async () => {
    const habits = await listHabits()
    for (const date of ['2027-01-04', '2027-01-05']) {
      for (const habit of habits.slice(0, 5)) await setHabitCompletion(habit.id, date, true)
    }
    const measure = async () =>
      overallStreaks(await listHabits(), await db.habitLogs.toArray(), TODAY, 70)
    expect(await measure()).toEqual({ current: 2, longest: 2 })
    await archiveHabit(habits[0]!.id, TODAY)
    await archiveHabit(habits[1]!.id, TODAY)
    expect(await measure()).toEqual({ current: 2, longest: 2 })
  })
})
