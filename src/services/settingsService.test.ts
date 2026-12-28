import { beforeEach, describe, expect, it } from 'vitest'
import { onboard, freshDatabase } from '@/test/db'
import { getProfile, updateProfile } from './profileService'
import { getSettings, updateSettings } from './settingsService'

freshDatabase()
beforeEach(() => onboard())

describe('updateSettings', () => {
  it('changes only what was given', async () => {
    await updateSettings({ successThreshold: 80 })
    expect(await getSettings()).toMatchObject({ successThreshold: 80, theme: 'dark' })
  })

  it.each([{ successThreshold: 0 }, { successThreshold: 101 }, { reminderTime: '25:00' }])(
    'rejects %o',
    async (patch) => {
      await expect(updateSettings(patch)).rejects.toThrow()
      expect(await getSettings()).toMatchObject({ successThreshold: 70 })
    },
  )
})

describe('updateProfile', () => {
  it('stores valid changes and rejects an empty name', async () => {
    await updateProfile({ displayName: 'Makoto', motto: 'Tenang', startDate: '2027-02-01' })
    expect(await getProfile()).toMatchObject({ displayName: 'Makoto', startDate: '2027-02-01' })
    await expect(updateProfile({ displayName: '', motto: 'Tenang', startDate: '2027-02-01' })).rejects.toThrow(
      'Nama wajib diisi',
    )
    expect(await getProfile()).toMatchObject({ displayName: 'Makoto' })
  })
})
