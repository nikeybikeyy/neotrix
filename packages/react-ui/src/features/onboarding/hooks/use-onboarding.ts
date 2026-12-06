import { useCallback, useState } from 'react'
import { api } from '@/lib/api'

export interface SetupProgress {
  totalSteps: number
  completedSteps: number
  milestones: Milestone[]
  tourCompleted: boolean
}

export interface Milestone {
  id: string
  title: string
  description: string
  icon: string
  achieved: boolean
  achievedDate?: string
}

export interface SampleAgent {
  id: string
  name: string
  description: string
  role: string
  skills: string[]
  initials: string
  color: string
}

export interface SampleWorkflow {
  id: string
  name: string
  description: string
  stepsCount: number
  nodes: { label: string; type: string }[]
}

export interface TourStep {
  elementSelector: string
  title: string
  description: string
  position: 'top' | 'bottom' | 'left' | 'right'
}

export interface WizardData {
  currentStep: number
  completedSteps: number[]
  data: Record<string, unknown>
}

export interface OnboardingData {
  wizard: WizardData
  progress: SetupProgress
  sampleAgents: SampleAgent[]
  sampleWorkflows: SampleWorkflow[]
  milestones: Milestone[]
}

interface UseOnboardingReturn {
  data: OnboardingData | null
  progress: SetupProgress | null
  sampleAgents: SampleAgent[]
  sampleWorkflows: SampleWorkflow[]
  milestones: Milestone[]
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
  markStepComplete: (step: number) => Promise<void>
  installAgent: (agentId: string) => Promise<void>
  startTour: () => Promise<void>
  completeTourStep: (stepIndex: number) => Promise<void>
}

export function useOnboarding(): UseOnboardingReturn {
  const [data, setData] = useState<OnboardingData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await api.get<OnboardingData>('/v1/onboarding/progress')
      setData(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load onboarding data')
    } finally {
      setLoading(false)
    }
  }, [])

  const markStepComplete = useCallback(async (step: number) => {
    try {
      await api.post(`/v1/onboarding/wizard/${step}/complete`)
      setData((prev) => {
        if (!prev) return prev
        return {
          ...prev,
          wizard: {
            ...prev.wizard,
            completedSteps: [...new Set([...prev.wizard.completedSteps, step])],
          },
          progress: {
            ...prev.progress,
            completedSteps: prev.progress.completedSteps + 1,
          },
        }
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to mark step complete')
    }
  }, [])

  const installAgent = useCallback(async (agentId: string) => {
    try {
      await api.post(`/v1/onboarding/agents/${agentId}/install`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to install agent')
    }
  }, [])

  const startTour = useCallback(async () => {
    try {
      await api.post('/v1/onboarding/tour/start')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start tour')
    }
  }, [])

  const completeTourStep = useCallback(async (stepIndex: number) => {
    try {
      await api.post(`/v1/onboarding/tour/step/${stepIndex}/complete`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to complete tour step')
    }
  }, [])

  return {
    data,
    progress: data?.progress ?? null,
    sampleAgents: data?.sampleAgents ?? [],
    sampleWorkflows: data?.sampleWorkflows ?? [],
    milestones: data?.milestones ?? [],
    loading,
    error,
    refresh,
    markStepComplete,
    installAgent,
    startTour,
    completeTourStep,
  }
}
