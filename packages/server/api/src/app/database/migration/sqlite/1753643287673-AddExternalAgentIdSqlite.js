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
exports.AddExternalAgentIdSqlite1753643287673 = void 0;
var AddExternalAgentIdSqlite1753643287673 = /** @class */ (function () {
    function AddExternalAgentIdSqlite1753643287673() {
        this.name = 'AddExternalAgentIdSqlite1753643287673';
    }
    AddExternalAgentIdSqlite1753643287673.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_flow_version_flow_id_created_desc\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_flow_version_schema_version\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_flow_version\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"flowId\" varchar(21) NOT NULL,\n                \"displayName\" varchar NOT NULL,\n                \"trigger\" text,\n                \"updatedBy\" varchar,\n                \"valid\" boolean NOT NULL,\n                \"state\" varchar NOT NULL,\n                \"schemaVersion\" varchar,\n                \"connectionIds\" text NOT NULL,\n                \"agentIds\" text NOT NULL,\n                CONSTRAINT \"fk_updated_by_user_flow\" FOREIGN KEY (\"updatedBy\") REFERENCES \"user\" (\"id\") ON DELETE\n                SET NULL ON UPDATE NO ACTION,\n                    CONSTRAINT \"fk_flow_version_flow\" FOREIGN KEY (\"flowId\") REFERENCES \"flow\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")
                            // Insert agentIds as empty array '[]' for all rows
                        ];
                    case 3:
                        _a.sent();
                        // Insert agentIds as empty array '[]' for all rows
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_flow_version\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"flowId\",\n                    \"displayName\",\n                    \"trigger\",\n                    \"updatedBy\",\n                    \"valid\",\n                    \"state\",\n                    \"schemaVersion\",\n                    \"connectionIds\",\n                    \"agentIds\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"flowId\",\n                \"displayName\",\n                \"trigger\",\n                \"updatedBy\",\n                \"valid\",\n                \"state\",\n                \"schemaVersion\",\n                \"connectionIds\",\n                '[]'\n            FROM \"flow_version\"\n        ")];
                    case 4:
                        // Insert agentIds as empty array '[]' for all rows
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"flow_version\"\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_flow_version\"\n                RENAME TO \"flow_version\"\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_flow_version_flow_id_created_desc\" ON \"flow_version\" (\"flowId\", \"created\")\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_flow_version_schema_version\" ON \"flow_version\" (\"schemaVersion\")\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_agent\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"profilePictureUrl\" varchar NOT NULL,\n                \"displayName\" varchar NOT NULL,\n                \"description\" varchar NOT NULL,\n                \"maxSteps\" integer NOT NULL,\n                \"testPrompt\" varchar NOT NULL,\n                \"systemPrompt\" varchar NOT NULL,\n                \"projectId\" varchar NOT NULL,\n                \"platformId\" varchar NOT NULL,\n                \"mcpId\" varchar NOT NULL,\n                \"outputType\" varchar NOT NULL,\n                \"outputFields\" text NOT NULL,\n                \"externalId\" varchar NOT NULL,\n                CONSTRAINT \"FK_7103e2d16e62e3e3dc335307175\" FOREIGN KEY (\"projectId\") REFERENCES \"project\" (\"id\") ON DELETE NO ACTION ON UPDATE NO ACTION,\n                CONSTRAINT \"FK_bb2611fd1fdb5469f50c00eaf31\" FOREIGN KEY (\"platformId\") REFERENCES \"platform\" (\"id\") ON DELETE NO ACTION ON UPDATE NO ACTION\n            )\n        ")];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_agent\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"profilePictureUrl\",\n                    \"displayName\",\n                    \"description\",\n                    \"maxSteps\",\n                    \"testPrompt\",\n                    \"systemPrompt\",\n                    \"projectId\",\n                    \"platformId\",\n                    \"mcpId\",\n                    \"outputType\",\n                    \"outputFields\",\n                    \"externalId\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"profilePictureUrl\",\n                \"displayName\",\n                \"description\",\n                \"maxSteps\",\n                \"testPrompt\",\n                \"systemPrompt\",\n                \"projectId\",\n                \"platformId\",\n                \"mcpId\",\n                \"outputType\",\n                \"outputFields\",\n                \"id\"\n            FROM \"agent\"\n        ")];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"agent\"\n        ")];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_agent\"\n                RENAME TO \"agent\"\n        ")];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_ai_usage_project_created\"\n        ")];
                    case 13:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_ai_usage\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"provider\" varchar NOT NULL,\n                \"model\" varchar NOT NULL,\n                \"cost\" decimal NOT NULL,\n                \"projectId\" varchar(21) NOT NULL,\n                \"platformId\" varchar NOT NULL,\n                \"metadata\" text NOT NULL,\n                CONSTRAINT \"fk_ai_usage_project_id\" FOREIGN KEY (\"projectId\") REFERENCES \"project\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 14:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_ai_usage\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"provider\",\n                    \"model\",\n                    \"cost\",\n                    \"projectId\",\n                    \"platformId\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"provider\",\n                \"model\",\n                \"cost\",\n                \"projectId\",\n                \"platformId\"\n            FROM \"ai_usage\"\n        ")];
                    case 15:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"ai_usage\"\n        ")];
                    case 16:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_ai_usage\"\n                RENAME TO \"ai_usage\"\n        ")];
                    case 17:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_ai_usage_project_created\" ON \"ai_usage\" (\"platformId\", \"created\", \"projectId\")\n        ")];
                    case 18:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_agent_projectId_externalId\" ON \"agent\" (\"projectId\", \"externalId\")\n        ")];
                    case 19:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    AddExternalAgentIdSqlite1753643287673.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_agent_projectId_externalId\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_ai_usage_project_created\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"ai_usage\"\n                RENAME TO \"temporary_ai_usage\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"ai_usage\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"provider\" varchar NOT NULL,\n                \"model\" varchar NOT NULL,\n                \"cost\" decimal NOT NULL,\n                \"projectId\" varchar(21) NOT NULL,\n                \"platformId\" varchar NOT NULL,\n                CONSTRAINT \"fk_ai_usage_project_id\" FOREIGN KEY (\"projectId\") REFERENCES \"project\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"ai_usage\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"provider\",\n                    \"model\",\n                    \"cost\",\n                    \"projectId\",\n                    \"platformId\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"provider\",\n                \"model\",\n                \"cost\",\n                \"projectId\",\n                \"platformId\"\n            FROM \"temporary_ai_usage\"\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_ai_usage\"\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_ai_usage_project_created\" ON \"ai_usage\" (\"platformId\", \"created\", \"projectId\")\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"agent\"\n                RENAME TO \"temporary_agent\"\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"agent\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"profilePictureUrl\" varchar NOT NULL,\n                \"displayName\" varchar NOT NULL,\n                \"description\" varchar NOT NULL,\n                \"maxSteps\" integer NOT NULL,\n                \"testPrompt\" varchar NOT NULL,\n                \"systemPrompt\" varchar NOT NULL,\n                \"projectId\" varchar NOT NULL,\n                \"platformId\" varchar NOT NULL,\n                \"mcpId\" varchar NOT NULL,\n                \"outputType\" varchar NOT NULL,\n                \"outputFields\" text NOT NULL,\n                CONSTRAINT \"FK_7103e2d16e62e3e3dc335307175\" FOREIGN KEY (\"projectId\") REFERENCES \"project\" (\"id\") ON DELETE NO ACTION ON UPDATE NO ACTION,\n                CONSTRAINT \"FK_bb2611fd1fdb5469f50c00eaf31\" FOREIGN KEY (\"platformId\") REFERENCES \"platform\" (\"id\") ON DELETE NO ACTION ON UPDATE NO ACTION\n            )\n        ")];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"agent\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"profilePictureUrl\",\n                    \"displayName\",\n                    \"description\",\n                    \"maxSteps\",\n                    \"testPrompt\",\n                    \"systemPrompt\",\n                    \"projectId\",\n                    \"platformId\",\n                    \"mcpId\",\n                    \"outputType\",\n                    \"outputFields\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"profilePictureUrl\",\n                \"displayName\",\n                \"description\",\n                \"maxSteps\",\n                \"testPrompt\",\n                \"systemPrompt\",\n                \"projectId\",\n                \"platformId\",\n                \"mcpId\",\n                \"outputType\",\n                \"outputFields\"\n            FROM \"temporary_agent\"\n        ")];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_agent\"\n        ")];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_flow_version_schema_version\"\n        ")];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_flow_version_flow_id_created_desc\"\n        ")];
                    case 13:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"flow_version\"\n                RENAME TO \"temporary_flow_version\"\n        ")];
                    case 14:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"flow_version\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"flowId\" varchar(21) NOT NULL,\n                \"displayName\" varchar NOT NULL,\n                \"trigger\" text,\n                \"updatedBy\" varchar,\n                \"valid\" boolean NOT NULL,\n                \"state\" varchar NOT NULL,\n                \"schemaVersion\" varchar,\n                \"connectionIds\" text NOT NULL,\n                CONSTRAINT \"fk_updated_by_user_flow\" FOREIGN KEY (\"updatedBy\") REFERENCES \"user\" (\"id\") ON DELETE\n                SET NULL ON UPDATE NO ACTION,\n                    CONSTRAINT \"fk_flow_version_flow\" FOREIGN KEY (\"flowId\") REFERENCES \"flow\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 15:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"flow_version\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"flowId\",\n                    \"displayName\",\n                    \"trigger\",\n                    \"updatedBy\",\n                    \"valid\",\n                    \"state\",\n                    \"schemaVersion\",\n                    \"connectionIds\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"flowId\",\n                \"displayName\",\n                \"trigger\",\n                \"updatedBy\",\n                \"valid\",\n                \"state\",\n                \"schemaVersion\",\n                \"connectionIds\"\n            FROM \"temporary_flow_version\"\n        ")];
                    case 16:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_flow_version\"\n        ")];
                    case 17:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_flow_version_schema_version\" ON \"flow_version\" (\"schemaVersion\")\n        ")];
                    case 18:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_flow_version_flow_id_created_desc\" ON \"flow_version\" (\"flowId\", \"created\")\n        ")];
                    case 19:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return AddExternalAgentIdSqlite1753643287673;
}());
exports.AddExternalAgentIdSqlite1753643287673 = AddExternalAgentIdSqlite1753643287673;
