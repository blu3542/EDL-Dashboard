import type { StyleMetrics } from '@/lib/types'

function stBadge(rate: number | null) {
  if (rate === null) return 'bg-warm-border text-text-muted'
  if (rate >= 60) return 'bg-st-good-bg text-st-good'
  if (rate >= 30) return 'bg-st-mid-bg text-st-mid'
  return 'bg-st-low-bg text-st-low'
}

function PerformerRow({ rank, style }: { rank: number; style: StyleMetrics }) {
  return (
    <div className="flex items-center gap-3 py-2.5 border-b border-warm-border last:border-0">
      <span className="font-serif text-lg font-semibold text-gold w-6 text-center shrink-0">
        {rank}
      </span>
      <div className="flex-1 min-w-0">
        <p className="font-sans text-sm font-medium text-charcoal truncate">
          {style.style_name}
        </p>
        <p className="font-sans text-[11px] text-text-muted">
          {style.style_id} · {style.category}
        </p>
      </div>
      <div className="text-right shrink-0">
        <span className={`inline-block font-sans text-sm font-semibold px-2 py-0.5 rounded ${stBadge(style.sell_through_rate)}`}>
          {style.sell_through_rate !== null ? `${style.sell_through_rate}%` : '—'}
        </span>
        <p className="font-sans text-[11px] text-text-muted mt-0.5">
          {style.total_sold} sold
        </p>
      </div>
    </div>
  )
}

export function TopBottom({ styles }: { styles: StyleMetrics[] }) {
  const withRates = styles.filter((s) => s.sell_through_rate !== null)
  const sorted = [...withRates].sort((a, b) => (b.sell_through_rate ?? 0) - (a.sell_through_rate ?? 0))
  const top5 = sorted.slice(0, 5)
  const bottom5 = sorted.slice(-5).reverse()

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="bg-warm-white rounded-lg border border-warm-border p-5">
        <h2 className="font-sans text-[10px] uppercase tracking-[0.15em] text-text-muted mb-3">
          Top 5 Performers
        </h2>
        {top5.map((s, i) => (
          <PerformerRow key={s.style_id} rank={i + 1} style={s} />
        ))}
      </div>
      <div className="bg-warm-white rounded-lg border border-warm-border p-5">
        <h2 className="font-sans text-[10px] uppercase tracking-[0.15em] text-text-muted mb-3">
          Bottom 5 Performers
        </h2>
        {bottom5.map((s, i) => (
          <PerformerRow key={s.style_id} rank={i + 1} style={s} />
        ))}
      </div>
    </div>
  )
}
