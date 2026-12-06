-- Add the pgvector extension if it doesn't exist
CREATE EXTENSION IF NOT EXISTS vector;

-- Create an HNSW index on the embedding column for extremely fast similarity search
CREATE INDEX IF NOT EXISTS knowledge_chunks_embedding_idx 
ON "KnowledgeChunk" 
USING hnsw (embedding vector_cosine_ops);
