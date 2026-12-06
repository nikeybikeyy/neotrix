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
exports.migrateV9AiPieces = void 0;
var shared_1 = require("@neotrix/shared");
var system_1 = require("../../../helper/system/system");
exports.migrateV9AiPieces = {
    targetSchemaVersion: '9',
    migrate: function (flowVersion) { return __awaiter(void 0, void 0, void 0, function () {
        var newVersion;
        return __generator(this, function (_a) {
            newVersion = shared_1.flowStructureUtil.transferFlow(flowVersion, function (step) {
                if (step.type !== shared_1.FlowActionType.PIECE) {
                    return step;
                }
                if (step.settings.pieceName === '@neotrix/piece-text-ai') {
                    return migrateTextai(step);
                }
                if (step.settings.pieceName === '@neotrix/piece-utility-ai') {
                    return migrateUtilityAction(step);
                }
                if (step.settings.pieceName === '@neotrix/piece-image-ai') {
                    return migrateImageai(step);
                }
                return step;
            });
            return [2 /*return*/, __assign(__assign({}, newVersion), { schemaVersion: '10' })];
        });
    }); },
};
function migrateUtilityAction(step) {
    var _a, _b;
    var input = (_a = step.settings) === null || _a === void 0 ? void 0 : _a.input;
    return __assign(__assign({}, step), { settings: __assign(__assign({}, step.settings), { pieceName: '@neotrix/piece-ai', pieceVersion: '0.0.2', input: __assign(__assign(__assign({}, input), migrateModel(input.provider, extractModelFromInput(input))), { 
                // Fix typo in older version
                schema: input === null || input === void 0 ? void 0 : input.schama, maxOutputTokens: (_b = input.maxTokens) !== null && _b !== void 0 ? _b : input === null || input === void 0 ? void 0 : input.maxOutputTokens, maxTokens: undefined }) }) });
}
function migrateTextai(step) {
    var _a, _b, _c, _d;
    var actionName = step.settings.actionName;
    var input = (_a = step.settings) === null || _a === void 0 ? void 0 : _a.input;
    if (actionName === 'askAi') {
        var webSearchOptions = ((_b = input['webSearchOptions']) !== null && _b !== void 0 ? _b : {});
        var includeSources = (_c = webSearchOptions.includeSources) !== null && _c !== void 0 ? _c : input === null || input === void 0 ? void 0 : input.includeSources;
        // Max Tokens is replaced by maxOutputTokens
        // Include Sources is replaced by webSearchOptions.includeSources
        return __assign(__assign({}, step), { settings: __assign(__assign({}, step.settings), { pieceName: '@neotrix/piece-ai', actionName: 'askAi', pieceVersion: '0.0.2', input: __assign(__assign(__assign(__assign({}, input), { webSearchOptions: __assign(__assign({}, webSearchOptions), { includeSources: includeSources }) }), migrateModel(input.provider, extractModelFromInput(input))), { maxTokens: undefined, includeSources: undefined }) }) });
    }
    return __assign(__assign({}, step), { settings: __assign(__assign({}, step.settings), { pieceName: '@neotrix/piece-ai', pieceVersion: '0.0.2', input: __assign(__assign(__assign({}, step.settings.input), migrateModel(input.provider, extractModelFromInput(input))), { maxOutputTokens: (_d = input.maxTokens) !== null && _d !== void 0 ? _d : input === null || input === void 0 ? void 0 : input.maxOutputTokens, maxTokens: undefined }) }) });
}
function migrateImageai(step) {
    var _a, _b, _c;
    var input = (_a = step.settings) === null || _a === void 0 ? void 0 : _a.input;
    var files = 'image' in input && !(0, shared_1.isNil)(input.image) ? [{ file: input.image }] : input.files;
    return __assign(__assign({}, step), { settings: __assign(__assign({}, step.settings), { pieceName: '@neotrix/piece-ai', pieceVersion: '0.0.2', input: __assign(__assign(__assign(__assign({}, input), { images: files }), migrateModel(input.provider, extractModelFromInput(input))), { resolution: undefined, advancedOptions: __assign(__assign({}, ((_b = input === null || input === void 0 ? void 0 : input.advancedOptions) !== null && _b !== void 0 ? _b : {})), { size: (_c = input === null || input === void 0 ? void 0 : input.resolution) !== null && _c !== void 0 ? _c : input === null || input === void 0 ? void 0 : input.size }) }) }) });
}
var modelIdToOpenRouter = {
    // Anthropic
    'claude-haiku-4-5-20251001': 'claude-haiku-4.5',
    'claude-sonnet-4-5-20250929': 'claude-sonnet-4.5',
    'claude-sonnet-4-20250514': 'claude-sonnet-4.5',
    'claude-3-5-haiku-20241022': 'claude-haiku-4.5',
    'claude-opus-4-1-20250805': 'claude-opus-4.1',
    'claude-3-7-sonnet-20250219': 'claude-sonnet-4.5',
    'claude-3-5-sonnet-latest': 'claude-sonnet-4.5',
    'claude-3-opus-20240229': 'claude-opus-4.1',
    'claude-3-sonnet-20240229': 'claude-sonnet-4.5',
    'claude-3-haiku-20240307': 'claude-haiku-4.5',
    // Google Gemini models
    'gemini-3-pro-preview': 'gemini-3-pro-preview',
    'gemini-2.5-pro': 'gemini-2.5-pro',
    'gemini-2.5-flash': 'gemini-2.5-flash',
    'gemini-2.5-flash-lite': 'gemini-2.5-flash-lite',
    'gemini-2.5-flash-lite-preview-06-17': 'gemini-2.5-flash-lite-preview-09-2025',
    'gemini-2.0-flash-lite': 'gemini-2.0-flash-lite-001',
    // OpenAI models
    'gpt-5-chat-latest': 'gpt-5-chat',
};
function extractModelFromInput(input) {
    var model = input === null || input === void 0 ? void 0 : input.model;
    if (typeof model === 'string') {
        return model;
    }
    return model === null || model === void 0 ? void 0 : model.modelId;
}
function migrateModel(provider, modelId) {
    var _a;
    if ((0, shared_1.isNil)(provider)) {
        return {
            provider: provider,
            model: modelId,
        };
    }
    var edition = system_1.system.getEdition();
    if (edition !== shared_1.NtEdition.CLOUD) {
        return {
            provider: provider,
            model: modelId,
        };
    }
    return {
        provider: shared_1.AIProviderName.NeoTrix,
        model: "".concat(provider.toLocaleLowerCase(), "/").concat((_a = modelIdToOpenRouter[modelId]) !== null && _a !== void 0 ? _a : modelId),
    };
}
