import { useRouteError } from 'react-router'
import { Button } from '@/components/ui/Button'
import { usePageTitle } from '@/components/ui/PageHeader'
import { t } from '@/utils/language'

export function ErrorPage() {
  const error = useRouteError()
  usePageTitle(t('Terjadi kesalahan', 'Something went wrong'))
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-start justify-center gap-4 p-6">
      <h1 className="text-3xl">{t('Halaman ini gagal dimuat', 'This page could not load')}</h1>
      <p className="text-silver">
        {t(
          'Data kamu tidak dihapus. Penyebab yang umum: browser memblokir penyimpanan (mode privat atau setelan cookie), ruang perangkat penuh, atau aplikasi baru saja diperbarui.',
          'Your data was not deleted. Common causes: the browser blocks storage (private mode or cookie settings), the device is out of space, or the app was just updated.',
        )}
      </p>
      <Button variant="primary" onClick={() => location.reload()}>
        {t('Muat ulang', 'Reload')}
      </Button>
      <details className="w-full text-sm text-muted">
        <summary className="min-h-11 content-center">{t('Rincian teknis', 'Technical details')}</summary>
        <pre className="overflow-x-auto rounded-control bg-surface p-4 whitespace-pre-wrap">
          {error instanceof Error ? `${error.name}: ${error.message}` : JSON.stringify(error)}
        </pre>
      </details>
    </main>
  )
}
