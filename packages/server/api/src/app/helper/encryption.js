"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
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
exports.encryptUtils = exports.EncryptedObject = void 0;
var crypto = __importStar(require("crypto"));
var node_crypto_1 = require("node:crypto");
var util_1 = require("util");
var server_shared_1 = require("@neotrix/server-shared");
var shared_1 = require("@neotrix/shared");
var typebox_1 = require("@sinclair/typebox");
var async_mutex_1 = require("async-mutex");
var redis_connections_1 = require("../database/redis-connections");
var local_store_1 = require("./local-store");
var system_1 = require("./system/system");
var algorithm = 'aes-256-cbc';
var ivLength = 16;
var mutexLock = new async_mutex_1.Mutex();
exports.EncryptedObject = typebox_1.Type.Composite([typebox_1.Type.Object({
        iv: typebox_1.Type.String(),
        data: typebox_1.Type.String(),
    })]);
var redisType = redis_connections_1.redisConnections.getRedisType();
exports.encryptUtils = {
    decryptString: function (encryptedObject) { return __awaiter(void 0, void 0, void 0, function () {
        var secret, iv, key, decipher, decrypted;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, exports.encryptUtils.getEncryptionKey()];
                case 1:
                    secret = _a.sent();
                    (0, shared_1.assertNotNullOrUndefined)(secret, 'secret');
                    iv = Buffer.from(encryptedObject.iv, 'hex');
                    key = decodeKey(secret);
                    decipher = crypto.createDecipheriv(algorithm, key, iv);
                    decrypted = decipher.update(encryptedObject.data, 'hex', 'utf8');
                    decrypted += decipher.final('utf8');
                    return [2 /*return*/, decrypted];
            }
        });
    }); },
    decryptObject: function (encryptedObject) { return __awaiter(void 0, void 0, void 0, function () {
        var secret, iv, key, decipher, decrypted;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, exports.encryptUtils.getEncryptionKey()];
                case 1:
                    secret = _a.sent();
                    (0, shared_1.assertNotNullOrUndefined)(secret, 'secret');
                    iv = Buffer.from(encryptedObject.iv, 'hex');
                    key = decodeKey(secret);
                    decipher = crypto.createDecipheriv(algorithm, key, iv);
                    decrypted = decipher.update(encryptedObject.data, 'hex', 'utf8');
                    decrypted += decipher.final('utf8');
                    return [2 /*return*/, JSON.parse(decrypted)];
            }
        });
    }); },
    encryptObject: function (object) { return __awaiter(void 0, void 0, void 0, function () {
        var objectString;
        return __generator(this, function (_a) {
            objectString = JSON.stringify(object);
            return [2 /*return*/, exports.encryptUtils.encryptString(objectString)];
        });
    }); },
    encryptString: function (inputString) { return __awaiter(void 0, void 0, void 0, function () {
        var secret, iv, key, cipher, encrypted;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, exports.encryptUtils.getEncryptionKey()];
                case 1:
                    secret = _a.sent();
                    iv = crypto.randomBytes(ivLength);
                    (0, shared_1.assertNotNullOrUndefined)(secret, 'secret');
                    key = decodeKey(secret);
                    cipher = crypto.createCipheriv(algorithm, key, iv);
                    encrypted = cipher.update(inputString, 'utf8', 'hex');
                    encrypted += cipher.final('hex');
                    return [2 /*return*/, {
                            iv: iv.toString('hex'),
                            data: encrypted,
                        }];
            }
        });
    }); },
    getEncryptionKey: function () { return __awaiter(void 0, void 0, void 0, function () {
        var secret;
        var _a;
        return __generator(this, function (_b) {
            secret = (_a = system_1.system.get(server_shared_1.AppSystemProp.ENCRYPTION_KEY)) !== null && _a !== void 0 ? _a : null;
            if (!(0, shared_1.isNil)(secret)) {
                return [2 /*return*/, secret];
            }
            if (redisType === server_shared_1.RedisType.MEMORY) {
                return [2 /*return*/, generateAndStoreSecret()];
            }
            return [2 /*return*/, null];
        });
    }); },
};
function generateAndStoreSecret() {
    var _this = this;
    return mutexLock.runExclusive(function () { return __awaiter(_this, void 0, void 0, function () {
        var storedSecret, secretLengthInBytes, secretBuffer, secret;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, local_store_1.localFileStore.load(server_shared_1.AppSystemProp.ENCRYPTION_KEY)];
                case 1:
                    storedSecret = _a.sent();
                    if (!(0, shared_1.isNil)(storedSecret)) {
                        return [2 /*return*/, storedSecret];
                    }
                    secretLengthInBytes = 32;
                    return [4 /*yield*/, (0, util_1.promisify)(node_crypto_1.randomBytes)(secretLengthInBytes)];
                case 2:
                    secretBuffer = _a.sent();
                    secret = secretBuffer.toString('hex');
                    return [4 /*yield*/, local_store_1.localFileStore.save(server_shared_1.AppSystemProp.ENCRYPTION_KEY, secret)];
                case 3:
                    _a.sent();
                    return [2 /*return*/, secret];
            }
        });
    }); });
}
function decodeKey(secret) {
    // If it's a 64-character hex string (32 bytes), decode it as hex
    if (secret.length === 64 && /^[0-9a-fA-F]+$/.test(secret)) {
        return Buffer.from(secret, 'hex');
    }
    // Backward compatibility: 32-character hex (16 bytes) or legacy binary string
    // Legacy implementation used 'binary' encoding which is roughly equivalent to latin1
    return Buffer.from(secret, 'binary');
}
