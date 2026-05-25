import type { AccountReport } from '@/lib/types'

const TOTAL_CATALOG_STYLES = 12

function StatusBadge({ account }: { account: AccountReport }) {
  if (!account.reported) {
    return (
      <div className="flex flex-col items-center gap-2 p-4 rounded-lg border border-warm-border bg-st-low-bg min-w-[140px]">
        <span className="text-st-low text-lg">✕</span>
        <span className="font-sans font-semibold text-sm text-charcoal text-center leading-tight">
          {account.account_name}
        </span>
        <span className="text-[11px] font-sans text-st-low font-medium uppercase tracking-wide">
          Did not report
        </span>
      </div>
    )
  }

  const coverage = Math.round((account.styles_count / TOTAL_CATALOG_STYLES) * 100)
  const isPartial = account.styles_count < TOTAL_CATALOG_STYLES

  return (
    <div className={`flex flex-col items-center gap-2 p-4 rounded-lg border min-w-[140px] ${
      isPartial
        ? 'border-warm-border bg-st-mid-bg'
        : 'border-warm-border bg-st-good-bg'
    }`}>
      <span className={`text-lg ${isPartial ? 'text-st-mid' : 'text-st-good'}`}>✓</span>
      <span className="font-sans font-semibold text-sm text-charcoal text-center leading-tight">
        {account.account_name}
      </span>
      <span className={`text-[11px] font-sans font-medium uppercase tracking-wide ${
        isPartial ? 'text-st-mid' : 'text-st-good'
      }`}>
        {account.styles_count}/{TOTAL_CATALOG_STYLES} styles
        {isPartial && ' (partial)'}
      </span>
    </div>
  )
}

export function AccountCoverage({ accounts }: { accounts: AccountReport[] }) {
  const reported = accounts.filter((a) => a.reported).length

  return (
    <section>
      <div className="flex items-baseline justify-between mb-3">
        <h2 className="font-serif text-base font-semibold text-charcoal uppercase tracking-wide">
          Account Coverage
        </h2>
        <span className="font-sans text-xs text-text-muted">
          {reported} of {accounts.length} accounts reported
        </span>
      </div>
      <div className="flex gap-3 flex-wrap justify-center">
        {accounts.map((a) => (
          <StatusBadge key={a.account_id} account={a} />
        ))}
      </div>
    </section>
  )
}
