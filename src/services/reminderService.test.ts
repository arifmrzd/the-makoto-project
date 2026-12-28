import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { db } from '@/db/database'
import { freshDatabase, onboard, TODAY } from '@/test/db'
import { setHabitCompletion } from './habitService'
import { reminderDue, showReminder } from './reminderService'

describe('reminderDue', () => {
  const at = (time: string, day = '2027-01-06') => new Date(`${day}T${time}+07:00`)

  it('is due once, on the first check after the time was reached', () => {
    expect(reminderDue('21:00', at('20:59:50'), at('21:00:10'))).toBe(true)
    expect(reminderDue('21:00', at('21:00:10'), at('21:00:30'))).toBe(false)
  })

  it('counts the exact minute', () => {
    expect(reminderDue('21:00', at('20:59:59'), at('21:00:00'))).toBe(true)
  })

  it('is not due when the app was opened after the time', () => {
    expect(reminderDue('21:00', at('21:30:00'), at('21:30:20'))).toBe(false)
  })

  it('still comes when the device slept past the time', () => {
    expect(reminderDue('21:00', at('20:00:00'), at('22:15:00'))).toBe(true)
  })

  it('skips the reminder of a day that is already over', () => {
    expect(reminderDue('21:00', at('20:00:00'), at('07:00:00', '2027-01-07'))).toBe(false)
  })
})

describe('showReminder', () => {
  freshDatabase()
  const showNotification = vi.fn(() => Promise.resolve())

  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(`${TODAY}T21:00:00+07:00`) })
    vi.stubGlobal('Notification', { permission: 'granted' })
    vi.stubGlobal('navigator', { serviceWorker: { ready: Promise.resolve({ showNotification }) } })
    await onboard()
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    showNotification.mockClear()
  })

  it('says how many habits are still open today', async () => {
    const [first, second] = await db.habits.toArray()
    await setHabitCompletion(first!.id, TODAY, true)
    await setHabitCompletion(second!.id, TODAY, false)
    await showReminder(TODAY)
    expect(showNotification).toHaveBeenCalledExactlyOnceWith(
      expect.any(String),
      expect.objectContaining({ body: '6 kebiasaan belum ditandai hari ini.' }),
    )
  })

  it('stays quiet when every habit is done', async () => {
    for (const { id } of await db.habits.toArray()) await setHabitCompletion(id, TODAY, true)
    await showReminder(TODAY)
    expect(showNotification).not.toHaveBeenCalled()
  })

  it('stays quiet when the permission was withdrawn', async () => {
    vi.stubGlobal('Notification', { permission: 'denied' })
    await showReminder(TODAY)
    expect(showNotification).not.toHaveBeenCalled()
  })
})
