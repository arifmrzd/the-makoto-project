import { Wifi, WifiOff } from 'lucide-react'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { t } from '@/utils/language'

export function ConnectionStatus({ compact = false }: { compact?: boolean }) {
  const online = useOnlineStatus()
  const Icon = online ? Wifi : WifiOff
  const label = online
    ? t('Online, bisa juga offline', 'Online, works offline too')
    : t('Offline, data tetap tersimpan', 'Offline, data is still saved')
  return (
    <span role="status" className="flex items-center gap-2 text-xs text-muted" title={label}>
      <Icon size={16} aria-hidden="true" />
      <span className={compact ? 'sr-only' : undefined}>{label}</span>
    </span>
  )
}
