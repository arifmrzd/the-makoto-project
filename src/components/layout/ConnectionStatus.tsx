import { Wifi, WifiOff } from 'lucide-react'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'

export function ConnectionStatus({ compact = false }: { compact?: boolean }) {
  const online = useOnlineStatus()
  const Icon = online ? Wifi : WifiOff
  const label = online ? 'Online, bisa juga offline' : 'Offline, data tetap tersimpan'
  return (
    <span role="status" className="flex items-center gap-2 text-xs text-muted" title={label}>
      <Icon size={16} aria-hidden="true" />
      <span className={compact ? 'sr-only' : undefined}>{label}</span>
    </span>
  )
}
