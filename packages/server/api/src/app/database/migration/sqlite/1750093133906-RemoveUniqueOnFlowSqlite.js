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
exports.RemoveUniqueOnFlowSqlite1750093133906 = void 0;
var RemoveUniqueOnFlowSqlite1750093133906 = /** @class */ (function () {
    function RemoveUniqueOnFlowSqlite1750093133906() {
        this.name = 'RemoveUniqueOnFlowSqlite1750093133906';
    }
    RemoveUniqueOnFlowSqlite1750093133906.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_issue_flowId_stepName\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_issue\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"projectId\" varchar(21) NOT NULL,\n                \"flowId\" varchar(21) NOT NULL,\n                \"status\" varchar CHECK(\n                    \"status\" IN ('RESOLVED', 'UNRESOLVED', 'ARCHIVED')\n                ) NOT NULL,\n                \"stepName\" varchar,\n                \"lastOccurrence\" datetime NOT NULL,\n                CONSTRAINT \"REL_6c7309a7ac3112d264f5d7b49f\" UNIQUE (\"flowId\"),\n                CONSTRAINT \"fk_issue_project_id\" FOREIGN KEY (\"projectId\") REFERENCES \"project\" (\"id\") ON DELETE CASCADE ON UPDATE RESTRICT,\n                CONSTRAINT \"fk_issue_flow_id\" FOREIGN KEY (\"flowId\") REFERENCES \"flow\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_issue\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"projectId\",\n                    \"flowId\",\n                    \"status\",\n                    \"stepName\",\n                    \"lastOccurrence\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"projectId\",\n                \"flowId\",\n                \"status\",\n                \"stepName\",\n                \"lastOccurrence\"\n            FROM \"issue\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"issue\"\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_issue\"\n                RENAME TO \"issue\"\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_issue_flowId_stepName\" ON \"issue\" (\"flowId\", \"stepName\")\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_issue_flowId_stepName\"\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_issue\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"projectId\" varchar(21) NOT NULL,\n                \"flowId\" varchar(21) NOT NULL,\n                \"status\" varchar CHECK(\n                    \"status\" IN ('RESOLVED', 'UNRESOLVED', 'ARCHIVED')\n                ) NOT NULL,\n                \"stepName\" varchar,\n                \"lastOccurrence\" datetime NOT NULL,\n                CONSTRAINT \"REL_6c7309a7ac3112d264f5d7b49f\" UNIQUE (\"flowId\")\n            )\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_issue\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"projectId\",\n                    \"flowId\",\n                    \"status\",\n                    \"stepName\",\n                    \"lastOccurrence\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"projectId\",\n                \"flowId\",\n                \"status\",\n                \"stepName\",\n                \"lastOccurrence\"\n            FROM \"issue\"\n        ")];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"issue\"\n        ")];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_issue\"\n                RENAME TO \"issue\"\n        ")];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_issue_flowId_stepName\" ON \"issue\" (\"flowId\", \"stepName\")\n        ")];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_issue_flowId_stepName\"\n        ")];
                    case 13:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_issue\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"projectId\" varchar(21) NOT NULL,\n                \"flowId\" varchar(21) NOT NULL,\n                \"status\" varchar CHECK(\n                    \"status\" IN ('RESOLVED', 'UNRESOLVED', 'ARCHIVED')\n                ) NOT NULL,\n                \"stepName\" varchar,\n                \"lastOccurrence\" datetime NOT NULL,\n                CONSTRAINT \"REL_6c7309a7ac3112d264f5d7b49f\" UNIQUE (\"flowId\")\n            )\n        ")];
                    case 14:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_issue\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"projectId\",\n                    \"flowId\",\n                    \"status\",\n                    \"stepName\",\n                    \"lastOccurrence\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"projectId\",\n                \"flowId\",\n                \"status\",\n                \"stepName\",\n                \"lastOccurrence\"\n            FROM \"issue\"\n        ")];
                    case 15:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"issue\"\n        ")];
                    case 16:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_issue\"\n                RENAME TO \"issue\"\n        ")];
                    case 17:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_issue_flowId_stepName\" ON \"issue\" (\"flowId\", \"stepName\")\n        ")];
                    case 18:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_issue_flowId_stepName\"\n        ")];
                    case 19:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_issue\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"projectId\" varchar(21) NOT NULL,\n                \"flowId\" varchar(21) NOT NULL,\n                \"status\" varchar CHECK(\n                    \"status\" IN ('RESOLVED', 'UNRESOLVED', 'ARCHIVED')\n                ) NOT NULL,\n                \"stepName\" varchar,\n                \"lastOccurrence\" datetime NOT NULL,\n                CONSTRAINT \"REL_6c7309a7ac3112d264f5d7b49f\" UNIQUE (\"flowId\"),\n                CONSTRAINT \"fk_issue_flow_id\" FOREIGN KEY (\"flowId\") REFERENCES \"flow\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                CONSTRAINT \"fk_issue_project_id\" FOREIGN KEY (\"projectId\") REFERENCES \"project\" (\"id\") ON DELETE CASCADE ON UPDATE RESTRICT\n            )\n        ")];
                    case 20:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_issue\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"projectId\",\n                    \"flowId\",\n                    \"status\",\n                    \"stepName\",\n                    \"lastOccurrence\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"projectId\",\n                \"flowId\",\n                \"status\",\n                \"stepName\",\n                \"lastOccurrence\"\n            FROM \"issue\"\n        ")];
                    case 21:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"issue\"\n        ")];
                    case 22:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_issue\"\n                RENAME TO \"issue\"\n        ")];
                    case 23:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_issue_flowId_stepName\" ON \"issue\" (\"flowId\", \"stepName\")\n        ")];
                    case 24:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    RemoveUniqueOnFlowSqlite1750093133906.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_issue_flowId_stepName\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"issue\"\n                RENAME TO \"temporary_issue\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"issue\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"projectId\" varchar(21) NOT NULL,\n                \"flowId\" varchar(21) NOT NULL,\n                \"status\" varchar CHECK(\n                    \"status\" IN ('RESOLVED', 'UNRESOLVED', 'ARCHIVED')\n                ) NOT NULL,\n                \"stepName\" varchar,\n                \"lastOccurrence\" datetime NOT NULL,\n                CONSTRAINT \"REL_6c7309a7ac3112d264f5d7b49f\" UNIQUE (\"flowId\")\n            )\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"issue\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"projectId\",\n                    \"flowId\",\n                    \"status\",\n                    \"stepName\",\n                    \"lastOccurrence\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"projectId\",\n                \"flowId\",\n                \"status\",\n                \"stepName\",\n                \"lastOccurrence\"\n            FROM \"temporary_issue\"\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_issue\"\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_issue_flowId_stepName\" ON \"issue\" (\"flowId\", \"stepName\")\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_issue_flowId_stepName\"\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"issue\"\n                RENAME TO \"temporary_issue\"\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"issue\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"projectId\" varchar(21) NOT NULL,\n                \"flowId\" varchar(21) NOT NULL,\n                \"status\" varchar CHECK(\n                    \"status\" IN ('RESOLVED', 'UNRESOLVED', 'ARCHIVED')\n                ) NOT NULL,\n                \"stepName\" varchar,\n                \"lastOccurrence\" datetime NOT NULL,\n                CONSTRAINT \"REL_6c7309a7ac3112d264f5d7b49f\" UNIQUE (\"flowId\")\n            )\n        ")];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"issue\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"projectId\",\n                    \"flowId\",\n                    \"status\",\n                    \"stepName\",\n                    \"lastOccurrence\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"projectId\",\n                \"flowId\",\n                \"status\",\n                \"stepName\",\n                \"lastOccurrence\"\n            FROM \"temporary_issue\"\n        ")];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_issue\"\n        ")];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_issue_flowId_stepName\" ON \"issue\" (\"flowId\", \"stepName\")\n        ")];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_issue_flowId_stepName\"\n        ")];
                    case 13:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"issue\"\n                RENAME TO \"temporary_issue\"\n        ")];
                    case 14:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"issue\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"projectId\" varchar(21) NOT NULL,\n                \"flowId\" varchar(21) NOT NULL,\n                \"status\" varchar CHECK(\n                    \"status\" IN ('RESOLVED', 'UNRESOLVED', 'ARCHIVED')\n                ) NOT NULL,\n                \"stepName\" varchar,\n                \"lastOccurrence\" datetime NOT NULL,\n                CONSTRAINT \"REL_6c7309a7ac3112d264f5d7b49f\" UNIQUE (\"flowId\"),\n                CONSTRAINT \"fk_issue_flow_id\" FOREIGN KEY (\"flowId\") REFERENCES \"flow\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 15:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"issue\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"projectId\",\n                    \"flowId\",\n                    \"status\",\n                    \"stepName\",\n                    \"lastOccurrence\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"projectId\",\n                \"flowId\",\n                \"status\",\n                \"stepName\",\n                \"lastOccurrence\"\n            FROM \"temporary_issue\"\n        ")];
                    case 16:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_issue\"\n        ")];
                    case 17:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_issue_flowId_stepName\" ON \"issue\" (\"flowId\", \"stepName\")\n        ")];
                    case 18:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_issue_flowId_stepName\"\n        ")];
                    case 19:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"issue\"\n                RENAME TO \"temporary_issue\"\n        ")];
                    case 20:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"issue\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"projectId\" varchar(21) NOT NULL,\n                \"flowId\" varchar(21) NOT NULL,\n                \"status\" varchar CHECK(\n                    \"status\" IN ('RESOLVED', 'UNRESOLVED', 'ARCHIVED')\n                ) NOT NULL,\n                \"stepName\" varchar,\n                \"lastOccurrence\" datetime NOT NULL,\n                CONSTRAINT \"REL_6c7309a7ac3112d264f5d7b49f\" UNIQUE (\"flowId\"),\n                CONSTRAINT \"fk_issue_project_id\" FOREIGN KEY (\"projectId\") REFERENCES \"project\" (\"id\") ON DELETE CASCADE ON UPDATE RESTRICT,\n                CONSTRAINT \"fk_issue_flow_id\" FOREIGN KEY (\"flowId\") REFERENCES \"flow\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 21:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"issue\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"projectId\",\n                    \"flowId\",\n                    \"status\",\n                    \"stepName\",\n                    \"lastOccurrence\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"projectId\",\n                \"flowId\",\n                \"status\",\n                \"stepName\",\n                \"lastOccurrence\"\n            FROM \"temporary_issue\"\n        ")];
                    case 22:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_issue\"\n        ")];
                    case 23:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_issue_flowId_stepName\" ON \"issue\" (\"flowId\", \"stepName\")\n        ")];
                    case 24:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return RemoveUniqueOnFlowSqlite1750093133906;
}());
exports.RemoveUniqueOnFlowSqlite1750093133906 = RemoveUniqueOnFlowSqlite1750093133906;
