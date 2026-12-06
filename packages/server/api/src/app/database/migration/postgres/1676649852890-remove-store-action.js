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
exports.removeStoreAction1676649852890 = void 0;
var system_1 = require("../../../helper/system/system");
var log = system_1.system.globalLogger();
var removeStoreAction1676649852890 = /** @class */ (function () {
    function removeStoreAction1676649852890() {
    }
    removeStoreAction1676649852890.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var flowVersions, count, i, currentFlowVersion, action, changed, operation, key, value;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        log.info('Running migration removeStoreAction1676649852890');
                        return [4 /*yield*/, queryRunner.query('SELECT * FROM flow_version')];
                    case 1:
                        flowVersions = _b.sent();
                        count = 0;
                        i = 0;
                        _b.label = 2;
                    case 2:
                        if (!(i < flowVersions.length)) return [3 /*break*/, 5];
                        currentFlowVersion = flowVersions[i];
                        action = (_a = currentFlowVersion.trigger) === null || _a === void 0 ? void 0 : _a.nextAction;
                        changed = false;
                        while (action !== undefined && action !== null) {
                            if (action.type === 'STORAGE') {
                                action.type = 'PIECE';
                                operation = action.settings.operation === 'GET' ? 'get' : 'put';
                                key = action.settings.key;
                                value = action.settings.value;
                                count++;
                                action.settings = {
                                    pieceName: 'storage',
                                    actionName: operation,
                                    input: {
                                        key: key,
                                        value: value,
                                    },
                                    inputUiInfo: {},
                                };
                                changed = true;
                            }
                            action = action.nextAction;
                        }
                        if (!changed) return [3 /*break*/, 4];
                        return [4 /*yield*/, queryRunner.query("UPDATE flow_version SET trigger = '".concat(JSON.stringify(currentFlowVersion.trigger), "' WHERE id = ").concat(currentFlowVersion.id))];
                    case 3:
                        _b.sent();
                        _b.label = 4;
                    case 4:
                        ++i;
                        return [3 /*break*/, 2];
                    case 5:
                        log.info('Finished running migration removeStoreAction1676649852890, changed ' +
                            count +
                            ' actions');
                        return [2 /*return*/];
                }
            });
        });
    };
    removeStoreAction1676649852890.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var flowVersions, i, currentFlowVersion, changed, action;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, queryRunner.query('SELECT * FROM flow_version')];
                    case 1:
                        flowVersions = _b.sent();
                        i = 0;
                        _b.label = 2;
                    case 2:
                        if (!(i < flowVersions.length)) return [3 /*break*/, 5];
                        currentFlowVersion = flowVersions[i];
                        changed = false;
                        action = (_a = currentFlowVersion.trigger) === null || _a === void 0 ? void 0 : _a.nextAction;
                        while (action !== undefined && action !== null) {
                            if (action.type === 'PIECE' &&
                                action.settings.pieceName === 'storage') {
                                action.type = 'STORAGE';
                                action.settings = {
                                    operation: action.setings.operation.toUpperCase(),
                                    key: action.settings.key,
                                    value: action.settings.value,
                                };
                                changed = true;
                            }
                            action = action.nextAction;
                        }
                        if (!changed) return [3 /*break*/, 4];
                        return [4 /*yield*/, queryRunner.query("UPDATE flow_version SET trigger = '".concat(JSON.stringify(currentFlowVersion.trigger), "' WHERE id = ").concat(currentFlowVersion.id))];
                    case 3:
                        _b.sent();
                        _b.label = 4;
                    case 4:
                        ++i;
                        return [3 /*break*/, 2];
                    case 5: return [2 /*return*/];
                }
            });
        });
    };
    return removeStoreAction1676649852890;
}());
exports.removeStoreAction1676649852890 = removeStoreAction1676649852890;
