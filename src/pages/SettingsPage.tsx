import { useState } from 'react'
import { SettingsSection } from '@/components/profile/SettingsSection'
import { CheckItem } from '@/components/ui/CheckItem'
import { ChoiceGroup } from '@/components/ui/ChoiceGroup'
import { Field } from '@/components/ui/Field'
import { PageHeader } from '@/components/ui/PageHeader'
import { useApp } from '@/hooks/useApp'
import { useHabitData } from '@/hooks/useData'
import { useShownValue } from '@/hooks/useShownValue'
import { remindersSupported } from '@/services/reminderService'
import { updateSettings } from '@/services/settingsService'
import { attempt } from '@/stores/uiStore'
import type { Theme } from '@/types/entities'
import { isActiveOn, requiredHabits } from '@/utils/habitStats'

const THEME_OPTIONS: { value: Theme; label: string }[] = [
  { value: 'dark', label: 'Malam' },
  { value: 'light', label: 'Siang' },
  { value: 'system', label: 'Ikuti perangkat' },
]
const THRESHOLD_OPTIONS = [50, 60, 70, 80, 100].map((value) => ({ value, label: `${value}%` }))

export function SettingsPage() {
  const { settings } = useApp()
  const [theme, setTheme] = useShownValue(settings.theme, (value) => attempt(updateSettings({ theme: value })))
  return (
    <>
      <PageHeader
        title="Pengaturan"
        description="Setiap perubahan langsung tersimpan."
        back={{ to: '/profile', label: 'Profil' }}
      />
      <div className="max-w-4xl divide-y divide-line">
        <SettingsSection
          title="Tema"
          description="Malam lebih nyaman di ruang gelap, Siang lebih jelas di luar ruangan."
        >
          <ChoiceGroup
            legend="Tampilan aplikasi"
            name="theme"
            options={THEME_OPTIONS}
            value={theme}
            onChange={(value) => void setTheme(value)}
          />
        </SettingsSection>
        <SettingsSection
          title="Hari berhasil"
          description="Mengubah ambang menghitung ulang runtunan dan kalender di semua hari, termasuk yang sudah lewat."
        >
          <ThresholdChoice />
        </SettingsSection>
        <SettingsSection
          title="Pengingat"
          description="Hanya muncul selama aplikasi masih terbuka, di layar atau di latar belakang. Aplikasi yang sudah ditutup tidak bisa mengirim notifikasi, karena tidak ada server."
        >
          <ReminderControls />
        </SettingsSection>
      </div>
    </>
  )
}

function ThresholdChoice() {
  const { settings, today } = useApp()
  const total = useHabitData()?.habits.filter((habit) => isActiveOn(habit, today)).length
  const [threshold, setThreshold] = useShownValue(settings.successThreshold, (successThreshold) =>
    attempt(updateSettings({ successThreshold })),
  )
  return (
    <ChoiceGroup
      legend="Kebiasaan yang harus selesai dalam sehari"
      name="threshold"
      options={THRESHOLD_OPTIONS}
      value={threshold}
      onChange={(value) => void setThreshold(value)}
      note={
        total
          ? `Dengan ${total} kebiasaan aktif hari ini, itu berarti minimal ${requiredHabits(total, threshold)} selesai.`
          : undefined
      }
    />
  )
}

function ReminderControls() {
  const { settings } = useApp()
  const [permission, setPermission] = useState(() => (remindersSupported() ? Notification.permission : null))
  const [time, setTime] = useState(settings.reminderTime)
  if (!permission) {
    return <p className="text-silver">Browser ini tidak mendukung notifikasi, jadi pengingat tidak tersedia.</p>
  }

  const toggle = async (reminderEnabled: boolean) => {
    if (reminderEnabled) {
      const answer = await Notification.requestPermission()
      setPermission(answer)
      if (answer !== 'granted') return false
    }
    return attempt(updateSettings({ reminderEnabled }))
  }

  const enabled = settings.reminderEnabled && permission === 'granted'
  return (
    <div className="flex flex-col gap-4">
      <div className="-m-2.5 flex">
        <CheckItem
          label="Ingatkan saya sekali sehari"
          description="Tidak muncul kalau semua kebiasaan hari itu sudah selesai."
          checked={enabled}
          onChange={toggle}
        />
      </div>
      {permission === 'denied' && (
        <p role="alert" className="text-sm text-danger">
          Notifikasi diblokir untuk aplikasi ini. Izinkan lewat pengaturan situs di browser, lalu centang lagi.
        </p>
      )}
      {enabled && (
        <Field
          label="Jam pengingat"
          error={
            time
              ? undefined
              : `Isi jamnya. Selama kosong, pengingat tetap pukul ${settings.reminderTime.replace(':', '.')}.`
          }
        >
          {(control) => (
            <input
              {...control}
              type="time"
              className="control max-w-40"
              value={time}
              onChange={({ target }) => {
                setTime(target.value)
                if (target.value) void attempt(updateSettings({ reminderTime: target.value }))
              }}
            />
          )}
        </Field>
      )}
    </div>
  )
}
