"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g;
    return g = { next: verb(0), "throw": verb(1), "return": verb(2) }, typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.migrateFlowVersionTemplate = exports.flowMigrations = void 0;
var shared_1 = require("@neotrix/shared");
var migrate_v0_branch_to_router_1 = require("./migrate-v0-branch-to-router");
var migrate_v1_connection_ids_1 = require("./migrate-v1-connection-ids");
var migrate_v10_ai_pieces_provider_id_1 = require("./migrate-v10-ai-pieces-provider-id");
var migrate_v11_tables_to_v2_1 = require("./migrate-v11-tables-to-v2");
var migrate_v2_agent_piece_1 = require("./migrate-v2-agent-piece");
var migrate_v3_agent_piece_1 = require("./migrate-v3-agent-piece");
var migrate_v4_agent_piece_1 = require("./migrate-v4-agent-piece");
var migrate_v5_http_to_webhook_1 = require("./migrate-v5-http-to-webhook");
var migrate_v6_property_settings_1 = require("./migrate-v6-property-settings");
var migrate_v7_agents_to_flow_version_1 = require("./migrate-v7-agents-to-flow-version");
var migrate_v8_agent_tools_1 = require("./migrate-v8-agent-tools");
var migrate_v9_ai_pieces_1 = require("./migrate-v9-ai-pieces");
var migrations = [
    migrate_v0_branch_to_router_1.migrateBranchToRouter,
    migrate_v1_connection_ids_1.migrateConnectionIds,
    migrate_v2_agent_piece_1.migrateAgentPieceV2,
    migrate_v3_agent_piece_1.migrateAgentPieceV3,
    migrate_v4_agent_piece_1.migrateAgentPieceV4,
    migrate_v5_http_to_webhook_1.migrateHttpToWebhookV5,
    migrate_v6_property_settings_1.migratePropertySettingsV6,
    migrate_v7_agents_to_flow_version_1.moveAgentsToFlowVerion,
    migrate_v8_agent_tools_1.cleanUpAgentTools,
    migrate_v9_ai_pieces_1.migrateV9AiPieces,
    migrate_v10_ai_pieces_provider_id_1.migrateV10AiPiecesProviderId,
    migrate_v11_tables_to_v2_1.migrateV11TablesToV2,
];
exports.flowMigrations = {
    apply: function (flowVersion) { return __awaiter(void 0, void 0, void 0, function () {
        var _i, migrations_1, migration;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _i = 0, migrations_1 = migrations;
                    _a.label = 1;
                case 1:
                    if (!(_i < migrations_1.length)) return [3 /*break*/, 4];
                    migration = migrations_1[_i];
                    if (!(flowVersion.schemaVersion === migration.targetSchemaVersion)) return [3 /*break*/, 3];
                    return [4 /*yield*/, migration.migrate(flowVersion)];
                case 2:
                    flowVersion = _a.sent();
                    _a.label = 3;
                case 3:
                    _i++;
                    return [3 /*break*/, 1];
                case 4: return [2 /*return*/, flowVersion];
            }
        });
    }); },
};
var migrateFlowVersionTemplate = function (trigger, schemaVersion) { return __awaiter(void 0, void 0, void 0, function () {
    return __generator(this, function (_a) {
        return [2 /*return*/, exports.flowMigrations.apply({
                agentIds: [],
                connectionIds: [],
                created: new Date().toISOString(),
                displayName: '',
                flowId: '',
                id: '',
                updated: new Date().toISOString(),
                updatedBy: '',
                valid: false,
                trigger: trigger,
                state: shared_1.FlowVersionState.DRAFT,
                schemaVersion: schemaVersion,
            })];
    });
}); };
exports.migrateFlowVersionTemplate = migrateFlowVersionTemplate;
