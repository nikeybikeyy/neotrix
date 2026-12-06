"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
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
exports.AddMcpToolEntitySQLITE1748365593414 = void 0;
var shared_1 = require("@neotrix/shared");
var semver_1 = require("semver");
var system_1 = require("../../../helper/system/system");
var McpToolType;
(function (McpToolType) {
    McpToolType["PIECE"] = "PIECE";
    McpToolType["FLOW"] = "FLOW";
})(McpToolType || (McpToolType = {}));
var TriggerType;
(function (TriggerType) {
    TriggerType["PIECE"] = "PIECE_TRIGGER";
})(TriggerType || (TriggerType = {}));
var McpPieceStatus;
(function (McpPieceStatus) {
    McpPieceStatus["ENABLED"] = "ENABLED";
    McpPieceStatus["DISABLED"] = "DISABLED";
})(McpPieceStatus || (McpPieceStatus = {}));
function assertNotNullOrUndefined(value, message) {
    if (value === null || value === undefined) {
        throw new Error(message);
    }
}
function isNil(value) {
    return value === null || value === undefined;
}
function isMcpTriggerPiece(trigger) {
    return trigger.type === TriggerType.PIECE && trigger.settings.pieceName === '@neotrix/piece-mcp';
}
var log = system_1.system.globalLogger();
var totalPieces = 0;
var totalFlows = 0;
var AddMcpToolEntitySQLITE1748365593414 = /** @class */ (function () {
    function AddMcpToolEntitySQLITE1748365593414() {
        this.name = 'AddMcpToolEntitySQLITE1748365593414';
    }
    AddMcpToolEntitySQLITE1748365593414.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var mcps, allPieceVersions, pieceNameToLatestVersion, _i, allPieceVersions_1, piece, currentLatest, _a, mcps_1, mcp;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"mcp_project_id\"\n        ")];
                    case 1:
                        _b.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"mcp_tool\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"mcpId\" varchar(21) NOT NULL,\n                \"type\" varchar CHECK(\"type\" IN ('PIECE', 'FLOW')) NOT NULL,\n                \"pieceMetadata\" text,\n                \"flowId\" varchar\n            )\n        ")];
                    case 2:
                        _b.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_mcp_tool_mcp_id\" ON \"mcp_tool\" (\"mcpId\")\n        ")];
                    case 3:
                        _b.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_mcp_tool_flow_id\" ON \"mcp_tool\" (\"flowId\")\n        ")];
                    case 4:
                        _b.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_mcp\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"projectId\" varchar(21) NOT NULL,\n                \"token\" varchar(21) NOT NULL,\n                \"name\" varchar NOT NULL DEFAULT ('MCP Server')\n            )\n        ")];
                    case 5:
                        _b.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_mcp\"(\"id\", \"created\", \"updated\", \"projectId\", \"token\")\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"projectId\",\n                \"token\"\n            FROM \"mcp\"\n        ")];
                    case 6:
                        _b.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"mcp\"\n        ")];
                    case 7:
                        _b.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_mcp\"\n                RENAME TO \"mcp\"\n        ")];
                    case 8:
                        _b.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"mcp_project_id\" ON \"mcp\" (\"projectId\")\n        ")];
                    case 9:
                        _b.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_mcp_tool_mcp_id\"\n        ")];
                    case 10:
                        _b.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_mcp_tool_flow_id\"\n        ")];
                    case 11:
                        _b.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_mcp_tool\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"mcpId\" varchar(21) NOT NULL,\n                \"type\" varchar CHECK(\"type\" IN ('PIECE', 'FLOW')) NOT NULL,\n                \"pieceMetadata\" text,\n                \"flowId\" varchar,\n                CONSTRAINT \"FK_ff5eb8d6e2b6375d0d98569d5fb\" FOREIGN KEY (\"mcpId\") REFERENCES \"mcp\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                CONSTRAINT \"FK_3f26c7b876fba48b9e90efb3d79\" FOREIGN KEY (\"flowId\") REFERENCES \"flow\" (\"id\") ON DELETE NO ACTION ON UPDATE NO ACTION\n            )\n        ")];
                    case 12:
                        _b.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_mcp_tool\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"mcpId\",\n                    \"type\",\n                    \"pieceMetadata\",\n                    \"flowId\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"mcpId\",\n                \"type\",\n                \"pieceMetadata\",\n                \"flowId\"\n            FROM \"mcp_tool\"\n        ")];
                    case 13:
                        _b.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"mcp_tool\"\n        ")];
                    case 14:
                        _b.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_mcp_tool\"\n                RENAME TO \"mcp_tool\"\n        ")];
                    case 15:
                        _b.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_mcp_tool_mcp_id\" ON \"mcp_tool\" (\"mcpId\")\n        ")];
                    case 16:
                        _b.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_mcp_tool_flow_id\" ON \"mcp_tool\" (\"flowId\")\n        ")];
                    case 17:
                        _b.sent();
                        return [4 /*yield*/, queryRunner.query("\n            SELECT * FROM \"mcp\"\n        ")];
                    case 18:
                        mcps = _b.sent();
                        return [4 /*yield*/, queryRunner.query('SELECT name, version, actions, "logoUrl" FROM piece_metadata')
                            // Create a map of piece names to their latest versions
                        ];
                    case 19:
                        allPieceVersions = _b.sent();
                        pieceNameToLatestVersion = new Map();
                        for (_i = 0, allPieceVersions_1 = allPieceVersions; _i < allPieceVersions_1.length; _i++) {
                            piece = allPieceVersions_1[_i];
                            currentLatest = pieceNameToLatestVersion.get(piece.name);
                            if (!currentLatest || (0, semver_1.gt)(piece.version, currentLatest.version)) {
                                pieceNameToLatestVersion.set(piece.name, { version: piece.version, actions: JSON.parse(piece.actions), logoUrl: piece.logoUrl });
                            }
                        }
                        _a = 0, mcps_1 = mcps;
                        _b.label = 20;
                    case 20:
                        if (!(_a < mcps_1.length)) return [3 /*break*/, 24];
                        mcp = mcps_1[_a];
                        return [4 /*yield*/, AddMcpPieceTools(queryRunner, mcp.id, pieceNameToLatestVersion)];
                    case 21:
                        _b.sent();
                        return [4 /*yield*/, AddMcpFlowTools(queryRunner, mcp.id, mcp.projectId)];
                    case 22:
                        _b.sent();
                        _b.label = 23;
                    case 23:
                        _a++;
                        return [3 /*break*/, 20];
                    case 24: return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"mcp_piece\"\n        ")];
                    case 25:
                        _b.sent();
                        log.info("Migration AddMcpToolEntitySQLITE1748365593414 completed successfully. Added ".concat(totalPieces, " MCP piece tools and ").concat(totalFlows, " MCP flow tools"));
                        return [2 /*return*/];
                }
            });
        });
    };
    AddMcpToolEntitySQLITE1748365593414.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_mcp_tool_flow_id\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_mcp_tool_mcp_id\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"mcp_tool\"\n                RENAME TO \"temporary_mcp_tool\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"mcp_tool\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"mcpId\" varchar(21) NOT NULL,\n                \"type\" varchar CHECK(\"type\" IN ('PIECE', 'FLOW')) NOT NULL,\n                \"pieceMetadata\" text,\n                \"flowId\" varchar\n            )\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"mcp_tool\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"mcpId\",\n                    \"type\",\n                    \"pieceMetadata\",\n                    \"flowId\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"mcpId\",\n                \"type\",\n                \"pieceMetadata\",\n                \"flowId\"\n            FROM \"temporary_mcp_tool\"\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_mcp_tool\"\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_mcp_tool_flow_id\" ON \"mcp_tool\" (\"flowId\")\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_mcp_tool_mcp_id\" ON \"mcp_tool\" (\"mcpId\")\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"mcp_project_id\"\n        ")];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"mcp\"\n                RENAME TO \"temporary_mcp\"\n        ")];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"mcp\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"projectId\" varchar(21) NOT NULL,\n                \"token\" varchar(21) NOT NULL\n            )\n        ")];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"mcp\"(\"id\", \"created\", \"updated\", \"projectId\", \"token\")\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"projectId\",\n                \"token\"\n            FROM \"temporary_mcp\"\n        ")];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_mcp\"\n        ")];
                    case 13:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_mcp_tool_flow_id\"\n        ")];
                    case 14:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_mcp_tool_mcp_id\"\n        ")];
                    case 15:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"mcp_tool\"\n        ")];
                    case 16:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"mcp_project_id\" ON \"mcp\" (\"projectId\")\n        ")];
                    case 17:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return AddMcpToolEntitySQLITE1748365593414;
}());
exports.AddMcpToolEntitySQLITE1748365593414 = AddMcpToolEntitySQLITE1748365593414;
function AddMcpPieceTools(queryRunner, mcpId, pieceNameToLatestVersion) {
    return __awaiter(this, void 0, void 0, function () {
        var pieces;
        var _this = this;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, queryRunner.query("\n        SELECT * FROM \"mcp_piece\" WHERE \"mcpId\" = $1\n    ", [mcpId])];
                case 1:
                    pieces = _a.sent();
                    totalPieces += pieces.length;
                    log.info("Adding ".concat(pieces.length, " MCP piece tools for MCP ").concat(mcpId));
                    return [4 /*yield*/, Promise.all(pieces.map(function (piece) { return __awaiter(_this, void 0, void 0, function () {
                            var pieceMetadataInfo, connectionExternalId, connection, pieceMetadata, mcpTool;
                            return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0:
                                        pieceMetadataInfo = pieceNameToLatestVersion.get(piece.pieceName);
                                        assertNotNullOrUndefined(pieceMetadataInfo, "Piece metadata not found for piece ".concat(piece.pieceName));
                                        if (!!isNil(piece.connectionId)) return [3 /*break*/, 2];
                                        return [4 /*yield*/, queryRunner.query("\n                SELECT \"externalId\" FROM \"app_connection\" WHERE \"id\" = $1\n            ", [piece.connectionId])];
                                    case 1:
                                        connection = _a.sent();
                                        assertNotNullOrUndefined(connection[0].externalId, "Connection external id not found for piece ".concat(piece.pieceName, " with connection id ").concat(piece.connectionId));
                                        connectionExternalId = connection[0].externalId;
                                        _a.label = 2;
                                    case 2:
                                        pieceMetadata = {
                                            pieceName: piece.pieceName,
                                            pieceVersion: pieceMetadataInfo.version,
                                            actionNames: Array.from(Object.keys(pieceMetadataInfo.actions)),
                                            logoUrl: pieceMetadataInfo.logoUrl,
                                            connectionExternalId: connectionExternalId,
                                        };
                                        mcpTool = {
                                            id: (0, shared_1.ntId)(),
                                            mcpId: mcpId,
                                            type: McpToolType.PIECE,
                                            pieceMetadata: pieceMetadata,
                                            flowId: undefined,
                                            created: new Date().toISOString(),
                                            updated: new Date().toISOString(),
                                        };
                                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"mcp_tool\" (\"id\", \"mcpId\", \"type\", \"pieceMetadata\", \"created\", \"updated\") VALUES ($1, $2, $3, $4, $5, $6)\n        ", [mcpTool.id, mcpTool.mcpId, mcpTool.type, JSON.stringify(mcpTool.pieceMetadata), mcpTool.created, mcpTool.updated])];
                                    case 3:
                                        _a.sent();
                                        return [2 /*return*/];
                                }
                            });
                        }); }))];
                case 2:
                    _a.sent();
                    return [2 /*return*/];
            }
        });
    });
}
function AddMcpFlowTools(queryRunner, mcpId, projectId) {
    return __awaiter(this, void 0, void 0, function () {
        var flows, populatedFlows, populatedFlowsCount;
        var _this = this;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, queryRunner.query("\n        SELECT * FROM \"flow\" WHERE \"projectId\" = ? AND \"status\" = 'ENABLED' AND \"publishedVersionId\" IS NOT NULL\n    ", [projectId])];
                case 1:
                    flows = _a.sent();
                    return [4 /*yield*/, Promise.all(flows.map(function (flow) { return __awaiter(_this, void 0, void 0, function () {
                            var version, trigger;
                            return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0: return [4 /*yield*/, queryRunner.query("\n            SELECT * FROM \"flow_version\" WHERE \"id\" = ?\n        ", [flow.publishedVersionId])];
                                    case 1:
                                        version = _a.sent();
                                        if (isNil(version) || version.length === 0) {
                                            return [2 /*return*/, null];
                                        }
                                        trigger = JSON.parse(version[0].trigger);
                                        if (!isMcpTriggerPiece(trigger)) {
                                            return [2 /*return*/, null];
                                        }
                                        return [2 /*return*/, __assign(__assign({}, flow), { version: version })];
                                }
                            });
                        }); }))];
                case 2:
                    populatedFlows = _a.sent();
                    populatedFlowsCount = populatedFlows.filter(function (flow) { return !isNil(flow); }).length;
                    totalFlows += populatedFlowsCount;
                    log.info("Adding ".concat(populatedFlowsCount, " MCP flow tools out of ").concat(flows.length, " flows for MCP ").concat(mcpId, " and project ").concat(projectId));
                    return [4 /*yield*/, Promise.all(populatedFlows.map(function (flow) { return __awaiter(_this, void 0, void 0, function () {
                            var mcpTool;
                            return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0:
                                        if (isNil(flow)) {
                                            return [2 /*return*/];
                                        }
                                        mcpTool = {
                                            id: (0, shared_1.ntId)(),
                                            mcpId: mcpId,
                                            type: McpToolType.FLOW,
                                            flowId: flow.id,
                                            created: new Date().toISOString(),
                                            updated: new Date().toISOString(),
                                        };
                                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"mcp_tool\" (\"id\", \"mcpId\", \"type\", \"flowId\", \"created\", \"updated\") VALUES (?, ?, ?, ?, ?, ?)\n        ", [mcpTool.id, mcpTool.mcpId, mcpTool.type, mcpTool.flowId, mcpTool.created, mcpTool.updated])];
                                    case 1:
                                        _a.sent();
                                        return [2 /*return*/];
                                }
                            });
                        }); }))];
                case 3:
                    _a.sent();
                    return [2 /*return*/];
            }
        });
    });
}
