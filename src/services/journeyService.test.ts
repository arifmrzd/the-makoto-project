import { beforeEach, describe, expect, it } from 'vitest'
import { onboard, TODAY, freshDatabase } from '@/test/db'
import { getWeekDetail, listWeeks, saveWeekReflection, setTaskDone, setWeekCompleted } from './journeyService'

freshDatabase()
beforeEach(() => onboard())

describe('getWeekDetail', () => {
  it('returns the week with its phase and ordered tasks', async () => {
    const detail = await getWeekDetail(5)
    expect(detail).toMatchObject({ week: { number: 5 }, phase: { number: 2 } })
    expect(detail?.tasks.map(({ order }) => order)).toEqual([0, 1, 2, 3])
  })

  it.each([0, 13, 1.5, Number.NaN])('returns null for week %s, which does not exist', async (number) => {
    expect(await getWeekDetail(number)).toBeNull()
  })
})

describe('setTaskDone', () => {
  it('records each day of a daily task once', async () => {
    const daily = (await getWeekDetail(1))!.tasks.find(({ cadence }) => cadence === 'daily')!
    await setTaskDone(daily.id, TODAY, true)
    await setTaskDone(daily.id, TODAY, true)
    await setTaskDone(daily.id, '2027-01-04', true)
    const read = async () => (await getWeekDetail(1))!.tasks.find(({ id }) => id === daily.id)!.completedDates
    expect(await read()).toEqual(['2027-01-04', TODAY])
    await setTaskDone(daily.id, TODAY, false)
    expect(await read()).toEqual(['2027-01-04'])
  })

  it('clears a weekly task no matter which day it was done', async () => {
    const weekly = (await getWeekDetail(1))!.tasks.find(({ cadence }) => cadence === 'weekly')!
    await setTaskDone(weekly.id, '2027-01-04', true)
    await setTaskDone(weekly.id, TODAY, true)
    const read = async () => (await getWeekDetail(1))!.tasks.find(({ id }) => id === weekly.id)!.completedDates
    expect(await read()).toEqual(['2027-01-04'])
    await setTaskDone(weekly.id, TODAY, false)
    expect(await read()).toEqual([])
  })
})

describe('closing a week', () => {
  it('can be closed and reopened, in any order', async () => {
    const { week } = (await getWeekDetail(6))!
    await setWeekCompleted(week.id, true)
    expect((await listWeeks()).filter(({ completedAt }) => completedAt).map(({ number }) => number)).toEqual([6])
    await setWeekCompleted(week.id, false)
    expect((await getWeekDetail(6))!.week.completedAt).toBeNull()
  })

  it('stores the reflection', async () => {
    const { week } = (await getWeekDetail(2))!
    await saveWeekReflection(week.id, 'Aku cepat marah saat lapar.')
    expect((await getWeekDetail(2))!.week.reflection).toBe('Aku cepat marah saat lapar.')
  })

  it('stores the reflection without reading first when the page is closing', async () => {
    const { week } = (await getWeekDetail(2))!
    await saveWeekReflection(week.id, 'Hampir hilang.', { ...week, title: 'Dari layar' })
    expect((await getWeekDetail(2))!.week).toMatchObject({ reflection: 'Hampir hilang.', title: 'Dari layar' })
  })
})
