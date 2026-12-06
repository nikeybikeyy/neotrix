import { PageShell } from '../../components/ui/page-shell'
import { DataCard } from '../../components/ui/data-card'
import { Activity, TrendingUp, Cpu, DollarSign, Zap, AlertTriangle } from 'lucide-react'

export function AnalyticsOverview() {
  return (
    <PageShell
      title="Analytics"
      description="Monitor system performance, AI usage, and costs"
      className="max-w-7xl mx-auto"
    >
      <div className="responsive-grid">
        <DataCard
          title="Total Executions"
          value="12,847"
          description="Last 30 days"
          icon={<Activity className="h-5 w-5" />}
          trend={{ value: 12.5, positive: true }}
        />
        <DataCard
          title="Success Rate"
          value="98.3%"
          description="Across all agents"
          icon={<TrendingUp className="h-5 w-5" />}
          trend={{ value: 0.8, positive: true }}
        />
        <DataCard
          title="Avg Response Time"
          value="1.2s"
          description="P95: 2.8s"
          icon={<Zap className="h-5 w-5" />}
          trend={{ value: 5.2, positive: false }}
        />
        <DataCard
          title="AI Tokens Used"
          value="2.4M"
          description="~$47.20 total cost"
          icon={<Cpu className="h-5 w-5" />}
          trend={{ value: 23.1, positive: false }}
        />
        <DataCard
          title="Monthly Cost"
          value="$847.32"
          description="Projected: $1,023.00"
          icon={<DollarSign className="h-5 w-5" />}
          trend={{ value: 8.4, positive: false }}
        />
        <DataCard
          title="Active Alerts"
          value="3"
          description="2 critical, 1 warning"
          icon={<AlertTriangle className="h-5 w-5" />}
          trend={{ value: 50, positive: false }}
        />
      </div>
    </PageShell>
  )
}
