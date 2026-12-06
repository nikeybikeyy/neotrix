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
exports.handshakeHandler = void 0;
var shared_1 = require("@neotrix/shared");
var project_service_1 = require("../project/project-service");
var trigger_utils_1 = require("../trigger/trigger-source/trigger-utils");
var user_interaction_watcher_1 = require("../workers/user-interaction-watcher");
var handshakeHandler = function (log) { return ({
    handleHandshakeRequest: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var payload, handshakeConfiguration, platformId, engineHelperResponse;
            var _a, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        payload = params.payload, handshakeConfiguration = params.handshakeConfiguration;
                        if (!isHandshakeRequest({ payload: payload, handshakeConfiguration: handshakeConfiguration })) {
                            return [2 /*return*/, null];
                        }
                        return [4 /*yield*/, project_service_1.projectService.getPlatformId(params.projectId)];
                    case 1:
                        platformId = _c.sent();
                        return [4 /*yield*/, (0, user_interaction_watcher_1.userInteractionWatcher)(log).submitAndWaitForResponse({
                                jobType: shared_1.WorkerJobType.EXECUTE_TRIGGER_HOOK,
                                hookType: shared_1.TriggerHookType.HANDSHAKE,
                                flowId: params.flowId,
                                flowVersionId: params.flowVersionId,
                                projectId: params.projectId,
                                test: false,
                                platformId: platformId,
                                triggerPayload: payload,
                            })];
                    case 2:
                        engineHelperResponse = _c.sent();
                        if (engineHelperResponse.status !== shared_1.EngineResponseStatus.OK) {
                            return [2 /*return*/, null];
                        }
                        return [2 /*return*/, (_b = (_a = engineHelperResponse.result) === null || _a === void 0 ? void 0 : _a.response) !== null && _b !== void 0 ? _b : null];
                }
            });
        });
    },
    getWebhookHandshakeConfiguration: function (triggerSource) {
        return __awaiter(this, void 0, void 0, function () {
            var pieceTrigger;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if ((0, shared_1.isNil)(triggerSource) || (0, shared_1.isNil)(triggerSource.pieceName) || (0, shared_1.isNil)(triggerSource.pieceVersion) || (0, shared_1.isNil)(triggerSource.triggerName) || (0, shared_1.isNil)(triggerSource.projectId)) {
                            return [2 /*return*/, null];
                        }
                        return [4 /*yield*/, (0, trigger_utils_1.triggerUtils)(log).getPieceTriggerByName({
                                pieceName: triggerSource.pieceName,
                                pieceVersion: triggerSource.pieceVersion,
                                triggerName: triggerSource.triggerName,
                                projectId: triggerSource.projectId,
                            })];
                    case 1:
                        pieceTrigger = _b.sent();
                        if ((0, shared_1.isNil)(pieceTrigger)) {
                            return [2 /*return*/, null];
                        }
                        return [2 /*return*/, (_a = pieceTrigger === null || pieceTrigger === void 0 ? void 0 : pieceTrigger.handshakeConfiguration) !== null && _a !== void 0 ? _a : null];
                }
            });
        });
    },
}); };
exports.handshakeHandler = handshakeHandler;
function isHandshakeRequest(params) {
    var payload = params.payload, handshakeConfiguration = params.handshakeConfiguration;
    if ((0, shared_1.isNil)(handshakeConfiguration) || (0, shared_1.isNil)(handshakeConfiguration.strategy) || (0, shared_1.isNil)(handshakeConfiguration.paramName)) {
        return false;
    }
    var strategy = handshakeConfiguration.strategy, paramName = handshakeConfiguration.paramName;
    switch (strategy) {
        case shared_1.WebhookHandshakeStrategy.HEADER_PRESENT:
            return paramName.toLowerCase() in payload.headers;
        case shared_1.WebhookHandshakeStrategy.QUERY_PRESENT:
            return paramName in payload.queryParams;
        case shared_1.WebhookHandshakeStrategy.BODY_PARAM_PRESENT:
            return typeof payload.body === 'object' &&
                payload.body !== null &&
                paramName in payload.body;
        default:
            return false;
    }
}
