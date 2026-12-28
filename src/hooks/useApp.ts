import { useLiveQuery } from 'dexie-react-hooks'
import { createContext, use } from 'react'
import { getProfile } from '@/services/profileService'
import { getSettings } from '@/services/settingsService'
import type { AppSettings, DateKey, UserProfile } from '@/types/entities'

interface AppData {
  profile: UserProfile
  settings: AppSettings
  today: DateKey
}

export const AppContext = createContext<AppData | null>(null)

/** Profile, settings, and today's date. Only valid inside the app shell, which loads them. */
export function useApp(): AppData {
  const data = use(AppContext)
  if (!data) throw new Error('useApp was used outside AppShell')
  return data
}

/** `undefined` while loading. The fields stay empty until onboarding is finished. */
export function useSetupState() {
  return useLiveQuery(async () => ({ profile: await getProfile(), settings: await getSettings() }))
}
