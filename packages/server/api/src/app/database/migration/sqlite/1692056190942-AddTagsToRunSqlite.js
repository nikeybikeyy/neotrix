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
exports.AddTagsToRunSqlite1692056190942 = void 0;
var AddTagsToRunSqlite1692056190942 = /** @class */ (function () {
    function AddTagsToRunSqlite1692056190942() {
        this.name = 'AddTagsToRunSqlite1692056190942';
    }
    AddTagsToRunSqlite1692056190942.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, migrationRan('AddTagsToRunSqlite31692056190942', queryRunner)];
                    case 1:
                        if (_a.sent()) {
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_run_project_id_flow_id_environment_status_created_desc"')];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_run_project_id_flow_id_environment_created_desc"')];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_run_project_id_environment_status_created_desc"')];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_run_project_id_environment_created_desc"')];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "temporary_flow_run" ("id" varchar(21) PRIMARY KEY NOT NULL, "created" datetime NOT NULL DEFAULT (datetime(\'now\')), "updated" datetime NOT NULL DEFAULT (datetime(\'now\')), "projectId" varchar(21) NOT NULL, "flowId" varchar(21) NOT NULL, "flowVersionId" varchar(21) NOT NULL, "environment" varchar, "flowDisplayName" varchar NOT NULL, "logsFileId" varchar(21), "status" varchar NOT NULL, "tasks" integer, "startTime" datetime NOT NULL, "finishTime" datetime, "pauseMetadata" text, "tags" text, CONSTRAINT "fk_flow_run_flow_id" FOREIGN KEY ("flowId") REFERENCES "flow" ("id") ON DELETE CASCADE ON UPDATE NO ACTION, CONSTRAINT "fk_flow_run_project_id" FOREIGN KEY ("projectId") REFERENCES "project" ("id") ON DELETE CASCADE ON UPDATE NO ACTION)')];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('INSERT INTO "temporary_flow_run"("id", "created", "updated", "projectId", "flowId", "flowVersionId", "environment", "flowDisplayName", "logsFileId", "status", "tasks", "startTime", "finishTime", "pauseMetadata") SELECT "id", "created", "updated", "projectId", "flowId", "flowVersionId", "environment", "flowDisplayName", "logsFileId", "status", "tasks", "startTime", "finishTime", "pauseMetadata" FROM "flow_run"')];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "flow_run"')];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "temporary_flow_run" RENAME TO "flow_run"')];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_run_project_id_flow_id_environment_status_created_desc" ON "flow_run" ("projectId", "flowId", "environment", "status", "created") ')];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_run_project_id_flow_id_environment_created_desc" ON "flow_run" ("projectId", "flowId", "environment", "created") ')];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_run_project_id_environment_status_created_desc" ON "flow_run" ("projectId", "environment", "status", "created") ')];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_run_project_id_environment_created_desc" ON "flow_run" ("projectId", "environment", "created") ')];
                    case 13:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    AddTagsToRunSqlite1692056190942.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_run_project_id_environment_created_desc"')];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_run_project_id_environment_status_created_desc"')];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_run_project_id_flow_id_environment_created_desc"')];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_run_project_id_flow_id_environment_status_created_desc"')];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow_run" RENAME TO "temporary_flow_run"')];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "flow_run" ("id" varchar(21) PRIMARY KEY NOT NULL, "created" datetime NOT NULL DEFAULT (datetime(\'now\')), "updated" datetime NOT NULL DEFAULT (datetime(\'now\')), "projectId" varchar(21) NOT NULL, "flowId" varchar(21) NOT NULL, "flowVersionId" varchar(21) NOT NULL, "environment" varchar, "flowDisplayName" varchar NOT NULL, "logsFileId" varchar(21), "status" varchar NOT NULL, "tasks" integer, "startTime" datetime NOT NULL, "finishTime" datetime, "pauseMetadata" text, CONSTRAINT "fk_flow_run_flow_id" FOREIGN KEY ("flowId") REFERENCES "flow" ("id") ON DELETE CASCADE ON UPDATE NO ACTION, CONSTRAINT "fk_flow_run_project_id" FOREIGN KEY ("projectId") REFERENCES "project" ("id") ON DELETE CASCADE ON UPDATE NO ACTION)')];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('INSERT INTO "flow_run"("id", "created", "updated", "projectId", "flowId", "flowVersionId", "environment", "flowDisplayName", "logsFileId", "status", "tasks", "startTime", "finishTime", "pauseMetadata") SELECT "id", "created", "updated", "projectId", "flowId", "flowVersionId", "environment", "flowDisplayName", "logsFileId", "status", "tasks", "startTime", "finishTime", "pauseMetadata" FROM "temporary_flow_run"')];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "temporary_flow_run"')];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_run_project_id_environment_created_desc" ON "flow_run" ("projectId", "environment", "created") ')];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_run_project_id_environment_status_created_desc" ON "flow_run" ("projectId", "environment", "status", "created") ')];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_run_project_id_flow_id_environment_created_desc" ON "flow_run" ("projectId", "flowId", "environment", "created") ')];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_run_project_id_flow_id_environment_status_created_desc" ON "flow_run" ("projectId", "flowId", "environment", "status", "created") ')];
                    case 12:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return AddTagsToRunSqlite1692056190942;
}());
exports.AddTagsToRunSqlite1692056190942 = AddTagsToRunSqlite1692056190942;
function migrationRan(migration, queryRunner) {
    return __awaiter(this, void 0, void 0, function () {
        var result;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, queryRunner.query('SELECT * from migrations where name = ?', [migration])];
                case 1:
                    result = _a.sent();
                    return [2 /*return*/, result.length > 0];
            }
        });
    });
}
