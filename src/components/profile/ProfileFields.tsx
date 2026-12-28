import { Field } from '@/components/ui/Field'
import type { ProfileInput } from '@/services/profileService'

interface ProfileFieldsProps {
  value: ProfileInput
  onChange: (value: ProfileInput) => void
  errors: Partial<Record<keyof ProfileInput, string>>
  startDateHint: string
}

export function ProfileFields({ value, onChange, errors, startDateHint }: ProfileFieldsProps) {
  return (
    <>
      <Field label="Nama panggilan" error={errors.displayName}>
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
      <Field label="Moto pribadi" hint="Pakai moto bawaan atau tulis kalimatmu sendiri." error={errors.motto}>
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
      <Field label="Tanggal mulai program" hint={startDateHint} error={errors.startDate}>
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
