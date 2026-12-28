import { describe, expect, it } from 'vitest'
import { makeJournal } from '@/test/factories'
import { filterJournals, isBlank, journalExcerpt, journalTitle, parseTags } from './journal'

describe('parseTags', () => {
  it('normalises case, spaces, hashes, and duplicates', () => {
    expect(parseTags(' Kerja, #keluarga ,kerja,, Waktu  Sendiri ')).toEqual(['kerja', 'keluarga', 'waktu sendiri'])
  })
})

describe('filterJournals', () => {
  const work = makeJournal({ date: '2027-01-05', title: 'Rapat', content: 'Presentasi lancar', tags: ['kerja'], mood: 'calm' })
  const family = makeJournal({ date: '2027-01-08', template: 'daily', answers: { felt: 'Rindu rumah' }, tags: ['keluarga'], mood: 'sad' })
  const all = [work, family]

  it('searches title, content, answers, and tags without case', () => {
    expect(filterJournals(all, { query: 'PRESENTASI' })).toEqual([work])
    expect(filterJournals(all, { query: 'rindu' })).toEqual([family])
    expect(filterJournals(all, { query: 'keluarga' })).toEqual([family])
  })

  it('requires every word of the query', () => {
    expect(filterJournals(all, { query: 'rapat lancar' })).toEqual([work])
    expect(filterJournals(all, { query: 'rapat rindu' })).toEqual([])
  })

  it('filters by inclusive date range, mood, and tag', () => {
    expect(filterJournals(all, { from: '2027-01-06' })).toEqual([family])
    expect(filterJournals(all, { to: '2027-01-05' })).toEqual([work])
    expect(filterJournals(all, { mood: 'sad' })).toEqual([family])
    expect(filterJournals(all, { tag: 'kerja' })).toEqual([work])
  })

  it('returns everything without filters', () => {
    expect(filterJournals(all, {})).toEqual(all)
  })
})

describe('journalTitle', () => {
  it('falls back to the first written line, then to the template name', () => {
    expect(journalTitle(makeJournal({ title: 'Judul' }))).toBe('Judul')
    expect(journalTitle(makeJournal({ content: '\nBaris pertama\nBaris kedua' }))).toBe('Baris pertama')
    expect(journalTitle(makeJournal({ template: 'daily', answers: { happened: 'Hujan seharian' } }))).toBe('Hujan seharian')
    expect(journalTitle(makeJournal({ template: 'daily' }))).toBe('Refleksi harian')
  })

  it('cuts a long first line between words and leaves the rest to the excerpt', () => {
    const journal = makeJournal({ content: `${'kata '.repeat(40).trim()}\nBaris kedua` })
    const title = journalTitle(journal)
    expect(title).toBe(`${'kata '.repeat(12).trim()}...`)
    expect(journalExcerpt(journal)).toBe(`${'kata '.repeat(28)}Baris kedua`)
  })

  it('prefers to stop at the end of a sentence', () => {
    const journal = makeJournal({
      content: 'Hari yang penuh. Tiga rapat berturut-turut, lalu perjalanan pulang yang panjang karena hujan.',
    })
    expect(journalTitle(journal)).toBe('Hari yang penuh.')
    expect(journalExcerpt(journal)).toBe('Tiga rapat berturut-turut, lalu perjalanan pulang yang panjang karena hujan.')
  })

  it('cuts one endless word as well', () => {
    expect(journalTitle(makeJournal({ content: 'a'.repeat(500) }))).toBe(`${'a'.repeat(60)}...`)
  })
})

describe('journalExcerpt', () => {
  it('does not repeat a line that is already the title', () => {
    expect(journalExcerpt(makeJournal({ content: 'Baris pertama\nBaris kedua' }))).toBe('Baris kedua')
    expect(journalExcerpt(makeJournal({ title: 'Judul', content: 'Baris pertama\nBaris kedua' }))).toBe('Baris pertama Baris kedua')
  })
})

describe('isBlank', () => {
  it('treats whitespace as blank and a mood as content', () => {
    expect(isBlank(makeJournal({ content: '  \n', answers: { felt: ' ' } }))).toBe(true)
    expect(isBlank(makeJournal({ mood: 'happy' }))).toBe(false)
    expect(isBlank(makeJournal({ answers: { felt: 'lega' } }))).toBe(false)
  })
})
