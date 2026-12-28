import { pathToFileURL } from 'node:url'
import { expect, test } from '@playwright/test'
import { navigateTo, onboard, openPage, todayList } from './helpers'

test('onboarding asks for a name, and does not come back once finished', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Quiet mind. Strong will. Meaningful life.')
  await page.getByRole('button', { name: 'Lihat programnya' }).click()
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(['Fondasi', 'Ketenangan', 'Kemandirian', 'Integrasi'])
  await page.getByRole('button', { name: 'Siapkan program saya' }).click()
  await page.getByRole('button', { name: 'Mulai program' }).click()
  await expect(page.getByText('Nama wajib diisi')).toBeVisible()

  await onboard(page)
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Selamat malam, Arif')
  await openPage(page, '/onboarding')
  await expect(page).toHaveURL(/#\/$/)
})

test('ticking habits updates the dashboard and survives a reload', async ({ page }) => {
  await onboard(page)
  await expect(page.getByText('Minggu 1 dari 12, fase Fondasi')).toBeVisible()
  await expect(page.getByText('5 lagi supaya hari ini terhitung berhasil.')).toBeVisible()

  const boxes = todayList(page).getByRole('checkbox')
  await expect(boxes).toHaveCount(7)
  for (let i = 0; i < 5; i++) await boxes.nth(i).check()
  await expect(page.getByText('71%')).toBeVisible()
  await expect(page.getByText('Hari ini terhitung berhasil.')).toBeVisible()
  await expect(page.getByRole('region', { name: 'Runtunan' })).toContainText('1 hari')

  await page.reload()
  await expect(page.getByText('5 dari 7 kebiasaan selesai')).toBeVisible()
  await boxes.nth(0).uncheck()
  await expect(page.getByText('57%')).toBeVisible()
})

test('a habit can be added, edited, archived, and restored', async ({ page }) => {
  await onboard(page)
  await navigateTo(page, 'Kebiasaan')
  await page.getByRole('button', { name: 'Tambah kebiasaan' }).click()
  const dialog = page.getByRole('dialog', { name: 'Tambah kebiasaan' })
  await dialog.getByRole('button', { name: 'Tambah kebiasaan' }).click()
  await expect(dialog.getByText('Nama kebiasaan wajib diisi')).toBeVisible()
  await dialog.getByLabel('Nama kebiasaan').fill('Jalan pagi')
  await dialog.getByLabel('Keterangan (opsional)').fill('Sepuluh menit')
  await dialog.getByRole('button', { name: 'Tambah kebiasaan' }).click()
  await expect(dialog).toBeHidden()

  const habit = page.getByRole('checkbox', { name: /Jalan pagi/ })
  await habit.check()
  await page.getByRole('link', { name: /^Riwayat Jalan pagi/ }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Jalan pagi')
  await expect(page.getByRole('link', { name: '6 Januari 2027, hari ini: selesai' })).toBeVisible()

  await page.getByRole('button', { name: 'Ubah' }).click()
  await page.getByLabel('Nama kebiasaan').fill('Jalan sore')
  await page.getByRole('button', { name: 'Simpan perubahan' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Jalan sore')

  await page.getByRole('button', { name: 'Arsipkan' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Arsipkan' }).click()
  await expect(page.getByText('Diarsipkan. Riwayat tetap tersimpan.')).toBeVisible()
  await page.getByRole('link', { name: 'Kebiasaan', exact: true }).first().click()
  await page.getByText('Diarsipkan (1)').click()
  await page.getByRole('button', { name: 'Aktifkan lagi' }).click()
  await expect(page.getByText('Diarsipkan (1)')).toBeHidden()
})

test('a failed save is explained inside the open dialog, and the text stays', async ({ page }) => {
  await onboard(page)
  await openPage(page, '/habits')
  await page.getByRole('button', { name: 'Tambah kebiasaan' }).click()
  await page.evaluate(() => {
    IDBObjectStore.prototype.add = IDBObjectStore.prototype.put = () => {
      throw new DOMException('', 'QuotaExceededError')
    }
  })
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Nama kebiasaan').fill('Jalan pagi')
  await dialog.getByRole('button', { name: 'Tambah kebiasaan' }).click()
  const message = dialog.getByText('Ruang penyimpanan penuh.')
  await expect(message).toBeVisible()
  await expect(dialog.getByLabel('Nama kebiasaan')).toHaveValue('Jalan pagi')
  await dialog.getByRole('button', { name: 'Tutup pesan' }).click()
  await expect(message).toBeHidden()
})

test('past days can be filled in later, future days cannot', async ({ page }) => {
  await onboard(page)
  await page.getByRole('link', { name: /^Selasa, 5 Januari 2027/ }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Selasa, 5 Januari 2027')
  const habits = page.getByRole('region', { name: 'Kebiasaan', exact: true }).getByRole('checkbox')
  await habits.first().check()
  await expect(page.getByText('1 dari 7 kebiasaan selesai.')).toBeVisible()
  await expect(page.getByRole('region', { name: 'Tugas harian minggu 1' }).getByRole('checkbox')).toHaveCount(2)

  await openPage(page, '/habits/day/2027-01-07')
  await expect(habits).toHaveCount(7)
  await expect(habits.first()).toBeDisabled()
})

test('a week can be worked on, reflected on, closed, and reopened', async ({ page }) => {
  await onboard(page)
  await navigateTo(page, 'Perjalanan')
  await page.getByRole('link', { name: /Minggu 1,/ }).click()
  await page.getByRole('checkbox').first().check()
  await expect(page.getByText('1 dari 5 hari')).toBeVisible()
  await page.getByLabel(/^Emosi apa yang paling sering muncul/).fill('Cemas, biasanya hari Minggu malam.')
  await expect(page.getByText('Tersimpan', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Tandai minggu selesai' }).click()
  await expect(page.getByText('Minggu ini sudah kamu tutup.')).toBeVisible()

  await page.reload()
  await expect(page.getByLabel(/^Emosi apa yang paling sering muncul/)).toHaveValue('Cemas, biasanya hari Minggu malam.')
  await navigateTo(page, 'Perjalanan')
  await expect(page.getByText('1 dari 12 minggu selesai (8%).')).toBeVisible()
  await openPage(page, '/journey/week/1')
  await page.getByRole('button', { name: 'Buka lagi' }).click()
  await expect(page.getByRole('button', { name: 'Tandai minggu selesai' })).toBeVisible()
})

test('later weeks stay open and point to the recommended one', async ({ page }) => {
  await onboard(page)
  await openPage(page, '/journey/week/7')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Memutuskan sendiri')
  await expect(page.getByText('Urutan yang disarankan')).toBeVisible()
  await expect(page.getByRole('checkbox').first()).toBeEnabled()
})

test('works with the keyboard alone', async ({ page }) => {
  await onboard(page)
  const first = todayList(page).getByRole('checkbox').first()
  await first.focus()
  await page.keyboard.press('Space')
  await expect(first).toBeChecked()

  await openPage(page, '/habits')
  const add = page.getByRole('button', { name: 'Tambah kebiasaan' })
  await add.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(add).toBeFocused()
})

test('unknown addresses explain themselves', async ({ page }) => {
  await onboard(page)
  for (const path of ['/tidak-ada', '/journey/week/99', '/journey/week/abc', '/habits/day/2027-02-30', '/habits/entah']) {
    await openPage(page, path)
    await expect(page.getByRole('heading', { level: 1 }), path).toHaveText('Halaman tidak ditemukan')
  }
})

test('blocked storage is explained instead of loading forever', async ({ page }) => {
  await page.addInitScript(() => {
    IDBFactory.prototype.open = () => {
      throw new DOMException('Access is denied for this document.', 'SecurityError')
    }
  })
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Halaman ini gagal dimuat')
  await page.getByText('Rincian teknis').click()
  await expect(page.getByText('Access is denied for this document.')).toBeVisible()
})

test.describe('a main script that does not arrive', () => {
  // Playwright can only block requests of the page itself, not those a service worker answers.
  test.use({ serviceWorkers: 'block' })
  const script = '**/assets/index-*.js'
  const motto = 'Quiet mind. Strong will. Meaningful life.'

  test('is asked for again', async ({ page }) => {
    await page.route(script, (route) => route.abort(), { times: 1 })
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(motto)
  })

  test('is explained when it stays away', async ({ page }) => {
    await page.route(script, (route) => route.abort())
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Aplikasi belum bisa dibuka')
    await expect(page.getByText('Internet hanya perlu saat aplikasi pertama kali dibuka.')).toBeVisible()
    await page.unroute(script)
    await page.getByRole('button', { name: 'Muat ulang' }).click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(motto)
  })

  test('is not blamed on the connection when index.html was opened as a file', async ({ page }) => {
    await page.goto(pathToFileURL('dist/index.html').href)
    await expect(page.getByText('tidak bisa dibuka dengan klik dua kali')).toBeVisible()
    await expect(page.getByText('koneksi internet')).toBeHidden()
    await expect(page.getByRole('button')).toHaveCount(0)
  })
})
