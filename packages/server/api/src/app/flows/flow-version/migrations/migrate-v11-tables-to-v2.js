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
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.migrateV11TablesToV2 = void 0;
var shared_1 = require("@neotrix/shared");
var typeorm_1 = require("typeorm");
var repo_factory_1 = require("../../../core/db/repo-factory");
var field_entity_1 = require("../../../tables/field/field.entity");
var fieldRepo = (0, repo_factory_1.repoFactory)(field_entity_1.FieldEntity);
var TABLES_PIECE_NAME = '@neotrix/piece-tables';
var TARGET_ACTIONS = ['tables-create-records', 'tables-update-record'];
function collectFieldIdsFromFlow(flowVersion) {
    var fieldIds = [];
    shared_1.flowStructureUtil.getAllSteps(flowVersion.trigger).forEach(function (step) {
        var _a;
        if (step.type !== shared_1.FlowActionType.PIECE || step.settings.pieceName !== TABLES_PIECE_NAME || !step.settings.pieceVersion.includes('0.1.')) {
            return;
        }
        var actionName = step.settings.actionName;
        if (!actionName || !TARGET_ACTIONS.includes(actionName)) {
            return;
        }
        var input = (_a = step.settings) === null || _a === void 0 ? void 0 : _a.input;
        var values = input === null || input === void 0 ? void 0 : input.values;
        var fieldsValues = actionName === 'tables-create-records' ? values === null || values === void 0 ? void 0 : values.values : values;
        if (!fieldsValues) {
            return;
        }
        if (Array.isArray(fieldsValues)) {
            for (var _i = 0, fieldsValues_1 = fieldsValues; _i < fieldsValues_1.length; _i++) {
                var fieldValue = fieldsValues_1[_i];
                for (var _b = 0, _c = Object.entries(fieldValue); _b < _c.length; _b++) {
                    var _d = _c[_b], fieldId = _d[0], _value = _d[1];
                    fieldIds.push(fieldId);
                }
            }
        }
        else {
            for (var _e = 0, _f = Object.keys(fieldsValues); _e < _f.length; _e++) {
                var fieldId = _f[_e];
                fieldIds.push(fieldId);
            }
        }
    });
    return fieldIds;
}
exports.migrateV11TablesToV2 = {
    targetSchemaVersion: '11',
    migrate: function (flowVersion) { return __awaiter(void 0, void 0, void 0, function () {
        var fieldIds, fields, fieldIdToExternalId, _i, fields_1, field, newVersion;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    fieldIds = collectFieldIdsFromFlow(flowVersion);
                    return [4 /*yield*/, fieldRepo().find({
                            where: { id: (0, typeorm_1.In)(__spreadArray([], fieldIds, true)) },
                        })];
                case 1:
                    fields = _a.sent();
                    fieldIdToExternalId = {};
                    for (_i = 0, fields_1 = fields; _i < fields_1.length; _i++) {
                        field = fields_1[_i];
                        fieldIdToExternalId[field.id] = field.externalId;
                    }
                    newVersion = shared_1.flowStructureUtil.transferFlow(flowVersion, function (step) {
                        var _a;
                        if (!isTablesStep(step)) {
                            return step;
                        }
                        var actionName = step.settings.actionName;
                        var justUpgradePiece = !isOldTablesStep(step) || (0, shared_1.isNil)(actionName) || !TARGET_ACTIONS.includes(actionName);
                        var input = (_a = step.settings) === null || _a === void 0 ? void 0 : _a.input;
                        var values = input === null || input === void 0 ? void 0 : input.values;
                        var fieldsValue = actionName === 'tables-create-records' ? values === null || values === void 0 ? void 0 : values.values : values;
                        if (justUpgradePiece || !fieldsValue) {
                            return __assign(__assign({}, step), { settings: __assign(__assign({}, step.settings), { pieceVersion: '0.2.10' }) });
                        }
                        var stepSettings = JSON.stringify(__assign(__assign({}, step.settings), { pieceVersion: '0.2.10' }));
                        for (var _i = 0, _b = Object.entries(fieldIdToExternalId); _i < _b.length; _i++) {
                            var _c = _b[_i], fieldId = _c[0], externalId = _c[1];
                            stepSettings = stepSettings.replaceAll("\"".concat(fieldId, "\""), "\"".concat(externalId, "\""));
                        }
                        return __assign(__assign({}, step), { settings: JSON.parse(stepSettings) });
                    });
                    return [2 /*return*/, __assign(__assign({}, newVersion), { schemaVersion: '12' })];
            }
        });
    }); },
};
function isTablesStep(step) {
    return step.type === shared_1.FlowActionType.PIECE && step.settings.pieceName === TABLES_PIECE_NAME && (step.settings.pieceVersion.includes('0.1.') || step.settings.pieceVersion.includes('0.2.'));
}
function isOldTablesStep(step) {
    return isTablesStep(step) && step.settings.pieceVersion.includes('0.1.');
}
