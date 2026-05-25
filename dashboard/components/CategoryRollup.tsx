import type { CategoryMetrics } from '@/lib/types'

function stColor(rate: number | null) {
  if (rate === null) return { bar: 'bg-warm-border', text: 'text-text-muted' }
  if (rate >= 60) return { bar: 'bg-st-good', text: 'text-st-good' }
  if (rate >= 30) return { bar: 'bg-st-mid', text: 'text-st-mid' }
  return { bar: 'bg-st-low', text: 'text-st-low' }
}

export function CategoryRollup({ categories }: { categories: CategoryMetrics[] }) {
  const maxRate = Math.max(...categories.map((c) => c.sell_through_rate ?? 0), 1)

  return (
    <div className="bg-warm-white rounded-lg border border-warm-border p-5">
      <h2 className="font-sans text-[10px] uppercase tracking-[0.15em] text-text-muted mb-4">
        By Category
      </h2>
      <div className="flex flex-col gap-3">
        {categories.map((cat) => {
          const colors = stColor(cat.sell_through_rate)
          const pct = cat.sell_through_rate ?? 0
          const barWidth = Math.round((pct / maxRate) * 100)
          return (
            <div key={cat.category}>
              <div className="flex items-center justify-between mb-1">
                <span className="font-sans text-sm font-medium text-charcoal">{cat.category}</span>
                <span className={`font-sans text-sm font-semibold ${colors.text}`}>
                  {cat.sell_through_rate !== null ? `${cat.sell_through_rate}%` : '—'}
                </span>
              </div>
              <div className="h-2 bg-warm-border rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${colors.bar}`}
                  style={{ width: `${barWidth}%` }}
                />
              </div>
              <p className="font-sans text-[11px] text-text-muted mt-1">
                {cat.units_sold.toLocaleString()} sold · {cat.units_received.toLocaleString()} received
              </p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
