import type { SaveStatus as Status } from '@/hooks/useAutosave'
import { t } from '@/utils/language'

const LABELS: Record<Status, string> = {
  idle: t('Tersimpan otomatis saat kamu mengetik', 'Saved automatically as you type'),
  saving: t('Menyimpan...', 'Saving...'),
  saved: t('Tersimpan', 'Saved'),
  error: t(
    'Gagal menyimpan. Teksmu masih di sini, ubah sedikit untuk mencoba lagi.',
    'Not saved. Your text is still here. Change it a little to try again.',
  ),
}

export function SaveStatus({ status }: { status: Status }) {
  return (
    <p
      role={status === 'error' ? 'alert' : undefined}
      className={`text-xs ${status === 'error' ? 'text-danger' : 'text-muted'}`}
    >
      {LABELS[status]}
    </p>
  )
}
