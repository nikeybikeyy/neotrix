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
exports.triggerSourceService = exports.triggerSourceRepo = void 0;
var shared_1 = require("@neotrix/shared");
var repo_factory_1 = require("../../core/db/repo-factory");
var flow_version_service_1 = require("../../flows/flow-version/flow-version.service");
var flow_trigger_side_effect_1 = require("./flow-trigger-side-effect");
var trigger_source_entity_1 = require("./trigger-source-entity");
var trigger_utils_1 = require("./trigger-utils");
exports.triggerSourceRepo = (0, repo_factory_1.repoFactory)(trigger_source_entity_1.TriggerSourceEntity);
var triggerSourceService = function (log) {
    return {
        enable: function (params) {
            return __awaiter(this, void 0, void 0, function () {
                var flowVersion, projectId, simulate, pieceTrigger, triggerSourceWithouSchedule, triggerSource, scheduleOptions;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            flowVersion = params.flowVersion, projectId = params.projectId, simulate = params.simulate;
                            log.info({
                                flowVersion: flowVersion,
                                projectId: projectId,
                                simulate: simulate,
                            }, '[triggerSourceService#enable] Enabling trigger source');
                            return [4 /*yield*/, (0, trigger_utils_1.triggerUtils)(log).getPieceTriggerOrThrow({ flowVersion: flowVersion, projectId: projectId })];
                        case 1:
                            pieceTrigger = _a.sent();
                            return [4 /*yield*/, (0, exports.triggerSourceRepo)().softDelete({
                                    flowId: flowVersion.flowId,
                                    projectId: projectId,
                                    simulate: simulate,
                                })];
                        case 2:
                            _a.sent();
                            log.info('[triggerSourceService#enable] Soft deleted trigger source');
                            triggerSourceWithouSchedule = {
                                id: (0, shared_1.ntId)(),
                                type: pieceTrigger.type,
                                projectId: projectId,
                                flowId: flowVersion.flowId,
                                triggerName: pieceTrigger.name,
                                flowVersionId: flowVersion.id,
                                pieceName: flowVersion.trigger.settings.pieceName,
                                pieceVersion: flowVersion.trigger.settings.pieceVersion,
                                simulate: simulate,
                            };
                            return [4 /*yield*/, (0, exports.triggerSourceRepo)().save(triggerSourceWithouSchedule)];
                        case 3:
                            triggerSource = _a.sent();
                            return [4 /*yield*/, (0, flow_trigger_side_effect_1.flowTriggerSideEffect)(log).enable({
                                    flowId: flowVersion.flowId,
                                    flowVersionId: flowVersion.id,
                                    projectId: projectId,
                                    pieceName: flowVersion.trigger.settings.pieceName,
                                    pieceTrigger: pieceTrigger,
                                    simulate: simulate,
                                })];
                        case 4:
                            scheduleOptions = (_a.sent()).scheduleOptions;
                            log.info('[triggerSourceService#enable] Enabled flow trigger side effect');
                            return [2 /*return*/, (0, exports.triggerSourceRepo)().save(__assign(__assign({}, triggerSource), { schedule: scheduleOptions }))];
                    }
                });
            });
        },
        get: function (params) {
            return __awaiter(this, void 0, void 0, function () {
                var projectId, id;
                return __generator(this, function (_a) {
                    projectId = params.projectId, id = params.id;
                    return [2 /*return*/, (0, exports.triggerSourceRepo)().findOne({
                            where: {
                                id: id,
                                projectId: projectId,
                            },
                        })];
                });
            });
        },
        getByFlowId: function (params) {
            return __awaiter(this, void 0, void 0, function () {
                var flowId, simulate, projectId;
                return __generator(this, function (_a) {
                    flowId = params.flowId, simulate = params.simulate, projectId = params.projectId;
                    return [2 /*return*/, (0, exports.triggerSourceRepo)().findOne({
                            where: __assign({ flowId: flowId, simulate: simulate }, (projectId ? { projectId: projectId } : {})),
                        })];
                });
            });
        },
        getByFlowIdPopulated: function (params) {
            return __awaiter(this, void 0, void 0, function () {
                var flowId, simulate;
                return __generator(this, function (_a) {
                    flowId = params.flowId, simulate = params.simulate;
                    return [2 /*return*/, (0, exports.triggerSourceRepo)().findOne({
                            where: {
                                flowId: flowId,
                                simulate: simulate,
                            },
                            relations: {
                                flow: true,
                            },
                        })];
                });
            });
        },
        getOrThrow: function (_a) {
            return __awaiter(this, arguments, void 0, function (_b) {
                var triggerSource;
                var projectId = _b.projectId, id = _b.id;
                return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0: return [4 /*yield*/, (0, exports.triggerSourceRepo)().findOne({
                                where: {
                                    id: id,
                                    projectId: projectId,
                                },
                            })];
                        case 1:
                            triggerSource = _c.sent();
                            if ((0, shared_1.isNil)(triggerSource)) {
                                throw new shared_1.NeoTrixError({
                                    code: shared_1.ErrorCode.ENTITY_NOT_FOUND,
                                    params: {
                                        entityType: 'trigger',
                                        entityId: id,
                                    },
                                });
                            }
                            return [2 /*return*/, triggerSource];
                    }
                });
            });
        },
        existsByFlowId: function (params) {
            return __awaiter(this, void 0, void 0, function () {
                var flowId, simulate;
                return __generator(this, function (_a) {
                    flowId = params.flowId, simulate = params.simulate;
                    return [2 /*return*/, (0, exports.triggerSourceRepo)().existsBy({
                            flowId: flowId,
                            simulate: simulate,
                        })];
                });
            });
        },
        disable: function (params) {
            return __awaiter(this, void 0, void 0, function () {
                var projectId, flowId, simulate, triggerSource, flowVersion, pieceTrigger;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            projectId = params.projectId, flowId = params.flowId, simulate = params.simulate;
                            log.info({
                                flowId: flowId,
                                projectId: projectId,
                                simulate: simulate,
                            }, '[triggerSourceService#disable] Disabling trigger source');
                            return [4 /*yield*/, (0, exports.triggerSourceRepo)().findOneBy({
                                    flowId: flowId,
                                    projectId: projectId,
                                    simulate: simulate,
                                })];
                        case 1:
                            triggerSource = _a.sent();
                            if ((0, shared_1.isNil)(triggerSource)) {
                                return [2 /*return*/];
                            }
                            return [4 /*yield*/, (0, flow_version_service_1.flowVersionService)(log).getOneOrThrow(triggerSource.flowVersionId)];
                        case 2:
                            flowVersion = _a.sent();
                            return [4 /*yield*/, (0, trigger_utils_1.triggerUtils)(log).getPieceTrigger({ flowVersion: flowVersion, projectId: projectId })];
                        case 3:
                            pieceTrigger = _a.sent();
                            if (!!(0, shared_1.isNil)(pieceTrigger)) return [3 /*break*/, 5];
                            return [4 /*yield*/, (0, flow_trigger_side_effect_1.flowTriggerSideEffect)(log).disable({
                                    flowId: triggerSource.flowId,
                                    flowVersionId: triggerSource.flowVersionId,
                                    projectId: projectId,
                                    pieceName: triggerSource.pieceName,
                                    pieceTrigger: pieceTrigger,
                                    simulate: simulate,
                                    ignoreError: params.ignoreError,
                                })];
                        case 4:
                            _a.sent();
                            log.info('[triggerSourceService#disable] Disabled flow trigger side effect');
                            _a.label = 5;
                        case 5: return [4 /*yield*/, (0, exports.triggerSourceRepo)().softDelete({
                                id: triggerSource.id,
                                projectId: projectId,
                            })];
                        case 6:
                            _a.sent();
                            log.info('[triggerSourceService#disable] Soft deleted trigger source');
                            return [2 /*return*/];
                    }
                });
            });
        },
    };
};
exports.triggerSourceService = triggerSourceService;
