import type { StyleMetrics } from '@/lib/types'

function wosColor(wos: number | null) {
  if (wos === null) return 'text-text-muted'
  if (wos <= 4) return 'text-st-low'    // Low stock — reorder soon
  if (wos <= 8) return 'text-st-mid'    // Healthy range
  return 'text-text-muted'              // High — potential overstock
}

function wosLabel(wos: number | null) {
  if (wos === null) return 'No sales data'
  if (wos <= 2) return 'Urgent reorder'
  if (wos <= 4) return 'Reorder soon'
  if (wos <= 8) return 'Healthy'
  return 'Possible overstock'
}

export function WeeksOfSupply({ styles }: { styles: StyleMetrics[] }) {
  const sorted = [...styles].sort((a, b) => {
    if (a.weeks_of_supply === null) return 1
    if (b.weeks_of_supply === null) return -1
    return a.weeks_of_supply - b.weeks_of_supply
  })

  return (
    <div className="bg-warm-white rounded-lg border border-warm-border p-5">
      <div className="flex items-baseline justify-between mb-4">
        <h2 className="font-sans text-[10px] uppercase tracking-[0.15em] text-text-muted">
          Weeks of Supply
        </h2>
        <span className="font-sans text-[10px] text-text-muted">on hand ÷ weekly sold</span>
      </div>
      <div className="flex flex-col gap-0">
        {sorted.map((s) => (
          <div
            key={s.style_id}
            className="flex items-center gap-3 py-2 border-b border-warm-border last:border-0"
          >
            <div className="flex-1 min-w-0">
              <p className="font-sans text-sm font-medium text-charcoal truncate">{s.style_name}</p>
              <p className="font-sans text-[11px] text-text-muted">{s.style_id}</p>
            </div>
            <div className="text-right shrink-0">
              <p className={`font-sans text-sm font-semibold ${wosColor(s.weeks_of_supply)}`}>
                {s.weeks_of_supply !== null ? `${s.weeks_of_supply} wks` : '—'}
              </p>
              <p className="font-sans text-[10px] text-text-muted">
                {wosLabel(s.weeks_of_supply)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
