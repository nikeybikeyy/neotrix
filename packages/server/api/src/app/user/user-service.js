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
exports.userService = exports.userRepo = void 0;
var shared_1 = require("@neotrix/shared");
var dayjs_1 = __importDefault(require("dayjs"));
var typeorm_1 = require("typeorm");
var user_identity_service_1 = require("../authentication/user-identity/user-identity-service");
var repo_factory_1 = require("../core/db/repo-factory");
var project_role_service_1 = require("../ee/projects/project-role/project-role.service");
var build_paginator_1 = require("../helper/pagination/build-paginator");
var pagination_utils_1 = require("../helper/pagination/pagination-utils");
var system_1 = require("../helper/system/system");
var platform_service_1 = require("../platform/platform.service");
var project_service_1 = require("../project/project-service");
var user_entity_1 = require("./user-entity");
exports.userRepo = (0, repo_factory_1.repoFactory)(user_entity_1.UserEntity);
exports.userService = {
    create: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var user;
            return __generator(this, function (_a) {
                user = {
                    id: (0, shared_1.ntId)(),
                    identityId: params.identityId,
                    platformRole: params.platformRole,
                    status: shared_1.UserStatus.ACTIVE,
                    externalId: params.externalId,
                    platformId: params.platformId,
                };
                return [2 /*return*/, (0, exports.userRepo)().save(user)];
            });
        });
    },
    getOrCreateWithProject: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var user, newUser;
            var identity = _b.identity, platformId = _b.platformId;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, this.getOneByIdentityAndPlatform({
                            identityId: identity.id,
                            platformId: platformId,
                        })];
                    case 1:
                        user = _c.sent();
                        if (!(0, shared_1.isNil)(user)) return [3 /*break*/, 4];
                        return [4 /*yield*/, this.create({
                                identityId: identity.id,
                                platformId: platformId,
                                platformRole: shared_1.PlatformRole.MEMBER,
                            })];
                    case 2:
                        newUser = _c.sent();
                        return [4 /*yield*/, project_service_1.projectService.create({
                                displayName: identity.firstName + '\'s Project',
                                ownerId: newUser.id,
                                platformId: platformId,
                                type: shared_1.ProjectType.PERSONAL,
                            })];
                    case 3:
                        _c.sent();
                        return [2 /*return*/, newUser];
                    case 4: return [2 /*return*/, user];
                }
            });
        });
    },
    updateLastActiveDate: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var id = _b.id;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, (0, exports.userRepo)().update({ id: id }, { lastActiveDate: (0, dayjs_1.default)().toISOString() })];
                    case 1:
                        _c.sent();
                        return [2 /*return*/];
                }
            });
        });
    },
    update: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var user, platform;
            var id = _b.id, status = _b.status, platformId = _b.platformId, platformRole = _b.platformRole, externalId = _b.externalId;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, this.getOrThrow({ id: id })];
                    case 1:
                        user = _c.sent();
                        (0, shared_1.assertNotNullOrUndefined)(user.platformId, 'platformId');
                        if (user.platformId !== platformId) {
                            throw new shared_1.NeoTrixError({
                                code: shared_1.ErrorCode.ENTITY_NOT_FOUND,
                                params: {
                                    entityType: 'user',
                                    entityId: id,
                                },
                            });
                        }
                        return [4 /*yield*/, platform_service_1.platformService.getOneOrThrow(user.platformId)];
                    case 2:
                        platform = _c.sent();
                        if (platform.ownerId === user.id && status === shared_1.UserStatus.INACTIVE) {
                            throw new shared_1.NeoTrixError({
                                code: shared_1.ErrorCode.VALIDATION,
                                params: {
                                    message: 'Admin cannot be deactivated',
                                },
                            });
                        }
                        return [4 /*yield*/, (0, exports.userRepo)().update({
                                id: id,
                                platformId: platformId,
                            }, __assign(__assign(__assign({}, (0, shared_1.spreadIfDefined)('status', status)), (0, shared_1.spreadIfDefined)('platformRole', platformRole)), (0, shared_1.spreadIfDefined)('externalId', externalId)))];
                    case 3:
                        _c.sent();
                        return [2 /*return*/, this.getMetaInformation({ id: id })];
                }
            });
        });
    },
    list: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var decodedCursor, paginator, _c, data, cursor, usersWithMetaInformation;
            var platformId = _b.platformId, externalId = _b.externalId, cursorRequest = _b.cursorRequest, limit = _b.limit;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        decodedCursor = pagination_utils_1.paginationHelper.decodeCursor(cursorRequest);
                        paginator = (0, build_paginator_1.buildPaginator)({
                            entity: user_entity_1.UserEntity,
                            query: {
                                limit: limit,
                                afterCursor: decodedCursor.nextCursor,
                                beforeCursor: decodedCursor.previousCursor,
                            },
                        });
                        return [4 /*yield*/, paginator.paginate((0, exports.userRepo)().createQueryBuilder('user').where(__assign({ platformId: platformId }, (0, shared_1.spreadIfDefined)('externalId', externalId))))];
                    case 1:
                        _c = _d.sent(), data = _c.data, cursor = _c.cursor;
                        return [4 /*yield*/, Promise.all(data.map(this.getMetaInformation))];
                    case 2:
                        usersWithMetaInformation = _d.sent();
                        return [2 /*return*/, pagination_utils_1.paginationHelper.createPage(usersWithMetaInformation, cursor)];
                }
            });
        });
    },
    getOneByIdentityIdOnly: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var identityId = _b.identityId;
            return __generator(this, function (_c) {
                return [2 /*return*/, (0, exports.userRepo)().findOneBy({ identityId: identityId })];
            });
        });
    },
    getByIdentityId: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var identityId = _b.identityId;
            return __generator(this, function (_c) {
                return [2 /*return*/, (0, exports.userRepo)().find({ where: { identityId: identityId } })];
            });
        });
    },
    getOneByIdentityAndPlatform: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var identityId = _b.identityId, platformId = _b.platformId;
            return __generator(this, function (_c) {
                return [2 /*return*/, (0, exports.userRepo)().findOneBy({ identityId: identityId, platformId: platformId })];
            });
        });
    },
    get: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var id = _b.id;
            return __generator(this, function (_c) {
                return [2 /*return*/, (0, exports.userRepo)().findOneBy({ id: id })];
            });
        });
    },
    getOrThrow: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var user;
            var id = _b.id;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, (0, exports.userRepo)().findOneBy({ id: id })];
                    case 1:
                        user = _c.sent();
                        if ((0, shared_1.isNil)(user)) {
                            throw new shared_1.NeoTrixError({
                                code: shared_1.ErrorCode.ENTITY_NOT_FOUND,
                                params: { entityType: 'user', entityId: id },
                            });
                        }
                        return [2 /*return*/, user];
                }
            });
        });
    },
    getOneOrFail: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var id = _b.id;
            return __generator(this, function (_c) {
                return [2 /*return*/, (0, exports.userRepo)().findOneOrFail({ where: { id: id } })];
            });
        });
    },
    delete: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var id = _b.id, platformId = _b.platformId;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, (0, exports.userRepo)().delete({
                            id: id,
                            platformId: platformId,
                        })];
                    case 1:
                        _c.sent();
                        return [2 /*return*/];
                }
            });
        });
    },
    getByPlatformRole: function (id, role) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, (0, exports.userRepo)().find({ where: { platformId: id, platformRole: role }, relations: { identity: true } })];
            });
        });
    },
    listProjectUsers: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var users, usersWithMetaInformation;
            var _this = this;
            var platformId = _b.platformId, projectId = _b.projectId;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, getUsersForProject(platformId, projectId)];
                    case 1:
                        users = _c.sent();
                        return [4 /*yield*/, (0, exports.userRepo)().find({ where: { platformId: platformId, id: (0, typeorm_1.In)(users) }, relations: { identity: true } }).then(function (users) { return users.map(_this.getMetaInformation); })];
                    case 2:
                        usersWithMetaInformation = _c.sent();
                        return [2 /*return*/, Promise.all(usersWithMetaInformation)];
                }
            });
        });
    },
    getByPlatformAndExternalId: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var platformId = _b.platformId, externalId = _b.externalId;
            return __generator(this, function (_c) {
                return [2 /*return*/, (0, exports.userRepo)().findOneBy({
                        platformId: platformId,
                        externalId: externalId,
                    })];
            });
        });
    },
    getMetaInformation: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var user, identity;
            var id = _b.id;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, (0, exports.userRepo)().findOneByOrFail({ id: id })];
                    case 1:
                        user = _c.sent();
                        return [4 /*yield*/, (0, user_identity_service_1.userIdentityService)(system_1.system.globalLogger()).getBasicInformation(user.identityId)];
                    case 2:
                        identity = _c.sent();
                        return [2 /*return*/, {
                                id: user.id,
                                email: identity.email,
                                firstName: identity.firstName,
                                lastName: identity.lastName,
                                platformId: user.platformId,
                                platformRole: user.platformRole,
                                status: user.status,
                                externalId: user.externalId,
                                created: user.created,
                                updated: user.updated,
                                lastActiveDate: user.lastActiveDate,
                            }];
                }
            });
        });
    },
    addOwnerToPlatform: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var id = _b.id, platformId = _b.platformId;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, (0, exports.userRepo)().update(id, {
                            updated: (0, dayjs_1.default)().toISOString(),
                            platformRole: shared_1.PlatformRole.ADMIN,
                            platformId: platformId,
                        })];
                    case 1:
                        _c.sent();
                        return [2 /*return*/];
                }
            });
        });
    },
};
function getUsersForProject(platformId, projectId) {
    return __awaiter(this, void 0, void 0, function () {
        var platformAdmins, edition, projectMembers;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, (0, exports.userRepo)().find({ where: { platformId: platformId, platformRole: shared_1.PlatformRole.ADMIN } }).then(function (users) { return users.map(function (user) { return user.id; }); })];
                case 1:
                    platformAdmins = _a.sent();
                    edition = system_1.system.getEdition();
                    if (edition === shared_1.NtEdition.COMMUNITY) {
                        return [2 /*return*/, platformAdmins];
                    }
                    return [4 /*yield*/, (0, project_role_service_1.projectMemberRepo)().find({ where: { projectId: projectId, platformId: platformId } }).then(function (members) { return members.map(function (member) { return member.userId; }); })];
                case 2:
                    projectMembers = _a.sent();
                    return [2 /*return*/, __spreadArray(__spreadArray([], platformAdmins, true), projectMembers, true)];
            }
        });
    });
}
