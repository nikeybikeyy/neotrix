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
exports.moveAgentsToFlowVerion = void 0;
var shared_1 = require("@neotrix/shared");
var database_connection_1 = require("../../../database/database-connection");
exports.moveAgentsToFlowVerion = {
    targetSchemaVersion: '7',
    migrate: function (flowVersion) { return __awaiter(void 0, void 0, void 0, function () {
        var db, agentsAndMcpPromises, newVersion;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    db = (0, database_connection_1.databaseConnection)();
                    return [4 /*yield*/, Promise.all(shared_1.flowStructureUtil.getAllSteps(flowVersion.trigger).map(function (step) { return __awaiter(void 0, void 0, void 0, function () {
                            var agentResults, agent, dbTools, tools;
                            return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0:
                                        if (!(step.type === shared_1.FlowActionType.PIECE && step.settings.pieceName === '@neotrix/piece-agent')) return [3 /*break*/, 3];
                                        return [4 /*yield*/, db.query('SELECT * FROM agent WHERE "externalId" = $1', [step.settings.input['agentId']])];
                                    case 1:
                                        agentResults = _a.sent();
                                        if ((0, shared_1.isNil)(agentResults) || agentResults.length === 0) {
                                            return [2 /*return*/, null];
                                        }
                                        agent = agentResults[0];
                                        if ((0, shared_1.isNil)(agent.mcpId)) {
                                            return [2 /*return*/, null];
                                        }
                                        return [4 /*yield*/, db.query('SELECT * FROM mcp_tool WHERE "mcpId" = $1', [agent.mcpId])];
                                    case 2:
                                        dbTools = _a.sent();
                                        tools = dbTools.map(function (tool) {
                                            if (tool.type === 'PIECE') {
                                                var pieceMetadata = typeof tool.pieceMetadata === 'string' ? JSON.parse(tool.pieceMetadata) : tool.pieceMetadata;
                                                return {
                                                    type: tool.type,
                                                    toolName: pieceMetadata.actionName,
                                                    pieceMetadata: pieceMetadata,
                                                    mcpId: tool.mcpId,
                                                };
                                            }
                                            else {
                                                if ((0, shared_1.isNil)(tool.flow)) {
                                                    return null;
                                                }
                                                var populatedFlow = JSON.parse(tool.flow);
                                                return {
                                                    type: tool.type,
                                                    toolName: populatedFlow.id,
                                                    mcpId: tool.mcpId,
                                                    flow: populatedFlow,
                                                    flowId: tool.flowId,
                                                };
                                            }
                                        });
                                        return [2 /*return*/, {
                                                agent: agent,
                                                tools: tools.filter(function (tool) { return !(0, shared_1.isNil)(tool); }),
                                            }];
                                    case 3: return [2 /*return*/, null];
                                }
                            });
                        }); }))];
                case 1:
                    agentsAndMcpPromises = _a.sent();
                    newVersion = shared_1.flowStructureUtil.transferFlow(flowVersion, function (step) {
                        var _a;
                        if (step.type === shared_1.FlowActionType.PIECE && step.settings.pieceName === '@neotrix/piece-agent') {
                            var prompt_1 = step.settings.input['prompt'];
                            var agentAndTools = agentsAndMcpPromises.find(function (agentAndMcp) { var _a; return ((_a = agentAndMcp === null || agentAndMcp === void 0 ? void 0 : agentAndMcp.agent) === null || _a === void 0 ? void 0 : _a.externalId) === step.settings.input['agentId']; });
                            if (!agentAndTools) {
                                return __assign(__assign({}, step), { settings: __assign(__assign({}, step.settings), { pieceVersion: '0.3.0' }) });
                            }
                            var agent = agentAndTools.agent, tools = agentAndTools.tools;
                            step.displayName = agent === null || agent === void 0 ? void 0 : agent.displayName;
                            step.settings = __assign(__assign({}, step.settings), { pieceVersion: '0.3.0', input: (_a = {},
                                    _a[shared_1.AgentPieceProps.PROMPT] = "".concat(agent === null || agent === void 0 ? void 0 : agent.systemPrompt, ", ").concat(prompt_1),
                                    _a[shared_1.AgentPieceProps.AI_MODEL] = 'openai-gpt-4o',
                                    _a[shared_1.AgentPieceProps.MAX_STEPS] = agent === null || agent === void 0 ? void 0 : agent.maxSteps,
                                    _a[shared_1.AgentPieceProps.STRUCTURED_OUTPUT] = typeof (agent === null || agent === void 0 ? void 0 : agent.outputFields) === 'string' ? JSON.parse((agent === null || agent === void 0 ? void 0 : agent.outputFields) || '[]') : [],
                                    _a[shared_1.AgentPieceProps.AGENT_TOOLS] = tools,
                                    _a) });
                        }
                        return step;
                    });
                    return [2 /*return*/, __assign(__assign({}, newVersion), { schemaVersion: '8' })];
            }
        });
    }); },
};
