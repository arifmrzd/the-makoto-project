import { CirclePause, HardDrive, type LucideIcon, ScrollText, SlidersHorizontal } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { Link } from 'react-router'
import { ProfileFields } from '@/components/profile/ProfileFields'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { Loading } from '@/components/ui/feedback'
import { Motto } from '@/components/ui/Motto'
import { PageHeader } from '@/components/ui/PageHeader'
import { useApp } from '@/hooks/useApp'
import { useJourney } from '@/hooks/useData'
import { profileInputSchema, updateProfile } from '@/services/profileService'
import { attempt } from '@/stores/uiStore'
import type { UserProfile } from '@/types/entities'
import { formatDate, formatTimestamp } from '@/utils/date'
import { fieldErrors } from '@/utils/errors'
import { t } from '@/utils/language'
import { describeProgram } from '@/utils/program'

export function ProfilePage() {
  const { profile, settings, today } = useApp()
  const journey = useJourney()
  const [editing, setEditing] = useState(false)
  if (!journey) return <Loading />

  const links = [
    {
      to: '/profile/code',
      label: 'Personal Code',
      description: t(
        'Sepuluh prinsip untuk diingat saat harus memilih',
        'Ten principles to remember when you have to choose',
      ),
      icon: ScrollText,
    },
    {
      to: '/profile/pause',
      label: 'P.A.U.S.E',
      description: t('Lima langkah saat emosi sedang kuat', 'Five steps for when emotions are strong'),
      icon: CirclePause,
    },
    {
      to: '/profile/settings',
      label: t('Pengaturan', 'Settings'),
      description: t(
        'Bahasa, tema, ambang hari berhasil, dan pengingat',
        'Language, theme, successful day threshold, and reminder',
      ),
      icon: SlidersHorizontal,
    },
    {
      to: '/profile/data',
      label: t('Data dan cadangan', 'Data and backup'),
      description: settings.lastBackupAt
        ? `${t('Cadangan terakhir', 'Last backup')} ${formatTimestamp(settings.lastBackupAt)}`
        : t('Belum pernah dicadangkan', 'Never backed up'),
      icon: HardDrive,
    },
  ]

  return (
    <>
      <PageHeader
        title={t('Profil', 'Profile')}
        actions={<Button onClick={() => setEditing(true)}>{t('Ubah profil', 'Edit profile')}</Button>}
      />
      <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_minmax(0,26rem)]">
        <div>
          <p className="font-display text-3xl leading-tight font-semibold break-words sm:text-5xl sm:leading-tight">
            <Motto text={profile.motto} />
          </p>
          <dl className="mt-10 grid max-w-xl gap-y-4 sm:grid-cols-[11rem_1fr]">
            <Fact label={t('Nama panggilan', 'Display name')}>{profile.displayName}</Fact>
            <Fact label={t('Tanggal mulai', 'Start date')}>{formatDate(profile.startDate, 'full')}</Fact>
            <Fact label={t('Posisi sekarang', 'Where you are now')}>
              {describeProgram(profile.startDate, today, journey.phases)}
            </Fact>
          </dl>
        </div>
        <nav aria-label={t('Bagian profil', 'Profile sections')}>
          <ul className="divide-y divide-line">
            {links.map((link) => (
              <ProfileLink key={link.to} {...link} />
            ))}
          </ul>
        </nav>
      </div>
      <Dialog open={editing} onClose={() => setEditing(false)} title={t('Ubah profil', 'Edit profile')}>
        <ProfileForm profile={profile} onClose={() => setEditing(false)} />
      </Dialog>
    </>
  )
}

function Fact({ label, children }: { label: string; children: string }) {
  return (
    <div className="contents">
      <dt className="text-sm text-muted sm:pt-0.5">{label}</dt>
      <dd className="-mt-3 min-w-0 break-words sm:mt-0">{children}</dd>
    </div>
  )
}

interface ProfileLinkProps {
  to: string
  label: string
  description: string
  icon: LucideIcon
}

function ProfileLink({ to, label, description, icon: Icon }: ProfileLinkProps) {
  return (
    <li>
      <Link
        to={to}
        className="flex min-h-16 items-center gap-4 rounded-control px-2.5 py-3.5 transition-colors hover:bg-surface"
      >
        <Icon size={20} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-accent" />
        <span className="min-w-0">
          <span className="block font-medium">{label}</span>
          <span className="block text-sm text-muted">{description}</span>
        </span>
      </Link>
    </li>
  )
}

function ProfileForm({ profile, onClose }: { profile: UserProfile; onClose: () => void }) {
  const [form, setForm] = useState({
    displayName: profile.displayName,
    motto: profile.motto,
    startDate: profile.startDate,
  })
  const [submitted, setSubmitted] = useState(false)
  const errors = submitted ? fieldErrors(profileInputSchema, form) : {}

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setSubmitted(true)
    if (!profileInputSchema.safeParse(form).success) return
    if (await attempt(updateProfile(form), t('Profil diperbarui.', 'Profile updated.'))) onClose()
  }

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
      <ProfileFields
        value={form}
        onChange={setForm}
        errors={errors}
        startDateHint={t(
          'Mengubahnya menggeser jadwal semua minggu. Catatanmu tetap di tanggalnya.',
          'Changing it moves the schedule of every week. Your records stay on their dates.',
        )}
      />
      <div className="mt-2 flex flex-wrap justify-end gap-3">
        <Button onClick={onClose}>{t('Batal', 'Cancel')}</Button>
        <Button type="submit" variant="primary">
          {t('Simpan profil', 'Save profile')}
        </Button>
      </div>
    </form>
  )
}
