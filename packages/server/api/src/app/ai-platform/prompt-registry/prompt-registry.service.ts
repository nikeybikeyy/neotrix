import { FastifyBaseLogger } from 'fastify'
import { Repository } from 'typeorm'
import { databaseConnection } from '../../database/database-connection'
import { PromptRegistryEntity } from './prompt-registry.entity'
import type { PromptRegistry as PromptRegistrySchema } from './prompt-registry.entity'
import { PromptVersionEntity } from './prompt-version.entity'
import type { PromptVersion as PromptVersionSchema } from './prompt-version.entity'
import { PromptAuditEntity } from './prompt-audit.entity'
import type { PromptAudit } from './prompt-audit.entity'

export interface PromptVersion {
  id: string
  promptId: string
  version: number
  content: string
  variables: string[]
  template: string
  model: string
  temperature: number
  maxTokens: number
  createdBy: string
  createdAt: Date
  status: 'active' | 'archived' | 'rolled_back'
}

export interface Prompt {
  id: string
  key: string
  name: string
  description: string
  workspaceId: string
  currentVersion: number
  versions: PromptVersion[]
  tags: string[]
  createdAt: Date
  updatedAt: Date
}

export interface PromptAuditEntry {
  id: string
  promptId: string
  version: number
  action: 'created' | 'updated' | 'activated' | 'rolled_back' | 'archived'
  performedBy: string
  previousContent?: string
  newContent?: string
  reason?: string
  timestamp: Date
}

export class PromptRegistryService {
  private log: FastifyBaseLogger

  constructor(log: FastifyBaseLogger) {
    this.log = log
  }

  private get promptRepo(): Repository<PromptRegistrySchema> {
    return databaseConnection().getRepository(PromptRegistryEntity)
  }

  private get versionRepo(): Repository<PromptVersionSchema> {
    return databaseConnection().getRepository(PromptVersionEntity)
  }

  private get auditRepo(): Repository<PromptAudit> {
    return databaseConnection().getRepository(PromptAuditEntity)
  }

  private toVersion(entity: PromptVersionSchema, currentVersionNum: number): PromptVersion {
    let extra: Record<string, unknown> = {}
    try {
      extra = JSON.parse(entity.changeDescription ?? '{}')
    } catch {}
    let status: PromptVersion['status'] = 'archived'
    if (entity.versionNum === currentVersionNum) status = 'active'
    if ((extra.status as string) === 'rolled_back' && entity.versionNum !== currentVersionNum) status = 'rolled_back'
    return {
      id: entity.id,
      promptId: entity.promptId,
      version: entity.versionNum,
      content: entity.content,
      variables: (extra.variables ?? []) as string[],
      template: (extra.template ?? '') as string,
      model: (extra.model ?? '') as string,
      temperature: (extra.temperature ?? 0.7) as number,
      maxTokens: (extra.maxTokens ?? 2048) as number,
      createdBy: entity.createdBy,
      createdAt: entity.createdAt,
      status,
    }
  }

  private async toPrompt(entity: PromptRegistrySchema): Promise<Prompt> {
    const versionEntities = await this.versionRepo.find({
      where: { promptId: entity.id },
      order: { versionNum: 'ASC' },
    })
    return {
      id: entity.id,
      key: ((entity.metadata as Record<string, unknown>)?.key as string) ?? '',
      name: entity.name,
      description: entity.description ?? '',
      workspaceId: entity.workspaceId,
      currentVersion: entity.version,
      versions: versionEntities.map(ve => this.toVersion(ve, entity.version)),
      tags: entity.tags ?? [],
      createdAt: (entity as unknown as { created: Date }).created,
      updatedAt: (entity as unknown as { updated: Date }).updated,
    }
  }

  private toAuditEntry(entity: PromptAudit): PromptAuditEntry {
    return {
      id: entity.id,
      promptId: entity.promptId,
      version: entity.versionNum,
      action: entity.action as PromptAuditEntry['action'],
      performedBy: entity.performedBy,
      previousContent: entity.previousContent ?? undefined,
      newContent: entity.newContent ?? undefined,
      reason: ((entity.metadata as Record<string, unknown>)?.reason as string) ?? undefined,
      timestamp: entity.createdAt,
    }
  }

  async createPrompt(params: {
    key: string
    name: string
    description: string
    workspaceId: string
    content: string
    variables: string[]
    template: string
    model: string
    temperature?: number
    maxTokens?: number
    tags?: string[]
    createdBy: string
  }): Promise<Prompt> {
    const existing = await this.findByKey(params.key, params.workspaceId)
    if (existing) {
      throw new Error(`Prompt with key '${params.key}' already exists in this workspace`)
    }

    const promptId = `pr_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
    const versionId = `pv_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
    const auditId = `pa_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
    const now = new Date()

    await this.promptRepo.manager.transaction(async (manager) => {
      const pRepo = manager.getRepository(PromptRegistryEntity)
      const vRepo = manager.getRepository(PromptVersionEntity)
      const aRepo = manager.getRepository(PromptAuditEntity)

      await pRepo.save({
        id: promptId,
        name: params.name,
        description: params.description,
        content: params.content,
        version: 1,
        isActive: true,
        tags: params.tags ?? [],
        metadata: { key: params.key },
        workspaceId: params.workspaceId,
        createdBy: params.createdBy,
      })

      await vRepo.save({
        id: versionId,
        promptId,
        versionNum: 1,
        content: params.content,
        changeDescription: JSON.stringify({
          variables: params.variables,
          template: params.template,
          model: params.model,
          temperature: params.temperature ?? 0.7,
          maxTokens: params.maxTokens ?? 2048,
          status: 'active',
        }),
        createdBy: params.createdBy,
        createdAt: now,
      })

      await aRepo.save({
        id: auditId,
        promptId,
        action: 'created',
        versionNum: 1,
        performedBy: params.createdBy,
        metadata: {},
        createdAt: now,
      })
    })

    this.log.info({ promptId, key: params.key }, '[PromptRegistry] Prompt created')
    return (await this.findById(promptId))!
  }

  async createVersion(params: {
    promptId: string
    content: string
    variables: string[]
    template: string
    model: string
    temperature?: number
    maxTokens?: number
    createdBy: string
    reason?: string
  }): Promise<Prompt> {
    const promptEntity = await this.promptRepo.findOneBy({ id: params.promptId })
    if (!promptEntity) throw new Error(`Prompt '${params.promptId}' not found`)

    const activeVersionEntity = await this.versionRepo.findOneBy({
      promptId: params.promptId,
      versionNum: promptEntity.version,
    })
    const previousContent = activeVersionEntity?.content
    const newVersionNum = promptEntity.version + 1
    const versionId = `pv_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
    const auditId = `pa_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
    const now = new Date()

    await this.promptRepo.manager.transaction(async (manager) => {
      const pRepo = manager.getRepository(PromptRegistryEntity)
      const vRepo = manager.getRepository(PromptVersionEntity)
      const aRepo = manager.getRepository(PromptAuditEntity)

      await pRepo.update(params.promptId, {
        content: params.content,
        version: newVersionNum,
      })

      await vRepo.save({
        id: versionId,
        promptId: params.promptId,
        versionNum: newVersionNum,
        content: params.content,
        changeDescription: JSON.stringify({
          variables: params.variables,
          template: params.template,
          model: params.model,
          temperature: params.temperature ?? 0.7,
          maxTokens: params.maxTokens ?? 2048,
          status: 'active',
        }),
        createdBy: params.createdBy,
        createdAt: now,
      })

      await aRepo.save({
        id: auditId,
        promptId: params.promptId,
        action: 'updated',
        versionNum: newVersionNum,
        previousContent: previousContent ?? null,
        newContent: params.content,
        performedBy: params.createdBy,
        metadata: params.reason ? { reason: params.reason } : {},
        createdAt: now,
      })
    })

    this.log.info({ promptId: params.promptId, version: newVersionNum }, '[PromptRegistry] Version created')
    return (await this.findById(params.promptId))!
  }

  async rollback(params: {
    promptId: string
    targetVersion: number
    performedBy: string
    reason?: string
  }): Promise<Prompt> {
    const promptEntity = await this.promptRepo.findOneBy({ id: params.promptId })
    if (!promptEntity) throw new Error(`Prompt '${params.promptId}' not found`)

    const targetVersionEntity = await this.versionRepo.findOneBy({
      promptId: params.promptId,
      versionNum: params.targetVersion,
    })
    if (!targetVersionEntity) throw new Error(`Version ${params.targetVersion} not found`)

    const previousActiveEntity = await this.versionRepo.findOneBy({
      promptId: params.promptId,
      versionNum: promptEntity.version,
    })
    const auditId = `pa_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
    const now = new Date()

    await this.promptRepo.manager.transaction(async (manager) => {
      const pRepo = manager.getRepository(PromptRegistryEntity)
      const vRepo = manager.getRepository(PromptVersionEntity)
      const aRepo = manager.getRepository(PromptAuditEntity)

      if (previousActiveEntity) {
        const prevExtra: Record<string, unknown> = JSON.parse(previousActiveEntity.changeDescription ?? '{}')
        prevExtra.status = 'rolled_back'
        await vRepo.update(previousActiveEntity.id, {
          changeDescription: JSON.stringify(prevExtra),
        })
      }

      const targetExtra: Record<string, unknown> = JSON.parse(targetVersionEntity.changeDescription ?? '{}')
      targetExtra.status = 'active'
      await vRepo.update(targetVersionEntity.id, {
        changeDescription: JSON.stringify(targetExtra),
      })

      await pRepo.update(params.promptId, {
        version: params.targetVersion,
        content: targetVersionEntity.content,
      })

      await aRepo.save({
        id: auditId,
        promptId: params.promptId,
        action: 'rolled_back',
        versionNum: params.targetVersion,
        previousContent: previousActiveEntity?.content ?? null,
        newContent: targetVersionEntity.content,
        performedBy: params.performedBy,
        metadata: params.reason ? { reason: params.reason } : {},
        createdAt: now,
      })
    })

    this.log.info({ promptId: params.promptId, targetVersion: params.targetVersion }, '[PromptRegistry] Rolled back')
    return (await this.findById(params.promptId))!
  }

  async getVersion(promptId: string, version?: number): Promise<PromptVersion | null> {
    const promptEntity = await this.promptRepo.findOneBy({ id: promptId })
    if (!promptEntity) return null

    if (version) {
      const ve = await this.versionRepo.findOneBy({ promptId, versionNum: version })
      return ve ? this.toVersion(ve, promptEntity.version) : null
    }

    const ve = await this.versionRepo.findOneBy({ promptId, versionNum: promptEntity.version })
    return ve ? this.toVersion(ve, promptEntity.version) : null
  }

  async listVersions(promptId: string): Promise<PromptVersion[]> {
    const promptEntity = await this.promptRepo.findOneBy({ id: promptId })
    if (!promptEntity) return []
    const entities = await this.versionRepo.find({
      where: { promptId },
      order: { versionNum: 'ASC' },
    })
    return entities.map(ve => this.toVersion(ve, promptEntity.version))
  }

  async getAuditLog(promptId: string): Promise<PromptAuditEntry[]> {
    const entities = await this.auditRepo.find({
      where: { promptId },
      order: { createdAt: 'DESC' },
    })
    return entities.map(e => this.toAuditEntry(e))
  }

  async listPrompts(workspaceId: string, tags?: string[]): Promise<Prompt[]> {
    const entities = await this.promptRepo.find({ where: { workspaceId } })
    const filtered = tags && tags.length > 0
      ? entities.filter(e => tags.some(t => (e.tags ?? []).includes(t)))
      : entities
    const result = await Promise.all(filtered.map(e => this.toPrompt(e)))
    return result.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
  }

  async findById(id: string): Promise<Prompt | null> {
    const entity = await this.promptRepo.findOneBy({ id })
    return entity ? this.toPrompt(entity) : null
  }

  async findByKey(key: string, workspaceId: string): Promise<Prompt | null> {
    const entities = await this.promptRepo.find({ where: { workspaceId } })
    const match = entities.find(e => ((e.metadata as Record<string, unknown>)?.key as string) === key)
    return match ? this.toPrompt(match) : null
  }
}

export const promptRegistryService = (log: FastifyBaseLogger) => new PromptRegistryService(log)
