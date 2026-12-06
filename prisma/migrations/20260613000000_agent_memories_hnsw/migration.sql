-- Create an HNSW index on the embedding column for extremely fast similarity search on agent_memories
CREATE INDEX IF NOT EXISTS agent_memories_embedding_idx 
ON "agent_memories" 
USING hnsw (embedding vector_cosine_ops)
WITH (m = 16, ef_construction = 64);
