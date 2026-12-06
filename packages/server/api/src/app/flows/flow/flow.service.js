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
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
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
exports.flowService = void 0;
var server_shared_1 = require("@neotrix/server-shared");
var shared_1 = require("@neotrix/shared");
var dayjs_1 = __importDefault(require("dayjs"));
var typeorm_1 = require("typeorm");
var transaction_1 = require("../../core/db/transaction");
var build_paginator_1 = require("../../helper/pagination/build-paginator");
var pagination_utils_1 = require("../../helper/pagination/pagination-utils");
var paginator_1 = __importStar(require("../../helper/pagination/paginator"));
var common_1 = require("../../helper/system-jobs/common");
var system_job_1 = require("../../helper/system-jobs/system-job");
var telemetry_utils_1 = require("../../helper/telemetry.utils");
var project_service_1 = require("../../project/project-service");
var trigger_source_service_1 = require("../../trigger/trigger-source/trigger-source-service");
var flow_version_migration_service_1 = require("../flow-version/flow-version-migration.service");
var flow_version_service_1 = require("../flow-version/flow-version.service");
var folder_service_1 = require("../folder/folder.service");
var flow_execution_cache_1 = require("./flow-execution-cache");
var flow_entity_1 = require("./flow.entity");
var flow_repo_1 = require("./flow.repo");
var flowService = function (log) { return ({
    create: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var folderId, newFlow, savedFlow, savedFlowVersion;
            var projectId = _b.projectId, request = _b.request, externalId = _b.externalId;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, getFolderIdFromRequest({ projectId: projectId, folderId: request.folderId, folderName: request.folderName, log: log })];
                    case 1:
                        folderId = _c.sent();
                        newFlow = {
                            id: (0, shared_1.ntId)(),
                            projectId: projectId,
                            folderId: folderId,
                            status: shared_1.FlowStatus.DISABLED,
                            publishedVersionId: null,
                            externalId: externalId !== null && externalId !== void 0 ? externalId : (0, shared_1.ntId)(),
                            metadata: request.metadata,
                            operationStatus: shared_1.FlowOperationStatus.NONE,
                        };
                        return [4 /*yield*/, (0, flow_repo_1.flowRepo)().save(newFlow)];
                    case 2:
                        savedFlow = _c.sent();
                        return [4 /*yield*/, (0, flow_version_service_1.flowVersionService)(log).createEmptyVersion(savedFlow.id, {
                                displayName: request.displayName,
                            })];
                    case 3:
                        savedFlowVersion = _c.sent();
                        (0, telemetry_utils_1.telemetry)(log).trackProject(savedFlow.projectId, {
                            name: shared_1.TelemetryEventName.CREATED_FLOW,
                            payload: {
                                flowId: savedFlow.id,
                            },
                        })
                            .catch(function (e) {
                            return log.error(e, '[FlowService#create] telemetry.trackProject');
                        });
                        return [2 /*return*/, __assign(__assign({}, savedFlow), { version: savedFlowVersion })];
                }
            });
        });
    },
    list: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var decodedCursor, paginator, queryBuilder, latestVersionSubquery, paginationResult, populatedFlows;
            var _this = this;
            var projectIds = _b.projectIds, platformId = _b.platformId, cursorRequest = _b.cursorRequest, _c = _b.limit, limit = _c === void 0 ? paginator_1.default.NO_LIMIT : _c, folderId = _b.folderId, status = _b.status, name = _b.name, connectionExternalIds = _b.connectionExternalIds, agentExternalIds = _b.agentExternalIds, externalIds = _b.externalIds, _d = _b.versionState, versionState = _d === void 0 ? shared_1.FlowVersionState.DRAFT : _d, _e = _b.includeTriggerSource, includeTriggerSource = _e === void 0 ? true : _e;
            return __generator(this, function (_f) {
                switch (_f.label) {
                    case 0:
                        decodedCursor = pagination_utils_1.paginationHelper.decodeCursor(cursorRequest);
                        paginator = (0, build_paginator_1.buildPaginator)({
                            entity: flow_entity_1.FlowEntity,
                            alias: 'ff',
                            query: {
                                limit: limit,
                                orderBy: [
                                    { field: 'status', order: paginator_1.Order.DESC },
                                    { field: 'updated', order: paginator_1.Order.DESC },
                                ],
                                afterCursor: decodedCursor.nextCursor,
                                beforeCursor: decodedCursor.previousCursor,
                            },
                        });
                        queryBuilder = (0, flow_repo_1.flowRepo)().createQueryBuilder('ff').where({ operationStatus: (0, typeorm_1.Not)(shared_1.FlowOperationStatus.DELETING) });
                        if (projectIds) {
                            queryBuilder.andWhere({ projectId: (0, typeorm_1.In)(projectIds) });
                        }
                        else {
                            queryBuilder
                                .innerJoin('project', 'project', 'project.id = ff."projectId"')
                                .andWhere('project."platformId" = :platformId', { platformId: platformId });
                        }
                        if (folderId !== undefined) {
                            queryBuilder.andWhere({ folderId: folderId === shared_1.UncategorizedFolderId ? (0, typeorm_1.IsNull)() : folderId });
                        }
                        if (status !== undefined) {
                            queryBuilder.andWhere({ status: (0, typeorm_1.In)(status) });
                        }
                        latestVersionSubquery = (0, flow_version_service_1.flowVersionRepo)()
                            .createQueryBuilder('fv_sub')
                            .select('fv_sub.id')
                            .where('fv_sub."flowId" = ff.id')
                            .orderBy('fv_sub.created', 'DESC')
                            .limit(1);
                        if (versionState === shared_1.FlowVersionState.DRAFT) {
                            queryBuilder.leftJoinAndMapOne('ff.version', 'flow_version', 'latest_version', "latest_version.\"flowId\" = ff.id AND latest_version.id = (".concat(latestVersionSubquery.getQuery(), ")"));
                        }
                        else {
                            queryBuilder.leftJoin('flow_version', 'latest_version', "latest_version.\"flowId\" = ff.id AND latest_version.id = (".concat(latestVersionSubquery.getQuery(), ")"));
                            queryBuilder.leftJoinAndMapOne('ff.version', 'flow_version', 'published_version', 'published_version.id = ff.publishedVersionId');
                        }
                        if (includeTriggerSource) {
                            queryBuilder.leftJoinAndMapOne('ff.triggerSource', 'trigger_source', 'ts', 'ts."flowId" = ff.id AND ts.deleted IS NULL');
                        }
                        if (name !== undefined) {
                            queryBuilder.andWhere('LOWER(latest_version."displayName") LIKE LOWER(:name)', { name: "%".concat(name, "%") });
                        }
                        if (externalIds !== undefined) {
                            queryBuilder.andWhere('ff."externalId" IN (:...externalIds)', { externalIds: externalIds });
                        }
                        if (connectionExternalIds !== undefined) {
                            queryBuilder.andWhere('latest_version."connectionIds" && :connectionExternalIds', { connectionExternalIds: connectionExternalIds });
                        }
                        if (agentExternalIds !== undefined) {
                            queryBuilder.andWhere('latest_version."agentIds" && :agentExternalIds', { agentExternalIds: agentExternalIds });
                        }
                        return [4 /*yield*/, paginator.paginate(queryBuilder)];
                    case 1:
                        paginationResult = _f.sent();
                        return [4 /*yield*/, Promise.all(paginationResult.data.map(function (flow) { return __awaiter(_this, void 0, void 0, function () {
                                var migratedVersion;
                                return __generator(this, function (_a) {
                                    switch (_a.label) {
                                        case 0:
                                            if ((0, shared_1.isNil)(flow.version)) {
                                                throw new shared_1.NeoTrixError({
                                                    code: shared_1.ErrorCode.ENTITY_NOT_FOUND,
                                                    params: {
                                                        entityType: 'FlowVersion',
                                                        message: "flowId=".concat(flow.id),
                                                    },
                                                });
                                            }
                                            return [4 /*yield*/, flow_version_migration_service_1.flowVersionMigrationService.migrate(flow.version)];
                                        case 1:
                                            migratedVersion = _a.sent();
                                            return [2 /*return*/, __assign(__assign({}, flow), { version: migratedVersion, triggerSource: includeTriggerSource && flow.triggerSource
                                                        ? {
                                                            schedule: flow.triggerSource.schedule,
                                                        }
                                                        : undefined })];
                                    }
                                });
                            }); }))];
                    case 2:
                        populatedFlows = _f.sent();
                        return [2 /*return*/, pagination_utils_1.paginationHelper.createPage(populatedFlows, paginationResult.cursor)];
                }
            });
        });
    },
    exists: function (id) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, (0, flow_repo_1.flowRepo)().existsBy({
                        id: id,
                    })];
            });
        });
    },
    getOneById: function (id) {
        return __awaiter(this, void 0, void 0, function () {
            var flow, projectExists;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, flow_repo_1.flowRepo)().findOneBy({
                            id: id,
                        })];
                    case 1:
                        flow = _a.sent();
                        if ((0, shared_1.isNil)(flow)) {
                            return [2 /*return*/, null];
                        }
                        return [4 /*yield*/, project_service_1.projectService.exists({
                                projectId: flow.projectId,
                            })];
                    case 2:
                        projectExists = _a.sent();
                        if (!projectExists) {
                            return [2 /*return*/, null];
                        }
                        return [2 /*return*/, flow];
                }
            });
        });
    },
    getOne: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var projectExists;
            var id = _b.id, projectId = _b.projectId, entityManager = _b.entityManager;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, project_service_1.projectService.exists({
                            projectId: projectId,
                        })];
                    case 1:
                        projectExists = _c.sent();
                        if (!projectExists) {
                            return [2 /*return*/, null];
                        }
                        return [2 /*return*/, (0, flow_repo_1.flowRepo)(entityManager).findOneBy({
                                id: id,
                                projectId: projectId,
                            })];
                }
            });
        });
    },
    getOneOrThrow: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var flow;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.getOne(params)];
                    case 1:
                        flow = _a.sent();
                        assertFlowIsNotNull(flow);
                        return [2 /*return*/, flow];
                }
            });
        });
    },
    getOnePopulated: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var flow, projectExists, flowVersion, triggerSource;
            var id = _b.id, projectId = _b.projectId, versionId = _b.versionId, _c = _b.removeConnectionsName, removeConnectionsName = _c === void 0 ? false : _c, _d = _b.removeSampleData, removeSampleData = _d === void 0 ? false : _d, entityManager = _b.entityManager;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0: return [4 /*yield*/, (0, flow_repo_1.flowRepo)(entityManager).findOne({
                            where: {
                                id: id,
                                projectId: projectId,
                            },
                        })];
                    case 1:
                        flow = _e.sent();
                        return [4 /*yield*/, project_service_1.projectService.exists({
                                projectId: projectId,
                            })];
                    case 2:
                        projectExists = _e.sent();
                        if ((0, shared_1.isNil)(flow) || !projectExists) {
                            return [2 /*return*/, null];
                        }
                        return [4 /*yield*/, (0, flow_version_service_1.flowVersionService)(log).getFlowVersionOrThrow({
                                flowId: id,
                                versionId: versionId,
                                removeConnectionsName: removeConnectionsName,
                                removeSampleData: removeSampleData,
                                entityManager: entityManager,
                            })];
                    case 3:
                        flowVersion = _e.sent();
                        return [4 /*yield*/, (0, trigger_source_service_1.triggerSourceService)(log).getByFlowId({
                                flowId: id,
                                projectId: projectId,
                                simulate: undefined,
                            })];
                    case 4:
                        triggerSource = _e.sent();
                        return [2 /*return*/, __assign(__assign({}, flow), { version: flowVersion, triggerSource: triggerSource ? {
                                    schedule: triggerSource.schedule,
                                } : undefined })];
                }
            });
        });
    },
    getOnePopulatedOrThrow: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var flow;
            var id = _b.id, projectId = _b.projectId, versionId = _b.versionId, _c = _b.removeConnectionsName, removeConnectionsName = _c === void 0 ? false : _c, _d = _b.removeSampleData, removeSampleData = _d === void 0 ? false : _d, entityManager = _b.entityManager;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0: return [4 /*yield*/, this.getOnePopulated({
                            id: id,
                            projectId: projectId,
                            versionId: versionId,
                            removeConnectionsName: removeConnectionsName,
                            removeSampleData: removeSampleData,
                            entityManager: entityManager,
                        })];
                    case 1:
                        flow = _e.sent();
                        assertFlowIsNotNull(flow);
                        return [2 /*return*/, flow];
                }
            });
        });
    },
    update: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var flow, _c, lastVersion, lastVersionWithArtifacts;
            var _d;
            var id = _b.id, userId = _b.userId, projectId = _b.projectId, platformId = _b.platformId, operation = _b.operation;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        if (!(operation.type === shared_1.FlowOperationType.LOCK_AND_PUBLISH || operation.type === shared_1.FlowOperationType.CHANGE_STATUS)) return [3 /*break*/, 2];
                        return [4 /*yield*/, this.getOneOrThrow({
                                id: id,
                                projectId: projectId,
                            })];
                    case 1:
                        flow = _e.sent();
                        if (flow.operationStatus !== shared_1.FlowOperationStatus.NONE) {
                            throw new shared_1.NeoTrixError({
                                code: shared_1.ErrorCode.FLOW_OPERATION_IN_PROGRESS,
                                params: {
                                    message: "Flow is busy with ".concat(flow.operationStatus.toLocaleLowerCase(), " operation. Please try again in a moment."),
                                },
                            });
                        }
                        _e.label = 2;
                    case 2:
                        _c = operation.type;
                        switch (_c) {
                            case shared_1.FlowOperationType.LOCK_AND_PUBLISH: return [3 /*break*/, 3];
                            case shared_1.FlowOperationType.CHANGE_STATUS: return [3 /*break*/, 7];
                            case shared_1.FlowOperationType.CHANGE_FOLDER: return [3 /*break*/, 10];
                            case shared_1.FlowOperationType.UPDATE_METADATA: return [3 /*break*/, 12];
                            case shared_1.FlowOperationType.UPDATE_MINUTES_SAVED: return [3 /*break*/, 14];
                        }
                        return [3 /*break*/, 16];
                    case 3: return [4 /*yield*/, this.updatedPublishedVersionId({
                            id: id,
                            userId: userId,
                            projectId: projectId,
                            platformId: platformId,
                        })];
                    case 4:
                        _e.sent();
                        return [4 /*yield*/, (0, flow_repo_1.flowRepo)().update(id, {
                                operationStatus: operation.request.status === shared_1.FlowStatus.ENABLED ? shared_1.FlowOperationStatus.ENABLING : shared_1.FlowOperationStatus.DISABLING,
                            })];
                    case 5:
                        _e.sent();
                        return [4 /*yield*/, this.addUpdateStatusJob({
                                id: id,
                                projectId: projectId,
                                newStatus: (_d = operation.request.status) !== null && _d !== void 0 ? _d : shared_1.FlowStatus.ENABLED,
                            })];
                    case 6:
                        _e.sent();
                        return [3 /*break*/, 23];
                    case 7: return [4 /*yield*/, (0, flow_repo_1.flowRepo)().update(id, {
                            operationStatus: operation.request.status === shared_1.FlowStatus.ENABLED ? shared_1.FlowOperationStatus.ENABLING : shared_1.FlowOperationStatus.DISABLING,
                        })];
                    case 8:
                        _e.sent();
                        return [4 /*yield*/, this.addUpdateStatusJob({
                                id: id,
                                projectId: projectId,
                                newStatus: operation.request.status,
                            })];
                    case 9:
                        _e.sent();
                        return [3 /*break*/, 23];
                    case 10: return [4 /*yield*/, (0, flow_repo_1.flowRepo)().update(id, {
                            folderId: operation.request.folderId,
                        })];
                    case 11:
                        _e.sent();
                        return [3 /*break*/, 23];
                    case 12: return [4 /*yield*/, this.updateMetadata({
                            id: id,
                            projectId: projectId,
                            metadata: operation.request.metadata,
                        })];
                    case 13:
                        _e.sent();
                        return [3 /*break*/, 23];
                    case 14: return [4 /*yield*/, (0, flow_repo_1.flowRepo)().update(id, {
                            timeSavedPerRun: operation.request.timeSavedPerRun,
                        })];
                    case 15:
                        _e.sent();
                        return [3 /*break*/, 23];
                    case 16: return [4 /*yield*/, (0, flow_version_service_1.flowVersionService)(log).getFlowVersionOrThrow({
                            flowId: id,
                            versionId: undefined,
                        })];
                    case 17:
                        lastVersion = _e.sent();
                        if (!(lastVersion.state === shared_1.FlowVersionState.LOCKED)) return [3 /*break*/, 21];
                        return [4 /*yield*/, (0, flow_version_service_1.flowVersionService)(log).getFlowVersionOrThrow({
                                flowId: id,
                                versionId: undefined,
                            })];
                    case 18:
                        lastVersionWithArtifacts = _e.sent();
                        return [4 /*yield*/, (0, flow_version_service_1.flowVersionService)(log).createEmptyVersion(id, {
                                displayName: lastVersionWithArtifacts.displayName,
                            })
                            // Duplicate the artifacts from the previous version, otherwise they will be deleted during update operation
                        ];
                    case 19:
                        lastVersion = _e.sent();
                        return [4 /*yield*/, (0, flow_version_service_1.flowVersionService)(log).applyOperation({
                                userId: userId,
                                projectId: projectId,
                                platformId: platformId,
                                flowVersion: lastVersion,
                                userOperation: {
                                    type: shared_1.FlowOperationType.IMPORT_FLOW,
                                    request: lastVersionWithArtifacts,
                                },
                            })];
                    case 20:
                        // Duplicate the artifacts from the previous version, otherwise they will be deleted during update operation
                        lastVersion = _e.sent();
                        _e.label = 21;
                    case 21: return [4 /*yield*/, (0, flow_version_service_1.flowVersionService)(log).applyOperation({
                            userId: userId,
                            projectId: projectId,
                            platformId: platformId,
                            flowVersion: lastVersion,
                            userOperation: operation,
                        })];
                    case 22:
                        _e.sent();
                        _e.label = 23;
                    case 23: return [2 /*return*/, this.getOnePopulatedOrThrow({
                            id: id,
                            projectId: projectId,
                        })];
                }
            });
        });
    },
    updatedPublishedVersionId: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var flowToUpdate, flowVersionToPublish;
            var _this = this;
            var id = _b.id, userId = _b.userId, projectId = _b.projectId, platformId = _b.platformId;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, this.getOneOrThrow({ id: id, projectId: projectId })];
                    case 1:
                        flowToUpdate = _c.sent();
                        return [4 /*yield*/, (0, flow_version_service_1.flowVersionService)(log).getFlowVersionOrThrow({
                                flowId: id,
                                versionId: undefined,
                            })];
                    case 2:
                        flowVersionToPublish = _c.sent();
                        if (!(flowToUpdate.status === shared_1.FlowStatus.ENABLED && !(0, shared_1.isNil)(flowToUpdate.publishedVersionId))) return [3 /*break*/, 4];
                        return [4 /*yield*/, (0, trigger_source_service_1.triggerSourceService)(log).disable({
                                flowId: flowToUpdate.id,
                                projectId: flowToUpdate.projectId,
                                simulate: false,
                                ignoreError: false,
                            })];
                    case 3:
                        _c.sent();
                        _c.label = 4;
                    case 4: return [2 /*return*/, (0, transaction_1.transaction)(function (entityManager) { return __awaiter(_this, void 0, void 0, function () {
                            var lockedFlowVersion, updatedFlow;
                            return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0: return [4 /*yield*/, lockFlowVersionIfNotLocked({
                                            flowVersion: flowVersionToPublish,
                                            userId: userId,
                                            projectId: projectId,
                                            platformId: platformId,
                                            entityManager: entityManager,
                                            log: log,
                                        })];
                                    case 1:
                                        lockedFlowVersion = _a.sent();
                                        flowToUpdate.publishedVersionId = lockedFlowVersion.id;
                                        flowToUpdate.status = shared_1.FlowStatus.DISABLED;
                                        return [4 /*yield*/, (0, flow_repo_1.flowRepo)(entityManager).save(flowToUpdate)];
                                    case 2:
                                        updatedFlow = _a.sent();
                                        return [4 /*yield*/, (0, flow_execution_cache_1.flowExecutionCache)(log).invalidate(updatedFlow.id)];
                                    case 3:
                                        _a.sent();
                                        return [2 /*return*/, __assign(__assign({}, updatedFlow), { version: lockedFlowVersion })];
                                }
                            });
                        }); })];
                }
            });
        });
    },
    delete: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var flow;
            var id = _b.id, projectId = _b.projectId;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, this.getOneOrThrow({
                            id: id,
                            projectId: projectId,
                        })];
                    case 1:
                        flow = _c.sent();
                        if (flow.operationStatus !== shared_1.FlowOperationStatus.NONE) {
                            throw new shared_1.NeoTrixError({
                                code: shared_1.ErrorCode.FLOW_OPERATION_IN_PROGRESS,
                                params: {
                                    message: "Flow ".concat(id, " is already being ").concat(flow.operationStatus),
                                },
                            });
                        }
                        return [4 /*yield*/, this.addDeleteJob(flow)];
                    case 2:
                        _c.sent();
                        return [4 /*yield*/, (0, flow_repo_1.flowRepo)().update(id, {
                                operationStatus: shared_1.FlowOperationStatus.DELETING,
                            })];
                    case 3:
                        _c.sent();
                        return [2 /*return*/];
                }
            });
        });
    },
    getAllEnabled: function () {
        return __awaiter(this, void 0, void 0, function () {
            var flows;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, flow_repo_1.flowRepo)().findBy({
                            status: shared_1.FlowStatus.ENABLED,
                        })];
                    case 1:
                        flows = _a.sent();
                        return [2 /*return*/, Promise.all(flows.map(function (flow) { return __awaiter(_this, void 0, void 0, function () {
                                var _a;
                                return __generator(this, function (_b) {
                                    return [2 /*return*/, this.getOnePopulatedOrThrow({
                                            id: flow.id,
                                            projectId: flow.projectId,
                                            versionId: (_a = flow.publishedVersionId) !== null && _a !== void 0 ? _a : undefined,
                                        })];
                                });
                            }); }))];
                }
            });
        });
    },
    deleteAllByPlatformId: function (platformId) {
        return __awaiter(this, void 0, void 0, function () {
            var projectIds, flows;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, project_service_1.projectService.getProjectIdsByPlatform(platformId)];
                    case 1:
                        projectIds = _a.sent();
                        return [4 /*yield*/, (0, flow_repo_1.flowRepo)().findBy({
                                projectId: (0, typeorm_1.In)(projectIds),
                            })];
                    case 2:
                        flows = _a.sent();
                        return [4 /*yield*/, Promise.all(flows.map(function (flow) { return _this.delete({ id: flow.id, projectId: flow.projectId }); }))];
                    case 3:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    },
    getTemplate: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var flow, template;
            var flowId = _b.flowId, versionId = _b.versionId, projectId = _b.projectId;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, this.getOnePopulatedOrThrow({
                            id: flowId,
                            projectId: projectId,
                            versionId: versionId,
                            removeConnectionsName: true,
                            removeSampleData: true,
                        })];
                    case 1:
                        flow = _c.sent();
                        template = {
                            name: flow.version.displayName,
                            summary: '',
                            description: '',
                            pieces: Array.from(new Set(shared_1.flowPieceUtil.getUsedPieces(flow.version.trigger))),
                            flows: [flow.version],
                            tags: [],
                            blogUrl: '',
                            metadata: null,
                            author: '',
                            categories: [],
                            type: shared_1.TemplateType.SHARED,
                            status: shared_1.TemplateStatus.PUBLISHED,
                        };
                        return [2 /*return*/, template];
                }
            });
        });
    },
    count: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var projectId = _b.projectId, folderId = _b.folderId, status = _b.status;
            return __generator(this, function (_c) {
                if (folderId === undefined) {
                    return [2 /*return*/, (0, flow_repo_1.flowRepo)().countBy({ projectId: projectId, status: status })];
                }
                return [2 /*return*/, (0, flow_repo_1.flowRepo)().countBy({
                        folderId: folderId !== shared_1.UncategorizedFolderId ? folderId : (0, typeorm_1.IsNull)(),
                        projectId: projectId,
                        status: status,
                    })];
            });
        });
    },
    existsByProjectAndStatus: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var projectId, status, entityManager;
            return __generator(this, function (_a) {
                projectId = params.projectId, status = params.status, entityManager = params.entityManager;
                return [2 /*return*/, (0, flow_repo_1.flowRepo)(entityManager).existsBy({
                        projectId: projectId,
                        status: status,
                    })];
            });
        });
    },
    updateMetadata: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var flowToUpdate;
            var id = _b.id, projectId = _b.projectId, metadata = _b.metadata;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, this.getOneOrThrow({
                            id: id,
                            projectId: projectId,
                        })];
                    case 1:
                        flowToUpdate = _c.sent();
                        flowToUpdate.metadata = metadata;
                        return [4 /*yield*/, (0, flow_repo_1.flowRepo)().save(flowToUpdate)];
                    case 2:
                        _c.sent();
                        return [2 /*return*/, this.getOnePopulatedOrThrow({
                                id: id,
                                projectId: projectId,
                            })];
                }
            });
        });
    },
    updateLastModified: function (flowId, projectId) {
        return __awaiter(this, void 0, void 0, function () {
            var flow;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.getOneOrThrow({
                            id: flowId,
                            projectId: projectId,
                        })];
                    case 1:
                        flow = _a.sent();
                        flow.updated = (0, dayjs_1.default)().toISOString();
                        return [4 /*yield*/, (0, flow_repo_1.flowRepo)().save(flow)];
                    case 2:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    },
    addDeleteJob: function (flow) { return __awaiter(void 0, void 0, void 0, function () {
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, (0, system_job_1.systemJobsSchedule)(log).upsertJob({
                        job: {
                            name: common_1.SystemJobName.DELETE_FLOW,
                            data: {
                                flow: flow,
                                preDeleteDone: false,
                                dbDeleteDone: false,
                            },
                            jobId: "delete-flow-".concat(flow.id),
                        },
                        schedule: {
                            type: 'one-time',
                            date: (0, server_shared_1.apDayjs)(),
                        },
                        customConfig: {
                            backoff: {
                                type: 'exponential',
                                delay: (0, server_shared_1.apDayjsDuration)(5, 'second').asMilliseconds(),
                            },
                        },
                    })];
                case 1:
                    _a.sent();
                    return [2 /*return*/];
            }
        });
    }); },
    addUpdateStatusJob: function (data) { return __awaiter(void 0, void 0, void 0, function () {
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, (0, system_job_1.systemJobsSchedule)(log).upsertJob({
                        job: {
                            name: common_1.SystemJobName.UPDATE_FLOW_STATUS,
                            data: __assign(__assign({}, data), { preUpdateDone: false }),
                            jobId: "update-flow-status-".concat(data.id),
                        },
                        schedule: {
                            type: 'one-time',
                            date: (0, server_shared_1.apDayjs)(),
                        },
                        customConfig: {
                            backoff: {
                                type: 'exponential',
                                delay: (0, server_shared_1.apDayjsDuration)(5, 'second').asMilliseconds(),
                            },
                        },
                    })];
                case 1:
                    _a.sent();
                    return [2 /*return*/];
            }
        });
    }); },
}); };
exports.flowService = flowService;
var lockFlowVersionIfNotLocked = function (_a) { return __awaiter(void 0, [_a], void 0, function (_b) {
    var flowVersion = _b.flowVersion, userId = _b.userId, projectId = _b.projectId, platformId = _b.platformId, entityManager = _b.entityManager, log = _b.log;
    return __generator(this, function (_c) {
        if (flowVersion.state === shared_1.FlowVersionState.LOCKED) {
            return [2 /*return*/, flowVersion];
        }
        return [2 /*return*/, (0, flow_version_service_1.flowVersionService)(log).applyOperation({
                userId: userId,
                projectId: projectId,
                platformId: platformId,
                flowVersion: flowVersion,
                userOperation: {
                    type: shared_1.FlowOperationType.LOCK_FLOW,
                    request: {
                        flowId: flowVersion.flowId,
                    },
                },
                entityManager: entityManager,
            })];
    });
}); };
var getFolderIdFromRequest = function (_a) { return __awaiter(void 0, [_a], void 0, function (_b) {
    var projectId = _b.projectId, folderId = _b.folderId, folderName = _b.folderName, log = _b.log;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0:
                if (folderId) {
                    return [2 /*return*/, folderId];
                }
                if (!folderName) return [3 /*break*/, 2];
                return [4 /*yield*/, (0, folder_service_1.flowFolderService)(log).upsert({
                        projectId: projectId,
                        request: {
                            projectId: projectId,
                            displayName: folderName,
                        },
                    })];
            case 1: return [2 /*return*/, (_c.sent()).id];
            case 2: return [2 /*return*/, null];
        }
    });
}); };
var assertFlowIsNotNull = function (flow) {
    if ((0, shared_1.isNil)(flow)) {
        throw new shared_1.NeoTrixError({
            code: shared_1.ErrorCode.ENTITY_NOT_FOUND,
            params: {},
        });
    }
};
