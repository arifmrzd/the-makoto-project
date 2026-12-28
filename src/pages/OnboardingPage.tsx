import { type FormEvent, useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { ProfileFields } from '@/components/profile/ProfileFields'
import { Button } from '@/components/ui/Button'
import { Loading } from '@/components/ui/feedback'
import { MoonDial } from '@/components/ui/MoonDial'
import { Motto } from '@/components/ui/Motto'
import { usePageTitle } from '@/components/ui/PageHeader'
import { PHASES, PHASES_EN } from '@/constants/phases'
import { useSetupState } from '@/hooks/useApp'
import { useToday } from '@/hooks/useClock'
import { completeOnboarding } from '@/services/onboardingService'
import { profileInputSchema } from '@/services/profileService'
import { attempt } from '@/stores/uiStore'
import { fieldErrors } from '@/utils/errors'
import { changeLanguage, type Language, LANGUAGE_NAMES, t } from '@/utils/language'

const CORE_MOTTO = 'Quiet mind. Strong will. Meaningful life.'
const MOON_BY_STEP = [0.16, 0.5, 0.88]
const OTHER_LANGUAGE = t<Language>('en', 'id')

export function OnboardingPage() {
  usePageTitle(t('Mulai', 'Start'))
  const setup = useSetupState()
  const [step, setStep] = useState(0)

  if (!setup) return <Loading />
  if (setup.settings?.onboardingCompletedAt) return <Navigate to="/" replace />

  return (
    <main className="mx-auto grid min-h-dvh max-w-5xl content-center items-center gap-x-16 gap-y-8 px-5 py-10 md:grid-cols-[minmax(0,18rem)_1fr]">
      <div className="flex flex-col items-start gap-6 md:items-center">
        <MoonDial value={MOON_BY_STEP[step] ?? 0} className="size-28 md:size-64" />
        <p className="text-sm text-muted md:text-center">
          <span className="block font-display font-semibold text-ink">THE MAKOTO PROJECT</span>
          {t(`Langkah ${step + 1} dari 3`, `Step ${step + 1} of 3`)}
        </p>
      </div>
      {step === 0 && <Purpose onNext={() => setStep(1)} />}
      {step === 1 && <Program onNext={() => setStep(2)} onBack={() => setStep(0)} />}
      {step === 2 && <ProfileForm onBack={() => setStep(1)} />}
    </main>
  )
}

function Purpose({ onNext }: { onNext: () => void }) {
  return (
    <section className="flex flex-col items-start gap-5">
      <h1 className="text-4xl sm:text-5xl">
        <Motto text={CORE_MOTTO} />
      </h1>
      <p className="max-w-prose text-lg text-silver">
        {t('12 minggu belajar', '12 weeks of learning to be')}{' '}
        <span className="inline-block">{t('tenang tanpa memendam,', 'calm but not cold,')}</span>{' '}
        <span className="inline-block">{t('mandiri tanpa menjauh.', 'independent but not alone.')}</span>
      </p>
      <p className="text-sm text-muted">
        {t('Catatanmu tetap di perangkat ini.', 'Your notes stay on this device.')}
      </p>
      <div className="flex flex-wrap gap-3">
        <Button variant="primary" onClick={onNext}>
          {t('Lihat programnya', 'See the program')}
        </Button>
        <Button variant="ghost" lang={OTHER_LANGUAGE} onClick={() => changeLanguage(OTHER_LANGUAGE)}>
          {LANGUAGE_NAMES[OTHER_LANGUAGE]}
        </Button>
      </div>
    </section>
  )
}

function Program({ onNext, onBack }: { onNext: () => void; onBack: () => void }) {
  return (
    <section className="flex flex-col items-start gap-6">
      <div>
        <h1 className="text-3xl sm:text-4xl">{t('12 minggu dalam empat fase', '12 weeks in four phases')}</h1>
        <p className="mt-3 max-w-prose text-silver">
          {t(
            'Tiap minggu berisi satu tujuan, panduan singkat, empat tugas, dan pertanyaan refleksi. Urutannya disarankan, tetapi tidak dikunci.',
            'Each week has one goal, short guidance, four tasks, and a reflection question. The order is suggested, but nothing is locked.',
          )}
        </p>
      </div>
      <ol className="w-full divide-y divide-line">
        {t(PHASES, PHASES_EN).map(({ number, name, topics }) => (
          <li key={number} className="grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[10rem_1fr]">
            <div>
              <h2 className="text-lg">{name}</h2>
              <p className="text-sm text-muted">
                {t('Minggu', 'Weeks')} {number * 3 - 2} {t('sampai', 'to')} {number * 3}
              </p>
            </div>
            <p className="text-silver first-letter:uppercase">{topics.join(', ')}.</p>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap gap-3">
        <Button variant="primary" onClick={onNext}>
          {t('Siapkan program saya', 'Set up my program')}
        </Button>
        <Button variant="ghost" onClick={onBack}>
          {t('Kembali', 'Back')}
        </Button>
      </div>
    </section>
  )
}

function ProfileForm({ onBack }: { onBack: () => void }) {
  const today = useToday()
  const navigate = useNavigate()
  const [form, setForm] = useState({ displayName: '', motto: CORE_MOTTO, startDate: today })
  const [submitted, setSubmitted] = useState(false)
  const [saving, setSaving] = useState(false)
  const errors = submitted ? fieldErrors(profileInputSchema, form) : {}

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setSubmitted(true)
    if (!profileInputSchema.safeParse(form).success) return
    setSaving(true)
    // Asks the browser not to evict the data. Declining is fine, so the answer is not awaited.
    void navigator.storage?.persist?.()
    if (await attempt(completeOnboarding(form, today))) await navigate('/', { replace: true })
    else setSaving(false)
  }

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="flex max-w-lg flex-col gap-5">
      <h1 className="text-3xl sm:text-4xl">{t('Siapkan programmu', 'Set up your program')}</h1>
      <ProfileFields
        value={form}
        onChange={setForm}
        errors={errors}
        startDateHint={t(
          'Boleh hari ini, sudah lewat, atau nanti. Kamu bisa mengubahnya di Profil.',
          'It can be today, in the past, or later. You can change it in Profile.',
        )}
      />
      <div className="flex flex-wrap gap-3 pt-2">
        <Button type="submit" variant="primary" disabled={saving}>
          {saving ? t('Menyiapkan...', 'Setting up...') : t('Mulai program', 'Start the program')}
        </Button>
        <Button variant="ghost" onClick={onBack}>
          {t('Kembali', 'Back')}
        </Button>
      </div>
    </form>
  )
}
