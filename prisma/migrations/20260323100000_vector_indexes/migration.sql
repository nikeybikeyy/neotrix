-- Vector similarity search indexes (CONCURRENTLY — no table locks)
-- Run AFTER initial prisma migrate dev

CREATE INDEX IF NOT EXISTS idx_agent_memories_embedding
  ON agent_memories USING ivfflat (embedding vector_cosine_ops)
  WITH (lists = 100);

CREATE INDEX IF NOT EXISTS idx_knowledge_chunks_embedding
  ON knowledge_chunks USING ivfflat (embedding vector_cosine_ops)
  WITH (lists = 100);

-- Full-text fuzzy search with trigrams
CREATE INDEX IF NOT EXISTS idx_agent_memories_content_trgm
  ON agent_memories USING GIN (content gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_ai_agents_name_trgm
  ON ai_agents USING GIN (name gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_ai_agents_role_trgm
  ON ai_agents USING GIN (role gin_trgm_ops);

-- JSONB path queries (CRM record search)
CREATE INDEX IF NOT EXISTS idx_workspace_records_data
  ON workspace_records USING GIN (data jsonb_path_ops);

CREATE INDEX IF NOT EXISTS idx_workspace_records_tags
  ON workspace_records USING GIN (tags);

-- Partial index: only active, non-deleted agents
CREATE INDEX IF NOT EXISTS idx_ai_agents_active
  ON ai_agents ("workspaceId", "lastActiveAt" DESC)
  WHERE status = 'ACTIVE' AND "deletedAt" IS NULL;

-- Messages (critical for chat pagination)
CREATE INDEX IF NOT EXISTS idx_messages_conv_created
  ON messages ("conversationId", "createdAt" DESC)
  WHERE "deletedAt" IS NULL;

-- Workflow runs performance
CREATE INDEX IF NOT EXISTS idx_workflow_runs_agent_status
  ON workflow_runs ("agentId", status, "startedAt" DESC);

-- Usage records for billing dashboard
CREATE INDEX IF NOT EXISTS idx_usage_records_billing
  ON usage_records ("workspaceId", metric, "periodKey", "recordedAt" DESC);

-- Agent tasks for kanban/list views
CREATE INDEX IF NOT EXISTS idx_agent_tasks_board
  ON agent_tasks ("agentId", status, priority, position)
  WHERE status != 'CANCELLED';
