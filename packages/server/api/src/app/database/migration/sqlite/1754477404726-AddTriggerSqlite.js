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
exports.AddTriggerSqlite1754477404726 = void 0;
exports.insertScheduleFromFlowsMigration = insertScheduleFromFlowsMigration;
var system_1 = require("../../../helper/system/system");
var AddTriggerSqlite1754477404726 = /** @class */ (function () {
    function AddTriggerSqlite1754477404726() {
        this.name = 'AddTriggerSqlite1754477404726';
    }
    AddTriggerSqlite1754477404726.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"trigger_source\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"deleted\" datetime,\n                \"flowId\" varchar NOT NULL,\n                \"flowVersionId\" varchar NOT NULL,\n                \"handshakeConfiguration\" text,\n                \"projectId\" varchar NOT NULL,\n                \"type\" varchar NOT NULL,\n                \"schedule\" text,\n                \"pieceName\" varchar NOT NULL,\n                \"pieceVersion\" varchar NOT NULL,\n                \"simulate\" boolean NOT NULL\n            )\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, insertScheduleFromFlowsMigration(queryRunner, system_1.system.globalLogger())];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_trigger_project_id_flow_id_simulate\" ON \"trigger_source\" (\"projectId\", \"flowId\", \"simulate\")\n            WHERE deleted IS NULL\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_trigger_flow_id_simulate\" ON \"trigger_source\" (\"flowId\", \"simulate\")\n            WHERE deleted IS NULL\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"trigger_run\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"payloadFileId\" varchar,\n                \"pieceName\" varchar NOT NULL,\n                \"pieceVersion\" varchar NOT NULL,\n                \"error\" varchar,\n                \"status\" varchar NOT NULL,\n                \"triggerSourceId\" varchar(21) NOT NULL,\n                \"projectId\" varchar(21) NOT NULL,\n                \"platformId\" varchar(21) NOT NULL,\n                \"flowId\" varchar(21),\n                CONSTRAINT \"REL_b76b435f583d4e68c892a7fafa\" UNIQUE (\"payloadFileId\")\n            )\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_trigger_run_project_id_trigger_source_id_status\" ON \"trigger_run\" (\"projectId\", \"triggerSourceId\")\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_created_piece_name_platform_id\" ON \"trigger_run\" (\"created\", \"platformId\", \"pieceName\")\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_flow_project_id\"\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_flow_folder_id\"\n        ")];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_flow\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"projectId\" varchar(21) NOT NULL,\n                \"folderId\" varchar(21),\n                \"status\" varchar CHECK(\"status\" IN ('ENABLED', 'DISABLED')) NOT NULL DEFAULT ('DISABLED'),\n                \"publishedVersionId\" varchar(21),\n                \"externalId\" varchar NOT NULL,\n                \"metadata\" text,\n                CONSTRAINT \"UQ_15375936ad7b8c5dc3f50783a22\" UNIQUE (\"publishedVersionId\"),\n                CONSTRAINT \"fk_flow_published_version\" FOREIGN KEY (\"publishedVersionId\") REFERENCES \"flow_version\" (\"id\") ON DELETE RESTRICT ON UPDATE NO ACTION,\n                CONSTRAINT \"fk_flow_folder_id\" FOREIGN KEY (\"folderId\") REFERENCES \"folder\" (\"id\") ON DELETE\n                SET NULL ON UPDATE NO ACTION,\n                    CONSTRAINT \"fk_flow_project_id\" FOREIGN KEY (\"projectId\") REFERENCES \"project\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_flow\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"projectId\",\n                    \"folderId\",\n                    \"status\",\n                    \"publishedVersionId\",\n                    \"externalId\",\n                    \"metadata\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"projectId\",\n                \"folderId\",\n                \"status\",\n                \"publishedVersionId\",\n                \"externalId\",\n                \"metadata\"\n            FROM \"flow\"\n        ")];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"flow\"\n        ")];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_flow\"\n                RENAME TO \"flow\"\n        ")];
                    case 13:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_flow_project_id\" ON \"flow\" (\"projectId\")\n        ")];
                    case 14:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_flow_folder_id\" ON \"flow\" (\"folderId\")\n        ")];
                    case 15:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_trigger_project_id_flow_id_simulate\"\n        ")];
                    case 16:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_trigger_flow_id_simulate\"\n        ")];
                    case 17:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_trigger_source\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"deleted\" datetime,\n                \"flowId\" varchar NOT NULL,\n                \"flowVersionId\" varchar NOT NULL,\n                \"handshakeConfiguration\" text,\n                \"projectId\" varchar NOT NULL,\n                \"type\" varchar NOT NULL,\n                \"schedule\" text,\n                \"pieceName\" varchar NOT NULL,\n                \"pieceVersion\" varchar NOT NULL,\n                \"simulate\" boolean NOT NULL,\n                CONSTRAINT \"FK_3d3024c914f2fbf4f9e25029816\" FOREIGN KEY (\"flowId\") REFERENCES \"flow\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                CONSTRAINT \"FK_5f28d74a4fdaf3fc91e6a0e7450\" FOREIGN KEY (\"projectId\") REFERENCES \"project\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 18:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_trigger_source\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"deleted\",\n                    \"flowId\",\n                    \"flowVersionId\",\n                    \"handshakeConfiguration\",\n                    \"projectId\",\n                    \"type\",\n                    \"schedule\",\n                    \"pieceName\",\n                    \"pieceVersion\",\n                    \"simulate\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"deleted\",\n                \"flowId\",\n                \"flowVersionId\",\n                \"handshakeConfiguration\",\n                \"projectId\",\n                \"type\",\n                \"schedule\",\n                \"pieceName\",\n                \"pieceVersion\",\n                \"simulate\"\n            FROM \"trigger_source\"\n        ")];
                    case 19:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"trigger_source\"\n        ")];
                    case 20:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_trigger_source\"\n                RENAME TO \"trigger_source\"\n        ")];
                    case 21:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_trigger_project_id_flow_id_simulate\" ON \"trigger_source\" (\"projectId\", \"flowId\", \"simulate\")\n            WHERE deleted IS NULL\n        ")];
                    case 22:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_trigger_flow_id_simulate\" ON \"trigger_source\" (\"flowId\", \"simulate\")\n            WHERE deleted IS NULL\n        ")];
                    case 23:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_trigger_run_project_id_trigger_source_id_status\"\n        ")];
                    case 24:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_created_piece_name_platform_id\"\n        ")];
                    case 25:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_trigger_run\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"payloadFileId\" varchar,\n                \"pieceName\" varchar NOT NULL,\n                \"pieceVersion\" varchar NOT NULL,\n                \"error\" varchar,\n                \"status\" varchar NOT NULL,\n                \"triggerSourceId\" varchar(21) NOT NULL,\n                \"projectId\" varchar(21) NOT NULL,\n                \"platformId\" varchar(21) NOT NULL,\n                \"flowId\" varchar(21),\n                CONSTRAINT \"REL_b76b435f583d4e68c892a7fafa\" UNIQUE (\"payloadFileId\"),\n                CONSTRAINT \"fk_trigger_run_trigger_source_id\" FOREIGN KEY (\"triggerSourceId\") REFERENCES \"trigger_source\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                CONSTRAINT \"fk_trigger_run_platform_id\" FOREIGN KEY (\"platformId\") REFERENCES \"platform\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                CONSTRAINT \"fk_trigger_run_payload_file_id\" FOREIGN KEY (\"payloadFileId\") REFERENCES \"file\" (\"id\") ON DELETE\n                SET NULL ON UPDATE NO ACTION,\n                    CONSTRAINT \"fk_trigger_run_project_id\" FOREIGN KEY (\"projectId\") REFERENCES \"project\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                    CONSTRAINT \"fk_trigger_run_flow_id\" FOREIGN KEY (\"flowId\") REFERENCES \"flow\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 26:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_trigger_run\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"payloadFileId\",\n                    \"pieceName\",\n                    \"pieceVersion\",\n                    \"error\",\n                    \"status\",\n                    \"triggerSourceId\",\n                    \"projectId\",\n                    \"platformId\",\n                    \"flowId\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"payloadFileId\",\n                \"pieceName\",\n                \"pieceVersion\",\n                \"error\",\n                \"status\",\n                \"triggerSourceId\",\n                \"projectId\",\n                \"platformId\",\n                \"flowId\"\n            FROM \"trigger_run\"\n        ")];
                    case 27:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"trigger_run\"\n        ")];
                    case 28:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_trigger_run\"\n                RENAME TO \"trigger_run\"\n        ")];
                    case 29:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_trigger_run_project_id_trigger_source_id_status\" ON \"trigger_run\" (\"projectId\", \"triggerSourceId\")\n        ")];
                    case 30:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_created_piece_name_platform_id\" ON \"trigger_run\" (\"created\", \"platformId\", \"pieceName\")\n        ")];
                    case 31:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    AddTriggerSqlite1754477404726.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_created_piece_name_platform_id\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_trigger_run_project_id_trigger_source_id_status\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"trigger_run\"\n                RENAME TO \"temporary_trigger_run\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"trigger_run\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"payloadFileId\" varchar,\n                \"pieceName\" varchar NOT NULL,\n                \"pieceVersion\" varchar NOT NULL,\n                \"error\" varchar,\n                \"status\" varchar NOT NULL,\n                \"triggerSourceId\" varchar(21) NOT NULL,\n                \"projectId\" varchar(21) NOT NULL,\n                \"platformId\" varchar(21) NOT NULL,\n                \"flowId\" varchar(21),\n                CONSTRAINT \"REL_b76b435f583d4e68c892a7fafa\" UNIQUE (\"payloadFileId\")\n            )\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"trigger_run\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"payloadFileId\",\n                    \"pieceName\",\n                    \"pieceVersion\",\n                    \"error\",\n                    \"status\",\n                    \"triggerSourceId\",\n                    \"projectId\",\n                    \"platformId\",\n                    \"flowId\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"payloadFileId\",\n                \"pieceName\",\n                \"pieceVersion\",\n                \"error\",\n                \"status\",\n                \"triggerSourceId\",\n                \"projectId\",\n                \"platformId\",\n                \"flowId\"\n            FROM \"temporary_trigger_run\"\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_trigger_run\"\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_created_piece_name_platform_id\" ON \"trigger_run\" (\"created\", \"platformId\", \"pieceName\")\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_trigger_run_project_id_trigger_source_id_status\" ON \"trigger_run\" (\"projectId\", \"triggerSourceId\")\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_trigger_flow_id_simulate\"\n        ")];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_trigger_project_id_flow_id_simulate\"\n        ")];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"trigger_source\"\n                RENAME TO \"temporary_trigger_source\"\n        ")];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"trigger_source\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"deleted\" datetime,\n                \"flowId\" varchar NOT NULL,\n                \"flowVersionId\" varchar NOT NULL,\n                \"handshakeConfiguration\" text,\n                \"projectId\" varchar NOT NULL,\n                \"type\" varchar NOT NULL,\n                \"schedule\" text,\n                \"pieceName\" varchar NOT NULL,\n                \"pieceVersion\" varchar NOT NULL,\n                \"simulate\" boolean NOT NULL\n            )\n        ")];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"trigger_source\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"deleted\",\n                    \"flowId\",\n                    \"flowVersionId\",\n                    \"handshakeConfiguration\",\n                    \"projectId\",\n                    \"type\",\n                    \"schedule\",\n                    \"pieceName\",\n                    \"pieceVersion\",\n                    \"simulate\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"deleted\",\n                \"flowId\",\n                \"flowVersionId\",\n                \"handshakeConfiguration\",\n                \"projectId\",\n                \"type\",\n                \"schedule\",\n                \"pieceName\",\n                \"pieceVersion\",\n                \"simulate\"\n            FROM \"temporary_trigger_source\"\n        ")];
                    case 13:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_trigger_source\"\n        ")];
                    case 14:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_trigger_flow_id_simulate\" ON \"trigger_source\" (\"flowId\", \"simulate\")\n            WHERE deleted IS NULL\n        ")];
                    case 15:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_trigger_project_id_flow_id_simulate\" ON \"trigger_source\" (\"projectId\", \"flowId\", \"simulate\")\n            WHERE deleted IS NULL\n        ")];
                    case 16:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_flow_folder_id\"\n        ")];
                    case 17:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_flow_project_id\"\n        ")];
                    case 18:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"flow\"\n                RENAME TO \"temporary_flow\"\n        ")];
                    case 19:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"flow\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"projectId\" varchar(21) NOT NULL,\n                \"folderId\" varchar(21),\n                \"status\" varchar CHECK(\"status\" IN ('ENABLED', 'DISABLED')) NOT NULL DEFAULT ('DISABLED'),\n                \"schedule\" text,\n                \"publishedVersionId\" varchar(21),\n                \"externalId\" varchar NOT NULL,\n                \"metadata\" text,\n                \"handshakeConfiguration\" text,\n                CONSTRAINT \"UQ_15375936ad7b8c5dc3f50783a22\" UNIQUE (\"publishedVersionId\"),\n                CONSTRAINT \"fk_flow_published_version\" FOREIGN KEY (\"publishedVersionId\") REFERENCES \"flow_version\" (\"id\") ON DELETE RESTRICT ON UPDATE NO ACTION,\n                CONSTRAINT \"fk_flow_folder_id\" FOREIGN KEY (\"folderId\") REFERENCES \"folder\" (\"id\") ON DELETE\n                SET NULL ON UPDATE NO ACTION,\n                    CONSTRAINT \"fk_flow_project_id\" FOREIGN KEY (\"projectId\") REFERENCES \"project\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 20:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"flow\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"projectId\",\n                    \"folderId\",\n                    \"status\",\n                    \"publishedVersionId\",\n                    \"externalId\",\n                    \"metadata\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"projectId\",\n                \"folderId\",\n                \"status\",\n                \"publishedVersionId\",\n                \"externalId\",\n                \"metadata\"\n            FROM \"temporary_flow\"\n        ")];
                    case 21:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_flow\"\n        ")];
                    case 22:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_flow_folder_id\" ON \"flow\" (\"folderId\")\n        ")];
                    case 23:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_flow_project_id\" ON \"flow\" (\"projectId\")\n        ")];
                    case 24:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_created_piece_name_platform_id\"\n        ")];
                    case 25:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_trigger_run_project_id_trigger_source_id_status\"\n        ")];
                    case 26:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"trigger_run\"\n        ")];
                    case 27:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_trigger_flow_id_simulate\"\n        ")];
                    case 28:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_trigger_project_id_flow_id_simulate\"\n        ")];
                    case 29:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"trigger_source\"\n        ")];
                    case 30:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return AddTriggerSqlite1754477404726;
}());
exports.AddTriggerSqlite1754477404726 = AddTriggerSqlite1754477404726;
function insertScheduleFromFlowsMigration(queryRunner, log) {
    return __awaiter(this, void 0, void 0, function () {
        var flowIds, i, flowIdsChunk, flowIdsChunkPromises;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, queryRunner.query("\n        SELECT \"id\" FROM \"flow\" WHERE \"status\" = 'ENABLED'\n    ")];
                case 1:
                    flowIds = _a.sent();
                    log.info({
                        name: 'insertScheduleFromFlowsMigration',
                        message: 'fetched total flows',
                        total: flowIds.length,
                    });
                    i = 0;
                    _a.label = 2;
                case 2:
                    if (!(i < flowIds.length)) return [3 /*break*/, 5];
                    flowIdsChunk = flowIds.slice(i, i + 1000).map(function (flowId) { return flowId.id; });
                    flowIdsChunkPromises = flowIdsChunk.map(function (flowId) { return migrateSingleFlow(queryRunner, flowId); });
                    return [4 /*yield*/, Promise.all(flowIdsChunkPromises)];
                case 3:
                    _a.sent();
                    log.info({
                        name: 'insertScheduleFromFlowsMigration',
                        migrated: flowIdsChunk.length,
                    });
                    _a.label = 4;
                case 4:
                    i += 1000;
                    return [3 /*break*/, 2];
                case 5: return [2 /*return*/];
            }
        });
    });
}
function migrateSingleFlow(queryRunner, flowId) {
    return __awaiter(this, void 0, void 0, function () {
        var dbType, param, flowQuery, flow, flowRow, flowVersionQuery, flowVersion, flowVersionRow, trigger, pieceName, pieceVersion, type, insertQuery, insertParams;
        var _a, _b;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    dbType = queryRunner.connection.options.type;
                    param = function (i) { return dbType === 'postgres' ? "$".concat(i) : '?'; };
                    flowQuery = "SELECT * FROM \"flow\" WHERE \"id\" = ".concat(param(1));
                    return [4 /*yield*/, queryRunner.query(flowQuery, [flowId])];
                case 1:
                    flow = _c.sent();
                    flowRow = flow[0] || (flow.records && flow.records[0]);
                    if (!flowRow) {
                        return [2 /*return*/];
                    }
                    flowVersionQuery = "SELECT * FROM \"flow_version\" WHERE \"id\" = ".concat(param(1));
                    return [4 /*yield*/, queryRunner.query(flowVersionQuery, [flowRow.publishedVersionId])];
                case 2:
                    flowVersion = _c.sent();
                    flowVersionRow = flowVersion[0] || (flowVersion.records && flowVersion.records[0]);
                    if (!flowVersionRow) {
                        return [2 /*return*/];
                    }
                    if (typeof flowVersionRow.trigger === 'string') {
                        try {
                            trigger = JSON.parse(flowVersionRow.trigger);
                        }
                        catch (e) {
                            throw new Error("Failed to parse trigger JSON for flowVersion ".concat(flowVersionRow.id));
                        }
                    }
                    else {
                        trigger = flowVersionRow.trigger;
                    }
                    pieceName = (_a = trigger === null || trigger === void 0 ? void 0 : trigger.settings) === null || _a === void 0 ? void 0 : _a.pieceName;
                    pieceVersion = (_b = trigger === null || trigger === void 0 ? void 0 : trigger.settings) === null || _b === void 0 ? void 0 : _b.pieceVersion;
                    if (!pieceName || !pieceVersion) {
                        return [2 /*return*/];
                    }
                    type = flowRow.schedule != null ? 'POLLING' : 'WEBHOOK';
                    if (dbType === 'postgres') {
                        insertQuery = "\n            INSERT INTO \"trigger_source\" (\n                \"id\", \"flowId\", \"flowVersionId\", \"handshakeConfiguration\", \"projectId\", \"type\", \"schedule\", \"pieceName\", \"pieceVersion\", \"simulate\"\n            )\n            VALUES (".concat(param(1), ", ").concat(param(2), ", ").concat(param(3), ", ").concat(param(4), ", ").concat(param(5), ", ").concat(param(6), ", ").concat(param(7), ", ").concat(param(8), ", ").concat(param(9), ", ").concat(param(10), ")\n            ON CONFLICT DO NOTHING\n        ");
                        insertParams = [
                            flowRow.id,
                            flowRow.id,
                            flowRow.publishedVersionId,
                            flowRow.handshakeConfiguration,
                            flowRow.projectId,
                            type,
                            flowRow.schedule,
                            pieceName,
                            pieceVersion,
                            false,
                        ];
                    }
                    else {
                        // sqlite
                        insertQuery = "\n            INSERT INTO \"trigger_source\" (\n                \"id\", \"flowId\", \"flowVersionId\", \"handshakeConfiguration\", \"projectId\", \"type\", \"schedule\", \"pieceName\", \"pieceVersion\", \"simulate\"\n            )\n            VALUES (".concat(param(1), ", ").concat(param(2), ", ").concat(param(3), ", ").concat(param(4), ", ").concat(param(5), ", ").concat(param(6), ", ").concat(param(7), ", ").concat(param(8), ", ").concat(param(9), ", ").concat(param(10), ")\n            ON CONFLICT DO NOTHING\n        ");
                        insertParams = [
                            flowRow.id,
                            flowRow.id,
                            flowRow.publishedVersionId,
                            flowRow.handshakeConfiguration,
                            flowRow.projectId,
                            type,
                            flowRow.schedule,
                            pieceName,
                            pieceVersion,
                            false,
                        ];
                    }
                    return [4 /*yield*/, queryRunner.query(insertQuery, insertParams)];
                case 3:
                    _c.sent();
                    return [2 /*return*/];
            }
        });
    });
}
