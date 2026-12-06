-- Run BEFORE prisma migrate dev
-- Requires pgvector/pgvector:pg16 Docker image

CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS btree_gin;

SELECT set_limit(0.30);
