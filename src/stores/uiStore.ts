import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { errorMessage } from '@/utils/errors'

interface Toast {
  id: number
  message: string
  tone: 'info' | 'error'
}

interface UiState {
  toasts: Toast[]
  sidebarCollapsed: boolean
  dismiss: (id: number) => void
  toggleSidebar: () => void
}

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      toasts: [],
      sidebarCollapsed: false,
      dismiss: (id) => set(({ toasts }) => ({ toasts: toasts.filter((toast) => toast.id !== id) })),
      toggleSidebar: () => set(({ sidebarCollapsed }) => ({ sidebarCollapsed: !sidebarCollapsed })),
    }),
    { name: 'makoto-ui', partialize: ({ sidebarCollapsed }) => ({ sidebarCollapsed }) },
  ),
)

let nextId = 0

export function notify(message: string, tone: Toast['tone'] = 'info') {
  const id = nextId++
  useUiStore.setState(({ toasts }) => ({ toasts: [...toasts, { id, message, tone }] }))
  if (tone === 'info') setTimeout(() => useUiStore.getState().dismiss(id), 5000)
}

/** Runs a write and tells the user how it ended. Resolves to whether it succeeded. */
export async function attempt(action: Promise<unknown>, success?: string): Promise<boolean> {
  try {
    await action
    if (success) notify(success)
    return true
  } catch (error) {
    console.error(error)
    notify(errorMessage(error), 'error')
    return false
  }
}
