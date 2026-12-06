import { prisma } from './prisma'
import crypto from 'crypto'

/**
 * pgvector.ts — ONLY file allowed to write vectors to the database.
 * All other code must import from here.
 * Uses tagged template literals ($executeRaw / $queryRaw) for type-safe raw SQL.
 * Never use $queryRawUnsafe with dynamic values — that is SQL injection risk.
 */

// ── Vector literal formatter ─────────────────────────────────────────────
// Converts number[] → PostgreSQL vector literal "[0.12345678,-0.23456789,...]"
export function toVectorLiteral(embedding: number[]): string {
  if (!Array.isArray(embedding)) {
    throw new Error('Embedding must be an array')
  }
  if (embedding.length !== 1536) {
    throw new Error(
      `Invalid embedding dimensions: ${embedding.length} (expected 1536). ` +
      'Ensure you are using text-embedding-3-small via OpenRouter.',
    )
  }
  return `[${embedding.map(n => n.toFixed(8)).join(',')}]`
}

// ── Insert a memory with its embedding ─────────────────────────────────
export interface InsertMemoryParams {
  id?: string               // auto-generated if not provided
  agentId: string
  workspaceId: string
  userId: string | null     // null = workspace-shared memory
  type: string              // MemoryType enum value
  content: string
  embedding: number[]       // MUST be 1536 dimensions
  importanceScore: number   // 0.0 to 1.0
  source: string            // MemorySource enum value
  tags: string[]
  expiresAt?: Date | null
}

export async function insertMemoryWithVector(params: InsertMemoryParams): Promise<string> {
  const id = params.id ?? crypto.randomUUID()
  const vec = toVectorLiteral(params.embedding)

  await prisma.$executeRaw`
    INSERT INTO agent_memories (
      id, agent_id, workspace_id, user_id, type, content,
      embedding, importance_score, source, tags,
      created_at, last_accessed, access_count, expires_at
    ) VALUES (
      ${id}::uuid,
      ${params.agentId}::uuid,
      ${params.workspaceId}::uuid,
      ${params.userId ? params.userId + '::uuid' : null},
      ${params.type}::"MemoryType",
      ${params.content},
      ${vec}::vector,
      ${params.importanceScore},
      ${params.source}::"MemorySource",
      ${params.tags},
      NOW(), NOW(), 0,
      ${params.expiresAt ?? null}
    )
  `

  return id
}

// ── Near-duplicate check ────────────────────────────────────────────────
// Returns the most similar existing memory for deduplication.
// Caller should check if sim > 0.92 before deciding to insert or update.

export interface MemoryDupCheck {
  id: string
  importance_score: number
  similarity: number
}

export async function findSimilarMemory(
  agentId: string,
  queryVector: number[],
  threshold = 0.92,
): Promise<MemoryDupCheck | null> {
  const vec = toVectorLiteral(queryVector)

  const rows = await prisma.$queryRaw<MemoryDupCheck[]>`
    SELECT
      id,
      importance_score,
      1 - (embedding <=> ${vec}::vector) AS similarity
    FROM agent_memories
    WHERE agent_id = ${agentId}::uuid
      AND expires_at IS NULL
      AND embedding IS NOT NULL
    ORDER BY embedding <=> ${vec}::vector
    LIMIT 1
  `

  if (rows.length === 0) return null
  const row = rows[0]
  if (Number(row.similarity) < threshold) return null
  return {
    ...row,
    similarity: Number(row.similarity),
    importance_score: Number(row.importance_score),
  }
}

// ── Memory cosine similarity search ─────────────────────────────────────

export interface MemorySearchResult {
  id: string
  content: string
  type: string
  importance_score: number
  source: string
  created_at: Date
  last_accessed: Date
  access_count: number
  similarity: number
}

export async function searchMemoriesByVector(params: {
  agentId: string
  userId: string
  queryVector: number[]
  limit: number
}): Promise<MemorySearchResult[]> {
  const vec = toVectorLiteral(params.queryVector)

  const rows = await prisma.$queryRaw<any[]>`
    SELECT
      id,
      content,
      type,
      importance_score,
      source,
      created_at,
      last_accessed,
      access_count,
      1 - (embedding <=> ${vec}::vector) AS similarity
    FROM agent_memories
    WHERE agent_id = ${params.agentId}::uuid
      AND (user_id = ${params.userId}::uuid OR user_id IS NULL)
      AND expires_at IS NULL
      AND embedding IS NOT NULL
      AND importance_score > 0.1
    ORDER BY embedding <=> ${vec}::vector
    LIMIT ${params.limit * 2}
  `

  return rows.map((r: any) => ({
    ...r,
    importance_score: Number(r.importance_score),
    similarity: Number(r.similarity),
  }))
}

// ── Knowledge chunk insert ──────────────────────────────────────────────

export interface InsertChunkParams {
  id?: string
  itemId: string
  agentId: string
  workspaceId: string
  chunkIndex: number
  content: string
  embedding: number[]
  tokenCount: number
}

export async function insertChunkWithVector(params: InsertChunkParams): Promise<void> {
  const id = params.id ?? crypto.randomUUID()
  const vec = toVectorLiteral(params.embedding)

  await prisma.$executeRaw`
    INSERT INTO knowledge_chunks (
      id, item_id, agent_id, workspace_id,
      chunk_index, content, embedding, token_count, created_at
    ) VALUES (
      ${id}::uuid,
      ${params.itemId}::uuid,
      ${params.agentId}::uuid,
      ${params.workspaceId}::uuid,
      ${params.chunkIndex},
      ${params.content},
      ${vec}::vector,
      ${params.tokenCount},
      NOW()
    )
  `
}

// ── Knowledge chunk cosine similarity search ─────────────────────────────

export interface ChunkSearchResult {
  content: string
  item_id: string
  similarity: number
}

export async function searchChunksByVector(params: {
  agentId: string
  queryVector: number[]
  limit: number
}): Promise<ChunkSearchResult[]> {
  const vec = toVectorLiteral(params.queryVector)

  const rows = await prisma.$queryRaw<any[]>`
    SELECT
      content,
      item_id,
      1 - (embedding <=> ${vec}::vector) AS similarity
    FROM knowledge_chunks
    WHERE agent_id = ${params.agentId}::uuid
      AND embedding IS NOT NULL
    ORDER BY embedding <=> ${vec}::vector
    LIMIT ${params.limit * 2}
  `

  return rows.map((r: any) => ({
    ...r,
    similarity: Number(r.similarity),
  }))
}
