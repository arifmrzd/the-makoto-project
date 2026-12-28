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

export function DataPage() {
  const { settings } = useApp()
  return (
    <>
      <PageHeader
        title="Data dan cadangan"
        description="Catatanmu hanya ada di browser ini. Tidak ada salinan lain, kecuali cadangan yang kamu simpan sendiri."
        back={{ to: '/profile', label: 'Profil' }}
      />
      <div className="max-w-4xl">
        <Card title="Cadangan terakhir" className="mb-10 sm:p-6">
          <p className="font-display text-2xl font-semibold sm:text-3xl">
            {settings.lastBackupAt ? formatTimestamp(settings.lastBackupAt) : 'Belum pernah dibuat'}
          </p>
          <p className="mt-3 max-w-prose text-sm text-silver">
            Berkas cadangan berisi semua data, termasuk isi jurnal, dan tidak dikunci. Simpan di tempat yang hanya
            bisa kamu buka.
          </p>
          <DownloadButton variant="primary" className="mt-5">
            Unduh cadangan
          </DownloadButton>
        </Card>
        <div className="divide-y divide-line">
          <SettingsSection
            title="Pulihkan dari cadangan"
            description="Pilih berkas .json yang pernah kamu unduh. Isinya ditampilkan dulu, belum ada yang diganti."
          >
            <RestoreForm />
          </SettingsSection>
          <SettingsSection
            title="Penyimpanan browser"
            description="Buat cadangan secara berkala, misalnya seminggu sekali setelah mengisi asesmen."
          >
            <StorageStatus />
          </SettingsSection>
          <SettingsSection
            title="Mulai dari awal"
            description="Menghapus profil, kebiasaan, jurnal, asesmen, dan pengaturan dari perangkat ini."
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
    <Button {...props} onClick={() => void attempt(downloadBackup(), 'Cadangan dikirim ke folder unduhan.')}>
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
        Pilih berkas cadangan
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
            Cadangan {formatTimestamp(choice.backup.exportedAt)}, atas nama{' '}
            {choice.backup.data.userProfile[0]!.displayName}
          </p>
        )}
      </div>
      {choice?.backup && <RestorePreview backup={choice.backup} onDone={() => setChoice(undefined)} />}
    </>
  )
}

const RECORD_LABELS: Record<keyof RecordCounts, string> = {
  habits: 'Kebiasaan',
  habitChecks: 'Centang kebiasaan',
  taskChecks: 'Centang tugas',
  journals: 'Jurnal',
  assessments: 'Asesmen',
  dailyNotes: 'Catatan harian',
}

function RestorePreview({ backup, onDone }: { backup: Backup; onDone: () => void }) {
  const current = useRecordCounts()
  const [confirming, setConfirming] = useState(false)
  const stored = countRecords(backup.data)

  const restore = async () => {
    setConfirming(false)
    if (await attempt(restoreBackup(backup), 'Data dari cadangan sudah dipulihkan.')) onDone()
  }

  return (
    <>
      <table className="mt-3 w-full text-sm">
        <caption className="sr-only">Perbandingan isi perangkat ini dengan isi cadangan</caption>
        <thead>
          <tr className="border-b border-line text-muted">
            <th scope="col" className="py-2 text-left font-normal">
              Isi
            </th>
            <th scope="col" className="py-2 pl-3 text-right font-normal">
              Di perangkat ini
            </th>
            <th scope="col" className="py-2 pl-3 text-right font-normal">
              Di cadangan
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
        Memulihkan akan menghapus semua data di perangkat ini, lalu memakai isi cadangan. Datanya tidak digabung.
        Unduh data sekarang dulu kalau masih kamu perlukan.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <Button variant="danger" onClick={() => setConfirming(true)}>
          Ganti semua data
        </Button>
        <DownloadButton>Unduh data sekarang</DownloadButton>
        <Button variant="ghost" onClick={onDone}>
          Batal
        </Button>
      </div>
      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        title="Ganti semua data?"
        confirmLabel="Ya, ganti semua"
        danger
        onConfirm={() => void restore()}
      >
        Data di perangkat ini dihapus dan diganti dengan cadangan {formatTimestamp(backup.exportedAt)}. Tindakan ini
        tidak bisa dibatalkan.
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
          ? 'Browser sudah setuju menyimpan data ini secara permanen, jadi tidak dihapus otomatis saat ruang menipis. '
          : 'Browser boleh menghapus data ini saat ruang perangkat menipis. '}
        Data tetap hilang kalau kamu membersihkan data situs atau menghapus browser.
      </p>
      {persisted === false && (
        <Button className="mt-4" onClick={() => void request()}>
          Minta penyimpanan permanen
        </Button>
      )}
      {declined && (
        <p role="alert" className="mt-3 text-sm text-danger">
          Browser menolak permintaan ini. Coba lagi setelah aplikasi dipasang ke perangkat.
        </p>
      )}
    </div>
  )
}

const ERASE_WORD = 'HAPUS'

function EraseControls({ lastBackupAt }: { lastBackupAt: string | null }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="danger" onClick={() => setOpen(true)}>
        Hapus semua data
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Hapus semua data?">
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
      setError(`Ketik ${ERASE_WORD} dulu, supaya ini bukan salah tekan.`)
      return
    }
    if (!(await attempt(eraseAllData()))) return
    for (const key of Object.keys(localStorage)) if (key.startsWith('makoto-')) localStorage.removeItem(key)
    // Also drops what is still in memory, such as journal filters.
    location.reload()
  }

  return (
    <form noValidate onSubmit={(event) => void submit(event)}>
      <p className="text-silver">
        {lastBackupAt
          ? `Yang bisa dikembalikan hanya isi cadangan ${formatTimestamp(lastBackupAt)}, kalau berkasnya masih kamu simpan.`
          : 'Kamu belum punya cadangan, jadi tidak ada yang bisa dikembalikan setelah ini.'}
      </p>
      <Field label={`Ketik ${ERASE_WORD} untuk melanjutkan`} error={error} className="mt-4">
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
        <Button onClick={onClose}>Batal</Button>
        <Button type="submit" variant="danger">
          Hapus selamanya
        </Button>
      </div>
    </form>
  )
}
