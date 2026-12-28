import { expect, type Page, test } from '@playwright/test'
import { DIMENSIONS, navigateTo, onboard, openPage } from './helpers'

async function assess(page: Page, score: number, empathy: number) {
  await openPage(page, '/analytics/assessment')
  for (const name of DIMENSIONS) {
    const value = name === 'Empati' ? empathy : score
    await page.getByRole('group', { name }).getByRole('radio', { name: new RegExp(`^${value},`) }).check()
  }
  await page.getByRole('button', { name: 'Simpan asesmen' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Analitik')
}

const weekCells = (page: Page, name: RegExp) =>
  page.getByRole('region', { name: 'Ringkasan tiap minggu' }).getByRole('row', { name }).getByRole('cell')

test('analytics starts empty and then shows only what was recorded', async ({ page }) => {
  await onboard(page, { start: '2026-12-21' })
  await navigateTo(page, 'Analitik')
  await expect(page.getByText('Belum ada asesmen', { exact: true })).toBeVisible()
  await expect(page.getByText('Belum ada catatan di rentang ini')).toBeVisible()
  await expect(weekCells(page, /^Minggu 1/)).toHaveText(['tidak ada catatan', '0', '0', 'belum diisi'])

  await openPage(page, '/habits/day/2026-12-22')
  const habits = page.getByRole('region', { name: 'Kebiasaan', exact: true }).getByRole('checkbox')
  await expect(habits).toHaveCount(7)
  for (let i = 0; i < 7; i++) await habits.nth(i).check()
  await openPage(page, '/habits/day/2026-12-29')
  await habits.first().check()
  await habits.first().uncheck()
  await expect(habits.first()).not.toBeChecked()

  await openPage(page, '/analytics')
  // One full day out of seven, one recorded zero, and one week without any record.
  await expect(weekCells(page, /^Minggu 1/).first()).toHaveText('14%1 hari tercatat')
  await expect(weekCells(page, /^Minggu 2/).first()).toHaveText('0%1 hari tercatat')
  await expect(weekCells(page, /^Minggu 3/).first()).toHaveText('tidak ada catatan')
  await expect(page.getByText('Tidak ada catatan, bukan nol persen')).toBeVisible()
})

test('assessments are compared, and the filters change charts and table together', async ({ page }) => {
  await onboard(page)
  await assess(page, 3, 4)
  await expect(page.getByText('Perbandingan muncul setelah asesmen kedua.')).toBeVisible()
  await page.clock.setFixedTime('2027-02-17T20:00:00+07:00')
  await page.reload()
  await assess(page, 4, 2)

  const scores = page.getByRole('region', { name: 'Tujuh dimensi' })
  await expect(scores.getByLabel('Asesmen')).toContainText('17 Februari 2027: 3,7')
  await expect(scores.getByRole('row', { name: /^Komunikasi/ }).getByRole('cell')).toHaveText(['3', '4', '+1'])
  await expect(scores.getByRole('row', { name: /^Empati/ }).getByRole('cell')).toHaveText(['4', '2', '-2'])
  await expect(scores.getByRole('row', { name: /^Rata-rata/ }).getByRole('cell')).toHaveText(['3,1', '3,7', '+0,6'])
  await scores.getByLabel('Dibandingkan dengan').selectOption('Tanpa pembanding')
  await expect(scores.getByRole('columnheader', { name: 'Selisih' })).toBeHidden()

  await expect(weekCells(page, /^Minggu 7/).last()).toHaveText('3,7')
  await page.getByLabel('Skor yang ditampilkan').selectOption('Empati')
  await expect(weekCells(page, /^Minggu 7/).last()).toHaveText('2,0')
  await expect(page.getByText('Empati, skala 1 sampai 5')).toBeVisible()

  const weeks = page.getByRole('region', { name: 'Ringkasan tiap minggu' }).getByRole('row')
  await expect(weeks).toHaveCount(1 + 7)
  await page.getByRole('radio', { name: '4 minggu' }).check()
  await expect(weeks).toHaveCount(1 + 4)
})

test('charts can be read with the keyboard', async ({ page }) => {
  await onboard(page)
  await assess(page, 3, 5)
  const chart = page.getByRole('application', { name: /^Grafik garis/ })
  await chart.focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('region', { name: 'Skor asesmen' })).toContainText('Minggu 1, 4 sampai 10 Jan')
})
