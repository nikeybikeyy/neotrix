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
exports.appConnectionHandler = void 0;
var server_shared_1 = require("@neotrix/server-shared");
var shared_1 = require("@neotrix/shared");
var dayjs_1 = __importDefault(require("dayjs"));
var typeorm_1 = require("typeorm");
var redis_connections_1 = require("../../database/redis-connections");
var flow_service_1 = require("../../flows/flow/flow.service");
var flow_version_service_1 = require("../../flows/flow-version/flow-version.service");
var encryption_1 = require("../../helper/encryption");
var project_service_1 = require("../../project/project-service");
var app_connection_service_1 = require("./app-connection-service");
var oauth2_1 = require("./oauth2");
var oauth2_util_1 = require("./oauth2/oauth2-util");
var appConnectionHandler = function (log) { return ({
    updateFlowsWithAppConnection: function (flows, params) {
        return __awaiter(this, void 0, void 0, function () {
            var appConnection, newAppConnection, userId;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        appConnection = params.appConnection, newAppConnection = params.newAppConnection, userId = params.userId;
                        return [4 /*yield*/, Promise.all(flows.map(function (flow) { return __awaiter(_this, void 0, void 0, function () {
                                var project, lastVersion;
                                return __generator(this, function (_a) {
                                    switch (_a.label) {
                                        case 0: return [4 /*yield*/, project_service_1.projectService.getOneOrThrow(flow.projectId)];
                                        case 1:
                                            project = _a.sent();
                                            return [4 /*yield*/, (0, flow_version_service_1.flowVersionService)(log).getFlowVersionOrThrow({
                                                    flowId: flow.id,
                                                    versionId: undefined,
                                                })
                                                // Don't Change the order of the following two functions
                                            ];
                                        case 2:
                                            lastVersion = _a.sent();
                                            // Don't Change the order of the following two functions
                                            return [4 /*yield*/, handleLockedVersion(flow, userId, flow.projectId, project.platformId, appConnection, newAppConnection, log)];
                                        case 3:
                                            // Don't Change the order of the following two functions
                                            _a.sent();
                                            return [4 /*yield*/, handleDraftVersion(flow, lastVersion, userId, flow.projectId, project.platformId, appConnection, newAppConnection, log)];
                                        case 4:
                                            _a.sent();
                                            return [2 /*return*/];
                                    }
                                });
                            }); }))];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    },
    refresh: function (connection, projectId, log) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, _b, _c, _d;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        _a = connection.value.type;
                        switch (_a) {
                            case shared_1.AppConnectionType.PLATFORM_OAUTH2: return [3 /*break*/, 1];
                            case shared_1.AppConnectionType.CLOUD_OAUTH2: return [3 /*break*/, 3];
                            case shared_1.AppConnectionType.OAUTH2: return [3 /*break*/, 5];
                        }
                        return [3 /*break*/, 7];
                    case 1:
                        _b = connection;
                        return [4 /*yield*/, oauth2_1.oauth2Handler[connection.value.type](log).refresh({
                                pieceName: connection.pieceName,
                                platformId: connection.platformId,
                                projectId: projectId,
                                connectionValue: connection.value,
                            })];
                    case 2:
                        _b.value = _e.sent();
                        return [3 /*break*/, 8];
                    case 3:
                        _c = connection;
                        return [4 /*yield*/, oauth2_1.oauth2Handler[connection.value.type](log).refresh({
                                pieceName: connection.pieceName,
                                platformId: connection.platformId,
                                projectId: projectId,
                                connectionValue: connection.value,
                            })];
                    case 4:
                        _c.value = _e.sent();
                        return [3 /*break*/, 8];
                    case 5:
                        _d = connection;
                        return [4 /*yield*/, oauth2_1.oauth2Handler[connection.value.type](log).refresh({
                                pieceName: connection.pieceName,
                                platformId: connection.platformId,
                                projectId: projectId,
                                connectionValue: connection.value,
                            })];
                    case 6:
                        _d.value = _e.sent();
                        return [3 /*break*/, 8];
                    case 7: return [3 /*break*/, 8];
                    case 8: return [2 /*return*/, connection];
                }
            });
        });
    },
    /**
 * We should make sure this is accessed only once, as a race condition could occur where the token needs to be
 * refreshed and it gets accessed at the same time, which could result in the wrong request saving incorrect data.
 */
    lockAndRefreshConnection: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var _this = this;
            var projectId = _b.projectId, externalId = _b.externalId, log = _b.log;
            return __generator(this, function (_c) {
                return [2 /*return*/, (0, redis_connections_1.distributedLock)(log).runExclusive({
                        key: "".concat(projectId, "_").concat(externalId),
                        timeoutInSeconds: 60,
                        fn: function () { return __awaiter(_this, void 0, void 0, function () {
                            var appConnection, encryptedAppConnection, refreshedAppConnection, _a, _b, _c, e_1, isUserError, newStatus;
                            var _d;
                            return __generator(this, function (_e) {
                                switch (_e.label) {
                                    case 0:
                                        appConnection = null;
                                        _e.label = 1;
                                    case 1:
                                        _e.trys.push([1, 7, , 10]);
                                        return [4 /*yield*/, (0, app_connection_service_1.appConnectionsRepo)().findOneBy({
                                                projectIds: (0, typeorm_1.ArrayContains)([projectId]),
                                                externalId: externalId,
                                            })];
                                    case 2:
                                        encryptedAppConnection = _e.sent();
                                        if ((0, shared_1.isNil)(encryptedAppConnection)) {
                                            return [2 /*return*/, encryptedAppConnection];
                                        }
                                        return [4 /*yield*/, this.decryptConnection(encryptedAppConnection)];
                                    case 3:
                                        appConnection = _e.sent();
                                        if (!this.needRefresh(appConnection, log)) {
                                            return [2 /*return*/, appConnection];
                                        }
                                        return [4 /*yield*/, this.refresh(appConnection, projectId, log)];
                                    case 4:
                                        refreshedAppConnection = _e.sent();
                                        _b = (_a = (0, app_connection_service_1.appConnectionsRepo)()).update;
                                        _c = [refreshedAppConnection.id];
                                        _d = {
                                            status: shared_1.AppConnectionStatus.ACTIVE
                                        };
                                        return [4 /*yield*/, encryption_1.encryptUtils.encryptObject(refreshedAppConnection.value)];
                                    case 5: return [4 /*yield*/, _b.apply(_a, _c.concat([(_d.value = _e.sent(),
                                                _d)]))];
                                    case 6:
                                        _e.sent();
                                        return [2 /*return*/, refreshedAppConnection];
                                    case 7:
                                        e_1 = _e.sent();
                                        server_shared_1.exceptionHandler.handle(e_1, log);
                                        if (!!(0, shared_1.isNil)(appConnection)) return [3 /*break*/, 9];
                                        isUserError = (0, oauth2_util_1.oauth2Util)(log).isUserError(e_1);
                                        newStatus = isUserError ? shared_1.AppConnectionStatus.ERROR : appConnection.status;
                                        return [4 /*yield*/, (0, app_connection_service_1.appConnectionsRepo)().update(appConnection.id, {
                                                status: newStatus,
                                                updated: (0, dayjs_1.default)().toISOString(),
                                            })];
                                    case 8:
                                        _e.sent();
                                        if (isUserError) {
                                            appConnection.status = shared_1.AppConnectionStatus.ERROR;
                                        }
                                        _e.label = 9;
                                    case 9: return [3 /*break*/, 10];
                                    case 10: return [2 /*return*/, appConnection];
                                }
                            });
                        }); },
                    })];
            });
        });
    },
    decryptConnection: function (encryptedConnection) {
        return __awaiter(this, void 0, void 0, function () {
            var value, connection;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, encryption_1.encryptUtils.decryptObject(encryptedConnection.value)];
                    case 1:
                        value = _a.sent();
                        connection = __assign(__assign({}, encryptedConnection), { value: value });
                        return [2 /*return*/, connection];
                }
            });
        });
    },
    needRefresh: function (connection, log) {
        if (connection.status === shared_1.AppConnectionStatus.ERROR) {
            return false;
        }
        switch (connection.value.type) {
            case shared_1.AppConnectionType.PLATFORM_OAUTH2:
            case shared_1.AppConnectionType.CLOUD_OAUTH2:
            case shared_1.AppConnectionType.OAUTH2:
                return (0, oauth2_util_1.oauth2Util)(log).isExpired(connection.value);
            default:
                return false;
        }
    },
}); };
exports.appConnectionHandler = appConnectionHandler;
function handleLockedVersion(flow, userId, projectId, platformId, appConnection, newAppConnection, log) {
    return __awaiter(this, void 0, void 0, function () {
        var lastPublishedVersion;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    if ((0, shared_1.isNil)(flow.publishedVersionId)) {
                        return [2 /*return*/];
                    }
                    return [4 /*yield*/, (0, flow_version_service_1.flowVersionService)(log).getLatestVersion(flow.id, shared_1.FlowVersionState.LOCKED)];
                case 1:
                    lastPublishedVersion = _a.sent();
                    (0, shared_1.assertNotNullOrUndefined)(lastPublishedVersion, "Last published version not found for flow ".concat(flow.id));
                    return [4 /*yield*/, (0, flow_service_1.flowService)(log).update({
                            id: flow.id,
                            projectId: projectId,
                            platformId: platformId,
                            userId: userId,
                            operation: {
                                type: shared_1.FlowOperationType.IMPORT_FLOW,
                                request: replaceConnectionInFlowVersion(lastPublishedVersion, appConnection, newAppConnection),
                            },
                        })];
                case 2:
                    _a.sent();
                    return [4 /*yield*/, (0, flow_service_1.flowService)(log).update({
                            id: flow.id,
                            projectId: projectId,
                            platformId: platformId,
                            userId: userId,
                            operation: {
                                type: shared_1.FlowOperationType.LOCK_AND_PUBLISH,
                                request: {},
                            },
                        })];
                case 3:
                    _a.sent();
                    return [2 /*return*/];
            }
        });
    });
}
function handleDraftVersion(flow, lastVersion, userId, projectId, platformId, appConnection, newAppConnection, log) {
    return __awaiter(this, void 0, void 0, function () {
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    if (lastVersion.state !== shared_1.FlowVersionState.DRAFT) {
                        return [2 /*return*/];
                    }
                    return [4 /*yield*/, (0, flow_service_1.flowService)(log).update({
                            id: flow.id,
                            projectId: projectId,
                            platformId: platformId,
                            userId: userId,
                            operation: {
                                type: shared_1.FlowOperationType.IMPORT_FLOW,
                                request: replaceConnectionInFlowVersion(lastVersion, appConnection, newAppConnection),
                            },
                        })];
                case 1:
                    _a.sent();
                    return [2 /*return*/];
            }
        });
    });
}
function replaceConnectionInFlowVersion(flowVersion, appConnection, newAppConnection) {
    return shared_1.flowStructureUtil.transferFlow(flowVersion, function (step) {
        var _a, _b, _c, _d;
        if ((_c = (_b = (_a = step.settings) === null || _a === void 0 ? void 0 : _a.input) === null || _b === void 0 ? void 0 : _b.auth) === null || _c === void 0 ? void 0 : _c.includes(appConnection.externalId)) {
            return __assign(__assign({}, step), { settings: __assign(__assign({}, step.settings), { input: __assign(__assign({}, (_d = step.settings) === null || _d === void 0 ? void 0 : _d.input), { auth: replaceConnectionIdInAuth(step.settings.input.auth, appConnection.externalId, newAppConnection.externalId) }) }) });
        }
        return step;
    });
}
function replaceConnectionIdInAuth(auth, oldConnectionId, newConnectionId) {
    return auth.replace(new RegExp("connections\\['".concat(oldConnectionId, "'\\]"), 'g'), "connections['".concat(newConnectionId, "']"));
}
