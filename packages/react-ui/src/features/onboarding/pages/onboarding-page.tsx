import { useCallback, useEffect, useMemo, useState } from 'react'
import { Compass, Settings, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageShell } from '@/components/ui/page-shell'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ActivationMilestones } from '../components/activation-milestones'
import { GuidedTour } from '../components/guided-tour'
import { OnboardingWizard } from '../components/onboarding-wizard'
import { SetupProgressTracker, SetupProgressTrackerSkeleton } from '../components/setup-progress-tracker'
import { useOnboarding, type TourStep } from '../hooks/use-onboarding'

const TOUR_STEPS: TourStep[] = [
  {
    elementSelector: '[data-tour="workspace"]',
    title: 'Your Workspace',
    description: 'This is where you manage all your projects, agents, and team members.',
    position: 'bottom',
  },
  {
    elementSelector: '[data-tour="agents"]',
    title: 'AI Agents',
    description: 'Create and manage AI agents that automate tasks and workflows.',
    position: 'bottom',
  },
  {
    elementSelector: '[data-tour="workflows"]',
    title: 'Workflows',
    description: 'Design automated workflows that connect your agents and tools.',
    position: 'left',
  },
  {
    elementSelector: '[data-tour="analytics"]',
    title: 'Analytics',
    description: 'Monitor performance, track usage, and gain insights.',
    position: 'left',
  },
  {
    elementSelector: '[data-tour="team"]',
    title: 'Team Collaboration',
    description: 'Invite team members, set permissions, and work together.',
    position: 'top',
  },
]

export function OnboardingPage() {
  const {
    progress,
    sampleAgents,
    sampleWorkflows,
    milestones,
    loading,
    error,
    refresh,
    markStepComplete,
    installAgent,
  } = useOnboarding()

  const [mode, setMode] = useState<'setup' | 'tour'>('setup')
  const [showTour, setShowTour] = useState(false)

  useEffect(() => {
    refresh()
  }, [refresh])

  const handleWizardComplete = useCallback(() => {
    setShowTour(true)
  }, [])

  const handleTourComplete = useCallback(() => {
    setShowTour(false)
    setMode('setup')
  }, [])

  const handleTourSkip = useCallback(() => {
    setShowTour(false)
  }, [])

  const handleAgentInstall = useCallback(
    (agentId: string) => {
      installAgent(agentId)
    },
    [installAgent],
  )

  const handleWorkflowView = useCallback((_workflowId: string) => {
    // Navigate to workflow detail or open preview
  }, [])

  const wizardCompleteText = useMemo(() => {
    if (showTour) return 'Starting guided tour...'
    return 'Continue to Dashboard'
  }, [showTour])

  if (error) {
    return (
      <PageShell title="Onboarding" description="We encountered an issue loading your onboarding data.">
        <div className="flex flex-col items-center gap-4 py-12">
          <p className="text-sm text-destructive">{error}</p>
          <Button variant="primary" size="sm" onClick={refresh}>
            Retry
          </Button>
        </div>
      </PageShell>
    )
  }

  return (
    <>
      <PageShell title="Get Started" description="Set up your workspace and start building with AI agents.">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
          <div className="min-w-0 space-y-6">
            <Tabs value={mode} onValueChange={(v) => setMode(v as 'setup' | 'tour')} className="w-full">
              <TabsList variant="outline" className="mb-4">
                <TabsTrigger variant="outline" value="setup" className="flex items-center gap-2">
                  <Settings className="h-4 w-4" />
                  Setup
                </TabsTrigger>
                <TabsTrigger variant="outline" value="tour" className="flex items-center gap-2">
                  <Compass className="h-4 w-4" />
                  Tour
                </TabsTrigger>
              </TabsList>

              <TabsContent value="setup" className="mt-0">
                <OnboardingWizard
                  onComplete={handleWizardComplete}
                  sampleAgents={sampleAgents}
                />
              </TabsContent>

              <TabsContent value="tour" className="mt-0">
                <div className="space-y-6">
                  <div className="rounded-xl border border-border/50 bg-card p-6 text-center">
                    <div className="mb-4 flex justify-center">
                      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
                        <Compass className="h-8 w-8 text-primary" />
                      </div>
                    </div>
                    <h2 className="mb-2 text-lg font-semibold">Product Tour</h2>
                    <p className="mb-4 text-sm text-muted-foreground">
                      Take a quick guided tour of the platform to learn about key features and how to
                      get the most out of NeoTrix.
                    </p>
                    <div className="space-y-2">
                      {TOUR_STEPS.map((step, index) => (
                        <div key={index} className="flex items-start gap-3 rounded-lg bg-secondary p-3 text-left">
                          <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
                            {index + 1}
                          </div>
                          <div>
                            <p className="text-sm font-medium">{step.title}</p>
                            <p className="text-xs text-muted-foreground">{step.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-6">
                      <Button
                        variant="primary"
                        size="md"
                        icon={<Compass className="h-4 w-4" />}
                        onClick={() => setShowTour(true)}
                      >
                        Start Tour
                      </Button>
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>

          <div className="space-y-6">
            {loading ? (
              <SetupProgressTrackerSkeleton />
            ) : progress ? (
              <SetupProgressTracker progress={progress} />
            ) : null}

            <ActivationMilestones milestones={milestones} />

            {sampleWorkflows.length > 0 && (
              <div className="space-y-3 rounded-xl border border-border/50 bg-card p-4 shadow-sm">
                <h3 className="flex items-center gap-2 text-sm font-semibold">
                  <Sparkles className="h-4 w-4 text-primary" />
                  Sample Workflows
                </h3>
                <div className="space-y-2">
                  {sampleWorkflows.map((wf) => (
                    <div
                      key={wf.id}
                      className="cursor-pointer rounded-lg border border-border/50 bg-secondary p-3 transition-colors hover:border-border"
                      onClick={() => handleWorkflowView(wf.id)}
                    >
                      <p className="text-sm font-medium">{wf.name}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{wf.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </PageShell>

      {showTour && (
        <GuidedTour steps={TOUR_STEPS} onComplete={handleTourComplete} onSkip={handleTourSkip} />
      )}
    </>
  )
}
