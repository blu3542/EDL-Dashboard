import type { StyleMetrics } from '@/lib/types'

const ACCOUNTS = [
  { id: 'stride_direct', name: 'Stride Direct' },
  { id: 'footworks',     name: 'Footworks' },
  { id: 'promenade',     name: 'Promenade' },
  { id: 'canyon_shoes',  name: 'Canyon Shoes' },
  { id: 'peak_and_co',   name: 'Peak & Co.' },
]

function stBadge(rate: number | null, small = false) {
  const size = small ? 'text-[11px] px-1.5 py-0.5' : 'text-xs px-2 py-0.5'
  if (rate === null) return <span className={`font-sans ${size} text-text-muted`}>—</span>
  const cls = rate >= 60 ? 'bg-st-good-bg text-st-good' : rate >= 30 ? 'bg-st-mid-bg text-st-mid' : 'bg-st-low-bg text-st-low'
  return (
    <span className={`inline-block font-sans font-semibold rounded ${size} ${cls}`}>
      {rate}%
    </span>
  )
}

export function SellThroughTable({ styles }: { styles: StyleMetrics[] }) {
  return (
    <section>
      <div className="flex items-baseline justify-between mb-3">
        <h2 className="font-serif text-base font-semibold text-charcoal uppercase tracking-wide">
          Style Detail
        </h2>
        <span className="font-sans text-xs text-text-muted">
          All {styles.length} styles · sell-through = units sold ÷ units received
        </span>
      </div>
      <div className="bg-warm-white rounded-lg border border-warm-border overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-warm-border bg-warm-bg">
              <th className="font-sans text-[10px] uppercase tracking-[0.12em] text-text-muted px-4 py-3 whitespace-nowrap font-medium sticky left-0 bg-warm-bg z-10">
                Style
              </th>
              <th className="font-sans text-[10px] uppercase tracking-[0.12em] text-text-muted px-3 py-3 whitespace-nowrap font-medium">
                Category
              </th>
              <th className="font-sans text-[10px] uppercase tracking-[0.12em] text-text-muted px-3 py-3 whitespace-nowrap font-medium text-right">
                MSRP
              </th>
              {ACCOUNTS.map((a) => (
                <th key={a.id} className="font-sans text-[10px] uppercase tracking-[0.12em] text-text-muted px-3 py-3 whitespace-nowrap font-medium text-center">
                  {a.name}
                </th>
              ))}
              <th className="font-sans text-[10px] uppercase tracking-[0.12em] text-text-muted px-3 py-3 whitespace-nowrap font-medium text-right">
                Total Sold
              </th>
              <th className="font-sans text-[10px] uppercase tracking-[0.12em] text-text-muted px-3 py-3 whitespace-nowrap font-medium text-right">
                On Hand
              </th>
              <th className="font-sans text-[10px] uppercase tracking-[0.12em] text-text-muted px-3 py-3 whitespace-nowrap font-medium text-center">
                ST%
              </th>
              <th className="font-sans text-[10px] uppercase tracking-[0.12em] text-text-muted px-3 py-3 whitespace-nowrap font-medium text-right">
                WOS
              </th>
            </tr>
          </thead>
          <tbody>
            {styles.map((s) => (
              <tr
                key={s.style_id}
                className="border-b border-warm-border last:border-0 hover:bg-warm-bg/60 transition-colors"
              >
                {/* Style */}
                <td className="px-4 py-3 sticky left-0 bg-warm-white z-10 border-r border-warm-border">
                  <p className="font-sans font-medium text-charcoal text-sm leading-tight">{s.style_name}</p>
                  <p className="font-sans text-[11px] text-text-muted">{s.style_id}</p>
                </td>
                {/* Category */}
                <td className="px-3 py-3">
                  <span className="font-sans text-xs text-text-muted">{s.category}</span>
                </td>
                {/* MSRP */}
                <td className="px-3 py-3 text-right">
                  <span className="font-sans text-sm text-charcoal">${s.msrp}</span>
                </td>
                {/* Per-account columns */}
                {ACCOUNTS.map((a) => {
                  const acct = s.by_account[a.id]
                  if (!acct) {
                    return (
                      <td key={a.id} className="px-3 py-3 text-center">
                        <span className="font-sans text-[11px] text-warm-border">—</span>
                      </td>
                    )
                  }
                  return (
                    <td key={a.id} className="px-3 py-3 text-center">
                      <div className="flex flex-col items-center gap-0.5">
                        {stBadge(acct.sell_through_rate, true)}
                        <span className="font-sans text-[10px] text-text-muted">
                          {acct.units_sold}↑ {acct.units_on_hand ?? 0}◻
                        </span>
                      </div>
                    </td>
                  )
                })}
                {/* Totals */}
                <td className="px-3 py-3 text-right">
                  <span className="font-sans font-medium text-charcoal">{s.total_sold}</span>
                </td>
                <td className="px-3 py-3 text-right">
                  <span className="font-sans text-charcoal">{s.total_on_hand}</span>
                </td>
                <td className="px-3 py-3 text-center">
                  {stBadge(s.sell_through_rate)}
                </td>
                <td className="px-3 py-3 text-right">
                  <span className="font-sans text-sm text-charcoal">
                    {s.weeks_of_supply !== null ? `${s.weeks_of_supply}w` : '—'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="font-sans text-[10px] text-text-muted mt-2">
        Account cells show: ST% · sold↑ · on-hand◻ · — = no data for that account this week
      </p>
    </section>
  )
}
