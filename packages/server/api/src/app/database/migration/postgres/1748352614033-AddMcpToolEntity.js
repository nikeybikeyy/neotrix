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
exports.AddMcpToolEntity1748352614033 = void 0;
var shared_1 = require("@neotrix/shared");
var semver_1 = require("semver");
var system_1 = require("../../../helper/system/system");
var McpToolType;
(function (McpToolType) {
    McpToolType["PIECE"] = "PIECE";
    McpToolType["FLOW"] = "FLOW";
})(McpToolType || (McpToolType = {}));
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
var log = system_1.system.globalLogger();
var totalPieces = 0;
var AddMcpToolEntity1748352614033 = /** @class */ (function () {
    function AddMcpToolEntity1748352614033() {
        this.name = 'AddMcpToolEntity1748352614033';
    }
    AddMcpToolEntity1748352614033.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var mcps, allPieceVersions, pieceNameToLatestVersion, _i, allPieceVersions_1, piece, currentLatest, _a, mcps_1, mcp;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        log.info('Starting migration AddMcpToolEntity1748352614033');
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"mcp_project_id\"\n        ")];
                    case 1:
                        _b.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"mcp_tool\" (\n                \"id\" character varying(21) NOT NULL,\n                \"created\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"updated\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"mcpId\" character varying(21) NOT NULL,\n                \"type\" character varying NOT NULL,\n                \"pieceMetadata\" jsonb,\n                \"flowId\" character varying,\n                CONSTRAINT \"PK_ba54d700cb4059f5f48121840bd\" PRIMARY KEY (\"id\")\n            )\n        ")];
                    case 2:
                        _b.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_mcp_tool_mcp_id\" ON \"mcp_tool\" (\"mcpId\")\n        ")];
                    case 3:
                        _b.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_mcp_tool_flow_id\" ON \"mcp_tool\" (\"flowId\")\n        ")];
                    case 4:
                        _b.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"mcp\"\n            ADD \"name\" character varying NOT NULL DEFAULT 'MCP Server'\n        ")];
                    case 5:
                        _b.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"mcp_project_id\" ON \"mcp\" (\"projectId\")\n        ")];
                    case 6:
                        _b.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"mcp_tool\"\n            ADD CONSTRAINT \"FK_ff5eb8d6e2b6375d0d98569d5fb\" FOREIGN KEY (\"mcpId\") REFERENCES \"mcp\"(\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n        ")];
                    case 7:
                        _b.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"mcp_tool\"\n            ADD CONSTRAINT \"FK_3f26c7b876fba48b9e90efb3d79\" FOREIGN KEY (\"flowId\") REFERENCES \"flow\"(\"id\") ON DELETE NO ACTION ON UPDATE NO ACTION\n        ")];
                    case 8:
                        _b.sent();
                        return [4 /*yield*/, queryRunner.query("\n            SELECT * FROM \"mcp\"\n        ")];
                    case 9:
                        mcps = _b.sent();
                        return [4 /*yield*/, queryRunner.query('SELECT name, version, actions, "logoUrl" FROM piece_metadata')
                            // Create a map of piece names to their latest versions
                        ];
                    case 10:
                        allPieceVersions = _b.sent();
                        pieceNameToLatestVersion = new Map();
                        for (_i = 0, allPieceVersions_1 = allPieceVersions; _i < allPieceVersions_1.length; _i++) {
                            piece = allPieceVersions_1[_i];
                            currentLatest = pieceNameToLatestVersion.get(piece.name);
                            if (!currentLatest || (0, semver_1.gt)(piece.version, currentLatest.version)) {
                                pieceNameToLatestVersion.set(piece.name, { version: piece.version, actions: piece.actions, logoUrl: piece.logoUrl });
                            }
                        }
                        _a = 0, mcps_1 = mcps;
                        _b.label = 11;
                    case 11:
                        if (!(_a < mcps_1.length)) return [3 /*break*/, 14];
                        mcp = mcps_1[_a];
                        return [4 /*yield*/, AddMcpPieceTools(queryRunner, mcp.id, pieceNameToLatestVersion)];
                    case 12:
                        _b.sent();
                        _b.label = 13;
                    case 13:
                        _a++;
                        return [3 /*break*/, 11];
                    case 14: return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"mcp_piece\"\n        ")];
                    case 15:
                        _b.sent();
                        log.info("Migration AddMcpToolEntity1748352614033 completed successfully. Added ".concat(totalPieces, " MCP piece tools"));
                        return [2 /*return*/];
                }
            });
        });
    };
    AddMcpToolEntity1748352614033.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"mcp_tool\" DROP CONSTRAINT \"FK_3f26c7b876fba48b9e90efb3d79\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"mcp_tool\" DROP CONSTRAINT \"FK_ff5eb8d6e2b6375d0d98569d5fb\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"mcp_project_id\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"mcp\" DROP COLUMN \"name\"\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_mcp_tool_flow_id\"\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_mcp_tool_mcp_id\"\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"mcp_tool\"\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"mcp_project_id\" ON \"mcp\" (\"projectId\")\n        ")];
                    case 8:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return AddMcpToolEntity1748352614033;
}());
exports.AddMcpToolEntity1748352614033 = AddMcpToolEntity1748352614033;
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
                                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"mcp_tool\" (\"id\", \"mcpId\", \"type\", \"pieceMetadata\", \"created\", \"updated\") VALUES ($1, $2, $3, $4, $5, $6)\n        ", [mcpTool.id, mcpTool.mcpId, mcpTool.type, mcpTool.pieceMetadata, mcpTool.created, mcpTool.updated])];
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
