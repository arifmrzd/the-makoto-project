import { readFile } from 'node:fs/promises'
import { expect, type Page, test } from '@playwright/test'
import { onboard, openPage, todayList } from './helpers'

async function downloadBackup(page: Page) {
  await openPage(page, '/profile/data')
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Unduh cadangan' }).click(),
  ])
  return { name: download.suggestedFilename(), buffer: await readFile(await download.path()) }
}

const chooseFile = (page: Page, name: string, content: string | Buffer) =>
  page.getByLabel('Pilih berkas cadangan').setInputFiles({
    name,
    mimeType: 'application/json',
    buffer: Buffer.from(content),
  })

const previewRow = (page: Page, name: string) => page.getByRole('row', { name: new RegExp(`^${name}`) }).getByRole('cell')

async function writeJournal(page: Page, title: string) {
  await openPage(page, '/journal/new?template=free')
  await page.getByLabel('Judul (opsional)').fill(title)
  await page.getByLabel('Isi', { exact: true }).fill('Hanya untukku.')
  await page.getByRole('button', { name: 'Selesai' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)
}

test('a backup brings everything back after a reset', async ({ page }) => {
  await onboard(page)
  await todayList(page).getByRole('checkbox').first().check()
  await writeJournal(page, 'Sebelum reset')
  await openPage(page, '/profile/settings')
  await page.getByRole('radio', { name: 'Siang' }).check()

  await openPage(page, '/profile/data')
  await expect(page.getByText('Belum pernah dibuat')).toBeVisible()
  const backup = await downloadBackup(page)
  expect(backup.name).toBe('makoto-cadangan-2027-01-06.json')
  expect(backup.buffer.toString()).toContain('Sebelum reset')
  await expect(page.getByText('6 Januari 2027 pukul 20.00', { exact: true })).toBeVisible()

  await page.getByRole('button', { name: 'Hapus semua data' }).click()
  const dialog = page.getByRole('dialog', { name: 'Hapus semua data?' })
  await dialog.getByLabel('Ketik HAPUS untuk melanjutkan').fill('ya')
  await dialog.getByRole('button', { name: 'Hapus selamanya' }).click()
  await expect(dialog.getByText('Ketik HAPUS dulu, supaya ini bukan salah tekan.')).toBeVisible()
  await dialog.getByLabel('Ketik HAPUS untuk melanjutkan').fill('HAPUS')
  await dialog.getByRole('button', { name: 'Hapus selamanya' }).click()
  await expect(page.getByRole('button', { name: 'Lihat programnya' })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')

  await onboard(page, { name: 'Sementara' })
  await openPage(page, '/profile/data')
  await chooseFile(page, backup.name, backup.buffer)
  await expect(page.getByText('Cadangan 6 Januari 2027 pukul 20.00, atas nama Arif')).toBeVisible()
  await expect(previewRow(page, 'Jurnal')).toHaveText(['0', '1'])
  await expect(previewRow(page, 'Centang kebiasaan')).toHaveText(['0', '1'])

  await page.getByRole('button', { name: 'Ganti semua data' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Ya, ganti semua' }).click()
  await expect(page.getByText('Data dari cadangan sudah dipulihkan.')).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')

  await openPage(page, '/')
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Selamat malam, Arif')
  await expect(todayList(page).getByRole('checkbox').first()).toBeChecked()
  await expect(page.getByRole('region', { name: 'Jurnal terakhir' })).toContainText('Sebelum reset')
})

test('a file that is not a usable backup is refused and changes nothing', async ({ page }) => {
  await onboard(page)
  await writeJournal(page, 'Tetap ada')
  const backup = JSON.parse((await downloadBackup(page)).buffer.toString()) as { data: object }
  const files = [
    ['bukan json', 'Berkas ini bukan JSON yang sah'],
    ['{"todo":[]}', 'Berkas ini bukan cadangan THE MAKOTO PROJECT.'],
    [JSON.stringify({ ...backup, schemaVersion: 999 }), 'versi aplikasi yang lebih baru'],
    [JSON.stringify({ ...backup, data: { ...backup.data, journals: [{ id: 1 }] } }), 'rusak di bagian jurnal, baris 1'],
  ] as const
  for (const [content, message] of files) {
    await chooseFile(page, 'berkas.json', content)
    await expect(page.getByText('berkas.json:')).toContainText(message)
    await expect(page.getByRole('button', { name: 'Ganti semua data' })).toBeHidden()
  }
  await openPage(page, '/journal')
  await expect(page.getByRole('link', { name: /Tetap ada/ })).toBeVisible()
})

test('nothing is replaced until the last confirmation', async ({ page }) => {
  await onboard(page)
  const backup = await downloadBackup(page)
  await writeJournal(page, 'Ditulis setelah cadangan')
  await openPage(page, '/profile/data')
  await chooseFile(page, backup.name, backup.buffer)
  await expect(previewRow(page, 'Jurnal')).toHaveText(['1', '0'])
  await page.getByRole('button', { name: 'Ganti semua data' }).click()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await page.getByRole('button', { name: 'Batal' }).click()
  await expect(page.getByRole('button', { name: 'Ganti semua data' })).toBeHidden()
  await openPage(page, '/journal')
  await expect(page.getByRole('link', { name: /Ditulis setelah cadangan/ })).toBeVisible()
})
