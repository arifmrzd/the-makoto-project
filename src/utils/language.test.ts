import { describe, expect, it, vi } from 'vitest'

/** The language is fixed when the page opens, so every case loads the module again. */
function open(lang: string) {
  vi.resetModules()
  document.documentElement.lang = lang
  return import('./language')
}

describe('language', () => {
  it('is Indonesian until English was chosen', async () => {
    const { language, locale, t } = await open('id')
    expect([language, locale, t('Simpan', 'Save')]).toEqual(['id', 'id-ID', 'Simpan'])
  })

  it('is English after it was chosen', async () => {
    const { language, locale, t } = await open('en')
    expect([language, locale, t('Simpan', 'Save')]).toEqual(['en', 'en-GB', 'Save'])
  })

  it('has one form of a noun in Indonesian and two in English', async () => {
    const forms = (noun: (count: number, id: string, one: string, many: string) => string) =>
      [0, 1, 2].map((count) => noun(count, 'hari', 'day', 'days'))
    expect(forms((await open('id')).noun)).toEqual(['hari', 'hari', 'hari'])
    expect(forms((await open('en')).noun)).toEqual(['days', 'day', 'days'])
  })
})
