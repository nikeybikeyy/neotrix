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
exports.AddFailedStepDurationSqlite1762949199414 = void 0;
var AddFailedStepDurationSqlite1762949199414 = /** @class */ (function () {
    function AddFailedStepDurationSqlite1762949199414() {
        this.name = 'AddFailedStepDurationSqlite1762949199414';
    }
    AddFailedStepDurationSqlite1762949199414.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_flow_run_flow_failed_step\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_flow_id\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_logs_file_id\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_project_id_environment_created_desc\"\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_project_id_environment_status_created_desc\"\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_project_id_flow_id_environment_created_desc\"\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_project_id_flow_id_environment_status_created_desc\"\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_parent_run_id\"\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_flow_version_id\"\n        ")];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_flow_run\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"projectId\" varchar(21) NOT NULL,\n                \"flowId\" varchar(21) NOT NULL,\n                \"flowVersionId\" varchar(21) NOT NULL,\n                \"environment\" varchar,\n                \"logsFileId\" varchar(21),\n                \"status\" varchar NOT NULL,\n                \"startTime\" datetime NOT NULL,\n                \"finishTime\" datetime,\n                \"pauseMetadata\" text,\n                \"tags\" text,\n                \"duration\" integer,\n                \"parentRunId\" varchar(21),\n                \"failParentOnFailure\" boolean NOT NULL DEFAULT (1),\n                \"stepNameToTest\" varchar,\n                CONSTRAINT \"fk_flow_run_logs_file_id\" FOREIGN KEY (\"logsFileId\") REFERENCES \"file\" (\"id\") ON DELETE\n                SET NULL ON UPDATE NO ACTION,\n                    CONSTRAINT \"fk_flow_run_project_id\" FOREIGN KEY (\"projectId\") REFERENCES \"project\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                    CONSTRAINT \"fk_flow_run_flow_id\" FOREIGN KEY (\"flowId\") REFERENCES \"flow\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                    CONSTRAINT \"fk_flow_run_flow_version_id\" FOREIGN KEY (\"flowVersionId\") REFERENCES \"flow_version\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_flow_run\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"projectId\",\n                    \"flowId\",\n                    \"flowVersionId\",\n                    \"environment\",\n                    \"logsFileId\",\n                    \"status\",\n                    \"startTime\",\n                    \"finishTime\",\n                    \"pauseMetadata\",\n                    \"tags\",\n                    \"duration\",\n                    \"parentRunId\",\n                    \"failParentOnFailure\",\n                    \"stepNameToTest\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"projectId\",\n                \"flowId\",\n                \"flowVersionId\",\n                \"environment\",\n                \"logsFileId\",\n                \"status\",\n                \"startTime\",\n                \"finishTime\",\n                \"pauseMetadata\",\n                \"tags\",\n                \"duration\",\n                \"parentRunId\",\n                \"failParentOnFailure\",\n                \"stepNameToTest\"\n            FROM \"flow_run\"\n        ")];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"flow_run\"\n        ")];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_flow_run\"\n                RENAME TO \"flow_run\"\n        ")];
                    case 13:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_flow_id\" ON \"flow_run\" (\"flowId\")\n        ")];
                    case 14:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_logs_file_id\" ON \"flow_run\" (\"logsFileId\")\n        ")];
                    case 15:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_project_id_environment_created_desc\" ON \"flow_run\" (\"projectId\", \"environment\", \"created\")\n        ")];
                    case 16:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_project_id_environment_status_created_desc\" ON \"flow_run\" (\"projectId\", \"environment\", \"status\", \"created\")\n        ")];
                    case 17:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_project_id_flow_id_environment_created_desc\" ON \"flow_run\" (\"projectId\", \"flowId\", \"environment\", \"created\")\n        ")];
                    case 18:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_project_id_flow_id_environment_status_created_desc\" ON \"flow_run\" (\n                \"projectId\",\n                \"flowId\",\n                \"environment\",\n                \"status\",\n                \"created\"\n            )\n        ")];
                    case 19:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_parent_run_id\" ON \"flow_run\" (\"parentRunId\")\n        ")];
                    case 20:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_flow_version_id\" ON \"flow_run\" (\"flowVersionId\")\n        ")];
                    case 21:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_flow_id\"\n        ")];
                    case 22:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_logs_file_id\"\n        ")];
                    case 23:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_project_id_environment_created_desc\"\n        ")];
                    case 24:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_project_id_environment_status_created_desc\"\n        ")];
                    case 25:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_project_id_flow_id_environment_created_desc\"\n        ")];
                    case 26:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_project_id_flow_id_environment_status_created_desc\"\n        ")];
                    case 27:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_parent_run_id\"\n        ")];
                    case 28:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_flow_version_id\"\n        ")];
                    case 29:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_flow_run\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"projectId\" varchar(21) NOT NULL,\n                \"flowId\" varchar(21) NOT NULL,\n                \"flowVersionId\" varchar(21) NOT NULL,\n                \"environment\" varchar,\n                \"logsFileId\" varchar(21),\n                \"status\" varchar NOT NULL,\n                \"startTime\" datetime NOT NULL,\n                \"finishTime\" datetime,\n                \"pauseMetadata\" text,\n                \"tags\" text,\n                \"duration\" integer,\n                \"parentRunId\" varchar(21),\n                \"failParentOnFailure\" boolean NOT NULL DEFAULT (1),\n                \"stepNameToTest\" varchar,\n                \"waitDuration\" integer,\n                \"failedStep\" text,\n                \"archivedAt\" varchar,\n                CONSTRAINT \"fk_flow_run_logs_file_id\" FOREIGN KEY (\"logsFileId\") REFERENCES \"file\" (\"id\") ON DELETE\n                SET NULL ON UPDATE NO ACTION,\n                    CONSTRAINT \"fk_flow_run_project_id\" FOREIGN KEY (\"projectId\") REFERENCES \"project\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                    CONSTRAINT \"fk_flow_run_flow_id\" FOREIGN KEY (\"flowId\") REFERENCES \"flow\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                    CONSTRAINT \"fk_flow_run_flow_version_id\" FOREIGN KEY (\"flowVersionId\") REFERENCES \"flow_version\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 30:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_flow_run\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"projectId\",\n                    \"flowId\",\n                    \"flowVersionId\",\n                    \"environment\",\n                    \"logsFileId\",\n                    \"status\",\n                    \"startTime\",\n                    \"finishTime\",\n                    \"pauseMetadata\",\n                    \"tags\",\n                    \"duration\",\n                    \"parentRunId\",\n                    \"failParentOnFailure\",\n                    \"stepNameToTest\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"projectId\",\n                \"flowId\",\n                \"flowVersionId\",\n                \"environment\",\n                \"logsFileId\",\n                \"status\",\n                \"startTime\",\n                \"finishTime\",\n                \"pauseMetadata\",\n                \"tags\",\n                \"duration\",\n                \"parentRunId\",\n                \"failParentOnFailure\",\n                \"stepNameToTest\"\n            FROM \"flow_run\"\n        ")];
                    case 31:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"flow_run\"\n        ")];
                    case 32:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_flow_run\"\n                RENAME TO \"flow_run\"\n        ")];
                    case 33:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_flow_id\" ON \"flow_run\" (\"flowId\")\n        ")];
                    case 34:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_logs_file_id\" ON \"flow_run\" (\"logsFileId\")\n        ")];
                    case 35:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_project_id_environment_created_desc\" ON \"flow_run\" (\"projectId\", \"environment\", \"created\")\n        ")];
                    case 36:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_project_id_environment_status_created_desc\" ON \"flow_run\" (\"projectId\", \"environment\", \"status\", \"created\")\n        ")];
                    case 37:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_project_id_flow_id_environment_created_desc\" ON \"flow_run\" (\"projectId\", \"flowId\", \"environment\", \"created\")\n        ")];
                    case 38:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_project_id_flow_id_environment_status_created_desc\" ON \"flow_run\" (\n                \"projectId\",\n                \"flowId\",\n                \"environment\",\n                \"status\",\n                \"created\"\n            )\n        ")];
                    case 39:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_parent_run_id\" ON \"flow_run\" (\"parentRunId\")\n        ")];
                    case 40:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_flow_version_id\" ON \"flow_run\" (\"flowVersionId\")\n        ")];
                    case 41:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_flow_id\"\n        ")];
                    case 42:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_logs_file_id\"\n        ")];
                    case 43:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_project_id_environment_created_desc\"\n        ")];
                    case 44:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_project_id_environment_status_created_desc\"\n        ")];
                    case 45:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_project_id_flow_id_environment_created_desc\"\n        ")];
                    case 46:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_project_id_flow_id_environment_status_created_desc\"\n        ")];
                    case 47:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_parent_run_id\"\n        ")];
                    case 48:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_flow_version_id\"\n        ")];
                    case 49:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_flow_run\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"projectId\" varchar(21) NOT NULL,\n                \"flowId\" varchar(21) NOT NULL,\n                \"flowVersionId\" varchar(21) NOT NULL,\n                \"environment\" varchar,\n                \"logsFileId\" varchar(21),\n                \"status\" varchar NOT NULL,\n                \"startTime\" datetime,\n                \"finishTime\" datetime,\n                \"pauseMetadata\" text,\n                \"tags\" text,\n                \"duration\" integer,\n                \"parentRunId\" varchar(21),\n                \"failParentOnFailure\" boolean NOT NULL DEFAULT (1),\n                \"stepNameToTest\" varchar,\n                \"waitDuration\" integer,\n                \"failedStep\" text,\n                \"archivedAt\" varchar,\n                CONSTRAINT \"fk_flow_run_logs_file_id\" FOREIGN KEY (\"logsFileId\") REFERENCES \"file\" (\"id\") ON DELETE\n                SET NULL ON UPDATE NO ACTION,\n                    CONSTRAINT \"fk_flow_run_project_id\" FOREIGN KEY (\"projectId\") REFERENCES \"project\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                    CONSTRAINT \"fk_flow_run_flow_id\" FOREIGN KEY (\"flowId\") REFERENCES \"flow\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                    CONSTRAINT \"fk_flow_run_flow_version_id\" FOREIGN KEY (\"flowVersionId\") REFERENCES \"flow_version\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 50:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_flow_run\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"projectId\",\n                    \"flowId\",\n                    \"flowVersionId\",\n                    \"environment\",\n                    \"logsFileId\",\n                    \"status\",\n                    \"startTime\",\n                    \"finishTime\",\n                    \"pauseMetadata\",\n                    \"tags\",\n                    \"duration\",\n                    \"parentRunId\",\n                    \"failParentOnFailure\",\n                    \"stepNameToTest\",\n                    \"waitDuration\",\n                    \"failedStep\",\n                    \"archivedAt\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"projectId\",\n                \"flowId\",\n                \"flowVersionId\",\n                \"environment\",\n                \"logsFileId\",\n                \"status\",\n                \"startTime\",\n                \"finishTime\",\n                \"pauseMetadata\",\n                \"tags\",\n                \"duration\",\n                \"parentRunId\",\n                \"failParentOnFailure\",\n                \"stepNameToTest\",\n                \"waitDuration\",\n                \"failedStep\",\n                \"archivedAt\"\n            FROM \"flow_run\"\n        ")];
                    case 51:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"flow_run\"\n        ")];
                    case 52:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_flow_run\"\n                RENAME TO \"flow_run\"\n        ")];
                    case 53:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_flow_id\" ON \"flow_run\" (\"flowId\")\n        ")];
                    case 54:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_logs_file_id\" ON \"flow_run\" (\"logsFileId\")\n        ")];
                    case 55:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_project_id_environment_created_desc\" ON \"flow_run\" (\"projectId\", \"environment\", \"created\")\n        ")];
                    case 56:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_project_id_environment_status_created_desc\" ON \"flow_run\" (\"projectId\", \"environment\", \"status\", \"created\")\n        ")];
                    case 57:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_project_id_flow_id_environment_created_desc\" ON \"flow_run\" (\"projectId\", \"flowId\", \"environment\", \"created\")\n        ")];
                    case 58:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_project_id_flow_id_environment_status_created_desc\" ON \"flow_run\" (\n                \"projectId\",\n                \"flowId\",\n                \"environment\",\n                \"status\",\n                \"created\"\n            )\n        ")];
                    case 59:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_parent_run_id\" ON \"flow_run\" (\"parentRunId\")\n        ")];
                    case 60:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_flow_version_id\" ON \"flow_run\" (\"flowVersionId\")\n        ")];
                    case 61:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    AddFailedStepDurationSqlite1762949199414.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_flow_version_id\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_parent_run_id\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_project_id_flow_id_environment_status_created_desc\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_project_id_flow_id_environment_created_desc\"\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_project_id_environment_status_created_desc\"\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_project_id_environment_created_desc\"\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_logs_file_id\"\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_flow_id\"\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"flow_run\"\n                RENAME TO \"temporary_flow_run\"\n        ")];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"flow_run\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"projectId\" varchar(21) NOT NULL,\n                \"flowId\" varchar(21) NOT NULL,\n                \"flowVersionId\" varchar(21) NOT NULL,\n                \"environment\" varchar,\n                \"logsFileId\" varchar(21),\n                \"status\" varchar NOT NULL,\n                \"startTime\" datetime NOT NULL,\n                \"finishTime\" datetime,\n                \"pauseMetadata\" text,\n                \"tags\" text,\n                \"duration\" integer,\n                \"parentRunId\" varchar(21),\n                \"failParentOnFailure\" boolean NOT NULL DEFAULT (1),\n                \"stepNameToTest\" varchar,\n                \"waitDuration\" integer,\n                \"failedStep\" text,\n                \"archivedAt\" varchar,\n                CONSTRAINT \"fk_flow_run_logs_file_id\" FOREIGN KEY (\"logsFileId\") REFERENCES \"file\" (\"id\") ON DELETE\n                SET NULL ON UPDATE NO ACTION,\n                    CONSTRAINT \"fk_flow_run_project_id\" FOREIGN KEY (\"projectId\") REFERENCES \"project\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                    CONSTRAINT \"fk_flow_run_flow_id\" FOREIGN KEY (\"flowId\") REFERENCES \"flow\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                    CONSTRAINT \"fk_flow_run_flow_version_id\" FOREIGN KEY (\"flowVersionId\") REFERENCES \"flow_version\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"flow_run\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"projectId\",\n                    \"flowId\",\n                    \"flowVersionId\",\n                    \"environment\",\n                    \"logsFileId\",\n                    \"status\",\n                    \"startTime\",\n                    \"finishTime\",\n                    \"pauseMetadata\",\n                    \"tags\",\n                    \"duration\",\n                    \"parentRunId\",\n                    \"failParentOnFailure\",\n                    \"stepNameToTest\",\n                    \"waitDuration\",\n                    \"failedStep\",\n                    \"archivedAt\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"projectId\",\n                \"flowId\",\n                \"flowVersionId\",\n                \"environment\",\n                \"logsFileId\",\n                \"status\",\n                \"startTime\",\n                \"finishTime\",\n                \"pauseMetadata\",\n                \"tags\",\n                \"duration\",\n                \"parentRunId\",\n                \"failParentOnFailure\",\n                \"stepNameToTest\",\n                \"waitDuration\",\n                \"failedStep\",\n                \"archivedAt\"\n            FROM \"temporary_flow_run\"\n        ")];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_flow_run\"\n        ")];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_flow_version_id\" ON \"flow_run\" (\"flowVersionId\")\n        ")];
                    case 13:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_parent_run_id\" ON \"flow_run\" (\"parentRunId\")\n        ")];
                    case 14:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_project_id_flow_id_environment_status_created_desc\" ON \"flow_run\" (\n                \"projectId\",\n                \"flowId\",\n                \"environment\",\n                \"status\",\n                \"created\"\n            )\n        ")];
                    case 15:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_project_id_flow_id_environment_created_desc\" ON \"flow_run\" (\"projectId\", \"flowId\", \"environment\", \"created\")\n        ")];
                    case 16:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_project_id_environment_status_created_desc\" ON \"flow_run\" (\"projectId\", \"environment\", \"status\", \"created\")\n        ")];
                    case 17:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_project_id_environment_created_desc\" ON \"flow_run\" (\"projectId\", \"environment\", \"created\")\n        ")];
                    case 18:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_logs_file_id\" ON \"flow_run\" (\"logsFileId\")\n        ")];
                    case 19:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_flow_id\" ON \"flow_run\" (\"flowId\")\n        ")];
                    case 20:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_flow_version_id\"\n        ")];
                    case 21:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_parent_run_id\"\n        ")];
                    case 22:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_project_id_flow_id_environment_status_created_desc\"\n        ")];
                    case 23:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_project_id_flow_id_environment_created_desc\"\n        ")];
                    case 24:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_project_id_environment_status_created_desc\"\n        ")];
                    case 25:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_project_id_environment_created_desc\"\n        ")];
                    case 26:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_logs_file_id\"\n        ")];
                    case 27:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_flow_id\"\n        ")];
                    case 28:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"flow_run\"\n                RENAME TO \"temporary_flow_run\"\n        ")];
                    case 29:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"flow_run\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"projectId\" varchar(21) NOT NULL,\n                \"flowId\" varchar(21) NOT NULL,\n                \"flowVersionId\" varchar(21) NOT NULL,\n                \"environment\" varchar,\n                \"logsFileId\" varchar(21),\n                \"status\" varchar NOT NULL,\n                \"startTime\" datetime NOT NULL,\n                \"finishTime\" datetime,\n                \"pauseMetadata\" text,\n                \"tags\" text,\n                \"duration\" integer,\n                \"parentRunId\" varchar(21),\n                \"failParentOnFailure\" boolean NOT NULL DEFAULT (1),\n                \"stepNameToTest\" varchar,\n                CONSTRAINT \"fk_flow_run_logs_file_id\" FOREIGN KEY (\"logsFileId\") REFERENCES \"file\" (\"id\") ON DELETE\n                SET NULL ON UPDATE NO ACTION,\n                    CONSTRAINT \"fk_flow_run_project_id\" FOREIGN KEY (\"projectId\") REFERENCES \"project\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                    CONSTRAINT \"fk_flow_run_flow_id\" FOREIGN KEY (\"flowId\") REFERENCES \"flow\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                    CONSTRAINT \"fk_flow_run_flow_version_id\" FOREIGN KEY (\"flowVersionId\") REFERENCES \"flow_version\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 30:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"flow_run\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"projectId\",\n                    \"flowId\",\n                    \"flowVersionId\",\n                    \"environment\",\n                    \"logsFileId\",\n                    \"status\",\n                    \"startTime\",\n                    \"finishTime\",\n                    \"pauseMetadata\",\n                    \"tags\",\n                    \"duration\",\n                    \"parentRunId\",\n                    \"failParentOnFailure\",\n                    \"stepNameToTest\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"projectId\",\n                \"flowId\",\n                \"flowVersionId\",\n                \"environment\",\n                \"logsFileId\",\n                \"status\",\n                \"startTime\",\n                \"finishTime\",\n                \"pauseMetadata\",\n                \"tags\",\n                \"duration\",\n                \"parentRunId\",\n                \"failParentOnFailure\",\n                \"stepNameToTest\"\n            FROM \"temporary_flow_run\"\n        ")];
                    case 31:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_flow_run\"\n        ")];
                    case 32:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_flow_version_id\" ON \"flow_run\" (\"flowVersionId\")\n        ")];
                    case 33:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_parent_run_id\" ON \"flow_run\" (\"parentRunId\")\n        ")];
                    case 34:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_project_id_flow_id_environment_status_created_desc\" ON \"flow_run\" (\n                \"projectId\",\n                \"flowId\",\n                \"environment\",\n                \"status\",\n                \"created\"\n            )\n        ")];
                    case 35:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_project_id_flow_id_environment_created_desc\" ON \"flow_run\" (\"projectId\", \"flowId\", \"environment\", \"created\")\n        ")];
                    case 36:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_project_id_environment_status_created_desc\" ON \"flow_run\" (\"projectId\", \"environment\", \"status\", \"created\")\n        ")];
                    case 37:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_project_id_environment_created_desc\" ON \"flow_run\" (\"projectId\", \"environment\", \"created\")\n        ")];
                    case 38:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_logs_file_id\" ON \"flow_run\" (\"logsFileId\")\n        ")];
                    case 39:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_flow_id\" ON \"flow_run\" (\"flowId\")\n        ")];
                    case 40:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_flow_version_id\"\n        ")];
                    case 41:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_parent_run_id\"\n        ")];
                    case 42:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_project_id_flow_id_environment_status_created_desc\"\n        ")];
                    case 43:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_project_id_flow_id_environment_created_desc\"\n        ")];
                    case 44:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_project_id_environment_status_created_desc\"\n        ")];
                    case 45:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_project_id_environment_created_desc\"\n        ")];
                    case 46:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_logs_file_id\"\n        ")];
                    case 47:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_run_flow_id\"\n        ")];
                    case 48:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"flow_run\"\n                RENAME TO \"temporary_flow_run\"\n        ")];
                    case 49:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"flow_run\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"projectId\" varchar(21) NOT NULL,\n                \"flowId\" varchar(21) NOT NULL,\n                \"flowVersionId\" varchar(21) NOT NULL,\n                \"environment\" varchar,\n                \"logsFileId\" varchar(21),\n                \"status\" varchar NOT NULL,\n                \"startTime\" datetime NOT NULL,\n                \"finishTime\" datetime,\n                \"pauseMetadata\" text,\n                \"tags\" text,\n                \"duration\" integer,\n                \"failedStepName\" varchar,\n                \"parentRunId\" varchar(21),\n                \"failParentOnFailure\" boolean NOT NULL DEFAULT (1),\n                \"stepNameToTest\" varchar,\n                CONSTRAINT \"fk_flow_run_logs_file_id\" FOREIGN KEY (\"logsFileId\") REFERENCES \"file\" (\"id\") ON DELETE\n                SET NULL ON UPDATE NO ACTION,\n                    CONSTRAINT \"fk_flow_run_project_id\" FOREIGN KEY (\"projectId\") REFERENCES \"project\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                    CONSTRAINT \"fk_flow_run_flow_id\" FOREIGN KEY (\"flowId\") REFERENCES \"flow\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                    CONSTRAINT \"fk_flow_run_flow_version_id\" FOREIGN KEY (\"flowVersionId\") REFERENCES \"flow_version\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 50:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"flow_run\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"projectId\",\n                    \"flowId\",\n                    \"flowVersionId\",\n                    \"environment\",\n                    \"logsFileId\",\n                    \"status\",\n                    \"startTime\",\n                    \"finishTime\",\n                    \"pauseMetadata\",\n                    \"tags\",\n                    \"duration\",\n                    \"parentRunId\",\n                    \"failParentOnFailure\",\n                    \"stepNameToTest\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"projectId\",\n                \"flowId\",\n                \"flowVersionId\",\n                \"environment\",\n                \"logsFileId\",\n                \"status\",\n                \"startTime\",\n                \"finishTime\",\n                \"pauseMetadata\",\n                \"tags\",\n                \"duration\",\n                \"parentRunId\",\n                \"failParentOnFailure\",\n                \"stepNameToTest\"\n            FROM \"temporary_flow_run\"\n        ")];
                    case 51:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_flow_run\"\n        ")];
                    case 52:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_flow_version_id\" ON \"flow_run\" (\"flowVersionId\")\n        ")];
                    case 53:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_parent_run_id\" ON \"flow_run\" (\"parentRunId\")\n        ")];
                    case 54:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_project_id_flow_id_environment_status_created_desc\" ON \"flow_run\" (\n                \"projectId\",\n                \"flowId\",\n                \"environment\",\n                \"status\",\n                \"created\"\n            )\n        ")];
                    case 55:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_project_id_flow_id_environment_created_desc\" ON \"flow_run\" (\"projectId\", \"flowId\", \"environment\", \"created\")\n        ")];
                    case 56:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_project_id_environment_status_created_desc\" ON \"flow_run\" (\"projectId\", \"environment\", \"status\", \"created\")\n        ")];
                    case 57:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_project_id_environment_created_desc\" ON \"flow_run\" (\"projectId\", \"environment\", \"created\")\n        ")];
                    case 58:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_logs_file_id\" ON \"flow_run\" (\"logsFileId\")\n        ")];
                    case 59:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_run_flow_id\" ON \"flow_run\" (\"flowId\")\n        ")];
                    case 60:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_flow_run_flow_failed_step\" ON \"flow_run\" (\"flowId\", \"failedStepName\")\n        ")];
                    case 61:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return AddFailedStepDurationSqlite1762949199414;
}());
exports.AddFailedStepDurationSqlite1762949199414 = AddFailedStepDurationSqlite1762949199414;
