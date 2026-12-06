import { PageShell } from '../../components/ui/page-shell'
import { DataCard } from '../../components/ui/data-card'
import { NtEmptyState } from '../../components/ui/NtEmptyState'
import { Bot, Layers, GitBranch, BarChart3, BookOpen, Users } from 'lucide-react'

export function AiPlatformOverview() {
  return (
    <PageShell
      title="AI Platform"
      description="Manage prompts, agents, evaluations, and costs"
      className="max-w-7xl mx-auto"
    >
      <div className="responsive-grid">
        <DataCard
          title="Prompt Versions"
          value="24"
          description="Across 8 prompts"
          icon={<BookOpen className="h-5 w-5" />}
        />
        <DataCard
          title="Active Agents"
          value="12"
          description="3 supervisors, 9 workers"
          icon={<Bot className="h-5 w-5" />}
        />
        <DataCard
          title="Benchmark Runs"
          value="47"
          description="Last 30 days"
          icon={<BarChart3 className="h-5 w-5" />}
        />
        <DataCard
          title="Budgets"
          value="5"
          description="$2,500 total allocation"
          icon={<Layers className="h-5 w-5" />}
        />
      </div>

      <div className="mt-8">
        <h2 className="text-lg font-semibold mb-4">Recent Multi-Agent Runs</h2>
        <NtEmptyState
          title="No recent agent runs"
          description="Create a supervisor run to see results here"
          icon={<GitBranch className="h-6 w-6" />}
          action={
            <span className="text-sm text-muted-foreground">
              Deploy agents from the Agent Builder
            </span>
          }
        />
      </div>
    </PageShell>
  )
}
