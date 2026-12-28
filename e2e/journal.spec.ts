import { expect, test } from '@playwright/test'
import { DIMENSIONS, navigateTo, NOW, onboard, openPage } from './helpers'

const saved = 'Tersimpan'

test('a daily reflection is written, saved by itself, and read back', async ({ page }) => {
  await onboard(page)
  await page.getByRole('link', { name: 'Tulis refleksi hari ini' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Refleksi harian')
  await expect(page.getByRole('textbox', { name: /\?$/ })).toHaveCount(6)

  await page.getByLabel('Apa yang terjadi hari ini?').fill('Rapat panjang, lalu jalan sore.')
  await page.getByLabel('Apa yang aku rasakan?').fill('Lelah, tetapi lega.')
  await page.getByRole('radio', { name: 'Lelah' }).check()
  await page.getByLabel('Tag (opsional)').fill('Kerja, #keluarga')
  await expect(page.getByText(saved, { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Selesai' }).click()

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Rabu, 6 Januari 2027')
  await expect(page.getByText('Lelah, tetapi lega.')).toBeVisible()
  await expect(page.getByText('kerja, keluarga')).toBeVisible()
  await expect(page.getByText('Apa yang perlu aku perbaiki?')).toBeHidden()

  await page.goBack()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Selamat malam, Arif')
  await expect(page.getByRole('region', { name: 'Jurnal terakhir' })).toContainText('Rapat panjang, lalu jalan sore.')
  await page.reload()
  await expect(page.getByRole('region', { name: 'Jurnal terakhir' })).toContainText('Rapat panjang, lalu jalan sore.')
})

test('an entry can be edited, and is only deleted after confirming', async ({ page }) => {
  await onboard(page)
  await openPage(page, '/journal/new?template=free&date=2027-01-05')
  await page.getByLabel('Judul (opsional)').fill('Telepon ibu')
  await page.getByLabel('Isi', { exact: true }).fill('Mendengarkan sampai selesai.')
  await page.getByRole('button', { name: 'Selesai' }).click()
  await expect(page.getByText('Jurnal bebas. Selasa, 5 Januari 2027.')).toBeVisible()

  await page.getByRole('link', { name: 'Ubah' }).click()
  await page.getByLabel('Judul (opsional)').fill('Telepon ayah')
  await page.getByRole('button', { name: 'Selesai' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Telepon ayah')

  await page.getByRole('button', { name: 'Hapus' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Batal' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Telepon ayah')
  await page.getByRole('button', { name: 'Hapus' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Hapus jurnal' }).click()
  await expect(page.getByText('Belum ada jurnal')).toBeVisible()
})

test('entries can be searched and filtered, and the filter survives opening one', async ({ page }) => {
  await onboard(page)
  const entries = [
    { date: '2027-01-04', title: 'Rapat tim', mood: 'Cemas', tag: 'kerja' },
    { date: '2027-01-05', title: 'Makan malam', mood: 'Senang', tag: 'keluarga' },
    { date: '2027-01-06', title: 'Rapat evaluasi', mood: 'Tenang', tag: 'kerja' },
  ]
  for (const { date, title, mood, tag } of entries) {
    await openPage(page, `/journal/new?template=free&date=${date}`)
    await page.getByLabel('Judul (opsional)').fill(title)
    await page.getByRole('radio', { name: mood }).check()
    await page.getByLabel('Tag (opsional)').fill(tag)
    await page.getByRole('button', { name: 'Selesai' }).click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)
  }
  await navigateTo(page, 'Jurnal')
  const rows = page.getByRole('main').getByRole('listitem')
  await expect(rows).toHaveCount(3)
  await expect(rows.first()).toContainText('Rapat evaluasi')

  await page.getByLabel('Cari jurnal').fill('rapat')
  await expect(page.getByText('2 dari 3 jurnal cocok')).toBeVisible()
  await rows.first().getByRole('link').click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Rapat evaluasi')
  await page.goBack()
  await expect(page.getByLabel('Cari jurnal')).toHaveValue('rapat')
  await expect(page).not.toHaveURL(/rapat/)

  await page.getByText(/^Saring menurut/).click()
  await page.getByLabel('Suasana hati').selectOption('Cemas')
  await expect(rows).toHaveText([/Rapat tim/])
  await page.getByLabel('Suasana hati').selectOption('Marah')
  await expect(page.getByText('Tidak ada yang cocok')).toBeVisible()
  await page.getByRole('button', { name: 'Hapus saringan' }).click()
  await page.getByLabel('Tag').selectOption('keluarga')
  await expect(rows).toHaveText([/Makan malam/])
  await page.getByRole('button', { name: 'Hapus saringan' }).click()
  await page.getByLabel('Dari tanggal').fill('2027-01-05')
  await expect(rows).toHaveCount(2)
  await page.getByRole('button', { name: 'Hapus saringan' }).click()

  const openCalendar = page.getByRole('button', { name: 'Buka kalender' })
  if (await openCalendar.isVisible()) await openCalendar.click()
  await page.getByRole('button', { name: '4 Januari 2027: 1 jurnal' }).click()
  await expect(rows).toHaveText([/Rapat tim/])
})

test('opening the editor without writing leaves no entry behind', async ({ page }) => {
  await onboard(page)
  await openPage(page, '/journal/new?template=daily')
  await page.getByLabel('Apa yang terjadi hari ini?').fill('Sebentar')
  await expect(page.getByText(saved, { exact: true })).toBeVisible()
  await page.getByLabel('Apa yang terjadi hari ini?').fill('')
  await page.getByRole('button', { name: 'Selesai' }).click()
  await expect(page.getByText('Belum ada jurnal')).toBeVisible()
})

test('a future date is refused and the last valid date is kept', async ({ page }) => {
  await onboard(page)
  await openPage(page, '/journal/new?template=free')
  await page.getByLabel('Isi', { exact: true }).fill('Catatan')
  await page.getByLabel('Tanggal').fill('2027-02-01')
  await expect(page.getByText('Pakai hari ini atau hari yang sudah lewat.')).toBeVisible()
  await page.getByRole('button', { name: 'Selesai' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Rabu, 6 Januari 2027')
})

/** The browser does this now and then when it is busy. Here it happens every time. */
function cancelWritesOnClose() {
  let closing = false
  window.addEventListener('beforeunload', () => (closing = true), true)
  // eslint-disable-next-line @typescript-eslint/unbound-method -- `apply` below passes `this`
  const { put } = IDBObjectStore.prototype
  IDBObjectStore.prototype.put = function (...args) {
    const request = put.apply(this, args)
    if (closing) this.transaction.abort()
    return request
  }
}

const editors = [
  { name: 'journal entry', path: '/journal/new?template=free', field: 'Isi', readAt: '/journal' },
  { name: 'daily focus', path: '/', field: 'Fokus hari ini', readAt: '/' },
  { name: 'week reflection', path: '/journey/week/1', field: /^Emosi apa/, readAt: '/journey/week/1' },
]
for (const { name, path, field, readAt } of editors) {
  for (const how of ['reloading', 'closing the tab', 'closing a tab that cuts the write off'] as const) {
    test(`a ${name} typed just before ${how} is not lost`, async ({ page, context }) => {
      const text = 'Belum sempat menunggu'
      if (how === 'closing a tab that cuts the write off') await context.addInitScript(cancelWritesOnClose)
      await onboard(page)
      await openPage(page, path)
      await page.getByRole('textbox', { name: field, exact: true }).pressSequentially(text)
      if (how === 'reloading') await page.reload()
      else await page.close({ runBeforeUnload: true })

      const next = how === 'reloading' ? page : await context.newPage()
      await next.clock.setFixedTime(NOW)
      await openPage(next, readAt)
      if (readAt === '/journal') await expect(next.getByRole('link', { name: text })).toBeVisible()
      else await expect(next.getByRole('textbox', { name: field, exact: true })).toHaveValue(text)
    })
  }
}

test('the P.A.U.S.E guide walks through five steps and keeps the notes', async ({ page }) => {
  await onboard(page)
  await openPage(page, '/profile/pause')
  await expect(page.getByRole('heading', { level: 2, name: 'Berhenti sejenak' })).toBeVisible()
  await page.getByLabel('Contoh situasi').selectOption('Berdebat dengan keluarga')
  await expect(page.getByText(/Aku butuh sepuluh menit/)).toBeVisible()
  await page.getByLabel(/^Apa yang terjadi, dan di titik mana/).fill('Suara mulai meninggi, lalu aku diam sebentar.')
  await page.getByRole('button', { name: 'Lanjut: akui emosinya' }).click()
  await expect(page.getByRole('heading', { level: 2, name: 'Akui emosinya' })).toBeFocused()
  await page.getByLabel(/^Emosi apa yang muncul/).fill('Kesal, terasa di dada.')
  await expect(page.getByRole('button', { name: /^P, langkah 1: .* sudah ditulis$/ })).toBeVisible()

  await page.getByRole('button', { name: /^E, langkah 5/ }).click()
  await page.getByRole('button', { name: 'Selesai dan baca catatan' }).click()
  await expect(page.getByText('Kesal, terasa di dada.')).toBeVisible()

  await openPage(page, '/profile/pause')
  await expect(page.getByRole('region', { name: 'Catatan sebelumnya' })).toContainText('Suara mulai meninggi')
})

test('the Personal Code shows ten principles and the motto', async ({ page }) => {
  await onboard(page)
  await openPage(page, '/profile/code')
  await expect(page.getByRole('main').getByRole('listitem')).toHaveCount(10)
  await expect(page.getByText('Quiet mind. Strong will. Meaningful life.')).toBeVisible()
})

test('an assessment needs all seven scores and never replaces an earlier one', async ({ page }) => {
  await onboard(page)
  const fill = async (score: number, names = DIMENSIONS) => {
    for (const name of names) {
      await page.getByRole('group', { name }).getByRole('radio', { name: new RegExp(`^${score},`) }).check()
    }
  }
  await openPage(page, '/analytics/assessment')
  await fill(3, DIMENSIONS.slice(0, 2))
  await page.getByRole('button', { name: 'Simpan asesmen' }).click()
  await expect(page.getByText('Pilih satu skor untuk kemandirian.')).toBeVisible()
  await expect(page.getByRole('group', { name: 'Kemandirian' }).getByRole('radio').first()).toBeFocused()

  await fill(3)
  await page.getByLabel('Refleksi (opsional)').fill('Minggu yang stabil.')
  await page.getByRole('button', { name: 'Simpan asesmen' }).click()
  await expect(page.getByText('Asesmen disimpan.')).toBeVisible()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Analitik')

  await openPage(page, '/analytics/assessment')
  await expect(page.getByText(/Kamu sudah mengisi asesmen minggu 1/)).toBeVisible()
  await page.clock.setFixedTime('2027-01-06T20:10:00+07:00')
  await fill(4)
  await page.getByRole('button', { name: 'Simpan asesmen' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Analitik')
  await openPage(page, '/analytics/assessment')
  const history = page.getByRole('region', { name: 'Riwayat' }).getByRole('listitem')
  await expect(history).toHaveCount(2)
  await expect(history.first()).toContainText('4,0')
  await expect(history.last()).toContainText('3,0')
})
