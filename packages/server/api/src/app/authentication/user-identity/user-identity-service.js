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
exports.userIdentityService = exports.userIdentityRepository = void 0;
var shared_1 = require("@neotrix/shared");
var nanoid_1 = require("nanoid");
var repo_factory_1 = require("../../core/db/repo-factory");
var password_hasher_1 = require("../lib/password-hasher");
var user_identity_entity_1 = require("./user-identity-entity");
exports.userIdentityRepository = (0, repo_factory_1.repoFactory)(user_identity_entity_1.UserIdentityEntity);
var userIdentityService = function (log) { return ({
    create: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var cleanedEmail, hashedPassword, userByEmail, newUserIdentity, identity;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        log.info({
                            email: params.email,
                        }, 'Creating user identity');
                        cleanedEmail = params.email.toLowerCase().trim();
                        return [4 /*yield*/, password_hasher_1.passwordHasher.hash(params.password)];
                    case 1:
                        hashedPassword = _a.sent();
                        return [4 /*yield*/, (0, exports.userIdentityRepository)().findOne({ where: { email: cleanedEmail } })];
                    case 2:
                        userByEmail = _a.sent();
                        if (userByEmail) {
                            throw new shared_1.NeoTrixError({
                                code: shared_1.ErrorCode.EXISTING_USER,
                                params: {
                                    email: cleanedEmail,
                                    platformId: null,
                                },
                            });
                        }
                        newUserIdentity = {
                            firstName: params.firstName,
                            lastName: params.lastName,
                            provider: params.provider,
                            email: cleanedEmail,
                            created: new Date().toISOString(),
                            updated: new Date().toISOString(),
                            verified: params.verified,
                            id: (0, shared_1.ntId)(),
                            password: hashedPassword,
                            trackEvents: params.trackEvents,
                            newsLetter: params.newsLetter,
                            tokenVersion: (0, nanoid_1.nanoid)(),
                        };
                        return [4 /*yield*/, (0, exports.userIdentityRepository)().save(newUserIdentity)];
                    case 3:
                        identity = _a.sent();
                        return [2 /*return*/, identity];
                }
            });
        });
    },
    verifyIdentityPassword: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var userIdentity, passwordMatches;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, getIdentityByEmail(params.email)];
                    case 1:
                        userIdentity = _a.sent();
                        if ((0, shared_1.isNil)(userIdentity)) {
                            throw new shared_1.NeoTrixError({
                                code: shared_1.ErrorCode.INVALID_CREDENTIALS,
                                params: null,
                            });
                        }
                        if (!userIdentity.verified) {
                            throw new shared_1.NeoTrixError({
                                code: shared_1.ErrorCode.EMAIL_IS_NOT_VERIFIED,
                                params: {
                                    email: userIdentity.email,
                                },
                            });
                        }
                        return [4 /*yield*/, password_hasher_1.passwordHasher.compare(params.password, userIdentity.password)];
                    case 2:
                        passwordMatches = _a.sent();
                        if (!passwordMatches) {
                            throw new shared_1.NeoTrixError({
                                code: shared_1.ErrorCode.INVALID_CREDENTIALS,
                                params: null,
                            });
                        }
                        return [2 /*return*/, userIdentity];
                }
            });
        });
    },
    getIdentityByEmail: function (email) {
        return __awaiter(this, void 0, void 0, function () {
            var cleanedEmail;
            return __generator(this, function (_a) {
                cleanedEmail = email.toLowerCase().trim();
                return [2 /*return*/, (0, exports.userIdentityRepository)().findOneBy({ email: cleanedEmail })];
            });
        });
    },
    getOneOrFail: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var userIdentity;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, exports.userIdentityRepository)().findOneByOrFail({ id: params.id })];
                    case 1:
                        userIdentity = _a.sent();
                        return [2 /*return*/, userIdentity];
                }
            });
        });
    },
    getBasicInformation: function (id) {
        return __awaiter(this, void 0, void 0, function () {
            var user;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, exports.userIdentityRepository)().findOneByOrFail({ id: id })];
                    case 1:
                        user = _a.sent();
                        return [2 /*return*/, {
                                email: user.email,
                                firstName: user.firstName,
                                lastName: user.lastName,
                                trackEvents: user.trackEvents,
                                newsLetter: user.newsLetter,
                            }];
                }
            });
        });
    },
    updatePassword: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var hashedPassword;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, password_hasher_1.passwordHasher.hash(params.newPassword)];
                    case 1:
                        hashedPassword = _a.sent();
                        return [4 /*yield*/, (0, exports.userIdentityRepository)().update(params.id, {
                                password: hashedPassword,
                                tokenVersion: (0, nanoid_1.nanoid)(),
                            })];
                    case 2:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    },
    verify: function (id) {
        return __awaiter(this, void 0, void 0, function () {
            var user;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, exports.userIdentityRepository)().findOneByOrFail({ id: id })];
                    case 1:
                        user = _a.sent();
                        if (user.verified) {
                            throw new shared_1.NeoTrixError({
                                code: shared_1.ErrorCode.AUTHORIZATION,
                                params: {
                                    message: 'User is already verified',
                                },
                            });
                        }
                        return [2 /*return*/, (0, exports.userIdentityRepository)().save(__assign(__assign({}, user), { verified: true }))];
                }
            });
        });
    },
}); };
exports.userIdentityService = userIdentityService;
function getIdentityByEmail(email) {
    return __awaiter(this, void 0, void 0, function () {
        var cleanedEmail;
        return __generator(this, function (_a) {
            cleanedEmail = email.toLowerCase().trim();
            return [2 /*return*/, (0, exports.userIdentityRepository)().findOneBy({ email: cleanedEmail })];
        });
    });
}
