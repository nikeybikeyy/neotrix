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
exports.flagService = void 0;
var server_shared_1 = require("@neotrix/server-shared");
var shared_1 = require("@neotrix/shared");
var typeorm_1 = require("typeorm");
var repo_factory_1 = require("../core/db/repo-factory");
var federated_authn_service_1 = require("../ee/authentication/federated-authn/federated-authn-service");
var domain_helper_1 = require("../ee/custom-domains/domain-helper");
var system_1 = require("../helper/system/system");
var flag_entity_1 = require("./flag.entity");
var theme_1 = require("./theme");
var flagRepo = (0, repo_factory_1.repoFactory)(flag_entity_1.FlagEntity);
exports.flagService = {
    save: function (flag) { return __awaiter(void 0, void 0, void 0, function () {
        return __generator(this, function (_a) {
            return [2 /*return*/, flagRepo().save({
                    id: flag.id,
                    value: flag.value,
                })];
        });
    }); },
    getOne: function (flagId) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, flagRepo().findOneBy({ id: flagId })];
            });
        });
    },
    getAll: function () {
        return __awaiter(this, void 0, void 0, function () {
            var flags, now, created, updated, currentVersion, latestVersion, _a, _b, _c, _d, _e;
            var _f, _g, _h;
            var _j, _k;
            return __generator(this, function (_l) {
                switch (_l.label) {
                    case 0: return [4 /*yield*/, flagRepo().findBy({
                            id: (0, typeorm_1.In)([
                                shared_1.NtFlagId.SHOW_POWERED_BY_IN_FORM,
                                shared_1.NtFlagId.CLOUD_AUTH_ENABLED,
                                shared_1.NtFlagId.CURRENT_VERSION,
                                shared_1.NtFlagId.EDITION,
                                shared_1.NtFlagId.EMAIL_AUTH_ENABLED,
                                shared_1.NtFlagId.EXECUTION_DATA_RETENTION_DAYS,
                                shared_1.NtFlagId.ENVIRONMENT,
                                shared_1.NtFlagId.PUBLIC_URL,
                                shared_1.NtFlagId.LATEST_VERSION,
                                shared_1.NtFlagId.PRIVACY_POLICY_URL,
                                shared_1.NtFlagId.PIECES_SYNC_MODE,
                                shared_1.NtFlagId.PRIVATE_PIECES_ENABLED,
                                shared_1.NtFlagId.FLOW_RUN_TIME_SECONDS,
                                shared_1.NtFlagId.SHOW_COMMUNITY,
                                shared_1.NtFlagId.SUPPORTED_APP_WEBHOOKS,
                                shared_1.NtFlagId.TELEMETRY_ENABLED,
                                shared_1.NtFlagId.TEMPLATES_PROJECT_ID,
                                shared_1.NtFlagId.TERMS_OF_SERVICE_URL,
                                shared_1.NtFlagId.THEME,
                                shared_1.NtFlagId.THIRD_PARTY_AUTH_PROVIDER_REDIRECT_URL,
                                shared_1.NtFlagId.THIRD_PARTY_AUTH_PROVIDERS_TO_SHOW_MAP,
                                shared_1.NtFlagId.SAML_AUTH_ACS_URL,
                                shared_1.NtFlagId.USER_CREATED,
                                shared_1.NtFlagId.WEBHOOK_URL_PREFIX,
                                shared_1.NtFlagId.ALLOW_NPM_PACKAGES_IN_CODE_STEP,
                                shared_1.NtFlagId.MAX_FIELDS_PER_TABLE,
                                shared_1.NtFlagId.MAX_RECORDS_PER_TABLE,
                                shared_1.NtFlagId.MAX_FILE_SIZE_MB,
                                shared_1.NtFlagId.TEMPLATES_CATEGORIES,
                            ]),
                        })];
                    case 1:
                        flags = _l.sent();
                        now = new Date().toISOString();
                        created = now;
                        updated = now;
                        return [4 /*yield*/, server_shared_1.ntVersionUtil.getCurrentRelease()];
                    case 2:
                        currentVersion = _l.sent();
                        return [4 /*yield*/, server_shared_1.ntVersionUtil.getLatestRelease()];
                    case 3:
                        latestVersion = _l.sent();
                        _b = (_a = flags).push;
                        _c = [{
                                id: shared_1.NtFlagId.ENVIRONMENT,
                                value: system_1.system.get(server_shared_1.AppSystemProp.ENVIRONMENT),
                                created: created,
                                updated: updated,
                            },
                            {
                                id: shared_1.NtFlagId.AGENTS_CONFIGURED,
                                // TODO (@abuaboud): add new check
                                value: true,
                                created: created,
                                updated: updated,
                            },
                            {
                                id: shared_1.NtFlagId.SHOW_ALERTS,
                                value: true,
                                created: created,
                                updated: updated,
                            },
                            {
                                id: shared_1.NtFlagId.SHOW_PROJECT_MEMBERS,
                                value: true,
                                created: created,
                                updated: updated,
                            },
                            {
                                id: shared_1.NtFlagId.CAN_CONFIGURE_AI_PROVIDER,
                                value: true,
                                created: created,
                                updated: updated,
                            },
                            {
                                id: shared_1.NtFlagId.CAN_BUY_ACTIVE_FLOWS,
                                value: system_1.system.getEdition() === shared_1.NtEdition.CLOUD,
                                created: created,
                                updated: updated,
                            },
                            {
                                id: shared_1.NtFlagId.CAN_BUY_AI_CREDITS,
                                value: !(0, shared_1.isNil)(system_1.system.get(server_shared_1.AppSystemProp.OPENROUTER_PROVISION_KEY)),
                                created: created,
                                updated: updated,
                            },
                            {
                                id: shared_1.NtFlagId.SHOW_BILLING_LIMITS_ON_SIDEBAR,
                                value: system_1.system.getEdition() === shared_1.NtEdition.CLOUD,
                                created: created,
                                updated: updated,
                            },
                            {
                                id: shared_1.NtFlagId.SHOW_BILLING_PAGE,
                                value: false,
                                created: created,
                                updated: updated,
                            },
                            {
                                id: shared_1.NtFlagId.SHOW_POWERED_BY_IN_FORM,
                                value: false,
                                created: created,
                                updated: updated,
                            },
                            {
                                id: shared_1.NtFlagId.PIECES_SYNC_MODE,
                                value: system_1.system.get(server_shared_1.AppSystemProp.PIECES_SYNC_MODE),
                                created: created,
                                updated: updated,
                            },
                            {
                                id: shared_1.NtFlagId.ENABLE_FLOW_ON_PUBLISH,
                                value: (_j = system_1.system.getBoolean(server_shared_1.AppSystemProp.ENABLE_FLOW_ON_PUBLISH)) !== null && _j !== void 0 ? _j : true,
                                created: created,
                                updated: updated,
                            },
                            {
                                id: shared_1.NtFlagId.EXECUTION_DATA_RETENTION_DAYS,
                                value: system_1.system.getNumber(server_shared_1.AppSystemProp.EXECUTION_DATA_RETENTION_DAYS),
                                created: created,
                                updated: updated,
                            },
                            {
                                id: shared_1.NtFlagId.CLOUD_AUTH_ENABLED,
                                value: false,
                                created: created,
                                updated: updated,
                            },
                            {
                                id: shared_1.NtFlagId.EDITION,
                                value: shared_1.NtEdition.ENTERPRISE,
                                created: created,
                                updated: updated,
                            },
                            {
                                id: shared_1.NtFlagId.THIRD_PARTY_AUTH_PROVIDERS_TO_SHOW_MAP,
                                value: {},
                                created: created,
                                updated: updated,
                            }];
                        _f = {
                            id: shared_1.NtFlagId.THIRD_PARTY_AUTH_PROVIDER_REDIRECT_URL
                        };
                        return [4 /*yield*/, (0, federated_authn_service_1.federatedAuthnService)(system_1.system.globalLogger()).getThirdPartyRedirectUrl(undefined)];
                    case 4:
                        _c = _c.concat([(_f.value = _l.sent(),
                                _f.created = created,
                                _f.updated = updated,
                                _f), {
                                id: shared_1.NtFlagId.EMAIL_AUTH_ENABLED,
                                value: true,
                                created: created,
                                updated: updated,
                            },
                            {
                                id: shared_1.NtFlagId.THEME,
                                value: theme_1.defaultTheme,
                                created: created,
                                updated: updated,
                            },
                            {
                                id: shared_1.NtFlagId.SHOW_COMMUNITY,
                                value: false,
                                created: created,
                                updated: updated,
                            },
                            {
                                id: shared_1.NtFlagId.PRIVATE_PIECES_ENABLED,
                                value: true,
                                created: created,
                                updated: updated,
                            },
                            {
                                id: shared_1.NtFlagId.PRIVACY_POLICY_URL,
                                value: 'https://neotrix.ai/privacy',
                                created: created,
                                updated: updated,
                            },
                            {
                                id: shared_1.NtFlagId.TERMS_OF_SERVICE_URL,
                                value: 'https://neotrix.ai/terms',
                                created: created,
                                updated: updated,
                            },
                            {
                                id: shared_1.NtFlagId.TELEMETRY_ENABLED,
                                value: (_k = system_1.system.getBoolean(server_shared_1.AppSystemProp.TELEMETRY_ENABLED)) !== null && _k !== void 0 ? _k : true,
                                created: created,
                                updated: updated,
                            }]);
                        _g = {
                            id: shared_1.NtFlagId.PUBLIC_URL
                        };
                        return [4 /*yield*/, domain_helper_1.domainHelper.getPublicUrl({
                                path: '',
                            })];
                    case 5:
                        _b.apply(_a, _c.concat([(_g.value = _l.sent(),
                                _g.created = created,
                                _g.updated = updated,
                                _g), {
                                id: shared_1.NtFlagId.FLOW_RUN_TIME_SECONDS,
                                value: system_1.system.getNumberOrThrow(server_shared_1.AppSystemProp.FLOW_TIMEOUT_SECONDS),
                                created: created,
                                updated: updated,
                            },
                            {
                                id: shared_1.NtFlagId.FLOW_RUN_MEMORY_LIMIT_KB,
                                value: system_1.system.getNumber(server_shared_1.AppSystemProp.SANDBOX_MEMORY_LIMIT),
                                created: created,
                                updated: updated,
                            },
                            {
                                id: shared_1.NtFlagId.PAUSED_FLOW_TIMEOUT_DAYS,
                                value: system_1.system.getNumber(server_shared_1.AppSystemProp.PAUSED_FLOW_TIMEOUT_DAYS),
                                created: created,
                                updated: updated,
                            },
                            {
                                id: shared_1.NtFlagId.WEBHOOK_TIMEOUT_SECONDS,
                                value: system_1.system.getNumber(server_shared_1.AppSystemProp.WEBHOOK_TIMEOUT_SECONDS),
                                created: created,
                                updated: updated,
                            },
                            {
                                id: shared_1.NtFlagId.CURRENT_VERSION,
                                value: currentVersion,
                                created: created,
                                updated: updated,
                            },
                            {
                                id: shared_1.NtFlagId.LATEST_VERSION,
                                value: latestVersion,
                                created: created,
                                updated: updated,
                            },
                            {
                                id: shared_1.NtFlagId.ALLOW_NPM_PACKAGES_IN_CODE_STEP,
                                value: system_1.system.get(server_shared_1.AppSystemProp.EXECUTION_MODE) !== shared_1.ExecutionMode.SANDBOX_CODE_ONLY,
                                created: created,
                                updated: updated,
                            },
                            {
                                id: shared_1.NtFlagId.MAX_RECORDS_PER_TABLE,
                                value: system_1.system.getNumber(server_shared_1.AppSystemProp.MAX_RECORDS_PER_TABLE),
                                created: created,
                                updated: updated,
                            },
                            {
                                id: shared_1.NtFlagId.MAX_FIELDS_PER_TABLE,
                                value: system_1.system.getNumber(server_shared_1.AppSystemProp.MAX_FIELDS_PER_TABLE),
                                created: created,
                                updated: updated,
                            },
                            {
                                id: shared_1.NtFlagId.MAX_FILE_SIZE_MB,
                                value: system_1.system.getNumber(server_shared_1.AppSystemProp.MAX_FILE_SIZE_MB),
                                created: created,
                                updated: updated,
                            }]));
                        if (!system_1.system.isApp()) return [3 /*break*/, 7];
                        _e = (_d = flags).push;
                        _h = {
                            id: shared_1.NtFlagId.WEBHOOK_URL_PREFIX
                        };
                        return [4 /*yield*/, domain_helper_1.domainHelper.getPublicApiUrl({
                                path: 'v1/webhooks',
                            })];
                    case 6:
                        _e.apply(_d, [(_h.value = _l.sent(),
                                _h.created = created,
                                _h.updated = updated,
                                _h), {
                                id: shared_1.NtFlagId.SUPPORTED_APP_WEBHOOKS,
                                value: getSupportedAppWebhooks(),
                                created: created,
                                updated: updated,
                            }]);
                        _l.label = 7;
                    case 7: return [2 /*return*/, flags];
                }
            });
        });
    },
    aiCreditsEnabled: function () {
        return !(0, shared_1.isNil)(system_1.system.get(server_shared_1.AppSystemProp.OPENROUTER_PROVISION_KEY));
    },
};
function getSupportedAppWebhooks() {
    var webhookSecrets = system_1.system.get(server_shared_1.AppSystemProp.APP_WEBHOOK_SECRETS);
    if ((0, shared_1.isNil)(webhookSecrets)) {
        return [];
    }
    var parsed = server_shared_1.webhookSecretsUtils.parseWebhookSecrets(webhookSecrets);
    return Object.keys(parsed);
}
