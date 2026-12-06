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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIProviderRedactorPostgres1748871900624 = void 0;
var encryption_1 = require("../../../helper/encryption");
var system_1 = require("../../../helper/system/system");
var log = system_1.system.globalLogger();
var AIProviderRedactorPostgres1748871900624 = /** @class */ (function () {
    function AIProviderRedactorPostgres1748871900624() {
        this.name = 'AIProviderRedactorPostgres1748871900624';
    }
    AIProviderRedactorPostgres1748871900624.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var aiProviders, _i, aiProviders_1, provider, decryptedConfig, apiKey, providerType, authHeader, newConfig, encryptedNewConfig, error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        log.info('AIProviderRedactorPostgres1748871900624 up: started');
                        return [4 /*yield*/, queryRunner.query("\n            SELECT id, config, provider FROM \"ai_provider\"\n        ")];
                    case 1:
                        aiProviders = _a.sent();
                        _i = 0, aiProviders_1 = aiProviders;
                        _a.label = 2;
                    case 2:
                        if (!(_i < aiProviders_1.length)) return [3 /*break*/, 8];
                        provider = aiProviders_1[_i];
                        _a.label = 3;
                    case 3:
                        _a.trys.push([3, 6, , 7]);
                        return [4 /*yield*/, encryption_1.encryptUtils.decryptObject(provider.config)];
                    case 4:
                        decryptedConfig = _a.sent();
                        apiKey = '';
                        providerType = provider.provider.toLowerCase();
                        if (providerType === 'anthropic') {
                            apiKey = decryptedConfig.defaultHeaders['x-api-key'] || '';
                        }
                        else if (providerType === 'openai' || providerType === 'replicate') {
                            authHeader = decryptedConfig.defaultHeaders['Authorization'] || '';
                            apiKey = authHeader.replace(/^Bearer\s+/i, '');
                        }
                        if (apiKey === '') {
                            log.error("No API key found for AI provider ".concat(provider.id));
                            return [3 /*break*/, 7];
                        }
                        newConfig = {
                            apiKey: apiKey,
                        };
                        encryptedNewConfig = encryption_1.encryptUtils.encryptObject(newConfig);
                        return [4 /*yield*/, queryRunner.query("\n                    UPDATE \"ai_provider\" SET config = $1 WHERE id = $2\n                ", [encryptedNewConfig, provider.id])];
                    case 5:
                        _a.sent();
                        return [3 /*break*/, 7];
                    case 6:
                        error_1 = _a.sent();
                        log.error({
                            error: error_1,
                            providerId: provider.id,
                        }, 'Failed to transform config for provider');
                        throw error_1;
                    case 7:
                        _i++;
                        return [3 /*break*/, 2];
                    case 8: return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"ai_provider\" DROP COLUMN \"baseUrl\"\n        ")];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"ai_provider\" DROP CONSTRAINT \"fk_ai_provider_platform_id\"\n        ")];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_ai_provider_platform_id_provider\"\n        ")];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"ai_provider\" ALTER COLUMN \"platformId\" TYPE character varying(21)\n        ")];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_ai_provider_platform_id_provider\" ON \"ai_provider\" (\"platformId\", \"provider\")\n        ")];
                    case 13:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"ai_provider\"\n            ADD CONSTRAINT \"fk_ai_provider_platform_id\" FOREIGN KEY (\"platformId\") REFERENCES \"platform\"(\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n        ")];
                    case 14:
                        _a.sent();
                        log.info('AIProviderRedactorPostgres1748871900624 up: finished');
                        return [2 /*return*/];
                }
            });
        });
    };
    AIProviderRedactorPostgres1748871900624.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var aiProviders, _i, aiProviders_2, provider, decryptedConfig, defaultHeaders, providerType, oldConfig, encryptedOldConfig, error_2, fallbackConfig;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        log.info('AIProviderRedactorPostgres1748871900624 down: started');
                        return [4 /*yield*/, queryRunner.query("\n            SELECT id, config, provider FROM \"ai_provider\"\n        ")];
                    case 1:
                        aiProviders = _a.sent();
                        _i = 0, aiProviders_2 = aiProviders;
                        _a.label = 2;
                    case 2:
                        if (!(_i < aiProviders_2.length)) return [3 /*break*/, 9];
                        provider = aiProviders_2[_i];
                        _a.label = 3;
                    case 3:
                        _a.trys.push([3, 6, , 8]);
                        return [4 /*yield*/, encryption_1.encryptUtils.decryptObject(provider.config)];
                    case 4:
                        decryptedConfig = _a.sent();
                        defaultHeaders = {};
                        providerType = provider.provider.toLowerCase();
                        if (providerType === 'anthropic') {
                            defaultHeaders['x-api-key'] = decryptedConfig.apiKey;
                        }
                        else if (providerType === 'openai' || providerType === 'replicate') {
                            defaultHeaders['Authorization'] = "Bearer ".concat(decryptedConfig.apiKey);
                        }
                        else {
                            defaultHeaders['Authorization'] = decryptedConfig.apiKey;
                        }
                        oldConfig = {
                            defaultHeaders: defaultHeaders,
                        };
                        encryptedOldConfig = encryption_1.encryptUtils.encryptObject(oldConfig);
                        return [4 /*yield*/, queryRunner.query("\n                    UPDATE \"ai_provider\" SET config = $1 WHERE id = $2\n                ", [encryptedOldConfig, provider.id])];
                    case 5:
                        _a.sent();
                        return [3 /*break*/, 8];
                    case 6:
                        error_2 = _a.sent();
                        log.error({
                            error: error_2,
                            providerId: provider.id,
                        }, 'Failed to reverse transform config for provider');
                        fallbackConfig = encryption_1.encryptUtils.encryptObject({ defaultHeaders: {} });
                        return [4 /*yield*/, queryRunner.query("\n                    UPDATE \"ai_provider\" SET config = $1 WHERE id = $2\n                ", [fallbackConfig, provider.id])];
                    case 7:
                        _a.sent();
                        return [3 /*break*/, 8];
                    case 8:
                        _i++;
                        return [3 /*break*/, 2];
                    case 9: return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"ai_provider\" DROP CONSTRAINT \"fk_ai_provider_platform_id\"\n        ")];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_ai_provider_platform_id_provider\"\n        ")];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"ai_provider\" ALTER COLUMN \"platformId\" TYPE character varying\n        ")];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_ai_provider_platform_id_provider\" ON \"ai_provider\" (\"platformId\", \"provider\")\n        ")];
                    case 13:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"ai_provider\"\n            ADD CONSTRAINT \"fk_ai_provider_platform_id\" FOREIGN KEY (\"platformId\") REFERENCES \"platform\"(\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n        ")];
                    case 14:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"ai_provider\"\n            ADD \"baseUrl\" character varying NOT NULL\n        ")];
                    case 15:
                        _a.sent();
                        log.info('AIProviderRedactorPostgres1748871900624 down: finished');
                        return [2 /*return*/];
                }
            });
        });
    };
    return AIProviderRedactorPostgres1748871900624;
}());
exports.AIProviderRedactorPostgres1748871900624 = AIProviderRedactorPostgres1748871900624;
