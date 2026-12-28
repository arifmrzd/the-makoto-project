import { useRouteError } from 'react-router'
import { Button } from '@/components/ui/Button'
import { usePageTitle } from '@/components/ui/PageHeader'

export function ErrorPage() {
  const error = useRouteError()
  usePageTitle('Terjadi kesalahan')
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-start justify-center gap-4 p-6">
      <h1 className="text-3xl">Halaman ini gagal dimuat</h1>
      <p className="text-silver">
        Data kamu tidak dihapus. Penyebab yang umum: browser memblokir penyimpanan (mode privat atau setelan
        cookie), ruang perangkat penuh, atau aplikasi baru saja diperbarui.
      </p>
      <Button variant="primary" onClick={() => location.reload()}>
        Muat ulang
      </Button>
      <details className="w-full text-sm text-muted">
        <summary className="min-h-11 content-center">Rincian teknis</summary>
        <pre className="overflow-x-auto rounded-control bg-surface p-4 whitespace-pre-wrap">
          {error instanceof Error ? `${error.name}: ${error.message}` : JSON.stringify(error)}
        </pre>
      </details>
    </main>
  )
}
