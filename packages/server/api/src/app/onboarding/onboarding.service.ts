import { FastifyBaseLogger } from 'fastify'

export type WizardStepStatus = 'pending' | 'completed' | 'skipped'

export interface WizardStep {
  id: string
  title: string
  description: string
  status: WizardStepStatus
}

export interface OnboardingWizard {
  userId: string
  steps: WizardStep[]
  currentStep: number
  progress: number
  completedAt?: Date
}

export interface TourStep {
  id: string
  elementSelector: string
  tooltipContent: string
  completed: boolean
}

export interface GuidedTour {
  tourId: string
  userId: string
  steps: TourStep[]
  currentStep: number
  completed: boolean
  startedAt: Date
  completedAt?: Date
}

export interface SampleAgent {
  id: string
  name: string
  description: string
  role: string
  systemPrompt: string
  model: string
  skills: string[]
}

export interface WorkflowNode {
  id: string
  type: string
  label: string
  config: Record<string, unknown>
}

export interface WorkflowEdge {
  id: string
  source: string
  target: string
  label?: string
}

export interface SampleWorkflow {
  id: string
  name: string
  description: string
  nodes: WorkflowNode[]
  edges: WorkflowEdge[]
}

export interface ActivationMilestone {
  id: string
  title: string
  description: string
  requiredSteps: string[]
  reward: string
  achievedAt?: Date
}

interface MilestoneProgress {
  milestone: ActivationMilestone
  achieved: boolean
  progress: number
  achievedAt?: Date
}

export interface SetupProgress {
  wizard: OnboardingWizard | null
  milestones: MilestoneProgress[]
  tour: GuidedTour | null
}

const DEFAULT_WIZARD_STEPS: Omit<WizardStep, 'status'>[] = [
  { id: 'createWorkspace', title: 'Create Workspace', description: 'Set up your first workspace' },
  { id: 'createAgent', title: 'Create Agent', description: 'Create your first AI agent' },
  { id: 'runWorkflow', title: 'Run Workflow', description: 'Execute your first workflow' },
  { id: 'inviteMember', title: 'Invite Member', description: 'Invite a team member to collaborate' },
  { id: 'connectIntegration', title: 'Connect Integration', description: 'Connect an external service' },
  { id: 'completeTour', title: 'Complete Tour', description: 'Finish the guided product tour' },
]

const SAMPLE_AGENTS: SampleAgent[] = [
  {
    id: 'email-assistant',
    name: 'Email Assistant',
    description: 'Automates email drafting, sorting, and replies based on your preferences',
    role: 'Communication Assistant',
    systemPrompt: 'You are an email assistant that helps users manage their inbox. Draft professional replies, categorize incoming emails, and suggest priority actions.',
    model: 'openai/gpt-4o-mini',
    skills: ['email-drafting', 'email-categorization', 'priority-scoring', 'template-management'],
  },
  {
    id: 'task-manager',
    name: 'Task Manager',
    description: 'Orchestrates tasks across projects, assigns work, and tracks progress',
    role: 'Project Manager',
    systemPrompt: 'You are a task management assistant. Help users create, assign, and track tasks across projects. Provide status updates and generate progress reports.',
    model: 'openai/gpt-4o-mini',
    skills: ['task-creation', 'assignment', 'progress-tracking', 'report-generation'],
  },
  {
    id: 'data-analyzer',
    name: 'Data Analyzer',
    description: 'Analyzes datasets, generates insights, and creates visualizations',
    role: 'Data Analyst',
    systemPrompt: 'You are a data analysis assistant. Process structured data, identify trends and anomalies, generate summaries, and produce visualizations.',
    model: 'openai/gpt-4o-mini',
    skills: ['data-processing', 'trend-analysis', 'anomaly-detection', 'visualization', 'report-generation'],
  },
]

const SAMPLE_WORKFLOWS: SampleWorkflow[] = [
  {
    id: 'daily-email-digest',
    name: 'Daily Email Digest',
    description: 'Collects and summarizes incoming emails into a daily digest',
    nodes: [
      { id: 'trigger', type: 'trigger', label: 'Daily Schedule', config: { cron: '0 8 * * 1-5' } },
      { id: 'fetch-emails', type: 'action', label: 'Fetch Unread Emails', config: { maxResults: 50 } },
      { id: 'categorize', type: 'action', label: 'Categorize by Priority', config: { categories: ['urgent', 'normal', 'low'] } },
      { id: 'summarize', type: 'action', label: 'Generate Summary', config: { format: 'markdown' } },
      { id: 'notify', type: 'action', label: 'Send Digest', config: { channel: 'email' } },
    ],
    edges: [
      { id: 'e1', source: 'trigger', target: 'fetch-emails' },
      { id: 'e2', source: 'fetch-emails', target: 'categorize' },
      { id: 'e3', source: 'categorize', target: 'summarize' },
      { id: 'e4', source: 'summarize', target: 'notify' },
    ],
  },
  {
    id: 'support-ticket-router',
    name: 'Support Ticket Router',
    description: 'Routes incoming support tickets to the appropriate team based on content analysis',
    nodes: [
      { id: 'inbound', type: 'trigger', label: 'New Ticket', config: { source: 'email' } },
      { id: 'analyze', type: 'action', label: 'Analyze Content', config: { useAI: true } },
      { id: 'route', type: 'action', label: 'Route to Team', config: { teams: ['billing', 'technical', 'general'] } },
      { id: 'respond', type: 'action', label: 'Send Acknowledgment', config: { template: 'ticket-received' } },
      { id: 'log', type: 'action', label: 'Log to CRM', config: { system: 'default' } },
    ],
    edges: [
      { id: 'e1', source: 'inbound', target: 'analyze' },
      { id: 'e2', source: 'analyze', target: 'route' },
      { id: 'e3', source: 'route', target: 'respond' },
      { id: 'e4', source: 'respond', target: 'log' },
    ],
  },
]

const DEFAULT_MILESTONES: ActivationMilestone[] = [
  {
    id: 'first-agent',
    title: 'First Agent Created',
    description: 'Create your first AI agent',
    requiredSteps: ['createAgent'],
    reward: 'Agent Starter Pack',
  },
  {
    id: 'first-workflow',
    title: 'First Workflow Run',
    description: 'Run a workflow successfully',
    requiredSteps: ['runWorkflow'],
    reward: 'Workflow Booster',
  },
  {
    id: 'team-player',
    title: 'Team Player',
    description: 'Invite a team member to your workspace',
    requiredSteps: ['inviteMember'],
    reward: 'Team Edition Features',
  },
  {
    id: 'fully-activated',
    title: 'Fully Activated',
    description: 'Complete all onboarding steps',
    requiredSteps: ['createWorkspace', 'createAgent', 'runWorkflow', 'inviteMember', 'connectIntegration', 'completeTour'],
    reward: 'Premium Onboarding Badge',
  },
]

export class OnboardingService {
  private wizards = new Map<string, OnboardingWizard>()
  private tours = new Map<string, GuidedTour>()

  constructor(private log: FastifyBaseLogger) {}

  getOrCreateWizard(userId: string): OnboardingWizard {
    const existing = this.wizards.get(userId)
    if (existing) return existing

    const wizard: OnboardingWizard = {
      userId,
      steps: DEFAULT_WIZARD_STEPS.map(s => ({ ...s, status: 'pending' as WizardStepStatus })),
      currentStep: 0,
      progress: 0,
    }

    this.wizards.set(userId, wizard)
    this.log.info({ userId }, '[Onboarding] Created new wizard')
    return wizard
  }

  updateWizardStep(userId: string, stepId: string): OnboardingWizard {
    const wizard = this.wizards.get(userId)
    if (!wizard) {
      throw new Error(`No onboarding wizard found for user ${userId}`)
    }

    const step = wizard.steps.find(s => s.id === stepId)
    if (!step) {
      throw new Error(`Step ${stepId} not found in wizard`)
    }

    if (step.status === 'completed') return wizard

    step.status = 'completed'
    const completedCount = wizard.steps.filter(s => s.status === 'completed').length
    wizard.progress = Math.round((completedCount / wizard.steps.length) * 100)
    wizard.currentStep = Math.min(completedCount, wizard.steps.length - 1)

    if (completedCount === wizard.steps.length) {
      wizard.completedAt = new Date()
    }

    this.log.info({ userId, stepId, progress: wizard.progress }, '[Onboarding] Wizard step completed')
    return wizard
  }

  getSampleAgents(): SampleAgent[] {
    return SAMPLE_AGENTS
  }

  getSampleWorkflows(): SampleWorkflow[] {
    return SAMPLE_WORKFLOWS
  }

  installSampleAgent(userId: string, agentId: string): SampleAgent | null {
    const agent = SAMPLE_AGENTS.find(a => a.id === agentId)
    if (!agent) return null

    this.log.info({ userId, agentId }, '[Onboarding] Sample agent installed')
    return { ...agent }
  }

  startGuidedTour(userId: string, tourId: string): GuidedTour {
    const existing = this.tours.get(`${userId}:${tourId}`)
    if (existing) return existing

    const tourSteps: TourStep[] = [
      { id: 'welcome', elementSelector: '#welcome-overlay', tooltipContent: 'Welcome to the platform! Let us walk you through the key features.', completed: false },
      { id: 'workspace', elementSelector: '#workspace-panel', tooltipContent: 'This is your workspace. Manage projects and settings here.', completed: false },
      { id: 'agents', elementSelector: '#agents-panel', tooltipContent: 'Create and manage AI agents that automate your workflows.', completed: false },
      { id: 'workflows', elementSelector: '#workflows-panel', tooltipContent: 'Design and run automated workflows using drag-and-drop.', completed: false },
      { id: 'integrations', elementSelector: '#integrations-panel', tooltipContent: 'Connect external services and APIs to extend functionality.', completed: false },
    ]

    const tour: GuidedTour = {
      tourId,
      userId,
      steps: tourSteps,
      currentStep: 0,
      completed: false,
      startedAt: new Date(),
    }

    this.tours.set(`${userId}:${tourId}`, tour)
    this.log.info({ userId, tourId }, '[Onboarding] Guided tour started')
    return tour
  }

  completeTourStep(userId: string, tourId: string, stepId: string): GuidedTour {
    const key = `${userId}:${tourId}`
    const tour = this.tours.get(key)
    if (!tour) {
      throw new Error(`No active tour found for user ${userId} and tour ${tourId}`)
    }

    const step = tour.steps.find(s => s.id === stepId)
    if (!step) {
      throw new Error(`Step ${stepId} not found in tour ${tourId}`)
    }

    if (step.completed) return tour

    step.completed = true
    const completedCount = tour.steps.filter(s => s.completed).length
    tour.currentStep = Math.min(completedCount, tour.steps.length - 1)

    if (completedCount === tour.steps.length) {
      tour.completed = true
      tour.completedAt = new Date()
    }

    this.log.info({ userId, tourId, stepId }, '[Onboarding] Tour step completed')
    return tour
  }

  getMilestones(userId: string): MilestoneProgress[] {
    const wizard = this.wizards.get(userId)
    const completedStepIds = new Set(
      (wizard?.steps ?? []).filter(s => s.status === 'completed').map(s => s.id),
    )

    return DEFAULT_MILESTONES.map(milestone => {
      const requiredCount = milestone.requiredSteps.length
      const achievedCount = milestone.requiredSteps.filter(s => completedStepIds.has(s)).length
      const achieved = achievedCount === requiredCount

      const milestoneProgress: MilestoneProgress = {
        milestone,
        achieved,
        progress: requiredCount > 0 ? Math.round((achievedCount / requiredCount) * 100) : 0,
      }

      if (achieved) {
        milestoneProgress.achievedAt = new Date()
      }

      return milestoneProgress
    })
  }

  getSetupProgress(userId: string): SetupProgress {
    return {
      wizard: this.wizards.get(userId) ?? null,
      milestones: this.getMilestones(userId),
      tour: this.findActiveTour(userId),
    }
  }

  private findActiveTour(userId: string): GuidedTour | null {
    for (const [key, tour] of this.tours) {
      if (key.startsWith(`${userId}:`) && !tour.completed) {
        return tour
      }
    }
    return null
  }
}

export const onboardingService = (log: FastifyBaseLogger) => new OnboardingService(log)
