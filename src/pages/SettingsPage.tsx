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
import { changeLanguage, language, LANGUAGE_NAMES, noun, t } from '@/utils/language'

const LANGUAGE_OPTIONS = (['id', 'en'] as const).map((value) => ({
  value,
  label: <span lang={value}>{LANGUAGE_NAMES[value]}</span>,
}))

const THEME_OPTIONS: { value: Theme; label: string }[] = [
  { value: 'dark', label: t('Malam', 'Night') },
  { value: 'light', label: t('Siang', 'Day') },
  { value: 'system', label: t('Ikuti perangkat', 'Match device') },
]
const THRESHOLD_OPTIONS = [50, 60, 70, 80, 100].map((value) => ({ value, label: `${value}%` }))

export function SettingsPage() {
  const { settings } = useApp()
  const [theme, setTheme] = useShownValue(settings.theme, (value) => attempt(updateSettings({ theme: value })))
  return (
    <>
      <PageHeader
        title={t('Pengaturan', 'Settings')}
        description={t('Setiap perubahan langsung tersimpan.', 'Every change is saved right away.')}
        back={{ to: '/profile', label: t('Profil', 'Profile') }}
      />
      <div className="max-w-4xl divide-y divide-line">
        <SettingsSection
          title={t('Bahasa', 'Language')}
          description={t(
            'Aplikasi dimuat ulang saat bahasanya diganti. Tulisanmu sendiri tidak ikut diterjemahkan.',
            'The app reloads when you change the language. Your own writing is not translated.',
          )}
        >
          <ChoiceGroup
            legend={t('Bahasa aplikasi', 'App language')}
            name="language"
            options={LANGUAGE_OPTIONS}
            value={language}
            onChange={changeLanguage}
          />
        </SettingsSection>
        <SettingsSection
          title={t('Tema', 'Theme')}
          description={t(
            'Malam lebih nyaman di ruang gelap, Siang lebih jelas di luar ruangan.',
            'Night is easier on the eyes in a dark room. Day is clearer outdoors.',
          )}
        >
          <ChoiceGroup
            legend={t('Tampilan aplikasi', 'App appearance')}
            name="theme"
            options={THEME_OPTIONS}
            value={theme}
            onChange={(value) => void setTheme(value)}
          />
        </SettingsSection>
        <SettingsSection
          title={t('Hari berhasil', 'Successful day')}
          description={t(
            'Mengubah ambang menghitung ulang runtunan dan kalender di semua hari, termasuk yang sudah lewat.',
            'Changing the threshold recalculates streaks and the calendar for every day, including past ones.',
          )}
        >
          <ThresholdChoice />
        </SettingsSection>
        <SettingsSection
          title={t('Pengingat', 'Reminder')}
          description={t(
            'Hanya muncul selama aplikasi masih terbuka, di layar atau di latar belakang. Aplikasi yang sudah ditutup tidak bisa mengirim notifikasi, karena tidak ada server.',
            'It only appears while the app is still open, on screen or in the background. A closed app cannot send notifications, because there is no server.',
          )}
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
      legend={t('Kebiasaan yang harus selesai dalam sehari', 'Habits to complete in a day')}
      name="threshold"
      options={THRESHOLD_OPTIONS}
      value={threshold}
      onChange={(value) => void setThreshold(value)}
      note={
        total
          ? t(
              `Dengan ${total} kebiasaan aktif hari ini, itu berarti minimal ${requiredHabits(total, threshold)} selesai.`,
              `With ${total} active ${noun(total, 'kebiasaan', 'habit', 'habits')} today, that means at least ${requiredHabits(total, threshold)} done.`,
            )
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
    return (
      <p className="text-silver">
        {t(
          'Browser ini tidak mendukung notifikasi, jadi pengingat tidak tersedia.',
          'This browser does not support notifications, so the reminder is not available.',
        )}
      </p>
    )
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
          label={t('Ingatkan saya sekali sehari', 'Remind me once a day')}
          description={t(
            'Tidak muncul kalau semua kebiasaan hari itu sudah selesai.',
            'It does not appear when all habits of that day are done.',
          )}
          checked={enabled}
          onChange={toggle}
        />
      </div>
      {permission === 'denied' && (
        <p role="alert" className="text-sm text-danger">
          {t(
            'Notifikasi diblokir untuk aplikasi ini. Izinkan lewat pengaturan situs di browser, lalu centang lagi.',
            'Notifications are blocked for this app. Allow them in the site settings of your browser, then check the box again.',
          )}
        </p>
      )}
      {enabled && (
        <Field
          label={t('Jam pengingat', 'Reminder time')}
          error={
            time
              ? undefined
              : t(
                  `Isi jamnya. Selama kosong, pengingat tetap pukul ${settings.reminderTime.replace(':', '.')}.`,
                  `Enter a time. While it is empty, the reminder stays at ${settings.reminderTime}.`,
                )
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
