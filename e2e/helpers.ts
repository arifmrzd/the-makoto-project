import { expect, type Page } from '@playwright/test'

/** Wednesday evening in the first program week. */
export const NOW = '2027-01-06T20:00:00+07:00'
export const START = '2027-01-04'

/** Freezes the date, fills in the onboarding form, and ends on the dashboard. */
export async function onboard(page: Page, { name = 'Arif', start = START, now = NOW, url = '/' } = {}) {
  await page.clock.setFixedTime(now)
  await page.goto(url)
  await page.getByRole('button', { name: 'Lihat programnya' }).click()
  await page.getByRole('button', { name: 'Siapkan program saya' }).click()
  await page.getByLabel('Nama panggilan').fill(name)
  await page.getByLabel('Tanggal mulai program').fill(start)
  await page.getByRole('button', { name: 'Mulai program' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(`Selamat malam, ${name}`)
}

export const openPage = (page: Page, path: string) => page.goto(`/#${path}`)

export const DIMENSIONS = [
  'Kendali emosi', 'Komunikasi', 'Kemandirian', 'Disiplin', 'Kepercayaan diri', 'Empati', 'Pertumbuhan diri',
]

export async function assess(page: Page, score: number, empathy: number) {
  await openPage(page, '/analytics/assessment')
  for (const name of DIMENSIONS) {
    const value = name === 'Empati' ? empathy : score
    await page.getByRole('group', { name }).getByRole('radio', { name: new RegExp(`^${value},`) }).check()
  }
  await page.getByRole('button', { name: 'Simpan asesmen' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Analitik')
}

/** The checklist card on the dashboard. */
export const todayList = (page: Page) => page.getByRole('region', { name: 'Kebiasaan hari ini' })

export const navigateTo = (page: Page, name: string) =>
  page.getByRole('navigation', { name: 'Navigasi utama' }).getByRole('link', { name }).click()
