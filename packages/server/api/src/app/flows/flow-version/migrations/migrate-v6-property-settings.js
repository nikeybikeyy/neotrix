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
exports.migratePropertySettingsV6 = void 0;
var shared_1 = require("@neotrix/shared");
exports.migratePropertySettingsV6 = {
    targetSchemaVersion: '6',
    migrate: function (flowVersion) { return __awaiter(void 0, void 0, void 0, function () {
        var newVersion;
        return __generator(this, function (_a) {
            newVersion = shared_1.flowStructureUtil.transferFlow(flowVersion, function (step) {
                var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r;
                var input = (_b = (_a = step.settings) === null || _a === void 0 ? void 0 : _a.input) !== null && _b !== void 0 ? _b : {};
                var sampleDataFileId = (_d = (_c = step.settings) === null || _c === void 0 ? void 0 : _c.inputUiInfo) === null || _d === void 0 ? void 0 : _d.sampleDataFileId;
                var sampleDataInputFileId = (_f = (_e = step.settings) === null || _e === void 0 ? void 0 : _e.inputUiInfo) === null || _f === void 0 ? void 0 : _f.sampleDataInputFileId;
                var lastTestDate = (_h = (_g = step.settings) === null || _g === void 0 ? void 0 : _g.inputUiInfo) === null || _h === void 0 ? void 0 : _h.lastTestDate;
                var schema = (_j = step.settings) === null || _j === void 0 ? void 0 : _j.schema;
                var customLogoUrl = (_o = (_m = (_l = (_k = step.settings) === null || _k === void 0 ? void 0 : _k.inputUiInfo) === null || _l === void 0 ? void 0 : _l.customizedInputs) === null || _m === void 0 ? void 0 : _m.logoUrl) !== null && _o !== void 0 ? _o : (('customLogoUrl' in step && step.customLogoUrl) ? step.customLogoUrl : undefined);
                var customizedInputs = (_r = (_q = (_p = step.settings) === null || _p === void 0 ? void 0 : _p.inputUiInfo) === null || _q === void 0 ? void 0 : _q.customizedInputs) !== null && _r !== void 0 ? _r : {};
                return __assign(__assign({}, step), { settings: __assign(__assign({}, step.settings), { customLogoUrl: customLogoUrl, sampleDataSettings: {
                            sampleDataFileId: sampleDataFileId,
                            sampleDataInputFileId: sampleDataInputFileId,
                            lastTestDate: lastTestDate,
                        }, propertySettings: Object.fromEntries(Object.entries(input).map(function (_a) {
                            var _b;
                            var key = _a[0];
                            return [key, {
                                    type: (customizedInputs === null || customizedInputs === void 0 ? void 0 : customizedInputs[key]) ? shared_1.PropertyExecutionType.DYNAMIC : shared_1.PropertyExecutionType.MANUAL,
                                    schema: (_b = schema === null || schema === void 0 ? void 0 : schema[key]) !== null && _b !== void 0 ? _b : undefined,
                                }];
                        })), inputUiInfo: undefined }) });
            });
            return [2 /*return*/, __assign(__assign({}, newVersion), { schemaVersion: '7' })];
        });
    }); },
};
