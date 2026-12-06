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
exports.AddAgentsSqlite1749953500521 = void 0;
var AddAgentsSqlite1749953500521 = /** @class */ (function () {
    function AddAgentsSqlite1749953500521() {
        this.name = 'AddAgentsSqlite1749953500521';
    }
    AddAgentsSqlite1749953500521.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"mcp_project_id\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_mcp\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"projectId\" varchar(21) NOT NULL,\n                \"token\" varchar(21) NOT NULL,\n                \"name\" varchar NOT NULL DEFAULT ('MCP Server'),\n                \"agentId\" varchar\n            )\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_mcp\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"projectId\",\n                    \"token\",\n                    \"name\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"projectId\",\n                \"token\",\n                \"name\"\n            FROM \"mcp\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"mcp\"\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_mcp\"\n                RENAME TO \"mcp\"\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"mcp_project_id\" ON \"mcp\" (\"projectId\")\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_agent\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"profilePictureUrl\" varchar NOT NULL,\n                \"displayName\" varchar NOT NULL,\n                \"description\" varchar NOT NULL,\n                \"maxSteps\" integer NOT NULL,\n                \"testPrompt\" varchar NOT NULL,\n                \"systemPrompt\" varchar NOT NULL,\n                \"projectId\" varchar NOT NULL,\n                \"platformId\" varchar NOT NULL,\n                \"mcpId\" varchar NOT NULL,\n                \"outputType\" varchar NOT NULL,\n                \"outputFields\" text NOT NULL,\n                CONSTRAINT \"FK_bb2611fd1fdb5469f50c00eaf31\" FOREIGN KEY (\"platformId\") REFERENCES \"platform\" (\"id\") ON DELETE NO ACTION ON UPDATE NO ACTION,\n                CONSTRAINT \"FK_7103e2d16e62e3e3dc335307175\" FOREIGN KEY (\"projectId\") REFERENCES \"project\" (\"id\") ON DELETE NO ACTION ON UPDATE NO ACTION\n            )\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_agent\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"profilePictureUrl\",\n                    \"displayName\",\n                    \"description\",\n                    \"maxSteps\",\n                    \"testPrompt\",\n                    \"systemPrompt\",\n                    \"projectId\",\n                    \"platformId\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"profilePictureUrl\",\n                \"displayName\",\n                \"description\",\n                \"maxSteps\",\n                \"testPrompt\",\n                \"systemPrompt\",\n                \"projectId\",\n                \"platformId\"\n            FROM \"agent\"\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"agent\"\n        ")];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_agent\"\n                RENAME TO \"agent\"\n        ")];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_ai_provider_platform_id_provider\"\n        ")];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_ai_provider\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"platformId\" varchar NOT NULL,\n                \"config\" text NOT NULL,\n                \"provider\" varchar NOT NULL\n            )\n        ")];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_ai_provider\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"platformId\",\n                    \"config\",\n                    \"provider\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"platformId\",\n                \"config\",\n                \"provider\"\n            FROM \"ai_provider\"\n        ")];
                    case 13:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"ai_provider\"\n        ")];
                    case 14:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_ai_provider\"\n                RENAME TO \"ai_provider\"\n        ")];
                    case 15:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_ai_provider_platform_id_provider\" ON \"ai_provider\" (\"platformId\", \"provider\")\n        ")];
                    case 16:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_ai_provider_platform_id_provider\"\n        ")];
                    case 17:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_ai_provider\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"platformId\" varchar(21) NOT NULL,\n                \"config\" text NOT NULL,\n                \"provider\" varchar NOT NULL\n            )\n        ")];
                    case 18:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_ai_provider\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"platformId\",\n                    \"config\",\n                    \"provider\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"platformId\",\n                \"config\",\n                \"provider\"\n            FROM \"ai_provider\"\n        ")];
                    case 19:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"ai_provider\"\n        ")];
                    case 20:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_ai_provider\"\n                RENAME TO \"ai_provider\"\n        ")];
                    case 21:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"mcp_project_id\"\n        ")];
                    case 22:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_mcp\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"projectId\" varchar(21) NOT NULL,\n                \"token\" varchar NOT NULL,\n                \"name\" varchar NOT NULL,\n                \"agentId\" varchar\n            )\n        ")];
                    case 23:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_mcp\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"projectId\",\n                    \"token\",\n                    \"name\",\n                    \"agentId\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"projectId\",\n                \"token\",\n                \"name\",\n                \"agentId\"\n            FROM \"mcp\"\n        ")];
                    case 24:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"mcp\"\n        ")];
                    case 25:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_mcp\"\n                RENAME TO \"mcp\"\n        ")];
                    case 26:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"mcp_project_id\" ON \"mcp\" (\"projectId\")\n        ")];
                    case 27:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_ai_provider_platform_id_provider\" ON \"ai_provider\" (\"platformId\", \"provider\")\n        ")];
                    case 28:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"mcp_agent_id\" ON \"mcp\" (\"agentId\")\n        ")];
                    case 29:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_ai_provider_platform_id_provider\"\n        ")];
                    case 30:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_ai_provider\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"platformId\" varchar(21) NOT NULL,\n                \"config\" text NOT NULL,\n                \"provider\" varchar NOT NULL,\n                CONSTRAINT \"fk_ai_provider_platform_id\" FOREIGN KEY (\"platformId\") REFERENCES \"platform\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 31:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_ai_provider\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"platformId\",\n                    \"config\",\n                    \"provider\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"platformId\",\n                \"config\",\n                \"provider\"\n            FROM \"ai_provider\"\n        ")];
                    case 32:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"ai_provider\"\n        ")];
                    case 33:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_ai_provider\"\n                RENAME TO \"ai_provider\"\n        ")];
                    case 34:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_ai_provider_platform_id_provider\" ON \"ai_provider\" (\"platformId\", \"provider\")\n        ")];
                    case 35:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"mcp_project_id\"\n        ")];
                    case 36:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"mcp_agent_id\"\n        ")];
                    case 37:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_mcp\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"projectId\" varchar(21) NOT NULL,\n                \"token\" varchar NOT NULL,\n                \"name\" varchar NOT NULL,\n                \"agentId\" varchar,\n                CONSTRAINT \"fk_mcp_agent_id\" FOREIGN KEY (\"agentId\") REFERENCES \"agent\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 38:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_mcp\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"projectId\",\n                    \"token\",\n                    \"name\",\n                    \"agentId\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"projectId\",\n                \"token\",\n                \"name\",\n                \"agentId\"\n            FROM \"mcp\"\n        ")];
                    case 39:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"mcp\"\n        ")];
                    case 40:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_mcp\"\n                RENAME TO \"mcp\"\n        ")];
                    case 41:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"mcp_project_id\" ON \"mcp\" (\"projectId\")\n        ")];
                    case 42:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"mcp_agent_id\" ON \"mcp\" (\"agentId\")\n        ")];
                    case 43:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    AddAgentsSqlite1749953500521.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"mcp_agent_id\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"mcp_project_id\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"mcp\"\n                RENAME TO \"temporary_mcp\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"mcp\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"projectId\" varchar(21) NOT NULL,\n                \"token\" varchar NOT NULL,\n                \"name\" varchar NOT NULL,\n                \"agentId\" varchar\n            )\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"mcp\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"projectId\",\n                    \"token\",\n                    \"name\",\n                    \"agentId\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"projectId\",\n                \"token\",\n                \"name\",\n                \"agentId\"\n            FROM \"temporary_mcp\"\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_mcp\"\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"mcp_agent_id\" ON \"mcp\" (\"agentId\")\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"mcp_project_id\" ON \"mcp\" (\"projectId\")\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_ai_provider_platform_id_provider\"\n        ")];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"ai_provider\"\n                RENAME TO \"temporary_ai_provider\"\n        ")];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"ai_provider\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"platformId\" varchar(21) NOT NULL,\n                \"config\" text NOT NULL,\n                \"provider\" varchar NOT NULL\n            )\n        ")];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"ai_provider\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"platformId\",\n                    \"config\",\n                    \"provider\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"platformId\",\n                \"config\",\n                \"provider\"\n            FROM \"temporary_ai_provider\"\n        ")];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_ai_provider\"\n        ")];
                    case 13:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_ai_provider_platform_id_provider\" ON \"ai_provider\" (\"platformId\", \"provider\")\n        ")];
                    case 14:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"mcp_agent_id\"\n        ")];
                    case 15:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_ai_provider_platform_id_provider\"\n        ")];
                    case 16:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"mcp_project_id\"\n        ")];
                    case 17:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"mcp\"\n                RENAME TO \"temporary_mcp\"\n        ")];
                    case 18:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"mcp\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"projectId\" varchar(21) NOT NULL,\n                \"token\" varchar(21) NOT NULL,\n                \"name\" varchar NOT NULL DEFAULT ('MCP Server'),\n                \"agentId\" varchar\n            )\n        ")];
                    case 19:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"mcp\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"projectId\",\n                    \"token\",\n                    \"name\",\n                    \"agentId\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"projectId\",\n                \"token\",\n                \"name\",\n                \"agentId\"\n            FROM \"temporary_mcp\"\n        ")];
                    case 20:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_mcp\"\n        ")];
                    case 21:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"mcp_project_id\" ON \"mcp\" (\"projectId\")\n        ")];
                    case 22:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"ai_provider\"\n                RENAME TO \"temporary_ai_provider\"\n        ")];
                    case 23:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"ai_provider\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"platformId\" varchar NOT NULL,\n                \"config\" text NOT NULL,\n                \"provider\" varchar NOT NULL\n            )\n        ")];
                    case 24:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"ai_provider\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"platformId\",\n                    \"config\",\n                    \"provider\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"platformId\",\n                \"config\",\n                \"provider\"\n            FROM \"temporary_ai_provider\"\n        ")];
                    case 25:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_ai_provider\"\n        ")];
                    case 26:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_ai_provider_platform_id_provider\" ON \"ai_provider\" (\"platformId\", \"provider\")\n        ")];
                    case 27:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_ai_provider_platform_id_provider\"\n        ")];
                    case 28:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"ai_provider\"\n                RENAME TO \"temporary_ai_provider\"\n        ")];
                    case 29:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"ai_provider\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"platformId\" varchar NOT NULL,\n                \"config\" text NOT NULL,\n                \"provider\" varchar NOT NULL,\n                CONSTRAINT \"fk_ai_provider_platform_id\" FOREIGN KEY (\"platformId\") REFERENCES \"platform\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 30:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"ai_provider\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"platformId\",\n                    \"config\",\n                    \"provider\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"platformId\",\n                \"config\",\n                \"provider\"\n            FROM \"temporary_ai_provider\"\n        ")];
                    case 31:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_ai_provider\"\n        ")];
                    case 32:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_ai_provider_platform_id_provider\" ON \"ai_provider\" (\"platformId\", \"provider\")\n        ")];
                    case 33:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"agent\"\n                RENAME TO \"temporary_agent\"\n        ")];
                    case 34:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"agent\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"profilePictureUrl\" varchar NOT NULL,\n                \"displayName\" varchar NOT NULL,\n                \"description\" varchar NOT NULL,\n                \"maxSteps\" integer NOT NULL,\n                \"testPrompt\" varchar NOT NULL,\n                \"systemPrompt\" varchar NOT NULL,\n                \"projectId\" varchar NOT NULL,\n                \"platformId\" varchar NOT NULL,\n                CONSTRAINT \"FK_bb2611fd1fdb5469f50c00eaf31\" FOREIGN KEY (\"platformId\") REFERENCES \"platform\" (\"id\") ON DELETE NO ACTION ON UPDATE NO ACTION,\n                CONSTRAINT \"FK_7103e2d16e62e3e3dc335307175\" FOREIGN KEY (\"projectId\") REFERENCES \"project\" (\"id\") ON DELETE NO ACTION ON UPDATE NO ACTION\n            )\n        ")];
                    case 35:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"agent\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"profilePictureUrl\",\n                    \"displayName\",\n                    \"description\",\n                    \"maxSteps\",\n                    \"testPrompt\",\n                    \"systemPrompt\",\n                    \"projectId\",\n                    \"platformId\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"profilePictureUrl\",\n                \"displayName\",\n                \"description\",\n                \"maxSteps\",\n                \"testPrompt\",\n                \"systemPrompt\",\n                \"projectId\",\n                \"platformId\"\n            FROM \"temporary_agent\"\n        ")];
                    case 36:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_agent\"\n        ")];
                    case 37:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"mcp_project_id\"\n        ")];
                    case 38:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"mcp\"\n                RENAME TO \"temporary_mcp\"\n        ")];
                    case 39:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"mcp\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"projectId\" varchar(21) NOT NULL,\n                \"token\" varchar(21) NOT NULL,\n                \"name\" varchar NOT NULL DEFAULT ('MCP Server')\n            )\n        ")];
                    case 40:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"mcp\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"projectId\",\n                    \"token\",\n                    \"name\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"projectId\",\n                \"token\",\n                \"name\"\n            FROM \"temporary_mcp\"\n        ")];
                    case 41:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_mcp\"\n        ")];
                    case 42:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"mcp_project_id\" ON \"mcp\" (\"projectId\")\n        ")];
                    case 43:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return AddAgentsSqlite1749953500521;
}());
exports.AddAgentsSqlite1749953500521 = AddAgentsSqlite1749953500521;
