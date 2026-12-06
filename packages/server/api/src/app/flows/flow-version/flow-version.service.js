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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.flowVersionService = exports.flowVersionRepo = void 0;
var shared_1 = require("@neotrix/shared");
var dayjs_1 = __importDefault(require("dayjs"));
var repo_factory_1 = require("../../core/db/repo-factory");
var build_paginator_1 = require("../../helper/pagination/build-paginator");
var pagination_utils_1 = require("../../helper/pagination/pagination-utils");
var piece_metadata_service_1 = require("../../pieces/metadata/piece-metadata-service");
var project_service_1 = require("../../project/project-service");
var user_service_1 = require("../../user/user-service");
var sample_data_service_1 = require("../step-run/sample-data.service");
var flow_version_entity_1 = require("./flow-version-entity");
var flow_version_migration_service_1 = require("./flow-version-migration.service");
var flow_version_side_effects_1 = require("./flow-version-side-effects");
var flow_version_validator_util_1 = require("./flow-version-validator-util");
exports.flowVersionRepo = (0, repo_factory_1.repoFactory)(flow_version_entity_1.FlowVersionEntity);
var flowVersionService = function (log) { return ({
    lockPieceVersions: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var pieceVersion, platformId, steps, _i, steps_1, step, stepTypeIsPiece, pieceMetadata;
            var projectId = _b.projectId, flowVersion = _b.flowVersion, entityManager = _b.entityManager;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        if (flowVersion.state === shared_1.FlowVersionState.LOCKED) {
                            return [2 /*return*/, flowVersion];
                        }
                        pieceVersion = {};
                        return [4 /*yield*/, project_service_1.projectService.getPlatformId(projectId)];
                    case 1:
                        platformId = _c.sent();
                        steps = shared_1.flowStructureUtil.getAllSteps(flowVersion.trigger);
                        _i = 0, steps_1 = steps;
                        _c.label = 2;
                    case 2:
                        if (!(_i < steps_1.length)) return [3 /*break*/, 5];
                        step = steps_1[_i];
                        stepTypeIsPiece = [shared_1.FlowActionType.PIECE, shared_1.FlowTriggerType.PIECE].includes(step.type);
                        if (!stepTypeIsPiece) return [3 /*break*/, 4];
                        return [4 /*yield*/, (0, piece_metadata_service_1.pieceMetadataService)(log).getOrThrow({
                                platformId: platformId,
                                name: step.settings.pieceName,
                                version: step.settings.pieceVersion,
                                entityManager: entityManager,
                            })];
                    case 3:
                        pieceMetadata = _c.sent();
                        pieceVersion[step.name] = pieceMetadata.version;
                        _c.label = 4;
                    case 4:
                        _i++;
                        return [3 /*break*/, 2];
                    case 5: return [2 /*return*/, shared_1.flowStructureUtil.transferFlow(flowVersion, function (step) {
                            var clonedStep = JSON.parse(JSON.stringify(step));
                            if (pieceVersion[step.name]) {
                                clonedStep.settings.pieceVersion = pieceVersion[step.name];
                            }
                            return clonedStep;
                        })];
                }
            });
        });
    },
    applyOperation: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var operations, mutatedFlowVersion, _c, previousVersion, modifiedStep, _i, operations_1, operation;
            var flowVersion = _b.flowVersion, projectId = _b.projectId, userId = _b.userId, userOperation = _b.userOperation, entityManager = _b.entityManager, platformId = _b.platformId;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        operations = [];
                        mutatedFlowVersion = flowVersion;
                        _c = userOperation.type;
                        switch (_c) {
                            case shared_1.FlowOperationType.USE_AS_DRAFT: return [3 /*break*/, 1];
                            case shared_1.FlowOperationType.SAVE_SAMPLE_DATA: return [3 /*break*/, 3];
                            case shared_1.FlowOperationType.LOCK_FLOW: return [3 /*break*/, 5];
                        }
                        return [3 /*break*/, 7];
                    case 1: return [4 /*yield*/, (0, exports.flowVersionService)(log).getFlowVersionOrThrow({
                            flowId: flowVersion.flowId,
                            versionId: userOperation.request.versionId,
                            removeConnectionsName: false,
                        })];
                    case 2:
                        previousVersion = _d.sent();
                        operations = [{
                                type: shared_1.FlowOperationType.IMPORT_FLOW,
                                request: {
                                    trigger: previousVersion.trigger,
                                    displayName: previousVersion.displayName,
                                    schemaVersion: previousVersion.schemaVersion,
                                },
                            }];
                        return [3 /*break*/, 8];
                    case 3: return [4 /*yield*/, (0, sample_data_service_1.sampleDataService)(log).saveSampleDataFileIdsInStep({
                            projectId: projectId,
                            flowVersionId: mutatedFlowVersion.id,
                            stepName: userOperation.request.stepName,
                            payload: userOperation.request.payload,
                            type: userOperation.request.type,
                            dataType: userOperation.request.dataType,
                        })];
                    case 4:
                        modifiedStep = _d.sent();
                        if (shared_1.flowStructureUtil.isAction(modifiedStep.type)) {
                            operations = [{
                                    type: shared_1.FlowOperationType.UPDATE_ACTION,
                                    request: modifiedStep,
                                }];
                        }
                        else {
                            operations = [{
                                    type: shared_1.FlowOperationType.UPDATE_TRIGGER,
                                    request: modifiedStep,
                                }];
                        }
                        return [3 /*break*/, 8];
                    case 5: return [4 /*yield*/, this.lockPieceVersions({
                            projectId: projectId,
                            flowVersion: mutatedFlowVersion,
                            entityManager: entityManager,
                        })];
                    case 6:
                        mutatedFlowVersion = _d.sent();
                        operations = [userOperation];
                        return [3 /*break*/, 8];
                    case 7:
                        {
                            operations = [userOperation];
                            return [3 /*break*/, 8];
                        }
                        _d.label = 8;
                    case 8:
                        _i = 0, operations_1 = operations;
                        _d.label = 9;
                    case 9:
                        if (!(_i < operations_1.length)) return [3 /*break*/, 12];
                        operation = operations_1[_i];
                        return [4 /*yield*/, applySingleOperation(projectId, mutatedFlowVersion, operation, platformId, log)];
                    case 10:
                        mutatedFlowVersion = _d.sent();
                        _d.label = 11;
                    case 11:
                        _i++;
                        return [3 /*break*/, 9];
                    case 12:
                        mutatedFlowVersion.updated = (0, dayjs_1.default)().toISOString();
                        if (userId) {
                            mutatedFlowVersion.updatedBy = userId;
                        }
                        mutatedFlowVersion.connectionIds = shared_1.flowStructureUtil.extractConnectionIds(mutatedFlowVersion);
                        mutatedFlowVersion.agentIds = shared_1.flowStructureUtil.extractAgentIds(mutatedFlowVersion);
                        return [2 /*return*/, (0, exports.flowVersionRepo)(entityManager).save((0, shared_1.sanitizeObjectForPostgresql)(mutatedFlowVersion))];
                }
            });
        });
    },
    getOne: function (id) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                if ((0, shared_1.isNil)(id)) {
                    return [2 /*return*/, null];
                }
                return [2 /*return*/, findOne({
                        where: {
                            id: id,
                        },
                    })];
            });
        });
    },
    exists: function (id) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, (0, exports.flowVersionRepo)().exists({
                        where: {
                            id: id,
                        },
                    })];
            });
        });
    },
    getLatestVersion: function (flowId, state) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, findOne({
                        where: {
                            flowId: flowId,
                            state: state,
                        },
                        order: {
                            created: 'DESC',
                        },
                    })];
            });
        });
    },
    getLatestLockedVersionOrThrow: function (flowId) {
        return __awaiter(this, void 0, void 0, function () {
            var lockedVersion;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.getLatestVersion(flowId, shared_1.FlowVersionState.LOCKED)];
                    case 1:
                        lockedVersion = _a.sent();
                        if ((0, shared_1.isNil)(lockedVersion)) {
                            throw new shared_1.NeoTrixError({
                                code: shared_1.ErrorCode.ENTITY_NOT_FOUND,
                                params: {
                                    entityId: flowId,
                                    entityType: 'FlowVersion',
                                },
                            });
                        }
                        return [2 /*return*/, lockedVersion];
                }
            });
        });
    },
    getOneOrThrow: function (id) {
        return __awaiter(this, void 0, void 0, function () {
            var flowVersion;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, exports.flowVersionService)(log).getOne(id)];
                    case 1:
                        flowVersion = _a.sent();
                        if ((0, shared_1.isNil)(flowVersion)) {
                            throw new shared_1.NeoTrixError({
                                code: shared_1.ErrorCode.ENTITY_NOT_FOUND,
                                params: {
                                    entityId: id,
                                    entityType: 'FlowVersion',
                                },
                            });
                        }
                        return [2 /*return*/, flowVersion];
                }
            });
        });
    },
    list: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var decodedCursor, paginator, paginationResult, promises, _c, _d;
            var _this = this;
            var cursorRequest = _b.cursorRequest, limit = _b.limit, flowId = _b.flowId;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        decodedCursor = pagination_utils_1.paginationHelper.decodeCursor(cursorRequest);
                        paginator = (0, build_paginator_1.buildPaginator)({
                            entity: flow_version_entity_1.FlowVersionEntity,
                            query: {
                                limit: limit,
                                order: 'DESC',
                                afterCursor: decodedCursor.nextCursor,
                                beforeCursor: decodedCursor.previousCursor,
                            },
                        });
                        return [4 /*yield*/, paginator.paginate((0, exports.flowVersionRepo)().createQueryBuilder()
                                .where({
                                flowId: flowId,
                            }))];
                    case 1:
                        paginationResult = _e.sent();
                        promises = paginationResult.data.map(function (flowVersion) { return __awaiter(_this, void 0, void 0, function () {
                            var _a, _b;
                            var _c;
                            return __generator(this, function (_d) {
                                switch (_d.label) {
                                    case 0:
                                        _a = [__assign({}, flowVersion)];
                                        _c = {};
                                        if (!(0, shared_1.isNil)(flowVersion.updatedBy)) return [3 /*break*/, 1];
                                        _b = null;
                                        return [3 /*break*/, 3];
                                    case 1: return [4 /*yield*/, user_service_1.userService.getMetaInformation({
                                            id: flowVersion.updatedBy,
                                        })];
                                    case 2:
                                        _b = _d.sent();
                                        _d.label = 3;
                                    case 3: return [2 /*return*/, __assign.apply(void 0, _a.concat([(_c.updatedByUser = _b, _c)]))];
                                }
                            });
                        }); });
                        _d = (_c = pagination_utils_1.paginationHelper).createPage;
                        return [4 /*yield*/, Promise.all(promises)];
                    case 2: return [2 /*return*/, _d.apply(_c, [_e.sent(), paginationResult.cursor])];
                }
            });
        });
    },
    getFlowVersionOrThrow: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var flowVersion;
            var flowId = _b.flowId, versionId = _b.versionId, _c = _b.removeConnectionsName, removeConnectionsName = _c === void 0 ? false : _c, _d = _b.removeSampleData, removeSampleData = _d === void 0 ? false : _d, entityManager = _b.entityManager;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0: return [4 /*yield*/, findOne({
                            where: {
                                flowId: flowId,
                                id: versionId,
                            },
                            //This is needed to return draft by default because it is always the latest one
                            order: {
                                created: 'DESC',
                            },
                        }, entityManager)];
                    case 1:
                        flowVersion = _e.sent();
                        if ((0, shared_1.isNil)(flowVersion)) {
                            throw new shared_1.NeoTrixError({
                                code: shared_1.ErrorCode.ENTITY_NOT_FOUND,
                                params: {
                                    entityId: versionId,
                                    entityType: 'FlowVersion',
                                    message: "flowId=".concat(flowId),
                                },
                            });
                        }
                        return [2 /*return*/, this.removeConnectionsAndSampleDataFromFlowVersion(flowVersion, removeConnectionsName, removeSampleData)];
                }
            });
        });
    },
    createEmptyVersion: function (flowId, request) {
        return __awaiter(this, void 0, void 0, function () {
            var flowVersion;
            return __generator(this, function (_a) {
                flowVersion = {
                    id: (0, shared_1.ntId)(),
                    displayName: request.displayName,
                    flowId: flowId,
                    trigger: {
                        type: shared_1.FlowTriggerType.EMPTY,
                        name: 'trigger',
                        settings: {},
                        valid: false,
                        displayName: 'Select Trigger',
                    },
                    schemaVersion: shared_1.LATEST_FLOW_SCHEMA_VERSION,
                    connectionIds: [],
                    agentIds: [],
                    valid: false,
                    state: shared_1.FlowVersionState.DRAFT,
                };
                return [2 /*return*/, (0, exports.flowVersionRepo)().save(flowVersion)];
            });
        });
    },
    removeConnectionsAndSampleDataFromFlowVersion: function (flowVersion, removeConnectionNames, removeSampleData) {
        return shared_1.flowStructureUtil.transferFlow(flowVersion, function (step) {
            var _a;
            var clonedStep = JSON.parse(JSON.stringify(step));
            if (removeConnectionNames) {
                clonedStep.settings.input = removeConnectionsFromInput(clonedStep.settings.input);
            }
            if (removeSampleData && !(0, shared_1.isNil)((_a = clonedStep === null || clonedStep === void 0 ? void 0 : clonedStep.settings) === null || _a === void 0 ? void 0 : _a.sampleData)) {
                clonedStep.settings.sampleData.sampleDataFileId = undefined;
                clonedStep.settings.sampleData.sampleDataInputFileId = undefined;
                clonedStep.settings.sampleData.lastTestDate = undefined;
            }
            return clonedStep;
        });
    },
}); };
exports.flowVersionService = flowVersionService;
function findOne(options, entityManager) {
    return __awaiter(this, void 0, void 0, function () {
        var flowVersion;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, (0, exports.flowVersionRepo)(entityManager).findOne(options)];
                case 1:
                    flowVersion = _a.sent();
                    if ((0, shared_1.isNil)(flowVersion)) {
                        return [2 /*return*/, null];
                    }
                    return [2 /*return*/, flow_version_migration_service_1.flowVersionMigrationService.migrate(flowVersion)];
            }
        });
    });
}
function applySingleOperation(projectId, flowVersion, operation, platformId, log) {
    return __awaiter(this, void 0, void 0, function () {
        var preparedOperation, updatedFlowVersion;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, (0, flow_version_side_effects_1.flowVersionSideEffects)(log).preApplyOperation({
                        projectId: projectId,
                        flowVersion: flowVersion,
                        operation: operation,
                    })];
                case 1:
                    _a.sent();
                    return [4 /*yield*/, (0, flow_version_validator_util_1.flowVersionValidationUtil)(log).prepareRequest({ platformId: platformId, request: operation })];
                case 2:
                    preparedOperation = _a.sent();
                    updatedFlowVersion = shared_1.flowOperations.apply(flowVersion, preparedOperation);
                    return [2 /*return*/, updatedFlowVersion];
            }
        });
    });
}
function removeConnectionsFromInput(obj) {
    if ((0, shared_1.isNil)(obj)) {
        return obj;
    }
    var replacedObj = {};
    for (var _i = 0, _a = Object.entries(obj); _i < _a.length; _i++) {
        var _b = _a[_i], key = _b[0], value = _b[1];
        if (Array.isArray(value)) {
            replacedObj[key] = value;
        }
        else if (typeof value === 'object' && value !== null) {
            replacedObj[key] = removeConnectionsFromInput(value);
        }
        else if (typeof value === 'string') {
            var replacedValue = value.replace(/\{{connections\.[^}]*}}/g, '');
            replacedObj[key] = replacedValue === '' ? undefined : replacedValue;
        }
        else {
            replacedObj[key] = value;
        }
    }
    return replacedObj;
}
