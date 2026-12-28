import { expect, test } from '@playwright/test'
import { navigateTo, onboard, openPage, todayList } from './helpers'

test('the profile can be edited, and a new start date moves the schedule', async ({ page }) => {
  await onboard(page)
  await navigateTo(page, 'Profil')
  await expect(page.getByText('Minggu 1 dari 12, fase Fondasi')).toBeVisible()

  await page.getByRole('button', { name: 'Ubah profil' }).click()
  const dialog = page.getByRole('dialog', { name: 'Ubah profil' })
  await dialog.getByLabel('Nama panggilan').fill(' ')
  await dialog.getByRole('button', { name: 'Simpan profil' }).click()
  await expect(dialog.getByText('Nama wajib diisi')).toBeVisible()

  await dialog.getByLabel('Nama panggilan').fill('Rani')
  await dialog.getByLabel('Moto pribadi').fill('Pelan, tetapi sampai.')
  await dialog.getByLabel('Tanggal mulai program').fill('2026-12-07')
  await dialog.getByRole('button', { name: 'Simpan profil' }).click()
  await expect(dialog).toBeHidden()
  await expect(page.getByText('Pelan, tetapi sampai.')).toBeVisible()
  await expect(page.getByText('Minggu 5 dari 12, fase Ketenangan')).toBeVisible()

  await openPage(page, '/')
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Selamat malam, Rani')
})

test('the theme is kept after a reload and can follow the device', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await onboard(page)
  await openPage(page, '/profile/settings')
  const root = page.locator('html')
  await expect(root).toHaveAttribute('data-theme', 'dark')
  await page.getByRole('radio', { name: 'Siang' }).check()
  await expect(root).toHaveAttribute('data-theme', 'light')
  await page.reload()
  await expect(page.getByRole('radio', { name: 'Siang' })).toBeChecked()
  await expect(root).toHaveAttribute('data-theme', 'light')

  await page.getByRole('radio', { name: 'Ikuti perangkat' }).check()
  await expect(root).toHaveAttribute('data-theme', 'dark')
  await page.emulateMedia({ colorScheme: 'light' })
  await expect(root).toHaveAttribute('data-theme', 'light')
})

test('the threshold decides what counts as a successful day', async ({ page }) => {
  await onboard(page)
  const boxes = todayList(page).getByRole('checkbox')
  for (let i = 0; i < 4; i++) await boxes.nth(i).check()
  await expect(page.getByText('1 lagi supaya hari ini terhitung berhasil.')).toBeVisible()

  await openPage(page, '/profile/settings')
  await expect(page.getByText('minimal 5 selesai')).toBeVisible()
  await page.getByRole('radio', { name: '50%' }).check()
  await expect(page.getByText('minimal 4 selesai')).toBeVisible()
  await openPage(page, '/')
  await expect(page.getByText('Hari ini terhitung berhasil.')).toBeVisible()
  await expect(page.getByRole('region', { name: 'Runtunan' })).toContainText('1 hari')
})

test('the reminder shows up at its time, once permission is given', async ({ page, context }) => {
  await context.grantPermissions(['notifications'])
  // Keeps the test from putting a real notification on this computer.
  await page.addInitScript(() => {
    ServiceWorkerRegistration.prototype.showNotification = (title, options) => {
      console.log(`${title}: ${options?.body}`)
      return Promise.resolve()
    }
  })
  await onboard(page)
  await todayList(page).getByRole('checkbox').first().check()
  await openPage(page, '/profile/settings')
  await page.getByRole('checkbox', { name: /Ingatkan saya sekali sehari/ }).check()
  await page.getByLabel('Jam pengingat').fill('20:05')
  await page.reload()
  await expect(page.getByLabel('Jam pengingat')).toHaveValue('20:05')

  await page.clock.setFixedTime('2027-01-06T20:05:10+07:00')
  const [message] = await Promise.all([page.waitForEvent('console'), page.clock.fastForward(20_000)])
  expect(message.text()).toBe('Waktunya melihat kembali harimu: 6 kebiasaan belum ditandai hari ini.')
})

test('a blocked notification permission is explained', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(Notification, 'permission', { get: () => 'denied' })
    Notification.requestPermission = () => Promise.resolve('denied')
  })
  await onboard(page)
  await openPage(page, '/profile/settings')
  const reminder = page.getByRole('checkbox', { name: /Ingatkan saya sekali sehari/ })
  await reminder.click()
  await expect(page.getByText('Notifikasi diblokir untuk aplikasi ini.')).toBeVisible()
  await expect(reminder).not.toBeChecked()
})
