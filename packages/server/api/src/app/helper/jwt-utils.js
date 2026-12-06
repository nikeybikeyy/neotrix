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
exports.jwtUtils = exports.JwtSignAlgorithm = void 0;
var crypto_1 = require("crypto");
var util_1 = require("util");
var server_shared_1 = require("@neotrix/server-shared");
var shared_1 = require("@neotrix/shared");
var async_mutex_1 = require("async-mutex");
var jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
var redis_connections_1 = require("../database/redis-connections");
var local_store_1 = require("./local-store");
var system_1 = require("./system/system");
var JwtSignAlgorithm;
(function (JwtSignAlgorithm) {
    JwtSignAlgorithm["HS256"] = "HS256";
    JwtSignAlgorithm["RS256"] = "RS256";
})(JwtSignAlgorithm || (exports.JwtSignAlgorithm = JwtSignAlgorithm = {}));
var ONE_WEEK = 7 * 24 * 3600;
var KEY_ID = '1';
var ISSUER = 'NeoTrix';
var ALGORITHM = JwtSignAlgorithm.HS256;
var redisType = redis_connections_1.redisConnections.getRedisType();
exports.jwtUtils = {
    sign: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var signOptions;
            var payload = _b.payload, key = _b.key, _c = _b.expiresInSeconds, expiresInSeconds = _c === void 0 ? ONE_WEEK : _c, _d = _b.keyId, keyId = _d === void 0 ? KEY_ID : _d, _e = _b.algorithm, algorithm = _e === void 0 ? ALGORITHM : _e;
            return __generator(this, function (_f) {
                signOptions = {
                    algorithm: algorithm,
                    keyid: keyId,
                    expiresIn: expiresInSeconds,
                    issuer: ISSUER,
                };
                return [2 /*return*/, new Promise(function (resolve, reject) {
                        jsonwebtoken_1.default.sign(payload, key, signOptions, function (err, token) {
                            if (err) {
                                return reject(err);
                            }
                            if ((0, shared_1.isNil)(token)) {
                                return reject(new shared_1.NeoTrixError({
                                    code: shared_1.ErrorCode.INVALID_BEARER_TOKEN,
                                    params: {},
                                }));
                            }
                            return resolve(token);
                        });
                    })];
            });
        });
    },
    getJwtSecret: function () { return __awaiter(void 0, void 0, void 0, function () {
        var secret;
        var _a;
        return __generator(this, function (_b) {
            secret = (_a = system_1.system.get(server_shared_1.AppSystemProp.JWT_SECRET)) !== null && _a !== void 0 ? _a : null;
            if (!(0, shared_1.isNil)(secret)) {
                return [2 /*return*/, secret];
            }
            if (redisType === server_shared_1.RedisType.MEMORY) {
                return [2 /*return*/, getOrGenerateAndStoreSecret()];
            }
            throw new shared_1.NeoTrixError({
                code: shared_1.ErrorCode.SYSTEM_PROP_INVALID,
                params: {
                    prop: server_shared_1.AppSystemProp.JWT_SECRET,
                },
            }, "System property NT_".concat(server_shared_1.AppSystemProp.JWT_SECRET, " must be defined"));
        });
    }); },
    decodeAndVerify: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var verifyOptions;
            var _this = this;
            var jwt = _b.jwt, key = _b.key, _c = _b.algorithm, algorithm = _c === void 0 ? ALGORITHM : _c, _d = _b.issuer, issuer = _d === void 0 ? ISSUER : _d, audience = _b.audience;
            return __generator(this, function (_e) {
                verifyOptions = __assign(__assign({ algorithms: [algorithm] }, (0, shared_1.spreadIfDefined)('issuer', issuer)), (0, shared_1.spreadIfDefined)('audience', audience));
                return [2 /*return*/, new Promise(function (resolve, reject) {
                        jsonwebtoken_1.default.verify(jwt, key, verifyOptions, function (err, payload) { return __awaiter(_this, void 0, void 0, function () {
                            return __generator(this, function (_a) {
                                if (err) {
                                    return [2 /*return*/, reject(err)];
                                }
                                return [2 /*return*/, resolve(payload)];
                            });
                        }); });
                    })];
            });
        });
    },
    decode: function (_a) {
        var jwt = _a.jwt;
        var decodeOptions = {
            complete: true,
        };
        return jsonwebtoken_1.default.decode(jwt, decodeOptions);
    },
};
var mutexLock = new async_mutex_1.Mutex();
var getOrGenerateAndStoreSecret = function () { return __awaiter(void 0, void 0, void 0, function () {
    return __generator(this, function (_a) {
        return [2 /*return*/, mutexLock.runExclusive(function () { return __awaiter(void 0, void 0, void 0, function () {
                var currentSecret, secretLengthInBytes, secretBuffer, secret;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, local_store_1.localFileStore.load(server_shared_1.AppSystemProp.JWT_SECRET)];
                        case 1:
                            currentSecret = _a.sent();
                            if (!(0, shared_1.isNil)(currentSecret)) {
                                return [2 /*return*/, currentSecret];
                            }
                            secretLengthInBytes = 32;
                            return [4 /*yield*/, (0, util_1.promisify)(crypto_1.randomBytes)(secretLengthInBytes)];
                        case 2:
                            secretBuffer = _a.sent();
                            secret = secretBuffer.toString('base64');
                            return [4 /*yield*/, local_store_1.localFileStore.save(server_shared_1.AppSystemProp.JWT_SECRET, secret)];
                        case 3:
                            _a.sent();
                            return [2 /*return*/, secret];
                    }
                });
            }); })];
    });
}); };
