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
exports.InitialSql3Migration1690195839899 = void 0;
var system_1 = require("../../../helper/system/system");
var log = system_1.system.globalLogger();
var InitialSql3Migration1690195839899 = /** @class */ (function () {
    function InitialSql3Migration1690195839899() {
        this.name = 'InitialSql3Migration1690195839899';
    }
    InitialSql3Migration1690195839899.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        log.info({
                            name: this.name,
                        }, 'up');
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "trigger_event" ("id" varchar(21) PRIMARY KEY NOT NULL, "created" datetime NOT NULL DEFAULT (datetime(\'now\')), "updated" datetime NOT NULL DEFAULT (datetime(\'now\')), "flowId" varchar(21) NOT NULL, "projectId" varchar(21) NOT NULL, "sourceName" varchar NOT NULL, "payload" text)')];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_trigger_event_flow_id" ON "trigger_event" ("flowId") ')];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "flow_instance" ("id" varchar(21) PRIMARY KEY NOT NULL, "created" datetime NOT NULL DEFAULT (datetime(\'now\')), "updated" datetime NOT NULL DEFAULT (datetime(\'now\')), "projectId" varchar(21) NOT NULL, "flowId" varchar(21) NOT NULL, "flowVersionId" varchar(21) NOT NULL, "status" varchar NOT NULL, "schedule" text, CONSTRAINT "REL_cb897f5e48cc3cba1418966326" UNIQUE ("flowId"), CONSTRAINT "REL_ec72f514c21734fb7a08797d75" UNIQUE ("flowVersionId"))')];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE UNIQUE INDEX "idx_flow_instance_project_id_flow_id" ON "flow_instance" ("projectId", "flowId") ')];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "app_event_routing" ("id" varchar(21) PRIMARY KEY NOT NULL, "created" datetime NOT NULL DEFAULT (datetime(\'now\')), "updated" datetime NOT NULL DEFAULT (datetime(\'now\')), "appName" varchar NOT NULL, "projectId" varchar(21) NOT NULL, "flowId" varchar(21) NOT NULL, "identifierValue" varchar NOT NULL, "event" varchar NOT NULL)')];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_app_event_routing_flow_id" ON "app_event_routing" ("flowId") ')];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE UNIQUE INDEX "idx_app_event_project_id_appName_identifier_value_event" ON "app_event_routing" ("appName", "projectId", "identifierValue", "event") ')];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "file" ("id" varchar(21) PRIMARY KEY NOT NULL, "created" datetime NOT NULL DEFAULT (datetime(\'now\')), "updated" datetime NOT NULL DEFAULT (datetime(\'now\')), "projectId" varchar(21), "data" blob NOT NULL)')];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "flag" ("id" varchar(21) PRIMARY KEY NOT NULL, "created" datetime NOT NULL DEFAULT (datetime(\'now\')), "updated" datetime NOT NULL DEFAULT (datetime(\'now\')), "value" text NOT NULL)')];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "flow" ("id" varchar(21) PRIMARY KEY NOT NULL, "created" datetime NOT NULL DEFAULT (datetime(\'now\')), "updated" datetime NOT NULL DEFAULT (datetime(\'now\')), "projectId" varchar(21) NOT NULL, "folderId" varchar(21))')];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_flow_project_id" ON "flow" ("projectId") ')];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_flow_folder_id" ON "flow" ("folderId") ')];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "flow_version" ("id" varchar(21) PRIMARY KEY NOT NULL, "created" datetime NOT NULL DEFAULT (datetime(\'now\')), "updated" datetime NOT NULL DEFAULT (datetime(\'now\')), "flowId" varchar(21) NOT NULL, "displayName" varchar NOT NULL, "trigger" text, "updatedBy" varchar, "valid" boolean NOT NULL, "state" varchar NOT NULL)')];
                    case 13:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_flow_version_flow_id" ON "flow_version" ("flowId") ')];
                    case 14:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "flow_run" ("id" varchar(21) PRIMARY KEY NOT NULL, "created" datetime NOT NULL DEFAULT (datetime(\'now\')), "updated" datetime NOT NULL DEFAULT (datetime(\'now\')), "projectId" varchar(21) NOT NULL, "flowId" varchar(21) NOT NULL, "flowVersionId" varchar(21) NOT NULL, "environment" varchar, "flowDisplayName" varchar NOT NULL, "logsFileId" varchar(21), "status" varchar NOT NULL, "tasks" integer, "startTime" datetime NOT NULL, "finishTime" datetime, "pauseMetadata" text)')];
                    case 15:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_run_project_id_environment_created_desc" ON "flow_run" ("projectId", "environment", "created") ')];
                    case 16:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_run_project_id_environment_status_created_desc" ON "flow_run" ("projectId", "environment", "status", "created") ')];
                    case 17:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_run_project_id_flow_id_environment_created_desc" ON "flow_run" ("projectId", "flowId", "environment", "created") ')];
                    case 18:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_run_project_id_flow_id_environment_status_created_desc" ON "flow_run" ("projectId", "flowId", "environment", "status", "created") ')];
                    case 19:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "project" ("id" varchar(21) PRIMARY KEY NOT NULL, "created" datetime NOT NULL DEFAULT (datetime(\'now\')), "updated" datetime NOT NULL DEFAULT (datetime(\'now\')), "ownerId" varchar(21) NOT NULL, "displayName" varchar NOT NULL, "notifyStatus" varchar NOT NULL)')];
                    case 20:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_project_owner_id" ON "project" ("ownerId") ')];
                    case 21:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "store-entry" ("id" varchar(21) PRIMARY KEY NOT NULL, "created" datetime NOT NULL DEFAULT (datetime(\'now\')), "updated" datetime NOT NULL DEFAULT (datetime(\'now\')), "key" varchar NOT NULL, "projectId" varchar(21) NOT NULL, "value" text)')];
                    case 22:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "user" ("id" varchar(21) PRIMARY KEY NOT NULL, "created" datetime NOT NULL DEFAULT (datetime(\'now\')), "updated" datetime NOT NULL DEFAULT (datetime(\'now\')), "email" varchar NOT NULL, "firstName" varchar NOT NULL, "lastName" varchar NOT NULL, "password" varchar NOT NULL, "status" varchar NOT NULL, "trackEvents" boolean, "newsLetter" boolean, CONSTRAINT "UQ_e12875dfb3b1d92d7d7c5377e22" UNIQUE ("email"))')];
                    case 23:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "app_connection" ("id" varchar(21) PRIMARY KEY NOT NULL, "created" datetime NOT NULL DEFAULT (datetime(\'now\')), "updated" datetime NOT NULL DEFAULT (datetime(\'now\')), "name" varchar NOT NULL, "appName" varchar NOT NULL, "projectId" varchar(21) NOT NULL, "value" text NOT NULL)')];
                    case 24:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE UNIQUE INDEX "idx_app_connection_project_id_and_name" ON "app_connection" ("projectId", "name") ')];
                    case 25:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "webhook_simulation" ("id" varchar(21) PRIMARY KEY NOT NULL, "created" datetime NOT NULL DEFAULT (datetime(\'now\')), "updated" datetime NOT NULL DEFAULT (datetime(\'now\')), "flowId" varchar(21) NOT NULL, "projectId" varchar(21) NOT NULL)')];
                    case 26:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE UNIQUE INDEX "idx_webhook_simulation_flow_id" ON "webhook_simulation" ("flowId") ')];
                    case 27:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "folder" ("id" varchar(21) PRIMARY KEY NOT NULL, "created" datetime NOT NULL DEFAULT (datetime(\'now\')), "updated" datetime NOT NULL DEFAULT (datetime(\'now\')), "displayName" varchar NOT NULL, "projectId" varchar(21) NOT NULL)')];
                    case 28:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_folder_project_id" ON "folder" ("projectId") ')];
                    case 29:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "piece_metadata" ("id" varchar(21) PRIMARY KEY NOT NULL, "created" datetime NOT NULL DEFAULT (datetime(\'now\')), "updated" datetime NOT NULL DEFAULT (datetime(\'now\')), "name" varchar NOT NULL, "displayName" varchar NOT NULL, "logoUrl" varchar NOT NULL, "description" varchar, "projectId" varchar, "version" varchar NOT NULL, "minimumSupportedRelease" varchar NOT NULL, "maximumSupportedRelease" varchar NOT NULL, "auth" text, "actions" text NOT NULL, "triggers" text NOT NULL)')];
                    case 30:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE UNIQUE INDEX "idx_piece_metadata_name_project_id_version" ON "piece_metadata" ("name", "version", "projectId") ')];
                    case 31:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_trigger_event_flow_id"')];
                    case 32:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "temporary_trigger_event" ("id" varchar(21) PRIMARY KEY NOT NULL, "created" datetime NOT NULL DEFAULT (datetime(\'now\')), "updated" datetime NOT NULL DEFAULT (datetime(\'now\')), "flowId" varchar(21) NOT NULL, "projectId" varchar(21) NOT NULL, "sourceName" varchar NOT NULL, "payload" text, CONSTRAINT "fk_trigger_event_project_id" FOREIGN KEY ("projectId") REFERENCES "project" ("id") ON DELETE CASCADE ON UPDATE NO ACTION, CONSTRAINT "fk_trigger_event_flow_id" FOREIGN KEY ("flowId") REFERENCES "flow" ("id") ON DELETE CASCADE ON UPDATE NO ACTION)')];
                    case 33:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('INSERT INTO "temporary_trigger_event"("id", "created", "updated", "flowId", "projectId", "sourceName", "payload") SELECT "id", "created", "updated", "flowId", "projectId", "sourceName", "payload" FROM "trigger_event"')];
                    case 34:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "trigger_event"')];
                    case 35:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "temporary_trigger_event" RENAME TO "trigger_event"')];
                    case 36:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_trigger_event_flow_id" ON "trigger_event" ("flowId") ')];
                    case 37:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_flow_instance_project_id_flow_id"')];
                    case 38:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "temporary_flow_instance" ("id" varchar(21) PRIMARY KEY NOT NULL, "created" datetime NOT NULL DEFAULT (datetime(\'now\')), "updated" datetime NOT NULL DEFAULT (datetime(\'now\')), "projectId" varchar(21) NOT NULL, "flowId" varchar(21) NOT NULL, "flowVersionId" varchar(21) NOT NULL, "status" varchar NOT NULL, "schedule" text, CONSTRAINT "REL_cb897f5e48cc3cba1418966326" UNIQUE ("flowId"), CONSTRAINT "REL_ec72f514c21734fb7a08797d75" UNIQUE ("flowVersionId"), CONSTRAINT "fk_flow_instance_flow" FOREIGN KEY ("flowId") REFERENCES "flow" ("id") ON DELETE CASCADE ON UPDATE NO ACTION, CONSTRAINT "fk_flow_instance_flow_version" FOREIGN KEY ("flowVersionId") REFERENCES "flow_version" ("id") ON DELETE CASCADE ON UPDATE NO ACTION)')];
                    case 39:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('INSERT INTO "temporary_flow_instance"("id", "created", "updated", "projectId", "flowId", "flowVersionId", "status", "schedule") SELECT "id", "created", "updated", "projectId", "flowId", "flowVersionId", "status", "schedule" FROM "flow_instance"')];
                    case 40:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "flow_instance"')];
                    case 41:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "temporary_flow_instance" RENAME TO "flow_instance"')];
                    case 42:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE UNIQUE INDEX "idx_flow_instance_project_id_flow_id" ON "flow_instance" ("projectId", "flowId") ')];
                    case 43:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "temporary_file" ("id" varchar(21) PRIMARY KEY NOT NULL, "created" datetime NOT NULL DEFAULT (datetime(\'now\')), "updated" datetime NOT NULL DEFAULT (datetime(\'now\')), "projectId" varchar(21), "data" blob NOT NULL, CONSTRAINT "fk_file_project_id" FOREIGN KEY ("projectId") REFERENCES "project" ("id") ON DELETE CASCADE ON UPDATE NO ACTION)')];
                    case 44:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('INSERT INTO "temporary_file"("id", "created", "updated", "projectId", "data") SELECT "id", "created", "updated", "projectId", "data" FROM "file"')];
                    case 45:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "file"')];
                    case 46:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "temporary_file" RENAME TO "file"')];
                    case 47:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_flow_project_id"')];
                    case 48:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_flow_folder_id"')];
                    case 49:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "temporary_flow" ("id" varchar(21) PRIMARY KEY NOT NULL, "created" datetime NOT NULL DEFAULT (datetime(\'now\')), "updated" datetime NOT NULL DEFAULT (datetime(\'now\')), "projectId" varchar(21) NOT NULL, "folderId" varchar(21), CONSTRAINT "fk_flow_folder_id" FOREIGN KEY ("folderId") REFERENCES "folder" ("id") ON DELETE SET NULL ON UPDATE NO ACTION, CONSTRAINT "fk_flow_project_id" FOREIGN KEY ("projectId") REFERENCES "project" ("id") ON DELETE CASCADE ON UPDATE NO ACTION)')];
                    case 50:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('INSERT INTO "temporary_flow"("id", "created", "updated", "projectId", "folderId") SELECT "id", "created", "updated", "projectId", "folderId" FROM "flow"')];
                    case 51:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "flow"')];
                    case 52:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "temporary_flow" RENAME TO "flow"')];
                    case 53:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_flow_project_id" ON "flow" ("projectId") ')];
                    case 54:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_flow_folder_id" ON "flow" ("folderId") ')];
                    case 55:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_flow_version_flow_id"')];
                    case 56:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "temporary_flow_version" ("id" varchar(21) PRIMARY KEY NOT NULL, "created" datetime NOT NULL DEFAULT (datetime(\'now\')), "updated" datetime NOT NULL DEFAULT (datetime(\'now\')), "flowId" varchar(21) NOT NULL, "displayName" varchar NOT NULL, "trigger" text, "updatedBy" varchar, "valid" boolean NOT NULL, "state" varchar NOT NULL, CONSTRAINT "fk_updated_by_user_flow" FOREIGN KEY ("updatedBy") REFERENCES "user" ("id") ON DELETE CASCADE ON UPDATE NO ACTION, CONSTRAINT "fk_flow_version_flow" FOREIGN KEY ("flowId") REFERENCES "flow" ("id") ON DELETE CASCADE ON UPDATE NO ACTION)')];
                    case 57:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('INSERT INTO "temporary_flow_version"("id", "created", "updated", "flowId", "displayName", "trigger", "updatedBy", "valid", "state") SELECT "id", "created", "updated", "flowId", "displayName", "trigger", "updatedBy", "valid", "state" FROM "flow_version"')];
                    case 58:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "flow_version"')];
                    case 59:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "temporary_flow_version" RENAME TO "flow_version"')];
                    case 60:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_flow_version_flow_id" ON "flow_version" ("flowId") ')];
                    case 61:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_run_project_id_environment_created_desc"')];
                    case 62:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_run_project_id_environment_status_created_desc"')];
                    case 63:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_run_project_id_flow_id_environment_created_desc"')];
                    case 64:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_run_project_id_flow_id_environment_status_created_desc"')];
                    case 65:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "temporary_flow_run" ("id" varchar(21) PRIMARY KEY NOT NULL, "created" datetime NOT NULL DEFAULT (datetime(\'now\')), "updated" datetime NOT NULL DEFAULT (datetime(\'now\')), "projectId" varchar(21) NOT NULL, "flowId" varchar(21) NOT NULL, "flowVersionId" varchar(21) NOT NULL, "environment" varchar, "flowDisplayName" varchar NOT NULL, "logsFileId" varchar(21), "status" varchar NOT NULL, "tasks" integer, "startTime" datetime NOT NULL, "finishTime" datetime, "pauseMetadata" text, CONSTRAINT "fk_flow_run_project_id" FOREIGN KEY ("projectId") REFERENCES "project" ("id") ON DELETE CASCADE ON UPDATE NO ACTION, CONSTRAINT "fk_flow_run_flow_id" FOREIGN KEY ("flowId") REFERENCES "flow" ("id") ON DELETE CASCADE ON UPDATE NO ACTION)')];
                    case 66:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('INSERT INTO "temporary_flow_run"("id", "created", "updated", "projectId", "flowId", "flowVersionId", "environment", "flowDisplayName", "logsFileId", "status", "tasks", "startTime", "finishTime", "pauseMetadata") SELECT "id", "created", "updated", "projectId", "flowId", "flowVersionId", "environment", "flowDisplayName", "logsFileId", "status", "tasks", "startTime", "finishTime", "pauseMetadata" FROM "flow_run"')];
                    case 67:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "flow_run"')];
                    case 68:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "temporary_flow_run" RENAME TO "flow_run"')];
                    case 69:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_run_project_id_environment_created_desc" ON "flow_run" ("projectId", "environment", "created") ')];
                    case 70:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_run_project_id_environment_status_created_desc" ON "flow_run" ("projectId", "environment", "status", "created") ')];
                    case 71:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_run_project_id_flow_id_environment_created_desc" ON "flow_run" ("projectId", "flowId", "environment", "created") ')];
                    case 72:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_run_project_id_flow_id_environment_status_created_desc" ON "flow_run" ("projectId", "flowId", "environment", "status", "created") ')];
                    case 73:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_project_owner_id"')];
                    case 74:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "temporary_project" ("id" varchar(21) PRIMARY KEY NOT NULL, "created" datetime NOT NULL DEFAULT (datetime(\'now\')), "updated" datetime NOT NULL DEFAULT (datetime(\'now\')), "ownerId" varchar(21) NOT NULL, "displayName" varchar NOT NULL, "notifyStatus" varchar NOT NULL, CONSTRAINT "fk_project_owner_id" FOREIGN KEY ("ownerId") REFERENCES "user" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION)')];
                    case 75:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('INSERT INTO "temporary_project"("id", "created", "updated", "ownerId", "displayName", "notifyStatus") SELECT "id", "created", "updated", "ownerId", "displayName", "notifyStatus" FROM "project"')];
                    case 76:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "project"')];
                    case 77:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "temporary_project" RENAME TO "project"')];
                    case 78:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_project_owner_id" ON "project" ("ownerId") ')];
                    case 79:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_app_connection_project_id_and_name"')];
                    case 80:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "temporary_app_connection" ("id" varchar(21) PRIMARY KEY NOT NULL, "created" datetime NOT NULL DEFAULT (datetime(\'now\')), "updated" datetime NOT NULL DEFAULT (datetime(\'now\')), "name" varchar NOT NULL, "appName" varchar NOT NULL, "projectId" varchar(21) NOT NULL, "value" text NOT NULL, CONSTRAINT "fk_app_connection_app_project_id" FOREIGN KEY ("projectId") REFERENCES "project" ("id") ON DELETE CASCADE ON UPDATE NO ACTION)')];
                    case 81:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('INSERT INTO "temporary_app_connection"("id", "created", "updated", "name", "appName", "projectId", "value") SELECT "id", "created", "updated", "name", "appName", "projectId", "value" FROM "app_connection"')];
                    case 82:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "app_connection"')];
                    case 83:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "temporary_app_connection" RENAME TO "app_connection"')];
                    case 84:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE UNIQUE INDEX "idx_app_connection_project_id_and_name" ON "app_connection" ("projectId", "name") ')];
                    case 85:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_folder_project_id"')];
                    case 86:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "temporary_folder" ("id" varchar(21) PRIMARY KEY NOT NULL, "created" datetime NOT NULL DEFAULT (datetime(\'now\')), "updated" datetime NOT NULL DEFAULT (datetime(\'now\')), "displayName" varchar NOT NULL, "projectId" varchar(21) NOT NULL, CONSTRAINT "fk_folder_project" FOREIGN KEY ("projectId") REFERENCES "project" ("id") ON DELETE CASCADE ON UPDATE NO ACTION)')];
                    case 87:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('INSERT INTO "temporary_folder"("id", "created", "updated", "displayName", "projectId") SELECT "id", "created", "updated", "displayName", "projectId" FROM "folder"')];
                    case 88:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "folder"')];
                    case 89:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "temporary_folder" RENAME TO "folder"')];
                    case 90:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_folder_project_id" ON "folder" ("projectId") ')];
                    case 91:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_piece_metadata_name_project_id_version"')];
                    case 92:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "temporary_piece_metadata" ("id" varchar(21) PRIMARY KEY NOT NULL, "created" datetime NOT NULL DEFAULT (datetime(\'now\')), "updated" datetime NOT NULL DEFAULT (datetime(\'now\')), "name" varchar NOT NULL, "displayName" varchar NOT NULL, "logoUrl" varchar NOT NULL, "description" varchar, "projectId" varchar, "version" varchar NOT NULL, "minimumSupportedRelease" varchar NOT NULL, "maximumSupportedRelease" varchar NOT NULL, "auth" text, "actions" text NOT NULL, "triggers" text NOT NULL, CONSTRAINT "fk_piece_metadata_project_id" FOREIGN KEY ("projectId") REFERENCES "project" ("id") ON DELETE CASCADE ON UPDATE NO ACTION)')];
                    case 93:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('INSERT INTO "temporary_piece_metadata"("id", "created", "updated", "name", "displayName", "logoUrl", "description", "projectId", "version", "minimumSupportedRelease", "maximumSupportedRelease", "auth", "actions", "triggers") SELECT "id", "created", "updated", "name", "displayName", "logoUrl", "description", "projectId", "version", "minimumSupportedRelease", "maximumSupportedRelease", "auth", "actions", "triggers" FROM "piece_metadata"')];
                    case 94:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "piece_metadata"')];
                    case 95:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "temporary_piece_metadata" RENAME TO "piece_metadata"')];
                    case 96:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE UNIQUE INDEX "idx_piece_metadata_name_project_id_version" ON "piece_metadata" ("name", "version", "projectId") ')];
                    case 97:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    InitialSql3Migration1690195839899.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_piece_metadata_name_project_id_version"')];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "piece_metadata" RENAME TO "temporary_piece_metadata"')];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "piece_metadata" ("id" varchar(21) PRIMARY KEY NOT NULL, "created" datetime NOT NULL DEFAULT (datetime(\'now\')), "updated" datetime NOT NULL DEFAULT (datetime(\'now\')), "name" varchar NOT NULL, "displayName" varchar NOT NULL, "logoUrl" varchar NOT NULL, "description" varchar, "projectId" varchar, "version" varchar NOT NULL, "minimumSupportedRelease" varchar NOT NULL, "maximumSupportedRelease" varchar NOT NULL, "auth" text, "actions" text NOT NULL, "triggers" text NOT NULL)')];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('INSERT INTO "piece_metadata"("id", "created", "updated", "name", "displayName", "logoUrl", "description", "projectId", "version", "minimumSupportedRelease", "maximumSupportedRelease", "auth", "actions", "triggers") SELECT "id", "created", "updated", "name", "displayName", "logoUrl", "description", "projectId", "version", "minimumSupportedRelease", "maximumSupportedRelease", "auth", "actions", "triggers" FROM "temporary_piece_metadata"')];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "temporary_piece_metadata"')];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE UNIQUE INDEX "idx_piece_metadata_name_project_id_version" ON "piece_metadata" ("name", "version", "projectId") ')];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_folder_project_id"')];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "folder" RENAME TO "temporary_folder"')];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "folder" ("id" varchar(21) PRIMARY KEY NOT NULL, "created" datetime NOT NULL DEFAULT (datetime(\'now\')), "updated" datetime NOT NULL DEFAULT (datetime(\'now\')), "displayName" varchar NOT NULL, "projectId" varchar(21) NOT NULL)')];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('INSERT INTO "folder"("id", "created", "updated", "displayName", "projectId") SELECT "id", "created", "updated", "displayName", "projectId" FROM "temporary_folder"')];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "temporary_folder"')];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_folder_project_id" ON "folder" ("projectId") ')];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_app_connection_project_id_and_name"')];
                    case 13:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "app_connection" RENAME TO "temporary_app_connection"')];
                    case 14:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "app_connection" ("id" varchar(21) PRIMARY KEY NOT NULL, "created" datetime NOT NULL DEFAULT (datetime(\'now\')), "updated" datetime NOT NULL DEFAULT (datetime(\'now\')), "name" varchar NOT NULL, "appName" varchar NOT NULL, "projectId" varchar(21) NOT NULL, "value" text NOT NULL)')];
                    case 15:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('INSERT INTO "app_connection"("id", "created", "updated", "name", "appName", "projectId", "value") SELECT "id", "created", "updated", "name", "appName", "projectId", "value" FROM "temporary_app_connection"')];
                    case 16:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "temporary_app_connection"')];
                    case 17:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE UNIQUE INDEX "idx_app_connection_project_id_and_name" ON "app_connection" ("projectId", "name") ')];
                    case 18:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_project_owner_id"')];
                    case 19:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "project" RENAME TO "temporary_project"')];
                    case 20:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "project" ("id" varchar(21) PRIMARY KEY NOT NULL, "created" datetime NOT NULL DEFAULT (datetime(\'now\')), "updated" datetime NOT NULL DEFAULT (datetime(\'now\')), "ownerId" varchar(21) NOT NULL, "displayName" varchar NOT NULL, "notifyStatus" varchar NOT NULL)')];
                    case 21:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('INSERT INTO "project"("id", "created", "updated", "ownerId", "displayName", "notifyStatus") SELECT "id", "created", "updated", "ownerId", "displayName", "notifyStatus" FROM "temporary_project"')];
                    case 22:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "temporary_project"')];
                    case 23:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_project_owner_id" ON "project" ("ownerId") ')];
                    case 24:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_run_project_id_flow_id_environment_status_created_desc"')];
                    case 25:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_run_project_id_flow_id_environment_created_desc"')];
                    case 26:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_run_project_id_environment_status_created_desc"')];
                    case 27:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_run_project_id_environment_created_desc"')];
                    case 28:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow_run" RENAME TO "temporary_flow_run"')];
                    case 29:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "flow_run" ("id" varchar(21) PRIMARY KEY NOT NULL, "created" datetime NOT NULL DEFAULT (datetime(\'now\')), "updated" datetime NOT NULL DEFAULT (datetime(\'now\')), "projectId" varchar(21) NOT NULL, "flowId" varchar(21) NOT NULL, "flowVersionId" varchar(21) NOT NULL, "environment" varchar, "flowDisplayName" varchar NOT NULL, "logsFileId" varchar(21), "status" varchar NOT NULL, "tasks" integer, "startTime" datetime NOT NULL, "finishTime" datetime, "pauseMetadata" text)')];
                    case 30:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('INSERT INTO "flow_run"("id", "created", "updated", "projectId", "flowId", "flowVersionId", "environment", "flowDisplayName", "logsFileId", "status", "tasks", "startTime", "finishTime", "pauseMetadata") SELECT "id", "created", "updated", "projectId", "flowId", "flowVersionId", "environment", "flowDisplayName", "logsFileId", "status", "tasks", "startTime", "finishTime", "pauseMetadata" FROM "temporary_flow_run"')];
                    case 31:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "temporary_flow_run"')];
                    case 32:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_run_project_id_flow_id_environment_status_created_desc" ON "flow_run" ("projectId", "flowId", "environment", "status", "created") ')];
                    case 33:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_run_project_id_flow_id_environment_created_desc" ON "flow_run" ("projectId", "flowId", "environment", "created") ')];
                    case 34:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_run_project_id_environment_status_created_desc" ON "flow_run" ("projectId", "environment", "status", "created") ')];
                    case 35:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_run_project_id_environment_created_desc" ON "flow_run" ("projectId", "environment", "created") ')];
                    case 36:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_flow_version_flow_id"')];
                    case 37:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow_version" RENAME TO "temporary_flow_version"')];
                    case 38:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "flow_version" ("id" varchar(21) PRIMARY KEY NOT NULL, "created" datetime NOT NULL DEFAULT (datetime(\'now\')), "updated" datetime NOT NULL DEFAULT (datetime(\'now\')), "flowId" varchar(21) NOT NULL, "displayName" varchar NOT NULL, "trigger" text, "updatedBy" varchar, "valid" boolean NOT NULL, "state" varchar NOT NULL)')];
                    case 39:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('INSERT INTO "flow_version"("id", "created", "updated", "flowId", "displayName", "trigger", "updatedBy", "valid", "state") SELECT "id", "created", "updated", "flowId", "displayName", "trigger", "updatedBy", "valid", "state" FROM "temporary_flow_version"')];
                    case 40:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "temporary_flow_version"')];
                    case 41:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_flow_version_flow_id" ON "flow_version" ("flowId") ')];
                    case 42:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_flow_folder_id"')];
                    case 43:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_flow_project_id"')];
                    case 44:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow" RENAME TO "temporary_flow"')];
                    case 45:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "flow" ("id" varchar(21) PRIMARY KEY NOT NULL, "created" datetime NOT NULL DEFAULT (datetime(\'now\')), "updated" datetime NOT NULL DEFAULT (datetime(\'now\')), "projectId" varchar(21) NOT NULL, "folderId" varchar(21))')];
                    case 46:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('INSERT INTO "flow"("id", "created", "updated", "projectId", "folderId") SELECT "id", "created", "updated", "projectId", "folderId" FROM "temporary_flow"')];
                    case 47:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "temporary_flow"')];
                    case 48:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_flow_folder_id" ON "flow" ("folderId") ')];
                    case 49:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_flow_project_id" ON "flow" ("projectId") ')];
                    case 50:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "file" RENAME TO "temporary_file"')];
                    case 51:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "file" ("id" varchar(21) PRIMARY KEY NOT NULL, "created" datetime NOT NULL DEFAULT (datetime(\'now\')), "updated" datetime NOT NULL DEFAULT (datetime(\'now\')), "projectId" varchar(21), "data" blob NOT NULL)')];
                    case 52:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('INSERT INTO "file"("id", "created", "updated", "projectId", "data") SELECT "id", "created", "updated", "projectId", "data" FROM "temporary_file"')];
                    case 53:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "temporary_file"')];
                    case 54:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_flow_instance_project_id_flow_id"')];
                    case 55:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow_instance" RENAME TO "temporary_flow_instance"')];
                    case 56:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "flow_instance" ("id" varchar(21) PRIMARY KEY NOT NULL, "created" datetime NOT NULL DEFAULT (datetime(\'now\')), "updated" datetime NOT NULL DEFAULT (datetime(\'now\')), "projectId" varchar(21) NOT NULL, "flowId" varchar(21) NOT NULL, "flowVersionId" varchar(21) NOT NULL, "status" varchar NOT NULL, "schedule" text, CONSTRAINT "REL_cb897f5e48cc3cba1418966326" UNIQUE ("flowId"), CONSTRAINT "REL_ec72f514c21734fb7a08797d75" UNIQUE ("flowVersionId"))')];
                    case 57:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('INSERT INTO "flow_instance"("id", "created", "updated", "projectId", "flowId", "flowVersionId", "status", "schedule") SELECT "id", "created", "updated", "projectId", "flowId", "flowVersionId", "status", "schedule" FROM "temporary_flow_instance"')];
                    case 58:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "temporary_flow_instance"')];
                    case 59:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE UNIQUE INDEX "idx_flow_instance_project_id_flow_id" ON "flow_instance" ("projectId", "flowId") ')];
                    case 60:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_trigger_event_flow_id"')];
                    case 61:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "trigger_event" RENAME TO "temporary_trigger_event"')];
                    case 62:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "trigger_event" ("id" varchar(21) PRIMARY KEY NOT NULL, "created" datetime NOT NULL DEFAULT (datetime(\'now\')), "updated" datetime NOT NULL DEFAULT (datetime(\'now\')), "flowId" varchar(21) NOT NULL, "projectId" varchar(21) NOT NULL, "sourceName" varchar NOT NULL, "payload" text)')];
                    case 63:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('INSERT INTO "trigger_event"("id", "created", "updated", "flowId", "projectId", "sourceName", "payload") SELECT "id", "created", "updated", "flowId", "projectId", "sourceName", "payload" FROM "temporary_trigger_event"')];
                    case 64:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "temporary_trigger_event"')];
                    case 65:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_trigger_event_flow_id" ON "trigger_event" ("flowId") ')];
                    case 66:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_piece_metadata_name_project_id_version"')];
                    case 67:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "piece_metadata"')];
                    case 68:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_folder_project_id"')];
                    case 69:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "folder"')];
                    case 70:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_webhook_simulation_flow_id"')];
                    case 71:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "webhook_simulation"')];
                    case 72:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_app_connection_project_id_and_name"')];
                    case 73:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "app_connection"')];
                    case 74:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "user"')];
                    case 75:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "store-entry"')];
                    case 76:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_project_owner_id"')];
                    case 77:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "project"')];
                    case 78:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_run_project_id_flow_id_environment_status_created_desc"')];
                    case 79:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_run_project_id_flow_id_environment_created_desc"')];
                    case 80:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_run_project_id_environment_status_created_desc"')];
                    case 81:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_run_project_id_environment_created_desc"')];
                    case 82:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "flow_run"')];
                    case 83:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_flow_version_flow_id"')];
                    case 84:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "flow_version"')];
                    case 85:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_flow_folder_id"')];
                    case 86:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_flow_project_id"')];
                    case 87:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "flow"')];
                    case 88:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "flag"')];
                    case 89:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "file"')];
                    case 90:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_app_event_project_id_appName_identifier_value_event"')];
                    case 91:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_app_event_routing_flow_id"')];
                    case 92:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "app_event_routing"')];
                    case 93:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_flow_instance_project_id_flow_id"')];
                    case 94:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "flow_instance"')];
                    case 95:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_trigger_event_flow_id"')];
                    case 96:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "trigger_event"')];
                    case 97:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return InitialSql3Migration1690195839899;
}());
exports.InitialSql3Migration1690195839899 = InitialSql3Migration1690195839899;
