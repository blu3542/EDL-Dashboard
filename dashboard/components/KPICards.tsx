type KPIs = {
  total_sold: number
  total_on_hand: number
  avg_sell_through: number | null
  reporting_accounts: number
  styles_with_data: number
}

function Card({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="bg-warm-white rounded-lg border border-warm-border p-5 flex flex-col gap-1">
      <p className="font-sans text-[10px] uppercase tracking-[0.15em] text-text-muted">{label}</p>
      <p className="font-serif text-3xl font-semibold text-charcoal leading-none">{value}</p>
      {sub && <p className="font-sans text-xs text-text-muted mt-1">{sub}</p>}
    </div>
  )
}

function stColor(rate: number | null) {
  if (rate === null) return 'text-charcoal'
  if (rate >= 60) return 'text-st-good'
  if (rate >= 30) return 'text-st-mid'
  return 'text-st-low'
}

export function KPICards({ kpis }: { kpis: KPIs }) {
  return (
    <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <Card
        label="Units Sold"
        value={kpis.total_sold.toLocaleString()}
        sub={`across ${kpis.reporting_accounts} reporting accounts`}
      />
      <Card
        label="Units On Hand"
        value={kpis.total_on_hand.toLocaleString()}
        sub={`${kpis.styles_with_data} styles tracked`}
      />
      <div className="bg-warm-white rounded-lg border border-warm-border p-5 flex flex-col gap-1">
        <p className="font-sans text-[10px] uppercase tracking-[0.15em] text-text-muted">Avg Sell-Through</p>
        <p className={`font-serif text-3xl font-semibold leading-none ${stColor(kpis.avg_sell_through)}`}>
          {kpis.avg_sell_through !== null ? `${kpis.avg_sell_through}%` : '—'}
        </p>
        <p className="font-sans text-xs text-text-muted mt-1">
          {kpis.avg_sell_through !== null
            ? kpis.avg_sell_through >= 60 ? 'Strong week' : kpis.avg_sell_through >= 30 ? 'Moderate performance' : 'Needs attention'
            : 'No data'}
        </p>
      </div>
      <Card
        label="Account Coverage"
        value={`${kpis.reporting_accounts}/5`}
        sub="Peak & Co. did not report"
      />
    </section>
  )
}
