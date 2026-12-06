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
exports.appConnectionService = exports.appConnectionsRepo = void 0;
var server_shared_1 = require("@neotrix/server-shared");
var shared_1 = require("@neotrix/shared");
var dayjs_1 = __importDefault(require("dayjs"));
var semver_1 = __importDefault(require("semver"));
var typeorm_1 = require("typeorm");
var repo_factory_1 = require("../../core/db/repo-factory");
var project_member_service_1 = require("../../ee/projects/project-members/project-member.service");
var flow_service_1 = require("../../flows/flow/flow.service");
var encryption_1 = require("../../helper/encryption");
var build_paginator_1 = require("../../helper/pagination/build-paginator");
var pagination_utils_1 = require("../../helper/pagination/pagination-utils");
var system_1 = require("../../helper/system/system");
var piece_metadata_service_1 = require("../../pieces/metadata/piece-metadata-service");
var project_service_1 = require("../../project/project-service");
var user_service_1 = require("../../user/user-service");
var user_interaction_watcher_1 = require("../../workers/user-interaction-watcher");
var app_connection_entity_1 = require("../app-connection.entity");
var app_connection_handler_1 = require("./app-connection.handler");
var oauth2_1 = require("./oauth2");
var oauth2_util_1 = require("./oauth2/oauth2-util");
exports.appConnectionsRepo = (0, repo_factory_1.repoFactory)(app_connection_entity_1.AppConnectionEntity);
var appConnectionService = function (log) { return ({
    upsert: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var projectIds, externalId, value, displayName, pieceName, ownerId, platformId, scope, type, status, metadata, pieceVersion, _a, validatedConnectionValue, encryptedConnectionValue, existingConnection, newId, connection, updatedConnection;
            var _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        projectIds = params.projectIds, externalId = params.externalId, value = params.value, displayName = params.displayName, pieceName = params.pieceName, ownerId = params.ownerId, platformId = params.platformId, scope = params.scope, type = params.type, status = params.status, metadata = params.metadata;
                        if (!((_b = params.pieceVersion) !== null && _b !== void 0)) return [3 /*break*/, 1];
                        _a = _b;
                        return [3 /*break*/, 3];
                    case 1: return [4 /*yield*/, (0, piece_metadata_service_1.pieceMetadataService)(log).getOrThrow({
                            name: pieceName,
                            platformId: platformId,
                        })];
                    case 2:
                        _a = (_d.sent()).version;
                        _d.label = 3;
                    case 3:
                        pieceVersion = _a;
                        validatePieceVersion(pieceVersion);
                        return [4 /*yield*/, assertProjectIds(projectIds, platformId)];
                    case 4:
                        _d.sent();
                        return [4 /*yield*/, validateConnectionValue({
                                value: value,
                                pieceName: pieceName,
                                projectId: projectIds[0],
                                platformId: platformId,
                            }, log)];
                    case 5:
                        validatedConnectionValue = _d.sent();
                        return [4 /*yield*/, encryption_1.encryptUtils.encryptObject(__assign(__assign({}, validatedConnectionValue), value))];
                    case 6:
                        encryptedConnectionValue = _d.sent();
                        return [4 /*yield*/, (0, exports.appConnectionsRepo)().findOneBy(__assign({ externalId: externalId, scope: scope, platformId: platformId }, (projectIds ? { projectIds: (0, typeorm_1.ArrayContains)(projectIds) } : {})))];
                    case 7:
                        existingConnection = _d.sent();
                        newId = (_c = existingConnection === null || existingConnection === void 0 ? void 0 : existingConnection.id) !== null && _c !== void 0 ? _c : (0, shared_1.ntId)();
                        connection = __assign(__assign(__assign(__assign({ displayName: displayName }, (0, shared_1.spreadIfDefined)('ownerId', ownerId)), { status: status !== null && status !== void 0 ? status : shared_1.AppConnectionStatus.ACTIVE, value: encryptedConnectionValue, externalId: externalId, pieceName: pieceName, type: type, id: newId, scope: scope, projectIds: projectIds, platformId: platformId }), (0, shared_1.spreadIfDefined)('metadata', metadata)), { pieceVersion: pieceVersion });
                        return [4 /*yield*/, (0, exports.appConnectionsRepo)().upsert(connection, ['id'])];
                    case 8:
                        _d.sent();
                        return [4 /*yield*/, (0, exports.appConnectionsRepo)().findOneByOrFail(__assign(__assign({ id: newId, platformId: platformId }, (projectIds ? { projectIds: (0, typeorm_1.ArrayContains)(projectIds) } : {})), { scope: scope }))];
                    case 9:
                        updatedConnection = _d.sent();
                        return [2 /*return*/, this.removeSensitiveData(updatedConnection)];
                }
            });
        });
    },
    update: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var projectIds, id, request, scope, platformId, filter, updatedConnection;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        projectIds = params.projectIds, id = params.id, request = params.request, scope = params.scope, platformId = params.platformId;
                        if (!!(0, shared_1.isNil)(request.projectIds)) return [3 /*break*/, 2];
                        return [4 /*yield*/, assertProjectIds(request.projectIds, platformId)];
                    case 1:
                        _a.sent();
                        _a.label = 2;
                    case 2:
                        filter = __assign({ id: id, scope: scope, platformId: platformId }, (projectIds ? { projectIds: (0, typeorm_1.ArrayContains)(projectIds) } : {}));
                        return [4 /*yield*/, (0, exports.appConnectionsRepo)().update(filter, __assign(__assign({ displayName: request.displayName }, (0, shared_1.spreadIfDefined)('projectIds', request.projectIds)), (0, shared_1.spreadIfDefined)('metadata', request.metadata)))];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, (0, exports.appConnectionsRepo)().findOneByOrFail(filter)];
                    case 4:
                        updatedConnection = _a.sent();
                        return [2 /*return*/, this.removeSensitiveData(updatedConnection)];
                }
            });
        });
    },
    getOne: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var encryptedAppConnection, connection, owner, _c;
            var projectId = _b.projectId, platformId = _b.platformId, externalId = _b.externalId;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0: return [4 /*yield*/, (0, exports.appConnectionsRepo)().findOne({
                            where: {
                                projectIds: (0, typeorm_1.ArrayContains)([projectId]),
                                externalId: externalId,
                                platformId: platformId,
                            },
                        })];
                    case 1:
                        encryptedAppConnection = _d.sent();
                        if ((0, shared_1.isNil)(encryptedAppConnection)) {
                            return [2 /*return*/, null];
                        }
                        return [4 /*yield*/, this.decryptAndRefreshConnection(encryptedAppConnection, projectId, log)];
                    case 2:
                        connection = _d.sent();
                        if ((0, shared_1.isNil)(connection)) {
                            return [2 /*return*/, null];
                        }
                        if (!(0, shared_1.isNil)(connection.ownerId)) return [3 /*break*/, 3];
                        _c = null;
                        return [3 /*break*/, 5];
                    case 3: return [4 /*yield*/, user_service_1.userService.getMetaInformation({
                            id: connection.ownerId,
                        })];
                    case 4:
                        _c = _d.sent();
                        _d.label = 5;
                    case 5:
                        owner = _c;
                        return [2 /*return*/, __assign(__assign({}, connection), { owner: owner })];
                }
            });
        });
    },
    getOneOrThrowWithoutValue: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var connectionById;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, exports.appConnectionsRepo)().findOneBy(__assign({ id: params.id, platformId: params.platformId }, (params.projectId ? { projectIds: (0, typeorm_1.ArrayContains)([params.projectId]) } : {})))];
                    case 1:
                        connectionById = _a.sent();
                        if ((0, shared_1.isNil)(connectionById)) {
                            throw new shared_1.NeoTrixError({
                                code: shared_1.ErrorCode.ENTITY_NOT_FOUND,
                                params: {
                                    entityType: 'AppConnection',
                                    entityId: params.id,
                                },
                            });
                        }
                        return [2 /*return*/, this.removeSensitiveData(connectionById)];
                }
            });
        });
    },
    getManyConnectionStates: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var connections;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, exports.appConnectionsRepo)().find({
                            where: {
                                projectIds: (0, typeorm_1.ArrayContains)([params.projectId]),
                            },
                        })];
                    case 1:
                        connections = _a.sent();
                        return [2 /*return*/, connections.map(function (connection) { return ({
                                externalId: connection.externalId,
                                pieceName: connection.pieceName,
                                displayName: connection.displayName,
                            }); })];
                }
            });
        });
    },
    replace: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var sourceAppConnectionId, targetAppConnectionId, projectId, platformId, userId, sourceAppConnection, targetAppConnection, flows;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        sourceAppConnectionId = params.sourceAppConnectionId, targetAppConnectionId = params.targetAppConnectionId, projectId = params.projectId, platformId = params.platformId, userId = params.userId;
                        return [4 /*yield*/, this.getOneOrThrowWithoutValue({
                                id: sourceAppConnectionId,
                                projectId: projectId,
                                platformId: platformId,
                            })];
                    case 1:
                        sourceAppConnection = _a.sent();
                        return [4 /*yield*/, this.getOneOrThrowWithoutValue({
                                id: targetAppConnectionId,
                                projectId: projectId,
                                platformId: platformId,
                            })];
                    case 2:
                        targetAppConnection = _a.sent();
                        if (sourceAppConnection.pieceName !== targetAppConnection.pieceName) {
                            throw new shared_1.NeoTrixError({
                                code: shared_1.ErrorCode.VALIDATION,
                                params: {
                                    message: 'Connections must be from the same app',
                                },
                            });
                        }
                        return [4 /*yield*/, (0, flow_service_1.flowService)(log).list({
                                projectIds: [projectId],
                                cursorRequest: null,
                                limit: 1000,
                                folderId: undefined,
                                name: undefined,
                                status: undefined,
                                connectionExternalIds: [sourceAppConnection.externalId],
                            })];
                    case 3:
                        flows = _a.sent();
                        return [4 /*yield*/, (0, app_connection_handler_1.appConnectionHandler)(log).updateFlowsWithAppConnection(flows.data, {
                                appConnection: sourceAppConnection,
                                newAppConnection: targetAppConnection,
                                userId: userId,
                            })];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, this.delete({
                                id: sourceAppConnection.id,
                                platformId: platformId,
                                scope: sourceAppConnection.scope,
                                projectId: projectId,
                            })];
                    case 5:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    },
    delete: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, exports.appConnectionsRepo)().delete(__assign({ id: params.id, platformId: params.platformId, scope: params.scope }, (params.projectId ? { projectIds: (0, typeorm_1.ArrayContains)([params.projectId]) } : {})))];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    },
    list: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var decodedCursor, paginator, querySelector, queryBuilder, _c, data, cursor, flowIdsByExternalId, promises, refreshConnections;
            var _this = this;
            var projectId = _b.projectId, pieceName = _b.pieceName, cursorRequest = _b.cursorRequest, displayName = _b.displayName, status = _b.status, limit = _b.limit, scope = _b.scope, platformId = _b.platformId, externalIds = _b.externalIds;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        decodedCursor = pagination_utils_1.paginationHelper.decodeCursor(cursorRequest);
                        paginator = (0, build_paginator_1.buildPaginator)({
                            entity: app_connection_entity_1.AppConnectionEntity,
                            query: {
                                limit: limit,
                                order: 'ASC',
                                afterCursor: decodedCursor.nextCursor,
                                beforeCursor: decodedCursor.previousCursor,
                            },
                        });
                        querySelector = __assign(__assign(__assign({}, (projectId ? { projectIds: (0, typeorm_1.ArrayContains)([projectId]) } : {})), (0, shared_1.spreadIfDefined)('scope', scope)), { platformId: platformId });
                        if (!(0, shared_1.isNil)(pieceName)) {
                            querySelector.pieceName = (0, typeorm_1.Equal)(pieceName);
                        }
                        if (!(0, shared_1.isNil)(displayName)) {
                            querySelector.displayName = (0, typeorm_1.ILike)("%".concat(displayName, "%"));
                        }
                        if (!(0, shared_1.isNil)(status)) {
                            querySelector.status = (0, typeorm_1.In)(status);
                        }
                        if (!(0, shared_1.isNil)(externalIds)) {
                            querySelector.externalId = (0, typeorm_1.In)(externalIds);
                        }
                        queryBuilder = (0, exports.appConnectionsRepo)()
                            .createQueryBuilder('app_connection')
                            .leftJoinAndSelect('app_connection.owner', 'owner')
                            .leftJoinAndSelect('owner.identity', 'owner_identity')
                            .where(querySelector);
                        return [4 /*yield*/, paginator.paginate(queryBuilder)];
                    case 1:
                        _c = _d.sent(), data = _c.data, cursor = _c.cursor;
                        return [4 /*yield*/, fetchFlowIdsForConnections(log, data)];
                    case 2:
                        flowIdsByExternalId = _d.sent();
                        promises = data.map(function (encryptedConnection) { return __awaiter(_this, void 0, void 0, function () {
                            var apConnection, owner, flowIds;
                            var _a;
                            return __generator(this, function (_b) {
                                switch (_b.label) {
                                    case 0: return [4 /*yield*/, (0, app_connection_handler_1.appConnectionHandler)(log).decryptConnection(encryptedConnection)];
                                    case 1:
                                        apConnection = _b.sent();
                                        owner = mapToUserWithMetaInformation(encryptedConnection.owner);
                                        flowIds = (_a = flowIdsByExternalId.get(apConnection.externalId)) !== null && _a !== void 0 ? _a : [];
                                        return [2 /*return*/, __assign(__assign({}, apConnection), { owner: owner, flowIds: flowIds })];
                                }
                            });
                        }); });
                        return [4 /*yield*/, Promise.all(promises)];
                    case 3:
                        refreshConnections = _d.sent();
                        return [2 /*return*/, pagination_utils_1.paginationHelper.createPage(refreshConnections, cursor)];
                }
            });
        });
    },
    removeSensitiveData: function (appConnection) {
        var _ = appConnection.value, appConnectionWithoutSensitiveData = __rest(appConnection, ["value"]);
        return appConnectionWithoutSensitiveData;
    },
    decryptAndRefreshConnection: function (encryptedAppConnection, projectId, log) {
        return __awaiter(this, void 0, void 0, function () {
            var appConnection, refreshedConnection;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, app_connection_handler_1.appConnectionHandler)(log).decryptConnection(encryptedAppConnection)];
                    case 1:
                        appConnection = _a.sent();
                        if (!(0, app_connection_handler_1.appConnectionHandler)(log).needRefresh(appConnection, log)) {
                            return [2 /*return*/, (0, oauth2_util_1.oauth2Util)(log).removeRefreshTokenAndClientSecret(appConnection)];
                        }
                        return [4 /*yield*/, (0, app_connection_handler_1.appConnectionHandler)(log).lockAndRefreshConnection({ projectId: projectId, externalId: appConnection.externalId, log: log })];
                    case 2:
                        refreshedConnection = _a.sent();
                        if ((0, shared_1.isNil)(refreshedConnection)) {
                            return [2 /*return*/, null];
                        }
                        return [2 /*return*/, (0, oauth2_util_1.oauth2Util)(log).removeRefreshTokenAndClientSecret(refreshedConnection)];
                }
            });
        });
    },
    deleteAllProjectConnections: function (projectId) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, exports.appConnectionsRepo)().delete({
                            scope: shared_1.AppConnectionScope.PROJECT,
                            projectIds: (0, typeorm_1.ArrayContains)([projectId]),
                        })];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    },
    verify: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var encryptedAppConnection, appConnection, failedConnection, e_1, isUserError, newStatus, updatedConnection;
            var id = _b.id, projectId = _b.projectId, platformId = _b.platformId;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, (0, exports.appConnectionsRepo)().findOneByOrFail({
                            id: id,
                            platformId: platformId,
                            projectIds: (0, typeorm_1.ArrayContains)([projectId]),
                        })];
                    case 1:
                        encryptedAppConnection = _c.sent();
                        return [4 /*yield*/, this.decryptAndRefreshConnection(encryptedAppConnection, projectId, log)];
                    case 2:
                        appConnection = _c.sent();
                        if (!(0, shared_1.isNil)(appConnection)) return [3 /*break*/, 4];
                        return [4 /*yield*/, (0, exports.appConnectionsRepo)().findOneByOrFail({ id: id, platformId: platformId })];
                    case 3:
                        failedConnection = _c.sent();
                        return [2 /*return*/, this.removeSensitiveData(failedConnection)];
                    case 4:
                        _c.trys.push([4, 7, , 9]);
                        return [4 /*yield*/, engineValidateAuth({
                                pieceName: appConnection.pieceName,
                                projectId: projectId,
                                platformId: platformId,
                                auth: appConnection.value,
                            }, log)];
                    case 5:
                        _c.sent();
                        return [4 /*yield*/, (0, exports.appConnectionsRepo)().update(id, {
                                status: shared_1.AppConnectionStatus.ACTIVE,
                                updated: (0, dayjs_1.default)().toISOString(),
                            })];
                    case 6:
                        _c.sent();
                        return [3 /*break*/, 9];
                    case 7:
                        e_1 = _c.sent();
                        log.error(e_1, '[AppConnectionService#verify] validation failed');
                        isUserError = (0, oauth2_util_1.oauth2Util)(log).isUserError(e_1);
                        newStatus = isUserError ? shared_1.AppConnectionStatus.ERROR : appConnection.status;
                        return [4 /*yield*/, (0, exports.appConnectionsRepo)().update(id, {
                                status: newStatus,
                                updated: (0, dayjs_1.default)().toISOString(),
                            })];
                    case 8:
                        _c.sent();
                        return [3 /*break*/, 9];
                    case 9: return [4 /*yield*/, (0, exports.appConnectionsRepo)().findOneByOrFail({ id: id, platformId: platformId })];
                    case 10:
                        updatedConnection = _c.sent();
                        return [2 /*return*/, this.removeSensitiveData(updatedConnection)];
                }
            });
        });
    },
    getOwners: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var platformAdmins, edition, projectMembers, projectMembersDetails;
            var projectId = _b.projectId, platformId = _b.platformId;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, user_service_1.userService.getByPlatformRole(platformId, shared_1.PlatformRole.ADMIN)];
                    case 1:
                        platformAdmins = (_c.sent()).map(function (user) { return ({
                            firstName: user.identity.firstName,
                            lastName: user.identity.lastName,
                            email: user.identity.email,
                        }); });
                        edition = system_1.system.getOrThrow(server_shared_1.AppSystemProp.EDITION);
                        if (edition === shared_1.NtEdition.COMMUNITY) {
                            return [2 /*return*/, platformAdmins];
                        }
                        return [4 /*yield*/, (0, project_member_service_1.projectMemberService)(log).list({
                                platformId: platformId,
                                projectId: projectId,
                                cursorRequest: null,
                                limit: 1000,
                                projectRoleId: undefined,
                            })];
                    case 2:
                        projectMembers = _c.sent();
                        projectMembersDetails = projectMembers.data.map(function (pm) { return ({
                            firstName: pm.user.firstName,
                            lastName: pm.user.lastName,
                            email: pm.user.email,
                        }); });
                        return [2 /*return*/, __spreadArray(__spreadArray([], platformAdmins, true), projectMembersDetails, true)];
                }
            });
        });
    },
}); };
exports.appConnectionService = appConnectionService;
function assertProjectIds(projectIds, platformId) {
    return __awaiter(this, void 0, void 0, function () {
        var filteredProjects;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, (0, project_service_1.projectRepo)().countBy({
                        id: (0, typeorm_1.In)(projectIds),
                        platformId: platformId,
                    })];
                case 1:
                    filteredProjects = _a.sent();
                    if (filteredProjects !== projectIds.length) {
                        throw new shared_1.NeoTrixError({
                            code: shared_1.ErrorCode.ENTITY_NOT_FOUND,
                            params: {
                                entityType: 'Project',
                            },
                        });
                    }
                    return [2 /*return*/];
            }
        });
    });
}
var validateConnectionValue = function (params, log) { return __awaiter(void 0, void 0, void 0, function () {
    var value, pieceName, projectId, platformId, _a, tokenUrl, tokenUrl, tokenUrl, auth;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                value = params.value, pieceName = params.pieceName, projectId = params.projectId, platformId = params.platformId;
                _a = value.type;
                switch (_a) {
                    case shared_1.AppConnectionType.PLATFORM_OAUTH2: return [3 /*break*/, 1];
                    case shared_1.AppConnectionType.CLOUD_OAUTH2: return [3 /*break*/, 3];
                    case shared_1.AppConnectionType.OAUTH2: return [3 /*break*/, 5];
                    case shared_1.AppConnectionType.NO_AUTH: return [3 /*break*/, 9];
                    case shared_1.AppConnectionType.CUSTOM_AUTH: return [3 /*break*/, 10];
                    case shared_1.AppConnectionType.BASIC_AUTH: return [3 /*break*/, 10];
                    case shared_1.AppConnectionType.SECRET_TEXT: return [3 /*break*/, 10];
                }
                return [3 /*break*/, 12];
            case 1: return [4 /*yield*/, (0, oauth2_util_1.oauth2Util)(log).getOAuth2TokenUrl({
                    pieceName: pieceName,
                    platformId: platformId,
                    props: value.props,
                })];
            case 2:
                tokenUrl = _b.sent();
                return [2 /*return*/, oauth2_1.oauth2Handler[value.type](log).claim({
                        projectId: projectId,
                        platformId: platformId,
                        pieceName: pieceName,
                        request: {
                            grantType: shared_1.OAuth2GrantType.AUTHORIZATION_CODE,
                            code: value.code,
                            tokenUrl: tokenUrl,
                            clientId: value.client_id,
                            props: value.props,
                            authorizationMethod: value.authorization_method,
                            codeVerifier: value.code_challenge,
                            redirectUrl: value.redirect_url,
                        },
                    })];
            case 3: return [4 /*yield*/, (0, oauth2_util_1.oauth2Util)(log).getOAuth2TokenUrl({
                    pieceName: pieceName,
                    platformId: platformId,
                    props: value.props,
                })];
            case 4:
                tokenUrl = _b.sent();
                return [2 /*return*/, oauth2_1.oauth2Handler[value.type](log).claim({
                        projectId: projectId,
                        platformId: platformId,
                        pieceName: pieceName,
                        request: {
                            tokenUrl: tokenUrl,
                            grantType: shared_1.OAuth2GrantType.AUTHORIZATION_CODE,
                            code: value.code,
                            props: value.props,
                            clientId: value.client_id,
                            authorizationMethod: value.authorization_method,
                            codeVerifier: value.code_challenge,
                        },
                    })];
            case 5: return [4 /*yield*/, (0, oauth2_util_1.oauth2Util)(log).getOAuth2TokenUrl({
                    pieceName: pieceName,
                    platformId: platformId,
                    props: value.props,
                })];
            case 6:
                tokenUrl = _b.sent();
                return [4 /*yield*/, oauth2_1.oauth2Handler[value.type](log).claim({
                        projectId: projectId,
                        platformId: platformId,
                        pieceName: pieceName,
                        request: {
                            tokenUrl: tokenUrl,
                            code: value.code,
                            clientId: value.client_id,
                            props: value.props,
                            grantType: value.grant_type,
                            redirectUrl: value.redirect_url,
                            clientSecret: value.client_secret,
                            authorizationMethod: value.authorization_method,
                            codeVerifier: value.code_challenge,
                            scope: value.scope,
                        },
                    })];
            case 7:
                auth = _b.sent();
                return [4 /*yield*/, engineValidateAuth({
                        pieceName: pieceName,
                        projectId: projectId,
                        platformId: platformId,
                        auth: auth,
                    }, log)];
            case 8:
                _b.sent();
                return [2 /*return*/, auth];
            case 9: return [3 /*break*/, 12];
            case 10: return [4 /*yield*/, engineValidateAuth({
                    platformId: platformId,
                    pieceName: pieceName,
                    projectId: projectId,
                    auth: value,
                }, log)];
            case 11:
                _b.sent();
                _b.label = 12;
            case 12: return [2 /*return*/, value];
        }
    });
}); };
var engineValidateAuth = function (params, log) { return __awaiter(void 0, void 0, void 0, function () {
    var environment, pieceName, auth, projectId, platformId, pieceMetadata, engineResponse, _a, _b, validateAuthResult;
    var _c;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0:
                environment = system_1.system.getOrThrow(server_shared_1.AppSystemProp.ENVIRONMENT);
                if (environment === shared_1.NtEnvironment.TESTING) {
                    return [2 /*return*/];
                }
                pieceName = params.pieceName, auth = params.auth, projectId = params.projectId, platformId = params.platformId;
                return [4 /*yield*/, (0, piece_metadata_service_1.pieceMetadataService)(log).getOrThrow({
                        name: pieceName,
                        version: undefined,
                        platformId: platformId,
                    })];
            case 1:
                pieceMetadata = _d.sent();
                _b = (_a = (0, user_interaction_watcher_1.userInteractionWatcher)(log)).submitAndWaitForResponse;
                _c = {};
                return [4 /*yield*/, (0, piece_metadata_service_1.getPiecePackageWithoutArchive)(log, platformId, {
                        pieceName: pieceName,
                        pieceVersion: pieceMetadata.version,
                    })];
            case 2: return [4 /*yield*/, _b.apply(_a, [(_c.piece = _d.sent(),
                        _c.projectId = projectId,
                        _c.platformId = platformId,
                        _c.connectionValue = auth,
                        _c.jobType = shared_1.WorkerJobType.EXECUTE_VALIDATION,
                        _c)])];
            case 3:
                engineResponse = _d.sent();
                if (engineResponse.status !== shared_1.EngineResponseStatus.OK) {
                    log.error(engineResponse, '[AppConnectionService#engineValidateAuth] engineResponse');
                    throw new shared_1.NeoTrixError({
                        code: shared_1.ErrorCode.ENGINE_OPERATION_FAILURE,
                        params: {
                            message: 'Failed to run engine validate auth',
                            context: engineResponse,
                        },
                    });
                }
                validateAuthResult = engineResponse.result;
                if (!validateAuthResult.valid) {
                    throw new shared_1.NeoTrixError({
                        code: shared_1.ErrorCode.INVALID_APP_CONNECTION,
                        params: {
                            error: validateAuthResult.error,
                        },
                    });
                }
                return [2 /*return*/];
        }
    });
}); };
function fetchFlowIdsForConnections(log, connections) {
    return __awaiter(this, void 0, void 0, function () {
        var allExternalIds, allProjectIds, flowsPage, flowIdsByExternalId;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    allExternalIds = new Set();
                    allProjectIds = new Set();
                    connections.forEach(function (connection) {
                        allExternalIds.add(connection.externalId);
                        connection.projectIds.forEach(function (projectId) {
                            allProjectIds.add(projectId);
                        });
                    });
                    if (allExternalIds.size === 0 || allProjectIds.size === 0) {
                        return [2 /*return*/, new Map()];
                    }
                    return [4 /*yield*/, (0, flow_service_1.flowService)(log).list({
                            projectIds: Array.from(allProjectIds),
                            cursorRequest: null,
                            connectionExternalIds: Array.from(allExternalIds),
                        })];
                case 1:
                    flowsPage = _a.sent();
                    flowIdsByExternalId = new Map();
                    flowsPage.data.forEach(function (flow) {
                        var _a;
                        if ((_a = flow.version) === null || _a === void 0 ? void 0 : _a.connectionIds) {
                            flow.version.connectionIds.forEach(function (connectionExternalId) {
                                if (!flowIdsByExternalId.has(connectionExternalId)) {
                                    flowIdsByExternalId.set(connectionExternalId, []);
                                }
                                flowIdsByExternalId.get(connectionExternalId).push(flow.id);
                            });
                        }
                    });
                    return [2 /*return*/, flowIdsByExternalId];
            }
        });
    });
}
function mapToUserWithMetaInformation(owner) {
    if ((0, shared_1.isNil)(owner)) {
        return null;
    }
    var identity = owner.identity;
    if ((0, shared_1.isNil)(identity)) {
        return null;
    }
    return {
        id: owner.id,
        email: identity.email,
        firstName: identity.firstName,
        lastName: identity.lastName,
        platformId: owner.platformId,
        platformRole: owner.platformRole,
        status: owner.status,
        externalId: owner.externalId,
        created: owner.created,
        updated: owner.updated,
    };
}
function validatePieceVersion(pieceVersion) {
    if (!semver_1.default.valid(pieceVersion)) {
        throw new shared_1.NeoTrixError({
            code: shared_1.ErrorCode.VALIDATION,
            params: {
                message: 'Invalid piece version',
            },
        });
    }
}
