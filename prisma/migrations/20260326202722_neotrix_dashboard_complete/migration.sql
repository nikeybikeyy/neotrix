-- DropIndex
DROP INDEX "idx_agent_memories_content_trgm";

-- DropIndex
DROP INDEX "idx_agent_memories_embedding";

-- DropIndex
DROP INDEX "idx_ai_agents_name_trgm";

-- DropIndex
DROP INDEX "idx_ai_agents_role_trgm";

-- DropIndex
DROP INDEX "idx_knowledge_chunks_embedding";

-- DropIndex
DROP INDEX "idx_usage_records_billing";

-- DropIndex
DROP INDEX "idx_workflow_runs_agent_status";

-- DropIndex
DROP INDEX "idx_workspace_records_data";

-- DropIndex
DROP INDEX "idx_workspace_records_tags";

-- AlterTable
ALTER TABLE "agent_tasks" ADD COLUMN     "inputData" JSONB,
ADD COLUMN     "linkedRunId" UUID,
ADD COLUMN     "outputData" JSONB;

-- AlterTable
ALTER TABLE "ai_agents" ADD COLUMN     "compiledFlowHash" VARCHAR(255),
ADD COLUMN     "compiledFlowVersionId" UUID,
ADD COLUMN     "triggers" JSONB NOT NULL DEFAULT '[]';

-- CreateTable
CREATE TABLE "agent_versions" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "agentId" UUID NOT NULL,
    "versionNum" INTEGER NOT NULL,
    "source" VARCHAR(10) NOT NULL,
    "patch" JSONB NOT NULL,
    "snapshot" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "agent_versions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "agent_runs" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "agentId" UUID NOT NULL,
    "compiledFlowVersionId" UUID NOT NULL,
    "jobId" VARCHAR(100),
    "status" VARCHAR(50) NOT NULL,
    "input" JSONB NOT NULL DEFAULT '{}',
    "contextStr" TEXT NOT NULL,
    "dagSnapshot" JSONB NOT NULL DEFAULT '{}',
    "logs" JSONB NOT NULL DEFAULT '[]',
    "metrics" JSONB NOT NULL DEFAULT '{}',
    "currentNodeId" VARCHAR(100),
    "completedNodes" JSONB NOT NULL DEFAULT '[]',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "agent_runs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "agent_dashboard_panels" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "agentId" UUID NOT NULL,
    "panelType" VARCHAR(60) NOT NULL,
    "position" INTEGER NOT NULL,
    "colSpan" INTEGER NOT NULL DEFAULT 1,
    "rowSpan" INTEGER NOT NULL DEFAULT 1,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "config" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "agent_dashboard_panels_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "crm_contacts" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "agentId" UUID NOT NULL,
    "workspaceId" UUID NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "email" VARCHAR(200),
    "phone" VARCHAR(50),
    "company" VARCHAR(200),
    "status" VARCHAR(30) NOT NULL DEFAULT 'lead',
    "source" VARCHAR(50),
    "notes" TEXT,
    "lastContact" TIMESTAMP(3),
    "data" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "crm_contacts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "crm_deals" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "agentId" UUID NOT NULL,
    "workspaceId" UUID NOT NULL,
    "contactId" UUID,
    "title" VARCHAR(300) NOT NULL,
    "value" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "currency" VARCHAR(3) NOT NULL DEFAULT 'USD',
    "stage" VARCHAR(50) NOT NULL DEFAULT 'new',
    "probability" INTEGER NOT NULL DEFAULT 0,
    "expectedClose" TIMESTAMP(3),
    "closedAt" TIMESTAMP(3),
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "crm_deals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "crm_activities" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "agentId" UUID NOT NULL,
    "contactId" UUID,
    "dealId" UUID,
    "type" VARCHAR(30) NOT NULL,
    "description" TEXT NOT NULL,
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "isImportant" BOOLEAN NOT NULL DEFAULT false,
    "needsClientReply" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "crm_activities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "daily_briefs" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "agentId" UUID NOT NULL,
    "workspaceId" UUID NOT NULL,
    "date" DATE NOT NULL,
    "brief" TEXT NOT NULL,
    "stats" JSONB NOT NULL DEFAULT '{}',
    "deliveredAt" TIMESTAMP(3),
    "conversationId" UUID,

    CONSTRAINT "daily_briefs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "agent_versions_agentId_versionNum_idx" ON "agent_versions"("agentId", "versionNum");

-- CreateIndex
CREATE INDEX "agent_runs_agentId_status_idx" ON "agent_runs"("agentId", "status");

-- CreateIndex
CREATE INDEX "agent_dashboard_panels_agentId_enabled_idx" ON "agent_dashboard_panels"("agentId", "enabled");

-- CreateIndex
CREATE UNIQUE INDEX "agent_dashboard_panels_agentId_panelType_key" ON "agent_dashboard_panels"("agentId", "panelType");

-- CreateIndex
CREATE INDEX "crm_contacts_agentId_status_idx" ON "crm_contacts"("agentId", "status");

-- CreateIndex
CREATE INDEX "crm_contacts_workspaceId_createdAt_idx" ON "crm_contacts"("workspaceId", "createdAt");

-- CreateIndex
CREATE INDEX "crm_deals_agentId_stage_idx" ON "crm_deals"("agentId", "stage");

-- CreateIndex
CREATE INDEX "crm_deals_workspaceId_closedAt_idx" ON "crm_deals"("workspaceId", "closedAt");

-- CreateIndex
CREATE INDEX "crm_activities_agentId_createdAt_idx" ON "crm_activities"("agentId", "createdAt");

-- CreateIndex
CREATE INDEX "crm_activities_agentId_needsClientReply_idx" ON "crm_activities"("agentId", "needsClientReply");

-- CreateIndex
CREATE INDEX "crm_activities_agentId_isImportant_idx" ON "crm_activities"("agentId", "isImportant");

-- CreateIndex
CREATE INDEX "daily_briefs_agentId_date_idx" ON "daily_briefs"("agentId", "date");

-- CreateIndex
CREATE UNIQUE INDEX "daily_briefs_agentId_date_key" ON "daily_briefs"("agentId", "date");

-- AddForeignKey
ALTER TABLE "agent_versions" ADD CONSTRAINT "agent_versions_agentId_fkey" FOREIGN KEY ("agentId") REFERENCES "ai_agents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "agent_runs" ADD CONSTRAINT "agent_runs_agentId_fkey" FOREIGN KEY ("agentId") REFERENCES "ai_agents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "agent_dashboard_panels" ADD CONSTRAINT "agent_dashboard_panels_agentId_fkey" FOREIGN KEY ("agentId") REFERENCES "ai_agents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "crm_contacts" ADD CONSTRAINT "crm_contacts_agentId_fkey" FOREIGN KEY ("agentId") REFERENCES "ai_agents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "crm_contacts" ADD CONSTRAINT "crm_contacts_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "workspaces"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "crm_deals" ADD CONSTRAINT "crm_deals_agentId_fkey" FOREIGN KEY ("agentId") REFERENCES "ai_agents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "crm_deals" ADD CONSTRAINT "crm_deals_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "workspaces"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "crm_deals" ADD CONSTRAINT "crm_deals_contactId_fkey" FOREIGN KEY ("contactId") REFERENCES "crm_contacts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "crm_activities" ADD CONSTRAINT "crm_activities_agentId_fkey" FOREIGN KEY ("agentId") REFERENCES "ai_agents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "crm_activities" ADD CONSTRAINT "crm_activities_contactId_fkey" FOREIGN KEY ("contactId") REFERENCES "crm_contacts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "crm_activities" ADD CONSTRAINT "crm_activities_dealId_fkey" FOREIGN KEY ("dealId") REFERENCES "crm_deals"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "daily_briefs" ADD CONSTRAINT "daily_briefs_agentId_fkey" FOREIGN KEY ("agentId") REFERENCES "ai_agents"("id") ON DELETE CASCADE ON UPDATE CASCADE;
