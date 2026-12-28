import { expect, type Page, test } from '@playwright/test'
import { assess, NOW, onboard, openPage, START, todayList } from './helpers'

const heading = (page: Page) => page.getByRole('heading', { level: 1 })

async function onboardInEnglish(page: Page) {
  await page.clock.setFixedTime(NOW)
  await page.goto('/')
  await page.getByRole('button', { name: 'English' }).click()
  await page.getByRole('button', { name: 'See the program' }).click()
  await page.getByRole('button', { name: 'Set up my program' }).click()
  await page.getByLabel('Display name').fill('Arif')
  await page.getByLabel('Program start date').fill(START)
  await page.getByRole('button', { name: 'Start the program' }).click()
  await expect(heading(page)).toHaveText('Good evening, Arif')
}

test('English can be chosen on the first screen, and is still there after reopening offline', async ({ page, context }) => {
  await onboardInEnglish(page)
  await page.evaluate(() => navigator.serviceWorker.ready)
  await context.setOffline(true)
  await page.reload()
  await expect(heading(page)).toHaveText('Good evening, Arif')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.getByText('Week 1 of 12, Foundation phase')).toBeVisible()
})

test('changing the language translates what came with the app, and nothing the user wrote', async ({ page }) => {
  await onboard(page)
  await page.getByRole('textbox', { name: 'Fokus hari ini' }).fill('Sabar')
  await expect(page.getByText('Tersimpan', { exact: true })).toBeVisible()
  await openPage(page, '/habits')
  await page.getByRole('link', { name: /^Riwayat Refleksi sebelum tidur/ }).click()
  await page.getByRole('button', { name: 'Ubah' }).click()
  await page.getByLabel('Nama kebiasaan').fill('Jurnal malam')
  await page.getByRole('button', { name: 'Simpan perubahan' }).click()
  await expect(heading(page)).toHaveText('Jurnal malam')

  await openPage(page, '/profile/settings')
  await page.getByRole('radio', { name: 'English' }).click()
  await expect(heading(page)).toHaveText('Settings')
  await expect(page.getByRole('radio', { name: 'English' })).toBeChecked()
  await openPage(page, '/')
  const habits = page.getByRole('region', { name: "Today's habits" })
  await expect(habits.getByRole('checkbox', { name: 'Avoid impulsive reactions' })).toBeVisible()
  await expect(habits.getByRole('checkbox', { name: 'Jurnal malam' })).toBeVisible()
  await expect(page.getByRole('textbox', { name: "Today's focus" })).toHaveValue('Sabar')

  await openPage(page, '/profile/settings')
  await page.getByRole('radio', { name: 'Bahasa Indonesia' }).click()
  await expect(heading(page)).toHaveText('Pengaturan')
  await openPage(page, '/')
  await expect(todayList(page).getByRole('checkbox', { name: 'Hindari reaksi impulsif' })).toBeVisible()
})

test('the radar chart has room for its labels in both languages', async ({ page }) => {
  await onboard(page)
  await assess(page, 3, 4)
  for (const [name, title] of [['Bahasa Indonesia', 'Pengaturan'], ['English', 'Settings']] as const) {
    await openPage(page, '/profile/settings')
    await page.getByRole('radio', { name }).click()
    await expect(heading(page)).toHaveText(title)
    await openPage(page, '/analytics')
    const labels = page.locator('.recharts-polar-angle-axis-tick text')
    await expect(labels).toHaveCount(7)
    const cutOff = await labels.evaluateAll((texts) =>
      texts
        .filter((text) => {
          const label = text.getBoundingClientRect()
          const chart = text.closest('svg')!.getBoundingClientRect()
          return label.left < chart.left || label.right > chart.right
        })
        .map((text) => text.textContent),
    )
    expect(cutOff).toEqual([])
  }
})

test('deleting all data keeps the language', async ({ page }) => {
  await onboardInEnglish(page)
  await openPage(page, '/profile/data')
  await page.getByRole('button', { name: 'Delete all data' }).click()
  await page.getByLabel('Type DELETE to continue').fill('DELETE')
  await page.getByRole('button', { name: 'Delete forever' }).click()
  await expect(page.getByRole('button', { name: 'See the program' })).toBeVisible()
})
