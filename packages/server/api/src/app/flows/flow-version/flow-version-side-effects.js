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
exports.flowVersionSideEffects = void 0;
var server_shared_1 = require("@neotrix/server-shared");
var shared_1 = require("@neotrix/shared");
var trigger_source_service_1 = require("../../trigger/trigger-source/trigger-source-service");
var flow_service_1 = require("../flow/flow.service");
var sample_data_service_1 = require("../step-run/sample-data.service");
var flowVersionSideEffects = function (log) { return ({
    preApplyOperation: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var e_1;
            var projectId = _b.projectId, flowVersion = _b.flowVersion, operation = _b.operation;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        _c.trys.push([0, 4, , 5]);
                        return [4 /*yield*/, handleSampleDataDeletion(projectId, flowVersion, operation, log)];
                    case 1:
                        _c.sent();
                        return [4 /*yield*/, handleUpdateTriggerWebhookSimulation(projectId, flowVersion, operation, log)];
                    case 2:
                        _c.sent();
                        return [4 /*yield*/, handleUpdateFlowLastModified(projectId, flowVersion, log)];
                    case 3:
                        _c.sent();
                        return [3 /*break*/, 5];
                    case 4:
                        e_1 = _c.sent();
                        // Ignore error and continue the operation peacefully
                        server_shared_1.exceptionHandler.handle(e_1, log);
                        return [3 /*break*/, 5];
                    case 5: return [2 /*return*/];
                }
            });
        });
    },
}); };
exports.flowVersionSideEffects = flowVersionSideEffects;
function handleSampleDataDeletion(projectId, flowVersion, operation, log) {
    return __awaiter(this, void 0, void 0, function () {
        var _a, stepToDelete, triggerChanged, sampleDataExists, sampleDataInputExists, stepsToDelete, _i, stepsToDelete_1, step, sampleDataExists, sampleDataInputExists;
        var _b, _c, _d, _e;
        return __generator(this, function (_f) {
            switch (_f.label) {
                case 0:
                    if (operation.type !== shared_1.FlowOperationType.UPDATE_TRIGGER && operation.type !== shared_1.FlowOperationType.DELETE_ACTION) {
                        return [2 /*return*/];
                    }
                    _a = operation.type;
                    switch (_a) {
                        case shared_1.FlowOperationType.UPDATE_TRIGGER: return [3 /*break*/, 1];
                        case shared_1.FlowOperationType.DELETE_ACTION: return [3 /*break*/, 6];
                    }
                    return [3 /*break*/, 13];
                case 1:
                    stepToDelete = shared_1.flowStructureUtil.getStepOrThrow(operation.request.name, flowVersion.trigger);
                    triggerChanged = operation.type === shared_1.FlowOperationType.UPDATE_TRIGGER && (flowVersion.trigger.type !== operation.request.type
                        || flowVersion.trigger.settings.triggerName !== operation.request.settings.triggerName
                        || flowVersion.trigger.settings.pieceName !== operation.request.settings.pieceName);
                    sampleDataExists = !(0, shared_1.isNil)((_b = stepToDelete === null || stepToDelete === void 0 ? void 0 : stepToDelete.settings.sampleData) === null || _b === void 0 ? void 0 : _b.sampleDataFileId);
                    if (!(triggerChanged && sampleDataExists)) return [3 /*break*/, 3];
                    return [4 /*yield*/, (0, sample_data_service_1.sampleDataService)(log).deleteForStep({
                            projectId: projectId,
                            flowVersionId: flowVersion.id,
                            flowId: flowVersion.flowId,
                            fileId: stepToDelete.settings.sampleData.sampleDataFileId,
                            fileType: shared_1.FileType.SAMPLE_DATA,
                        })];
                case 2:
                    _f.sent();
                    _f.label = 3;
                case 3:
                    sampleDataInputExists = !(0, shared_1.isNil)((_c = stepToDelete === null || stepToDelete === void 0 ? void 0 : stepToDelete.settings.sampleData) === null || _c === void 0 ? void 0 : _c.sampleDataInputFileId);
                    if (!(triggerChanged && sampleDataInputExists)) return [3 /*break*/, 5];
                    return [4 /*yield*/, (0, sample_data_service_1.sampleDataService)(log).deleteForStep({
                            projectId: projectId,
                            flowVersionId: flowVersion.id,
                            flowId: flowVersion.flowId,
                            fileId: stepToDelete.settings.sampleData.sampleDataInputFileId,
                            fileType: shared_1.FileType.SAMPLE_DATA_INPUT,
                        })];
                case 4:
                    _f.sent();
                    _f.label = 5;
                case 5: return [3 /*break*/, 14];
                case 6:
                    stepsToDelete = operation.request.names.map(function (name) { return shared_1.flowStructureUtil.getStepOrThrow(name, flowVersion.trigger); });
                    _i = 0, stepsToDelete_1 = stepsToDelete;
                    _f.label = 7;
                case 7:
                    if (!(_i < stepsToDelete_1.length)) return [3 /*break*/, 12];
                    step = stepsToDelete_1[_i];
                    sampleDataExists = !(0, shared_1.isNil)((_d = step.settings.sampleData) === null || _d === void 0 ? void 0 : _d.sampleDataFileId);
                    if (!sampleDataExists) return [3 /*break*/, 9];
                    return [4 /*yield*/, (0, sample_data_service_1.sampleDataService)(log).deleteForStep({
                            projectId: projectId,
                            flowVersionId: flowVersion.id,
                            flowId: flowVersion.flowId,
                            fileId: step.settings.sampleData.sampleDataFileId,
                            fileType: shared_1.FileType.SAMPLE_DATA,
                        })];
                case 8:
                    _f.sent();
                    _f.label = 9;
                case 9:
                    sampleDataInputExists = !(0, shared_1.isNil)((_e = step.settings.sampleData) === null || _e === void 0 ? void 0 : _e.sampleDataInputFileId);
                    if (!sampleDataInputExists) return [3 /*break*/, 11];
                    return [4 /*yield*/, (0, sample_data_service_1.sampleDataService)(log).deleteForStep({
                            projectId: projectId,
                            flowVersionId: flowVersion.id,
                            flowId: flowVersion.flowId,
                            fileId: step.settings.sampleData.sampleDataInputFileId,
                            fileType: shared_1.FileType.SAMPLE_DATA_INPUT,
                        })];
                case 10:
                    _f.sent();
                    _f.label = 11;
                case 11:
                    _i++;
                    return [3 /*break*/, 7];
                case 12: return [3 /*break*/, 14];
                case 13: return [2 /*return*/];
                case 14: return [2 /*return*/];
            }
        });
    });
}
function handleUpdateTriggerWebhookSimulation(projectId, flowVersion, operation, log) {
    return __awaiter(this, void 0, void 0, function () {
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    if (!(operation.type === shared_1.FlowOperationType.UPDATE_TRIGGER)) return [3 /*break*/, 2];
                    return [4 /*yield*/, (0, trigger_source_service_1.triggerSourceService)(log).disable({
                            flowId: flowVersion.flowId,
                            projectId: projectId,
                            simulate: true,
                            ignoreError: true,
                        })];
                case 1:
                    _a.sent();
                    _a.label = 2;
                case 2: return [2 /*return*/];
            }
        });
    });
}
function handleUpdateFlowLastModified(projectId, flowVersion, log) {
    return __awaiter(this, void 0, void 0, function () {
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, (0, flow_service_1.flowService)(log).updateLastModified(flowVersion.flowId, projectId)];
                case 1:
                    _a.sent();
                    return [2 /*return*/];
            }
        });
    });
}
