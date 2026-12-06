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
Object.defineProperty(exports, "__esModule", { value: true });
exports.createPostgresDataSource = exports.getMigrations = void 0;
require("pg");
var server_shared_1 = require("@neotrix/server-shared");
var shared_1 = require("@neotrix/shared");
var typeorm_1 = require("typeorm");
var _1685053959806_MakeStripeSubscriptionNullable_1 = require("../ee/database/migrations/postgres/1685053959806-MakeStripeSubscriptionNullable");
var _1685538145476_addTemplates_1 = require("../ee/database/migrations/postgres/1685538145476-addTemplates");
var _1685991260335_ChangeToJsonToPeserveKeys_1 = require("../ee/database/migrations/postgres/1685991260335-ChangeToJsonToPeserveKeys");
var _1686133672743_AddPinnedAndBlogUrlToTemplates_1 = require("../ee/database/migrations/postgres/1686133672743-AddPinnedAndBlogUrlToTemplates");
var _1686154285890_add_pinned_order_1 = require("../ee/database/migrations/postgres/1686154285890-add_pinned_order");
var _1688083336934_AddProjectIdToTemplate_1 = require("../ee/database/migrations/postgres/1688083336934-AddProjectIdToTemplate");
var _1688739844617_AddBillingParameters_1 = require("../ee/database/migrations/postgres/1688739844617-AddBillingParameters");
var _1688943462327_AddAppSumo_1 = require("../ee/database/migrations/postgres/1688943462327-AddAppSumo");
var _1689177797092_AddProjectMembers_1 = require("../ee/database/migrations/postgres/1689177797092-AddProjectMembers");
var _1689336533370_AddTasksPerDays_1 = require("../ee/database/migrations/postgres/1689336533370-AddTasksPerDays");
var _1689806173642_RemoveCalculatedMetrics_1 = require("../ee/database/migrations/postgres/1689806173642-RemoveCalculatedMetrics");
var _1690459469381_AddReferral_1 = require("../ee/database/migrations/postgres/1690459469381-AddReferral");
var _1694379223109_flow_template_add_user_id_and_image_url_1 = require("../ee/database/migrations/postgres/1694379223109-flow-template-add-user-id-and-image-url");
var _1694381968985_project_member_relations_1 = require("../ee/database/migrations/postgres/1694381968985-project-member-relations");
var _1694604120205_AddFeaturedDescriptionAndFlagToTemplates_1 = require("../ee/database/migrations/postgres/1694604120205-AddFeaturedDescriptionAndFlagToTemplates");
var _1694902537045_ModifyBilling_1 = require("../ee/database/migrations/postgres/1694902537045-ModifyBilling");
var _1695916063833_AddDatasourcesLimit_1 = require("../ee/database/migrations/postgres/1695916063833-AddDatasourcesLimit");
var _1697717995884_add_platform_1 = require("../ee/database/migrations/postgres/1697717995884-add-platform");
var _1698077078271_AddCustomDomain_1 = require("../ee/database/migrations/postgres/1698077078271-AddCustomDomain");
var _1744780800000_AddMetadataFieldToFlowTemplates_1 = require("../ee/database/migrations/postgres/1744780800000-AddMetadataFieldToFlowTemplates");
var system_1 = require("../helper/system/system");
var database_connection_1 = require("./database-connection");
var _1696245170061_add_piece_type_and_package_type_to_flow_version_1 = require("./migration/common/1696245170061-add-piece-type-and-package-type-to-flow-version");
var _1696245170062_add_piece_type_and_package_type_to_flow_template_1 = require("./migration/common/1696245170062-add-piece-type-and-package-type-to-flow-template");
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
var _1688922241747_AddAuthToPiecesMetadata_1 = require("./migration/postgres//1688922241747-AddAuthToPiecesMetadata");
var _1674788714498_FlowAndFileProjectId_1 = require("./migration/postgres/1674788714498-FlowAndFileProjectId");
var _1676238396411_initialize_schema_1 = require("./migration/postgres/1676238396411-initialize-schema");
var _1676505294811_encrypt_credentials_1 = require("./migration/postgres/1676505294811-encrypt-credentials");
var _1676649852890_remove_store_action_1 = require("./migration/postgres/1676649852890-remove-store-action");
var _1677286751592_billing_1 = require("./migration/postgres/1677286751592-billing");
var _1677521257188_add_version_to_piece_steps_1 = require("./migration/postgres/1677521257188-add-version-to-piece-steps");
var _1677894800372_product_embed_1 = require("./migration/postgres/1677894800372-product-embed");
var _1678382946390_add_event_routing_1 = require("./migration/postgres/1678382946390-add-event-routing");
var _1678492809093_removeCollectionVersion_1 = require("./migration/postgres/1678492809093-removeCollectionVersion");
var _1678621361185_addtriggerevents_1 = require("./migration/postgres/1678621361185-addtriggerevents");
var _1678928503715_bump_fix_piece_versions_1 = require("./migration/postgres/1678928503715-bump-fix-piece-versions");
var _1679014156667_migrate_schedule_1 = require("./migration/postgres/1679014156667-migrate-schedule");
var _1680563747425_add_notifications_status_1 = require("./migration/postgres/1680563747425-add-notifications-status");
var _1680698259291_create_webhook_simulation_schema_1 = require("./migration/postgres/1680698259291-create-webhook-simulation-schema");
var _1680986182074_RemoveCollections_1 = require("./migration/postgres/1680986182074-RemoveCollections");
var _1681019096716_StoreAllPeriods_1 = require("./migration/postgres/1681019096716-StoreAllPeriods");
var _1681107443963_AddInputUiInfo_1 = require("./migration/postgres/1681107443963-AddInputUiInfo");
var _1683040965874_allow_nullable_store_entry_1 = require("./migration/postgres/1683040965874-allow-nullable-store-entry");
var _1683195711242_rename_notifications_1 = require("./migration/postgres/1683195711242-rename-notifications");
var _1683199709317_list_flow_runs_indices_1 = require("./migration/postgres/1683199709317-list-flow-runs-indices");
var _1683458275525_project_notify_status_not_null_1 = require("./migration/postgres/1683458275525-project-notify-status-not-null");
var _1683552928243_flow_run_pause_metadata_1 = require("./migration/postgres/1683552928243-flow-run-pause-metadata");
var _1683898241599_ChangeVariableSyntax_1 = require("./migration/postgres/1683898241599-ChangeVariableSyntax");
var _1685537054805_piece_metadata_1 = require("./migration/postgres/1685537054805-piece-metadata");
var _1686090319016_AddProjectIdToPieceMetadata_1 = require("./migration/postgres/1686090319016-AddProjectIdToPieceMetadata");
var _1686138629812_unifyPieceName_1 = require("./migration/postgres/1686138629812-unifyPieceName");
var _1687384796637_AddScheduleOptions_1 = require("./migration/postgres/1687384796637-AddScheduleOptions");
var _1689292797727_AddUpdatedByInFlowVersion_1 = require("./migration/postgres/1689292797727-AddUpdatedByInFlowVersion");
var _1689351564290_AddTasksToRun_1 = require("./migration/postgres/1689351564290-AddTasksToRun");
var _1691703023866_add_app_connection_type_to_top_level_1 = require("./migration/postgres/1691703023866-add-app-connection-type-to-top-level");
var _1692106375081_AddTagsToRun_1 = require("./migration/postgres/1692106375081-AddTagsToRun");
var _1693004806926_AddFileToPostgres_1 = require("./migration/postgres/1693004806926-AddFileToPostgres");
var _1693402930301_AddStatusToConnections_1 = require("./migration/postgres/1693402930301-AddStatusToConnections");
var _1693850082449_AddUserMetaInformation_1 = require("./migration/postgres/1693850082449-AddUserMetaInformation");
var _1694367186954_fix_piece_metadata_order_bug_1 = require("./migration/postgres/1694367186954-fix-piece-metadata-order-bug");
var _1694691554696_file_type_compression_1 = require("./migration/postgres/1694691554696-file-type-compression");
var _1694902537040_Chatbot_1 = require("./migration/postgres/1694902537040-Chatbot");
var _1695719749099_AddVisibilityStatusToChatbot_1 = require("./migration/postgres/1695719749099-AddVisibilityStatusToChatbot");
var _1695992551156_add_piece_type_and_package_type_to_piece_metadata_1 = require("./migration/postgres/1695992551156-add-piece-type-and-package-type-to-piece-metadata");
var _1696950789636_add_archive_id_to_piece_metadata_1 = require("./migration/postgres/1696950789636-add-archive-id-to-piece-metadata");
var _1698065083750_add_platform_to_project_1 = require("./migration/postgres/1698065083750-add-platform-to-project");
var _1698323987669_AddTerminationReason_1 = require("./migration/postgres/1698323987669-AddTerminationReason");
var _1698602417745_add_signing_key_1 = require("./migration/postgres/1698602417745-add-signing-key");
var _1698698190965_AddDisplayNameToSigningKey_1 = require("./migration/postgres/1698698190965-AddDisplayNameToSigningKey");
var _1698700720482_managed_authn_initial_1 = require("./migration/postgres/1698700720482-managed-authn-initial");
var _1699221414907_AddOAuth2AppEntiity_1 = require("./migration/postgres/1699221414907-AddOAuth2AppEntiity");
var _1699281870038_add_filtered_pieces_to_platform_1 = require("./migration/postgres/1699281870038-add-filtered-pieces-to-platform");
var _1699491705906_AddSmtpAndPrivacyUrlToPlatform_1 = require("./migration/postgres/1699491705906-AddSmtpAndPrivacyUrlToPlatform");
var _1699901161457_add_platform_id_to_user_1 = require("./migration/postgres/1699901161457-add-platform-id-to-user");
var _1700132368636_RemoveUnusedFieldsinBilling_1 = require("./migration/postgres/1700132368636-RemoveUnusedFieldsinBilling");
var _1700396157624_add_otp_entity_1 = require("./migration/postgres/1700396157624-add-otp-entity");
var _1700406308445_AddPlatformDefaultLanguage_1 = require("./migration/postgres/1700406308445-AddPlatformDefaultLanguage");
var _1700522340280_AddPlatformIdToPieceMetadata_1 = require("./migration/postgres/1700522340280-AddPlatformIdToPieceMetadata");
var _1700751925992_MakeStripeCustomerIdNullable_1 = require("./migration/postgres/1700751925992-MakeStripeCustomerIdNullable");
var _1701084418793_add_state_to_otp_1 = require("./migration/postgres/1701084418793-add-state-to-otp");
var _1701261357197_migrate_ee_users_to_oldest_platform_1 = require("./migration/postgres/1701261357197-migrate-ee-users-to-oldest-platform");
var _1701647565290_ModifyProjectMembersAndRemoveUserId_1 = require("./migration/postgres/1701647565290-ModifyProjectMembersAndRemoveUserId");
var _1701716639135_AddApiKeys_1 = require("./migration/postgres/1701716639135-AddApiKeys");
var _1701794452891_AddEmbeddingFeatureToPlatform_1 = require("./migration/postgres/1701794452891-AddEmbeddingFeatureToPlatform");
var _1701807681821_AddPlatformIdToFile_1 = require("./migration/postgres/1701807681821-AddPlatformIdToFile");
var _1702379794665_remove_flow_instance_1 = require("./migration/postgres/1702379794665-remove-flow-instance");
var _1703411318826_AddPlatformIdToFlowTemplates_1 = require("./migration/postgres/1703411318826-AddPlatformIdToFlowTemplates");
var _1703711596105_RenameAppNameToPieceName_1 = require("./migration/postgres/1703711596105-RenameAppNameToPieceName");
var _1703769034497_AddVerifiedAndChangeStatus_1 = require("./migration/postgres/1703769034497-AddVerifiedAndChangeStatus");
var _1704503804056_AddGitRepoMigrationPostgres_1 = require("./migration/postgres/1704503804056-AddGitRepoMigrationPostgres");
var _1704636362533_AddGitSyncEnabledToPlatform_1 = require("./migration/postgres/1704636362533-AddGitSyncEnabledToPlatform");
var _1704667304953_AddAuthOptionsToPlatform_1 = require("./migration/postgres/1704667304953-AddAuthOptionsToPlatform");
var _1704797979825_AddEnableEmailAuthToPlatform_1 = require("./migration/postgres/1704797979825-AddEnableEmailAuthToPlatform");
var _1705586178452_RemoveUniqueonAppNameAppCredentials_1 = require("./migration/postgres/1705586178452-RemoveUniqueonAppNameAppCredentials");
var _1705969874745_MakePlatformNotNullable_1 = require("./migration/postgres/1705969874745-MakePlatformNotNullable");
var _1707231704973_AddCategoriesToPieceMetadataPostgres_1 = require("./migration/postgres/1707231704973-AddCategoriesToPieceMetadataPostgres");
var _1707614902283_AddAuditEvents_1 = require("./migration/postgres/1707614902283-AddAuditEvents");
var _1708515756040_create_activity_table_1 = require("./migration/postgres/1708515756040-create-activity-table");
var _1708521505204_AddUniqueStoreConstraint_1 = require("./migration/postgres/1708521505204-AddUniqueStoreConstraint");
var _1708529586342_add_length_limits_to_activity_1 = require("./migration/postgres/1708529586342-add-length-limits-to-activity");
var _1708811745694_AddProjectBilling_1 = require("./migration/postgres/1708811745694-AddProjectBilling");
var _1708861032399_add_show_activity_log_to_platform_1 = require("./migration/postgres/1708861032399-add-show-activity-log-to-platform");
var _1709052740378_AddPlatformToPostgres_1 = require("./migration/postgres/1709052740378-AddPlatformToPostgres");
var _1709151540095_add_slug_to_git_repo_1 = require("./migration/postgres/1709151540095-add-slug-to-git-repo");
var _1709500213947_add_user_email_to_referral_1 = require("./migration/postgres/1709500213947-add-user-email-to-referral");
var _1709500873378_DropUnusedPlatformIndex_1 = require("./migration/postgres/1709500873378-DropUnusedPlatformIndex");
var _1709505632771_SetNotNullOnPlatform_1 = require("./migration/postgres/1709505632771-SetNotNullOnPlatform");
var _1709566642531_add_platform_foreign_key_to_project_postgres_1 = require("./migration/postgres/1709566642531-add-platform-foreign-key-to-project-postgres");
var _1709581196564_migrate_webhook_templates_1 = require("./migration/postgres/1709581196564-migrate-webhook-templates");
var _1709641016072_set_flow_version_updated_by_to_null_if_user_is_deleted_postgres_1 = require("./migration/postgres/1709641016072-set-flow-version-updated-by-to-null-if-user-is-deleted-postgres");
var _1709669091258_move_generated_by_from_signing_key_to_audit_event_postgres_1 = require("./migration/postgres/1709669091258-move-generated-by-from-signing-key-to-audit-event-postgres");
var _1709753080714_AddMappingStateToGit_1 = require("./migration/postgres/1709753080714-AddMappingStateToGit");
var _1710098373707_AddAuthorsToPieces_1 = require("./migration/postgres/1710098373707-AddAuthorsToPieces");
var _1710243591721_add_deleted_to_project_postgres_1 = require("./migration/postgres/1710243591721-add-deleted-to-project-postgres");
var _1710720610669_cascade_project_delete_app_credentials_and_connection_key_1 = require("./migration/postgres/1710720610669-cascade-project-delete-app-credentials-and-connection-key");
var _1710720610670_cascade_project_delete_activity_1 = require("./migration/postgres/1710720610670-cascade-project-delete-activity");
var _1711073772867_AddBranchTypeToGit_1 = require("./migration/postgres/1711073772867-AddBranchTypeToGit");
var _1711411372480_migrateInputUiInfo_1 = require("./migration/postgres/1711411372480-migrateInputUiInfo");
var _1711768296861_AddProjectUsageColumnToPiece_1 = require("./migration/postgres/1711768296861-AddProjectUsageColumnToPiece");
var _1712107871405_AddPieceTags_1 = require("./migration/postgres/1712107871405-AddPieceTags");
var _1712279318440_PiecesProjectLimits_1 = require("./migration/postgres/1712279318440-PiecesProjectLimits");
var _1713221809186_RemoveUniqueEmailOnUser_1 = require("./migration/postgres/1713221809186-RemoveUniqueEmailOnUser");
var _1713302610746_AddPlatformRoleToUser_1 = require("./migration/postgres/1713302610746-AddPlatformRoleToUser");
var _1713643694049_AddUniqueNameToFolder_1 = require("./migration/postgres/1713643694049-AddUniqueNameToFolder");
var _1714145914415_AddFeaturesToPlatform_1 = require("./migration/postgres/1714145914415-AddFeaturesToPlatform");
var _1714249840058_UnifyEnterpriseWithCloud_1 = require("./migration/postgres/1714249840058-UnifyEnterpriseWithCloud");
var _1714904516114_AddIssueEntityPostgres_1 = require("./migration/postgres/1714904516114-AddIssueEntityPostgres");
var _1716989780835_AddAlertsEntityPostgres_1 = require("./migration/postgres/1716989780835-AddAlertsEntityPostgres");
var _1717370717678_AddPremiumPiecesColumnPostgres_1 = require("./migration/postgres/1717370717678-AddPremiumPiecesColumnPostgres");
var _1717960689650_AddUserInvitation_1 = require("./migration/postgres/1717960689650-AddUserInvitation");
var _1717961669938_ModifyProjectMembers_1 = require("./migration/postgres/1717961669938-ModifyProjectMembers");
var _1720101280025_AddWorkerMachine_1 = require("./migration/postgres/1720101280025-AddWorkerMachine");
var _1723489038729_MigrateAuditEventSchema_1 = require("./migration/postgres/1723489038729-MigrateAuditEventSchema");
var _1725113652923_AddAnalyticsToPlatform_1 = require("./migration/postgres/1725113652923-AddAnalyticsToPlatform");
var _1725639666232_LogFileRelationWithFlowRun_1 = require("./migration/postgres/1725639666232-LogFileRelationWithFlowRun");
var _1725699690971_AddLogsFileIdIndex_1 = require("./migration/postgres/1725699690971-AddLogsFileIdIndex");
var _1726364421096_SupportS3Files_1 = require("./migration/postgres/1726364421096-SupportS3Files");
var _1726445983043_AddAiProviderTable_1 = require("./migration/postgres/1726445983043-AddAiProviderTable");
var _1726446092010_AddAiTokensForProjectPlan_1 = require("./migration/postgres/1726446092010-AddAiTokensForProjectPlan");
var _1727865841722_RemovePremiumPieces_1 = require("./migration/postgres/1727865841722-RemovePremiumPieces");
var _1729602169179_MigrateSMTPInPlatform_1 = require("./migration/postgres/1729602169179-MigrateSMTPInPlatform");
var _1729776414647_AddPinnedPieces_1 = require("./migration/postgres/1729776414647-AddPinnedPieces");
var _1730123432651_AddConnectionOwner_1 = require("./migration/postgres/1730123432651-AddConnectionOwner");
var _1730627612799_AppConnectionsSetNull_1 = require("./migration/postgres/1730627612799-AppConnectionsSetNull");
var _1730760434336_AddFlowSchemaVersion_1 = require("./migration/postgres/1730760434336-AddFlowSchemaVersion");
var _1731247581852_StoreTriggerEventsInFile_1 = require("./migration/postgres/1731247581852-StoreTriggerEventsInFile");
var _1731424289830_CreateProjectRoleTable_1 = require("./migration/postgres/1731424289830-CreateProjectRoleTable");
var _1731428722977_MigrateConnectionNames_1 = require("./migration/postgres/1731428722977-MigrateConnectionNames");
var _1731532843905_AddGlobalConnectionsAndRbacForPlatform_1 = require("./migration/postgres/1731532843905-AddGlobalConnectionsAndRbacForPlatform");
var _1731711188507_AddAuditLogIndicies_1 = require("./migration/postgres/1731711188507-AddAuditLogIndicies");
var _1732324567513_AddIndiciesToRunAndTriggerData_1 = require("./migration/postgres/1732324567513-AddIndiciesToRunAndTriggerData");
var _1732790673766_AddProjectRelationInUserInvitation_1 = require("./migration/postgres/1732790673766-AddProjectRelationInUserInvitation");
var _1734355488179_TablesProduct_1 = require("./migration/postgres/1734355488179-TablesProduct");
var _1734418823028_CreateProjectReleaseTable_1 = require("./migration/postgres/1734418823028-CreateProjectReleaseTable");
var _1734439097357_RemoveWorkerType_1 = require("./migration/postgres/1734439097357-RemoveWorkerType");
var _1734479886363_AddCopilotSettings_1 = require("./migration/postgres/1734479886363-AddCopilotSettings");
var _1734969829406_FieldAndRecordAndCell_ProjectId_1 = require("./migration/postgres/1734969829406-FieldAndRecordAndCell_ProjectId");
var _1734971881345_AddPlatformBilling_1 = require("./migration/postgres/1734971881345-AddPlatformBilling");
var _1735057498882_AddCellUniqueIndex_1 = require("./migration/postgres/1735057498882-AddCellUniqueIndex");
var _1735262417593_AddExternalIdForFlow_1 = require("./migration/postgres/1735262417593-AddExternalIdForFlow");
var _1735267452262_AddEnvironmentsEnabled_1 = require("./migration/postgres/1735267452262-AddEnvironmentsEnabled");
var _1735590074879_AddUserIdentity_1 = require("./migration/postgres/1735590074879-AddUserIdentity");
var _1736607721367_RemoveUnusedProjectBillingFields_1 = require("./migration/postgres/1736607721367-RemoveUnusedProjectBillingFields");
var _1736813103505_RenameGitRepoPermission_1 = require("./migration/postgres/1736813103505-RenameGitRepoPermission");
var _1739546878775_RestrictPieces_1 = require("./migration/postgres/1739546878775-RestrictPieces");
var _1741357285896_ProjectIdNullableInTemplate_1 = require("./migration/postgres/1741357285896-ProjectIdNullableInTemplate");
var _1741669458075_CreateTableWebhooks_1 = require("./migration/postgres/1741669458075-CreateTableWebhooks");
var _1741963410825_UpdateNotifyStatusOnEmbedding_1 = require("./migration/postgres/1741963410825-UpdateNotifyStatusOnEmbedding");
var _1742304857701_AddManualTaskTable_1 = require("./migration/postgres/1742304857701-AddManualTaskTable");
var _1742305104390_AddManualTaskCommentTable_1 = require("./migration/postgres/1742305104390-AddManualTaskCommentTable");
var _1742395892304_AddDataColumnToFieldEntity_1 = require("./migration/postgres/1742395892304-AddDataColumnToFieldEntity");
var _1742432827826_ChangeManualTasksToTodo_1 = require("./migration/postgres/1742432827826-ChangeManualTasksToTodo");
var _1742433144687_ChangeManualTasksCommentsToTodoComments_1 = require("./migration/postgres/1742433144687-ChangeManualTasksCommentsToTodoComments");
var _1742991137557_RenameApprovalUrlToResolveUrl_1 = require("./migration/postgres/1742991137557-RenameApprovalUrlToResolveUrl");
var _1743128816786_AddMCP_1 = require("./migration/postgres/1743128816786-AddMCP");
var _1743780156664_AddMetadataFields_1 = require("./migration/postgres/1743780156664-AddMetadataFields");
var _1744053592923_AddLastChangelogDismissed_1 = require("./migration/postgres/1744053592923-AddLastChangelogDismissed");
var _1744187975994_AddRecordIndexForTableIdAndProjectIdAndRecordId_1 = require("./migration/postgres/1744187975994-AddRecordIndexForTableIdAndProjectIdAndRecordId");
var _1744822233873_AddMcpPiece_1 = require("./migration/postgres/1744822233873-AddMcpPiece");
var _1745272231418_RenameTodoPostiveVariantName_1 = require("./migration/postgres/1745272231418-RenameTodoPostiveVariantName");
var _1745530653784_AddConnectionIdsToFlowVersion_1 = require("./migration/postgres/1745530653784-AddConnectionIdsToFlowVersion");
var _1746356907629_AddExternalIdForTablesAndFields_1 = require("./migration/postgres/1746356907629-AddExternalIdForTablesAndFields");
var _1746531094548_MakeExternalIdNotNullable_1 = require("./migration/postgres/1746531094548-MakeExternalIdNotNullable");
var _1746543299109_ChangeMcpPieceForeignKey_1 = require("./migration/postgres/1746543299109-ChangeMcpPieceForeignKey");
var _1746714836833_AddI18nColumnToPieceMetadata_1 = require("./migration/postgres/1746714836833-AddI18nColumnToPieceMetadata");
var _1746848208563_AddHandshakeConfigurationToFlow_1 = require("./migration/postgres/1746848208563-AddHandshakeConfigurationToFlow");
var _1747095861746_AddOrderToFolder_1 = require("./migration/postgres/1747095861746-AddOrderToFolder");
var _1747819919988_RenameProjectBillingToPlatformPLan_1 = require("./migration/postgres/1747819919988-RenameProjectBillingToPlatformPLan");
var _1747921788059_AddLimitsOnPlatformPlan_1 = require("./migration/postgres/1747921788059-AddLimitsOnPlatformPlan");
var _1748352614033_AddMcpToolEntity_1 = require("./migration/postgres/1748352614033-AddMcpToolEntity");
var _1748358415599_AddMcpRunEntity_1 = require("./migration/postgres/1748358415599-AddMcpRunEntity");
var _1748456786940_AddAgentsModule_1 = require("./migration/postgres/1748456786940-AddAgentsModule");
var _1748525529096_AddTodoActivity_1 = require("./migration/postgres/1748525529096-AddTodoActivity");
var _1748549003744_AddPlanNameOnPlatformPlan_1 = require("./migration/postgres/1748549003744-AddPlanNameOnPlatformPlan");
var _1748565250553_AddCreatedByUserIdInTodo_1 = require("./migration/postgres/1748565250553-AddCreatedByUserIdInTodo");
var _1748573003639_AddTodoEnvironment_1 = require("./migration/postgres/1748573003639-AddTodoEnvironment");
var _1748871900624_AIProviderRedactorPostgres_ts_1 = require("./migration/postgres/1748871900624-AIProviderRedactorPostgres.ts");
var _1748996336492_MigrateMcpFlowsToBeTools_1 = require("./migration/postgres/1748996336492-MigrateMcpFlowsToBeTools");
var _1749128866314_AddMcpToolFlowCascadeDelete_1 = require("./migration/postgres/1749128866314-AddMcpToolFlowCascadeDelete");
var _1749405724276_AddAgents_1 = require("./migration/postgres/1749405724276-AddAgents");
var _1749733527371_removeDefaultLocaleFromPlatform_1 = require("./migration/postgres/1749733527371-removeDefaultLocaleFromPlatform");
var _1749859119064_AddAgentOutput_1 = require("./migration/postgres/1749859119064-AddAgentOutput");
var _1749917984363_AddAgentsLimitToPlatformPlan_1 = require("./migration/postgres/1749917984363-AddAgentsLimitToPlatformPlan");
var _1750017637712_AddStepToIssuesTable_1 = require("./migration/postgres/1750017637712-AddStepToIssuesTable");
var _1750025401754_MakeStepNameOptional_1 = require("./migration/postgres/1750025401754-MakeStepNameOptional");
var _1750090291551_AIUsagePostgres_1 = require("./migration/postgres/1750090291551-AIUsagePostgres");
var _1750093037011_RemoveUniqueOnFlow_1 = require("./migration/postgres/1750093037011-RemoveUniqueOnFlow");
var _1750354589729_ChangeTodoActivityContentFormat_1 = require("./migration/postgres/1750354589729-ChangeTodoActivityContentFormat");
var _1750389164014_RevertDescriptionTodoNaming_1 = require("./migration/postgres/1750389164014-RevertDescriptionTodoNaming");
var _1750392148590_RegenerateIssuesTable_1 = require("./migration/postgres/1750392148590-RegenerateIssuesTable");
var _1750526457504_AddPlatformIdToAiUsage_1 = require("./migration/postgres/1750526457504-AddPlatformIdToAiUsage");
var _1750704192423_addBillingCycleDates_1 = require("./migration/postgres/1750704192423-addBillingCycleDates");
var _1750720173459_replaceTasksLimitWithIncludedTasks_1 = require("./migration/postgres/1750720173459-replaceTasksLimitWithIncludedTasks");
var _1750722071472_renameIncludedTasksToTasksLimit_1 = require("./migration/postgres/1750722071472-renameIncludedTasksToTasksLimit");
var _1751021111433_addPaymentMethodToPlatformPlan_1 = require("./migration/postgres/1751021111433-addPaymentMethodToPlatformPlan");
var _1751217652277_RevertTodoActivties_1 = require("./migration/postgres/1751217652277-RevertTodoActivties");
var _1751309258332_AddAgentsEnabledToPlatformPlan_1 = require("./migration/postgres/1751309258332-AddAgentsEnabledToPlatformPlan");
var _1751394161203_AddTrialFlagInPlatform_1 = require("./migration/postgres/1751394161203-AddTrialFlagInPlatform");
var _1751404517528_update_ai_credits_1 = require("./migration/postgres/1751404517528-update-ai-credits");
var _1751466404493_add_ai_overage_state_1 = require("./migration/postgres/1751466404493-add-ai-overage-state");
var _1751728035816_RemoveTerminationReason_1 = require("./migration/postgres/1751728035816-RemoveTerminationReason");
var _1751878623268_AddLockedColumnToProjectPlan_1 = require("./migration/postgres/1751878623268-AddLockedColumnToProjectPlan");
var _1751927222122_AddFlowVersionToIssue_1 = require("./migration/postgres/1751927222122-AddFlowVersionToIssue");
var _1751989232042_AddMcpsEnabled_1 = require("./migration/postgres/1751989232042-AddMcpsEnabled");
var _1752151941009_AddIndexForSchemaVersionInFlowVersion_1 = require("./migration/postgres/1752151941009-AddIndexForSchemaVersionInFlowVersion");
var _1752511716028_AddCreatedToFlowVersionFlowIdIdxPostgres_1 = require("./migration/postgres/1752511716028-AddCreatedToFlowVersionFlowIdIdxPostgres");
var _1752583341290_AddAgentRunsEntityPostgres_1 = require("./migration/postgres/1752583341290-AddAgentRunsEntityPostgres");
var _1753091760355_AddPlatformAnalyticsReportEntity_1 = require("./migration/postgres/1753091760355-AddPlatformAnalyticsReportEntity");
var _1753315220453_AddAgentIdToTable_1 = require("./migration/postgres/1753315220453-AddAgentIdToTable");
var _1753366163403_MakeTriggerNullable_1 = require("./migration/postgres/1753366163403-MakeTriggerNullable");
var _1753400133786_AddIndexForAgentTable_1 = require("./migration/postgres/1753400133786-AddIndexForAgentTable");
var _1753624069238_AddAIUsageMetadatapostgres_1 = require("./migration/postgres/1753624069238-AddAIUsageMetadatapostgres");
var _1753641361099_AddExternalIdToAgentId_1 = require("./migration/postgres/1753641361099-AddExternalIdToAgentId");
var _1753699877817_AddParentRunIdToFlowRun_1 = require("./migration/postgres/1753699877817-AddParentRunIdToFlowRun");
var _1753727379513_AddCascadeOnAgents_1 = require("./migration/postgres/1753727379513-AddCascadeOnAgents");
var _1753787093467_AddExternalIdToMCPPostgres_1 = require("./migration/postgres/1753787093467-AddExternalIdToMCPPostgres");
var _1754214833292_AddExternalidToMCPToolPostgres_1 = require("./migration/postgres/1754214833292-AddExternalidToMCPToolPostgres");
var _1754330492027_AddStepNameToTestInFlowRunEntity_1 = require("./migration/postgres/1754330492027-AddStepNameToTestInFlowRunEntity");
var _1754478770608_AddTriggerSource_1 = require("./migration/postgres/1754478770608-AddTriggerSource");
var _1754510611628_AddJobIdToTriggerRun_1 = require("./migration/postgres/1754510611628-AddJobIdToTriggerRun");
var _1754559781173_addBillingCycle_1 = require("./migration/postgres/1754559781173-addBillingCycle");
var _1754852385518_EligibileForTrial_1 = require("./migration/postgres/1754852385518-EligibileForTrial");
var _1754863565929_RemoveAgentTestPrompt_1 = require("./migration/postgres/1754863565929-RemoveAgentTestPrompt");
var _1755954192258_RemoveAgentRelationToTables_1 = require("./migration/postgres/1755954192258-RemoveAgentRelationToTables");
var _1757018269905_AddTriggerNameToTriggerSource_1 = require("./migration/postgres/1757018269905-AddTriggerNameToTriggerSource");
var _1757557714045_AddIndexOnTriggerRun_1 = require("./migration/postgres/1757557714045-AddIndexOnTriggerRun");
var _1758108135968_DeleteHandshakeFromTriggerSource_1 = require("./migration/postgres/1758108135968-DeleteHandshakeFromTriggerSource");
var _1759772332795_RemoveFlowRunDisplayName_1 = require("./migration/postgres/1759772332795-RemoveFlowRunDisplayName");
var _1759964470862_AddFlowVersionBackupFile_1 = require("./migration/postgres/1759964470862-AddFlowVersionBackupFile");
var _1760346454506_AddRunFlowVersionIdForForeignKeyPostgres_1 = require("./migration/postgres/1760346454506-AddRunFlowVersionIdForForeignKeyPostgres");
var _1760376319952_RestrictOnDeleteProjectForFlow_1 = require("./migration/postgres/1760376319952-RestrictOnDeleteProjectForFlow");
var _1760452015041_remove_agentid_from_mcp_entity_1 = require("./migration/postgres/1760452015041-remove-agentid-from-mcp-entity");
var _1760607967671_remove_agent_limit_from_platfrom_plan_entity_1 = require("./migration/postgres/1760607967671-remove-agent-limit-from-platfrom-plan-entity");
var _1760993216501_RemoveTriggerRunEntity_1 = require("./migration/postgres/1760993216501-RemoveTriggerRunEntity");
var _1760998784106_AddDedicatedWorkersToPlatformPlanPostgres_1 = require("./migration/postgres/1760998784106-AddDedicatedWorkersToPlatformPlanPostgres");
var _1761056570728_RemoveProjectNotifyStatus_1 = require("./migration/postgres/1761056570728-RemoveProjectNotifyStatus");
var _1761221158764_DeprecateCopilot_1 = require("./migration/postgres/1761221158764-DeprecateCopilot");
var _1761245180906_AddMaximumConcurrentJobsPerProject_1 = require("./migration/postgres/1761245180906-AddMaximumConcurrentJobsPerProject");
var _1761570485475_RemoveTasksAndTasksLimit_1 = require("./migration/postgres/1761570485475-RemoveTasksAndTasksLimit");
var _1761588441492_remove_eligible_for_trial_1 = require("./migration/postgres/1761588441492-remove-eligible-for-trial");
var _1761668284685_AddRunUsageForPlatformAnalyticsReport_1 = require("./migration/postgres/1761668284685-AddRunUsageForPlatformAnalyticsReport");
var _1761762177701_remove_user_seats_limit_column_1 = require("./migration/postgres/1761762177701-remove-user-seats-limit-column");
var _1762018344394_DeleteLastChangelogDismissedAt_1 = require("./migration/postgres/1762018344394-DeleteLastChangelogDismissedAt");
var _1762103191643_remove_mcp_and_tables_limits_and_billing_cycles_1 = require("./migration/postgres/1762103191643-remove-mcp-and-tables-limits-and-billing-cycles");
var _1762358403172_RemoveProjectIdFromPieceMetadata_1 = require("./migration/postgres/1762358403172-RemoveProjectIdFromPieceMetadata");
var _1762709208569_remove_unused_payment_method_coloumn_1 = require("./migration/postgres/1762709208569-remove-unused-payment-method-coloumn");
var _1762886424449_AddFailedStepAndDurationToRunPostgres_1 = require("./migration/postgres/1762886424449-AddFailedStepAndDurationToRunPostgres");
var _1763377380235_AddIconToProject_1 = require("./migration/postgres/1763377380235-AddIconToProject");
var _1763378445659_RemoveDurationAndAddArchivedAtIdxPostgres_1 = require("./migration/postgres/1763378445659-RemoveDurationAndAddArchivedAtIdxPostgres");
var _1763378445660_AddLastUsedAtToApiKey_1 = require("./migration/postgres/1763378445660-AddLastUsedAtToApiKey");
var _1763644863137_AddProjectType_1 = require("./migration/postgres/1763644863137-AddProjectType");
var _1764079041445_AddFlowOperationStatusField_1 = require("./migration/postgres/1764079041445-AddFlowOperationStatusField");
var _1764100884963_RenameManageProjectsToTeamProjectLimits_1 = require("./migration/postgres/1764100884963-RenameManageProjectsToTeamProjectLimits");
var _1764606838149_AddMcpServer_1 = require("./migration/postgres/1764606838149-AddMcpServer");
var _1764777773932_CreateTemplateTable_1 = require("./migration/postgres/1764777773932-CreateTemplateTable");
var _1764841091811_addPieceVersionToAppConnection_1 = require("./migration/postgres/1764841091811-addPieceVersionToAppConnection");
var _1764866386989_DropProjectIdFromPieceMetadata_1 = require("./migration/postgres/1764866386989-DropProjectIdFromPieceMetadata");
var _1764867709704_UnifyCommunityWithEnterprise_1 = require("./migration/postgres/1764867709704-UnifyCommunityWithEnterprise");
var _1764945141702_RemovePlatformSMTP_1 = require("./migration/postgres/1764945141702-RemovePlatformSMTP");
var _1765107860778_AddPersonalProjectsForAllUsers_1 = require("./migration/postgres/1765107860778-AddPersonalProjectsForAllUsers");
var _1765109187883_AddOpenRouterKeyToPlatformPlan_1 = require("./migration/postgres/1765109187883-AddOpenRouterKeyToPlatformPlan");
var _1765308234291_MigrateSqliteToPglite_1 = require("./migration/postgres/1765308234291-MigrateSqliteToPglite");
var _1765325909187_AddLastActiveToUser_1 = require("./migration/postgres/1765325909187-AddLastActiveToUser");
var _1765461560795_AddStepsExecutedAndAICreditsToFlowRun_1 = require("./migration/postgres/1765461560795-AddStepsExecutedAndAICreditsToFlowRun");
var _1765709274266_ChangeTeamsToPersonalInCommunity_1 = require("./migration/postgres/1765709274266-ChangeTeamsToPersonalInCommunity");
var _1765732721451_AddMinutesSavedToFlowForAnalytics_1 = require("./migration/postgres/1765732721451-AddMinutesSavedToFlowForAnalytics");
var _1765757655723_add_display_name_to_ai_providers_1 = require("./migration/postgres/1765757655723-add-display-name-to-ai-providers");
var _1765894492098_AddTemplateStatus_1 = require("./migration/postgres/1765894492098-AddTemplateStatus");
var _1765993826655_MigrateOldTemplatesToNewSchema_1 = require("./migration/postgres/1765993826655-MigrateOldTemplatesToNewSchema");
var _1766015156683_DropLegacyTables_1 = require("./migration/postgres/1766015156683-DropLegacyTables");
var _1766072572000_RecreateMcpToolTable_1 = require("./migration/postgres/1766072572000-RecreateMcpToolTable");
var _1766094015801_removeOpenRounterKeysFromPlatformPlan_1 = require("./migration/postgres/1766094015801-removeOpenRounterKeysFromPlatformPlan");
var _1766186963979_addPlatformAiCreditsPaymentTable_1 = require("./migration/postgres/1766186963979-addPlatformAiCreditsPaymentTable");
var _1766328841463_addAuthConfigInAiProviders_1 = require("./migration/postgres/1766328841463-addAuthConfigInAiProviders");
var _1766375959255_PlatformIdAndProviderUnique_1 = require("./migration/postgres/1766375959255-PlatformIdAndProviderUnique");
var _1771996800000_AddCredentialTable_1 = require("./migration/postgres/1771996800000-AddCredentialTable");
var getSslConfig = function () {
    var _a;
    var useSsl = system_1.system.get(server_shared_1.AppSystemProp.POSTGRES_USE_SSL);
    if (useSsl === 'true') {
        return {
            ca: (_a = system_1.system.get(server_shared_1.AppSystemProp.POSTGRES_SSL_CA)) === null || _a === void 0 ? void 0 : _a.replace(/\\n/g, '\n'),
        };
    }
    return false;
};
var getMigrations = function () {
    var migrations = [
        _1674788714498_FlowAndFileProjectId_1.FlowAndFileProjectId1674788714498,
        _1676238396411_initialize_schema_1.initializeSchema1676238396411,
        _1676505294811_encrypt_credentials_1.encryptCredentials1676505294811,
        _1676649852890_remove_store_action_1.removeStoreAction1676649852890,
        _1677286751592_billing_1.billing1677286751592,
        _1677521257188_add_version_to_piece_steps_1.addVersionToPieceSteps1677521257188,
        _1677894800372_product_embed_1.productEmbed1677894800372,
        _1678621361185_addtriggerevents_1.addtriggerevents1678621361185,
        _1678492809093_removeCollectionVersion_1.removeCollectionVersion1678492809093,
        _1678382946390_add_event_routing_1.addEventRouting1678382946390,
        _1678928503715_bump_fix_piece_versions_1.bumpFixPieceVersions1678928503715,
        _1679014156667_migrate_schedule_1.migrateSchedule1679014156667,
        _1680563747425_add_notifications_status_1.addNotificationsStatus1680563747425,
        _1681107443963_AddInputUiInfo_1.AddInputUiInfo1681107443963,
        _1680698259291_create_webhook_simulation_schema_1.CreateWebhookSimulationSchema1680698259291,
        _1680986182074_RemoveCollections_1.RemoveCollections1680986182074,
        _1681019096716_StoreAllPeriods_1.StoreAllPeriods1681019096716,
        _1683040965874_allow_nullable_store_entry_1.AllowNullableStoreEntryAndTrigger1683040965874,
        _1683195711242_rename_notifications_1.RenameNotifications1683195711242,
        _1683199709317_list_flow_runs_indices_1.ListFlowRunsIndices1683199709317,
        _1683458275525_project_notify_status_not_null_1.ProjectNotifyStatusNotNull1683458275525,
        _1683552928243_flow_run_pause_metadata_1.FlowRunPauseMetadata1683552928243,
        _1683898241599_ChangeVariableSyntax_1.ChangeVariableSyntax1683898241599,
        _1685537054805_piece_metadata_1.PieceMetadata1685537054805,
        _1686090319016_AddProjectIdToPieceMetadata_1.AddProjectIdToPieceMetadata1686090319016,
        _1686138629812_unifyPieceName_1.UnifyPieceName1686138629812,
        _1687384796637_AddScheduleOptions_1.AddScheduleOptions1687384796637,
        _1688922241747_AddAuthToPiecesMetadata_1.AddAuthToPiecesMetadata1688922241747,
        _1689292797727_AddUpdatedByInFlowVersion_1.AddUpdatedByInFlowVersion1689292797727,
        _1689351564290_AddTasksToRun_1.AddTasksToRun1689351564290,
        _1691703023866_add_app_connection_type_to_top_level_1.AddAppConnectionTypeToTopLevel1691703023866,
        _1692106375081_AddTagsToRun_1.AddTagsToRun1692106375081,
        _1693004806926_AddFileToPostgres_1.AddFileToPostgres1693004806926,
        _1693402930301_AddStatusToConnections_1.AddStatusToConnections1693402930301,
        _1693850082449_AddUserMetaInformation_1.AddUserMetaInformation1693850082449,
        _1694367186954_fix_piece_metadata_order_bug_1.FixPieceMetadataOrderBug1694367186954,
        _1694691554696_file_type_compression_1.FileTypeCompression1694691554696,
        _1694902537040_Chatbot_1.Chatbot1694902537040,
        _1695719749099_AddVisibilityStatusToChatbot_1.AddVisibilityStatusToChatbot1695719749099,
        _1695992551156_add_piece_type_and_package_type_to_piece_metadata_1.AddPieceTypeAndPackageTypeToPieceMetadata1695992551156,
        _1696245170061_add_piece_type_and_package_type_to_flow_version_1.AddPieceTypeAndPackageTypeToFlowVersion1696245170061,
        _1696950789636_add_archive_id_to_piece_metadata_1.AddArchiveIdToPieceMetadata1696950789636,
        _1697969398200_store_code_inside_flow_1.StoreCodeInsideFlow1697969398200,
        _1698065083750_add_platform_to_project_1.AddPlatformToProject1698065083750,
        _1698323987669_AddTerminationReason_1.AddTerminationReason1698323987669,
        _1698700720482_managed_authn_initial_1.ManagedAuthnInitial1698700720482,
        _1699818680567_update_user_status_rename_shadow_to_invited_1.UpdateUserStatusRenameShadowToInvited1699818680567,
        _1699901161457_add_platform_id_to_user_1.AddPlatformIdToUser1699901161457,
        _1700522340280_AddPlatformIdToPieceMetadata_1.AddPlatformIdToPieceMetadata1700522340280,
        _1701096458822_add_partial_unique_index_for_email_and_platform_id_is_null_1.AddPartialUniqueIndexForEmailAndPlatformIdIsNull1701096458822,
        _1701807681821_AddPlatformIdToFile_1.AddPlatformIdToFile1701807681821,
        _1702379794665_remove_flow_instance_1.RemoveFlowInstance1702379794665,
        _1703711596105_RenameAppNameToPieceName_1.RenameAppNameToPieceName1703711596105,
        _1703769034497_AddVerifiedAndChangeStatus_1.AddVerifiedAndChangeStatus1703769034497,
        _1707087022764_add_trigger_test_strategy_1.AddTriggerTestStrategy1707087022764,
        _1707231704973_AddCategoriesToPieceMetadataPostgres_1.AddCategoriesToPieceMetadataPostgres1707231704973,
        _1708521505204_AddUniqueStoreConstraint_1.AddUniqueStoreConstraint1708521505204,
        _1709641016072_set_flow_version_updated_by_to_null_if_user_is_deleted_postgres_1.SetFlowVersionUpdatedByToNullIfUserIsDeletedPostgres1709641016072,
        _1709581196563_migrate_webhook_1.MigrateWebhook1709581196563,
        _1710098373707_AddAuthorsToPieces_1.AddAuthorsToPieces1710098373707,
        _1710243591721_add_deleted_to_project_postgres_1.AddDeletedToProjectPostgres1710243591721,
        _1711411372480_migrateInputUiInfo_1.MigrateInputUiInfo1711411372480,
        _1711768296861_AddProjectUsageColumnToPiece_1.AddProjectUsageColumnToPiece1711768296861,
        _1712107871405_AddPieceTags_1.AddPieceTags1712107871405,
        _1713221809186_RemoveUniqueEmailOnUser_1.RemoveUniqueEmailOnUser1713221809186,
        _1713302610746_AddPlatformRoleToUser_1.AddPlatformRoleToUser1713302610746,
        _1713643694049_AddUniqueNameToFolder_1.AddUniqueNameToFolder1713643694049,
        _1714145914415_AddFeaturesToPlatform_1.AddFeaturesToPlatform1714145914415,
        _1714904516114_AddIssueEntityPostgres_1.AddIssueEntityPostgres1714904516114,
        _1716105958530_RemoveShowActivityLog_1.RemoveShowActivityLog1716105958530,
        _1716725027424_AddDurationForRuns_1.AddDurationForRuns1716725027424,
        _1716989780835_AddAlertsEntityPostgres_1.AddAlertsEntityPostgres1716989780835,
        _1717960689650_AddUserInvitation_1.AddUserInvitation1717960689650,
        _1717370717678_AddPremiumPiecesColumnPostgres_1.AddPremiumPiecesColumnPostgres1717370717678,
        _1720101280025_AddWorkerMachine_1.AddWorkerMachine1720101280025,
        _1723549873495_ChangeEventRoutingConstraint_1.ChangeEventRoutingConstraint1723549873495,
        _1725113652923_AddAnalyticsToPlatform_1.AddAnalyticsToPlatform1725113652923,
        _1725570317713_RemoveUniqueConstraintOnStepFile_1.RemoveUniqueConstraintOnStepFile1725570317713,
        _1725639666232_LogFileRelationWithFlowRun_1.LogFileRelationWithFlowRun1725639666232,
        _1725699690971_AddLogsFileIdIndex_1.AddLogsFileIdIndex1725699690971,
        _1726445983043_AddAiProviderTable_1.AddAiProviderTable1726445983043,
        _1726364421096_SupportS3Files_1.SupportS3Files1726364421096,
        _1727130193726_AddUserSessionId_1.AddUserSessionId1727130193726,
        _1727865841722_RemovePremiumPieces_1.RemovePremiumPieces1727865841722,
        _1728827704109_AddLicenseKeyIntoPlatform_1.AddLicenseKeyIntoPlatform1728827704109,
        _1729098769827_ChangeProjectUniqueConstraintToPartialIndex_1.ChangeProjectUniqueConstraintToPartialIndex1729098769827,
        _1729602169179_MigrateSMTPInPlatform_1.MigrateSMTPInPlatform1729602169179,
        _1729776414647_AddPinnedPieces_1.AddPinnedPieces1729776414647,
        _1730123432651_AddConnectionOwner_1.AddConnectionOwner1730123432651,
        _1730627612799_AppConnectionsSetNull_1.AppConnectionsSetNull1730627612799,
        _1730760434336_AddFlowSchemaVersion_1.AddFlowSchemaVersion1730760434336,
        _1731019013340_switch_to_router_1.SwitchToRouter1731019013340,
        _1731247581852_StoreTriggerEventsInFile_1.StoreTriggerEventsInFile1731247581852,
        _1731424289830_CreateProjectRoleTable_1.CreateProjectRoleTable1731424289830,
        _1731428722977_MigrateConnectionNames_1.MigrateConnectionNames1731428722977,
        _1731532843905_AddGlobalConnectionsAndRbacForPlatform_1.AddGlobalConnectionsAndRbacForPlatform1731532843905,
        _1732324567513_AddIndiciesToRunAndTriggerData_1.AddIndiciesToRunAndTriggerData1732324567513,
        _1732790673766_AddProjectRelationInUserInvitation_1.AddProjectRelationInUserInvitation1732790412900,
        _1734355488179_TablesProduct_1.TablesProduct1734355488179,
        _1734439097357_RemoveWorkerType_1.RemoveWorkerType1734439097357,
        _1734969829406_FieldAndRecordAndCell_ProjectId_1.FieldAndRecordAndCellProjectId1734969829406,
        _1735057498882_AddCellUniqueIndex_1.AddCellUniqueIndex1735057498882,
        _1734479886363_AddCopilotSettings_1.AddCopilotSettings1734479886363,
        _1735262417593_AddExternalIdForFlow_1.AddExternalIdForFlow1735262417593,
        _1735267452262_AddEnvironmentsEnabled_1.AddEnvironmentsEnabled1735267452262,
        _1735590074879_AddUserIdentity_1.AddUserIdentity1735590074879,
        _1736813103505_RenameGitRepoPermission_1.RenameGitRepoPermission1736813103505,
        _1739546878775_RestrictPieces_1.RestrictPieces1739546878775,
        _1741669458075_CreateTableWebhooks_1.CreateTableWebhooks1741669458075,
        _1742395892304_AddDataColumnToFieldEntity_1.AddDataColumnToFieldEntity1742395892304,
        _1742304857701_AddManualTaskTable_1.AddManualTaskTable1742304857701,
        _1742432827826_ChangeManualTasksToTodo_1.ChangeManualTasksToTodo1742432827826,
        _1743128816786_AddMCP_1.AddMCP1743128816786,
        _1742991137557_RenameApprovalUrlToResolveUrl_1.RenameApprovalUrlToResolveUrl1742991137557,
        _1743780156664_AddMetadataFields_1.AddMetadataFields1743780156664,
        _1744187975994_AddRecordIndexForTableIdAndProjectIdAndRecordId_1.AddRecordIndexForTableIdAndProjectIdAndRecordId1744187975994,
        _1744053592923_AddLastChangelogDismissed_1.AddLastChangelogDismissed1744053592923,
        _1744822233873_AddMcpPiece_1.AddMcpPiece1744822233873,
        _1745272231418_RenameTodoPostiveVariantName_1.RenameTodoPostiveVariantName1745272231418,
        _1745530653784_AddConnectionIdsToFlowVersion_1.AddConnectionIdsToFlowVersion1745530653784,
        _1746531094548_MakeExternalIdNotNullable_1.MakeExternalIdNotNullable1746531094548,
        _1746356907629_AddExternalIdForTablesAndFields_1.AddExternalIdForTablesAndFields1746356907629,
        _1746543299109_ChangeMcpPieceForeignKey_1.ChangeMcpPieceForeignKey1746543299109,
        _1746848208563_AddHandshakeConfigurationToFlow_1.AddHandshakeConfigurationToFlow1746848208563,
        _1747095861746_AddOrderToFolder_1.AddOrderToFolder1747095861746,
        _1746714836833_AddI18nColumnToPieceMetadata_1.AddI18nColumnToPieceMetadata1746714836833,
        _1747346473001_ChangeExternalIdsForTables_1.ChangeExternalIdsForTables1747346473001,
        _1747819919988_RenameProjectBillingToPlatformPLan_1.RenameProjectBillingToPlatformPLan1747819919988,
        _1748253670449_UpgradePieceVersionsToLatest_1.UpgradePieceVersionsToLatest1748253670449,
        _1748456786940_AddAgentsModule_1.AddAgentsModule1748456786940,
        _1742433144687_ChangeManualTasksCommentsToTodoComments_1.ChangeManualTasksCommentsToTodoComments1742433144687,
        _1748525529096_AddTodoActivity_1.AddTodoActivity1748525529096,
        _1748565250553_AddCreatedByUserIdInTodo_1.AddCreatedByUserIdInTodo1748565250553,
        _1748573003639_AddTodoEnvironment_1.AddTodoEnvironment1748573003639,
        _1748648340742_DeprecateApproval_1.DeprecateApproval1748648340742,
        _1748352614033_AddMcpToolEntity_1.AddMcpToolEntity1748352614033,
        _1748358415599_AddMcpRunEntity_1.AddMcpRunEntity1748358415599,
        _1748871900624_AIProviderRedactorPostgres_ts_1.AIProviderRedactorPostgres1748871900624,
        _1748996336492_MigrateMcpFlowsToBeTools_1.MigrateMcpFlowsToBeTools1748996336492,
        _1749128866314_AddMcpToolFlowCascadeDelete_1.AddMcpToolFlowCascadeDelete1749128866314,
        _1750090291551_AIUsagePostgres_1.AIUsagePostgres1750090291551,
        _1749405724276_AddAgents_1.AddAgents1749405724276,
        _1749859119064_AddAgentOutput_1.AddAgentOutput1749859119064,
        _1749733527371_removeDefaultLocaleFromPlatform_1.RemoveDefaultLocaleFromPlatform1749733527371,
        _1750017637712_AddStepToIssuesTable_1.AddStepToIssuesTable1750017637712,
        _1750025401754_MakeStepNameOptional_1.MakeStepNameOptional1750025401754,
        _1750093037011_RemoveUniqueOnFlow_1.RemoveUniqueOnFlow1750093037011,
        _1750354589729_ChangeTodoActivityContentFormat_1.ChangeTodoActivityContentFormat1750354589729,
        _1750389164014_RevertDescriptionTodoNaming_1.RevertDescriptionTodoNaming1750389164014,
        _1750392148590_RegenerateIssuesTable_1.RegenerateIssuesTable1750392148590,
        _1750712746125_RemoveProjectIdFromIndex_1.RemoveProjectIdFromIndex1750712746125,
        _1751217652277_RevertTodoActivties_1.RevertTodoActivties1751217652277,
        _1751728035816_RemoveTerminationReason_1.RemoveTerminationReason1751728035816,
        _1751927222122_AddFlowVersionToIssue_1.AddFlowVersionToIssue1751927222122,
        _1752004202722_SplitUpPieceMetadataIntoTools_1.SplitUpPieceMetadataIntoTools1752004202722,
        _1752151941009_AddIndexForSchemaVersionInFlowVersion_1.AddIndexForSchemaVersionInFlowVersion1752151941009,
        _1752583341290_AddAgentRunsEntityPostgres_1.AddAgentRunsEntityPostgres1752583341290,
        _1752511716028_AddCreatedToFlowVersionFlowIdIdxPostgres_1.AddCreatedToFlowVersionFlowIdIdxPostgres1752511716028,
        _1753315220453_AddAgentIdToTable_1.AddAgentIdToTable1753315220453,
        _1753366163403_MakeTriggerNullable_1.MakeTriggerNullable1753366163403,
        _1753400133786_AddIndexForAgentTable_1.AddIndexForAgentTable1753400133786,
        _1753624069238_AddAIUsageMetadatapostgres_1.AddAIUsageMetadatapostgres1753624069238,
        _1753641361099_AddExternalIdToAgentId_1.AddExternalIdToAgentId1753641361099,
        _1753699877817_AddParentRunIdToFlowRun_1.AddParentRunIdToFlowRun1753699877817,
        _1753727379513_AddCascadeOnAgents_1.AddCascadeOnAgents1753727379513,
        _1753787093467_AddExternalIdToMCPPostgres_1.AddExternalIdToMCPPostgres1753787093467,
        _1754214833292_AddExternalidToMCPToolPostgres_1.AddExternalidToMCPToolPostgres1754214833292,
        _1754478770608_AddTriggerSource_1.AddTriggerSource1754478770608,
        _1754330492027_AddStepNameToTestInFlowRunEntity_1.AddStepNameToTestInFlowRunEntity1754330492027,
        _1754510611628_AddJobIdToTriggerRun_1.AddJobIdToTriggerRun1754510611628,
        _1754863565929_RemoveAgentTestPrompt_1.RemoveAgentTestPrompt1754863565929,
        _1755954192258_RemoveAgentRelationToTables_1.RemoveAgentRelationToTables1755954192258,
        _1756775080449_AddIndexToIssues_1.AddIndexToIssues1756775080449,
        _1757018269905_AddTriggerNameToTriggerSource_1.AddTriggerNameToTriggerSource1757018269905,
        _1757555283659_AddFlowIndexToTriggerSource_1.AddFlowIndexToTriggerSource1757555419075,
        _1757557714045_AddIndexOnTriggerRun_1.AddIndexOnTriggerRun1757557714045,
        _1758108135968_DeleteHandshakeFromTriggerSource_1.DeleteHandshakeFromTriggerSource1758108135968,
        _1760452015041_remove_agentid_from_mcp_entity_1.RemoveAgentidFromMcpEntity1760452015041,
        _1759392852559_AddIndexForAppEvents_1.AddIndexForAppEvents1759392852559,
        _1759772332795_RemoveFlowRunDisplayName_1.RemoveFlowRunDisplayName1759772332795,
        _1759964470862_AddFlowVersionBackupFile_1.AddFlowVersionBackupFile1759964470862,
        _1760346454506_AddRunFlowVersionIdForForeignKeyPostgres_1.AddRunFlowVersionIdForForeignKeyPostgres1760346454506,
        _1760376319952_RestrictOnDeleteProjectForFlow_1.RestrictOnDeleteProjectForFlow1760376319952,
        _1760993216501_RemoveTriggerRunEntity_1.RemoveTriggerRunEntity1760993216501,
        _1761221158764_DeprecateCopilot_1.DeprecateCopilot1761221158764,
        _1761056570728_RemoveProjectNotifyStatus_1.RemoveProjectNotifyStatus1761056570728,
        _1761245180906_AddMaximumConcurrentJobsPerProject_1.AddMaximumConcurrentJobsPerProject1761245180906,
        _1761570485475_RemoveTasksAndTasksLimit_1.RemoveTasksAndTasksLimit1761570485475,
        _1762018344394_DeleteLastChangelogDismissedAt_1.DeleteLastChangelogDismissedAt1762018344394,
        _1762358403172_RemoveProjectIdFromPieceMetadata_1.RemoveProjectIdFromPieceMetadata1762358403172,
        _1762886424449_AddFailedStepAndDurationToRunPostgres_1.AddFailedStepAndDurationToRunPostgres1762886424449,
        _1763378445659_RemoveDurationAndAddArchivedAtIdxPostgres_1.RemoveDurationAndAddArchivedAtIdxPostgres1763378445659,
        _1763377380235_AddIconToProject_1.AddIconToProject1763377380235,
        _1763644863137_AddProjectType_1.AddProjectType1763644863137,
        _1764079041445_AddFlowOperationStatusField_1.AddFlowOperationStatusField1764079041445,
        _1685538145476_addTemplates_1.AddTemplates1685538145476,
        _1686133672743_AddPinnedAndBlogUrlToTemplates_1.AddPinnedAndBlogUrlToTemplates1686133672743,
        _1686154285890_add_pinned_order_1.AddPinnedOrder1686154285890,
        _1688083336934_AddProjectIdToTemplate_1.AddProjectIdToTemplate1688083336934,
        _1694379223109_flow_template_add_user_id_and_image_url_1.FlowTemplateAddUserIdAndImageUrl1694379223109,
        _1694604120205_AddFeaturedDescriptionAndFlagToTemplates_1.AddFeaturedDescriptionAndFlagToTemplates1694604120205,
        _1689177797092_AddProjectMembers_1.AddProjectMembers1689177797092,
        _1694381968985_project_member_relations_1.ProjectMemberRelations1694381968985,
        _1697717995884_add_platform_1.AddPlatform1697717995884,
        _1698077078271_AddCustomDomain_1.AddCustomDomain1698077078271,
        _1698602417745_add_signing_key_1.AddSigningKey1698602417745,
        _1698698190965_AddDisplayNameToSigningKey_1.AddDisplayNameToSigningKey1698698190965,
        _1699221414907_AddOAuth2AppEntiity_1.AddOAuth2AppEntiity1699221414907,
        _1699281870038_add_filtered_pieces_to_platform_1.AddFilteredPiecesToPlatform1699281870038,
        _1699491705906_AddSmtpAndPrivacyUrlToPlatform_1.AddSmtpAndPrivacyUrlToPlatform1699491705906,
        _1700396157624_add_otp_entity_1.AddOtpEntity1700396157624,
        _1700406308445_AddPlatformDefaultLanguage_1.AddPlatformDefaultLanguage1700406308445,
        _1685053959806_MakeStripeSubscriptionNullable_1.MakeStripeSubscriptionNullable1685053959806,
        _1688739844617_AddBillingParameters_1.AddBillingParameters1688739844617,
        _1689336533370_AddTasksPerDays_1.AddTasksPerDays1689336533370,
        _1689806173642_RemoveCalculatedMetrics_1.RemoveCalculatedMetrics1689806173642,
        _1694902537045_ModifyBilling_1.ModifyBilling1694902537045,
        _1700132368636_RemoveUnusedFieldsinBilling_1.RemoveUnusedFieldsinBilling1700132368636,
        _1695916063833_AddDatasourcesLimit_1.AddDatasourcesLimit1695916063833,
        _1700751925992_MakeStripeCustomerIdNullable_1.MakeStripeCustomerIdNullable1700751925992,
        _1701084418793_add_state_to_otp_1.AddStateToOtp1701084418793,
        _1701647565290_ModifyProjectMembersAndRemoveUserId_1.ModifyProjectMembersAndRemoveUserId1701647565290,
        _1701716639135_AddApiKeys_1.AddApiKeys1701716639135,
        _1701794452891_AddEmbeddingFeatureToPlatform_1.AddEmbeddingFeatureToPlatform1701794452891,
        _1703411318826_AddPlatformIdToFlowTemplates_1.AddPlatformIdToFlowTemplates1703411318826,
        _1704667304953_AddAuthOptionsToPlatform_1.AddAuthOptionsToPlatform1704667304953,
        _1704797979825_AddEnableEmailAuthToPlatform_1.AddEnableEmailAuthToPlatform1704797979825,
        _1704503804056_AddGitRepoMigrationPostgres_1.AddGitRepoMigrationPostgres1704503804056,
        _1704636362533_AddGitSyncEnabledToPlatform_1.AddGitSyncEnabledToPlatform1704636362533,
        _1707614902283_AddAuditEvents_1.AddAuditEvents1707614902283,
        _1708515756040_create_activity_table_1.CreateActivityTable1708515756040,
        _1708529586342_add_length_limits_to_activity_1.AddLengthLimitsToActivity1708529586342,
        _1708861032399_add_show_activity_log_to_platform_1.AddShowActivityLogToPlatform1708861032399,
        _1705969874745_MakePlatformNotNullable_1.MakePlatformNotNullable1705969874745,
        _1709151540095_add_slug_to_git_repo_1.AddSlugToGitRepo1709151540095,
        _1709500873378_DropUnusedPlatformIndex_1.DropUnusedPlatformIndex1709500873378,
        _1709581196564_migrate_webhook_templates_1.MigrateWebhookTemplate1709581196564,
        _1709566642531_add_platform_foreign_key_to_project_postgres_1.AddPlatformForeignKeyToProjectPostgres1709566642531,
        _1709669091258_move_generated_by_from_signing_key_to_audit_event_postgres_1.MoveGeneratedByFromSigningKeyToAuditEventPostgres1709669091258,
        _1709753080714_AddMappingStateToGit_1.AddMappingStateToGit1709753080714,
        _1710720610670_cascade_project_delete_activity_1.CascadeProjectDeleteToActivity1710720610670,
        _1711073772867_AddBranchTypeToGit_1.AddBranchTypeToGit1711073772867,
        _1712279318440_PiecesProjectLimits_1.PiecesProjectLimits1712279318440,
        // Cloud Only Migrations, before unifing the migrations.
        _1685991260335_ChangeToJsonToPeserveKeys_1.ChangeToJsonToKeepKeysOrder1685991260335,
        _1696245170062_add_piece_type_and_package_type_to_flow_template_1.AddPieceTypeAndPackageTypeToFlowTemplate1696245170062,
        _1705586178452_RemoveUniqueonAppNameAppCredentials_1.RemoveUniqueonAppNameAppCredentials1705586178452,
        _1710720610669_cascade_project_delete_app_credentials_and_connection_key_1.CascadeProjectDeleteAppCredentialsAndConnectionKey1710720610669,
        // Enterprise Only Migrations, before unifing the migrations.
        _1701261357197_migrate_ee_users_to_oldest_platform_1.MigrateEeUsersToOldestPlatform1701261357197,
        _1714249840058_UnifyEnterpriseWithCloud_1.UnifyEnterpriseWithCloud1714249840058,
        // Cloud Only Entities, But we need to run them for Enterprise as well.
        _1688943462327_AddAppSumo_1.AddAppSumo1688943462327,
        _1690459469381_AddReferral_1.AddReferral1690459469381,
        _1709500213947_add_user_email_to_referral_1.AddUserEmailToReferral1709500213947,
        _1708811745694_AddProjectBilling_1.AddProjectBilling1708811745694,
        // Community Only Migrations, before unifying all migrations.
        _1709052740378_AddPlatformToPostgres_1.AddPlatformToPostgres1709052740378,
        _1709505632771_SetNotNullOnPlatform_1.SetNotNullOnPlatform1709505632771,
        // New Migration After Unifying cloud and enterprise
        _1717961669938_ModifyProjectMembers_1.ModifyProjectMembers1717961669938,
        _1723489038729_MigrateAuditEventSchema_1.MigrateAuditEventSchema1723489038729,
        _1726446092010_AddAiTokensForProjectPlan_1.AddAiTokensForProjectPlan1726446092010,
        _1731711188507_AddAuditLogIndicies_1.AddAuditLogIndicies1731711188507,
        _1734971881345_AddPlatformBilling_1.AddPlatformBilling1734971881345,
        _1734418823028_CreateProjectReleaseTable_1.CreateProjectReleaseTable1734418823028,
        _1736607721367_RemoveUnusedProjectBillingFields_1.RemoveUnusedProjectBillingFields1736607721367,
        _1741357285896_ProjectIdNullableInTemplate_1.ProjectIdNullableInTemplate1741357285896,
        _1741963410825_UpdateNotifyStatusOnEmbedding_1.UpdateNotifyStatusOnEmbedding1741963410825,
        _1742305104390_AddManualTaskCommentTable_1.AddManualTaskCommentTable1742305104390,
        _1744780800000_AddMetadataFieldToFlowTemplates_1.AddMetadataFieldToFlowTemplates1744780800000,
        _1747921788059_AddLimitsOnPlatformPlan_1.AddLimitsOnPlatformPlan1747921788059,
        _1748549003744_AddPlanNameOnPlatformPlan_1.AddPlanNameOnPlatformPlan1748549003744,
        _1750526457504_AddPlatformIdToAiUsage_1.AddPlatformIdToAiUsage1750526457504,
        _1750704192423_addBillingCycleDates_1.AddBillingCycleDates1750704192423,
        _1750720173459_replaceTasksLimitWithIncludedTasks_1.ReplaceTasksLimitWithIncludedTasks1750720173459,
        _1750722071472_renameIncludedTasksToTasksLimit_1.RenameIncludedTasksToTasksLimit1750722071472,
        _1751021111433_addPaymentMethodToPlatformPlan_1.AddPaymentMethodToPlatformPlan1751021111433,
        _1749917984363_AddAgentsLimitToPlatformPlan_1.AddAgentsLimitToPlatformPlan1749917984363,
        _1751309258332_AddAgentsEnabledToPlatformPlan_1.AddAgentsEnabledToPlatformPlan1751309258332,
        _1751394161203_AddTrialFlagInPlatform_1.AddTrialFlagInPlatform1751394161203,
        _1751404517528_update_ai_credits_1.UpdateAiCredits1751404517528,
        _1751466404493_add_ai_overage_state_1.AddAiOverageState1751466404493,
        _1751878623268_AddLockedColumnToProjectPlan_1.AddLockedColumnToProjectPlan1751878623268,
        _1751989232042_AddMcpsEnabled_1.AddMcpsEnabled1751989232042,
        _1753091760355_AddPlatformAnalyticsReportEntity_1.AddPlatformAnalyticsReportEntity1753091760355,
        _1754559781173_addBillingCycle_1.AddBillingCycle1754559781173,
        _1754852385518_EligibileForTrial_1.EligibileForTrial1754852385518,
        _1760607967671_remove_agent_limit_from_platfrom_plan_entity_1.RemoveAgentLimitFromPlatfromPlanEntity1760607967671,
        _1760998784106_AddDedicatedWorkersToPlatformPlanPostgres_1.AddDedicatedWorkersToPlatformPlanPostgres1760998784106,
        _1761588441492_remove_eligible_for_trial_1.RemoveEligibleForTrial1761588441492,
        _1761668284685_AddRunUsageForPlatformAnalyticsReport_1.AddRunUsageForPlatformAnalyticsReport1761668284685,
        _1761762177701_remove_user_seats_limit_column_1.RemoveUserSeatsLimitColumn1761762177701,
        _1762103191643_remove_mcp_and_tables_limits_and_billing_cycles_1.RemoveMcpAndTablesLimitsAndBillingCycles1762103191643,
        _1762709208569_remove_unused_payment_method_coloumn_1.RemoveUnusedPaymentMethodColoumn1762709208569,
        _1763378445660_AddLastUsedAtToApiKey_1.AddLastUsedAtToApiKey1763378445660,
        _1764100884963_RenameManageProjectsToTeamProjectLimits_1.RenameManageProjectsToTeamProjectLimits1764100884963,
        _1764866386989_DropProjectIdFromPieceMetadata_1.DropProjectIdFromPieceMetadata1764866386989,
        _1764867709704_UnifyCommunityWithEnterprise_1.UnifyCommunityWithEnterprise1764867709704,
        _1764606838149_AddMcpServer_1.AddMcpServer1764606838149,
        _1764945141702_RemovePlatformSMTP_1.RemovePlatformSMTP1764945141702,
        _1765109187883_AddOpenRouterKeyToPlatformPlan_1.AddOpenRouterKeyToPlatformPlan1765109187883,
        _1764841091811_addPieceVersionToAppConnection_1.AddPieceVersionToAppConnection1764841091811,
        _1765107860778_AddPersonalProjectsForAllUsers_1.AddPersonalProjectsForAllUsers1765107860778,
        _1765308234291_MigrateSqliteToPglite_1.MigrateSqliteToPglite1765308234291,
        _1765325909187_AddLastActiveToUser_1.AddLastActiveToUser1765325909187,
        _1765461560795_AddStepsExecutedAndAICreditsToFlowRun_1.AddStepsExecutedAndAICreditsToFlowRun1765461560795,
        _1765709274266_ChangeTeamsToPersonalInCommunity_1.ChangeTeamsToPersonalInCommunity1765709274266,
        _1765732721451_AddMinutesSavedToFlowForAnalytics_1.AddMinutesSavedToFlowForAnalytics1765732721451,
        _1765757655723_add_display_name_to_ai_providers_1.AddDisplayNameToAiProviders1765757655723,
        _1764777773932_CreateTemplateTable_1.CreateTemplateTable1764777773932,
        _1765894492098_AddTemplateStatus_1.AddTemplateStatus1765894492098,
        _1765993826655_MigrateOldTemplatesToNewSchema_1.MigrateOldTemplatesToNewSchema1765993826655,
        _1766186963979_addPlatformAiCreditsPaymentTable_1.AddPlatformAiCreditsPaymentTable1766186963979,
        _1766094015801_removeOpenRounterKeysFromPlatformPlan_1.RemoveOpenRounterKeysFromPlatformPlan1766094015801,
        _1766328841463_addAuthConfigInAiProviders_1.AddAuthConfigInAiProviders1766328841463,
        _1766015156683_DropLegacyTables_1.DropLegacyTables1766015156683,
        _1766072572000_RecreateMcpToolTable_1.RecreateMcpToolTable1766072572000,
        _1766375959255_PlatformIdAndProviderUnique_1.PlatformIdAndProviderUnique1766375959255,
        _1771996800000_AddCredentialTable_1.AddCredentialTable1771996800000,
    ];
    return migrations;
};
exports.getMigrations = getMigrations;
var createPostgresDataSource = function () {
    var migrationConfig = {
        migrationsRun: true,
        migrationsTransactionMode: 'each',
        migrations: (0, exports.getMigrations)(),
        synchronize: false,
    };
    var url = system_1.system.get(server_shared_1.AppSystemProp.POSTGRES_URL);
    if (!(0, shared_1.isNil)(url)) {
        return new typeorm_1.DataSource(__assign(__assign(__assign({ type: 'postgres', url: url, ssl: getSslConfig() }, (0, shared_1.spreadIfDefined)('poolSize', system_1.system.get(server_shared_1.AppSystemProp.POSTGRES_POOL_SIZE))), migrationConfig), database_connection_1.commonProperties));
    }
    var database = system_1.system.getOrThrow(server_shared_1.AppSystemProp.POSTGRES_DATABASE);
    var host = system_1.system.getOrThrow(server_shared_1.AppSystemProp.POSTGRES_HOST);
    var password = system_1.system.getOrThrow(server_shared_1.AppSystemProp.POSTGRES_PASSWORD);
    var serializedPort = system_1.system.getOrThrow(server_shared_1.AppSystemProp.POSTGRES_PORT);
    var port = Number.parseInt(serializedPort, 10);
    var idleTimeoutMillis = system_1.system.getNumberOrThrow(server_shared_1.AppSystemProp.POSTGRES_IDLE_TIMEOUT_MS);
    var username = system_1.system.getOrThrow(server_shared_1.AppSystemProp.POSTGRES_USERNAME);
    return new typeorm_1.DataSource(__assign(__assign(__assign(__assign({ type: 'postgres', host: host, port: port, username: username, password: password, database: database, ssl: getSslConfig() }, (0, shared_1.spreadIfDefined)('poolSize', system_1.system.get(server_shared_1.AppSystemProp.POSTGRES_POOL_SIZE))), database_connection_1.commonProperties), migrationConfig), { extra: {
            idleTimeoutMillis: idleTimeoutMillis,
        } }));
};
exports.createPostgresDataSource = createPostgresDataSource;
