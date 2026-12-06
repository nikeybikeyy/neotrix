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
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sampleDataService = void 0;
exports.saveSampleData = saveSampleData;
var shared_1 = require("@neotrix/shared");
var dayjs_1 = __importDefault(require("dayjs"));
var file_service_1 = require("../../file/file.service");
var flow_version_service_1 = require("../flow-version/flow-version.service");
var sampleDataService = function (log) { return ({
    saveSampleDataFileIdsInStep: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var flowVersion, step, sampleDataFile, clonedStep;
            var _a, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, (0, flow_version_service_1.flowVersionService)(log).getOneOrThrow(params.flowVersionId)];
                    case 1:
                        flowVersion = _c.sent();
                        step = shared_1.flowStructureUtil.getStepOrThrow(params.stepName, flowVersion.trigger);
                        return [4 /*yield*/, saveSampleData(params, log)];
                    case 2:
                        sampleDataFile = _c.sent();
                        clonedStep = JSON.parse(JSON.stringify(step));
                        return [2 /*return*/, __assign(__assign({}, clonedStep), { settings: __assign(__assign({}, clonedStep.settings), { sampleData: __assign(__assign({}, clonedStep.settings.sampleData), { sampleDataFileId: params.type === shared_1.SampleDataFileType.OUTPUT ? sampleDataFile.id : (_a = clonedStep.settings.sampleData) === null || _a === void 0 ? void 0 : _a.sampleDataFileId, sampleDataInputFileId: params.type === shared_1.SampleDataFileType.INPUT ? sampleDataFile.id : (_b = clonedStep.settings.sampleData) === null || _b === void 0 ? void 0 : _b.sampleDataInputFileId, lastTestDate: (0, dayjs_1.default)().toISOString() }) }) })];
                }
            });
        });
    },
    getOrReturnEmpty: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var step, fileType, fileId, response, decodedData;
            var _a, _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        step = shared_1.flowStructureUtil.getStepOrThrow(params.stepName, params.flowVersion.trigger);
                        fileType = params.type === shared_1.SampleDataFileType.INPUT ? shared_1.FileType.SAMPLE_DATA_INPUT : shared_1.FileType.SAMPLE_DATA;
                        fileId = params.type === shared_1.SampleDataFileType.OUTPUT ? (_a = step.settings.sampleData) === null || _a === void 0 ? void 0 : _a.sampleDataFileId : (_b = step.settings.sampleData) === null || _b === void 0 ? void 0 : _b.sampleDataInputFileId;
                        if ((0, shared_1.isNil)(fileId)) {
                            return [2 /*return*/, {}];
                        }
                        if (!!(0, shared_1.isNil)(fileId)) return [3 /*break*/, 2];
                        return [4 /*yield*/, (0, file_service_1.fileService)(log).getDataOrUndefined({
                                projectId: params.projectId,
                                fileId: fileId,
                                type: fileType,
                            })];
                    case 1:
                        response = _d.sent();
                        if ((0, shared_1.isNil)(response)) {
                            return [2 /*return*/, undefined];
                        }
                        if (((_c = response.metadata) === null || _c === void 0 ? void 0 : _c[shared_1.DATA_TYPE_KEY_IN_FILE_METADATA]) === shared_1.SampleDataDataType.STRING) {
                            return [2 /*return*/, response.data.toString('utf-8')];
                        }
                        decodedData = new TextDecoder('utf-8').decode(response.data);
                        return [2 /*return*/, JSON.parse(decodedData)];
                    case 2: return [2 /*return*/, undefined];
                }
            });
        });
    },
    deleteForStep: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, file_service_1.fileRepo)().createQueryBuilder().delete().where({
                            id: params.fileId,
                            projectId: params.projectId,
                            type: params.fileType,
                        }).andWhere('metadata->>\'flowVersionId\' = :flowVersionId', { flowVersionId: params.flowVersionId }).execute()];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    },
    deleteForFlow: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, file_service_1.fileRepo)().createQueryBuilder().delete().where({
                            projectId: params.projectId,
                            type: params.fileType,
                        }).andWhere('metadata->>\'flowId\' = :flowId', { flowId: params.flowId }).execute()];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    },
    getSampleDataForFlow: function (projectId, flowVersion, type) {
        return __awaiter(this, void 0, void 0, function () {
            var steps, sampleDataPromises, sampleDataArray;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        steps = shared_1.flowStructureUtil.getAllSteps(flowVersion.trigger);
                        sampleDataPromises = steps.map(function (step) { return __awaiter(_this, void 0, void 0, function () {
                            var data;
                            var _a;
                            return __generator(this, function (_b) {
                                switch (_b.label) {
                                    case 0: return [4 /*yield*/, this.getOrReturnEmpty({
                                            projectId: projectId,
                                            flowVersion: flowVersion,
                                            stepName: step.name,
                                            type: type,
                                        })];
                                    case 1:
                                        data = _b.sent();
                                        return [2 /*return*/, (_a = {}, _a[step.name] = data, _a)];
                                }
                            });
                        }); });
                        return [4 /*yield*/, Promise.all(sampleDataPromises)];
                    case 1:
                        sampleDataArray = _a.sent();
                        return [2 /*return*/, Object.assign.apply(Object, __spreadArray([{}], sampleDataArray, false))];
                }
            });
        });
    },
}); };
exports.sampleDataService = sampleDataService;
function saveSampleData(_a, log_1) {
    return __awaiter(this, arguments, void 0, function (_b, log) {
        var flowVersion, step, fileType, fileId, data;
        var _c;
        var projectId = _b.projectId, flowVersionId = _b.flowVersionId, stepName = _b.stepName, payload = _b.payload, type = _b.type, dataType = _b.dataType;
        return __generator(this, function (_d) {
            switch (_d.label) {
                case 0: return [4 /*yield*/, (0, flow_version_service_1.flowVersionService)(log).getOneOrThrow(flowVersionId)];
                case 1:
                    flowVersion = _d.sent();
                    step = shared_1.flowStructureUtil.getStepOrThrow(stepName, flowVersion.trigger);
                    fileType = type === shared_1.SampleDataFileType.INPUT ? shared_1.FileType.SAMPLE_DATA_INPUT : shared_1.FileType.SAMPLE_DATA;
                    return [4 /*yield*/, useExistingOrCreateNewSampleId(projectId, flowVersion, step, fileType, log)];
                case 2:
                    fileId = _d.sent();
                    data = dataType === shared_1.SampleDataDataType.STRING && typeof payload === 'string' ? Buffer.from(payload) : Buffer.from(JSON.stringify(payload));
                    return [2 /*return*/, (0, file_service_1.fileService)(log).save({
                            projectId: projectId,
                            fileId: fileId,
                            data: data,
                            size: data.length,
                            type: fileType,
                            compression: shared_1.FileCompression.NONE,
                            metadata: (_c = {
                                    flowId: flowVersion.flowId,
                                    flowVersionId: flowVersionId,
                                    stepName: stepName
                                },
                                _c[shared_1.DATA_TYPE_KEY_IN_FILE_METADATA] = dataType,
                                _c),
                        })];
            }
        });
    });
}
function useExistingOrCreateNewSampleId(projectId, flowVersion, step, fileType, log) {
    return __awaiter(this, void 0, void 0, function () {
        var sampleDataId, file, isNewVersion;
        var _a, _b, _c;
        return __generator(this, function (_d) {
            switch (_d.label) {
                case 0:
                    sampleDataId = fileType === shared_1.FileType.SAMPLE_DATA ? (_a = step.settings.sampleData) === null || _a === void 0 ? void 0 : _a.sampleDataFileId : (_b = step.settings.sampleData) === null || _b === void 0 ? void 0 : _b.sampleDataInputFileId;
                    if ((0, shared_1.isNil)(sampleDataId)) {
                        return [2 /*return*/, (0, shared_1.ntId)()];
                    }
                    return [4 /*yield*/, (0, file_service_1.fileService)(log).getFile({
                            projectId: projectId,
                            fileId: sampleDataId,
                            type: fileType,
                        })];
                case 1:
                    file = _d.sent();
                    isNewVersion = ((_c = file === null || file === void 0 ? void 0 : file.metadata) === null || _c === void 0 ? void 0 : _c.flowVersionId) !== flowVersion.id;
                    if (isNewVersion || (0, shared_1.isNil)(file)) {
                        return [2 /*return*/, (0, shared_1.ntId)()];
                    }
                    return [2 /*return*/, file.id];
            }
        });
    });
}
