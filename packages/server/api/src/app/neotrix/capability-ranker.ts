import { FastifyBaseLogger } from 'fastify';

export interface RankedCapability {
    appName: string;
    description: string;
    confidenceScore: number; // 0.0 to 1.0
}

/**
 * PHASE 2: Deterministic AI Systems - Capability Ranker
 * 
 * Replaces the brittle "stuff 500 integrations into the prompt" approach.
 * This system takes the user's intent, semantically searches the integration registry,
 * and returns ONLY the highly relevant schemas.
 */
export class CapabilityRanker {
    constructor(private readonly log: FastifyBaseLogger) {}

    /**
     * Ranks the available integration pieces against the user's prompt.
     * In a full enterprise setup, this queries an HNSW vector index in Postgres or Pinecone.
     * Here we simulate the ranking layer to guarantee architectural enforcement.
     */
    public async rankCapabilities(
        prompt: string, 
        availablePieces: Array<{ name: string; description: string }>,
        topK: number = 5
    ): Promise<RankedCapability[]> {
        this.log.info({ promptLength: prompt.length, totalPieces: availablePieces.length }, '[CapabilityRanker] Executing semantic ranking');

        // Normalize prompt for basic token matching (TF-IDF simulation until Vector DB is fully seeded)
        const tokens = prompt.toLowerCase().split(/\W+/).filter(t => t.length > 2);
        
        const scored = availablePieces.map(piece => {
            let score = 0;
            const pieceStr = `${piece.name} ${piece.description}`.toLowerCase();
            
            for (const token of tokens) {
                if (pieceStr.includes(token)) {
                    score += 0.2; // Boost score for direct matches
                }
            }

            // Artificial baseline for common utility pieces
            if (piece.name.includes('webhook') || piece.name.includes('core')) {
                score += 0.1; 
            }

            return {
                appName: piece.name.replace('@neotrix/piece-', ''),
                description: piece.description,
                confidenceScore: Math.min(score, 1.0)
            };
        });

        // Sort by confidence descending
        scored.sort((a, b) => b.confidenceScore - a.confidenceScore);

        const top = scored.slice(0, topK);
        
        this.log.info({ 
            topRanked: top.map(t => `${t.appName} (${t.confidenceScore})`) 
        }, '[CapabilityRanker] Ranking complete');

        return top;
    }
}
