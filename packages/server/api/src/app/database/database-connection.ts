import { AppSystemProp, DatabaseType } from '@neotrix/server-shared'
import { isNil } from '@neotrix/shared'
import {
    DataSource,
    EntitySchema,
} from 'typeorm'
import { createDbTracingMiddleware } from '../observability/db-tracing'
import { AIProviderEntity } from '../ai/ai-provider-entity'
import { PlatformAnalyticsReportEntity } from '../analytics/platform-analytics-report.entity'
import { AppConnectionEntity } from '../app-connection/app-connection.entity'
import { UserIdentityEntity } from '../authentication/user-identity/user-identity-entity'
import { AlertEntity } from '../ee/alerts/alerts-entity'
import { ApiKeyEntity } from '../ee/api-keys/api-key-entity'
import { AppCredentialEntity } from '../ee/app-credentials/app-credentials.entity'
import { AppSumoEntity } from '../ee/appsumo/appsumo.entity'
import { AuditEventEntity } from '../ee/audit-logs/audit-event-entity'
import { OtpEntity } from '../ee/authentication/otp/otp-entity'
import { ConnectionKeyEntity } from '../ee/connection-keys/connection-key.entity'
import { CustomDomainEntity } from '../ee/custom-domains/custom-domain.entity'
import { OAuthAppEntity } from '../ee/oauth-apps/oauth-app.entity'
import { PlatformPlanEntity } from '../ee/platform/platform-plan/platform-plan.entity'
import { ProjectMemberEntity } from '../ee/projects/project-members/project-member.entity'
import { ProjectPlanEntity } from '../ee/projects/project-plan/project-plan.entity'
import { GitRepoEntity } from '../ee/projects/project-release/git-sync/git-sync.entity'
import { ProjectReleaseEntity } from '../ee/projects/project-release/project-release.entity'
import { ProjectRoleEntity } from '../ee/projects/project-role/project-role.entity'
import { SigningKeyEntity } from '../ee/signing-key/signing-key-entity'
import { FileEntity } from '../file/file.entity'
import { FlagEntity } from '../flags/flag.entity'
import { FlowEntity } from '../flows/flow/flow.entity'
import { FlowRunEntity } from '../flows/flow-run/flow-run-entity'
import { FlowVersionEntity } from '../flows/flow-version/flow-version-entity'
import { FolderEntity } from '../flows/folder/folder.entity'
import { system } from '../helper/system/system'
import { McpServerEntity } from '../mcp/mcp-entity'
import { PieceMetadataEntity } from '../pieces/metadata/piece-metadata-entity'
import { PieceTagEntity } from '../pieces/tags/pieces/piece-tag.entity'
import { TagEntity } from '../pieces/tags/tag-entity'
import { PlatformEntity } from '../platform/platform.entity'
import { ProjectEntity } from '../project/project-entity'
import { StoreEntryEntity } from '../store-entry/store-entry-entity'
import { FieldEntity } from '../tables/field/field.entity'
import { CellEntity } from '../tables/record/cell.entity'
import { RecordEntity } from '../tables/record/record.entity'
import { TableWebhookEntity } from '../tables/table/table-webhook.entity'
import { TableEntity } from '../tables/table/table.entity'
import { TemplateEntity } from '../template/template.entity'
import { TodoActivityEntity } from '../todos/activity/todos-activity.entity'
import { TodoEntity } from '../todos/todo.entity'
import { AppEventRoutingEntity } from '../trigger/app-event-routing/app-event-routing.entity'
import { TriggerEventEntity } from '../trigger/trigger-events/trigger-event.entity'
import { TriggerSourceEntity } from '../trigger/trigger-source/trigger-source-entity'
import { UserEntity } from '../user/user-entity'
import { UserInvitationEntity } from '../user-invitations/user-invitation.entity'
import { NeotrixAgentEntity } from '../neotrix/entities/neotrix-agent.entity'
import { NeotrixChatSessionEntity, NeotrixChatMessageEntity } from '../neotrix/entities/neotrix-chat.entity'
import { NeotrixTaskEntity } from '../neotrix/entities/neotrix-task.entity'
import { NeotrixActivityEntity } from '../neotrix/entities/neotrix-activity.entity'
import { NeotrixAgentRunEntity } from '../neotrix/entities/neotrix-agent-run.entity'
import { NeotrixAgentToolExecution } from '../neotrix/entities/neotrix-agent-tool-execution.entity'
import { PromptRegistryEntity } from '../ai-platform/prompt-registry/prompt-registry.entity'
import { PromptVersionEntity } from '../ai-platform/prompt-registry/prompt-version.entity'
import { PromptAuditEntity } from '../ai-platform/prompt-registry/prompt-audit.entity'
import { BenchmarkRunEntity } from '../ai-platform/evaluation/benchmark-run.entity'
import { TestCaseEntity } from '../ai-platform/evaluation/test-case.entity'
import { AgentExecutionEntity } from '../ai-platform/agent-analytics/agent-analytics.entity'
import { BudgetEntity } from '../ai-platform/cost-controls/budget.entity'
import { UsageAlertEntity } from '../ai-platform/cost-controls/usage-alert.entity'
import { CostForecastEntity } from '../ai-platform/cost-controls/cost-forecast.entity'
import { createPGliteDataSource } from './pglite-connection'
import { createPostgresDataSource } from './postgres-connection'

import { CredentialEntity } from '../ee/credentials/credential.entity'

const databaseType = system.get(AppSystemProp.DB_TYPE)

function getEntities(): any[] {
    return [
        TriggerEventEntity,
        AppEventRoutingEntity,
        FileEntity,
        FlagEntity,
        FlowEntity,
        FlowVersionEntity,
        FlowRunEntity,
        ProjectEntity,
        StoreEntryEntity,
        UserEntity,
        AppConnectionEntity,
        FolderEntity,
        PieceMetadataEntity,
        PlatformEntity,
        TagEntity,
        PieceTagEntity,
        AlertEntity,
        UserInvitationEntity,
        AIProviderEntity,
        ProjectRoleEntity,
        TableEntity,
        FieldEntity,
        RecordEntity,
        CellEntity,
        TableWebhookEntity,
        UserIdentityEntity,
        TodoEntity,
        McpServerEntity,
        TodoActivityEntity,
        TriggerSourceEntity,
        // Enterprise
        ProjectMemberEntity,
        ProjectPlanEntity,
        CustomDomainEntity,
        SigningKeyEntity,
        OAuthAppEntity,
        OtpEntity,
        ApiKeyEntity,
        TemplateEntity,
        GitRepoEntity,
        AuditEventEntity,
        ProjectReleaseEntity,
        PlatformAnalyticsReportEntity,
        // CLOUD
        AppSumoEntity,
        ConnectionKeyEntity,
        AppCredentialEntity,
        CredentialEntity,
        PlatformPlanEntity,
        NeotrixAgentEntity,
        NeotrixChatSessionEntity,
        NeotrixChatMessageEntity,
        NeotrixTaskEntity,
        NeotrixActivityEntity,
        NeotrixAgentRunEntity,
        NeotrixAgentToolExecution,
        // AI Platform
        PromptRegistryEntity,
        PromptVersionEntity,
        PromptAuditEntity,
        BenchmarkRunEntity,
        TestCaseEntity,
        AgentExecutionEntity,
        BudgetEntity,
        UsageAlertEntity,
        CostForecastEntity,
    ]
}

const otelEnabled = system.get(AppSystemProp.OTEL_ENABLED)

export const commonProperties = {
    subscribers: [],
    entities: getEntities(),
    maxQueryExecutionTime: 1500, // Logs warnings for unexpectedly slow queries
    ...(otelEnabled ? {
        logging: ['query', 'error', 'schema'] as ('query' | 'error' | 'schema')[],
        logger: createDbTracingMiddleware(),
    } : {}),
}

let _databaseConnection: DataSource | null = null

const createDataSource = (): DataSource => {
    switch (databaseType) {
        case DatabaseType.PGLITE:
            return createPGliteDataSource()
        case DatabaseType.POSTGRES:
        default:
            return createPostgresDataSource()
    }
}

export const databaseConnection = (): DataSource => {
    if (isNil(_databaseConnection)) {
        _databaseConnection = createDataSource()
    }
    return _databaseConnection
}
