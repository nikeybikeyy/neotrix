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
exports.MigrateWebhook1709581196563 = void 0;
var system_1 = require("../../../helper/system/system");
var FLOW_VERSION_TABLE = 'flow_version';
var log = system_1.system.globalLogger();
var MigrateWebhook1709581196563 = /** @class */ (function () {
    function MigrateWebhook1709581196563() {
        this.name = 'MigrateWebhook1709581196563';
    }
    MigrateWebhook1709581196563.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var count, flowVersionsIds, _i, flowVersionsIds_1, id, flowVersion, step, isString, result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        log.info('MigrateWebhook1709581196563, started');
                        count = 0;
                        return [4 /*yield*/, queryRunner.query('SELECT id FROM flow_version')];
                    case 1:
                        flowVersionsIds = _a.sent();
                        _i = 0, flowVersionsIds_1 = flowVersionsIds;
                        _a.label = 2;
                    case 2:
                        if (!(_i < flowVersionsIds_1.length)) return [3 /*break*/, 6];
                        id = flowVersionsIds_1[_i].id;
                        return [4 /*yield*/, queryRunner.query('SELECT * FROM flow_version WHERE id = $1', [id])];
                    case 3:
                        flowVersion = (_a.sent())[0];
                        step = parseJson(flowVersion.trigger);
                        isString = typeof flowVersion.trigger === 'string';
                        if (!(step.type === 'WEBHOOK')) return [3 /*break*/, 5];
                        step.type = 'PIECE_TRIGGER';
                        step.settings = {
                            input: {},
                            'inputUiInfo': step.settings.inputUiInfo,
                            triggerName: 'catch_request',
                            pieceName: '@neotrix/piece-webhook',
                            pieceVersion: '0.0.1',
                            'pieceType': 'OFFICIAL',
                            'packageType': 'REGISTRY',
                        };
                        count++;
                        result = isString ? JSON.stringify(step) : step;
                        return [4 /*yield*/, queryRunner.query("UPDATE ".concat(FLOW_VERSION_TABLE, " SET trigger = $1 WHERE id = $2"), [result, flowVersion.id])];
                    case 4:
                        _a.sent();
                        _a.label = 5;
                    case 5:
                        _i++;
                        return [3 /*break*/, 2];
                    case 6:
                        log.info('MigrateWebhook1709581196563, migrated flows ' + count);
                        return [2 /*return*/];
                }
            });
        });
    };
    MigrateWebhook1709581196563.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var count, flowVersionsIds, _i, flowVersionsIds_2, id, flowVersion, step, isString, result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        log.info('rolling back MigrateWebhook1709581196563, started');
                        count = 0;
                        return [4 /*yield*/, queryRunner.query('SELECT id FROM flow_version')];
                    case 1:
                        flowVersionsIds = _a.sent();
                        _i = 0, flowVersionsIds_2 = flowVersionsIds;
                        _a.label = 2;
                    case 2:
                        if (!(_i < flowVersionsIds_2.length)) return [3 /*break*/, 6];
                        id = flowVersionsIds_2[_i].id;
                        return [4 /*yield*/, queryRunner.query('SELECT * FROM flow_version WHERE id = $1', [id])];
                    case 3:
                        flowVersion = (_a.sent())[0];
                        step = parseJson(flowVersion.trigger);
                        isString = typeof flowVersion.trigger === 'string';
                        if (!(step.type === 'PIECE_TRIGGER')) return [3 /*break*/, 5];
                        if (!(step.settings.pieceName === '@neotrix/piece-webhook')) return [3 /*break*/, 5];
                        step.type = 'WEBHOOK';
                        step.settings = {
                            'inputUiInfo': step.settings.inputUiInfo,
                        };
                        count++;
                        result = isString ? JSON.stringify(step) : step;
                        return [4 /*yield*/, queryRunner.query("UPDATE ".concat(FLOW_VERSION_TABLE, " SET trigger = $1 WHERE id = $2"), [result, flowVersion.id])];
                    case 4:
                        _a.sent();
                        _a.label = 5;
                    case 5:
                        _i++;
                        return [3 /*break*/, 2];
                    case 6:
                        log.info('rolling back  MigrateWebhook1709581196563, finished flows ' + count);
                        return [2 /*return*/];
                }
            });
        });
    };
    return MigrateWebhook1709581196563;
}());
exports.MigrateWebhook1709581196563 = MigrateWebhook1709581196563;
var parseJson = function (json) {
    try {
        return JSON.parse(json);
    }
    catch (e) {
        return json;
    }
};
