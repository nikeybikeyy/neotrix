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
exports.aiProviderService = void 0;
var shared_1 = require("@neotrix/shared");
var dayjs_1 = __importDefault(require("dayjs"));
var node_cron_1 = __importDefault(require("node-cron"));
var typeorm_1 = require("typeorm");
var repo_factory_1 = require("../core/db/repo-factory");
var openrouter_api_1 = require("../ee/platform/platform-plan/openrouter/openrouter-api");
var platform_plan_service_1 = require("../ee/platform/platform-plan/platform-plan.service");
var flag_service_1 = require("../flags/flag.service");
var encryption_1 = require("../helper/encryption");
var common_1 = require("../helper/system-jobs/common");
var system_job_1 = require("../helper/system-jobs/system-job");
var ai_provider_entity_1 = require("./ai-provider-entity");
var providers_1 = require("./providers");
var aiProviderRepo = (0, repo_factory_1.repoFactory)(ai_provider_entity_1.AIProviderEntity);
var modelsCache = new Map();
var aiProviderService = function (log) { return ({
    setup: function () {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                node_cron_1.default.schedule('0 0 * * *', function () {
                    log.info('Clearing AI provider models cache');
                    modelsCache.clear();
                });
                return [2 /*return*/];
            });
        });
    },
    listProviders: function (platformId) {
        return __awaiter(this, void 0, void 0, function () {
            var NeoTrixExists, _a, _b, configuredProviders, formattedProviders;
            var _c;
            var _this = this;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0: return [4 /*yield*/, aiProviderRepo().existsBy({
                            platformId: platformId,
                            provider: shared_1.AIProviderName.NeoTrix,
                        })];
                    case 1:
                        NeoTrixExists = _d.sent();
                        if (!(flag_service_1.flagService.aiCreditsEnabled() && !NeoTrixExists)) return [3 /*break*/, 4];
                        _b = (_a = aiProviderRepo()).save;
                        _c = {
                            id: (0, shared_1.ntId)()
                        };
                        return [4 /*yield*/, encryption_1.encryptUtils.encryptObject({})];
                    case 2: return [4 /*yield*/, _b.apply(_a, [(_c.auth = _d.sent(),
                                _c.config = {},
                                _c.provider = shared_1.AIProviderName.NeoTrix,
                                _c.displayName = 'NeoTrix',
                                _c.platformId = platformId,
                                _c)])];
                    case 3:
                        _d.sent();
                        _d.label = 4;
                    case 4: return [4 /*yield*/, aiProviderRepo().findBy({ platformId: platformId })];
                    case 5:
                        configuredProviders = _d.sent();
                        return [4 /*yield*/, Promise.all(configuredProviders.map(function (p) { return __awaiter(_this, void 0, void 0, function () {
                                return __generator(this, function (_a) {
                                    return [2 /*return*/, {
                                            id: p.id,
                                            name: p.displayName,
                                            provider: p.provider,
                                            config: p.config,
                                        }];
                                });
                            }); }))];
                    case 6:
                        formattedProviders = _d.sent();
                        return [2 /*return*/, formattedProviders];
                }
            });
        });
    },
    listModels: function (platformId, provider) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, config, auth, cacheKey, data, attempt, MAX_RETRIES, err_1;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, this.getConfigOrThrow({ platformId: platformId, provider: provider })];
                    case 1:
                        _a = _b.sent(), config = _a.config, auth = _a.auth;
                        cacheKey = "".concat(provider, "-").concat(auth.apiKey);
                        if (modelsCache.has(cacheKey) && !('models' in config)) {
                            return [2 /*return*/, modelsCache.get(cacheKey)];
                        }
                        data = null;
                        attempt = 0;
                        MAX_RETRIES = 3;
                        _b.label = 2;
                    case 2:
                        if (!(attempt < MAX_RETRIES)) return [3 /*break*/, 8];
                        _b.label = 3;
                    case 3:
                        _b.trys.push([3, 5, , 7]);
                        return [4 /*yield*/, Promise.race([
                                providers_1.aiProviders[provider].listModels(auth, config),
                                new Promise(function (_, reject) { return setTimeout(function () { return reject(new Error('AI Provider Request Timeout')); }, 10000); })
                            ])];
                    case 4:
                        // Implements an explicit 10s strict timeout to prevent stalled requests
                        data = _b.sent();
                        return [3 /*break*/, 8];
                    case 5:
                        err_1 = _b.sent();
                        attempt++;
                        if (attempt >= MAX_RETRIES) {
                            throw new shared_1.NeoTrixError({
                                code: shared_1.ErrorCode.VALIDATION,
                                params: { message: "AI Provider completely failed after ".concat(MAX_RETRIES, " attempts. Error: ").concat(err_1.message) }
                            });
                        }
                        log.warn({ provider: provider, error: err_1.message }, 'AI Provider connection failed, retrying in background...');
                        return [4 /*yield*/, new Promise(function (res) { return setTimeout(res, 1000 * attempt); })];
                    case 6:
                        _b.sent();
                        return [3 /*break*/, 7];
                    case 7: return [3 /*break*/, 2];
                    case 8:
                        modelsCache.set(cacheKey, data.map(function (model) { return ({
                            id: model.id,
                            name: model.name,
                            type: model.type,
                        }); }));
                        return [2 /*return*/, modelsCache.get(cacheKey)];
                }
            });
        });
    },
    create: function (platformId, request) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, _b;
            var _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        _b = (_a = aiProviderRepo()).save;
                        _c = {
                            id: (0, shared_1.ntId)()
                        };
                        return [4 /*yield*/, encryption_1.encryptUtils.encryptObject(request.auth)];
                    case 1: return [4 /*yield*/, _b.apply(_a, [(_c.auth = _d.sent(),
                                _c.config = request.config,
                                _c.provider = request.provider,
                                _c.displayName = request.displayName,
                                _c.platformId = platformId,
                                _c)])];
                    case 2:
                        _d.sent();
                        return [2 /*return*/];
                }
            });
        });
    },
    update: function (platformId, providerId, request) {
        return __awaiter(this, void 0, void 0, function () {
            var aiProvider, _a, _b;
            var _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0: return [4 /*yield*/, aiProviderRepo().findOneBy({
                            platformId: platformId,
                            id: providerId,
                        })];
                    case 1:
                        aiProvider = _d.sent();
                        if ((0, shared_1.isNil)(aiProvider) || aiProvider.provider === shared_1.AIProviderName.NeoTrix) {
                            throw new shared_1.NeoTrixError({
                                code: shared_1.ErrorCode.ENTITY_NOT_FOUND,
                                params: { entityId: providerId, entityType: 'AIProvider' },
                            });
                        }
                        _b = (_a = aiProviderRepo()).upsert;
                        _c = {
                            id: providerId !== null && providerId !== void 0 ? providerId : (0, shared_1.ntId)()
                        };
                        return [4 /*yield*/, encryption_1.encryptUtils.encryptObject(request.auth)];
                    case 2: return [4 /*yield*/, _b.apply(_a, [(_c.auth = _d.sent(),
                                _c.config = request.config,
                                _c.provider = aiProvider.provider,
                                _c.displayName = request.displayName,
                                _c.platformId = platformId,
                                _c), ['id']])];
                    case 3:
                        _d.sent();
                        return [2 /*return*/];
                }
            });
        });
    },
    delete: function (platformId, providerId) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, aiProviderRepo().delete({
                            platformId: platformId,
                            id: providerId,
                        })];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    },
    getConfigOrThrow: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var aiProvider, auth, doesHaveKeys, NeoTrixAuth;
            var platformId = _b.platformId, provider = _b.provider;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, aiProviderRepo().findOneBy({
                            platformId: platformId,
                            provider: provider,
                        })];
                    case 1:
                        aiProvider = _c.sent();
                        if ((0, shared_1.isNil)(aiProvider)) {
                            throw new shared_1.NeoTrixError({
                                code: shared_1.ErrorCode.ENTITY_NOT_FOUND,
                                params: {
                                    entityId: provider,
                                    entityType: 'AIProvider',
                                },
                            });
                        }
                        return [4 /*yield*/, encryption_1.encryptUtils.decryptObject(aiProvider.auth)];
                    case 2:
                        auth = _c.sent();
                        if (!(aiProvider.provider === shared_1.AIProviderName.NeoTrix)) return [3 /*break*/, 6];
                        doesHaveKeys = !(0, shared_1.isNil)(auth) && !(0, shared_1.isNil)(auth.apiKey) && auth.apiKey !== '';
                        if (!!doesHaveKeys) return [3 /*break*/, 4];
                        return [4 /*yield*/, enrichWithKeysIfNeeded(aiProvider, platformId, log)];
                    case 3:
                        NeoTrixAuth = (_c.sent()).auth;
                        auth = NeoTrixAuth;
                        _c.label = 4;
                    case 4: return [4 /*yield*/, (0, system_job_1.systemJobsSchedule)(log).upsertJob({
                            job: {
                                name: common_1.SystemJobName.AI_CREDIT_UPDATE_CHECK,
                                data: { apiKeyHash: auth.apiKeyHash, platformId: platformId },
                            },
                            schedule: {
                                type: 'one-time',
                                date: (0, dayjs_1.default)(),
                            },
                        })];
                    case 5:
                        _c.sent();
                        _c.label = 6;
                    case 6: return [2 /*return*/, { provider: aiProvider.provider, auth: auth, config: aiProvider.config }];
                }
            });
        });
    },
    getNeoTrixProviderIfEnriched: function (platformId) {
        return __awaiter(this, void 0, void 0, function () {
            var aiProvider, doesHaveKeys, auth;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, aiProviderRepo().findOneBy({
                            platformId: platformId,
                            provider: shared_1.AIProviderName.NeoTrix,
                        })];
                    case 1:
                        aiProvider = _a.sent();
                        if ((0, shared_1.isNil)(aiProvider)) {
                            return [2 /*return*/, null];
                        }
                        return [4 /*yield*/, doesNeoTrixProviderHasKeys(aiProvider)];
                    case 2:
                        doesHaveKeys = _a.sent();
                        if (!doesHaveKeys) {
                            return [2 /*return*/, null];
                        }
                        return [4 /*yield*/, this.getConfigOrThrow({ platformId: platformId, provider: aiProvider.provider })];
                    case 3:
                        auth = (_a.sent()).auth;
                        return [2 /*return*/, auth];
                }
            });
        });
    },
    getOrCreateNeoTrixProviderAuthConfig: function (platformId) {
        return __awaiter(this, void 0, void 0, function () {
            var aiProvider, _a, _b, auth;
            var _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0: return [4 /*yield*/, aiProviderRepo().findOneBy({
                            platformId: platformId,
                            provider: shared_1.AIProviderName.NeoTrix,
                        })];
                    case 1:
                        aiProvider = _d.sent();
                        if (!(0, shared_1.isNil)(aiProvider)) return [3 /*break*/, 4];
                        _b = (_a = aiProviderRepo()).save;
                        _c = {
                            id: (0, shared_1.ntId)()
                        };
                        return [4 /*yield*/, encryption_1.encryptUtils.encryptObject({})];
                    case 2: return [4 /*yield*/, _b.apply(_a, [(_c.auth = _d.sent(),
                                _c.config = {},
                                _c.provider = shared_1.AIProviderName.NeoTrix,
                                _c.displayName = 'NeoTrix',
                                _c.platformId = platformId,
                                _c)])];
                    case 3:
                        _d.sent();
                        _d.label = 4;
                    case 4: return [4 /*yield*/, this.getConfigOrThrow({ platformId: platformId, provider: shared_1.AIProviderName.NeoTrix })];
                    case 5:
                        auth = (_d.sent()).auth;
                        return [2 /*return*/, auth];
                }
            });
        });
    },
    getAllNeoTrixProvidersConfigs: function (platformIds) {
        return __awaiter(this, void 0, void 0, function () {
            var aiProviders, result, _i, aiProviders_1, aiProvider, hasKeys, _a, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, aiProviderRepo().find({
                            where: {
                                provider: shared_1.AIProviderName.NeoTrix,
                                platformId: (platformIds === null || platformIds === void 0 ? void 0 : platformIds.length) ? (0, typeorm_1.In)(platformIds) : undefined,
                            },
                        })];
                    case 1:
                        aiProviders = _c.sent();
                        result = {};
                        _i = 0, aiProviders_1 = aiProviders;
                        _c.label = 2;
                    case 2:
                        if (!(_i < aiProviders_1.length)) return [3 /*break*/, 6];
                        aiProvider = aiProviders_1[_i];
                        return [4 /*yield*/, doesNeoTrixProviderHasKeys(aiProvider)];
                    case 3:
                        hasKeys = _c.sent();
                        if (!hasKeys)
                            return [3 /*break*/, 5];
                        _a = result;
                        _b = aiProvider.platformId;
                        return [4 /*yield*/, encryption_1.encryptUtils.decryptObject(aiProvider.auth)];
                    case 4:
                        _a[_b] = _c.sent();
                        _c.label = 5;
                    case 5:
                        _i++;
                        return [3 /*break*/, 2];
                    case 6: return [2 /*return*/, result];
                }
            });
        });
    },
}); };
exports.aiProviderService = aiProviderService;
function enrichWithKeysIfNeeded(aiProvider, platformId, log) {
    return __awaiter(this, void 0, void 0, function () {
        var platformPlan, limit, _a, key, data, rawAuth, savedAiProvider, _b, _c;
        var _d;
        return __generator(this, function (_e) {
            switch (_e.label) {
                case 0: return [4 /*yield*/, (0, platform_plan_service_1.platformPlanService)(log).getOrCreateForPlatform(platformId)];
                case 1:
                    platformPlan = _e.sent();
                    limit = platformPlan.includedAiCredits / 1000;
                    return [4 /*yield*/, openrouter_api_1.openRouterApi.createKey({
                            name: "Platform ".concat(platformId),
                            limit: limit,
                        })];
                case 2:
                    _a = _e.sent(), key = _a.key, data = _a.data;
                    rawAuth = { apiKey: key, apiKeyHash: data.hash };
                    _c = (_b = aiProviderRepo()).save;
                    _d = {
                        id: aiProvider.id,
                        platformId: platformId,
                        provider: shared_1.AIProviderName.NeoTrix,
                        displayName: 'NeoTrix',
                        config: {}
                    };
                    return [4 /*yield*/, encryption_1.encryptUtils.encryptObject(rawAuth)];
                case 3: return [4 /*yield*/, _c.apply(_b, [(_d.auth = _e.sent(),
                            _d)])];
                case 4:
                    savedAiProvider = _e.sent();
                    return [4 /*yield*/, (0, platform_plan_service_1.platformPlanService)(log).update({
                            platformId: platformId,
                            lastFreeAiCreditsRenewalDate: new Date().toISOString(),
                        })];
                case 5:
                    _e.sent();
                    return [2 /*return*/, { provider: savedAiProvider.provider, auth: rawAuth, config: savedAiProvider.config }];
            }
        });
    });
}
function doesNeoTrixProviderHasKeys(aiProvider) {
    return __awaiter(this, void 0, void 0, function () {
        var decryptedAuth;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    if ((0, shared_1.isNil)(aiProvider) || (0, shared_1.isNil)(aiProvider.auth)) {
                        return [2 /*return*/, false];
                    }
                    return [4 /*yield*/, encryption_1.encryptUtils.decryptObject(aiProvider.auth)];
                case 1:
                    decryptedAuth = _a.sent();
                    return [2 /*return*/, !(0, shared_1.isNil)(decryptedAuth) && !(0, shared_1.isNil)(decryptedAuth.apiKey) && decryptedAuth.apiKey !== ''];
            }
        });
    });
}
