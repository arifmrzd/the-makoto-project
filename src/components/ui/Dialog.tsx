import { type ReactNode, useEffect, useRef } from 'react'
import { Toaster } from '@/components/layout/Toaster'
import { t } from '@/utils/language'
import { Button } from './Button'

interface DialogProps {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
}

/** The native dialog brings the focus trap, Escape, and inert background with it. */
export function Dialog({ open, onClose, title, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(32rem,calc(100vw-2rem))] rounded-card bg-surface text-ink shadow-2xl backdrop:bg-scrim"
    >
      {open && (
        <>
          <div className="p-6">
            <h2 className="mb-3 text-xl">{title}</h2>
            {children}
          </div>
          {/* Messages outside a modal dialog are dimmed, unreachable, and not read aloud. */}
          <Toaster />
        </>
      )}
    </dialog>
  )
}

interface ConfirmDialogProps extends DialogProps {
  confirmLabel: string
  danger?: boolean
  onConfirm: () => void
}

export function ConfirmDialog({ confirmLabel, danger, onConfirm, children, ...dialog }: ConfirmDialogProps) {
  return (
    <Dialog {...dialog}>
      <div className="text-silver">{children}</div>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Button onClick={dialog.onClose}>{t('Batal', 'Cancel')}</Button>
        <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </Dialog>
  )
}
