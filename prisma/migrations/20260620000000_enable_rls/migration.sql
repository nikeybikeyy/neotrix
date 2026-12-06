-- Enable Row Level Security (RLS) on core multi-tenant tables
ALTER TABLE "ai_agents" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "agent_memories" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "conversations" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "agent_tasks" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "workflow_runs" ENABLE ROW LEVEL SECURITY;

-- Create policies for ai_agents
CREATE POLICY "tenant_isolation_ai_agents" ON "ai_agents"
FOR ALL USING (
  "workspaceId"::text = current_setting('app.current_tenant_id', true)
);

-- Create policies for agent_memories
CREATE POLICY "tenant_isolation_agent_memories" ON "agent_memories"
FOR ALL USING (
  "workspaceId"::text = current_setting('app.current_tenant_id', true)
);

-- Create policies for conversations
CREATE POLICY "tenant_isolation_conversations" ON "conversations"
FOR ALL USING (
  "workspaceId"::text = current_setting('app.current_tenant_id', true)
);

-- Create policies for agent_tasks
CREATE POLICY "tenant_isolation_agent_tasks" ON "agent_tasks"
FOR ALL USING (
  "workspaceId"::text = current_setting('app.current_tenant_id', true)
);

-- Create policies for workflow_runs
CREATE POLICY "tenant_isolation_workflow_runs" ON "workflow_runs"
FOR ALL USING (
  "workspaceId"::text = current_setting('app.current_tenant_id', true)
);

-- Ensure default postgres user is NOT bypassing RLS.
-- Prisma uses 'postgres' by default which is superuser. To actually enforce RLS
-- for the superuser in this database, we must explicitly FORCE ROW LEVEL SECURITY.
ALTER TABLE "ai_agents" FORCE ROW LEVEL SECURITY;
ALTER TABLE "agent_memories" FORCE ROW LEVEL SECURITY;
ALTER TABLE "conversations" FORCE ROW LEVEL SECURITY;
ALTER TABLE "agent_tasks" FORCE ROW LEVEL SECURITY;
ALTER TABLE "workflow_runs" FORCE ROW LEVEL SECURITY;
