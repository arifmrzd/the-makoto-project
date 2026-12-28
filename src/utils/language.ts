export const LANGUAGE_NAMES = { id: 'Bahasa Indonesia', en: 'English' }
export type Language = keyof typeof LANGUAGE_NAMES

/** Read by index.html, which has its own copy of this name. */
export const LANGUAGE_KEY = 'makoto-language'

/** Set on the page before any module runs, and fixed until it reloads, so constants can hold translated text. */
export const language: Language = document.documentElement.lang === 'en' ? 'en' : 'id'

/** shortcut: two languages side by side, move the texts to a catalogue when a third one comes. */
export const t = <T>(id: T, en: T): T => (language === 'en' ? en : id)

/** The noun that goes with `count`. Indonesian has one form for every number. */
export const noun = (count: number, id: string, one: string, many: string) => t(id, count === 1 ? one : many)

/** For Intl. British dates put the day first, like Indonesian ones. */
export const locale = t('id-ID', 'en-GB')

export function changeLanguage(next: Language) {
  localStorage.setItem(LANGUAGE_KEY, next)
  location.reload()
}
