import { onboardingService } from '../../../src/app/onboarding/onboarding.service'

describe('OnboardingService', () => {
    let mockLog: any
    let onboarding: ReturnType<typeof onboardingService>

    beforeEach(() => {
        mockLog = { info: jest.fn(), warn: jest.fn(), error: jest.fn(), debug: jest.fn() }
        onboarding = onboardingService(mockLog)
    })

    describe('getOrCreateWizard', () => {
        it('should create a wizard for a new user', () => {
            const wizard = onboarding.getOrCreateWizard('user-1')
            expect(wizard.userId).toBe('user-1')
            expect(wizard.steps).toHaveLength(6)
            expect(wizard.currentStep).toBe(0)
            expect(wizard.progress).toBe(0)
        })

        it('should return existing wizard for returning user', () => {
            const first = onboarding.getOrCreateWizard('user-1')
            const second = onboarding.getOrCreateWizard('user-1')
            expect(second).toBe(first)
        })

        it('should initialize all steps as pending', () => {
            const wizard = onboarding.getOrCreateWizard('user-2')
            expect(wizard.steps.every(s => s.status === 'pending')).toBe(true)
        })
    })

    describe('updateWizardStep', () => {
        it('should mark a step as completed', () => {
            onboarding.getOrCreateWizard('user-1')
            const wizard = onboarding.updateWizardStep('user-1', 'createWorkspace')
            const step = wizard.steps.find(s => s.id === 'createWorkspace')
            expect(step!.status).toBe('completed')
        })

        it('should advance progress correctly', () => {
            onboarding.getOrCreateWizard('user-1')
            const w1 = onboarding.updateWizardStep('user-1', 'createWorkspace')
            expect(w1.progress).toBe(17)

            const w2 = onboarding.updateWizardStep('user-1', 'createAgent')
            expect(w2.progress).toBe(33)

            for (const step of ['runWorkflow', 'inviteMember', 'connectIntegration', 'completeTour']) {
                onboarding.updateWizardStep('user-1', step)
            }
            const done = onboarding.getOrCreateWizard('user-1')
            expect(done.progress).toBe(100)
            expect(done.completedAt).toBeInstanceOf(Date)
        })

        it('should throw for non-existent user', () => {
            expect(() => onboarding.updateWizardStep('no-user', 'step1')).toThrow(
                'No onboarding wizard found for user no-user',
            )
        })

        it('should throw for non-existent step', () => {
            onboarding.getOrCreateWizard('user-1')
            expect(() => onboarding.updateWizardStep('user-1', 'bad-step')).toThrow(
                'Step bad-step not found in wizard',
            )
        })

        it('should not double-complete a step', () => {
            onboarding.getOrCreateWizard('user-1')
            onboarding.updateWizardStep('user-1', 'createWorkspace')
            const wizard = onboarding.updateWizardStep('user-1', 'createWorkspace')
            expect(wizard.progress).toBe(17)
        })
    })

    describe('getSampleAgents', () => {
        it('should return sample agents', () => {
            const agents = onboarding.getSampleAgents()
            expect(agents).toHaveLength(3)
            expect(agents[0].id).toBe('email-assistant')
            expect(agents[1].id).toBe('task-manager')
            expect(agents[2].id).toBe('data-analyzer')
        })
    })

    describe('getSampleWorkflows', () => {
        it('should return sample workflows', () => {
            const workflows = onboarding.getSampleWorkflows()
            expect(workflows).toHaveLength(2)
            expect(workflows[0].id).toBe('daily-email-digest')
            expect(workflows[1].id).toBe('support-ticket-router')
        })
    })

    describe('installSampleAgent', () => {
        it('should install a sample agent', () => {
            const agent = onboarding.installSampleAgent('user-1', 'email-assistant')
            expect(agent).not.toBeNull()
            expect(agent!.name).toBe('Email Assistant')
        })

        it('should return null for unknown agent', () => {
            const agent = onboarding.installSampleAgent('user-1', 'no-such')
            expect(agent).toBeNull()
        })
    })

    describe('guided tours', () => {
        it('should start a guided tour', () => {
            const tour = onboarding.startGuidedTour('user-1', 'tour-1')
            expect(tour.tourId).toBe('tour-1')
            expect(tour.userId).toBe('user-1')
            expect(tour.steps).toHaveLength(5)
            expect(tour.completed).toBe(false)
        })

        it('should return existing tour for same user and tour id', () => {
            const t1 = onboarding.startGuidedTour('user-1', 'tour-1')
            const t2 = onboarding.startGuidedTour('user-1', 'tour-1')
            expect(t2).toBe(t1)
        })

        it('should complete a tour step', () => {
            onboarding.startGuidedTour('user-2', 'tour-1')
            const tour = onboarding.completeTourStep('user-2', 'tour-1', 'welcome')
            expect(tour.steps[0].completed).toBe(true)
            expect(tour.currentStep).toBe(1)
        })

        it('should mark tour completed when all steps done', () => {
            onboarding.startGuidedTour('user-3', 'tour-1')
            for (const step of ['welcome', 'workspace', 'agents', 'workflows', 'integrations']) {
                onboarding.completeTourStep('user-3', 'tour-1', step)
            }
            const tour = onboarding.completeTourStep('user-3', 'tour-1', 'integrations')
            expect(tour.completed).toBe(true)
            expect(tour.completedAt).toBeInstanceOf(Date)
        })

        it('should throw completing non-existent tour', () => {
            expect(() => onboarding.completeTourStep('no-user', 'no-tour', 'step'))
                .toThrow('No active tour found for user no-user and tour no-tour')
        })

        it('should throw completing non-existent step', () => {
            onboarding.startGuidedTour('user-1', 'tour-1')
            expect(() => onboarding.completeTourStep('user-1', 'tour-1', 'bad-step'))
                .toThrow('Step bad-step not found in tour tour-1')
        })
    })

    describe('getSetupProgress', () => {
        it('should return aggregated setup progress', () => {
            onboarding.getOrCreateWizard('user-1')
            const progress = onboarding.getSetupProgress('user-1')
            expect(progress.wizard).not.toBeNull()
            expect(progress.milestones).toHaveLength(4)
            expect(progress.tour).toBeNull()
        })

        it('should return wizard as null for new user', () => {
            const progress = onboarding.getSetupProgress('no-user')
            expect(progress.wizard).toBeNull()
        })
    })

    describe('getMilestones', () => {
        it('should check milestone achievements', () => {
            onboarding.getOrCreateWizard('user-1')
            onboarding.updateWizardStep('user-1', 'createAgent')

            const milestones = onboarding.getMilestones('user-1')
            const firstAgent = milestones.find(m => m.milestone.id === 'first-agent')
            expect(firstAgent!.achieved).toBe(true)
            expect(firstAgent!.progress).toBe(100)

            const teamPlayer = milestones.find(m => m.milestone.id === 'team-player')
            expect(teamPlayer!.achieved).toBe(false)
            expect(teamPlayer!.progress).toBe(0)
        })

        it('should return achievements for user without wizard', () => {
            const milestones = onboarding.getMilestones('no-user')
            expect(milestones).toHaveLength(4)
            expect(milestones.every(m => m.achieved === false)).toBe(true)
        })
    })
})
