"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.databaseConnection = exports.commonProperties = void 0;
var server_shared_1 = require("@neotrix/server-shared");
var shared_1 = require("@neotrix/shared");
var ai_provider_entity_1 = require("../ai/ai-provider-entity");
var platform_analytics_report_entity_1 = require("../analytics/platform-analytics-report.entity");
var app_connection_entity_1 = require("../app-connection/app-connection.entity");
var user_identity_entity_1 = require("../authentication/user-identity/user-identity-entity");
var alerts_entity_1 = require("../ee/alerts/alerts-entity");
var api_key_entity_1 = require("../ee/api-keys/api-key-entity");
var app_credentials_entity_1 = require("../ee/app-credentials/app-credentials.entity");
var appsumo_entity_1 = require("../ee/appsumo/appsumo.entity");
var audit_event_entity_1 = require("../ee/audit-logs/audit-event-entity");
var otp_entity_1 = require("../ee/authentication/otp/otp-entity");
var connection_key_entity_1 = require("../ee/connection-keys/connection-key.entity");
var custom_domain_entity_1 = require("../ee/custom-domains/custom-domain.entity");
var oauth_app_entity_1 = require("../ee/oauth-apps/oauth-app.entity");
var platform_plan_entity_1 = require("../ee/platform/platform-plan/platform-plan.entity");
var project_member_entity_1 = require("../ee/projects/project-members/project-member.entity");
var project_plan_entity_1 = require("../ee/projects/project-plan/project-plan.entity");
var git_sync_entity_1 = require("../ee/projects/project-release/git-sync/git-sync.entity");
var project_release_entity_1 = require("../ee/projects/project-release/project-release.entity");
var project_role_entity_1 = require("../ee/projects/project-role/project-role.entity");
var signing_key_entity_1 = require("../ee/signing-key/signing-key-entity");
var file_entity_1 = require("../file/file.entity");
var flag_entity_1 = require("../flags/flag.entity");
var flow_entity_1 = require("../flows/flow/flow.entity");
var flow_run_entity_1 = require("../flows/flow-run/flow-run-entity");
var flow_version_entity_1 = require("../flows/flow-version/flow-version-entity");
var folder_entity_1 = require("../flows/folder/folder.entity");
var system_1 = require("../helper/system/system");
var mcp_entity_1 = require("../mcp/mcp-entity");
var piece_metadata_entity_1 = require("../pieces/metadata/piece-metadata-entity");
var piece_tag_entity_1 = require("../pieces/tags/pieces/piece-tag.entity");
var tag_entity_1 = require("../pieces/tags/tag-entity");
var platform_entity_1 = require("../platform/platform.entity");
var project_entity_1 = require("../project/project-entity");
var store_entry_entity_1 = require("../store-entry/store-entry-entity");
var field_entity_1 = require("../tables/field/field.entity");
var cell_entity_1 = require("../tables/record/cell.entity");
var record_entity_1 = require("../tables/record/record.entity");
var table_webhook_entity_1 = require("../tables/table/table-webhook.entity");
var table_entity_1 = require("../tables/table/table.entity");
var template_entity_1 = require("../template/template.entity");
var todos_activity_entity_1 = require("../todos/activity/todos-activity.entity");
var todo_entity_1 = require("../todos/todo.entity");
var app_event_routing_entity_1 = require("../trigger/app-event-routing/app-event-routing.entity");
var trigger_event_entity_1 = require("../trigger/trigger-events/trigger-event.entity");
var trigger_source_entity_1 = require("../trigger/trigger-source/trigger-source-entity");
var user_entity_1 = require("../user/user-entity");
var user_invitation_entity_1 = require("../user-invitations/user-invitation.entity");
var neotrix_agent_entity_1 = require("../neotrix/entities/neotrix-agent.entity");
var neotrix_chat_entity_1 = require("../neotrix/entities/neotrix-chat.entity");
var neotrix_task_entity_1 = require("../neotrix/entities/neotrix-task.entity");
var neotrix_activity_entity_1 = require("../neotrix/entities/neotrix-activity.entity");
var neotrix_agent_run_entity_1 = require("../neotrix/entities/neotrix-agent-run.entity");
var neotrix_agent_tool_execution_entity_1 = require("../neotrix/entities/neotrix-agent-tool-execution.entity");
var pglite_connection_1 = require("./pglite-connection");
var postgres_connection_1 = require("./postgres-connection");
var credential_entity_1 = require("../ee/credentials/credential.entity");
var databaseType = system_1.system.get(server_shared_1.AppSystemProp.DB_TYPE);
function getEntities() {
    return [
        trigger_event_entity_1.TriggerEventEntity,
        app_event_routing_entity_1.AppEventRoutingEntity,
        file_entity_1.FileEntity,
        flag_entity_1.FlagEntity,
        flow_entity_1.FlowEntity,
        flow_version_entity_1.FlowVersionEntity,
        flow_run_entity_1.FlowRunEntity,
        project_entity_1.ProjectEntity,
        store_entry_entity_1.StoreEntryEntity,
        user_entity_1.UserEntity,
        app_connection_entity_1.AppConnectionEntity,
        folder_entity_1.FolderEntity,
        piece_metadata_entity_1.PieceMetadataEntity,
        platform_entity_1.PlatformEntity,
        tag_entity_1.TagEntity,
        piece_tag_entity_1.PieceTagEntity,
        alerts_entity_1.AlertEntity,
        user_invitation_entity_1.UserInvitationEntity,
        ai_provider_entity_1.AIProviderEntity,
        project_role_entity_1.ProjectRoleEntity,
        table_entity_1.TableEntity,
        field_entity_1.FieldEntity,
        record_entity_1.RecordEntity,
        cell_entity_1.CellEntity,
        table_webhook_entity_1.TableWebhookEntity,
        user_identity_entity_1.UserIdentityEntity,
        todo_entity_1.TodoEntity,
        mcp_entity_1.McpServerEntity,
        todos_activity_entity_1.TodoActivityEntity,
        trigger_source_entity_1.TriggerSourceEntity,
        // Enterprise
        project_member_entity_1.ProjectMemberEntity,
        project_plan_entity_1.ProjectPlanEntity,
        custom_domain_entity_1.CustomDomainEntity,
        signing_key_entity_1.SigningKeyEntity,
        oauth_app_entity_1.OAuthAppEntity,
        otp_entity_1.OtpEntity,
        api_key_entity_1.ApiKeyEntity,
        template_entity_1.TemplateEntity,
        git_sync_entity_1.GitRepoEntity,
        audit_event_entity_1.AuditEventEntity,
        project_release_entity_1.ProjectReleaseEntity,
        platform_analytics_report_entity_1.PlatformAnalyticsReportEntity,
        // CLOUD
        appsumo_entity_1.AppSumoEntity,
        connection_key_entity_1.ConnectionKeyEntity,
        app_credentials_entity_1.AppCredentialEntity,
        credential_entity_1.CredentialEntity,
        platform_plan_entity_1.PlatformPlanEntity,
        neotrix_agent_entity_1.NeotrixAgentEntity,
        neotrix_chat_entity_1.NeotrixChatSessionEntity,
        neotrix_chat_entity_1.NeotrixChatMessageEntity,
        neotrix_task_entity_1.NeotrixTaskEntity,
        neotrix_activity_entity_1.NeotrixActivityEntity,
        neotrix_agent_run_entity_1.NeotrixAgentRunEntity,
        neotrix_agent_tool_execution_entity_1.NeotrixAgentToolExecution,
    ];
}
exports.commonProperties = {
    subscribers: [],
    entities: getEntities(),
    maxQueryExecutionTime: 1500, // Logs warnings for unexpectedly slow queries
};
var _databaseConnection = null;
var createDataSource = function () {
    switch (databaseType) {
        case server_shared_1.DatabaseType.PGLITE:
            return (0, pglite_connection_1.createPGliteDataSource)();
        case server_shared_1.DatabaseType.POSTGRES:
        default:
            return (0, postgres_connection_1.createPostgresDataSource)();
    }
};
var databaseConnection = function () {
    if ((0, shared_1.isNil)(_databaseConnection)) {
        _databaseConnection = createDataSource();
    }
    return _databaseConnection;
};
exports.databaseConnection = databaseConnection;
