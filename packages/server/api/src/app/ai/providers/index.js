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
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.aiProviders = void 0;
var shared_1 = require("@neotrix/shared");
var anthropic_provider_1 = require("./anthropic-provider");
var azure_provider_1 = require("./azure-provider");
var cloudflare_gateway_provider_1 = require("./cloudflare-gateway-provider");
var google_provider_1 = require("./google-provider");
var openai_compatible_gateway_provider_1 = require("./openai-compatible-gateway-provider");
var openai_provider_1 = require("./openai-provider");
var openrouter_provider_1 = require("./openrouter-provider");
exports.aiProviders = (_a = {},
    _a[shared_1.AIProviderName.OPENAI] = openai_provider_1.openaiProvider,
    _a[shared_1.AIProviderName.ANTHROPIC] = anthropic_provider_1.anthropicProvider,
    _a[shared_1.AIProviderName.OPENROUTER] = openrouter_provider_1.openRouterProvider,
    _a[shared_1.AIProviderName.AZURE] = azure_provider_1.azureProvider,
    _a[shared_1.AIProviderName.GOOGLE] = google_provider_1.googleProvider,
    _a[shared_1.AIProviderName.CLOUDFLARE_GATEWAY] = cloudflare_gateway_provider_1.cloudflareGatewayProvider,
    _a[shared_1.AIProviderName.CUSTOM] = openai_compatible_gateway_provider_1.openAICompatibleProvider,
    _a[shared_1.AIProviderName.NeoTrix] = __assign(__assign({}, openrouter_provider_1.openRouterProvider), { name: 'NeoTrix' }),
    _a);
