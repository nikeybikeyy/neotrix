jest.mock('../../../src/app/ai-platform/prompt-registry/prompt-registry.entity')
jest.mock('../../../src/app/ai-platform/prompt-registry/prompt-version.entity')
jest.mock('../../../src/app/ai-platform/prompt-registry/prompt-audit.entity')
jest.mock('../../../src/app/database/database-connection')
jest.mock('../../../src/app/database/database-common')

import { databaseConnection } from '../../../src/app/database/database-connection'
import { PromptRegistryService, promptRegistryService } from '../../../src/app/ai-platform/prompt-registry/prompt-registry.service'

function createMockRepo() {
    return {
        findOneBy: jest.fn(),
        find: jest.fn(),
        save: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        manager: { transaction: jest.fn() },
    }
}

const mockManager = {
    getRepository: jest.fn(),
}

describe('PromptRegistryService', () => {
    let mockLog: any
    let service: PromptRegistryService
    let mockRepo: ReturnType<typeof createMockRepo>

    beforeEach(() => {
        mockRepo = createMockRepo()
        ;(databaseConnection as jest.Mock).mockReturnValue({
            getRepository: jest.fn(() => mockRepo),
        })
        mockManager.getRepository.mockReturnValue(mockRepo)
        mockRepo.manager.transaction.mockImplementation(async (cb: any) => {
            await cb(mockManager)
        })

        mockLog = { info: jest.fn(), warn: jest.fn(), error: jest.fn(), debug: jest.fn() }
        service = promptRegistryService(mockLog)
    })

    function mockPromptEntity(overrides: Record<string, any> = {}) {
        return {
            id: 'pr_123_test',
            name: 'Test Prompt',
            description: 'A test prompt',
            content: 'Hello {{name}}',
            version: 1,
            isActive: true,
            tags: ['test'],
            metadata: { key: 'test-key' },
            workspaceId: 'ws-1',
            createdBy: 'user-1',
            deletedAt: null,
            created: new Date('2025-01-01'),
            updated: new Date('2025-01-02'),
            ...overrides,
        }
    }

    function mockVersionEntity(overrides: Record<string, any> = {}) {
        return {
            id: 'pv_1',
            promptId: 'pr_123_test',
            versionNum: 1,
            content: 'Hello {{name}}',
            changeDescription: JSON.stringify({
                variables: ['name'],
                template: 'Hello {{name}}',
                model: 'gpt-4',
                temperature: 0.7,
                maxTokens: 2048,
                status: 'active',
            }),
            createdBy: 'user-1',
            createdAt: new Date('2025-01-01'),
            ...overrides,
        }
    }

    function mockAuditEntity(overrides: Record<string, any> = {}) {
        return {
            id: 'pa_1',
            promptId: 'pr_123_test',
            action: 'created',
            versionNum: 1,
            previousContent: null,
            newContent: null,
            performedBy: 'user-1',
            metadata: {},
            createdAt: new Date('2025-01-01'),
            ...overrides,
        }
    }

    describe('createPrompt', () => {
        it('should create a prompt', async () => {
            mockRepo.find.mockResolvedValue([])
            mockRepo.findOneBy.mockResolvedValue(mockPromptEntity())
            mockRepo.find.mockResolvedValue([mockVersionEntity()])

            const result = await service.createPrompt({
                key: 'test-key',
                name: 'Test Prompt',
                description: 'A test prompt',
                workspaceId: 'ws-1',
                content: 'Hello {{name}}',
                variables: ['name'],
                template: 'Hello {{name}}',
                model: 'gpt-4',
                createdBy: 'user-1',
            })

            expect(result.name).toBe('Test Prompt')
            expect(result.key).toBe('test-key')
            expect(result.currentVersion).toBe(1)
            expect(mockRepo.save).toHaveBeenCalled()
        })

        it('should throw on duplicate key', async () => {
            mockRepo.find.mockResolvedValue([mockPromptEntity()])

            await expect(service.createPrompt({
                key: 'test-key',
                name: 'Duplicate',
                description: '',
                workspaceId: 'ws-1',
                content: 'test',
                variables: [],
                template: '',
                model: 'gpt-4',
                createdBy: 'user-1',
            })).rejects.toThrow("Prompt with key 'test-key' already exists in this workspace")
        })

        it('should accept optional parameters', async () => {
            mockRepo.find.mockResolvedValue([])
            mockRepo.findOneBy.mockResolvedValue(mockPromptEntity({
                tags: ['production'],
                metadata: { key: 'test-key-2' },
            }))
            mockRepo.find.mockResolvedValue([mockVersionEntity()])

            const result = await service.createPrompt({
                key: 'test-key-2',
                name: 'Test',
                description: '',
                workspaceId: 'ws-1',
                content: 'test',
                variables: [],
                template: '',
                model: 'gpt-4',
                temperature: 0.5,
                maxTokens: 4096,
                tags: ['production'],
                createdBy: 'user-1',
            })

            expect(result.tags).toContain('production')
        })
    })

    describe('getPrompt', () => {
        it('should get a prompt by ID', async () => {
            mockRepo.findOneBy.mockResolvedValue(mockPromptEntity())
            mockRepo.find.mockResolvedValue([mockVersionEntity()])

            const result = await service.findById('pr_123_test')
            expect(result).not.toBeNull()
            expect(result!.name).toBe('Test Prompt')
        })

        it('should return null for non-existent ID', async () => {
            mockRepo.findOneBy.mockResolvedValue(null)
            const result = await service.findById('no-such')
            expect(result).toBeNull()
        })

        it('should find prompt by key and workspace', async () => {
            mockRepo.find
                .mockResolvedValueOnce([mockPromptEntity()])
                .mockResolvedValue([mockVersionEntity()])
            mockRepo.findOneBy.mockResolvedValue(mockPromptEntity())

            const result = await service.findByKey('test-key', 'ws-1')
            expect(result).not.toBeNull()
            expect(result!.key).toBe('test-key')
        })

        it('should return null for non-existent key', async () => {
            mockRepo.find.mockResolvedValue([])
            const result = await service.findByKey('no-key', 'ws-1')
            expect(result).toBeNull()
        })
    })

    describe('listPrompts', () => {
        it('should list all prompts in workspace', async () => {
            mockRepo.find
                .mockResolvedValueOnce([mockPromptEntity({ id: 'p1' }), mockPromptEntity({ id: 'p2' })])
                .mockResolvedValue([mockVersionEntity()])
            mockRepo.findOneBy.mockResolvedValue(mockPromptEntity())

            const results = await service.listPrompts('ws-1')
            expect(results.length).toBeGreaterThanOrEqual(2)
        })

        it('should filter by tags', async () => {
            mockRepo.find.mockResolvedValue([
                mockPromptEntity({ id: 'p1', tags: ['test'] }),
                mockPromptEntity({ id: 'p2', tags: ['other'] }),
            ])
            mockRepo.find.mockResolvedValue([])
            mockRepo.findOneBy.mockResolvedValue(mockPromptEntity({ id: 'p1', tags: ['test'] }))

            const results = await service.listPrompts('ws-1', ['test'])
            expect(results.every(r => r.tags.includes('test'))).toBe(true)
        })
    })

    describe('createVersion', () => {
        it('should create a new version', async () => {
            mockRepo.findOneBy
                .mockResolvedValueOnce(mockPromptEntity()) // prompt lookup
                .mockResolvedValueOnce(mockVersionEntity()) // active version lookup
                .mockResolvedValueOnce(mockPromptEntity({ version: 2 })) // findById
            mockRepo.find.mockResolvedValue([])

            const result = await service.createVersion({
                promptId: 'pr_123_test',
                content: 'Hello {{name}} v2',
                variables: ['name'],
                template: 'Hello {{name}} v2',
                model: 'gpt-4',
                createdBy: 'user-1',
                reason: 'Updated template',
            })

            expect(result.currentVersion).toBe(2)
        })

        it('should throw for non-existent prompt', async () => {
            mockRepo.findOneBy.mockResolvedValue(null)

            await expect(service.createVersion({
                promptId: 'no-such',
                content: 'test',
                variables: [],
                template: '',
                model: 'gpt-4',
                createdBy: 'user-1',
            })).rejects.toThrow("Prompt 'no-such' not found")
        })
    })

    describe('rollback', () => {
        it('should roll back to a previous version', async () => {
            mockRepo.findOneBy
                .mockResolvedValueOnce(mockPromptEntity({ version: 2 })) // prompt
                .mockResolvedValueOnce(mockVersionEntity({ versionNum: 1 })) // target version
                .mockResolvedValueOnce(mockVersionEntity({ versionNum: 2 })) // previous active
                .mockResolvedValueOnce(mockPromptEntity({ version: 1 })) // findById
            mockRepo.find.mockResolvedValue([])

            const result = await service.rollback({
                promptId: 'pr_123_test',
                targetVersion: 1,
                performedBy: 'admin',
                reason: 'Revert to v1',
            })

            expect(result.currentVersion).toBe(1)
        })

        it('should throw for non-existent prompt', async () => {
            mockRepo.findOneBy.mockResolvedValue(null)

            await expect(service.rollback({
                promptId: 'no-such',
                targetVersion: 1,
                performedBy: 'admin',
            })).rejects.toThrow("Prompt 'no-such' not found")
        })

        it('should throw for non-existent target version', async () => {
            mockRepo.findOneBy
                .mockResolvedValueOnce(mockPromptEntity())
                .mockResolvedValueOnce(null)

            await expect(service.rollback({
                promptId: 'pr_123_test',
                targetVersion: 999,
                performedBy: 'admin',
            })).rejects.toThrow('Version 999 not found')
        })
    })

    describe('getVersion', () => {
        it('should get a specific version', async () => {
            mockRepo.findOneBy
                .mockResolvedValueOnce(mockPromptEntity())
                .mockResolvedValueOnce(mockVersionEntity({ versionNum: 1 }))

            const version = await service.getVersion('pr_123_test', 1)
            expect(version).not.toBeNull()
            expect(version!.version).toBe(1)
        })

        it('should get current version when version not specified', async () => {
            mockRepo.findOneBy
                .mockResolvedValueOnce(mockPromptEntity())
                .mockResolvedValueOnce(mockVersionEntity({ versionNum: 1 }))

            const version = await service.getVersion('pr_123_test')
            expect(version).not.toBeNull()
            expect(version!.version).toBe(1)
        })

        it('should return null for non-existent prompt', async () => {
            mockRepo.findOneBy.mockResolvedValue(null)
            const version = await service.getVersion('no-such')
            expect(version).toBeNull()
        })
    })

    describe('listVersions', () => {
        it('should list all versions for a prompt', async () => {
            mockRepo.findOneBy.mockResolvedValue(mockPromptEntity())
            mockRepo.find.mockResolvedValue([
                mockVersionEntity({ versionNum: 1 }),
                mockVersionEntity({ versionNum: 2 }),
            ])

            const versions = await service.listVersions('pr_123_test')
            expect(versions).toHaveLength(2)
        })

        it('should return empty for non-existent prompt', async () => {
            mockRepo.findOneBy.mockResolvedValue(null)
            const versions = await service.listVersions('no-such')
            expect(versions).toEqual([])
        })
    })

    describe('getAuditLog', () => {
        it('should get audit log entries', async () => {
            mockRepo.find.mockResolvedValue([
                mockAuditEntity({ id: 'pa_1', action: 'created' }),
                mockAuditEntity({ id: 'pa_2', action: 'updated' }),
            ])

            const entries = await service.getAuditLog('pr_123_test')
            expect(entries).toHaveLength(2)
            expect(entries[0].action).toBe('created')
        })

        it('should return empty for prompt with no audit', async () => {
            mockRepo.find.mockResolvedValue([])
            const entries = await service.getAuditLog('pr_123_test')
            expect(entries).toEqual([])
        })
    })
})
