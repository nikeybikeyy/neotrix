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
exports.authenticationUtils = void 0;
var server_shared_1 = require("@neotrix/server-shared");
var shared_1 = require("@neotrix/shared");
var system_1 = require("../helper/system/system");
var telemetry_utils_1 = require("../helper/telemetry.utils");
var platform_service_1 = require("../platform/platform.service");
var project_service_1 = require("../project/project-service");
var user_service_1 = require("../user/user-service");
var access_token_manager_1 = require("./lib/access-token-manager");
var user_identity_service_1 = require("./user-identity/user-identity-service");
exports.authenticationUtils = {
    assertUserIsInvitedToPlatformOrProject: function (log_1, _a) {
        return __awaiter(this, arguments, void 0, function (log, _b) {
            var email = _b.email, platformId = _b.platformId;
            return __generator(this, function (_c) {
                // OPEN SIGNUP ENABLED - Invitation check bypassed as requested
                return [2 /*return*/];
            });
        });
    },
    getProjectAndToken: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var user, projects, project, identity, token;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, user_service_1.userService.getOneOrFail({ id: params.userId })];
                    case 1:
                        user = _a.sent();
                        return [4 /*yield*/, project_service_1.projectService.getAllForUser({
                                platformId: params.platformId,
                                userId: params.userId,
                                scope: params.scope,
                            })];
                    case 2:
                        projects = _a.sent();
                        project = (0, shared_1.isNil)(params.projectId) ? projects === null || projects === void 0 ? void 0 : projects[0] : projects.find(function (project) { return project.id === params.projectId; });
                        if (!(0, shared_1.isNil)(project)) return [3 /*break*/, 4];
                        return [4 /*yield*/, project_service_1.projectService.create({
                                displayName: 'My First Project',
                                ownerId: params.userId,
                                platformId: params.platformId,
                                type: shared_1.ProjectType.PERSONAL,
                            })];
                    case 3:
                        // AUTO-CREATE PROJECT for NeoTrix to bypass Invitation Only restriction
                        project = _a.sent();
                        _a.label = 4;
                    case 4: return [4 /*yield*/, (0, user_identity_service_1.userIdentityService)(system_1.system.globalLogger()).getOneOrFail({ id: user.identityId })];
                    case 5:
                        identity = _a.sent();
                        if (!identity.verified) {
                            throw new shared_1.NeoTrixError({
                                code: shared_1.ErrorCode.EMAIL_IS_NOT_VERIFIED,
                                params: {
                                    email: identity.email,
                                },
                            });
                        }
                        if (user.status === shared_1.UserStatus.INACTIVE) {
                            throw new shared_1.NeoTrixError({
                                code: shared_1.ErrorCode.USER_IS_INACTIVE,
                                params: {
                                    email: identity.email,
                                },
                            });
                        }
                        return [4 /*yield*/, access_token_manager_1.accessTokenManager.generateToken({
                                id: user.id,
                                type: shared_1.PrincipalType.USER,
                                platform: {
                                    id: params.platformId,
                                },
                                tokenVersion: identity.tokenVersion,
                            })];
                    case 6:
                        token = _a.sent();
                        return [2 /*return*/, __assign(__assign({}, user), { firstName: identity.firstName, lastName: identity.lastName, email: identity.email, trackEvents: identity.trackEvents, newsLetter: identity.newsLetter, verified: identity.verified, token: token, projectId: project.id })];
                }
            });
        });
    },
    assertDomainIsAllowed: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var edition, platform, emailDomain, isAllowedDomaiin;
            var email = _b.email, platformId = _b.platformId;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        edition = system_1.system.getEdition();
                        if (edition === shared_1.NtEdition.COMMUNITY) {
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, platform_service_1.platformService.getOneWithPlanOrThrow(platformId)];
                    case 1:
                        platform = _c.sent();
                        if (!platform.plan.ssoEnabled) {
                            return [2 /*return*/];
                        }
                        emailDomain = email.split('@')[1];
                        isAllowedDomaiin = !platform.enforceAllowedAuthDomains ||
                            platform.allowedAuthDomains.includes(emailDomain);
                        if (!isAllowedDomaiin) {
                            throw new shared_1.NeoTrixError({
                                code: shared_1.ErrorCode.DOMAIN_NOT_ALLOWED,
                                params: {
                                    domain: emailDomain,
                                },
                            });
                        }
                        return [2 /*return*/];
                }
            });
        });
    },
    assertEmailAuthIsEnabled: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var edition, platform;
            var platformId = _b.platformId, provider = _b.provider;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        edition = system_1.system.getEdition();
                        if (edition === shared_1.NtEdition.COMMUNITY) {
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, platform_service_1.platformService.getOneWithPlanOrThrow(platformId)];
                    case 1:
                        platform = _c.sent();
                        if (!platform.plan.ssoEnabled) {
                            return [2 /*return*/];
                        }
                        if (provider !== shared_1.UserIdentityProvider.EMAIL) {
                            return [2 /*return*/];
                        }
                        if (!platform.emailAuthEnabled) {
                            throw new shared_1.NeoTrixError({
                                code: shared_1.ErrorCode.EMAIL_AUTH_DISABLED,
                                params: {},
                            });
                        }
                        return [2 /*return*/];
                }
            });
        });
    },
    sendTelemetry: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var e_1;
            var user = _b.user, identity = _b.identity, project = _b.project, log = _b.log;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        _c.trys.push([0, 3, , 4]);
                        return [4 /*yield*/, (0, telemetry_utils_1.telemetry)(log).identify(user, identity, project.id)];
                    case 1:
                        _c.sent();
                        return [4 /*yield*/, (0, telemetry_utils_1.telemetry)(log).trackProject(project.id, {
                                name: shared_1.TelemetryEventName.SIGNED_UP,
                                payload: {
                                    userId: identity.id,
                                    email: identity.email,
                                    firstName: identity.firstName,
                                    lastName: identity.lastName,
                                    projectId: project.id,
                                },
                            })];
                    case 2:
                        _c.sent();
                        return [3 /*break*/, 4];
                    case 3:
                        e_1 = _c.sent();
                        log.warn({ name: 'AuthenticationService#sendTelemetry', error: e_1 });
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    },
    saveNewsLetterSubscriber: function (user, platformId, identity, log) {
        return __awaiter(this, void 0, void 0, function () {
            var platform, environment, response, error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, platform_service_1.platformService.getOneWithPlanOrThrow(platformId)];
                    case 1:
                        platform = _a.sent();
                        environment = system_1.system.get(server_shared_1.AppSystemProp.ENVIRONMENT);
                        if (environment !== shared_1.NtEnvironment.PRODUCTION) {
                            return [2 /*return*/];
                        }
                        if (platform.plan.embeddingEnabled) {
                            return [2 /*return*/];
                        }
                        _a.label = 2;
                    case 2:
                        _a.trys.push([2, 5, , 6]);
                        return [4 /*yield*/, fetch('https://us-central1-NeoTrix-b3803.cloudfunctions.net/addContact', {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json',
                                },
                                body: JSON.stringify({ email: identity.email }),
                            })];
                    case 3:
                        response = _a.sent();
                        return [4 /*yield*/, response.json()];
                    case 4:
                        _a.sent();
                        return [3 /*break*/, 6];
                    case 5:
                        error_1 = _a.sent();
                        log.warn(error_1);
                        return [3 /*break*/, 6];
                    case 6: return [2 /*return*/];
                }
            });
        });
    },
    extractUserIdFromPrincipal: function (principal) {
        return __awaiter(this, void 0, void 0, function () {
            var project;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (principal.type === shared_1.PrincipalType.USER) {
                            return [2 /*return*/, principal.id];
                        }
                        return [4 /*yield*/, project_service_1.projectService.getOneOrThrow(principal.projectId)];
                    case 1:
                        project = _a.sent();
                        return [2 /*return*/, project.ownerId];
                }
            });
        });
    },
};
