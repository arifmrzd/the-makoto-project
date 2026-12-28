import { PageHeader } from '@/components/ui/PageHeader'
import { PRINCIPLES } from '@/constants/principles'
import { useApp } from '@/hooks/useApp'

export function PersonalCodePage() {
  const { profile } = useApp()
  return (
    <>
      <PageHeader
        title="Personal Code"
        description="Sepuluh prinsip untuk diingat saat harus memilih. Baca pelan-pelan, satu saja sudah cukup untuk hari ini."
        back={{ to: '/profile', label: 'Profil' }}
      />
      <ol className="max-w-5xl">
        {PRINCIPLES.map(({ title, original, meaning }) => (
          <li
            key={original}
            className="grid gap-x-16 gap-y-3 border-t border-line py-9 lg:grid-cols-[1fr_minmax(0,22rem)] lg:py-12"
          >
            <h2 className="text-2xl leading-tight sm:text-4xl">{title}</h2>
            <div>
              <p className="text-silver">{meaning}</p>
              <p className="mt-3 text-sm text-muted" lang="en">
                {original}
              </p>
            </div>
          </li>
        ))}
      </ol>
      <p className="max-w-5xl border-t border-line pt-9 text-silver">
        Motomu: <span className="text-ink">{profile.motto}</span>
      </p>
    </>
  )
}
