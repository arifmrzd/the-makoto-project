import { TEMPLATE_LABELS, TEMPLATE_QUESTIONS } from '@/constants/journal'
import type { DateKey, Journal, Mood } from '@/types/entities'

export interface JournalFilter {
  query?: string
  mood?: Mood | ''
  tag?: string
  from?: DateKey
  to?: DateKey
}

type JournalText = Pick<Journal, 'template' | 'title' | 'content' | 'answers'>

export function parseTags(input: string): string[] {
  const tags = input.split(',').map((tag) => tag.replace(/#/g, '').trim().replace(/\s+/g, ' ').toLowerCase())
  return [...new Set(tags.filter(Boolean))]
}

function writtenLines({ template, content, answers }: JournalText): string[] {
  const parts = [content, ...TEMPLATE_QUESTIONS[template].map(({ key }) => answers[key] ?? '')]
  return parts
    .flatMap((part) => part.split('\n'))
    .map((line) => line.trim())
    .filter(Boolean)
}

const LEAD_LENGTH = 60

/** Splits off the start of the text, which stands in for a missing title. */
function splitLead(journal: JournalText): [lead: string, rest: string] {
  const [first = '', ...others] = writtenLines(journal)
  if (first.length <= LEAD_LENGTH) return [first, others.join(' ')]
  const after = (cut: number) => [first.slice(cut).trim(), ...others].join(' ')
  const sentences = /^.+[.!?](?=\s)/.exec(first.slice(0, LEAD_LENGTH + 1))?.[0]
  if (sentences) return [sentences, after(sentences.length)]
  const space = first.lastIndexOf(' ', LEAD_LENGTH)
  const cut = space > 0 ? space : LEAD_LENGTH
  return [`${first.slice(0, cut)}...`, after(cut)]
}

export function journalTitle(journal: JournalText): string {
  return journal.title.trim() || splitLead(journal)[0] || TEMPLATE_LABELS[journal.template]
}

/** Text shown under the title in lists, without repeating what the title already says. */
export function journalExcerpt(journal: JournalText): string {
  return journal.title.trim() ? writtenLines(journal).join(' ') : splitLead(journal)[1]
}

export function isBlank({ title, content, answers, mood, tags }: Omit<Journal, 'id' | 'createdAt' | 'updatedAt'>) {
  const text = [title, content, ...Object.values(answers)].join('')
  return !text.trim() && mood === null && tags.length === 0
}

export function filterJournals(
  journals: Journal[],
  { query = '', mood, tag, from, to }: JournalFilter,
): Journal[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  return journals.filter((journal) => {
    if (mood && journal.mood !== mood) return false
    if (tag && !journal.tags.includes(tag)) return false
    if (from && journal.date < from) return false
    if (to && journal.date > to) return false
    if (words.length === 0) return true
    const text = [journal.title, journal.content, ...Object.values(journal.answers), ...journal.tags]
      .join('\n')
      .toLowerCase()
    return words.every((word) => text.includes(word))
  })
}
