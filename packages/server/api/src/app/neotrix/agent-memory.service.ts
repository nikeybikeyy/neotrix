/**
 * â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
 * ðŸ§  PHASE 6: ELITE AGENT MEMORY SERVICE
 * â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
 * 
 * Production-grade persistent agent memory powered by PgVector.
 * Implements a hybrid retrieval strategy combining:
 *   1. Cosine similarity on vector embeddings (semantic recall)
 *   2. Importance score weighting (recency + relevance decay)
 *   3. Type-based filtering (EPISODIC / SEMANTIC / PROCEDURAL)
 * 
 * Architecture mirrors enterprise RAG pipelines (Pinecone/Weaviate)
 * but runs natively on Postgres â€” zero external vector DB dependency.
 */

import { FastifyBaseLogger } from 'fastify';
import { getPrismaClient, withTenant } from '../lib/prisma/prisma-service';
import { Prisma, type MemoryType } from '@prisma/client';

const EMBEDDING_DIMENSION = 1536;
const DEFAULT_TOP_K = 5;
const IMPORTANCE_DECAY_DAYS = 30;

interface MemoryEntry {
  id: string;
  agentId: string;
  workspaceId: string;
  type: string;
  content: string;
  importanceScore: number;
  source: string;
  tags: string[];
  createdAt: Date;
  lastAccessed: Date;
  accessCount: number;
}

interface MemorySearchResult extends MemoryEntry {
  similarity: number;
  weightedScore: number;
}

/**
 * Generate a text embedding via OpenAI's embedding API.
 * Uses `text-embedding-3-small` for cost efficiency at 1536 dims.
 * Falls back gracefully if the API is unreachable.
 */
async function generateEmbedding(text: string, log: FastifyBaseLogger): Promise<number[] | null> {
  const apiKey = process.env.NT_OPENAI_API_KEY || process.env.OPENAI_API_KEY;
  if (!apiKey) {
    log.warn('[AgentMemory] No OpenAI API key â€” embedding generation skipped');
    return null;
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000); // 8s hard timeout

    const response = await fetch('https://api.openai.com/v1/embeddings', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'text-embedding-3-small',
        input: text.slice(0, 8000), // Token safety cap
        dimensions: EMBEDDING_DIMENSION,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!response.ok) {
      log.error({ status: response.status }, '[AgentMemory] Embedding API returned non-200');
      return null;
    }

    const data: { data?: Array<{ embedding?: number[] }> } = await response.json();
    return data?.data?.[0]?.embedding ?? null;
  } catch (err) {
    log.error({ err }, '[AgentMemory] Embedding generation failed');
    return null;
  }
}

export const agentMemoryService = (log: FastifyBaseLogger) => {
  return {
    /**
     * Store a new memory with vector embedding.
     * Fires asynchronously â€” never blocks the chat response path.
     */
    async ingest(params: {
      agentId: string;
      workspaceId: string;
      userId?: string;
      content: string;
      type: 'EPISODIC' | 'SEMANTIC' | 'PROCEDURAL' | 'WORKING' | 'LEARNED';
      source: 'CONVERSATION' | 'TASK' | 'TOOL_RESULT' | 'MANUAL' | 'SYSTEM';
      tags?: string[];
      importanceScore?: number;
    }): Promise<string | null> {
      const { agentId, workspaceId, userId, content, type, source, tags, importanceScore } = params;

      log.info({ agentId, type, source, contentLen: content.length }, '[AgentMemory] Ingesting memory');

      const embedding = await generateEmbedding(content, log);

      try {
        if (embedding) {
          // Use raw SQL for pgvector insertion — Prisma doesn't natively support vector types
          const vectorStr = `[${embedding.join(',')}]`;
          const result = await withTenant(workspaceId, async (tx) => {
            return await tx.$queryRaw<{ id: string }[]>`
              INSERT INTO agent_memories 
                ("id", "agentId", "workspaceId", "userId", "type", "content", "embedding", 
                 "importanceScore", "source", "tags", "createdAt", "lastAccessed", "accessCount")
              VALUES 
                (gen_random_uuid(), ${agentId}, ${workspaceId}, ${userId}, ${type}::"MemoryType", ${content}, ${vectorStr}::vector, 
                 ${importanceScore ?? 0.5}, ${source}::"MemorySource", ${tags ?? []}, NOW(), NOW(), 0)
              RETURNING "id"
            `;
          });

          log.info({ memoryId: result?.[0]?.id }, '[AgentMemory] Memory stored with embedding');
          return result?.[0]?.id ?? null;
        } else {
          // Fallback: store without embedding (still searchable by text/tags)
          const memory = await getPrismaClient().agentMemory.create({
            data: {
              agentId,
              workspaceId,
              userId,
              type,
              content,
              importanceScore: importanceScore ?? 0.5,
              source,
              tags: tags ?? [],
            }
          });
          log.info({ memoryId: memory.id }, '[AgentMemory] Memory stored (no embedding)');
          return memory.id;
        }
      } catch (err) {
        log.error({ err, agentId }, '[AgentMemory] Failed to ingest memory');
        return null;
      }
    },

    /**
     * Retrieve the top-K most relevant memories for a given query.
     * Uses a hybrid scoring formula:
     *   weightedScore = (cosineSimilarity * 0.7) + (importanceScore * 0.2) + (recencyBoost * 0.1)
     */
    async recall(params: {
      agentId: string;
      workspaceId: string;
      query: string;
      topK?: number;
      typeFilter?: string[];
    }): Promise<MemorySearchResult[]> {
      const { agentId, workspaceId, query, topK = DEFAULT_TOP_K, typeFilter } = params;

      const embedding = await generateEmbedding(query, log);

      if (!embedding) {
        // Fallback: return most recent important memories if embedding fails
        log.warn({ agentId }, '[AgentMemory] Embedding failed â€” falling back to recency-based recall');
        const fallback = await getPrismaClient().agentMemory.findMany({
          where: {
            agentId,
            ...(typeFilter?.length ? { type: { in: typeFilter as MemoryType[] } } : {}),
          },
          orderBy: [
            { importanceScore: 'desc' },
            { lastAccessed: 'desc' },
          ],
          take: topK,
        });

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
        }));
      }

      try {
        const vectorStr = `[${embedding.join(',')}]`;
        const safeTopK = Math.min(Math.max(1, Number(topK) || DEFAULT_TOP_K), 100);
        
        // Type filter clause
        const typeClause = typeFilter?.length
          ? Prisma.sql`AND "type"::text IN (${Prisma.join(typeFilter)})`
          : Prisma.empty;

        // Elite hybrid retrieval: cosine similarity + importance + recency decay
        const results = await withTenant(workspaceId, async (tx) => {
          return await tx.$queryRaw<Array<MemoryEntry & { similarity: number }>>`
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
          `;
        });

        // Apply elite hybrid scoring
        const now = Date.now();
        const scored: MemorySearchResult[] = results.map((r) => {
          const ageDays = (now - new Date(r.createdAt).getTime()) / (1000 * 60 * 60 * 24);
          const recencyBoost = Math.max(0, 1 - (ageDays / IMPORTANCE_DECAY_DAYS));
          const weightedScore = (r.similarity * 0.7) + (r.importanceScore * 0.2) + (recencyBoost * 0.1);
          return { ...r, weightedScore };
        });

        // Sort by weighted score, take final topK
        scored.sort((a, b) => b.weightedScore - a.weightedScore);
        const finalResults = scored.slice(0, topK);

        // Async: bump access counters (fire and forget)
        const ids = finalResults.map((r) => r.id);
        if (ids.length > 0) {
          withTenant(workspaceId, async (tx) => {
            return await tx.$executeRaw`
              UPDATE agent_memories 
              SET "lastAccessed" = NOW(), "accessCount" = "accessCount" + 1
              WHERE "id" IN (${Prisma.join(ids)})
            `;
          }).catch((err) => log.warn({ err }, '[AgentMemory] Access counter bump failed'));
        }

        log.info({ agentId, recalled: finalResults.length, topScore: finalResults[0]?.weightedScore },
          '[AgentMemory] Recall complete');

        return finalResults;
      } catch (err) {
        log.error({ err, agentId }, '[AgentMemory] Vector recall query failed');
        return [];
      }
    },

    /**
     * Format recalled memories into a context string for LLM injection.
     * This gets prepended to the system prompt before BullMQ execution.
     */
    async buildContextBlock(agentId: string, workspaceId: string, query: string): Promise<string> {
      const memories = await this.recall({ agentId, workspaceId, query, topK: 5 });

      if (memories.length === 0) return '';

      const lines = memories.map((m, i) => {
        const typeLabel = m.type.toLowerCase();
        const score = (m.weightedScore * 100).toFixed(1);
        return `[Memory ${i + 1} | ${typeLabel} | relevance: ${score}%]\n${m.content}`;
      });

      return `\n--- AGENT PERSISTENT MEMORY (${memories.length} recalled) ---\n${lines.join('\n\n')}\n--- END MEMORY ---\n`;
    },
  };
};
