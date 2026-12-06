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
exports.ChangeVariableSyntax1683898241599 = void 0;
var system_1 = require("../../../helper/system/system");
var FLOW_VERSION_TABLE = 'flow_version';
var log = system_1.system.globalLogger();
var ChangeVariableSyntax1683898241599 = /** @class */ (function () {
    function ChangeVariableSyntax1683898241599() {
    }
    ChangeVariableSyntax1683898241599.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var flowVersions, count, _i, flowVersions_1, flowVersion, step, update;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        log.info('ChangeVariableSyntax1683898241599, started');
                        return [4 /*yield*/, queryRunner.query("SELECT * FROM ".concat(FLOW_VERSION_TABLE))];
                    case 1:
                        flowVersions = _a.sent();
                        count = 0;
                        _i = 0, flowVersions_1 = flowVersions;
                        _a.label = 2;
                    case 2:
                        if (!(_i < flowVersions_1.length)) return [3 /*break*/, 5];
                        flowVersion = flowVersions_1[_i];
                        step = flowVersion.trigger;
                        update = updateStep(step, true);
                        if (!update) return [3 /*break*/, 4];
                        count++;
                        return [4 /*yield*/, queryRunner.query("UPDATE ".concat(FLOW_VERSION_TABLE, " SET trigger = $1 WHERE id = $2"), [flowVersion.trigger, flowVersion.id])];
                    case 3:
                        _a.sent();
                        _a.label = 4;
                    case 4:
                        _i++;
                        return [3 /*break*/, 2];
                    case 5:
                        log.info("ChangeVariableSyntax1683898241599, updated ".concat(count, " flow versions"));
                        return [2 /*return*/];
                }
            });
        });
    };
    ChangeVariableSyntax1683898241599.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var flowVersions, count, _i, flowVersions_2, flowVersion, step, update;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        log.info('ChangeVariableSyntax1683898241599 down, started');
                        return [4 /*yield*/, queryRunner.query("SELECT * FROM ".concat(FLOW_VERSION_TABLE))];
                    case 1:
                        flowVersions = _a.sent();
                        count = 0;
                        _i = 0, flowVersions_2 = flowVersions;
                        _a.label = 2;
                    case 2:
                        if (!(_i < flowVersions_2.length)) return [3 /*break*/, 5];
                        flowVersion = flowVersions_2[_i];
                        step = flowVersion.trigger;
                        update = updateStep(step, false);
                        if (!update) return [3 /*break*/, 4];
                        count++;
                        return [4 /*yield*/, queryRunner.query("UPDATE ".concat(FLOW_VERSION_TABLE, " SET trigger = $1 WHERE id = $2"), [flowVersion.trigger, flowVersion.id])];
                    case 3:
                        _a.sent();
                        _a.label = 4;
                    case 4:
                        _i++;
                        return [3 /*break*/, 2];
                    case 5:
                        log.info("ChangeVariableSyntax1683898241599, down ".concat(count, " flow versions"));
                        return [2 /*return*/];
                }
            });
        });
    };
    return ChangeVariableSyntax1683898241599;
}());
exports.ChangeVariableSyntax1683898241599 = ChangeVariableSyntax1683898241599;
function updateStep(step, forward) {
    var update = false;
    while (step) {
        if (step.settings.input) {
            step.settings.input = traverse(step.settings.input, forward);
            update = true;
        }
        if (step.onSuccessAction) {
            var result = updateStep(step.onSuccessAction, forward);
            update = update || result;
        }
        if (step.onFailureAction) {
            var result = updateStep(step.onFailureAction, forward);
            update = update || result;
        }
        if (step.firstLoopAction) {
            var result = updateStep(step.firstLoopAction, forward);
            update = update || result;
        }
        step = step.nextAction;
    }
    return update;
}
function traverse(input, forward) {
    if (input === undefined || input === null) {
        return input;
    }
    if (typeof input === 'string') {
        if (forward) {
            // Replace anything ${var.asd } to {{ var.asd }}
            return input.replace(/\$\{([^}]+)\}/g, '{{$1}}');
        }
        else {
            // Revert above change
            return input.replace(/\{\{([^}]+)\}\}/g, '${$1}');
        }
    }
    else if (Array.isArray(input)) {
        return input.map(function (item) { return traverse(item, forward); });
    }
    else if (typeof input === 'object') {
        var result = {};
        for (var _i = 0, _a = Object.entries(input); _i < _a.length; _i++) {
            var _b = _a[_i], key = _b[0], value = _b[1];
            result[key] = traverse(value, forward);
        }
        return result;
    }
    return input;
}
