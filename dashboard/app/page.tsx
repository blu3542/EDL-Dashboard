import { getDashboardData } from '@/lib/data'

export const dynamic = 'force-dynamic'
import { SectionNav } from '@/components/SectionNav'
import { AccountCoverage } from '@/components/AccountCoverage'
import { KPICards } from '@/components/KPICards'
import { TopBottom } from '@/components/TopBottom'
import { CategoryRollup } from '@/components/CategoryRollup'
import { WeeksOfSupply } from '@/components/WeeksOfSupply'
import { SellThroughTable } from '@/components/SellThroughTable'
import { AIOverview } from '@/components/AIOverview'

export default async function DashboardPage() {
  const data = await getDashboardData()

  return (
    <div className="min-h-screen bg-warm-bg">
      <SectionNav />

      <main className="max-w-screen-2xl mx-auto px-8 py-8 flex flex-col gap-8">
        {/* Briefing — account status + AI overview */}
        <section id="briefing" className="flex flex-col gap-8">
          <AccountCoverage accounts={data.accounts} />
          {data.ai_overview && <AIOverview items={data.ai_overview} />}
        </section>

        {/* Performance — KPIs, top/bottom, category charts */}
        <section id="performance" className="flex flex-col gap-8">
          <KPICards kpis={data.kpis} />
          <TopBottom styles={data.styles} />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <CategoryRollup categories={data.categories} />
            <WeeksOfSupply styles={data.styles} />
          </div>
        </section>

        {/* Style Detail — full sell-through table */}
        <section id="style-detail">
          <SellThroughTable styles={data.styles} />
        </section>
      </main>

      <footer className="max-w-screen-2xl mx-auto px-8 py-6 border-t border-warm-border mt-4">
        <p className="font-sans text-[11px] text-text-muted text-center">
          évolution Design Lab · Sell-Through Dashboard · Data as of week ending {data.week_ending} ·{' '}
          {data.kpis.reporting_accounts} of 5 accounts reported
        </p>
      </footer>
    </div>
  )
}
