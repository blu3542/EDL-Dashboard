export type CatalogItem = {
  style_id: string
  style_name: string
  category: string
  msrp: number
}

export type AccountReport = {
  account_id: string
  account_name: string
  reported: boolean
  styles_count: number
}

export type AccountSellThrough = {
  units_sold: number
  units_on_hand: number | null
  units_received: number
  sell_through_rate: number | null
}

export type StyleMetrics = {
  style_id: string
  style_name: string
  category: string
  msrp: number
  total_sold: number
  total_on_hand: number
  total_received: number
  sell_through_rate: number | null
  weeks_of_supply: number | null
  by_account: Record<string, AccountSellThrough>
}

export type DQIssue = {
  id: number
  account_id: string
  style_id: string | null
  issue_type: 'duplicate' | 'text_in_numeric' | 'null_numeric' | 'missing_account'
  field_name: string | null
  original_value: string | null
  resolved_value: string | null
  resolution: string
}

export type CategoryMetrics = {
  category: string
  units_sold: number
  units_received: number
  sell_through_rate: number | null
}

export type AIOverviewItem = {
  type: 'reorder' | 'markdown' | 'missing' | 'insight'
  priority: 'high' | 'medium' | 'low'
  title: string
  detail: string
}

export type Task = {
  id: number
  title: string
  detail: string
  type: 'reorder' | 'markdown' | 'missing' | 'manual'
  priority: 'high' | 'medium' | 'low'
  status: 'open' | 'done'
  completion_note: string | null
  source: 'ai' | 'manual'
  created_at: string
}

export type DashboardData = {
  ai_overview: AIOverviewItem[] | null
  week_ending: string
  accounts: AccountReport[]
  styles: StyleMetrics[]
  dq_issues: DQIssue[]
  categories: CategoryMetrics[]
  kpis: {
    total_sold: number
    total_on_hand: number
    avg_sell_through: number | null
    reporting_accounts: number
    styles_with_data: number
  }
}
