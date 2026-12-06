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
exports.authenticationService = void 0;
var ee_shared_1 = require("@neotrix/ee-shared");
var server_shared_1 = require("@neotrix/server-shared");
var shared_1 = require("@neotrix/shared");
var otp_service_1 = require("../ee/authentication/otp/otp-service");
var flag_service_1 = require("../flags/flag.service");
var system_1 = require("../helper/system/system");
var platform_service_1 = require("../platform/platform.service");
var platform_utils_1 = require("../platform/platform.utils");
var project_service_1 = require("../project/project-service");
var user_service_1 = require("../user/user-service");
var user_invitation_service_1 = require("../user-invitations/user-invitation.service");
var authentication_utils_1 = require("./authentication-utils");
var user_identity_service_1 = require("./user-identity/user-identity-service");
var authenticationService = function (log) { return ({
    signUp: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var userIdentity_1, userIdentity, user;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!!(0, shared_1.isNil)(params.platformId)) return [3 /*break*/, 3];
                        return [4 /*yield*/, authentication_utils_1.authenticationUtils.assertEmailAuthIsEnabled({
                                platformId: params.platformId,
                                provider: params.provider,
                            })];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, authentication_utils_1.authenticationUtils.assertDomainIsAllowed({
                                email: params.email,
                                platformId: params.platformId,
                            })];
                    case 2:
                        _a.sent();
                        _a.label = 3;
                    case 3:
                        if (!(0, shared_1.isNil)(params.platformId)) return [3 /*break*/, 5];
                        return [4 /*yield*/, (0, user_identity_service_1.userIdentityService)(log).create(__assign(__assign({}, params), { verified: params.provider === shared_1.UserIdentityProvider.GOOGLE || params.provider === shared_1.UserIdentityProvider.JWT || params.provider === shared_1.UserIdentityProvider.SAML }))];
                    case 4:
                        userIdentity_1 = _a.sent();
                        return [2 /*return*/, createUserAndPlatform(userIdentity_1, log)];
                    case 5: return [4 /*yield*/, authentication_utils_1.authenticationUtils.assertUserIsInvitedToPlatformOrProject(log, {
                            email: params.email,
                            platformId: params.platformId,
                        })];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, (0, user_identity_service_1.userIdentityService)(log).create(__assign(__assign({}, params), { verified: true }))];
                    case 7:
                        userIdentity = _a.sent();
                        return [4 /*yield*/, user_service_1.userService.getOrCreateWithProject({
                                identity: userIdentity,
                                platformId: params.platformId,
                            })];
                    case 8:
                        user = _a.sent();
                        return [4 /*yield*/, (0, user_invitation_service_1.userInvitationsService)(log).provisionUserInvitation({
                                email: params.email,
                                user: user,
                            })];
                    case 9:
                        _a.sent();
                        return [2 /*return*/, authentication_utils_1.authenticationUtils.getProjectAndToken({
                                userId: user.id,
                                platformId: params.platformId,
                                projectId: null,
                            })];
                }
            });
        });
    },
    signInWithPassword: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var identity, platformId, _a, user;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, (0, user_identity_service_1.userIdentityService)(log).verifyIdentityPassword(params)];
                    case 1:
                        identity = _b.sent();
                        if (!(0, shared_1.isNil)(params.predefinedPlatformId)) return [3 /*break*/, 3];
                        return [4 /*yield*/, getPersonalPlatformIdForIdentity(identity.id)];
                    case 2:
                        _a = _b.sent();
                        return [3 /*break*/, 4];
                    case 3:
                        _a = params.predefinedPlatformId;
                        _b.label = 4;
                    case 4:
                        platformId = _a;
                        if ((0, shared_1.isNil)(platformId)) {
                            throw new shared_1.NeoTrixError({
                                code: shared_1.ErrorCode.AUTHENTICATION,
                                params: {
                                    message: 'No platform found for identity',
                                },
                            });
                        }
                        return [4 /*yield*/, authentication_utils_1.authenticationUtils.assertEmailAuthIsEnabled({
                                platformId: platformId,
                                provider: shared_1.UserIdentityProvider.EMAIL,
                            })];
                    case 5:
                        _b.sent();
                        return [4 /*yield*/, authentication_utils_1.authenticationUtils.assertDomainIsAllowed({
                                email: params.email,
                                platformId: platformId,
                            })];
                    case 6:
                        _b.sent();
                        return [4 /*yield*/, user_service_1.userService.getOneByIdentityAndPlatform({
                                identityId: identity.id,
                                platformId: platformId,
                            })];
                    case 7:
                        user = _b.sent();
                        (0, shared_1.assertNotNullOrUndefined)(user, 'User not found');
                        return [2 /*return*/, authentication_utils_1.authenticationUtils.getProjectAndToken({
                                userId: user.id,
                                platformId: platformId,
                                projectId: null,
                            })];
                }
            });
        });
    },
    federatedAuthn: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var platformId, _a, userIdentity, _b, _c, _d, _e, user;
            var _f, _g;
            return __generator(this, function (_h) {
                switch (_h.label) {
                    case 0:
                        if (!(0, shared_1.isNil)(params.predefinedPlatformId)) return [3 /*break*/, 2];
                        return [4 /*yield*/, getPersonalPlatformIdForFederatedAuthn(params.email, log)];
                    case 1:
                        _a = _h.sent();
                        return [3 /*break*/, 3];
                    case 2:
                        _a = params.predefinedPlatformId;
                        _h.label = 3;
                    case 3:
                        platformId = _a;
                        return [4 /*yield*/, (0, user_identity_service_1.userIdentityService)(log).getIdentityByEmail(params.email)];
                    case 4:
                        userIdentity = _h.sent();
                        if (!(0, shared_1.isNil)(platformId)) return [3 /*break*/, 6];
                        if (!(0, shared_1.isNil)(userIdentity)) {
                            // User already exists, create a new personal platform and return token
                            return [2 /*return*/, createUserAndPlatform(userIdentity, log)];
                        }
                        _c = (_b = (0, exports.authenticationService)(log)).signUp;
                        _f = {
                            email: params.email,
                            firstName: params.firstName,
                            lastName: params.lastName,
                            newsLetter: params.newsLetter,
                            trackEvents: params.trackEvents,
                            provider: params.provider,
                            platformId: null
                        };
                        return [4 /*yield*/, server_shared_1.cryptoUtils.generateRandomPassword()];
                    case 5: 
                    // Create New Identity and Platform
                    return [2 /*return*/, _c.apply(_b, [(_f.password = _h.sent(),
                                _f)])];
                    case 6:
                        if (!(0, shared_1.isNil)(userIdentity)) return [3 /*break*/, 8];
                        _e = (_d = (0, exports.authenticationService)(log)).signUp;
                        _g = {
                            email: params.email,
                            firstName: params.firstName,
                            lastName: params.lastName,
                            newsLetter: params.newsLetter,
                            trackEvents: params.trackEvents,
                            provider: params.provider,
                            platformId: platformId
                        };
                        return [4 /*yield*/, server_shared_1.cryptoUtils.generateRandomPassword()];
                    case 7: return [2 /*return*/, _e.apply(_d, [(_g.password = _h.sent(),
                                _g)])];
                    case 8: return [4 /*yield*/, user_service_1.userService.getOrCreateWithProject({
                            identity: userIdentity,
                            platformId: platformId,
                        })];
                    case 9:
                        user = _h.sent();
                        return [4 /*yield*/, (0, user_invitation_service_1.userInvitationsService)(log).provisionUserInvitation({
                                email: params.email,
                                user: user,
                            })];
                    case 10:
                        _h.sent();
                        return [2 /*return*/, authentication_utils_1.authenticationUtils.getProjectAndToken({
                                userId: user.id,
                                platformId: platformId,
                                projectId: null,
                            })];
                }
            });
        });
    },
    switchPlatform: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var platforms, platform, user;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, platform_service_1.platformService.listPlatformsForIdentityWithAtleastProject({ identityId: params.identityId })];
                    case 1:
                        platforms = _a.sent();
                        platform = platforms.find(function (platform) { return platform.id === params.platformId; });
                        return [4 /*yield*/, assertUserCanSwitchToPlatform(null, platform)];
                    case 2:
                        _a.sent();
                        (0, shared_1.assertNotNullOrUndefined)(platform, 'Platform not found');
                        return [4 /*yield*/, getUserForPlatform(params.identityId, platform)];
                    case 3:
                        user = _a.sent();
                        return [2 /*return*/, authentication_utils_1.authenticationUtils.getProjectAndToken({
                                userId: user.id,
                                platformId: platform.id,
                                projectId: null,
                            })];
                }
            });
        });
    },
}); };
exports.authenticationService = authenticationService;
function assertUserCanSwitchToPlatform(currentPlatformId, platform) {
    return __awaiter(this, void 0, void 0, function () {
        var samePlatform, allowToSwitch;
        return __generator(this, function (_a) {
            if ((0, shared_1.isNil)(platform)) {
                throw new shared_1.NeoTrixError({
                    code: shared_1.ErrorCode.AUTHORIZATION,
                    params: {
                        message: 'The user is not a member of the platform',
                    },
                });
            }
            samePlatform = currentPlatformId === platform.id;
            allowToSwitch = !platform_utils_1.platformUtils.isCustomerOnDedicatedDomain(platform) || samePlatform;
            if (!allowToSwitch) {
                throw new shared_1.NeoTrixError({
                    code: shared_1.ErrorCode.AUTHENTICATION,
                    params: {
                        message: 'The user is not a member of the platform',
                    },
                });
            }
            return [2 /*return*/];
        });
    });
}
function getUserForPlatform(identityId, platform) {
    return __awaiter(this, void 0, void 0, function () {
        var user;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, user_service_1.userService.getOneByIdentityAndPlatform({
                        identityId: identityId,
                        platformId: platform.id,
                    })];
                case 1:
                    user = _a.sent();
                    if ((0, shared_1.isNil)(user)) {
                        throw new shared_1.NeoTrixError({
                            code: shared_1.ErrorCode.AUTHORIZATION,
                            params: {
                                message: 'User is not member of the platform',
                            },
                        });
                    }
                    return [2 /*return*/, user];
            }
        });
    });
}
function createUserAndPlatform(userIdentity, log) {
    return __awaiter(this, void 0, void 0, function () {
        var user, platform, defaultProject, cloudEdition, _a;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0: return [4 /*yield*/, user_service_1.userService.create({
                        identityId: userIdentity.id,
                        platformRole: shared_1.PlatformRole.ADMIN,
                        platformId: null,
                    })];
                case 1:
                    user = _b.sent();
                    return [4 /*yield*/, platform_service_1.platformService.create({
                            ownerId: user.id,
                            name: userIdentity.firstName + '\'s Platform',
                        })];
                case 2:
                    platform = _b.sent();
                    return [4 /*yield*/, user_service_1.userService.addOwnerToPlatform({
                            platformId: platform.id,
                            id: user.id,
                        })];
                case 3:
                    _b.sent();
                    return [4 /*yield*/, project_service_1.projectService.create({
                            displayName: userIdentity.firstName + '\'s Project',
                            ownerId: user.id,
                            platformId: platform.id,
                            type: shared_1.ProjectType.PERSONAL,
                        })];
                case 4:
                    defaultProject = _b.sent();
                    cloudEdition = system_1.system.getEdition();
                    _a = cloudEdition;
                    switch (_a) {
                        case shared_1.NtEdition.CLOUD: return [3 /*break*/, 5];
                        case shared_1.NtEdition.COMMUNITY: return [3 /*break*/, 7];
                        case shared_1.NtEdition.ENTERPRISE: return [3 /*break*/, 7];
                    }
                    return [3 /*break*/, 9];
                case 5: return [4 /*yield*/, (0, otp_service_1.otpService)(log).createAndSend({
                        platformId: platform.id,
                        email: userIdentity.email,
                        type: ee_shared_1.OtpType.EMAIL_VERIFICATION,
                    })];
                case 6:
                    _b.sent();
                    return [3 /*break*/, 9];
                case 7: return [4 /*yield*/, (0, user_identity_service_1.userIdentityService)(log).verify(userIdentity.id)];
                case 8:
                    _b.sent();
                    return [3 /*break*/, 9];
                case 9: return [4 /*yield*/, flag_service_1.flagService.save({
                        id: shared_1.NtFlagId.USER_CREATED,
                        value: true,
                    })];
                case 10:
                    _b.sent();
                    return [4 /*yield*/, authentication_utils_1.authenticationUtils.sendTelemetry({
                            identity: userIdentity,
                            user: user,
                            project: defaultProject,
                            log: log,
                        })];
                case 11:
                    _b.sent();
                    return [4 /*yield*/, authentication_utils_1.authenticationUtils.saveNewsLetterSubscriber(user, platform.id, userIdentity, log)];
                case 12:
                    _b.sent();
                    return [2 /*return*/, authentication_utils_1.authenticationUtils.getProjectAndToken({
                            userId: user.id,
                            platformId: platform.id,
                            projectId: defaultProject.id,
                        })];
            }
        });
    });
}
function getPersonalPlatformIdForFederatedAuthn(email, log) {
    return __awaiter(this, void 0, void 0, function () {
        var identity;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, (0, user_identity_service_1.userIdentityService)(log).getIdentityByEmail(email)];
                case 1:
                    identity = _a.sent();
                    if ((0, shared_1.isNil)(identity)) {
                        return [2 /*return*/, null];
                    }
                    return [2 /*return*/, getPersonalPlatformIdForIdentity(identity.id)];
            }
        });
    });
}
function getPersonalPlatformIdForIdentity(identityId) {
    return __awaiter(this, void 0, void 0, function () {
        var platforms, platform;
        var _a, _b, _c;
        return __generator(this, function (_d) {
            switch (_d.label) {
                case 0: return [4 /*yield*/, platform_service_1.platformService.listPlatformsForIdentityWithAtleastProject({ identityId: identityId })];
                case 1:
                    platforms = _d.sent();
                    platform = platforms.find(function (platform) { return !platform_utils_1.platformUtils.isCustomerOnDedicatedDomain(platform); });
                    return [2 /*return*/, (_c = (_a = platform === null || platform === void 0 ? void 0 : platform.id) !== null && _a !== void 0 ? _a : (_b = platforms[0]) === null || _b === void 0 ? void 0 : _b.id) !== null && _c !== void 0 ? _c : null];
            }
        });
    });
}
