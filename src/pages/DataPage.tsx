import { type FormEvent, useEffect, useId, useState } from 'react'
import { SettingsSection } from '@/components/profile/SettingsSection'
import { Button, buttonClass } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmDialog, Dialog } from '@/components/ui/Dialog'
import { Field } from '@/components/ui/Field'
import { PageHeader } from '@/components/ui/PageHeader'
import { useApp } from '@/hooks/useApp'
import { useRecordCounts } from '@/hooks/useData'
import {
  type Backup,
  countRecords,
  downloadBackup,
  eraseAllData,
  readBackup,
  type RecordCounts,
  restoreBackup,
} from '@/services/backupService'
import { attempt } from '@/stores/uiStore'
import { formatTimestamp } from '@/utils/date'
import { errorMessage } from '@/utils/errors'
import { LANGUAGE_KEY, t } from '@/utils/language'

export function DataPage() {
  const { settings } = useApp()
  return (
    <>
      <PageHeader
        title={t('Data dan cadangan', 'Data and backup')}
        description={t(
          'Catatanmu hanya ada di browser ini. Tidak ada salinan lain, kecuali cadangan yang kamu simpan sendiri.',
          'Your records exist only in this browser. There is no other copy, except the backups you keep yourself.',
        )}
        back={{ to: '/profile', label: t('Profil', 'Profile') }}
      />
      <div className="max-w-4xl">
        <Card title={t('Cadangan terakhir', 'Last backup')} className="mb-10 sm:p-6">
          <p className="font-display text-2xl font-semibold sm:text-3xl">
            {settings.lastBackupAt
              ? formatTimestamp(settings.lastBackupAt)
              : t('Belum pernah dibuat', 'None yet')}
          </p>
          <p className="mt-3 max-w-prose text-sm text-silver">
            {t(
              'Berkas cadangan berisi semua data, termasuk isi jurnal, dan tidak dikunci. Simpan di tempat yang hanya bisa kamu buka.',
              'The backup file contains all data, including your journal, and is not locked. Keep it in a place only you can open.',
            )}
          </p>
          <DownloadButton variant="primary" className="mt-5">
            {t('Unduh cadangan', 'Download backup')}
          </DownloadButton>
        </Card>
        <div className="divide-y divide-line">
          <SettingsSection
            title={t('Pulihkan dari cadangan', 'Restore from a backup')}
            description={t(
              'Pilih berkas .json yang pernah kamu unduh. Isinya ditampilkan dulu, belum ada yang diganti.',
              'Choose a .json file you downloaded before. You see its content first, and nothing is replaced yet.',
            )}
          >
            <RestoreForm />
          </SettingsSection>
          <SettingsSection
            title={t('Penyimpanan browser', 'Browser storage')}
            description={t(
              'Buat cadangan secara berkala, misalnya seminggu sekali setelah mengisi asesmen.',
              'Make a backup regularly, for example once a week after the assessment.',
            )}
          >
            <StorageStatus />
          </SettingsSection>
          <SettingsSection
            title={t('Mulai dari awal', 'Start over')}
            description={t(
              'Menghapus profil, kebiasaan, jurnal, asesmen, dan pengaturan dari perangkat ini.',
              'Deletes the profile, habits, journal, assessments, and settings from this device.',
            )}
          >
            <EraseControls lastBackupAt={settings.lastBackupAt} />
          </SettingsSection>
        </div>
      </div>
    </>
  )
}

interface DownloadButtonProps {
  variant?: 'primary'
  className?: string
  children: string
}

function DownloadButton({ children, ...props }: DownloadButtonProps) {
  return (
    <Button
      {...props}
      onClick={() =>
        void attempt(
          downloadBackup(),
          t('Cadangan dikirim ke folder unduhan.', 'The backup was sent to your downloads folder.'),
        )
      }
    >
      {children}
    </Button>
  )
}

function RestoreForm() {
  const [choice, setChoice] = useState<{ fileName: string; backup?: Backup; error?: string }>()
  const statusId = useId()

  const choose = async (file: File | undefined) => {
    if (!file) return
    try {
      setChoice({ fileName: file.name, backup: await readBackup(file) })
    } catch (reason) {
      setChoice({ fileName: file.name, error: errorMessage(reason) })
    }
  }

  return (
    <>
      <label
        className={buttonClass(
          'secondary',
          'relative has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent',
        )}
      >
        {t('Pilih berkas cadangan', 'Choose a backup file')}
        <input
          type="file"
          accept=".json,application/json"
          aria-describedby={statusId}
          className="absolute inset-0 size-full opacity-0 file:cursor-pointer"
          onChange={({ target }) => {
            void choose(target.files?.[0])
            // Lets the same file be chosen again, for example after repairing it.
            target.value = ''
          }}
        />
      </label>
      <div id={statusId} role="status" className="break-words not-empty:mt-4">
        {choice?.error && (
          <p className="text-sm text-danger">
            {choice.fileName}: {choice.error}
          </p>
        )}
        {choice?.backup && (
          <p>
            {t('Cadangan', 'Backup from')} {formatTimestamp(choice.backup.exportedAt)},{' '}
            {t('atas nama', 'belonging to')} {choice.backup.data.userProfile[0]!.displayName}
          </p>
        )}
      </div>
      {choice?.backup && <RestorePreview backup={choice.backup} onDone={() => setChoice(undefined)} />}
    </>
  )
}

const RECORD_LABELS: Record<keyof RecordCounts, string> = {
  habits: t('Kebiasaan', 'Habits'),
  habitChecks: t('Centang kebiasaan', 'Habit checks'),
  taskChecks: t('Centang tugas', 'Task checks'),
  journals: t('Jurnal', 'Journal entries'),
  assessments: t('Asesmen', 'Assessments'),
  dailyNotes: t('Catatan harian', 'Daily notes'),
}

function RestorePreview({ backup, onDone }: { backup: Backup; onDone: () => void }) {
  const current = useRecordCounts()
  const [confirming, setConfirming] = useState(false)
  const stored = countRecords(backup.data)

  const restore = async () => {
    setConfirming(false)
    const message = t('Data dari cadangan sudah dipulihkan.', 'The data from the backup has been restored.')
    if (await attempt(restoreBackup(backup), message)) onDone()
  }

  return (
    <>
      <table className="mt-3 w-full text-sm">
        <caption className="sr-only">
          {t(
            'Perbandingan isi perangkat ini dengan isi cadangan',
            'Comparison of the data on this device with the backup',
          )}
        </caption>
        <thead>
          <tr className="border-b border-line text-muted">
            <th scope="col" className="py-2 text-left font-normal">
              {t('Isi', 'Content')}
            </th>
            <th scope="col" className="py-2 pl-3 text-right font-normal">
              {t('Di perangkat ini', 'On this device')}
            </th>
            <th scope="col" className="py-2 pl-3 text-right font-normal">
              {t('Di cadangan', 'In the backup')}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {(Object.keys(RECORD_LABELS) as (keyof RecordCounts)[]).map((key) => (
            <tr key={key}>
              <th scope="row" className="py-2 text-left font-normal text-silver">
                {RECORD_LABELS[key]}
              </th>
              <td className="numeric pl-3 text-right">{current?.[key]}</td>
              <td className="numeric pl-3 text-right">{stored[key]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-5 max-w-prose text-sm text-silver">
        {t(
          'Memulihkan akan menghapus semua data di perangkat ini, lalu memakai isi cadangan. Datanya tidak digabung. Unduh data sekarang dulu kalau masih kamu perlukan.',
          'Restoring deletes all data on this device, then uses the content of the backup. The two are not merged. Download the current data first if you still need it.',
        )}
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <Button variant="danger" onClick={() => setConfirming(true)}>
          {t('Ganti semua data', 'Replace all data')}
        </Button>
        <DownloadButton>{t('Unduh data sekarang', 'Download current data')}</DownloadButton>
        <Button variant="ghost" onClick={onDone}>
          {t('Batal', 'Cancel')}
        </Button>
      </div>
      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        title={t('Ganti semua data?', 'Replace all data?')}
        confirmLabel={t('Ya, ganti semua', 'Yes, replace all')}
        danger
        onConfirm={() => void restore()}
      >
        {t(
          `Data di perangkat ini dihapus dan diganti dengan cadangan ${formatTimestamp(backup.exportedAt)}. Tindakan ini tidak bisa dibatalkan.`,
          `The data on this device is deleted and replaced with the backup from ${formatTimestamp(backup.exportedAt)}. This cannot be undone.`,
        )}
      </ConfirmDialog>
    </>
  )
}

function StorageStatus() {
  const [persisted, setPersisted] = useState<boolean>()
  const [declined, setDeclined] = useState(false)
  useEffect(() => {
    void navigator.storage?.persisted?.().then(setPersisted)
  }, [])

  const request = async () => {
    const granted = await navigator.storage.persist()
    setPersisted(granted)
    setDeclined(!granted)
  }

  return (
    <div className="max-w-prose text-silver">
      <p>
        {persisted
          ? t(
              'Browser sudah setuju menyimpan data ini secara permanen, jadi tidak dihapus otomatis saat ruang menipis.',
              'The browser has agreed to keep this data permanently, so it is not deleted automatically when space runs low.',
            )
          : t(
              'Browser boleh menghapus data ini saat ruang perangkat menipis.',
              'The browser may delete this data when the device runs low on space.',
            )}{' '}
        {t(
          'Data tetap hilang kalau kamu membersihkan data situs atau menghapus browser.',
          'The data is still lost if you clear the site data or remove the browser.',
        )}
      </p>
      {persisted === false && (
        <Button className="mt-4" onClick={() => void request()}>
          {t('Minta penyimpanan permanen', 'Ask for permanent storage')}
        </Button>
      )}
      {declined && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {t(
            'Browser menolak permintaan ini. Coba lagi setelah aplikasi dipasang ke perangkat.',
            'The browser declined this request. Try again after installing the app on your device.',
          )}
        </p>
      )}
    </div>
  )
}

const ERASE_WORD = t('HAPUS', 'DELETE')

function EraseControls({ lastBackupAt }: { lastBackupAt: string | null }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="danger" onClick={() => setOpen(true)}>
        {t('Hapus semua data', 'Delete all data')}
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} title={t('Hapus semua data?', 'Delete all data?')}>
        <EraseForm lastBackupAt={lastBackupAt} onClose={() => setOpen(false)} />
      </Dialog>
    </>
  )
}

function EraseForm({ lastBackupAt, onClose }: { lastBackupAt: string | null; onClose: () => void }) {
  const [word, setWord] = useState('')
  const [error, setError] = useState<string>()

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (word.trim().toUpperCase() !== ERASE_WORD) {
      setError(
        t(
          `Ketik ${ERASE_WORD} dulu, supaya ini bukan salah tekan.`,
          `Type ${ERASE_WORD} first, so this cannot happen by accident.`,
        ),
      )
      return
    }
    if (!(await attempt(eraseAllData()))) return
    // The language stays: it is not about the user, and the welcome screen must remain readable.
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith('makoto-') && key !== LANGUAGE_KEY) localStorage.removeItem(key)
    }
    // Also drops what is still in memory, such as journal filters.
    location.reload()
  }

  return (
    <form noValidate onSubmit={(event) => void submit(event)}>
      <p className="text-silver">
        {lastBackupAt
          ? t(
              `Yang bisa dikembalikan hanya isi cadangan ${formatTimestamp(lastBackupAt)}, kalau berkasnya masih kamu simpan.`,
              `Only the content of the backup from ${formatTimestamp(lastBackupAt)} can be brought back, if you still have the file.`,
            )
          : t(
              'Kamu belum punya cadangan, jadi tidak ada yang bisa dikembalikan setelah ini.',
              'You have no backup yet, so nothing can be brought back after this.',
            )}
      </p>
      <Field
        label={t(`Ketik ${ERASE_WORD} untuk melanjutkan`, `Type ${ERASE_WORD} to continue`)}
        error={error}
        className="mt-4"
      >
        {(control) => (
          <input
            {...control}
            className="control"
            autoComplete="off"
            autoCapitalize="characters"
            value={word}
            onChange={(event) => setWord(event.target.value)}
          />
        )}
      </Field>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Button onClick={onClose}>{t('Batal', 'Cancel')}</Button>
        <Button type="submit" variant="danger">
          {t('Hapus selamanya', 'Delete forever')}
        </Button>
      </div>
    </form>
  )
}
