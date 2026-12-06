import { NtId, FlowAction, FlowActionType, FlowStatus, FlowTrigger, FlowTriggerType, FlowVersion, FlowVersionState, PopulatedFlow } from '@neotrix/shared'
import { faker } from '@faker-js/faker'


export const flowGenerator = {
    simpleActionAndTrigger(externalId?: string): PopulatedFlow {
        return flowGenerator.randomizeMetadata(externalId, flowVersionGenerator.simpleActionAndTrigger())
    },
    randomizeMetadata(externalId: string | undefined, version: Omit<FlowVersion, 'flowId'>): PopulatedFlow {
        const flowId = ntId()
        const result = {
            externalId: externalId ?? flowId,
            version: {
                ...version,
                trigger: randomizeTriggerMetadata(version.trigger),
                flowId,
            },
            schedule: null,
            status: faker.helpers.enumValue(FlowStatus),
            id: flowId,
            projectId: ntId(),
            folderId: ntId(),
            created: faker.date.recent().toISOString(),
            updated: faker.date.recent().toISOString(),
        }
        return result
    },
}

const flowVersionGenerator = {
    simpleActionAndTrigger(): Omit<FlowVersion, 'flowId'> {
        return {
            id: ntId(),
            displayName: faker.animal.dog(),
            created: faker.date.recent().toISOString(),
            updated: faker.date.recent().toISOString(),
            updatedBy: ntId(),
            valid: true,
            trigger: {
                ...randomizeTriggerMetadata(generateTrigger()),
                nextAction: generateAction(),
            },
            state: FlowVersionState.DRAFT,
            connectionIds: [],
            agentIds: [],
        }
    },
}

function randomizeTriggerMetadata(trigger: FlowTrigger): FlowTrigger {
    return {
        ...trigger,
        settings: {
            ...trigger.settings,
            propertySettings: {
                server: faker.internet.url(),
                port: faker.color.cmyk(),
                username: faker.internet.userName(),
                password: faker.internet.password(),
            },
        },
    }
}
function generateAction(): FlowAction {
    return {
        type: FlowActionType.PIECE,
        displayName: faker.hacker.noun(),
        name: ntId(),
        skip: false,
        settings: {
            input: {},
            pieceName: faker.helpers.arrayElement(['@neotrix/piece-schedule', '@neotrix/piece-webhook']),
            pieceVersion: faker.system.semver(),
            actionName: faker.hacker.noun(),
            propertySettings: {},
        },
        valid: true,
    }
}

function generateTrigger(): FlowTrigger {
    return {
        type: FlowTriggerType.PIECE,
        displayName: faker.hacker.noun(),
        name: ntId(),
        settings: {
            pieceName: faker.helpers.arrayElement(['@neotrix/piece-schedule', '@neotrix/piece-webhook']),
            pieceVersion: faker.system.semver(),
            triggerName: faker.hacker.noun(),
            input: {},
            propertySettings: {},
        },
        valid: true,
    }
}
