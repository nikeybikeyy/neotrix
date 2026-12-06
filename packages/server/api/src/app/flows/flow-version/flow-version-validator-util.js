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
exports.flowVersionValidationUtil = void 0;
var pieces_framework_1 = require("@neotrix/pieces-framework");
var shared_1 = require("@neotrix/shared");
var typebox_1 = require("@sinclair/typebox");
var compiler_1 = require("@sinclair/typebox/compiler");
var piece_metadata_service_1 = require("../../pieces/metadata/piece-metadata-service");
var loopSettingsValidator = compiler_1.TypeCompiler.Compile(typebox_1.Type.Intersect([shared_1.LoopOnItemsActionSettings, typebox_1.Type.Object({
        items: typebox_1.Type.String({
            minLength: 1,
        }),
    })]));
var routerSettingsValidator = compiler_1.TypeCompiler.Compile(shared_1.RouterActionSettingsWithValidation);
var flowVersionValidationUtil = function (log) { return ({
    prepareRequest: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var clonedRequest, _c, _d, result, _e, result, _f, result;
            var platformId = _b.platformId, request = _b.request;
            return __generator(this, function (_g) {
                switch (_g.label) {
                    case 0:
                        clonedRequest = JSON.parse(JSON.stringify(request));
                        _c = clonedRequest.type;
                        switch (_c) {
                            case shared_1.FlowOperationType.ADD_ACTION: return [3 /*break*/, 1];
                            case shared_1.FlowOperationType.UPDATE_ACTION: return [3 /*break*/, 8];
                            case shared_1.FlowOperationType.UPDATE_TRIGGER: return [3 /*break*/, 15];
                        }
                        return [3 /*break*/, 20];
                    case 1:
                        _d = clonedRequest.request.action.type;
                        switch (_d) {
                            case shared_1.FlowActionType.LOOP_ON_ITEMS: return [3 /*break*/, 2];
                            case shared_1.FlowActionType.PIECE: return [3 /*break*/, 3];
                            case shared_1.FlowActionType.ROUTER: return [3 /*break*/, 5];
                            case shared_1.FlowActionType.CODE: return [3 /*break*/, 6];
                        }
                        return [3 /*break*/, 7];
                    case 2:
                        clonedRequest.request.action.valid = loopSettingsValidator.Check(clonedRequest.request.action.settings);
                        return [3 /*break*/, 7];
                    case 3: return [4 /*yield*/, validateAction({ settings: clonedRequest.request.action.settings, platformId: platformId, log: log })];
                    case 4:
                        result = _g.sent();
                        clonedRequest.request.action.valid = result.valid;
                        if (!(0, shared_1.isNil)(result.cleanInput)) {
                            clonedRequest.request.action.settings.input = result.cleanInput;
                        }
                        return [3 /*break*/, 7];
                    case 5:
                        clonedRequest.request.action.valid = routerSettingsValidator.Check(clonedRequest.request.action.settings);
                        return [3 /*break*/, 7];
                    case 6:
                        {
                            return [3 /*break*/, 7];
                        }
                        _g.label = 7;
                    case 7: return [3 /*break*/, 21];
                    case 8:
                        _e = clonedRequest.request.type;
                        switch (_e) {
                            case shared_1.FlowActionType.LOOP_ON_ITEMS: return [3 /*break*/, 9];
                            case shared_1.FlowActionType.PIECE: return [3 /*break*/, 10];
                            case shared_1.FlowActionType.ROUTER: return [3 /*break*/, 12];
                            case shared_1.FlowActionType.CODE: return [3 /*break*/, 13];
                        }
                        return [3 /*break*/, 14];
                    case 9:
                        clonedRequest.request.valid = loopSettingsValidator.Check(clonedRequest.request.settings);
                        return [3 /*break*/, 14];
                    case 10: return [4 /*yield*/, validateAction({ settings: clonedRequest.request.settings, platformId: platformId, log: log })];
                    case 11:
                        result = _g.sent();
                        clonedRequest.request.valid = result.valid;
                        if (!(0, shared_1.isNil)(result.cleanInput)) {
                            clonedRequest.request.settings.input = result.cleanInput;
                        }
                        return [3 /*break*/, 14];
                    case 12:
                        clonedRequest.request.valid = routerSettingsValidator.Check(clonedRequest.request.settings);
                        return [3 /*break*/, 14];
                    case 13:
                        {
                            return [3 /*break*/, 14];
                        }
                        _g.label = 14;
                    case 14: return [3 /*break*/, 21];
                    case 15:
                        _f = clonedRequest.request.type;
                        switch (_f) {
                            case shared_1.FlowTriggerType.EMPTY: return [3 /*break*/, 16];
                            case shared_1.FlowTriggerType.PIECE: return [3 /*break*/, 17];
                        }
                        return [3 /*break*/, 19];
                    case 16:
                        clonedRequest.request.valid = false;
                        return [3 /*break*/, 19];
                    case 17: return [4 /*yield*/, validateTrigger({ settings: clonedRequest.request.settings, platformId: platformId, log: log })];
                    case 18:
                        result = _g.sent();
                        clonedRequest.request.valid = result.valid;
                        if (result.valid && result.cleanInput) {
                            clonedRequest.request.settings.input = result.cleanInput;
                        }
                        return [3 /*break*/, 19];
                    case 19: return [3 /*break*/, 21];
                    case 20: return [3 /*break*/, 21];
                    case 21: return [2 /*return*/, clonedRequest];
                }
            });
        });
    },
}); };
exports.flowVersionValidationUtil = flowVersionValidationUtil;
function validateAction(_a) {
    return __awaiter(this, arguments, void 0, function (_b) {
        var piece, action, props;
        var settings = _b.settings, platformId = _b.platformId, log = _b.log;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    if ((0, shared_1.isNil)(settings.pieceName) ||
                        (0, shared_1.isNil)(settings.pieceVersion) ||
                        (0, shared_1.isNil)(settings.actionName) ||
                        (0, shared_1.isNil)(settings.input)) {
                        return [2 /*return*/, { valid: false }];
                    }
                    return [4 /*yield*/, (0, piece_metadata_service_1.pieceMetadataService)(log).getOrThrow({
                            platformId: platformId,
                            name: settings.pieceName,
                            version: settings.pieceVersion,
                        })];
                case 1:
                    piece = _c.sent();
                    if ((0, shared_1.isNil)(piece)) {
                        return [2 /*return*/, { valid: false }];
                    }
                    action = piece.actions[settings.actionName];
                    if ((0, shared_1.isNil)(action)) {
                        return [2 /*return*/, { valid: false }];
                    }
                    props = __assign({}, action.props);
                    return [2 /*return*/, validateProps(props, settings.input, piece.auth, action.requireAuth)];
            }
        });
    });
}
function validateTrigger(_a) {
    return __awaiter(this, arguments, void 0, function (_b) {
        var piece, trigger, props;
        var settings = _b.settings, platformId = _b.platformId, log = _b.log;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    if ((0, shared_1.isNil)(settings.pieceName) ||
                        (0, shared_1.isNil)(settings.pieceVersion) ||
                        (0, shared_1.isNil)(settings.triggerName) ||
                        (0, shared_1.isNil)(settings.input)) {
                        return [2 /*return*/, { valid: false }];
                    }
                    return [4 /*yield*/, (0, piece_metadata_service_1.pieceMetadataService)(log).getOrThrow({
                            platformId: platformId,
                            name: settings.pieceName,
                            version: settings.pieceVersion,
                        })];
                case 1:
                    piece = _c.sent();
                    if ((0, shared_1.isNil)(piece)) {
                        return [2 /*return*/, { valid: false }];
                    }
                    trigger = piece.triggers[settings.triggerName];
                    if ((0, shared_1.isNil)(trigger)) {
                        return [2 /*return*/, { valid: false }];
                    }
                    props = __assign({}, trigger.props);
                    return [2 /*return*/, validateProps(props, settings.input, piece.auth, trigger.requireAuth)];
            }
        });
    });
}
function validateProps(props, input, auth, 
//if require auth is not defined, we default to true, because at first all auth was required
requireAuth) {
    if (requireAuth === void 0) { requireAuth = true; }
    var propsWithAuthSchema = pieces_framework_1.piecePropertiesUtils.buildSchema(props, auth, requireAuth);
    var inputValidator = compiler_1.TypeCompiler.Compile(propsWithAuthSchema);
    var cleanInput = !(0, shared_1.isNil)(input) ? Object.fromEntries(Object.keys(propsWithAuthSchema.properties).map(function (key) { return [key, input === null || input === void 0 ? void 0 : input[key]]; })) : undefined;
    return {
        valid: inputValidator.Check(cleanInput),
        cleanInput: cleanInput,
    };
}
