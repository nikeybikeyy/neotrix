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
exports.RemoveDurationAndAddArchivedAtIdxPostgres1763378445659 = void 0;
var server_shared_1 = require("@neotrix/server-shared");
var system_1 = require("../../../helper/system/system");
var databaseType = system_1.system.get(server_shared_1.AppSystemProp.DB_TYPE);
var isPGlite = databaseType === server_shared_1.DatabaseType.PGLITE;
var RemoveDurationAndAddArchivedAtIdxPostgres1763378445659 = /** @class */ (function () {
    function RemoveDurationAndAddArchivedAtIdxPostgres1763378445659() {
        this.name = 'RemoveDurationAndAddArchivedAtIdxPostgres1763378445659';
        this.transaction = false;
    }
    RemoveDurationAndAddArchivedAtIdxPostgres1763378445659.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var concurrent;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        concurrent = !isPGlite;
                        if (!concurrent) return [3 /*break*/, 2];
                        return [4 /*yield*/, queryRunner.query("\n                CREATE INDEX CONCURRENTLY IF NOT EXISTS \"idx_run_project_id_environment_flow_id_status_created_archived_at\" ON \"flow_run\" (\n                    \"projectId\",\n                    \"environment\",\n                    \"flowId\",\n                    \"status\",\n                    \"created\" DESC,\n                    \"archivedAt\"\n                )\n            ")];
                    case 1:
                        _a.sent();
                        return [3 /*break*/, 4];
                    case 2: return [4 /*yield*/, queryRunner.query("\n                CREATE INDEX IF NOT EXISTS \"idx_run_project_id_environment_flow_id_status_created_archived_at\" ON \"flow_run\" (\n                    \"projectId\",\n                    \"environment\",\n                    \"flowId\",\n                    \"status\",\n                    \"created\" DESC,\n                    \"archivedAt\"\n                )\n            ")];
                    case 3:
                        _a.sent();
                        _a.label = 4;
                    case 4:
                        if (!concurrent) return [3 /*break*/, 6];
                        return [4 /*yield*/, queryRunner.query("\n                CREATE INDEX CONCURRENTLY IF NOT EXISTS \"idx_run_project_id_environment_status_created_archived_at\" ON \"flow_run\" (\n                    \"projectId\",\n                    \"environment\",\n                    \"status\",\n                    \"created\" DESC,\n                    \"archivedAt\"\n                )\n            ")];
                    case 5:
                        _a.sent();
                        return [3 /*break*/, 8];
                    case 6: return [4 /*yield*/, queryRunner.query("\n                CREATE INDEX IF NOT EXISTS \"idx_run_project_id_environment_status_created_archived_at\" ON \"flow_run\" (\n                    \"projectId\",\n                    \"environment\",\n                    \"status\",\n                    \"created\" DESC,\n                    \"archivedAt\"\n                )\n            ")];
                    case 7:
                        _a.sent();
                        _a.label = 8;
                    case 8:
                        if (!concurrent) return [3 /*break*/, 10];
                        return [4 /*yield*/, queryRunner.query("\n                CREATE INDEX CONCURRENTLY IF NOT EXISTS \"idx_run_project_id_environment_created_archived_at\" ON \"flow_run\" (\n                    \"projectId\",\n                    \"environment\",\n                    \"created\" DESC,\n                    \"archivedAt\"\n                )\n            ")];
                    case 9:
                        _a.sent();
                        return [3 /*break*/, 12];
                    case 10: return [4 /*yield*/, queryRunner.query("\n                CREATE INDEX IF NOT EXISTS \"idx_run_project_id_environment_created_archived_at\" ON \"flow_run\" (\n                    \"projectId\",\n                    \"environment\",\n                    \"created\" DESC,\n                    \"archivedAt\"\n                )\n            ")];
                    case 11:
                        _a.sent();
                        _a.label = 12;
                    case 12:
                        if (!concurrent) return [3 /*break*/, 14];
                        return [4 /*yield*/, queryRunner.query("\n                CREATE INDEX CONCURRENTLY IF NOT EXISTS \"idx_run_project_id_environment_flow_id_created_archived_at\" ON \"flow_run\" (\n                    \"projectId\",\n                    \"environment\",\n                    \"flowId\",\n                    \"created\" DESC,\n                    \"archivedAt\"\n                )\n            ")];
                    case 13:
                        _a.sent();
                        return [3 /*break*/, 16];
                    case 14: return [4 /*yield*/, queryRunner.query("\n                CREATE INDEX IF NOT EXISTS \"idx_run_project_id_environment_flow_id_created_archived_at\" ON \"flow_run\" (\n                    \"projectId\",\n                    \"environment\",\n                    \"flowId\",\n                    \"created\" DESC,\n                    \"archivedAt\"\n                )\n            ")];
                    case 15:
                        _a.sent();
                        _a.label = 16;
                    case 16: return [4 /*yield*/, queryRunner.query("\n            DROP INDEX IF EXISTS \"idx_run_project_id_environment_created_desc\"\n        ")];
                    case 17:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX IF EXISTS \"idx_run_project_id_environment_status_created_desc\"\n        ")];
                    case 18:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX IF EXISTS \"idx_run_project_id_flow_id_environment_created_desc\"\n        ")];
                    case 19:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX IF EXISTS \"idx_run_project_id_flow_id_environment_status_created_desc\"\n        ")];
                    case 20:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"flow_run\" DROP COLUMN \"duration\"\n        ")];
                    case 21:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"flow_run\" DROP COLUMN \"waitDuration\"\n        ")];
                    case 22:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    RemoveDurationAndAddArchivedAtIdxPostgres1763378445659.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var concurrent;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        concurrent = !isPGlite;
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX IF EXISTS \"idx_run_project_id_environment_flow_id_created_archived_at\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX IF EXISTS \"idx_run_project_id_environment_created_archived_at\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX IF EXISTS \"idx_run_project_id_environment_status_created_archived_at\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX IF EXISTS \"idx_run_project_id_environment_flow_id_status_created_archived_at\"\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"flow_run\"\n            ADD \"waitDuration\" integer\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"flow_run\"\n            ADD \"duration\" integer\n        ")];
                    case 6:
                        _a.sent();
                        if (!concurrent) return [3 /*break*/, 11];
                        return [4 /*yield*/, queryRunner.query("\n                CREATE INDEX CONCURRENTLY \"idx_run_project_id_flow_id_environment_status_created_desc\" ON \"flow_run\" (\n                    \"created\",\n                    \"projectId\",\n                    \"flowId\",\n                    \"environment\",\n                    \"status\"\n                )\n            ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n                CREATE INDEX CONCURRENTLY \"idx_run_project_id_flow_id_environment_created_desc\" ON \"flow_run\" (\"created\", \"projectId\", \"flowId\", \"environment\")\n            ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n                CREATE INDEX CONCURRENTLY \"idx_run_project_id_environment_status_created_desc\" ON \"flow_run\" (\"created\", \"projectId\", \"environment\", \"status\")\n            ")];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n                CREATE INDEX CONCURRENTLY \"idx_run_project_id_environment_created_desc\" ON \"flow_run\" (\"created\", \"projectId\", \"environment\")\n            ")];
                    case 10:
                        _a.sent();
                        return [3 /*break*/, 16];
                    case 11: return [4 /*yield*/, queryRunner.query("\n                CREATE INDEX \"idx_run_project_id_flow_id_environment_status_created_desc\" ON \"flow_run\" (\n                    \"created\",\n                    \"projectId\",\n                    \"flowId\",\n                    \"environment\",\n                    \"status\"\n                )\n            ")];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n                CREATE INDEX \"idx_run_project_id_flow_id_environment_created_desc\" ON \"flow_run\" (\"created\", \"projectId\", \"flowId\", \"environment\")\n            ")];
                    case 13:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n                CREATE INDEX \"idx_run_project_id_environment_status_created_desc\" ON \"flow_run\" (\"created\", \"projectId\", \"environment\", \"status\")\n            ")];
                    case 14:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n                CREATE INDEX \"idx_run_project_id_environment_created_desc\" ON \"flow_run\" (\"created\", \"projectId\", \"environment\")\n            ")];
                    case 15:
                        _a.sent();
                        _a.label = 16;
                    case 16: return [2 /*return*/];
                }
            });
        });
    };
    return RemoveDurationAndAddArchivedAtIdxPostgres1763378445659;
}());
exports.RemoveDurationAndAddArchivedAtIdxPostgres1763378445659 = RemoveDurationAndAddArchivedAtIdxPostgres1763378445659;
