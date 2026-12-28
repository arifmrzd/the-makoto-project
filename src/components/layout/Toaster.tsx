import { X } from 'lucide-react'
import { IconButton } from '@/components/ui/Button'
import { useUiStore } from '@/stores/uiStore'
import { t } from '@/utils/language'

export function Toaster() {
  const toasts = useUiStore((state) => state.toasts)
  const dismiss = useUiStore((state) => state.dismiss)
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-30 flex flex-col items-center gap-2 md:bottom-6"
    >
      {toasts.map(({ id, message, tone }) => (
        <div
          key={id}
          className={`pointer-events-auto flex max-w-md items-center gap-2 rounded-control border bg-raised py-1 pr-1 pl-4 text-sm shadow-lg ${
            tone === 'error' ? 'border-danger' : 'border-line-strong'
          }`}
        >
          <p className="py-2">{message}</p>
          <IconButton label={t('Tutup pesan', 'Close message')} onClick={() => dismiss(id)}>
            <X size={16} aria-hidden="true" />
          </IconButton>
        </div>
      ))}
    </div>
  )
}
