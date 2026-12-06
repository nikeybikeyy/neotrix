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
exports.flowExecutionCache = void 0;
var server_shared_1 = require("@neotrix/server-shared");
var shared_1 = require("@neotrix/shared");
var redis_connections_1 = require("../../database/redis-connections");
var project_service_1 = require("../../project/project-service");
var trigger_source_service_1 = require("../../trigger/trigger-source/trigger-source-service");
var handshake_handler_1 = require("../../webhooks/handshake-handler");
var flow_service_1 = require("./flow.service");
var flowExecutionCache = function (log) { return ({
    get: function (params) { return __awaiter(void 0, void 0, void 0, function () {
        var simulate, cachedValue, flowExecutionCache_1;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    simulate = params.simulate;
                    if (simulate) {
                        return [2 /*return*/, getFlowExecutionCache(params, log)];
                    }
                    return [4 /*yield*/, redis_connections_1.distributedStore.get((0, shared_1.flowExecutionStateKey)(params.flowId))];
                case 1:
                    cachedValue = _a.sent();
                    if (!(0, shared_1.isNil)(cachedValue)) return [3 /*break*/, 4];
                    return [4 /*yield*/, getFlowExecutionCache(params, log)];
                case 2:
                    flowExecutionCache_1 = _a.sent();
                    return [4 /*yield*/, redis_connections_1.distributedStore.put((0, shared_1.flowExecutionStateKey)(params.flowId), flowExecutionCache_1, (0, server_shared_1.apDayjsDuration)(30, 'day').asSeconds())];
                case 3:
                    _a.sent();
                    return [2 /*return*/, flowExecutionCache_1];
                case 4: return [2 /*return*/, cachedValue];
            }
        });
    }); },
    invalidate: function (flowId) { return __awaiter(void 0, void 0, void 0, function () {
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, redis_connections_1.distributedStore.delete((0, shared_1.flowExecutionStateKey)(flowId))];
                case 1:
                    _a.sent();
                    return [2 /*return*/];
            }
        });
    }); },
}); };
exports.flowExecutionCache = flowExecutionCache;
function getFlowExecutionCache(params, log) {
    return __awaiter(this, void 0, void 0, function () {
        var flow, triggerSource;
        var _a;
        var _b;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0: return [4 /*yield*/, (0, flow_service_1.flowService)(log).getOneById(params.flowId)];
                case 1:
                    flow = _c.sent();
                    if ((0, shared_1.isNil)(flow)) {
                        return [2 /*return*/, {
                                exists: false,
                            }];
                    }
                    return [4 /*yield*/, (0, trigger_source_service_1.triggerSourceService)(log).getByFlowId({
                            flowId: flow.id,
                            projectId: flow.projectId,
                            simulate: params.simulate,
                        })];
                case 2:
                    triggerSource = _c.sent();
                    _a = {
                        exists: true
                    };
                    return [4 /*yield*/, (0, handshake_handler_1.handshakeHandler)(log).getWebhookHandshakeConfiguration(triggerSource)];
                case 3:
                    _a.handshakeConfiguration = (_b = _c.sent()) !== null && _b !== void 0 ? _b : undefined,
                        _a.flow = flow;
                    return [4 /*yield*/, project_service_1.projectService.getPlatformId(flow.projectId)];
                case 4: return [2 /*return*/, (_a.platformId = _c.sent(),
                        _a)];
            }
        });
    });
}
