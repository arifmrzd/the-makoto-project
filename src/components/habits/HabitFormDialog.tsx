import { type FormEvent, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Dialog } from '@/components/ui/Dialog'
import { Field } from '@/components/ui/Field'
import { type HabitInput, habitInputSchema } from '@/services/habitService'
import { fieldErrors } from '@/utils/errors'
import { t } from '@/utils/language'

interface HabitFormDialogProps {
  open: boolean
  onClose: () => void
  title: string
  submitLabel: string
  initial?: HabitInput
  /** Resolves to whether the habit was saved. The form stays open when it was not. */
  onSubmit: (input: HabitInput) => Promise<boolean>
}

export function HabitFormDialog({ open, onClose, title, ...form }: HabitFormDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} title={title}>
      <HabitForm onClose={onClose} {...form} />
    </Dialog>
  )
}

function HabitForm({
  onClose,
  onSubmit,
  submitLabel,
  initial = { name: '', description: '' },
}: Omit<HabitFormDialogProps, 'open' | 'title'>) {
  const [input, setInput] = useState<HabitInput>({ name: initial.name, description: initial.description })
  const [submitted, setSubmitted] = useState(false)
  const errors = submitted ? fieldErrors(habitInputSchema, input) : {}

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setSubmitted(true)
    if (habitInputSchema.safeParse(input).success && (await onSubmit(input))) onClose()
  }

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
      <Field label={t('Nama kebiasaan', 'Habit name')} error={errors.name}>
        {(control) => (
          <input
            {...control}
            className="control"
            maxLength={80}
            value={input.name}
            onChange={(event) => setInput({ ...input, name: event.target.value })}
          />
        )}
      </Field>
      <Field
        label={t('Keterangan (opsional)', 'Description (optional)')}
        hint={t(
          'Ukuran kecil yang jelas, misalnya durasi atau jumlah.',
          'A small, clear measure, such as a duration or an amount.',
        )}
        error={errors.description}
      >
        {(control) => (
          <input
            {...control}
            className="control"
            maxLength={200}
            value={input.description}
            onChange={(event) => setInput({ ...input, description: event.target.value })}
          />
        )}
      </Field>
      <div className="mt-2 flex flex-wrap justify-end gap-3">
        <Button onClick={onClose}>{t('Batal', 'Cancel')}</Button>
        <Button type="submit" variant="primary">
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
