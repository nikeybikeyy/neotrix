import { FastifyBaseLogger } from 'fastify'
import { getPrismaClient, withTenant } from '../../lib/prisma/prisma-service'
import { Prisma, type MemoryType, type MemorySource } from '@prisma/client'

const EMBEDDING_DIMENSION = 1536
const DEFAULT_TOP_K = 5
const IMPORTANCE_DECAY_DAYS = 30

interface OpenAIEmbeddingResponse {
  data?: Array<{ embedding?: number[] }>
}

async function generateEmbedding(text: string, log: FastifyBaseLogger): Promise<number[] | null> {
  const apiKey = process.env.NT_OPENAI_API_KEY || process.env.OPENAI_API_KEY
  if (!apiKey) {
    log.warn('[MemoryService] No OpenAI API key — embedding generation skipped')
    return null
  }

  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 8000)

    const response = await fetch('https://api.openai.com/v1/embeddings', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'text-embedding-3-small',
        input: text.slice(0, 8000),
        dimensions: EMBEDDING_DIMENSION,
      }),
      signal: controller.signal,
    })

    clearTimeout(timeout)

    if (!response.ok) {
      log.error({ status: response.status }, '[MemoryService] Embedding API returned non-200')
      return null
    }

    const data: OpenAIEmbeddingResponse = await response.json()
    return data?.data?.[0]?.embedding ?? null
  } catch (err) {
    log.error({ err }, '[MemoryService] Embedding generation failed')
    return null
  }
}

interface IngestParams {
  agentId: string
  workspaceId: string
  userId?: string
  content: string
  type: 'EPISODIC' | 'SEMANTIC' | 'PROCEDURAL' | 'WORKING' | 'LEARNED'
  source: 'CONVERSATION' | 'TASK' | 'TOOL_RESULT' | 'MANUAL' | 'SYSTEM'
  tags?: string[]
  importanceScore?: number
}

interface MemorySearchResult {
  id: string
  agentId: string
  workspaceId: string
  type: string
  content: string
  importanceScore: number
  source: string
  tags: string[]
  createdAt: Date
  lastAccessed: Date
  accessCount: number
  similarity: number
  weightedScore: number
}

export function memoryService(log: FastifyBaseLogger) {
  const prisma = getPrismaClient()

  return {
    async ingest(params: IngestParams): Promise<string | null> {
      const { agentId, workspaceId, userId, content, type, source, tags, importanceScore } = params

      log.info({ agentId, type, source, contentLen: content.length }, '[MemoryService] Ingesting memory')

      const embedding = await generateEmbedding(content, log)

      try {
        if (embedding) {
          const vectorStr = `[${embedding.join(',')}]`
          const result = await prisma.$queryRaw<{ id: string }[]>`
            INSERT INTO agent_memories 
              ("id", "agentId", "workspaceId", "userId", "type", "content", "embedding", 
               "importanceScore", "source", "tags", "createdAt", "lastAccessed", "accessCount")
            VALUES 
              (gen_random_uuid(), ${agentId}, ${workspaceId}, ${userId}, ${type}::"MemoryType", ${content}, ${vectorStr}::vector, 
               ${importanceScore ?? 0.5}, ${source}::"MemorySource", ${tags ?? []}, NOW(), NOW(), 0)
            RETURNING "id"
          `

          log.info({ memoryId: result?.[0]?.id }, '[MemoryService] Memory stored with embedding')
          return result?.[0]?.id ?? null
        } else {
          const memory = await prisma.agentMemory.create({
            data: {
              agentId,
              workspaceId,
              userId,
              type: type as MemoryType,
              content,
              importanceScore: importanceScore ?? 0.5,
              source: source as MemorySource,
              tags: tags ?? [],
            },
          })
          log.info({ memoryId: memory.id }, '[MemoryService] Memory stored (no embedding)')
          return memory.id
        }
      } catch (err) {
        log.error({ err, agentId }, '[MemoryService] Failed to ingest memory')
        return null
      }
    },

    async recall(params: {
      agentId: string
      workspaceId: string
      query: string
      topK?: number
      typeFilter?: string[]
    }): Promise<MemorySearchResult[]> {
      const { agentId, workspaceId, query, topK = DEFAULT_TOP_K, typeFilter } = params
      const embedding = await generateEmbedding(query, log)

      if (!embedding) {
        log.warn({ agentId }, '[MemoryService] Embedding failed — falling back to recency-based recall')
        const fallback = await prisma.agentMemory.findMany({
          where: {
            agentId,
            ...(typeFilter?.length ? { type: { in: typeFilter as MemoryType[] } } : {}),
          },
          orderBy: [
            { importanceScore: 'desc' },
            { lastAccessed: 'desc' },
          ],
          take: topK,
        })

        return fallback.map((m) => ({
          id: m.id,
          agentId: m.agentId,
          workspaceId: m.workspaceId,
          type: m.type,
          content: m.content,
          importanceScore: m.importanceScore,
          source: m.source,
          tags: m.tags,
          createdAt: m.createdAt,
          lastAccessed: m.lastAccessed,
          accessCount: m.accessCount,
          similarity: 0,
          weightedScore: m.importanceScore,
        }))
      }

      try {
        const vectorStr = `[${embedding.join(',')}]`
        const safeTopK = Math.min(Math.max(1, Number(topK) || DEFAULT_TOP_K), 100)
        
        const typeClause = typeFilter?.length
          ? Prisma.sql`AND "type"::text IN (${Prisma.join(typeFilter)})`
          : Prisma.empty

        const results = await withTenant(workspaceId, async (tx) => {
          return await tx.$queryRaw<Array<{
            id: string; agentId: string; workspaceId: string; type: string
            content: string; importanceScore: number; source: string
            tags: string[]; createdAt: Date; lastAccessed: Date; accessCount: number
            similarity: number
          }>>`
            SELECT 
              "id", "agentId", "workspaceId", "type", "content", 
              "importanceScore", "source", "tags", "createdAt", "lastAccessed", "accessCount",
              1 - ("embedding" <=> ${vectorStr}::vector) AS similarity
            FROM agent_memories
            WHERE "agentId" = ${agentId}
              AND "embedding" IS NOT NULL
              ${typeClause}
            ORDER BY "embedding" <=> ${vectorStr}::vector
            LIMIT ${safeTopK * 2}
          `
        })

        const now = Date.now()
        const scored: MemorySearchResult[] = results.map((r) => {
          const ageDays = (now - new Date(r.createdAt).getTime()) / (1000 * 60 * 60 * 24)
          const recencyBoost = Math.max(0, 1 - (ageDays / IMPORTANCE_DECAY_DAYS))
          const weightedScore = (r.similarity * 0.7) + (r.importanceScore * 0.2) + (recencyBoost * 0.1)
          return { ...r, weightedScore }
        })

        scored.sort((a, b) => b.weightedScore - a.weightedScore)
        const finalResults = scored.slice(0, topK)

        const ids = finalResults.map((r) => r.id)
        if (ids.length > 0) {
          prisma.$executeRaw`
            UPDATE agent_memories 
            SET "lastAccessed" = NOW(), "accessCount" = "accessCount" + 1
            WHERE "id" IN (${Prisma.join(ids)})
          `.catch((err) => log.warn({ err }, '[MemoryService] Access counter bump failed'))
        }

        log.info({ agentId, recalled: finalResults.length, topScore: finalResults[0]?.weightedScore },
          '[MemoryService] Recall complete')

        return finalResults
      } catch (err) {
        log.error({ err, agentId }, '[MemoryService] Vector recall query failed')
        return []
      }
    },

    async buildContextBlock(agentId: string, workspaceId: string, query: string): Promise<string> {
      const memories = await this.recall({ agentId, workspaceId, query, topK: 5 })
      if (memories.length === 0) return ''

      const lines = memories.map((m, i) => {
        const typeLabel = m.type.toLowerCase()
        const score = (m.weightedScore * 100).toFixed(1)
        return `[Memory ${i + 1} | ${typeLabel} | relevance: ${score}%]\n${m.content}`
      })

      return `\n--- AGENT PERSISTENT MEMORY (${memories.length} recalled) ---\n${lines.join('\n\n')}\n--- END MEMORY ---\n`
    },
  }
}
