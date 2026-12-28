import { MoonPhase } from '@/components/ui/MoonPhase'

export function Wordmark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5 font-display text-sm font-semibold">
      <MoonPhase value={0.62} size={24} className="shrink-0" />
      <span className={compact ? 'sr-only' : undefined}>THE MAKOTO PROJECT</span>
    </span>
  )
}
