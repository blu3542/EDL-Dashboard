import type { DQIssue } from '@/lib/types'

const ACCOUNT_CONTACTS: Record<string, { name: string; email: string }> = {
  peak_and_co: { name: 'Peak & Co.', email: 'reporting@peakandco.com' },
}

export function DQAlerts({ issues, weekEnding }: { issues: DQIssue[]; weekEnding: string }) {
  const missing = issues.filter((i) => i.issue_type === 'missing_account')
  if (missing.length === 0) return null

  const date = new Date(weekEnding + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'long', day: 'numeric', year: 'numeric',
  })

  return (
    <section className="rounded-lg border border-warm-border bg-warm-white p-5">
      <h2 className="font-sans text-[10px] uppercase tracking-[0.15em] text-text-muted mb-3">
        Missing Reports
      </h2>
      <div className="flex flex-col gap-2">
        {missing.map((issue) => {
          const contact = ACCOUNT_CONTACTS[issue.account_id]
          const name = contact?.name ?? issue.account_id
          const subject = encodeURIComponent(`Missing Sell-Through Report – Week Ending ${date}`)
          const body = encodeURIComponent(
            `Hi ${name} team,\n\nWe haven't received your sell-through report for the week ending ${date}. Could you please send it over at your earliest convenience?\n\nThank you,\névolution Design Lab — Sales Team`
          )
          const mailto = contact
            ? `mailto:${contact.email}?subject=${subject}&body=${body}`
            : undefined

          return (
            <div
              key={issue.account_id}
              className="flex items-center justify-between gap-4 bg-st-low-bg border border-st-low/20 rounded-lg px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <span className="text-st-low text-sm">●</span>
                <div>
                  <p className="font-sans text-sm font-semibold text-charcoal">
                    {name} did not report this week
                  </p>
                  <p className="font-sans text-xs text-text-muted">
                    No sell-through data received for week ending {date}
                  </p>
                </div>
              </div>
              {mailto && (
                <a
                  href={mailto}
                  className="shrink-0 font-sans text-xs font-semibold text-gold border border-gold rounded-lg px-4 py-1.5 hover:bg-gold hover:text-warm-white transition-colors"
                >
                  Follow Up
                </a>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
