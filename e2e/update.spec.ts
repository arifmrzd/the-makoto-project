import { cp, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import { preview } from 'vite'
import { onboard } from './helpers'

for (const visit of ['first', 'later']) {
  test(`a new version waits for permission and loses no text (${visit} visit)`, async ({ page }, testInfo) => {
    // A copy of the build in a subfolder, where a new version can be published.
    const site = testInfo.outputPath('site')
    await cp('dist', site, { recursive: true })
    const server = await preview({
      configFile: false,
      logLevel: 'silent',
      base: '/apps/makoto/',
      build: { outDir: site },
      preview: { port: 4180 },
    })
    const rewrite = async (name: string, search: string | RegExp, text: string) => {
      const file = join(site, name)
      await writeFile(file, (await readFile(file, 'utf8')).replace(search, text))
    }
    try {
      await onboard(page, { url: server.resolvedUrls!.local[0] })
      await page.evaluate(() => navigator.serviceWorker.ready)
      if (visit === 'later') await page.reload()
      await page.getByRole('link', { name: 'Tulis refleksi hari ini' }).click()
      const answer = page.getByLabel('Apa yang terjadi hari ini?')
      await answer.fill('Kalimat pertama.')

      await rewrite('index.html', '<head>', '<head><meta name="build" content="second">')
      await rewrite('sw.js', /(url:"index\.html",revision:")\w+/, '$1second')
      await page.evaluate(async () => (await navigator.serviceWorker.ready).update())

      await expect(page.getByText('Versi baru sudah siap.')).toBeVisible()
      await answer.pressSequentially(' Kalimat kedua.')
      await page.getByRole('button', { name: 'Muat ulang' }).click()
      await expect(page.locator('meta[name=build]')).toBeAttached()
      await expect(answer).toHaveValue('Kalimat pertama. Kalimat kedua.')
    } finally {
      await server.close()
    }
  })
}
