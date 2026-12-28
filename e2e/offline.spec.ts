import { expect, type Page, test } from '@playwright/test'
import { preview } from 'vite'
import { assess, navigateTo, onboard, openPage, todayList } from './helpers'

test('is installable, and keeps working without a connection', async ({ page, context }) => {
  await onboard(page)
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.reload()
  const devtools = await context.newCDPSession(page)
  const { installabilityErrors } = await devtools.send('Page.getInstallabilityErrors')
  // Test profiles count as incognito, where Chrome never offers to install.
  expect(installabilityErrors.filter(({ errorId }) => errorId !== 'in-incognito')).toEqual([])
  // An open DevTools session would keep navigator.onLine at true after the reload below.
  await devtools.detach()

  await context.setOffline(true)
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Selamat malam, Arif')
  await expect(page.getByText('Offline, data tetap tersimpan').first()).toBeAttached()
  await todayList(page).getByRole('checkbox').first().check()
  // Analytics is loaded on demand, so this also proves that its code was stored in advance.
  await navigateTo(page, 'Analitik')
  await expect(page.getByRole('region', { name: 'Ringkasan tiap minggu' })).toContainText('1 hari tercatat')
  await openPage(page, '/journal/new?template=free')
  await page.getByLabel('Isi', { exact: true }).fill('Ditulis tanpa sinyal.')
  await page.getByRole('button', { name: 'Selesai' }).click()
  await expect(page.getByRole('link', { name: 'Ubah' })).toBeVisible()

  // A new tab is the closest thing to opening the installed app again.
  const reopened = await context.newPage()
  await reopened.clock.setFixedTime('2027-01-06T20:30:00+07:00')
  await reopened.goto('/')
  await expect(todayList(reopened).getByRole('checkbox').first()).toBeChecked()
  await expect(reopened.getByRole('region', { name: 'Jurnal terakhir' })).toContainText('Ditulis tanpa sinyal.')

  await context.setOffline(false)
  await expect(page.getByText('Online, bisa juga offline').first()).toBeAttached()
})

test('is not mixed up with other sites on the same host', async ({ page, context }) => {
  // GitHub Pages puts every project of one account on one host.
  const server = await preview({ configFile: false, logLevel: 'silent', base: '/apps/makoto/', preview: { port: 4190 } })
  try {
    const address = server.resolvedUrls!.local[0]!
    await page.goto(address)
    const devtools = await context.newCDPSession(page)
    expect.soft((await devtools.send('Page.getAppId')).appId).toBe(address)

    await page.waitForFunction(() => navigator.serviceWorker.controller)
    const clickReminder = () =>
      context.serviceWorkers()[0]!.evaluate(async () => {
        // Only a real click may move windows, so the two moves are recorded instead.
        const worker = self as unknown as { clients: { openWindow: (url: string) => Promise<void> } } & EventTarget
        const { WindowClient } = self as unknown as { WindowClient: { prototype: { focus: () => Promise<void> } } }
        let result = ''
        worker.clients.openWindow = (url) => {
          result = `open ${url}`
          return Promise.resolve()
        }
        WindowClient.prototype.focus = function (this: { url: string }) {
          result = `focus ${this.url}`
          return Promise.resolve()
        }
        let work: Promise<unknown> | undefined
        const details = { notification: { close() {} }, waitUntil: (promise: Promise<unknown>) => (work = promise) }
        worker.dispatchEvent(Object.assign(new Event('notificationclick'), details))
        await work
        return result
      })
    expect(await clickReminder()).toBe(`focus ${address}`)
    await page.goto(new URL('/another-site/', address).href)
    expect(await clickReminder()).toBe('open ./')
  } finally {
    await server.close()
  }
})

test('is ready for offline use during the very first visit', async ({ page, context }) => {
  await onboard(page)
  await page.waitForFunction(() => navigator.serviceWorker.controller)
  await context.setOffline(true)
  await navigateTo(page, 'Analitik')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Analitik')
})

/** Address, Indonesian heading, English heading. */
const PAGES = [
  ['/', 'Selamat malam, Arif', 'Good evening, Arif'],
  ['/journey', 'Perjalanan', 'Journey'],
  ['/journey/week/4', 'Bicara tenang, dengar sampai selesai', 'Speak calmly, listen to the end'],
  ['/habits', 'Kebiasaan', 'Habits'],
  // Whether English puts a comma after the weekday depends on the Chrome version.
  ['/habits/day/2027-01-05', 'Selasa, 5 Januari 2027', /^Tuesday,? 5 January 2027$/],
  ['/journal', 'Jurnal', 'Journal'],
  ['/journal/new', 'Jurnal bebas', 'Free entry'],
  ['/analytics', 'Analitik', 'Analytics'],
  ['/analytics/assessment', 'Asesmen mingguan', 'Weekly assessment'],
  ['/profile', 'Profil', 'Profile'],
  ['/profile/code', 'Personal Code', 'Personal Code'],
  ['/profile/pause', 'P.A.U.S.E', 'P.A.U.S.E'],
  ['/profile/settings', 'Pengaturan', 'Settings'],
  ['/profile/data', 'Data dan cadangan', 'Data and backup'],
  ['/tidak-ada', 'Halaman tidak ditemukan', 'Page not found'],
] as const

/** Everyday words that hardly any Indonesian sentence goes without, and that English does not have. */
const INDONESIAN =
  /\b(yang|dan|dari|ke|ini|itu|untuk|dengan|tidak|belum|sudah|atau|kamu|aku|hari|minggu|semua|saat|bisa|lalu|satu|jurnal|kebiasaan)\b/i

/** What people read on the page, and what a screen reader adds to it. */
const pageTexts = (page: Page) =>
  page.evaluate(() => {
    const labels = [...document.querySelectorAll('[aria-label], [placeholder], [title]')].flatMap((element) =>
      ['aria-label', 'placeholder', 'title'].map((name) => element.getAttribute(name)),
    )
    return [document.title, document.body.innerText, ...labels].join('\n')
  })

for (const choice of ['Malam', 'Siang', 'English']) {
  test(`every page fits the screen and asks no other server for anything (${choice})`, async ({ page, isMobile, baseURL }) => {
    const elsewhere: string[] = []
    page.on('request', (request) => {
      if (!/^(blob|data):/.test(request.url()) && !request.url().startsWith(baseURL!)) elsewhere.push(request.url())
    })
    const problems: string[] = []
    page.on('console', (message) => {
      if (['error', 'warning'].includes(message.type())) problems.push(message.text())
    })
    page.on('pageerror', (error) => problems.push(error.message))

    await onboard(page, { now: '2027-03-17T20:00:00+07:00' })
    await assess(page, 3, 4)
    await assess(page, 4, 2)
    await openPage(page, '/profile/settings')
    await page.getByRole('radio', { name: choice }).click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(choice === 'English' ? 'Settings' : 'Pengaturan')
    for (const width of isMobile ? [320, 360, 430] : [768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 800 })
      for (const [path, indonesian, english] of PAGES) {
        await openPage(page, path)
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(choice === 'English' ? english : indonesian)
        if (choice === 'English') expect(await pageTexts(page), path).not.toMatch(INDONESIAN)
        // A table can stick out of its card, and a choice can be cut off, while the page itself is wide enough.
        const extra = await page.evaluate(() => [
          ...[document.documentElement, ...document.querySelectorAll('main :has(> table)')].map((box) => box.scrollWidth - box.clientWidth),
          ...[...document.querySelectorAll('select')].map((select) => {
            const room = select.offsetWidth
            select.style.width = 'max-content'
            const needed = select.offsetWidth
            select.style.width = ''
            return Math.max(0, needed - room)
          }),
        ])
        expect(Math.max(...extra), `${path} at ${width}px`).toBe(0)
      }
    }
    expect(elsewhere).toEqual([])
    expect(problems).toEqual([])
  })
}
