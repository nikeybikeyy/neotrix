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
exports.AIProviderRefactorSqlite1748824241409 = void 0;
var encryption_1 = require("../../../helper/encryption");
var system_1 = require("../../../helper/system/system");
var log = system_1.system.globalLogger();
var AIProviderRefactorSqlite1748824241409 = /** @class */ (function () {
    function AIProviderRefactorSqlite1748824241409() {
        this.name = 'AIProviderRefactorSqlite1748824241409';
    }
    AIProviderRefactorSqlite1748824241409.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var aiProviders, successCount, errorCount, _i, aiProviders_1, provider, decryptedConfig, apiKey, providerType, authHeader, newConfig, encryptedNewConfig, error_1, error_2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        log.info('AIProviderRefactorSqlite1748824241409 up: started');
                        // Create backup table first
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"ai_provider_backup\" AS \n            SELECT * FROM \"ai_provider\"\n        ")];
                    case 1:
                        // Create backup table first
                        _a.sent();
                        log.info('Created backup table ai_provider_backup');
                        _a.label = 2;
                    case 2:
                        _a.trys.push([2, 15, , 18]);
                        return [4 /*yield*/, queryRunner.query("\n                SELECT id, config, provider FROM \"ai_provider\"\n            ")];
                    case 3:
                        aiProviders = _a.sent();
                        successCount = 0;
                        errorCount = 0;
                        _i = 0, aiProviders_1 = aiProviders;
                        _a.label = 4;
                    case 4:
                        if (!(_i < aiProviders_1.length)) return [3 /*break*/, 10];
                        provider = aiProviders_1[_i];
                        _a.label = 5;
                    case 5:
                        _a.trys.push([5, 8, , 9]);
                        return [4 /*yield*/, encryption_1.encryptUtils.decryptObject(JSON.parse(provider.config))
                            // Validate that we have the expected structure
                        ];
                    case 6:
                        decryptedConfig = _a.sent();
                        // Validate that we have the expected structure
                        if (!decryptedConfig.defaultHeaders || typeof decryptedConfig.defaultHeaders !== 'object') {
                            throw new Error("Invalid config structure for provider ".concat(provider.id, ": missing or invalid defaultHeaders"));
                        }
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
                            throw new Error("No API key found for AI provider ".concat(provider.id, " of type ").concat(providerType));
                        }
                        newConfig = {
                            apiKey: apiKey,
                        };
                        encryptedNewConfig = encryption_1.encryptUtils.encryptObject(newConfig);
                        return [4 /*yield*/, queryRunner.query("\n                        UPDATE \"ai_provider\" SET config = ? WHERE id = ?\n                    ", [JSON.stringify(encryptedNewConfig), provider.id])];
                    case 7:
                        _a.sent();
                        successCount++;
                        log.info("Successfully migrated provider ".concat(provider.id, " (").concat(providerType, ")"));
                        return [3 /*break*/, 9];
                    case 8:
                        error_1 = _a.sent();
                        errorCount++;
                        log.error({
                            error: error_1,
                            providerId: provider.id,
                        }, 'Failed to transform config for provider');
                        throw new Error("Migration failed for provider ".concat(provider.id, ": ").concat(error_1 instanceof Error ? error_1.message : String(error_1)));
                    case 9:
                        _i++;
                        return [3 /*break*/, 4];
                    case 10:
                        log.info("Migration completed successfully: ".concat(successCount, " providers migrated, ").concat(errorCount, " errors"));
                        // Only proceed with schema changes if all data migrations succeeded
                        return [4 /*yield*/, queryRunner.query('DROP INDEX IF EXISTS "idx_ai_provider_platform_id_provider"')];
                    case 11:
                        // Only proceed with schema changes if all data migrations succeeded
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "ai_provider" DROP COLUMN "baseUrl"')];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n                CREATE UNIQUE INDEX \"idx_ai_provider_platform_id_provider\" ON \"ai_provider\" (\"platformId\", \"provider\")\n            ")];
                    case 13:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "ai_provider_backup"')];
                    case 14:
                        _a.sent();
                        log.info('Dropped backup table after successful migration');
                        return [3 /*break*/, 18];
                    case 15:
                        error_2 = _a.sent();
                        log.error({
                            error: error_2,
                        }, 'Migration failed, restoring from backup:');
                        // Restore from backup
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "ai_provider"')];
                    case 16:
                        // Restore from backup
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "ai_provider_backup" RENAME TO "ai_provider"')];
                    case 17:
                        _a.sent();
                        throw error_2 instanceof Error ? error_2 : new Error(String(error_2));
                    case 18:
                        log.info('AIProviderRefactorSqlite1748824241409 up: finished');
                        return [2 /*return*/];
                }
            });
        });
    };
    AIProviderRefactorSqlite1748824241409.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var aiProviders, successCount, errorCount, _i, aiProviders_2, provider, decryptedConfig, defaultHeaders, providerType, oldConfig, encryptedOldConfig, error_3, error_4;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        log.info('AIProviderRefactorSqlite1748824241409 down: started');
                        // Create backup table first
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"ai_provider_backup\" AS \n            SELECT * FROM \"ai_provider\"\n        ")];
                    case 1:
                        // Create backup table first
                        _a.sent();
                        log.info('Created backup table ai_provider_backup');
                        _a.label = 2;
                    case 2:
                        _a.trys.push([2, 15, , 18]);
                        return [4 /*yield*/, queryRunner.query("\n                SELECT id, config, provider FROM \"ai_provider\"\n            ")];
                    case 3:
                        aiProviders = _a.sent();
                        successCount = 0;
                        errorCount = 0;
                        _i = 0, aiProviders_2 = aiProviders;
                        _a.label = 4;
                    case 4:
                        if (!(_i < aiProviders_2.length)) return [3 /*break*/, 10];
                        provider = aiProviders_2[_i];
                        _a.label = 5;
                    case 5:
                        _a.trys.push([5, 8, , 9]);
                        return [4 /*yield*/, encryption_1.encryptUtils.decryptObject(JSON.parse(provider.config))];
                    case 6:
                        decryptedConfig = _a.sent();
                        if (!decryptedConfig.apiKey || typeof decryptedConfig.apiKey !== 'string') {
                            throw new Error("Invalid config structure for provider ".concat(provider.id, ": missing or invalid apiKey"));
                        }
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
                        return [4 /*yield*/, queryRunner.query("\n                        UPDATE \"ai_provider\" SET config = ? WHERE id = ?\n                    ", [JSON.stringify(encryptedOldConfig), provider.id])];
                    case 7:
                        _a.sent();
                        successCount++;
                        log.info("Successfully rolled back provider ".concat(provider.id, " (").concat(providerType, ")"));
                        return [3 /*break*/, 9];
                    case 8:
                        error_3 = _a.sent();
                        errorCount++;
                        log.error({
                            error: error_3,
                            providerId: provider.id,
                        }, 'Failed to reverse transform config for provider');
                        // Don't use a fallback - keep original data and fail the migration
                        throw new Error("Rollback failed for provider ".concat(provider.id, ": ").concat(error_3 instanceof Error ? error_3.message : String(error_3)));
                    case 9:
                        _i++;
                        return [3 /*break*/, 4];
                    case 10:
                        log.info("Rollback completed successfully: ".concat(successCount, " providers rolled back, ").concat(errorCount, " errors"));
                        return [4 /*yield*/, queryRunner.query('DROP INDEX IF EXISTS "idx_ai_provider_platform_id_provider"')];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "ai_provider" ADD COLUMN "baseUrl" varchar NOT NULL DEFAULT ""')];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n                CREATE UNIQUE INDEX \"idx_ai_provider_platform_id_provider\" ON \"ai_provider\" (\"platformId\", \"provider\")\n            ")];
                    case 13:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "ai_provider_backup"')];
                    case 14:
                        _a.sent();
                        log.info('Dropped backup table after successful rollback');
                        return [3 /*break*/, 18];
                    case 15:
                        error_4 = _a.sent();
                        log.error({
                            error: error_4,
                        }, 'Rollback failed, restoring from backup:');
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "ai_provider"')];
                    case 16:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "ai_provider_backup" RENAME TO "ai_provider"')];
                    case 17:
                        _a.sent();
                        throw error_4 instanceof Error ? error_4 : new Error(String(error_4));
                    case 18:
                        log.info('AIProviderRefactorSqlite1748824241409 down: finished');
                        return [2 /*return*/];
                }
            });
        });
    };
    return AIProviderRefactorSqlite1748824241409;
}());
exports.AIProviderRefactorSqlite1748824241409 = AIProviderRefactorSqlite1748824241409;
