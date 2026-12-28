import { useState } from 'react'

/**
 * Shows a change at once, because `stored` only follows after the write and the next database read.
 * `save` resolves to whether the change was stored. If not, the stored value comes back.
 */
export function useShownValue<T>(stored: T, save: (value: T) => Promise<boolean>) {
  const [shown, setShown] = useState(stored)
  const [previous, setPrevious] = useState(stored)
  if (previous !== stored) {
    setPrevious(stored)
    setShown(stored)
  }

  const change = async (value: T) => {
    setShown(value)
    if (!(await save(value))) setShown(stored)
  }
  return [shown, change] as const
}
