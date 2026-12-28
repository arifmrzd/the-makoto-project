import { Link } from 'react-router'
import { buttonClass } from '@/components/ui/Button'
import { PageHeader } from '@/components/ui/PageHeader'

export function NotFoundPage() {
  return (
    <>
      <PageHeader
        title="Halaman tidak ditemukan"
        description="Alamat ini tidak ada di aplikasi. Mungkin tautannya salah ketik."
      />
      <Link to="/" className={buttonClass('primary')}>
        Kembali ke Beranda
      </Link>
    </>
  )
}
