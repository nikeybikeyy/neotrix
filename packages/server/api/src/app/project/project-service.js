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
Object.defineProperty(exports, "__esModule", { value: true });
exports.projectService = exports.projectRepo = void 0;
var server_shared_1 = require("@neotrix/server-shared");
var shared_1 = require("@neotrix/shared");
var typeorm_1 = require("typeorm");
var repo_factory_1 = require("../core/db/repo-factory");
var redis_connections_1 = require("../database/redis-connections");
var project_member_service_1 = require("../ee/projects/project-members/project-member.service");
var system_1 = require("../helper/system/system");
var user_service_1 = require("../user/user-service");
var project_entity_1 = require("./project-entity");
var project_hooks_1 = require("./project-hooks");
exports.projectRepo = (0, repo_factory_1.repoFactory)(project_entity_1.ProjectEntity);
exports.projectService = {
    create: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var colors, icon, newProject, savedProject;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        colors = Object.values(shared_1.ColorName);
                        icon = {
                            color: colors[Math.floor(Math.random() * colors.length)],
                        };
                        newProject = __assign(__assign({ id: (0, shared_1.ntId)() }, params), { icon: icon, maxConcurrentJobs: params.maxConcurrentJobs, releasesEnabled: false });
                        return [4 /*yield*/, (0, exports.projectRepo)().save(newProject)];
                    case 1:
                        savedProject = _a.sent();
                        return [4 /*yield*/, project_hooks_1.projectHooks.get(system_1.system.globalLogger()).postCreate(savedProject)];
                    case 2:
                        _a.sent();
                        if (!!(0, shared_1.isNil)(params.maxConcurrentJobs)) return [3 /*break*/, 4];
                        return [4 /*yield*/, redis_connections_1.distributedStore.put((0, server_shared_1.getProjectMaxConcurrentJobsKey)(savedProject.id), params.maxConcurrentJobs)];
                    case 3:
                        _a.sent();
                        _a.label = 4;
                    case 4: return [2 /*return*/, savedProject];
                }
            });
        });
    },
    getOneByOwnerAndPlatform: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, (0, exports.projectRepo)().findOneBy({
                        ownerId: params.ownerId,
                        platformId: params.platformId,
                    })];
            });
        });
    },
    getOne: function (projectId) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                if ((0, shared_1.isNil)(projectId)) {
                    return [2 /*return*/, null];
                }
                return [2 /*return*/, (0, exports.projectRepo)().findOneBy({
                        id: projectId,
                    })];
            });
        });
    },
    getProjectIdsByPlatform: function (platformId) {
        return __awaiter(this, void 0, void 0, function () {
            var projects;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, exports.projectRepo)()
                            .createQueryBuilder('project')
                            .select('project.id')
                            .where({ platformId: platformId })
                            .orderBy('project.type', 'ASC')
                            .addOrderBy('project.displayName', 'ASC')
                            .addOrderBy('project.id', 'ASC')
                            .getMany()];
                    case 1:
                        projects = _a.sent();
                        return [2 /*return*/, projects.map(function (project) { return project.id; })];
                }
            });
        });
    },
    countByPlatformIdAndType: function (platformId, type) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, (0, exports.projectRepo)().countBy({
                        platformId: platformId,
                        type: type,
                    })];
            });
        });
    },
    update: function (projectId, request) {
        return __awaiter(this, void 0, void 0, function () {
            var externalId, baseUpdate, teamUpdate;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        externalId = ((_a = request.externalId) === null || _a === void 0 ? void 0 : _a.trim()) !== '' ? request.externalId : undefined;
                        return [4 /*yield*/, assertExternalIdIsUnique(externalId, projectId)];
                    case 1:
                        _b.sent();
                        baseUpdate = __assign(__assign(__assign(__assign({}, (0, shared_1.spreadIfDefined)('externalId', externalId)), (0, shared_1.spreadIfDefined)('releasesEnabled', request.releasesEnabled)), (0, shared_1.spreadIfDefined)('metadata', request.metadata)), (0, shared_1.spreadIfDefined)('maxConcurrentJobs', request.maxConcurrentJobs));
                        teamUpdate = request.type === shared_1.ProjectType.TEAM ? __assign(__assign({}, (0, shared_1.spreadIfDefined)('displayName', request.displayName)), (0, shared_1.spreadIfDefined)('icon', request.icon)) : {};
                        return [4 /*yield*/, (0, exports.projectRepo)().update({ id: projectId }, __assign(__assign({}, baseUpdate), teamUpdate))];
                    case 2:
                        _b.sent();
                        return [2 /*return*/, this.getOneOrThrow(projectId)];
                }
            });
        });
    },
    getPlatformId: function (projectId) {
        return __awaiter(this, void 0, void 0, function () {
            var result, platformId;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, exports.projectRepo)().createQueryBuilder('project').select('"platformId"').where({
                            id: projectId,
                        }).getRawOne()];
                    case 1:
                        result = _a.sent();
                        platformId = result === null || result === void 0 ? void 0 : result.platformId;
                        if ((0, shared_1.isNil)(platformId)) {
                            throw new Error("Platform ID for project ".concat(projectId, " is undefined in webhook."));
                        }
                        return [2 /*return*/, platformId];
                }
            });
        });
    },
    getOneOrThrow: function (projectId) {
        return __awaiter(this, void 0, void 0, function () {
            var project;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.getOne(projectId)];
                    case 1:
                        project = _a.sent();
                        if ((0, shared_1.isNil)(project)) {
                            throw new shared_1.NeoTrixError({
                                code: shared_1.ErrorCode.ENTITY_NOT_FOUND,
                                params: {
                                    entityId: projectId,
                                    entityType: 'project',
                                },
                            });
                        }
                        return [2 /*return*/, project];
                }
            });
        });
    },
    exists: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var project;
            var projectId = _b.projectId, isSoftDeleted = _b.isSoftDeleted;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, (0, exports.projectRepo)().findOne({
                            where: {
                                id: projectId,
                                deleted: isSoftDeleted ? (0, typeorm_1.Not)((0, typeorm_1.IsNull)()) : (0, typeorm_1.IsNull)(),
                            },
                            withDeleted: true,
                        })];
                    case 1:
                        project = _c.sent();
                        return [2 /*return*/, !(0, shared_1.isNil)(project)];
                }
            });
        });
    },
    getUserProjectOrThrow: function (userId) {
        return __awaiter(this, void 0, void 0, function () {
            var user, projects;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, user_service_1.userService.getOneOrFail({ id: userId })];
                    case 1:
                        user = _a.sent();
                        (0, shared_1.assertNotNullOrUndefined)(user.platformId, 'platformId is undefined');
                        return [4 /*yield*/, this.getAllForUser({
                                platformId: user.platformId,
                                userId: userId,
                            })];
                    case 2:
                        projects = _a.sent();
                        if ((0, shared_1.isNil)(projects) || projects.length === 0) {
                            throw new shared_1.NeoTrixError({
                                code: shared_1.ErrorCode.ENTITY_NOT_FOUND,
                                params: {
                                    entityId: userId,
                                    entityType: 'user',
                                },
                            });
                        }
                        return [2 /*return*/, projects[0]];
                }
            });
        });
    },
    getAllForUser: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var filters;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        (0, shared_1.assertNotNullOrUndefined)(params.platformId, 'platformId is undefined');
                        return [4 /*yield*/, getUsersFilters(params)];
                    case 1:
                        filters = _a.sent();
                        return [2 /*return*/, (0, exports.projectRepo)()
                                .createQueryBuilder('project')
                                .where(filters)
                                .orderBy('project.type', 'ASC')
                                .addOrderBy('project.displayName', 'ASC')
                                .addOrderBy('project.id', 'ASC')
                                .getMany()];
                }
            });
        });
    },
    userHasProjects: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var filters;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, getUsersFilters(params)];
                    case 1:
                        filters = _a.sent();
                        return [2 /*return*/, (0, exports.projectRepo)().existsBy(filters)];
                }
            });
        });
    },
    addProjectToPlatform: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var query, update;
            var projectId = _b.projectId, platformId = _b.platformId;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        query = {
                            id: projectId,
                        };
                        update = {
                            platformId: platformId,
                        };
                        return [4 /*yield*/, (0, exports.projectRepo)().update(query, update)];
                    case 1:
                        _c.sent();
                        return [2 /*return*/];
                }
            });
        });
    },
    getByPlatformIdAndExternalId: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var platformId = _b.platformId, externalId = _b.externalId;
            return __generator(this, function (_c) {
                return [2 /*return*/, (0, exports.projectRepo)().findOneBy({
                        platformId: platformId,
                        externalId: externalId,
                    })];
            });
        });
    },
};
function getUsersFilters(params) {
    return __awaiter(this, void 0, void 0, function () {
        var user, isPrivilegedUser, displayNameFilter, projectIds, personalProjects, teamProjects, myPersonalProject;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, user_service_1.userService.getOneOrFail({ id: params.userId })];
                case 1:
                    user = _a.sent();
                    isPrivilegedUser = user.platformRole === shared_1.PlatformRole.ADMIN || user.platformRole === shared_1.PlatformRole.OPERATOR;
                    displayNameFilter = params.displayName ? { displayName: (0, typeorm_1.ILike)("%".concat(params.displayName, "%")) } : {};
                    if (!!isPrivilegedUser) return [3 /*break*/, 4];
                    return [4 /*yield*/, (0, project_member_service_1.projectMemberService)(system_1.system.globalLogger()).getIdsOfProjects({
                            platformId: params.platformId,
                            userId: params.userId,
                        })];
                case 2:
                    projectIds = _a.sent();
                    return [4 /*yield*/, (0, exports.projectRepo)().findBy({
                            platformId: params.platformId,
                            ownerId: params.userId,
                            type: shared_1.ProjectType.PERSONAL,
                        })];
                case 3:
                    personalProjects = _a.sent();
                    return [2 /*return*/, [__assign({ platformId: params.platformId, id: (0, typeorm_1.In)(__spreadArray(__spreadArray([], projectIds, true), personalProjects.map(function (project) { return project.id; }), true)) }, displayNameFilter)]];
                case 4:
                    if (params.scope === shared_1.EndpointScope.PLATFORM) {
                        // Platform admins and operators can see all projects inside platform
                        return [2 /*return*/, [__assign({ platformId: params.platformId }, displayNameFilter)]];
                    }
                    return [4 /*yield*/, (0, exports.projectRepo)().findBy({
                            platformId: params.platformId,
                            type: shared_1.ProjectType.TEAM,
                        })];
                case 5:
                    teamProjects = _a.sent();
                    return [4 /*yield*/, (0, exports.projectRepo)().findOneBy({
                            platformId: params.platformId,
                            ownerId: params.userId,
                            type: shared_1.ProjectType.PERSONAL,
                        })
                        // Platform admin but in his dashboard he can see all projects inside platform & his own personal project only
                    ];
                case 6:
                    myPersonalProject = _a.sent();
                    // Platform admin but in his dashboard he can see all projects inside platform & his own personal project only
                    return [2 /*return*/, [__assign({ platformId: params.platformId, id: (0, typeorm_1.In)(__spreadArray(__spreadArray([], teamProjects.map(function (project) { return project.id; }), true), ((myPersonalProject === null || myPersonalProject === void 0 ? void 0 : myPersonalProject.id) ? [myPersonalProject.id] : []), true)) }, displayNameFilter)]];
            }
        });
    });
}
function assertExternalIdIsUnique(externalId, projectId) {
    return __awaiter(this, void 0, void 0, function () {
        var externalIdAlreadyExists;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    if (!!(0, shared_1.isNil)(externalId)) return [3 /*break*/, 2];
                    return [4 /*yield*/, (0, exports.projectRepo)().existsBy({
                            id: (0, typeorm_1.Not)(projectId),
                            externalId: externalId,
                        })];
                case 1:
                    externalIdAlreadyExists = _a.sent();
                    if (externalIdAlreadyExists) {
                        throw new shared_1.NeoTrixError({
                            code: shared_1.ErrorCode.PROJECT_EXTERNAL_ID_ALREADY_EXISTS,
                            params: {
                                externalId: externalId,
                            },
                        });
                    }
                    _a.label = 2;
                case 2: return [2 /*return*/];
            }
        });
    });
}
