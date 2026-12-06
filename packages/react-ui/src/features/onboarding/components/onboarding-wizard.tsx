import { useCallback, useMemo, useState } from 'react'
import {
  CheckIcon,
  ChevronLeft,
  ChevronRight,
  Gift,
  LayoutDashboard,
  Rocket,
  SkipForward,
  Users,
  Wand2,
  Workflow,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { SampleAgent } from '../hooks/use-onboarding'

interface WizardStepDef {
  id: number
  name: string
  icon: React.ReactNode
}

const STEPS: WizardStepDef[] = [
  { id: 1, name: 'Welcome', icon: <Gift className="h-4 w-4" /> },
  { id: 2, name: 'Workspace', icon: <LayoutDashboard className="h-4 w-4" /> },
  { id: 3, name: 'Agent', icon: <Rocket className="h-4 w-4" /> },
  { id: 4, name: 'Workflow', icon: <Workflow className="h-4 w-4" /> },
  { id: 5, name: 'Team', icon: <Users className="h-4 w-4" /> },
  { id: 6, name: 'Complete', icon: <CheckIcon className="h-4 w-4" /> },
]

interface OnboardingWizardProps {
  onComplete: () => void
  initialData?: Record<string, unknown>
  sampleAgents?: SampleAgent[]
}

export function OnboardingWizard({ onComplete, initialData, sampleAgents = [] }: OnboardingWizardProps) {
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState<Record<string, unknown>>(initialData ?? {})
  const [completedSteps, setCompletedSteps] = useState<number[]>([])
  const [direction, setDirection] = useState<'forward' | 'backward'>('forward')

  const progress = useMemo(() => {
    return Math.round((completedSteps.length / STEPS.length) * 100)
  }, [completedSteps])

  const goToStep = useCallback((step: number, dir: 'forward' | 'backward') => {
    setDirection(dir)
    setCurrentStep(step)
  }, [])

  const handleNext = useCallback(() => {
    setCompletedSteps((prev) => [...new Set([...prev, currentStep])])
    if (currentStep < STEPS.length) {
      goToStep(currentStep + 1, 'forward')
    } else {
      onComplete()
    }
  }, [currentStep, goToStep, onComplete])

  const handleSkip = useCallback(() => {
    if (currentStep < STEPS.length) {
      goToStep(currentStep + 1, 'forward')
    } else {
      onComplete()
    }
  }, [currentStep, goToStep, onComplete])

  const handlePrevious = useCallback(() => {
    if (currentStep > 1) {
      goToStep(currentStep - 1, 'backward')
    }
  }, [currentStep, goToStep])

  const updateFormData = useCallback((key: string, value: unknown) => {
    setFormData((prev) => ({ ...prev, [key]: value }))
  }, [])

  const isLastStep = currentStep === STEPS.length

  return (
    <div className="mx-auto w-full max-w-3xl space-y-8">
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-muted-foreground">
            Step {currentStep} of {STEPS.length}
          </span>
          <span className="text-xs font-medium text-muted-foreground">{progress}% complete</span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      <div className="flex items-center justify-between">
        {STEPS.map((step, index) => {
          const isCompleted = completedSteps.includes(step.id)
          const isCurrent = currentStep === step.id
          const isClickable = completedSteps.includes(step.id) || step.id < currentStep

          return (
            <button
              key={step.id}
              type="button"
              disabled={!isClickable}
              onClick={() => isClickable && goToStep(step.id, step.id > currentStep ? 'forward' : 'backward')}
              className={cn(
                'flex flex-col items-center gap-1.5 transition-all duration-200',
                isClickable ? 'cursor-pointer' : 'cursor-default',
              )}
            >
              <div
                className={cn(
                  'flex h-10 w-10 items-center justify-center rounded-full border-2 text-xs font-semibold transition-all duration-200',
                  isCurrent &&
                    'border-primary bg-primary text-primary-foreground shadow-lg shadow-primary/30 scale-110',
                  isCompleted && 'border-success bg-success/10 text-success',
                  !isCurrent && !isCompleted && 'border-muted-foreground/30 text-muted-foreground bg-secondary',
                )}
              >
                {isCompleted ? <CheckIcon className="h-4 w-4" /> : step.icon}
              </div>
              <span
                className={cn(
                  'text-[10px] font-medium transition-colors duration-200',
                  isCurrent && 'text-foreground',
                  isCompleted && 'text-success',
                  !isCurrent && !isCompleted && 'text-muted-foreground',
                )}
              >
                {step.name}
              </span>
              {index < STEPS.length - 1 && (
                <div
                  className={cn(
                    'absolute mt-5 hidden h-px w-[calc(100%-2.5rem)] translate-x-6 md:block',
                    isCompleted ? 'bg-success' : 'bg-border',
                  )}
                />
              )}
            </button>
          )
        })}
      </div>

      <div
        className={cn(
          'transition-all duration-300',
          direction === 'forward' ? 'animate-fade-in-up' : 'animate-fade-in-up',
        )}
        key={currentStep}
      >
        <Card className="border-border/50 shadow-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
              {STEPS[currentStep - 1].icon}
              {renderStepTitle(currentStep)}
            </CardTitle>
            <CardDescription>{renderStepDescription(currentStep)}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {renderStepContent(currentStep, formData, updateFormData, sampleAgents)}
          </CardContent>
          <CardFooter className="flex items-center justify-between border-t border-border/50 pt-4">
            <div className="flex gap-2">
              {currentStep > 1 && (
                <Button variant="secondary" size="sm" icon={<ChevronLeft className="h-4 w-4" />} onClick={handlePrevious}>
                  Previous
                </Button>
              )}
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" icon={<SkipForward className="h-4 w-4" />} onClick={handleSkip}>
                Skip
              </Button>
              <Button
                variant="primary"
                size="sm"
                iconRight={isLastStep ? undefined : <ChevronRight className="h-4 w-4" />}
                onClick={handleNext}
              >
                {isLastStep ? 'Go to Dashboard' : currentStep === 1 ? 'Get Started' : 'Next'}
              </Button>
            </div>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}

function renderStepTitle(step: number): string {
  switch (step) {
    case 1:
      return 'Welcome to NeoTrix'
    case 2:
      return 'Create Your Workspace'
    case 3:
      return 'Create Your First Agent'
    case 4:
      return 'Run a Workflow'
    case 5:
      return 'Invite Your Team'
    case 6:
      return 'You\'re All Set!'
    default:
      return ''
  }
}

function renderStepDescription(step: number): string {
  switch (step) {
    case 1:
      return 'Let\'s get you started with NeoTrix. Follow these quick steps to set up your workspace and create your first AI agent.'
    case 2:
      return 'Give your workspace a name and tell us about your team so we can tailor the experience.'
    case 3:
      return 'Choose a sample agent to get started or create a custom one from scratch.'
    case 4:
      return 'See how a workflow runs. This will demonstrate the power of NeoTrix automation.'
    case 5:
      return 'Collaborate with your team by inviting members to your workspace.'
    case 6:
      return 'You\'ve completed the setup! Here\'s a summary of what you\'ve achieved.'
    default:
      return ''
  }
}

function renderStepContent(
  step: number,
  formData: Record<string, unknown>,
  updateFormData: (key: string, value: unknown) => void,
  sampleAgents: SampleAgent[],
): React.ReactNode {
  switch (step) {
    case 1:
      return <WelcomeContent />
    case 2:
      return (
        <WorkspaceContent
          workspaceName={(formData.workspaceName as string) ?? ''}
          description={(formData.workspaceDescription as string) ?? ''}
          teamSize={(formData.teamSize as string) ?? ''}
          onUpdate={updateFormData}
        />
      )
    case 3:
      return <AgentContent agents={sampleAgents} selectedAgent={(formData.selectedAgent as string) ?? ''} onUpdate={updateFormData} />
    case 4:
      return <WorkflowContent />
    case 5:
      return <TeamContent emails={(formData.invitedEmails as string[]) ?? []} onUpdate={updateFormData} />
    case 6:
      return <CompleteContent />
    default:
      return null
  }
}

function WelcomeContent() {
  return (
    <div className="flex flex-col items-center gap-4 py-6 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10 shadow-lg shadow-primary/10">
        <Wand2 className="h-10 w-10 text-primary" />
      </div>
      <p className="max-w-md text-sm text-muted-foreground">
        NeoTrix gives you the power to build, deploy, and manage AI agents that automate your
        workflows. This quick tour will help you get set up in just a few minutes.
      </p>
    </div>
  )
}

function WorkspaceContent({
  workspaceName,
  description,
  teamSize,
  onUpdate,
}: {
  workspaceName: string
  description: string
  teamSize: string
  onUpdate: (key: string, value: unknown) => void
}) {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="workspace-name">Workspace Name</Label>
        <Input
          id="workspace-name"
          placeholder="My Workspace"
          value={workspaceName}
          onChange={(e) => onUpdate('workspaceName', e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="workspace-desc">Description</Label>
        <Textarea
          id="workspace-desc"
          placeholder="Tell us about your workspace..."
          value={description}
          onChange={(e) => onUpdate('workspaceDescription', e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="team-size">Team Size</Label>
        <Select value={teamSize} onValueChange={(v) => onUpdate('teamSize', v)}>
          <SelectTrigger id="team-size">
            <SelectValue placeholder="Select team size" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="1">Just me</SelectItem>
            <SelectItem value="2-5">2-5 people</SelectItem>
            <SelectItem value="6-20">6-20 people</SelectItem>
            <SelectItem value="21+">21+ people</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}

function AgentContent({
  agents,
  selectedAgent,
  onUpdate,
}: {
  agents: SampleAgent[]
  selectedAgent: string
  onUpdate: (key: string, value: unknown) => void
}) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {agents.map((agent) => (
          <button
            key={agent.id}
            type="button"
            onClick={() => onUpdate('selectedAgent', agent.id)}
            className={cn(
              'flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-all duration-200',
              selectedAgent === agent.id
                ? 'border-primary bg-primary/5 shadow-md shadow-primary/10'
                : 'border-border bg-secondary hover:border-primary/50',
            )}
          >
            <div className="flex items-center gap-3">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-white"
                style={{ backgroundColor: agent.color }}
              >
                {agent.initials}
              </div>
              <div>
                <p className="text-sm font-semibold">{agent.name}</p>
                <p className="text-[11px] text-muted-foreground">{agent.role}</p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">{agent.description}</p>
            <div className="flex flex-wrap gap-1.5">
              {agent.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary"
                >
                  {skill}
                </span>
              ))}
            </div>
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={() => onUpdate('selectedAgent', '__custom__')}
        className={cn(
          'flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed p-3 text-sm font-medium transition-all duration-200',
          selectedAgent === '__custom__'
            ? 'border-primary bg-primary/5 text-primary'
            : 'border-border text-muted-foreground hover:border-primary/50 hover:text-foreground',
        )}
      >
        <Rocket className="h-4 w-4" />
        Create Custom Agent
      </button>
    </div>
  )
}

function WorkflowContent() {
  return (
    <div className="space-y-4 py-4">
      <div className="rounded-xl border border-border/50 bg-secondary p-4">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold">Sample: Customer Support Agent</p>
            <p className="text-xs text-muted-foreground">3 steps · ~30 seconds</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-primary/10 text-xs font-medium text-primary">
            Trigger
          </div>
          <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
          <div className="flex h-14 flex-1 items-center justify-center rounded-lg bg-blue-500/10 text-xs font-medium text-blue-400">
            Process Input
          </div>
          <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
          <div className="flex h-14 flex-1 items-center justify-center rounded-lg bg-emerald-500/10 text-xs font-medium text-emerald-400">
            Generate Response
          </div>
          <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
          <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-amber-500/10 text-xs font-medium text-amber-400">
            Output
          </div>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        This workflow triggers on a support ticket, processes the request through an AI agent, and
        generates a response. Click Run to see it in action.
      </p>
    </div>
  )
}

function TeamContent({
  emails,
  onUpdate,
}: {
  emails: string[]
  onUpdate: (key: string, value: unknown) => void
}) {
  const [emailInput, setEmailInput] = useState('')

  const addEmail = useCallback(() => {
    const trimmed = emailInput.trim()
    if (trimmed && !emails.includes(trimmed)) {
      onUpdate('invitedEmails', [...emails, trimmed])
      setEmailInput('')
    }
  }, [emailInput, emails, onUpdate])

  const removeEmail = useCallback(
    (email: string) => {
      onUpdate(
        'invitedEmails',
        emails.filter((e) => e !== email),
      )
    },
    [emails, onUpdate],
  )

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <div className="flex-1">
          <Input
            placeholder="colleague@company.com"
            value={emailInput}
            onChange={(e) => setEmailInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                addEmail()
              }
            }}
          />
        </div>
        <Button variant="primary" size="sm" onClick={addEmail}>
          Add
        </Button>
      </div>
      {emails.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">
            Invited ({emails.length})
          </p>
          {emails.map((email) => (
            <div
              key={email}
              className="flex items-center justify-between rounded-lg border border-border/50 bg-secondary px-3 py-2"
            >
              <span className="text-sm">{email}</span>
              <button
                type="button"
                onClick={() => removeEmail(email)}
                className="text-xs text-muted-foreground hover:text-destructive transition-colors"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
      {emails.length === 0 && (
        <p className="text-xs text-muted-foreground">
          No team members invited yet. You can always invite them later.
        </p>
      )}
    </div>
  )
}

function CompleteContent() {
  return (
    <div className="flex flex-col items-center gap-4 py-6 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-success/10 shadow-lg shadow-success/10">
        <CheckIcon className="h-10 w-10 text-success" />
      </div>
      <div className="space-y-2">
        <p className="text-sm font-medium">Here&apos;s what you&apos;ve accomplished:</p>
        <ul className="space-y-1 text-sm text-muted-foreground">
          <li className="flex items-center gap-2">
            <CheckIcon className="h-3.5 w-3.5 text-success" />
            Created your workspace
          </li>
          <li className="flex items-center gap-2">
            <CheckIcon className="h-3.5 w-3.5 text-success" />
            Set up your first agent
          </li>
          <li className="flex items-center gap-2">
            <CheckIcon className="h-3.5 w-3.5 text-success" />
            Explored a sample workflow
          </li>
          <li className="flex items-center gap-2">
            <CheckIcon className="h-3.5 w-3.5 text-success" />
            Invited your team
          </li>
        </ul>
      </div>
    </div>
  )
}
