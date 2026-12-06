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
exports.flowTriggerSideEffect = void 0;
var pieces_framework_1 = require("@neotrix/pieces-framework");
var server_shared_1 = require("@neotrix/server-shared");
var shared_1 = require("@neotrix/shared");
var system_1 = require("../../helper/system/system");
var project_service_1 = require("../../project/project-service");
var job_queue_1 = require("../../workers/queue/job-queue");
var queue_manager_1 = require("../../workers/queue/queue-manager");
var user_interaction_watcher_1 = require("../../workers/user-interaction-watcher");
var app_event_routing_service_1 = require("../app-event-routing/app-event-routing.service");
var environment = system_1.system.getOrThrow(server_shared_1.AppSystemProp.ENVIRONMENT);
var flowTriggerSideEffect = function (log) {
    return {
        enable: function (params) {
            return __awaiter(this, void 0, void 0, function () {
                var flowId, flowVersionId, projectId, simulate, pieceTrigger, platformId, engineHelperResponse;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            if (environment === shared_1.NtEnvironment.TESTING) {
                                return [2 /*return*/, {
                                        scheduleOptions: undefined,
                                    }];
                            }
                            flowId = params.flowId, flowVersionId = params.flowVersionId, projectId = params.projectId, simulate = params.simulate, pieceTrigger = params.pieceTrigger;
                            return [4 /*yield*/, project_service_1.projectService.getPlatformId(projectId)];
                        case 1:
                            platformId = _a.sent();
                            return [4 /*yield*/, (0, user_interaction_watcher_1.userInteractionWatcher)(log).submitAndWaitForResponse({
                                    jobType: shared_1.WorkerJobType.EXECUTE_TRIGGER_HOOK,
                                    hookType: shared_1.TriggerHookType.ON_ENABLE,
                                    flowId: flowId,
                                    flowVersionId: flowVersionId,
                                    platformId: platformId,
                                    projectId: projectId,
                                    test: simulate,
                                })];
                        case 2:
                            engineHelperResponse = _a.sent();
                            assertEngineResponseIsOk(engineHelperResponse, flowId, flowVersionId);
                            switch (pieceTrigger.type) {
                                case pieces_framework_1.TriggerStrategy.APP_WEBHOOK: {
                                    return [2 /*return*/, handleAppWebhookTrigger(__assign({ engineHelperResponse: engineHelperResponse, log: log }, params))];
                                }
                                case pieces_framework_1.TriggerStrategy.WEBHOOK: {
                                    return [2 /*return*/, handleWebhookTrigger(__assign({ engineHelperResponse: engineHelperResponse, log: log }, params))];
                                }
                                case pieces_framework_1.TriggerStrategy.POLLING: {
                                    return [2 /*return*/, handlePollingTrigger(__assign({ engineHelperResponse: engineHelperResponse, log: log }, params))];
                                }
                            }
                            return [2 /*return*/];
                    }
                });
            });
        },
        disable: function (params) {
            return __awaiter(this, void 0, void 0, function () {
                var flowId, flowVersionId, projectId, simulate, pieceTrigger, platformId, engineHelperResponse, _a, renewConfiguration;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0:
                            if (environment === shared_1.NtEnvironment.TESTING) {
                                return [2 /*return*/];
                            }
                            flowId = params.flowId, flowVersionId = params.flowVersionId, projectId = params.projectId, simulate = params.simulate, pieceTrigger = params.pieceTrigger;
                            return [4 /*yield*/, project_service_1.projectService.getPlatformId(projectId)];
                        case 1:
                            platformId = _b.sent();
                            return [4 /*yield*/, (0, user_interaction_watcher_1.userInteractionWatcher)(log).submitAndWaitForResponse({
                                    jobType: shared_1.WorkerJobType.EXECUTE_TRIGGER_HOOK,
                                    hookType: shared_1.TriggerHookType.ON_DISABLE,
                                    flowId: flowId,
                                    flowVersionId: flowVersionId,
                                    test: simulate,
                                    projectId: projectId,
                                    platformId: platformId,
                                })];
                        case 2:
                            engineHelperResponse = _b.sent();
                            if (!params.ignoreError) {
                                assertEngineResponseIsOk(engineHelperResponse, flowId, flowVersionId);
                            }
                            _a = pieceTrigger.type;
                            switch (_a) {
                                case pieces_framework_1.TriggerStrategy.APP_WEBHOOK: return [3 /*break*/, 3];
                                case pieces_framework_1.TriggerStrategy.WEBHOOK: return [3 /*break*/, 5];
                                case pieces_framework_1.TriggerStrategy.POLLING: return [3 /*break*/, 8];
                            }
                            return [3 /*break*/, 10];
                        case 3: return [4 /*yield*/, app_event_routing_service_1.appEventRoutingService.deleteListeners({
                                projectId: projectId,
                                flowId: flowId,
                            })];
                        case 4:
                            _b.sent();
                            return [3 /*break*/, 10];
                        case 5:
                            renewConfiguration = pieceTrigger.renewConfiguration;
                            if (!((renewConfiguration === null || renewConfiguration === void 0 ? void 0 : renewConfiguration.strategy) === pieces_framework_1.WebhookRenewStrategy.CRON)) return [3 /*break*/, 7];
                            return [4 /*yield*/, (0, job_queue_1.jobQueue)(log).removeRepeatingJob({
                                    flowVersionId: flowVersionId,
                                })];
                        case 6:
                            _b.sent();
                            _b.label = 7;
                        case 7: return [3 /*break*/, 10];
                        case 8: return [4 /*yield*/, (0, job_queue_1.jobQueue)(log).removeRepeatingJob({
                                flowVersionId: flowVersionId,
                            })];
                        case 9:
                            _b.sent();
                            return [3 /*break*/, 10];
                        case 10: return [2 /*return*/];
                    }
                });
            });
        },
    };
};
exports.flowTriggerSideEffect = flowTriggerSideEffect;
function handleAppWebhookTrigger(_a) {
    return __awaiter(this, arguments, void 0, function (_b) {
        var _i, _c, listener;
        var engineHelperResponse = _b.engineHelperResponse, flowId = _b.flowId, projectId = _b.projectId, pieceName = _b.pieceName;
        return __generator(this, function (_d) {
            switch (_d.label) {
                case 0:
                    _i = 0, _c = engineHelperResponse.result.listeners;
                    _d.label = 1;
                case 1:
                    if (!(_i < _c.length)) return [3 /*break*/, 4];
                    listener = _c[_i];
                    return [4 /*yield*/, app_event_routing_service_1.appEventRoutingService.createListeners({
                            projectId: projectId,
                            flowId: flowId,
                            appName: pieceName,
                            events: listener.events,
                            identifierValue: listener.identifierValue,
                        })];
                case 2:
                    _d.sent();
                    _d.label = 3;
                case 3:
                    _i++;
                    return [3 /*break*/, 1];
                case 4: return [2 /*return*/, {
                        scheduleOptions: undefined,
                    }];
            }
        });
    });
}
function handleWebhookTrigger(_a) {
    return __awaiter(this, arguments, void 0, function (_b) {
        var renewConfiguration, _c, platformId;
        var flowId = _b.flowId, flowVersionId = _b.flowVersionId, projectId = _b.projectId, pieceTrigger = _b.pieceTrigger, log = _b.log;
        return __generator(this, function (_d) {
            switch (_d.label) {
                case 0:
                    renewConfiguration = pieceTrigger.renewConfiguration;
                    _c = renewConfiguration === null || renewConfiguration === void 0 ? void 0 : renewConfiguration.strategy;
                    switch (_c) {
                        case pieces_framework_1.WebhookRenewStrategy.CRON: return [3 /*break*/, 1];
                    }
                    return [3 /*break*/, 4];
                case 1: return [4 /*yield*/, project_service_1.projectService.getPlatformId(projectId)];
                case 2:
                    platformId = _d.sent();
                    return [4 /*yield*/, (0, job_queue_1.jobQueue)(log).add({
                            id: flowVersionId,
                            type: queue_manager_1.JobType.REPEATING,
                            data: {
                                schemaVersion: shared_1.LATEST_JOB_DATA_SCHEMA_VERSION,
                                projectId: projectId,
                                flowVersionId: flowVersionId,
                                flowId: flowId,
                                jobType: shared_1.WorkerJobType.RENEW_WEBHOOK,
                                platformId: platformId,
                            },
                            scheduleOptions: {
                                type: shared_1.TriggerSourceScheduleType.CRON_EXPRESSION,
                                cronExpression: renewConfiguration.cronExpression,
                                timezone: 'UTC',
                            },
                        })];
                case 3:
                    _d.sent();
                    return [3 /*break*/, 5];
                case 4: return [3 /*break*/, 5];
                case 5: return [2 /*return*/, {
                        scheduleOptions: undefined,
                    }];
            }
        });
    });
}
function handlePollingTrigger(_a) {
    return __awaiter(this, arguments, void 0, function (_b) {
        var pollingFrequencyCronExpression, platformId;
        var _c;
        var engineHelperResponse = _b.engineHelperResponse, flowId = _b.flowId, flowVersionId = _b.flowVersionId, projectId = _b.projectId, log = _b.log;
        return __generator(this, function (_d) {
            switch (_d.label) {
                case 0:
                    pollingFrequencyCronExpression = "*/".concat((_c = system_1.system.getNumber(server_shared_1.AppSystemProp.TRIGGER_DEFAULT_POLL_INTERVAL)) !== null && _c !== void 0 ? _c : 5, " * * * *");
                    if ((0, shared_1.isNil)(engineHelperResponse.result.scheduleOptions)) {
                        engineHelperResponse.result.scheduleOptions = {
                            cronExpression: pollingFrequencyCronExpression,
                            timezone: 'UTC',
                            type: shared_1.TriggerSourceScheduleType.CRON_EXPRESSION,
                        };
                    }
                    return [4 /*yield*/, project_service_1.projectService.getPlatformId(projectId)];
                case 1:
                    platformId = _d.sent();
                    return [4 /*yield*/, (0, job_queue_1.jobQueue)(log).add({
                            id: flowVersionId,
                            type: queue_manager_1.JobType.REPEATING,
                            data: {
                                schemaVersion: shared_1.LATEST_JOB_DATA_SCHEMA_VERSION,
                                projectId: projectId,
                                flowVersionId: flowVersionId,
                                flowId: flowId,
                                triggerType: shared_1.FlowTriggerType.PIECE,
                                jobType: shared_1.WorkerJobType.EXECUTE_POLLING,
                                platformId: platformId,
                            },
                            scheduleOptions: engineHelperResponse.result.scheduleOptions,
                        })];
                case 2:
                    _d.sent();
                    return [2 /*return*/, {
                            scheduleOptions: engineHelperResponse.result.scheduleOptions,
                        }];
            }
        });
    });
}
function assertEngineResponseIsOk(engineHelperResponse, flowId, flowVersionId) {
    if (engineHelperResponse.status !== shared_1.EngineResponseStatus.OK) {
        throw new shared_1.NeoTrixError({
            code: shared_1.ErrorCode.TRIGGER_UPDATE_STATUS,
            params: {
                flowId: flowId,
                flowVersionId: flowVersionId,
                standardOutput: engineHelperResponse.standardOutput,
                standardError: engineHelperResponse.standardError,
            },
        });
    }
}
