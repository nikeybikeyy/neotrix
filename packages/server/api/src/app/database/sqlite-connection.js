"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createSqlLiteDataSourceForMigrations = exports.getSqliteDatabase = void 0;
var node_fs_1 = require("node:fs");
var node_path_1 = __importDefault(require("node:path"));
var server_shared_1 = require("@neotrix/server-shared");
var shared_1 = require("@neotrix/shared");
var typeorm_1 = require("typeorm");
var system_1 = require("../helper/system/system");
// import 'sqlite3'
var _1696245170061_add_piece_type_and_package_type_to_flow_version_1 = require("./migration/common/1696245170061-add-piece-type-and-package-type-to-flow-version");
var _1697969398200_store_code_inside_flow_1 = require("./migration/common/1697969398200-store-code-inside-flow");
var _1699818680567_update_user_status_rename_shadow_to_invited_1 = require("./migration/common/1699818680567-update-user-status-rename-shadow-to-invited");
var _1701096458822_add_partial_unique_index_for_email_and_platform_id_is_null_1 = require("./migration/common/1701096458822-add-partial-unique-index-for-email-and-platform-id-is-null");
var _1707087022764_add_trigger_test_strategy_1 = require("./migration/common/1707087022764-add-trigger-test-strategy");
var _1709581196563_migrate_webhook_1 = require("./migration/common/1709581196563-migrate-webhook");
var _1716105958530_RemoveShowActivityLog_1 = require("./migration/common/1716105958530-RemoveShowActivityLog");
var _1716725027424_AddDurationForRuns_1 = require("./migration/common/1716725027424-AddDurationForRuns");
var _1723549873495_ChangeEventRoutingConstraint_1 = require("./migration/common/1723549873495-ChangeEventRoutingConstraint");
var _1725570317713_RemoveUniqueConstraintOnStepFile_1 = require("./migration/common/1725570317713-RemoveUniqueConstraintOnStepFile");
var _1727130193726_AddUserSessionId_1 = require("./migration/common/1727130193726-AddUserSessionId");
var _1728827704109_AddLicenseKeyIntoPlatform_1 = require("./migration/common/1728827704109-AddLicenseKeyIntoPlatform");
var _1729098769827_ChangeProjectUniqueConstraintToPartialIndex_1 = require("./migration/common/1729098769827-ChangeProjectUniqueConstraintToPartialIndex");
var _1731019013340_switch_to_router_1 = require("./migration/common/1731019013340-switch-to-router");
var _1747346473001_ChangeExternalIdsForTables_1 = require("./migration/common/1747346473001-ChangeExternalIdsForTables");
var _1748253670449_UpgradePieceVersionsToLatest_1 = require("./migration/common/1748253670449-UpgradePieceVersionsToLatest");
var _1748648340742_DeprecateApproval_1 = require("./migration/common/1748648340742-DeprecateApproval");
var _1750712746125_RemoveProjectIdFromIndex_1 = require("./migration/common/1750712746125-RemoveProjectIdFromIndex");
var _1752004202722_SplitUpPieceMetadataIntoTools_1 = require("./migration/common/1752004202722-SplitUpPieceMetadataIntoTools");
var _1756775080449_AddIndexToIssues_1 = require("./migration/common/1756775080449-AddIndexToIssues");
var _1757555283659_AddFlowIndexToTriggerSource_1 = require("./migration/common/1757555283659-AddFlowIndexToTriggerSource");
var _1759392852559_AddIndexForAppEvents_1 = require("./migration/common/1759392852559-AddIndexForAppEvents");
var _1690195839899_InitialSql3Migration_1 = require("./migration/sqlite/1690195839899-InitialSql3Migration");
var _1691706020626_add_app_connection_type_to_top_level_1 = require("./migration/sqlite/1691706020626-add-app-connection-type-to-top-level");
var _1692056190942_AddTagsToRunSqlite_1 = require("./migration/sqlite/1692056190942-AddTagsToRunSqlite");
var _1692958076906_AddStepFileSqlite_1 = require("./migration/sqlite/1692958076906-AddStepFileSqlite");
var _1693402376520_AddStatusToConnectionsSqlite_1 = require("./migration/sqlite/1693402376520-AddStatusToConnectionsSqlite");
var _1693774053027_AddImageUrlAndTitleToUser_1 = require("./migration/sqlite/1693774053027-AddImageUrlAndTitleToUser");
var _1694695212159_file_type_compression_1 = require("./migration/sqlite/1694695212159-file-type-compression");
var _1696016228398_add_piece_type_and_package_type_to_piece_metadata_1 = require("./migration/sqlite/1696016228398-add-piece-type-and-package-type-to-piece-metadata");
var _1696029443045_AddChatBotSqlite_1 = require("./migration/sqlite/1696029443045-AddChatBotSqlite");
var _1696956123632_add_archive_id_to_piece_metadata_1 = require("./migration/sqlite/1696956123632-add-archive-id-to-piece-metadata");
var _1698078715730_add_platform_to_project_1 = require("./migration/sqlite/1698078715730-add-platform-to-project");
var _1698323327318_AddTerminationReason_1 = require("./migration/sqlite/1698323327318-AddTerminationReason");
var _1698857968495_AddExternalIdSqlite_1 = require("./migration/sqlite/1698857968495-AddExternalIdSqlite");
var _1700147448410_AddPlatformIdToUserSqlite_1 = require("./migration/sqlite/1700147448410-AddPlatformIdToUserSqlite");
var _1700524446967_AddPlatformIdToPieceMetadataSqlite_1 = require("./migration/sqlite/1700524446967-AddPlatformIdToPieceMetadataSqlite");
var _1701808264444_AddPlatformIdToFileSqlite_1 = require("./migration/sqlite/1701808264444-AddPlatformIdToFileSqlite");
var _1702412280963_remove_flow_instance_sqlite_1 = require("./migration/sqlite/1702412280963-remove-flow-instance-sqlite");
var _1703713027818_UpdateStatusInUserSqlite_1 = require("./migration/sqlite/1703713027818-UpdateStatusInUserSqlite");
var _1703713475755_RenameAppNameToPieceNameSqlite_1 = require("./migration/sqlite/1703713475755-RenameAppNameToPieceNameSqlite");
var _1703768553820_AddVerifiedAndChangeStatusSqlite_1 = require("./migration/sqlite/1703768553820-AddVerifiedAndChangeStatusSqlite");
var _1707229986819_AddCategoriesToPieceMetadata_1 = require("./migration/sqlite/1707229986819-AddCategoriesToPieceMetadata");
var _1708527446535_AddUniqueStoreConstraint_1 = require("./migration/sqlite/1708527446535-AddUniqueStoreConstraint");
var _1709051625110_CreateDefaultPlaformSqlite_1 = require("./migration/sqlite/1709051625110-CreateDefaultPlaformSqlite");
var _1709566629593_add_platform_foreign_key_to_project_sqlite_1 = require("./migration/sqlite/1709566629593-add-platform-foreign-key-to-project-sqlite");
var _1710098009544_AddAuthorsToPieces_1 = require("./migration/sqlite/1710098009544-AddAuthorsToPieces");
var _1710248182409_add_deleted_to_project_sqlite_1 = require("./migration/sqlite/1710248182409-add-deleted-to-project-sqlite");
var _1711412511624_AddMissingInputUiInfoSqlite_1 = require("./migration/sqlite/1711412511624-AddMissingInputUiInfoSqlite");
var _1711768479150_AddProjectUsageColumnToPieceSqlite_1 = require("./migration/sqlite/1711768479150-AddProjectUsageColumnToPieceSqlite");
var _1712180673961_AddTagsToPiecesSqlite_1 = require("./migration/sqlite/1712180673961-AddTagsToPiecesSqlite");
var _1713222892743_RemoveUniqueEmailOnUser_1 = require("./migration/sqlite/1713222892743-RemoveUniqueEmailOnUser");
var _1713271221154_AddPlatformRole_1 = require("./migration/sqlite/1713271221154-AddPlatformRole");
var _1713645171373_AddUniqueNameToFolderSqlite_1 = require("./migration/sqlite/1713645171373-AddUniqueNameToFolderSqlite");
var _1714137103728_AddFeatureFlagsToPlatform_1 = require("./migration/sqlite/1714137103728-AddFeatureFlagsToPlatform");
var _1714900626443_AddIssueEntitySqlite_1 = require("./migration/sqlite/1714900626443-AddIssueEntitySqlite");
var _1717239613259_AddAlertsEntitySqlite_1 = require("./migration/sqlite/1717239613259-AddAlertsEntitySqlite");
var _1717443603235_AddPremiumPiecesColumnSqlite_1 = require("./migration/sqlite/1717443603235-AddPremiumPiecesColumnSqlite");
var _1717943564437_AddUserInvitationSqlite_1 = require("./migration/sqlite/1717943564437-AddUserInvitationSqlite");
var _1720100928449_AddWorkerMachineSqlite_1 = require("./migration/sqlite/1720100928449-AddWorkerMachineSqlite");
var _1725151368300_AddAnalyticsToPlatformSqlite_1 = require("./migration/sqlite/1725151368300-AddAnalyticsToPlatformSqlite");
var _1725637505836_LogFileRelationWithFlowRunSqlite_1 = require("./migration/sqlite/1725637505836-LogFileRelationWithFlowRunSqlite");
var _1725699920020_AddLogsFileIdIndexSqlite_1 = require("./migration/sqlite/1725699920020-AddLogsFileIdIndexSqlite");
var _1726363932745_SupportS3FilesSqlite_1 = require("./migration/sqlite/1726363932745-SupportS3FilesSqlite");
var _1726446345221_AddAiProviderSqlite_1 = require("./migration/sqlite/1726446345221-AddAiProviderSqlite");
var _1727865697005_RemovePremiumPiecesSqlite_1 = require("./migration/sqlite/1727865697005-RemovePremiumPiecesSqlite");
var _1729330108485_UpdatePlaformInSqlite_1 = require("./migration/sqlite/1729330108485-UpdatePlaformInSqlite");
var _1729601402320_MigrateSMTPInPlatformSqlite_1 = require("./migration/sqlite/1729601402320-MigrateSMTPInPlatformSqlite");
var _1729774033945_AddPinnedPiecesSqlite_1 = require("./migration/sqlite/1729774033945-AddPinnedPiecesSqlite");
var _1730121414658_AddConnectionOwnerSqlite_1 = require("./migration/sqlite/1730121414658-AddConnectionOwnerSqlite");
var _1730627777709_AppConnectionsSetNullSqlite_1 = require("./migration/sqlite/1730627777709-AppConnectionsSetNullSqlite");
var _1730760312426_AddFlowSchemaVersionSqlite_1 = require("./migration/sqlite/1730760312426-AddFlowSchemaVersionSqlite");
var _1731247180217_StoreTriggerEventsInFileSqlite_1 = require("./migration/sqlite/1731247180217-StoreTriggerEventsInFileSqlite");
var _1731443310900_MigrateConnectionNamesSqlite_1 = require("./migration/sqlite/1731443310900-MigrateConnectionNamesSqlite");
var _1731604290560_AddGlobalConnectionsAndRbacForPlatformSqlite_1 = require("./migration/sqlite/1731604290560-AddGlobalConnectionsAndRbacForPlatformSqlite");
var _1732324359348_AddIndiciesToTriggerEventSqlite_1 = require("./migration/sqlite/1732324359348-AddIndiciesToTriggerEventSqlite");
var _1732324481815_AddIndiciesToRunSqlite_1 = require("./migration/sqlite/1732324481815-AddIndiciesToRunSqlite");
var _1732482844483_CreateProjectRoleTableSqlite_1 = require("./migration/sqlite/1732482844483-CreateProjectRoleTableSqlite");
var _1732791068873_AddProjectRelationInUserInvitationSqlite_1 = require("./migration/sqlite/1732791068873-AddProjectRelationInUserInvitationSqlite");
var _1734354249984_TablesProductSqlite_1 = require("./migration/sqlite/1734354249984-TablesProductSqlite");
var _1734439194575_RemoveWorkerTypeSqlite_1 = require("./migration/sqlite/1734439194575-RemoveWorkerTypeSqlite");
var _1734479435668_AddCopilotSettingsSqlite_1 = require("./migration/sqlite/1734479435668-AddCopilotSettingsSqlite");
var _1734967659746_FieldAndRecordAndCell_ProjectIdSqlite_1 = require("./migration/sqlite/1734967659746-FieldAndRecordAndCell_ProjectIdSqlite");
var _1735057433052_AddCellUniqueIndexSqlite_1 = require("./migration/sqlite/1735057433052-AddCellUniqueIndexSqlite");
var _1735262810939_AddExternalIdForFlowSqlite_1 = require("./migration/sqlite/1735262810939-AddExternalIdForFlowSqlite");
var _1735602676499_AddUserIdentitySqlite_1 = require("./migration/sqlite/1735602676499-AddUserIdentitySqlite");
var _1737550783153_TableWebhooksSqlite_1 = require("./migration/sqlite/1737550783153-TableWebhooksSqlite");
var _1739544872722_RestrictPiecesSqlite_1 = require("./migration/sqlite/1739544872722-RestrictPiecesSqlite");
var _1741668828922_TableWebhooksIsArraySqlite_1 = require("./migration/sqlite/1741668828922-TableWebhooksIsArraySqlite");
var _1742304913465_AddManualTaskTable_1 = require("./migration/sqlite/1742304913465-AddManualTaskTable");
var _1742390870702_AddDataColumnToFieldEntity_1 = require("./migration/sqlite/1742390870702-AddDataColumnToFieldEntity");
var _1742432169253_ChangeManualTasksToTodoSqlite_1 = require("./migration/sqlite/1742432169253-ChangeManualTasksToTodoSqlite");
var _1742991301509_RenameApprovalUrlToResolveUrl_1 = require("./migration/sqlite/1742991301509-RenameApprovalUrlToResolveUrl");
var _1743127177235_AddMCPSqlite_1 = require("./migration/sqlite/1743127177235-AddMCPSqlite");
var _1743780156664_AddMetadataFields_1 = require("./migration/sqlite/1743780156664-AddMetadataFields");
var _1744053922591_AddLastChangelogDismissedSQLITE_1 = require("./migration/sqlite/1744053922591-AddLastChangelogDismissedSQLITE");
var _1744104496262_AddRecordIndexForTableIdAndProjectIdAndRecordId_1 = require("./migration/sqlite/1744104496262-AddRecordIndexForTableIdAndProjectIdAndRecordId");
var _1744822233873_AddMcpPieceSqlite_1 = require("./migration/sqlite/1744822233873-AddMcpPieceSqlite");
var _1745269828603_RenameTodoVariantName_1 = require("./migration/sqlite/1745269828603-RenameTodoVariantName");
var _1745531870426_AddConnectionIdsToFlowVersion_1 = require("./migration/sqlite/1745531870426-AddConnectionIdsToFlowVersion");
var _1746367601605_AddExternalIdForTablesAndFieldsSQLITE_1 = require("./migration/sqlite/1746367601605-AddExternalIdForTablesAndFieldsSQLITE");
var _1746529105649_MakeExternalIdNotNullableSqlite_1 = require("./migration/sqlite/1746529105649-MakeExternalIdNotNullableSqlite");
var _1746543346220_ChangeMcpPieceForeignKey_1 = require("./migration/sqlite/1746543346220-ChangeMcpPieceForeignKey");
var _1746714949131_AddI18nColumnToPieceMetadata_1 = require("./migration/sqlite/1746714949131-AddI18nColumnToPieceMetadata");
var _1746845932780_AddHandshakeConfigurationToFlowSqlite_1 = require("./migration/sqlite/1746845932780-AddHandshakeConfigurationToFlowSqlite");
var _1747062679388_AddFolderDisplayOrder_1 = require("./migration/sqlite/1747062679388-AddFolderDisplayOrder");
var _1747824740845_RemoveFeatureFlagsFromSqlite_1 = require("./migration/sqlite/1747824740845-RemoveFeatureFlagsFromSqlite");
var _1748365593414_AddMcpToolEntitySQLITE_1 = require("./migration/sqlite/1748365593414-AddMcpToolEntitySQLITE");
var _1748365786218_AddMcpRunEntitySQLITE_1 = require("./migration/sqlite/1748365786218-AddMcpRunEntitySQLITE");
var _1748573768714_AddAgentsSqlite_1 = require("./migration/sqlite/1748573768714-AddAgentsSqlite");
var _1748824241409_AIProviderRefactorSqlite_1 = require("./migration/sqlite/1748824241409-AIProviderRefactorSqlite");
var _1749129178686_AddMcpToolFlowCascadeDeleteSqlite_1 = require("./migration/sqlite/1749129178686-AddMcpToolFlowCascadeDeleteSqlite");
var _1749735242946_removeDefaultLocaleFromPlatform_1 = require("./migration/sqlite/1749735242946-removeDefaultLocaleFromPlatform");
var _1749953500521_AddAgentsSqlite_1 = require("./migration/sqlite/1749953500521-AddAgentsSqlite");
var _1750017482244_AddStepToIssuesTableSqlite_1 = require("./migration/sqlite/1750017482244-AddStepToIssuesTableSqlite");
var _1750025280435_MakeStepNameOptionalSqlite_1 = require("./migration/sqlite/1750025280435-MakeStepNameOptionalSqlite");
var _1750074241300_AIUsageSqlite_1 = require("./migration/sqlite/1750074241300-AIUsageSqlite");
var _1750093133906_RemoveUniqueOnFlowSqlite_1 = require("./migration/sqlite/1750093133906-RemoveUniqueOnFlowSqlite");
var _1750364494659_ChangeTodoActivityContentFormatSqlite_1 = require("./migration/sqlite/1750364494659-ChangeTodoActivityContentFormatSqlite");
var _1750391313307_RevertDescriptionTodoNamingSqlite_1 = require("./migration/sqlite/1750391313307-RevertDescriptionTodoNamingSqlite");
var _1750391974657_RegenerateIssuesTable_1 = require("./migration/sqlite/1750391974657-RegenerateIssuesTable");
var _1751217307674_RevertTodoActivtiesSqlite_1 = require("./migration/sqlite/1751217307674-RevertTodoActivtiesSqlite");
var _1751475726665_AddPlatformIdToAIUsageSqlite_1 = require("./migration/sqlite/1751475726665-AddPlatformIdToAIUsageSqlite");
var _1751727630516_RemoveTerminationReasonSqlite_1 = require("./migration/sqlite/1751727630516-RemoveTerminationReasonSqlite");
var _1751927149586_AddFlowVersionToIssueSqlite_1 = require("./migration/sqlite/1751927149586-AddFlowVersionToIssueSqlite");
var _1752152069517_AddIndexForSchemaVersionInFlowVersionSqlite_1 = require("./migration/sqlite/1752152069517-AddIndexForSchemaVersionInFlowVersionSqlite");
var _1752583785385_AddAgentRunsEntitySqlite_1 = require("./migration/sqlite/1752583785385-AddAgentRunsEntitySqlite");
var _1752851142438_AddTableAgentsSqlite_1 = require("./migration/sqlite/1752851142438-AddTableAgentsSqlite");
var _1753013268133_AddTableAutomationStatusSqlite_1 = require("./migration/sqlite/1753013268133-AddTableAutomationStatusSqlite");
var _1753400496920_AddIndexForAgentTableSqlite_1 = require("./migration/sqlite/1753400496920-AddIndexForAgentTableSqlite");
var _1753643287673_AddExternalAgentIdSqlite_1 = require("./migration/sqlite/1753643287673-AddExternalAgentIdSqlite");
var _1753719777841_AddParentRunIdToFlowRunSqlite_1 = require("./migration/sqlite/1753719777841-AddParentRunIdToFlowRunSqlite");
var _1753727589109_AddCascadeOnAgentsSqlite_1 = require("./migration/sqlite/1753727589109-AddCascadeOnAgentsSqlite");
var _1753786833156_AddExternalIdToMCPSqlite_1 = require("./migration/sqlite/1753786833156-AddExternalIdToMCPSqlite");
var _1754220095236_AddExternalidToMCPToolSQLite_1 = require("./migration/sqlite/1754220095236-AddExternalidToMCPToolSQLite");
var _1754355397885_AddStepNameToTestInFlowRunEntitySqlite_1 = require("./migration/sqlite/1754355397885-AddStepNameToTestInFlowRunEntitySqlite");
var _1754477404726_AddTriggerSqlite_1 = require("./migration/sqlite/1754477404726-AddTriggerSqlite");
var _1754510243053_AddJobIdToTriggerRun_1 = require("./migration/sqlite/1754510243053-AddJobIdToTriggerRun");
var _1754863757450_RemoveAgentTestPromptSqlite_1 = require("./migration/sqlite/1754863757450-RemoveAgentTestPromptSqlite");
var _1755954639833_RemoveAgentRelationToTablesSqlite_1 = require("./migration/sqlite/1755954639833-RemoveAgentRelationToTablesSqlite");
var _1757018637559_AddTriggerNameToTriggerSourceSqlite_1 = require("./migration/sqlite/1757018637559-AddTriggerNameToTriggerSourceSqlite");
var _1757560231246_AddIndexOnTriggerRunSqlite_1 = require("./migration/sqlite/1757560231246-AddIndexOnTriggerRunSqlite");
var _1758108281602_DeleteHandshakeFromTriggerSourceSqlite_1 = require("./migration/sqlite/1758108281602-DeleteHandshakeFromTriggerSourceSqlite");
var _1759876386359_RemoveDisplayNameSqlite_1 = require("./migration/sqlite/1759876386359-RemoveDisplayNameSqlite");
var _1759964539150_AddFlowVersionBackupFileSqlite_1 = require("./migration/sqlite/1759964539150-AddFlowVersionBackupFileSqlite");
var _1760346793809_AddRunFlowVersionIdForForeignKeySqlite_1 = require("./migration/sqlite/1760346793809-AddRunFlowVersionIdForForeignKeySqlite");
var _1760376811542_RestrictOnDeleteProjectForFlowSqlite_1 = require("./migration/sqlite/1760376811542-RestrictOnDeleteProjectForFlowSqlite");
var _1760992394073_RemoveTriggerRunEntity_1 = require("./migration/sqlite/1760992394073-RemoveTriggerRunEntity");
var _1761056855716_RemoveProjectNotifyStatus_1 = require("./migration/sqlite/1761056855716-RemoveProjectNotifyStatus");
var _1761223879376_DeprecateCopilotSQLITE_1 = require("./migration/sqlite/1761223879376-DeprecateCopilotSQLITE");
var _1761428653922_remove_agentid_from_mcp_entity_1 = require("./migration/sqlite/1761428653922-remove-agentid-from-mcp-entity");
var _1761499100171_AddMaximumConcurrentJobsPerProjectSqlite_1 = require("./migration/sqlite/1761499100171-AddMaximumConcurrentJobsPerProjectSqlite");
var _1761574814842_RemoveTasksAndTasksLimitSqlite_1 = require("./migration/sqlite/1761574814842-RemoveTasksAndTasksLimitSqlite");
var _1762018344394_DeleteLastChangelogDismissedAtSqlite_1 = require("./migration/sqlite/1762018344394-DeleteLastChangelogDismissedAtSqlite");
var _1762949199414_AddFailedStepDurationSqlite_1 = require("./migration/sqlite/1762949199414-AddFailedStepDurationSqlite");
var _1763243032686_RemoveProjectIdFromPieceMetdataSqlite_1 = require("./migration/sqlite/1763243032686-RemoveProjectIdFromPieceMetdataSqlite");
var _1763378269381_AddIconToProjectSqlite_1 = require("./migration/sqlite/1763378269381-AddIconToProjectSqlite");
var _1763417279729_RemoveFlowRunDurationSqlite_1 = require("./migration/sqlite/1763417279729-RemoveFlowRunDurationSqlite");
var _1763896147042_AddProjectTypeSqlite_1 = require("./migration/sqlite/1763896147042-AddProjectTypeSqlite");
var _1764239872251_AddFlowOperationStatusFieldSqlite_1 = require("./migration/sqlite/1764239872251-AddFlowOperationStatusFieldSqlite");
var _1764524983756_AddMcpServerSqlite_1 = require("./migration/sqlite/1764524983756-AddMcpServerSqlite");
var _1764856239445_addPieceVersionToAppConnection_1 = require("./migration/sqlite/1764856239445-addPieceVersionToAppConnection");
var _1764871079154_FixFlowRunIndexesSqlite_1 = require("./migration/sqlite/1764871079154-FixFlowRunIndexesSqlite");
var _1765264096034_RemovePlatformSMTP_1 = require("./migration/sqlite/1765264096034-RemovePlatformSMTP");
var getSqliteDatabaseFilePath = function () {
    var apConfigDirectoryPath = system_1.system.getOrThrow(server_shared_1.AppSystemProp.CONFIG_PATH);
    (0, node_fs_1.mkdirSync)(apConfigDirectoryPath, { recursive: true });
    return node_path_1.default.resolve(node_path_1.default.join(apConfigDirectoryPath, 'database.sqlite'));
};
var getSqliteDatabaseInMemory = function () {
    return ':memory:';
};
var getSqliteDatabase = function () {
    var env = system_1.system.getOrThrow(server_shared_1.AppSystemProp.ENVIRONMENT);
    if (env === shared_1.NtEnvironment.TESTING) {
        return getSqliteDatabaseInMemory();
    }
    return getSqliteDatabaseFilePath();
};
exports.getSqliteDatabase = getSqliteDatabase;
var getMigrations = function () {
    var communityMigrations = [
        _1690195839899_InitialSql3Migration_1.InitialSql3Migration1690195839899,
        _1691706020626_add_app_connection_type_to_top_level_1.AddAppConnectionTypeToTopLevel1691706020626,
        _1692056190942_AddTagsToRunSqlite_1.AddTagsToRunSqlite1692056190942,
        _1692958076906_AddStepFileSqlite_1.AddStepFileSqlite1692958076906,
        _1693402376520_AddStatusToConnectionsSqlite_1.AddStatusToConnectionsSqlite1693402376520,
        _1693774053027_AddImageUrlAndTitleToUser_1.AddImageUrlAndTitleToUser1693774053027,
        _1696029443045_AddChatBotSqlite_1.AddChatBotSqlite1696029443045,
        _1694695212159_file_type_compression_1.FileTypeCompression1694695212159,
        _1696016228398_add_piece_type_and_package_type_to_piece_metadata_1.AddPieceTypeAndPackageTypeToPieceMetadata1696016228398,
        _1696245170061_add_piece_type_and_package_type_to_flow_version_1.AddPieceTypeAndPackageTypeToFlowVersion1696245170061,
        _1696956123632_add_archive_id_to_piece_metadata_1.AddArchiveIdToPieceMetadata1696956123632,
        _1697969398200_store_code_inside_flow_1.StoreCodeInsideFlow1697969398200,
        _1698078715730_add_platform_to_project_1.AddPlatformToProject1698078715730,
        _1698323327318_AddTerminationReason_1.AddTerminationReasonSqlite1698323327318,
        _1698857968495_AddExternalIdSqlite_1.AddExternalIdSqlite1698857968495,
        _1699818680567_update_user_status_rename_shadow_to_invited_1.UpdateUserStatusRenameShadowToInvited1699818680567,
        _1700147448410_AddPlatformIdToUserSqlite_1.AddPlatformIdToUserSqlite1700147448410,
        _1700524446967_AddPlatformIdToPieceMetadataSqlite_1.AddPlatformIdToPieceMetadataSqlite1700524446967,
        _1701096458822_add_partial_unique_index_for_email_and_platform_id_is_null_1.AddPartialUniqueIndexForEmailAndPlatformIdIsNull1701096458822,
        _1701808264444_AddPlatformIdToFileSqlite_1.AddPlatformIdToFileSqlite1701808264444,
        _1702412280963_remove_flow_instance_sqlite_1.RemoveFlowInstanceSqlite1702412280963,
        _1703713027818_UpdateStatusInUserSqlite_1.UpdateStatusInUserSqlite1703713027818,
        _1703713475755_RenameAppNameToPieceNameSqlite_1.RenameAppNameToPieceNameSqlite1703713475755,
        _1703768553820_AddVerifiedAndChangeStatusSqlite_1.AddVerifiedAndChangeStatusSqlite1703768553820,
        _1707087022764_add_trigger_test_strategy_1.AddTriggerTestStrategy1707087022764,
        _1707229986819_AddCategoriesToPieceMetadata_1.AddCategoriesToPieceMetadata1707229986819,
        _1708527446535_AddUniqueStoreConstraint_1.AddUniqueStoreConstraint1708527446535,
        _1709051625110_CreateDefaultPlaformSqlite_1.CreateDefaultPlaformSqlite1709051625110,
        _1709581196563_migrate_webhook_1.MigrateWebhook1709581196563,
        _1709566629593_add_platform_foreign_key_to_project_sqlite_1.AddPlatformForeignKeyToProjectSqlite1709566629593,
        _1710098009544_AddAuthorsToPieces_1.AddAuthorsToPieces1710098009544,
        _1710248182409_add_deleted_to_project_sqlite_1.AddDeletedToProjectSqlite1710248182409,
        _1711412511624_AddMissingInputUiInfoSqlite_1.AddMissingInputUiInfoSqlite1711412511624,
        _1711768479150_AddProjectUsageColumnToPieceSqlite_1.AddProjectUsageColumnToPieceSqlite1711768479150,
        _1712180673961_AddTagsToPiecesSqlite_1.AddTagsToPiecesSqlite1712180673961,
        _1713222892743_RemoveUniqueEmailOnUser_1.RemoveUniqueEmailOnUser1713222892743,
        _1713271221154_AddPlatformRole_1.AddPlatformRole1713271221154,
        _1713645171373_AddUniqueNameToFolderSqlite_1.AddUniqueNameToFolderSqlite1713645171373,
        _1714137103728_AddFeatureFlagsToPlatform_1.AddFeatureFlagsToPlatform1714137103728,
        _1714900626443_AddIssueEntitySqlite_1.AddIssueEntitySqlite1714900626443,
        _1716105958530_RemoveShowActivityLog_1.RemoveShowActivityLog1716105958530,
        _1716725027424_AddDurationForRuns_1.AddDurationForRuns1716725027424,
        _1717239613259_AddAlertsEntitySqlite_1.AddAlertsEntitySqlite1717239613259,
        _1717943564437_AddUserInvitationSqlite_1.AddUserInvitationSqlite1717943564437,
        _1717443603235_AddPremiumPiecesColumnSqlite_1.AddPremiumPiecesColumnSqlite1717443603235,
        _1720100928449_AddWorkerMachineSqlite_1.AddWorkerMachineSqlite1720100928449,
        _1723549873495_ChangeEventRoutingConstraint_1.ChangeEventRoutingConstraint1723549873495,
        _1725151368300_AddAnalyticsToPlatformSqlite_1.AddAnalyticsToPlatformSqlite1725151368300,
        _1725570317713_RemoveUniqueConstraintOnStepFile_1.RemoveUniqueConstraintOnStepFile1725570317713,
        _1725637505836_LogFileRelationWithFlowRunSqlite_1.LogFileRelationWithFlowRunSqlite1725637505836,
        _1725699920020_AddLogsFileIdIndexSqlite_1.AddLogsFileIdIndexSqlite1725699920020,
        _1726446345221_AddAiProviderSqlite_1.AddAiProviderSqlite1726446345221,
        _1726363932745_SupportS3FilesSqlite_1.SupportS3FilesSqlite1726363932745,
        _1727130193726_AddUserSessionId_1.AddUserSessionId1727130193726,
        _1727865697005_RemovePremiumPiecesSqlite_1.RemovePremiumPiecesSqlite1727865697005,
        _1728827704109_AddLicenseKeyIntoPlatform_1.AddLicenseKeyIntoPlatform1728827704109,
        _1729330108485_UpdatePlaformInSqlite_1.UpdatePlaformInSqlite1729330108485,
        _1729098769827_ChangeProjectUniqueConstraintToPartialIndex_1.ChangeProjectUniqueConstraintToPartialIndex1729098769827,
        _1729601402320_MigrateSMTPInPlatformSqlite_1.MigrateSMTPInPlatformSqlite1729601402320,
        _1729774033945_AddPinnedPiecesSqlite_1.AddPinnedPiecesSqlite1729774033945,
        _1730121414658_AddConnectionOwnerSqlite_1.AddConnectionOwnerSqlite1730121414658,
        _1730627777709_AppConnectionsSetNullSqlite_1.AppConnectionsSetNullSqlite1730627777709,
        _1730760312426_AddFlowSchemaVersionSqlite_1.AddFlowSchemaVersionSqlite1730760312426,
        _1731019013340_switch_to_router_1.SwitchToRouter1731019013340,
        _1731247180217_StoreTriggerEventsInFileSqlite_1.StoreTriggerEventsInFileSqlite1731247180217,
        _1732482844483_CreateProjectRoleTableSqlite_1.CreateProjectRoleTableSqlite1732482844483,
        _1731443310900_MigrateConnectionNamesSqlite_1.MigrateConnectionNamesSqlite1731443310900,
        _1731604290560_AddGlobalConnectionsAndRbacForPlatformSqlite_1.AddGlobalConnectionsAndRbacForPlatformSqlite1731604290560,
        _1732324359348_AddIndiciesToTriggerEventSqlite_1.AddIndiciesToTriggerEventSqlite1732324359348,
        _1732324481815_AddIndiciesToRunSqlite_1.AddIndiciesToRunSqlite1732324481815,
        _1732791068873_AddProjectRelationInUserInvitationSqlite_1.AddProjectRelationInUserInvitationSqlite1732791068873,
        _1734354249984_TablesProductSqlite_1.TablesProductSqlite1734354249984,
        _1734439194575_RemoveWorkerTypeSqlite_1.RemoveWorkerTypeSqlite1734439194575,
        _1734967659746_FieldAndRecordAndCell_ProjectIdSqlite_1.FieldAndRecordAndCellProjectId1734967659746,
        _1735057433052_AddCellUniqueIndexSqlite_1.AddCellUniqueIndex1735057433052,
        _1737550783153_TableWebhooksSqlite_1.TableWebhooksSqlite1737550783153,
        _1734479435668_AddCopilotSettingsSqlite_1.AddCopilotSettingsSqlite1734479435668,
        _1735262810939_AddExternalIdForFlowSqlite_1.AddExternalIdForFlowSqlite1735262810939,
        _1735602676499_AddUserIdentitySqlite_1.AddUserIdentitySqlite1735602676499,
        _1739544872722_RestrictPiecesSqlite_1.RestrictPiecesSqlite1739544872722,
        _1741668828922_TableWebhooksIsArraySqlite_1.TableWebhooksIsArraySqlite1741668828922,
        _1742390870702_AddDataColumnToFieldEntity_1.AddDataColumnToFieldEntity1742390870702,
        _1742304913465_AddManualTaskTable_1.AddManualTaskTable1742304913465,
        _1742432169253_ChangeManualTasksToTodoSqlite_1.ChangeManualTasksToTodoSqlite1742432169253,
        _1743127177235_AddMCPSqlite_1.AddMCPSqlite1743127177235,
        _1742991301509_RenameApprovalUrlToResolveUrl_1.RenameApprovalUrlToResolveUrl1742991301509,
        _1743780156664_AddMetadataFields_1.AddMetadataFields1743780156664,
        _1744104496262_AddRecordIndexForTableIdAndProjectIdAndRecordId_1.AddRecordIndexForTableIdAndProjectIdAndRecordId1744104496262,
        _1744053922591_AddLastChangelogDismissedSQLITE_1.AddLastChangelogDismissedSQLITE1744053922591,
        _1744822233873_AddMcpPieceSqlite_1.AddMcpPieceSqlite1744822233873,
        _1745269828603_RenameTodoVariantName_1.RenameTodoVariantName1745269828603,
        _1745531870426_AddConnectionIdsToFlowVersion_1.AddConnectionIdsToFlowVersion1745531870426,
        _1746529105649_MakeExternalIdNotNullableSqlite_1.MakeExternalIdNotNullableSqlite1746529105649,
        _1746367601605_AddExternalIdForTablesAndFieldsSQLITE_1.AddExternalIdForTablesAndFieldsSQLITE1746367601605,
        _1746543346220_ChangeMcpPieceForeignKey_1.ChangeMcpPieceForeignKey1746543346220,
        _1746845932780_AddHandshakeConfigurationToFlowSqlite_1.AddHandshakeConfigurationToFlowSqlite1746845932780,
        _1747062679388_AddFolderDisplayOrder_1.AddFolderDisplayOrder1747062679388,
        _1746714949131_AddI18nColumnToPieceMetadata_1.AddI18nColumnToPieceMetadata1746714949131,
        _1747346473001_ChangeExternalIdsForTables_1.ChangeExternalIdsForTables1747346473001,
        _1747824740845_RemoveFeatureFlagsFromSqlite_1.RemoveFeatureFlagsFromSqlite1747824740845,
        _1748253670449_UpgradePieceVersionsToLatest_1.UpgradePieceVersionsToLatest1748253670449,
        _1748573768714_AddAgentsSqlite_1.AddAgentsSqlite1748573768714,
        _1748648340742_DeprecateApproval_1.DeprecateApproval1748648340742,
        _1748365593414_AddMcpToolEntitySQLITE_1.AddMcpToolEntitySQLITE1748365593414,
        _1748365786218_AddMcpRunEntitySQLITE_1.AddMcpRunEntitySQLITE1748365786218,
        _1748824241409_AIProviderRefactorSqlite_1.AIProviderRefactorSqlite1748824241409,
        _1749129178686_AddMcpToolFlowCascadeDeleteSqlite_1.AddMcpToolFlowCascadeDeleteSqlite1749129178686,
        _1750074241300_AIUsageSqlite_1.AIUsageSqlite1750074241300,
        _1749953500521_AddAgentsSqlite_1.AddAgentsSqlite1749953500521,
        _1749735242946_removeDefaultLocaleFromPlatform_1.RemoveDefaultLocaleFromPlatform1749735242946,
        _1750017482244_AddStepToIssuesTableSqlite_1.AddStepToIssuesTableSqlite1750017482244,
        _1750025280435_MakeStepNameOptionalSqlite_1.MakeStepNameOptionalSqlite1750025280435,
        _1750093133906_RemoveUniqueOnFlowSqlite_1.RemoveUniqueOnFlowSqlite1750093133906,
        _1750364494659_ChangeTodoActivityContentFormatSqlite_1.ChangeTodoActivityContentFormatSqlite1750364494659,
        _1750391313307_RevertDescriptionTodoNamingSqlite_1.RevertDescriptionTodoNamingSqlite1750391313307,
        _1750391974657_RegenerateIssuesTable_1.RegenerateIssuesTable1750391974657,
        _1750712746125_RemoveProjectIdFromIndex_1.RemoveProjectIdFromIndex1750712746125,
        _1751217307674_RevertTodoActivtiesSqlite_1.RevertTodoActivtiesSqlite1751217307674,
        _1751475726665_AddPlatformIdToAIUsageSqlite_1.AddPlatformIdToAIUsageSqlite1751475726665,
        _1751727630516_RemoveTerminationReasonSqlite_1.RemoveTerminationReasonSqlite1751727630516,
        _1751927149586_AddFlowVersionToIssueSqlite_1.AddFlowVersionToIssueSqlite1751927149586,
        _1752004202722_SplitUpPieceMetadataIntoTools_1.SplitUpPieceMetadataIntoTools1752004202722,
        _1752152069517_AddIndexForSchemaVersionInFlowVersionSqlite_1.AddIndexForSchemaVersionInFlowVersionSqlite1752152069517,
        _1752583785385_AddAgentRunsEntitySqlite_1.AddAgentRunsEntitySqlite1752583785385,
        _1752851142438_AddTableAgentsSqlite_1.AddTableAgentsSqlite1752851142438,
        _1753013268133_AddTableAutomationStatusSqlite_1.AddTableAutomationStatusSqlite1753013268133,
        _1753400496920_AddIndexForAgentTableSqlite_1.AddIndexForAgentTableSqlite1753400496920,
        _1753643287673_AddExternalAgentIdSqlite_1.AddExternalAgentIdSqlite1753643287673,
        _1753719777841_AddParentRunIdToFlowRunSqlite_1.AddParentRunIdToFlowRunSqlite1753719777841,
        _1753727589109_AddCascadeOnAgentsSqlite_1.AddCascadeOnAgentsSqlite1753727589109,
        _1753786833156_AddExternalIdToMCPSqlite_1.AddExternalIdToMCPSqlite1753786833156,
        _1754220095236_AddExternalidToMCPToolSQLite_1.AddExternalidToMCPToolSQLite1754220095236,
        _1754477404726_AddTriggerSqlite_1.AddTriggerSqlite1754477404726,
        _1754355397885_AddStepNameToTestInFlowRunEntitySqlite_1.AddStepNameToTestInFlowRunEntitySqlite1754355397885,
        _1754510243053_AddJobIdToTriggerRun_1.AddJobIdToTriggerRun1754510243053,
        _1754863757450_RemoveAgentTestPromptSqlite_1.RemoveAgentTestPromptSqlite1754863757450,
        _1755954639833_RemoveAgentRelationToTablesSqlite_1.RemoveAgentRelationToTablesSqlite1755954639833,
        _1756775080449_AddIndexToIssues_1.AddIndexToIssues1756775080449,
        _1757018637559_AddTriggerNameToTriggerSourceSqlite_1.AddTriggerNameToTriggerSourceSqlite1757018637559,
        _1757555283659_AddFlowIndexToTriggerSource_1.AddFlowIndexToTriggerSource1757555419075,
        _1757560231246_AddIndexOnTriggerRunSqlite_1.AddIndexOnTriggerRunSqlite1757560231246,
        _1758108281602_DeleteHandshakeFromTriggerSourceSqlite_1.DeleteHandshakeFromTriggerSourceSqlite1758108281602,
        _1759392852559_AddIndexForAppEvents_1.AddIndexForAppEvents1759392852559,
        _1759876386359_RemoveDisplayNameSqlite_1.RemoveDisplayNameSqlite1759876386359,
        _1759964539150_AddFlowVersionBackupFileSqlite_1.AddFlowVersionBackupFileSqlite1759964539150,
        _1760346793809_AddRunFlowVersionIdForForeignKeySqlite_1.AddRunFlowVersionIdForForeignKeySqlite1760346793809,
        _1760376811542_RestrictOnDeleteProjectForFlowSqlite_1.RestrictOnDeleteProjectForFlowSqlite1760376811542,
        _1760992394073_RemoveTriggerRunEntity_1.RemoveTriggerRunEntity1760992394073,
        _1761223879376_DeprecateCopilotSQLITE_1.DeprecateCopilotSQLITE1761223879376,
        _1761056855716_RemoveProjectNotifyStatus_1.RemoveProjectNotifyStatus1761056855716,
        _1761428653922_remove_agentid_from_mcp_entity_1.RemoveAgentidFromMcpEntity1761428653922,
        _1761499100171_AddMaximumConcurrentJobsPerProjectSqlite_1.AddMaximumConcurrentJobsPerProjectSqlite1761499100171,
        _1761574814842_RemoveTasksAndTasksLimitSqlite_1.RemoveTasksAndTasksLimitSqlite1761574814842,
        _1762018344394_DeleteLastChangelogDismissedAtSqlite_1.DeleteLastChangelogDismissedAtSqlite1762018344394,
        _1762949199414_AddFailedStepDurationSqlite_1.AddFailedStepDurationSqlite1762949199414,
        _1763243032686_RemoveProjectIdFromPieceMetdataSqlite_1.RemoveProjectIdFromPieceMetdataSqlite1763243032686,
        _1763378269381_AddIconToProjectSqlite_1.AddIconToProjectSqlite1763378269381,
        _1763417279729_RemoveFlowRunDurationSqlite_1.RemoveFlowRunDurationSqlite1763417279729,
        _1763896147042_AddProjectTypeSqlite_1.AddProjectTypeSqlite1763896147042,
        _1764239872251_AddFlowOperationStatusFieldSqlite_1.AddFlowOperationStatusFieldSqlite1764239872251,
        _1764524983756_AddMcpServerSqlite_1.AddMcpServerSqlite1764524983756,
        _1764856239445_addPieceVersionToAppConnection_1.AddPieceVersionToAppConnection1764856239445,
        _1764871079154_FixFlowRunIndexesSqlite_1.FixFlowRunIndexes1764871079154,
        _1765264096034_RemovePlatformSMTP_1.RemovePlatformSMTP1765264096034,
    ];
    var edition = system_1.system.getEdition();
    if (edition !== shared_1.NtEdition.COMMUNITY) {
        throw new Error("Edition ".concat(edition, " not supported in sqlite3 mode"));
    }
    return communityMigrations;
};
var getMigrationConfig = function () {
    var env = system_1.system.getOrThrow(server_shared_1.AppSystemProp.ENVIRONMENT);
    if (env === shared_1.NtEnvironment.TESTING) {
        return {};
    }
    return {
        migrationsRun: true,
        migrationsTransactionMode: 'each',
        migrations: getMigrations(),
    };
};
/**
 * @deprecated SQLite3 is deprecated and only exists for migration purposes. Use PGLite instead.
 */
var createSqlLiteDataSourceForMigrations = function () {
    return new typeorm_1.DataSource(__assign(__assign({ type: 'sqlite', database: (0, exports.getSqliteDatabase)() }, getMigrationConfig()), { entities: [], subscribers: [], synchronize: false }));
};
exports.createSqlLiteDataSourceForMigrations = createSqlLiteDataSourceForMigrations;
