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
      description: 'Sepuluh prinsip untuk diingat saat harus memilih',
      icon: ScrollText,
    },
    {
      to: '/profile/pause',
      label: 'P.A.U.S.E',
      description: 'Lima langkah saat emosi sedang kuat',
      icon: CirclePause,
    },
    {
      to: '/profile/settings',
      label: 'Pengaturan',
      description: 'Tema, ambang hari berhasil, dan pengingat',
      icon: SlidersHorizontal,
    },
    {
      to: '/profile/data',
      label: 'Data dan cadangan',
      description: settings.lastBackupAt
        ? `Cadangan terakhir ${formatTimestamp(settings.lastBackupAt)}`
        : 'Belum pernah dicadangkan',
      icon: HardDrive,
    },
  ]

  return (
    <>
      <PageHeader title="Profil" actions={<Button onClick={() => setEditing(true)}>Ubah profil</Button>} />
      <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_minmax(0,26rem)]">
        <div>
          <p className="font-display text-3xl leading-tight font-semibold break-words sm:text-5xl sm:leading-tight">
            <Motto text={profile.motto} />
          </p>
          <dl className="mt-10 grid max-w-xl gap-y-4 sm:grid-cols-[11rem_1fr]">
            <Fact label="Nama panggilan">{profile.displayName}</Fact>
            <Fact label="Tanggal mulai">{formatDate(profile.startDate, 'full')}</Fact>
            <Fact label="Posisi sekarang">{describeProgram(profile.startDate, today, journey.phases)}</Fact>
          </dl>
        </div>
        <nav aria-label="Bagian profil">
          <ul className="divide-y divide-line">
            {links.map((link) => (
              <ProfileLink key={link.to} {...link} />
            ))}
          </ul>
        </nav>
      </div>
      <Dialog open={editing} onClose={() => setEditing(false)} title="Ubah profil">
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
    if (await attempt(updateProfile(form), 'Profil diperbarui.')) onClose()
  }

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
      <ProfileFields
        value={form}
        onChange={setForm}
        errors={errors}
        startDateHint="Mengubahnya menggeser jadwal semua minggu. Catatanmu tetap di tanggalnya."
      />
      <div className="mt-2 flex flex-wrap justify-end gap-3">
        <Button onClick={onClose}>Batal</Button>
        <Button type="submit" variant="primary">
          Simpan profil
        </Button>
      </div>
    </form>
  )
}
