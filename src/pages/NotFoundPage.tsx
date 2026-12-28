import { Link } from 'react-router'
import { buttonClass } from '@/components/ui/Button'
import { PageHeader } from '@/components/ui/PageHeader'
import { t } from '@/utils/language'

export function NotFoundPage() {
  return (
    <>
      <PageHeader
        title={t('Halaman tidak ditemukan', 'Page not found')}
        description={t(
          'Alamat ini tidak ada di aplikasi. Mungkin tautannya salah ketik.',
          'This address does not exist in the app. The link may be mistyped.',
        )}
      />
      <Link to="/" className={buttonClass('primary')}>
        {t('Kembali ke Beranda', 'Back to Home')}
      </Link>
    </>
  )
}
