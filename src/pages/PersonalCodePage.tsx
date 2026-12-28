import { PageHeader } from '@/components/ui/PageHeader'
import { PRINCIPLES } from '@/constants/principles'
import { useApp } from '@/hooks/useApp'
import { language, t } from '@/utils/language'

export function PersonalCodePage() {
  const { profile } = useApp()
  return (
    <>
      <PageHeader
        title="Personal Code"
        description={t(
          'Sepuluh prinsip untuk diingat saat harus memilih. Baca pelan-pelan, satu saja sudah cukup untuk hari ini.',
          'Ten principles to remember when you have to choose. Read them slowly. One is enough for today.',
        )}
        back={{ to: '/profile', label: t('Profil', 'Profile') }}
      />
      <ol className="max-w-5xl">
        {PRINCIPLES.map(({ title, original, meaning }) => (
          <li
            key={original}
            className="grid gap-x-16 gap-y-3 border-t border-line py-9 lg:grid-cols-[1fr_minmax(0,22rem)] lg:py-12"
          >
            <h2 className="text-2xl leading-tight sm:text-4xl">{t(title, original)}</h2>
            <div>
              <p className="text-silver">{meaning}</p>
              {language === 'id' && (
                <p className="mt-3 text-sm text-muted" lang="en">
                  {original}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
      <p className="max-w-5xl border-t border-line pt-9 text-silver">
        {t('Motomu', 'Your motto')}: <span className="text-ink">{profile.motto}</span>
      </p>
    </>
  )
}
