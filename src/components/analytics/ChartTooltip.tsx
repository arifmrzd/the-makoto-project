interface ChartTooltipProps {
  title: string
  rows: { value: string; label: string; color?: string }[]
}

export function ChartTooltip({ title, rows }: ChartTooltipProps) {
  return (
    <div className="rounded-control bg-raised px-3 py-2 text-sm shadow-lg">
      <p className="text-xs text-silver">{title}</p>
      {rows.map(({ value, label, color }) => (
        <p key={label} className="mt-1 flex items-center gap-2">
          {color && <span aria-hidden="true" className="h-0.5 w-3 rounded-full" style={{ background: color }} />}
          <span className="font-medium">{value}</span>
          <span className="text-silver">{label}</span>
        </p>
      ))}
    </div>
  )
}
