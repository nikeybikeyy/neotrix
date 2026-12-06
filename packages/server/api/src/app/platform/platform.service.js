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
exports.platformService = exports.platformRepo = void 0;
var ee_shared_1 = require("@neotrix/ee-shared");
var shared_1 = require("@neotrix/shared");
var repo_factory_1 = require("../core/db/repo-factory");
var platform_plan_service_1 = require("../ee/platform/platform-plan/platform-plan.service");
var theme_1 = require("../flags/theme");
var system_1 = require("../helper/system/system");
var project_service_1 = require("../project/project-service");
var user_service_1 = require("../user/user-service");
var platform_entity_1 = require("./platform.entity");
exports.platformRepo = (0, repo_factory_1.repoFactory)(platform_entity_1.PlatformEntity);
exports.platformService = {
    listPlatformsForIdentityWithAtleastProject: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var users, platformsWithProjects, platforms;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, user_service_1.userService.getByIdentityId({ identityId: params.identityId })];
                    case 1:
                        users = _a.sent();
                        return [4 /*yield*/, Promise.all(users.map(function (user) { return __awaiter(_this, void 0, void 0, function () {
                                var hasProjects;
                                return __generator(this, function (_a) {
                                    switch (_a.label) {
                                        case 0:
                                            if ((0, shared_1.isNil)(user.platformId) || user.status === shared_1.UserStatus.INACTIVE) {
                                                return [2 /*return*/, null];
                                            }
                                            return [4 /*yield*/, project_service_1.projectService.userHasProjects({
                                                    platformId: user.platformId,
                                                    userId: user.id,
                                                })];
                                        case 1:
                                            hasProjects = _a.sent();
                                            return [2 /*return*/, hasProjects ? user.platformId : null];
                                    }
                                });
                            }); }))];
                    case 2:
                        platformsWithProjects = _a.sent();
                        return [4 /*yield*/, Promise.all(platformsWithProjects.filter(function (platformId) { return !(0, shared_1.isNil)(platformId); }).map(function (platformId) { return exports.platformService.getOneWithPlanOrThrow(platformId); }))];
                    case 3:
                        platforms = _a.sent();
                        return [2 /*return*/, platforms];
                }
            });
        });
    },
    create: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var ownerId, name, primaryColor, logoIconUrl, fullLogoUrl, favIconUrl, newPlatform, savedPlatform;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        ownerId = params.ownerId, name = params.name, primaryColor = params.primaryColor, logoIconUrl = params.logoIconUrl, fullLogoUrl = params.fullLogoUrl, favIconUrl = params.favIconUrl;
                        newPlatform = {
                            id: (0, shared_1.ntId)(),
                            ownerId: ownerId,
                            name: name,
                            primaryColor: primaryColor !== null && primaryColor !== void 0 ? primaryColor : theme_1.defaultTheme.colors.primary.default,
                            logoIconUrl: logoIconUrl !== null && logoIconUrl !== void 0 ? logoIconUrl : theme_1.defaultTheme.logos.logoIconUrl,
                            fullLogoUrl: fullLogoUrl !== null && fullLogoUrl !== void 0 ? fullLogoUrl : theme_1.defaultTheme.logos.fullLogoUrl,
                            favIconUrl: favIconUrl !== null && favIconUrl !== void 0 ? favIconUrl : theme_1.defaultTheme.logos.favIconUrl,
                            emailAuthEnabled: true,
                            filteredPieceNames: [],
                            enforceAllowedAuthDomains: false,
                            allowedAuthDomains: [],
                            filteredPieceBehavior: shared_1.FilteredPieceBehavior.BLOCKED,
                            federatedAuthProviders: {},
                            cloudAuthEnabled: true,
                            pinnedPieces: [],
                        };
                        return [4 /*yield*/, (0, exports.platformRepo)().save(newPlatform)];
                    case 1:
                        savedPlatform = _a.sent();
                        return [4 /*yield*/, user_service_1.userService.addOwnerToPlatform({
                                id: ownerId,
                                platformId: savedPlatform.id,
                            })];
                    case 2:
                        _a.sent();
                        return [2 /*return*/, savedPlatform];
                }
            });
        });
    },
    getAll: function () {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, (0, exports.platformRepo)().find()];
            });
        });
    },
    getOldestPlatform: function () {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, (0, exports.platformRepo)().findOne({
                        where: {},
                        order: {
                            created: 'ASC',
                        },
                    })];
            });
        });
    },
    update: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var platform, federatedAuthProviders, updatedPlatform;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, this.getOneOrThrow(params.id)];
                    case 1:
                        platform = _b.sent();
                        federatedAuthProviders = __assign(__assign({}, platform.federatedAuthProviders), ((_a = params.federatedAuthProviders) !== null && _a !== void 0 ? _a : {}));
                        updatedPlatform = __assign(__assign(__assign(__assign(__assign(__assign(__assign(__assign(__assign(__assign(__assign(__assign(__assign(__assign({}, platform), { federatedAuthProviders: federatedAuthProviders }), (0, shared_1.spreadIfDefined)('name', params.name)), (0, shared_1.spreadIfDefined)('primaryColor', params.primaryColor)), (0, shared_1.spreadIfDefined)('logoIconUrl', params.logoIconUrl)), (0, shared_1.spreadIfDefined)('fullLogoUrl', params.fullLogoUrl)), (0, shared_1.spreadIfDefined)('favIconUrl', params.favIconUrl)), (0, shared_1.spreadIfDefined)('filteredPieceNames', params.filteredPieceNames)), (0, shared_1.spreadIfDefined)('filteredPieceBehavior', params.filteredPieceBehavior)), (0, shared_1.spreadIfDefined)('cloudAuthEnabled', params.cloudAuthEnabled)), (0, shared_1.spreadIfDefined)('emailAuthEnabled', params.emailAuthEnabled)), (0, shared_1.spreadIfDefined)('enforceAllowedAuthDomains', params.enforceAllowedAuthDomains)), (0, shared_1.spreadIfDefined)('allowedAuthDomains', params.allowedAuthDomains)), (0, shared_1.spreadIfDefined)('pinnedPieces', params.pinnedPieces));
                        if (!!(0, shared_1.isNil)(params.plan)) return [3 /*break*/, 3];
                        return [4 /*yield*/, (0, platform_plan_service_1.platformPlanService)(system_1.system.globalLogger()).update(__assign({ platformId: params.id }, params.plan))];
                    case 2:
                        _b.sent();
                        _b.label = 3;
                    case 3: return [2 /*return*/, (0, exports.platformRepo)().save(updatedPlatform)];
                }
            });
        });
    },
    getOneOrThrow: function (id) {
        return __awaiter(this, void 0, void 0, function () {
            var platform;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, exports.platformRepo)().findOneBy({
                            id: id,
                        })];
                    case 1:
                        platform = _a.sent();
                        if ((0, shared_1.isNil)(platform)) {
                            throw new shared_1.NeoTrixError({
                                code: shared_1.ErrorCode.ENTITY_NOT_FOUND,
                                params: {
                                    entityId: id,
                                    entityType: 'Platform',
                                    message: 'Platform not found',
                                },
                            });
                        }
                        return [2 /*return*/, platform];
                }
            });
        });
    },
    getOneWithPlan: function (id) {
        return __awaiter(this, void 0, void 0, function () {
            var platform, _a;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, this.getOne(id)];
                    case 1:
                        platform = _c.sent();
                        if ((0, shared_1.isNil)(platform)) {
                            return [2 /*return*/, null];
                        }
                        _a = [__assign({}, platform)];
                        _b = {};
                        return [4 /*yield*/, getUsage(platform)];
                    case 2:
                        _b.usage = _c.sent();
                        return [4 /*yield*/, getPlan(platform)];
                    case 3: return [2 /*return*/, __assign.apply(void 0, _a.concat([(_b.plan = _c.sent(), _b)]))];
                }
            });
        });
    },
    getOneWithPlanOrThrow: function (id) {
        return __awaiter(this, void 0, void 0, function () {
            var platform, _a;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, this.getOneOrThrow(id)];
                    case 1:
                        platform = _c.sent();
                        _a = [__assign({}, platform)];
                        _b = {};
                        return [4 /*yield*/, getPlan(platform)];
                    case 2: return [2 /*return*/, __assign.apply(void 0, _a.concat([(_b.plan = _c.sent(), _b)]))];
                }
            });
        });
    },
    getOneWithPlanAndUsageOrThrow: function (id) {
        return __awaiter(this, void 0, void 0, function () {
            var platform, _a;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, this.getOneOrThrow(id)];
                    case 1:
                        platform = _c.sent();
                        _a = [__assign({}, platform)];
                        _b = {};
                        return [4 /*yield*/, getUsage(platform)];
                    case 2:
                        _b.usage = _c.sent();
                        return [4 /*yield*/, getPlan(platform)];
                    case 3: return [2 /*return*/, __assign.apply(void 0, _a.concat([(_b.plan = _c.sent(), _b)]))];
                }
            });
        });
    },
    getOne: function (id) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, (0, exports.platformRepo)().findOneBy({
                        id: id,
                    })];
            });
        });
    },
};
function getUsage(platform) {
    return __awaiter(this, void 0, void 0, function () {
        var edition;
        return __generator(this, function (_a) {
            edition = system_1.system.getEdition();
            if (edition === shared_1.NtEdition.COMMUNITY) {
                return [2 /*return*/, undefined];
            }
            return [2 /*return*/, (0, platform_plan_service_1.platformPlanService)(system_1.system.globalLogger()).getUsage(platform.id)];
        });
    });
}
function getPlan(platform) {
    return __awaiter(this, void 0, void 0, function () {
        var edition;
        return __generator(this, function (_a) {
            edition = system_1.system.getEdition();
            if (edition === shared_1.NtEdition.COMMUNITY) {
                return [2 /*return*/, __assign(__assign({}, ee_shared_1.OPEN_SOURCE_PLAN), { stripeSubscriptionStartDate: 0, stripeSubscriptionEndDate: 0 })];
            }
            return [2 /*return*/, (0, platform_plan_service_1.platformPlanService)(system_1.system.globalLogger()).getOrCreateForPlatform(platform.id)];
        });
    });
}
