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
exports.RemoveAgentidFromMcpEntity1761428653922 = void 0;
var RemoveAgentidFromMcpEntity1761428653922 = /** @class */ (function () {
    function RemoveAgentidFromMcpEntity1761428653922() {
        this.name = 'RemoveAgentidFromMcpEntity1760452015042';
    }
    RemoveAgentidFromMcpEntity1761428653922.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_mcp_run_project_id\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_mcp_run_tool_id\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_mcp_run_mcp_id\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_mcp_run\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"mcpId\" varchar(21) NOT NULL,\n                \"projectId\" varchar(21) NOT NULL,\n                \"toolId\" varchar(21),\n                \"metadata\" text NOT NULL,\n                \"input\" text NOT NULL,\n                \"output\" text NOT NULL,\n                \"status\" varchar NOT NULL\n            )\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_mcp_run\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"mcpId\",\n                    \"projectId\",\n                    \"toolId\",\n                    \"metadata\",\n                    \"input\",\n                    \"output\",\n                    \"status\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"mcpId\",\n                \"projectId\",\n                \"toolId\",\n                \"metadata\",\n                \"input\",\n                \"output\",\n                \"status\"\n            FROM \"mcp_run\"\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"mcp_run\"\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_mcp_run\"\n                RENAME TO \"mcp_run\"\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_mcp_run_project_id\" ON \"mcp_run\" (\"projectId\")\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_mcp_run_tool_id\" ON \"mcp_run\" (\"toolId\")\n        ")];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_mcp_run_mcp_id\" ON \"mcp_run\" (\"mcpId\")\n        ")];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_mcp_tool_flow_id\"\n        ")];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_mcp_tool_mcp_id\"\n        ")];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_mcp_tool\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"mcpId\" varchar(21) NOT NULL,\n                \"type\" varchar CHECK(\"type\" IN ('PIECE', 'FLOW')) NOT NULL,\n                \"pieceMetadata\" text,\n                \"flowId\" varchar,\n                \"externalId\" varchar(21) NOT NULL\n            )\n        ")];
                    case 13:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_mcp_tool\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"mcpId\",\n                    \"type\",\n                    \"pieceMetadata\",\n                    \"flowId\",\n                    \"externalId\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"mcpId\",\n                \"type\",\n                \"pieceMetadata\",\n                \"flowId\",\n                \"externalId\"\n            FROM \"mcp_tool\"\n        ")];
                    case 14:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"mcp_tool\"\n        ")];
                    case 15:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_mcp_tool\"\n                RENAME TO \"mcp_tool\"\n        ")];
                    case 16:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_mcp_tool_flow_id\" ON \"mcp_tool\" (\"flowId\")\n        ")];
                    case 17:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_mcp_tool_mcp_id\" ON \"mcp_tool\" (\"mcpId\")\n        ")];
                    case 18:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"mcp_project_id_external_id\"\n        ")];
                    case 19:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_mcp\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"name\" varchar NOT NULL,\n                \"projectId\" varchar(21) NOT NULL,\n                \"token\" varchar NOT NULL,\n                \"externalId\" varchar(21) NOT NULL\n            )\n        ")];
                    case 20:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_mcp\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"name\",\n                    \"projectId\",\n                    \"token\",\n                    \"externalId\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"name\",\n                \"projectId\",\n                \"token\",\n                \"externalId\"\n            FROM \"mcp\"\n        ")];
                    case 21:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"mcp\"\n        ")];
                    case 22:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_mcp\"\n                RENAME TO \"mcp\"\n        ")];
                    case 23:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"mcp_project_id_external_id\" ON \"mcp\" (\"projectId\", \"externalId\")\n        ")];
                    case 24:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_mcp_tool_flow_id\"\n        ")];
                    case 25:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_mcp_tool_mcp_id\"\n        ")];
                    case 26:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_mcp_tool\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"mcpId\" varchar(21) NOT NULL,\n                \"type\" varchar CHECK(\"type\" IN ('PIECE', 'FLOW')) NOT NULL,\n                \"pieceMetadata\" text,\n                \"flowId\" varchar,\n                \"externalId\" varchar(21) NOT NULL,\n                CONSTRAINT \"FK_ff5eb8d6e2b6375d0d98569d5fb\" FOREIGN KEY (\"mcpId\") REFERENCES \"mcp\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                CONSTRAINT \"FK_3f26c7b876fba48b9e90efb3d79\" FOREIGN KEY (\"flowId\") REFERENCES \"flow\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 27:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_mcp_tool\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"mcpId\",\n                    \"type\",\n                    \"pieceMetadata\",\n                    \"flowId\",\n                    \"externalId\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"mcpId\",\n                \"type\",\n                \"pieceMetadata\",\n                \"flowId\",\n                \"externalId\"\n            FROM \"mcp_tool\"\n        ")];
                    case 28:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"mcp_tool\"\n        ")];
                    case 29:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_mcp_tool\"\n                RENAME TO \"mcp_tool\"\n        ")];
                    case 30:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_mcp_tool_flow_id\" ON \"mcp_tool\" (\"flowId\")\n        ")];
                    case 31:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_mcp_tool_mcp_id\" ON \"mcp_tool\" (\"mcpId\")\n        ")];
                    case 32:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_mcp_run_project_id\"\n        ")];
                    case 33:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_mcp_run_tool_id\"\n        ")];
                    case 34:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_mcp_run_mcp_id\"\n        ")];
                    case 35:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_mcp_run\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"mcpId\" varchar(21) NOT NULL,\n                \"projectId\" varchar(21) NOT NULL,\n                \"toolId\" varchar(21),\n                \"metadata\" text NOT NULL,\n                \"input\" text NOT NULL,\n                \"output\" text NOT NULL,\n                \"status\" varchar NOT NULL,\n                CONSTRAINT \"fk_mcp_run_mcp_id\" FOREIGN KEY (\"mcpId\") REFERENCES \"mcp\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                CONSTRAINT \"fk_mcp_run_tool_id\" FOREIGN KEY (\"toolId\") REFERENCES \"mcp_tool\" (\"id\") ON DELETE\n                SET NULL ON UPDATE NO ACTION,\n                    CONSTRAINT \"fk_mcp_run_project_id\" FOREIGN KEY (\"projectId\") REFERENCES \"project\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 36:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_mcp_run\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"mcpId\",\n                    \"projectId\",\n                    \"toolId\",\n                    \"metadata\",\n                    \"input\",\n                    \"output\",\n                    \"status\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"mcpId\",\n                \"projectId\",\n                \"toolId\",\n                \"metadata\",\n                \"input\",\n                \"output\",\n                \"status\"\n            FROM \"mcp_run\"\n        ")];
                    case 37:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"mcp_run\"\n        ")];
                    case 38:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_mcp_run\"\n                RENAME TO \"mcp_run\"\n        ")];
                    case 39:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_mcp_run_project_id\" ON \"mcp_run\" (\"projectId\")\n        ")];
                    case 40:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_mcp_run_tool_id\" ON \"mcp_run\" (\"toolId\")\n        ")];
                    case 41:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_mcp_run_mcp_id\" ON \"mcp_run\" (\"mcpId\")\n        ")];
                    case 42:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    RemoveAgentidFromMcpEntity1761428653922.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_mcp_run_mcp_id\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_mcp_run_tool_id\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_mcp_run_project_id\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"mcp_run\"\n                RENAME TO \"temporary_mcp_run\"\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"mcp_run\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"mcpId\" varchar(21) NOT NULL,\n                \"projectId\" varchar(21) NOT NULL,\n                \"toolId\" varchar(21),\n                \"metadata\" text NOT NULL,\n                \"input\" text NOT NULL,\n                \"output\" text NOT NULL,\n                \"status\" varchar NOT NULL\n            )\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"mcp_run\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"mcpId\",\n                    \"projectId\",\n                    \"toolId\",\n                    \"metadata\",\n                    \"input\",\n                    \"output\",\n                    \"status\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"mcpId\",\n                \"projectId\",\n                \"toolId\",\n                \"metadata\",\n                \"input\",\n                \"output\",\n                \"status\"\n            FROM \"temporary_mcp_run\"\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_mcp_run\"\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_mcp_run_mcp_id\" ON \"mcp_run\" (\"mcpId\")\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_mcp_run_tool_id\" ON \"mcp_run\" (\"toolId\")\n        ")];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_mcp_run_project_id\" ON \"mcp_run\" (\"projectId\")\n        ")];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_mcp_tool_mcp_id\"\n        ")];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_mcp_tool_flow_id\"\n        ")];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"mcp_tool\"\n                RENAME TO \"temporary_mcp_tool\"\n        ")];
                    case 13:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"mcp_tool\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"mcpId\" varchar(21) NOT NULL,\n                \"type\" varchar CHECK(\"type\" IN ('PIECE', 'FLOW')) NOT NULL,\n                \"pieceMetadata\" text,\n                \"flowId\" varchar,\n                \"externalId\" varchar(21) NOT NULL\n            )\n        ")];
                    case 14:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"mcp_tool\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"mcpId\",\n                    \"type\",\n                    \"pieceMetadata\",\n                    \"flowId\",\n                    \"externalId\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"mcpId\",\n                \"type\",\n                \"pieceMetadata\",\n                \"flowId\",\n                \"externalId\"\n            FROM \"temporary_mcp_tool\"\n        ")];
                    case 15:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_mcp_tool\"\n        ")];
                    case 16:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_mcp_tool_mcp_id\" ON \"mcp_tool\" (\"mcpId\")\n        ")];
                    case 17:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_mcp_tool_flow_id\" ON \"mcp_tool\" (\"flowId\")\n        ")];
                    case 18:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"mcp_project_id_external_id\"\n        ")];
                    case 19:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"mcp\"\n                RENAME TO \"temporary_mcp\"\n        ")];
                    case 20:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"mcp\" (\n                \"id\" varchar PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"name\" varchar NOT NULL,\n                \"projectId\" varchar NOT NULL,\n                \"token\" varchar NOT NULL,\n                \"externalId\" varchar NOT NULL\n            )\n        ")];
                    case 21:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"mcp\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"name\",\n                    \"projectId\",\n                    \"token\",\n                    \"externalId\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"name\",\n                \"projectId\",\n                \"token\",\n                \"externalId\"\n            FROM \"temporary_mcp\"\n        ")];
                    case 22:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_mcp\"\n        ")];
                    case 23:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"mcp_project_id_external_id\" ON \"mcp\" (\"projectId\", \"externalId\")\n        ")];
                    case 24:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_mcp_tool_mcp_id\"\n        ")];
                    case 25:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_mcp_tool_flow_id\"\n        ")];
                    case 26:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"mcp_tool\"\n                RENAME TO \"temporary_mcp_tool\"\n        ")];
                    case 27:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"mcp_tool\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"mcpId\" varchar(21) NOT NULL,\n                \"type\" varchar CHECK(\"type\" IN ('PIECE', 'FLOW')) NOT NULL,\n                \"pieceMetadata\" text,\n                \"flowId\" varchar,\n                \"externalId\" varchar(21) NOT NULL,\n                CONSTRAINT \"FK_ff5eb8d6e2b6375d0d98569d5fb\" FOREIGN KEY (\"mcpId\") REFERENCES \"mcp\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 28:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"mcp_tool\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"mcpId\",\n                    \"type\",\n                    \"pieceMetadata\",\n                    \"flowId\",\n                    \"externalId\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"mcpId\",\n                \"type\",\n                \"pieceMetadata\",\n                \"flowId\",\n                \"externalId\"\n            FROM \"temporary_mcp_tool\"\n        ")];
                    case 29:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_mcp_tool\"\n        ")];
                    case 30:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_mcp_tool_mcp_id\" ON \"mcp_tool\" (\"mcpId\")\n        ")];
                    case 31:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_mcp_tool_flow_id\" ON \"mcp_tool\" (\"flowId\")\n        ")];
                    case 32:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_mcp_run_mcp_id\"\n        ")];
                    case 33:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_mcp_run_tool_id\"\n        ")];
                    case 34:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_mcp_run_project_id\"\n        ")];
                    case 35:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"mcp_run\"\n                RENAME TO \"temporary_mcp_run\"\n        ")];
                    case 36:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"mcp_run\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"mcpId\" varchar(21) NOT NULL,\n                \"projectId\" varchar(21) NOT NULL,\n                \"toolId\" varchar(21),\n                \"metadata\" text NOT NULL,\n                \"input\" text NOT NULL,\n                \"output\" text NOT NULL,\n                \"status\" varchar NOT NULL,\n                CONSTRAINT \"fk_mcp_run_mcp_id\" FOREIGN KEY (\"mcpId\") REFERENCES \"mcp\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 37:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"mcp_run\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"mcpId\",\n                    \"projectId\",\n                    \"toolId\",\n                    \"metadata\",\n                    \"input\",\n                    \"output\",\n                    \"status\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"mcpId\",\n                \"projectId\",\n                \"toolId\",\n                \"metadata\",\n                \"input\",\n                \"output\",\n                \"status\"\n            FROM \"temporary_mcp_run\"\n        ")];
                    case 38:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_mcp_run\"\n        ")];
                    case 39:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_mcp_run_mcp_id\" ON \"mcp_run\" (\"mcpId\")\n        ")];
                    case 40:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_mcp_run_tool_id\" ON \"mcp_run\" (\"toolId\")\n        ")];
                    case 41:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_mcp_run_project_id\" ON \"mcp_run\" (\"projectId\")\n        ")];
                    case 42:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return RemoveAgentidFromMcpEntity1761428653922;
}());
exports.RemoveAgentidFromMcpEntity1761428653922 = RemoveAgentidFromMcpEntity1761428653922;
