import { createClient } from '@supabase/supabase-js'
import type { DashboardData, StyleMetrics, CategoryMetrics, AccountReport, DQIssue, AIOverviewItem, Task } from './types'

export const WEEK_ENDING = '2026-05-18'

function makeClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}

export async function getDashboardData(): Promise<DashboardData> {
  const sb = makeClient()

  const [stRes, arRes, dqRes, catRes, aiRes] = await Promise.all([
    sb.from('sell_through_data').select('*').eq('week_ending', WEEK_ENDING),
    sb
      .from('account_reports')
      .select('account_id, reported, accounts(account_name)')
      .eq('week_ending', WEEK_ENDING),
    sb.from('data_quality_log').select('*').order('created_at'),
    sb.from('catalog').select('*').order('style_id'),
    sb.from('ai_overviews').select('content').eq('week_ending', WEEK_ENDING).maybeSingle(),
  ])

  const rawST = stRes.data ?? []
  const rawAR = arRes.data ?? []
  const rawDQ = dqRes.data ?? []
  const rawCat = catRes.data ?? []
  const aiOverview = (aiRes.data?.content ?? null) as AIOverviewItem[] | null

  // Build account coverage
  const accounts: AccountReport[] = rawAR.map((r: any) => ({
    account_id: r.account_id,
    account_name: (r.accounts as any)?.account_name ?? r.account_id,
    reported: r.reported,
    styles_count: rawST.filter((s: any) => s.account_id === r.account_id).length,
  }))

  // Build style metrics
  const catalogMap = Object.fromEntries(rawCat.map((c: any) => [c.style_id, c]))

  const styleMap: Record<string, StyleMetrics> = {}
  for (const row of rawST as any[]) {
    const cat = catalogMap[row.style_id]
    if (!styleMap[row.style_id]) {
      styleMap[row.style_id] = {
        style_id: row.style_id,
        style_name: cat?.style_name ?? row.style_id,
        category: cat?.category ?? '—',
        msrp: cat?.msrp ?? 0,
        total_sold: 0,
        total_on_hand: 0,
        total_received: 0,
        sell_through_rate: null,
        weeks_of_supply: null,
        by_account: {},
      }
    }
    const s = styleMap[row.style_id]
    s.total_sold += row.units_sold
    s.total_on_hand += row.units_on_hand ?? 0
    s.total_received += row.units_received
    const acctST = row.units_received > 0
      ? Math.round((row.units_sold / row.units_received) * 1000) / 10
      : null
    s.by_account[row.account_id] = {
      units_sold: row.units_sold,
      units_on_hand: row.units_on_hand,
      units_received: row.units_received,
      sell_through_rate: acctST,
    }
  }

  // Compute aggregate rates
  const styles: StyleMetrics[] = Object.values(styleMap).map((s) => ({
    ...s,
    sell_through_rate: s.total_received > 0
      ? Math.round((s.total_sold / s.total_received) * 1000) / 10
      : null,
    weeks_of_supply: s.total_sold > 0
      ? Math.round((s.total_on_hand / s.total_sold) * 10) / 10
      : null,
  }))

  styles.sort((a, b) => a.style_id.localeCompare(b.style_id))

  // Category rollup
  const catMap: Record<string, { sold: number; received: number }> = {}
  for (const s of styles) {
    if (!catMap[s.category]) catMap[s.category] = { sold: 0, received: 0 }
    catMap[s.category].sold += s.total_sold
    catMap[s.category].received += s.total_received
  }
  const categories: CategoryMetrics[] = Object.entries(catMap).map(([cat, v]) => ({
    category: cat,
    units_sold: v.sold,
    units_received: v.received,
    sell_through_rate: v.received > 0 ? Math.round((v.sold / v.received) * 1000) / 10 : null,
  })).sort((a, b) => (b.sell_through_rate ?? 0) - (a.sell_through_rate ?? 0))

  // KPIs
  const totalSold = styles.reduce((s, r) => s + r.total_sold, 0)
  const totalOnHand = styles.reduce((s, r) => s + r.total_on_hand, 0)
  const ratesWithData = styles.filter((s) => s.sell_through_rate !== null)
  const avgST = ratesWithData.length > 0
    ? Math.round(ratesWithData.reduce((s, r) => s + (r.sell_through_rate ?? 0), 0) / ratesWithData.length * 10) / 10
    : null

  return {
    week_ending: WEEK_ENDING,
    ai_overview: aiOverview,
    accounts,
    styles,
    dq_issues: rawDQ as DQIssue[],
    categories,
    kpis: {
      total_sold: totalSold,
      total_on_hand: totalOnHand,
      avg_sell_through: avgST,
      reporting_accounts: accounts.filter((a) => a.reported).length,
      styles_with_data: styles.length,
    },
  }
}

export async function getTasks(): Promise<Task[]> {
  const sb = makeClient()
  const { data } = await sb.from('tasks').select('*').order('created_at', { ascending: true })
  return (data ?? []) as Task[]
}
