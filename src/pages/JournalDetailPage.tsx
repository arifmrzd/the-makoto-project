import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Button, buttonClass } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/Dialog'
import { Loading } from '@/components/ui/feedback'
import { PageHeader } from '@/components/ui/PageHeader'
import { MOOD_LABELS, TEMPLATE_LABELS, TEMPLATE_QUESTIONS } from '@/constants/journal'
import { useJournal } from '@/hooks/useData'
import { deleteJournal } from '@/services/journalService'
import { attempt } from '@/stores/uiStore'
import { formatDate } from '@/utils/date'
import { t } from '@/utils/language'
import { NotFoundPage } from './NotFoundPage'

export function JournalDetailPage() {
  const { journalId = '' } = useParams()
  const navigate = useNavigate()
  const journal = useJournal(journalId)
  const [confirming, setConfirming] = useState(false)
  if (journal === undefined) return <Loading />
  if (journal === null) return <NotFoundPage />

  const date = formatDate(journal.date, 'full')
  const template = TEMPLATE_LABELS[journal.template]
  const answered = TEMPLATE_QUESTIONS[journal.template].filter(({ key }) => journal.answers[key]?.trim())

  const remove = async () => {
    // Leaves first, so this page never shows an entry that is already gone.
    await navigate('/journal', { replace: true })
    void attempt(deleteJournal(journal.id), t('Jurnal dihapus.', 'Journal entry deleted.'))
  }

  return (
    <article>
      <PageHeader
        title={journal.title.trim() || date}
        description={journal.title.trim() ? `${template}. ${date}.` : template}
        back={{ to: '/journal', label: t('Jurnal', 'Journal') }}
        actions={
          <>
            <Link to={`/journal/${journal.id}/edit`} className={buttonClass()}>
              {t('Ubah', 'Edit')}
            </Link>
            <Button variant="danger" onClick={() => setConfirming(true)}>
              {t('Hapus', 'Delete')}
            </Button>
          </>
        }
      />
      <div className="flex max-w-prose flex-col gap-7">
        {journal.content && <p className="break-words whitespace-pre-wrap">{journal.content}</p>}
        {answered.map(({ key, question }) => (
          <section key={key}>
            <h2 className="text-lg">{question}</h2>
            <p className="mt-2 break-words whitespace-pre-wrap text-silver">{journal.answers[key]}</p>
          </section>
        ))}
        {(journal.mood || journal.tags.length > 0) && (
          <dl className="flex flex-wrap gap-x-10 gap-y-3 border-t border-line pt-5 text-sm">
            {journal.mood && (
              <div>
                <dt className="text-muted">{t('Suasana hati', 'Mood')}</dt>
                <dd className="mt-0.5">{MOOD_LABELS[journal.mood]}</dd>
              </div>
            )}
            {journal.tags.length > 0 && (
              <div className="min-w-0">
                <dt className="text-muted">{t('Tag', 'Tags')}</dt>
                <dd className="mt-0.5 break-words">{journal.tags.join(', ')}</dd>
              </div>
            )}
          </dl>
        )}
      </div>
      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        title={t('Hapus jurnal ini?', 'Delete this journal entry?')}
        confirmLabel={t('Hapus jurnal', 'Delete entry')}
        danger
        onConfirm={() => void remove()}
      >
        {t(
          'Jurnal ini akan hilang dari perangkat dan tidak bisa dikembalikan, kecuali kamu punya cadangannya.',
          'This entry will be removed from the device and cannot be brought back, unless you have a backup of it.',
        )}
      </ConfirmDialog>
    </article>
  )
}
