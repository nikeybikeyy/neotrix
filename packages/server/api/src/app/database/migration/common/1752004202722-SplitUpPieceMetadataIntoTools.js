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
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SplitUpPieceMetadataIntoTools1752004202722 = void 0;
var shared_1 = require("@neotrix/shared");
var semver_1 = require("semver");
var system_1 = require("../../../helper/system/system");
var McpToolType;
(function (McpToolType) {
    McpToolType["PIECE"] = "PIECE";
    McpToolType["FLOW"] = "FLOW";
})(McpToolType || (McpToolType = {}));
var SplitUpPieceMetadataIntoTools1752004202722 = /** @class */ (function () {
    function SplitUpPieceMetadataIntoTools1752004202722() {
        this.name = 'SplitUpPieceMetadataIntoTools1752004202722';
    }
    SplitUpPieceMetadataIntoTools1752004202722.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var mcpTools, allPieceVersions, pieceNameToDisplayName, pieceNameToLatestVersion, _loop_1, _i, allPieceVersions_1, piece, _a, mcpTools_1, mcpTool, pieceMetadataString, rest, pieceMetadata, actionNames, restPieceMetadata, _b, actionNames_1, actionName, pieceNameWithActionName, actionDisplayName, tool, toolId;
            var _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        system_1.system.globalLogger().info({
                            name: this.name,
                        }, 'Starting migration');
                        return [4 /*yield*/, queryRunner.query("\n            SELECT * FROM \"mcp_tool\" WHERE \"pieceMetadata\" IS NOT NULL\n        ")];
                    case 1:
                        mcpTools = _d.sent();
                        return [4 /*yield*/, queryRunner.query('SELECT name, version, actions FROM piece_metadata')];
                    case 2:
                        allPieceVersions = _d.sent();
                        pieceNameToDisplayName = new Map();
                        pieceNameToLatestVersion = new Map();
                        _loop_1 = function (piece) {
                            var currentLatest = pieceNameToLatestVersion.get(piece.name);
                            if (!currentLatest || (0, semver_1.gt)(piece.version, currentLatest)) {
                                pieceNameToLatestVersion.set(piece.name, piece.version);
                                Object.values(piece.actions).forEach(function (action) {
                                    var actionName = "".concat(piece.name, ":").concat(action.name);
                                    pieceNameToDisplayName.set(actionName, action.displayName);
                                });
                            }
                        };
                        for (_i = 0, allPieceVersions_1 = allPieceVersions; _i < allPieceVersions_1.length; _i++) {
                            piece = allPieceVersions_1[_i];
                            _loop_1(piece);
                        }
                        _a = 0, mcpTools_1 = mcpTools;
                        _d.label = 3;
                    case 3:
                        if (!(_a < mcpTools_1.length)) return [3 /*break*/, 10];
                        mcpTool = mcpTools_1[_a];
                        pieceMetadataString = mcpTool.pieceMetadata, rest = __rest(mcpTool, ["pieceMetadata"]);
                        pieceMetadata = typeof pieceMetadataString === 'string'
                            ? JSON.parse(pieceMetadataString)
                            : pieceMetadataString;
                        actionNames = pieceMetadata.actionNames, restPieceMetadata = __rest(pieceMetadata, ["actionNames"]);
                        _b = 0, actionNames_1 = actionNames;
                        _d.label = 4;
                    case 4:
                        if (!(_b < actionNames_1.length)) return [3 /*break*/, 7];
                        actionName = actionNames_1[_b];
                        pieceNameWithActionName = "".concat(pieceMetadata.pieceName, ":").concat(actionName);
                        actionDisplayName = (_c = pieceNameToDisplayName.get(pieceNameWithActionName)) !== null && _c !== void 0 ? _c : actionName;
                        tool = __assign(__assign({}, rest), { pieceMetadata: __assign(__assign({}, restPieceMetadata), { actionName: actionName, actionDisplayName: actionDisplayName }) });
                        toolId = (0, shared_1.ntId)();
                        return [4 /*yield*/, queryRunner.query("\n                    INSERT INTO \"mcp_tool\" \n                    (\"id\", \"mcpId\", \"type\", \"pieceMetadata\", \"flowId\", \"created\", \"updated\")\n                    VALUES ($1, $2, $3, $4, $5, $6, $7)\n                ", [toolId, tool.mcpId, McpToolType.PIECE, JSON.stringify(tool.pieceMetadata), tool.flowId, tool.created, tool.updated])];
                    case 5:
                        _d.sent();
                        _d.label = 6;
                    case 6:
                        _b++;
                        return [3 /*break*/, 4];
                    case 7: return [4 /*yield*/, queryRunner.query("\n                DELETE FROM \"mcp_tool\" WHERE \"id\" = $1\n            ", [mcpTool.id])];
                    case 8:
                        _d.sent();
                        _d.label = 9;
                    case 9:
                        _a++;
                        return [3 /*break*/, 3];
                    case 10:
                        system_1.system.globalLogger().info({
                            name: this.name,
                        }, 'finished');
                        return [2 /*return*/];
                }
            });
        });
    };
    SplitUpPieceMetadataIntoTools1752004202722.prototype.down = function (_queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/];
            });
        });
    };
    return SplitUpPieceMetadataIntoTools1752004202722;
}());
exports.SplitUpPieceMetadataIntoTools1752004202722 = SplitUpPieceMetadataIntoTools1752004202722;
