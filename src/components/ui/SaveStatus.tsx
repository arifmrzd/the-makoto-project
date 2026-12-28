import type { SaveStatus as Status } from '@/hooks/useAutosave'

const LABELS: Record<Status, string> = {
  idle: 'Tersimpan otomatis saat kamu mengetik',
  saving: 'Menyimpan...',
  saved: 'Tersimpan',
  error: 'Gagal menyimpan. Teksmu masih di sini, ubah sedikit untuk mencoba lagi.',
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
