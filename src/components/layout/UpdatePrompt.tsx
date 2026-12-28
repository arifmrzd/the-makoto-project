import { useRegisterSW } from 'virtual:pwa-register/react'
import { Button } from '@/components/ui/Button'
import { t } from '@/utils/language'

export function UpdatePrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    // The plugin only reloads pages that opened with a service worker, so a first visit would stay on the old version.
    onNeedRefresh: () =>
      navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true }),
  })
  if (!needRefresh) return null
  return (
    <div
      role="alert"
      className="fixed inset-x-4 top-4 z-30 mx-auto flex max-w-lg flex-wrap items-center justify-between gap-3 rounded-card border border-line-strong bg-raised p-4 shadow-lg"
    >
      <p className="text-sm">
        {t(
          'Versi baru sudah siap. Selesaikan tulisanmu dulu, lalu muat ulang.',
          'A new version is ready. Finish what you are writing first, then reload.',
        )}
      </p>
      <div className="flex gap-2">
        <Button variant="ghost" onClick={() => setNeedRefresh(false)}>
          {t('Nanti', 'Later')}
        </Button>
        <Button variant="primary" onClick={() => void updateServiceWorker()}>
          {t('Muat ulang', 'Reload')}
        </Button>
      </div>
    </div>
  )
}
