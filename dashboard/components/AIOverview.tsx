'use client'

import { useState } from 'react'
import type { AIOverviewItem } from '@/lib/types'

const TYPE_CONFIG = {
  reorder: {
    label: 'Reorder',
    dot: 'bg-st-good',
    badge: 'bg-st-good-bg text-st-good',
    border: 'border-st-good/20',
  },
  markdown: {
    label: 'Markdown',
    dot: 'bg-st-low',
    badge: 'bg-st-low-bg text-st-low',
    border: 'border-st-low/20',
  },
  missing: {
    label: 'Missing Data',
    dot: 'bg-gold',
    badge: 'bg-gold-light/60 text-gold',
    border: 'border-gold/20',
  },
  insight: {
    label: 'Insight',
    dot: 'bg-text-muted',
    badge: 'bg-warm-border text-text-muted',
    border: 'border-warm-border',
  },
}

const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 }

export function AIOverview({ items }: { items: AIOverviewItem[] }) {
  const [showInsights, setShowInsights] = useState(false)

  const sorted = [...items].sort(
    (a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
  )

  const primary = sorted.filter((item) => item.type !== 'insight')
  const insights = sorted.filter((item) => item.type === 'insight')
  const visible = showInsights ? sorted : primary

  return (
    <section className="bg-warm-white rounded-lg border border-warm-border overflow-hidden">
      <div className="flex items-center gap-2.5 px-5 py-4 border-b border-warm-border bg-warm-bg">
        <span className="text-gold text-base">✦</span>
        <h2 className="font-serif text-base font-semibold text-charcoal">
          AI Overview
        </h2>
        <span className="ml-auto font-sans text-[10px] text-text-muted uppercase tracking-[0.15em]">
          {primary.length} action items
        </span>
      </div>

      <div className="divide-y divide-warm-border">
        {visible.map((item, i) => {
          const cfg = TYPE_CONFIG[item.type]
          return (
            <div key={i} className="flex items-start gap-4 px-5 py-3.5">
              <span className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${cfg.dot}`} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-sans text-sm font-semibold text-charcoal">
                    {item.title}
                  </p>
                  <span className={`font-sans text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded ${cfg.badge}`}>
                    {cfg.label}
                  </span>
                </div>
                <p className="font-sans text-xs text-text-muted mt-0.5 leading-relaxed">
                  {item.detail}
                </p>
              </div>
            </div>
          )
        })}
      </div>

      {insights.length > 0 && (
        <div className="px-5 py-3 border-t border-warm-border bg-warm-bg">
          <button
            onClick={() => setShowInsights((v) => !v)}
            className="font-sans text-xs text-text-muted hover:text-charcoal transition-colors flex items-center gap-1.5"
          >
            <span>{showInsights ? '▲' : '▼'}</span>
            {showInsights
              ? 'Hide insights'
              : `More insights (${insights.length})`}
          </button>
        </div>
      )}
    </section>
  )
}
