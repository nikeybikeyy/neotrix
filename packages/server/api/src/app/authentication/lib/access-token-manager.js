"use strict";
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
exports.accessTokenManager = void 0;
var shared_1 = require("@neotrix/shared");
var dayjs_1 = __importDefault(require("dayjs"));
var jwt_utils_1 = require("../../helper/jwt-utils");
var system_1 = require("../../helper/system/system");
var user_service_1 = require("../../user/user-service");
var user_identity_service_1 = require("../user-identity/user-identity-service");
exports.accessTokenManager = {
    generateToken: function (principal_1) {
        return __awaiter(this, arguments, void 0, function (principal, expiresInSeconds) {
            var secret;
            if (expiresInSeconds === void 0) { expiresInSeconds = dayjs_1.default.duration(7, 'day').asSeconds(); }
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, jwt_utils_1.jwtUtils.getJwtSecret()];
                    case 1:
                        secret = _a.sent();
                        return [2 /*return*/, jwt_utils_1.jwtUtils.sign({
                                payload: principal,
                                key: secret,
                                expiresInSeconds: expiresInSeconds,
                            })];
                }
            });
        });
    },
    generateEngineToken: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var enginePrincipal, secret;
            var jobId = _b.jobId, projectId = _b.projectId, platformId = _b.platformId;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        enginePrincipal = {
                            id: jobId !== null && jobId !== void 0 ? jobId : (0, shared_1.ntId)(),
                            type: shared_1.PrincipalType.ENGINE,
                            projectId: projectId,
                            platform: {
                                id: platformId,
                            },
                        };
                        return [4 /*yield*/, jwt_utils_1.jwtUtils.getJwtSecret()];
                    case 1:
                        secret = _c.sent();
                        return [2 /*return*/, jwt_utils_1.jwtUtils.sign({
                                payload: enginePrincipal,
                                key: secret,
                                expiresInSeconds: dayjs_1.default.duration(100, 'year').asSeconds(),
                            })];
                }
            });
        });
    },
    generateWorkerToken: function () {
        return __awaiter(this, void 0, void 0, function () {
            var workerPrincipal, secret;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        workerPrincipal = {
                            id: (0, shared_1.ntId)(),
                            type: shared_1.PrincipalType.WORKER,
                        };
                        return [4 /*yield*/, jwt_utils_1.jwtUtils.getJwtSecret()];
                    case 1:
                        secret = _a.sent();
                        return [2 /*return*/, jwt_utils_1.jwtUtils.sign({
                                payload: workerPrincipal,
                                key: secret,
                                expiresInSeconds: dayjs_1.default.duration(100, 'year').asSeconds(),
                            })];
                }
            });
        });
    },
    verifyPrincipal: function (token) {
        return __awaiter(this, void 0, void 0, function () {
            var secret, decoded, e_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, jwt_utils_1.jwtUtils.getJwtSecret()];
                    case 1:
                        secret = _a.sent();
                        _a.label = 2;
                    case 2:
                        _a.trys.push([2, 5, , 6]);
                        return [4 /*yield*/, jwt_utils_1.jwtUtils.decodeAndVerify({
                                jwt: token,
                                key: secret,
                            })];
                    case 3:
                        decoded = _a.sent();
                        (0, shared_1.assertNotNullOrUndefined)(decoded.type, 'decoded.type');
                        return [4 /*yield*/, assertUserSession(decoded)];
                    case 4:
                        _a.sent();
                        return [2 /*return*/, decoded];
                    case 5:
                        e_1 = _a.sent();
                        if (e_1 instanceof shared_1.NeoTrixError) {
                            throw e_1;
                        }
                        throw new shared_1.NeoTrixError({
                            code: shared_1.ErrorCode.INVALID_BEARER_TOKEN,
                            params: {
                                message: 'invalid access token or session expired',
                            },
                        });
                    case 6: return [2 /*return*/];
                }
            });
        });
    },
};
function assertUserSession(decoded) {
    return __awaiter(this, void 0, void 0, function () {
        var user, identity, isExpired;
        var _a, _b;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    if (decoded.type !== shared_1.PrincipalType.USER)
                        return [2 /*return*/];
                    return [4 /*yield*/, user_service_1.userService.getOneOrFail({ id: decoded.id })];
                case 1:
                    user = _c.sent();
                    return [4 /*yield*/, (0, user_identity_service_1.userIdentityService)(system_1.system.globalLogger()).getOneOrFail({ id: user.identityId })];
                case 2:
                    identity = _c.sent();
                    isExpired = ((_a = identity.tokenVersion) !== null && _a !== void 0 ? _a : null) !== ((_b = decoded.tokenVersion) !== null && _b !== void 0 ? _b : null);
                    if (isExpired || user.status === shared_1.UserStatus.INACTIVE || !identity.verified) {
                        throw new shared_1.NeoTrixError({
                            code: shared_1.ErrorCode.SESSION_EXPIRED,
                            params: {
                                message: 'The session has expired or the user is not verified.',
                            },
                        });
                    }
                    return [2 /*return*/];
            }
        });
    });
}
