import { Field } from '@/components/ui/Field'
import type { ProfileInput } from '@/services/profileService'
import { t } from '@/utils/language'

interface ProfileFieldsProps {
  value: ProfileInput
  onChange: (value: ProfileInput) => void
  errors: Partial<Record<keyof ProfileInput, string>>
  startDateHint: string
}

export function ProfileFields({ value, onChange, errors, startDateHint }: ProfileFieldsProps) {
  return (
    <>
      <Field label={t('Nama panggilan', 'Display name')} error={errors.displayName}>
        {(control) => (
          <input
            {...control}
            className="control"
            autoComplete="nickname"
            maxLength={40}
            value={value.displayName}
            onChange={(event) => onChange({ ...value, displayName: event.target.value })}
          />
        )}
      </Field>
      <Field
        label={t('Moto pribadi', 'Personal motto')}
        hint={t(
          'Pakai moto bawaan atau tulis kalimatmu sendiri.',
          'Keep the default motto or write a sentence of your own.',
        )}
        error={errors.motto}
      >
        {(control) => (
          <input
            {...control}
            className="control"
            maxLength={160}
            value={value.motto}
            onChange={(event) => onChange({ ...value, motto: event.target.value })}
          />
        )}
      </Field>
      <Field label={t('Tanggal mulai program', 'Program start date')} hint={startDateHint} error={errors.startDate}>
        {(control) => (
          <input
            {...control}
            type="date"
            className="control"
            value={value.startDate}
            onChange={(event) => onChange({ ...value, startDate: event.target.value })}
          />
        )}
      </Field>
    </>
  )
}
