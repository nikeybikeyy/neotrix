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
exports.ChangeExternalIdsForTables1747346473001 = void 0;
var system_1 = require("../../../helper/system/system");
var log = system_1.system.globalLogger();
var ChangeExternalIdsForTables1747346473001 = /** @class */ (function () {
    function ChangeExternalIdsForTables1747346473001() {
        this.name = 'ChangeExternalIdsForTables1747346473001';
    }
    ChangeExternalIdsForTables1747346473001.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var flowVersionIds, updatedFlows, _i, flowVersionIds_1, id, flowVersion, trigger, updated;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            UPDATE \"table\" SET \"externalId\" = \"id\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('SELECT id FROM "flow_version" WHERE CAST("trigger" AS TEXT) LIKE \'%@neotrix/piece-tables%\'')];
                    case 2:
                        flowVersionIds = _a.sent();
                        log.info('ChangeExternalIdsForTables1747346473001: found ' +
                            flowVersionIds.length +
                            ' versions');
                        updatedFlows = 0;
                        _i = 0, flowVersionIds_1 = flowVersionIds;
                        _a.label = 3;
                    case 3:
                        if (!(_i < flowVersionIds_1.length)) return [3 /*break*/, 8];
                        id = flowVersionIds_1[_i].id;
                        return [4 /*yield*/, queryRunner.query('SELECT * FROM flow_version WHERE id = $1', [id])];
                    case 4:
                        flowVersion = _a.sent();
                        if (!(flowVersion.length > 0)) return [3 /*break*/, 6];
                        trigger = typeof flowVersion[0].trigger === 'string' ? JSON.parse(flowVersion[0].trigger) : flowVersion[0].trigger;
                        updated = traverseAndUpdateSubFlow(updateVersionOfTablesStep, trigger);
                        if (!updated) return [3 /*break*/, 6];
                        return [4 /*yield*/, queryRunner.connection.getRepository('flow_version').update(flowVersion[0].id, { trigger: updated })];
                    case 5:
                        _a.sent();
                        _a.label = 6;
                    case 6:
                        updatedFlows++;
                        if (updatedFlows % 100 === 0) {
                            log.info('ChangeExternalIdsForTables1747346473001: ' +
                                updatedFlows +
                                ' flows updated');
                        }
                        _a.label = 7;
                    case 7:
                        _i++;
                        return [3 /*break*/, 3];
                    case 8:
                        log.info('ChangeExternalIdsForTables1747346473001: up');
                        return [2 /*return*/];
                }
            });
        });
    };
    ChangeExternalIdsForTables1747346473001.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var flowVersionIds, updatedFlows, _i, flowVersionIds_2, id, flowVersion, trigger, updated;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query('SELECT id FROM "flow_version" WHERE CAST("trigger" AS TEXT) LIKE \'%@neotrix/piece-tables%\'')];
                    case 1:
                        flowVersionIds = _a.sent();
                        log.info('ChangeExternalIdsForTables1747346473001 down: found ' +
                            flowVersionIds.length +
                            ' versions');
                        updatedFlows = 0;
                        _i = 0, flowVersionIds_2 = flowVersionIds;
                        _a.label = 2;
                    case 2:
                        if (!(_i < flowVersionIds_2.length)) return [3 /*break*/, 7];
                        id = flowVersionIds_2[_i].id;
                        return [4 /*yield*/, queryRunner.query('SELECT * FROM flow_version WHERE id = $1', [id])];
                    case 3:
                        flowVersion = _a.sent();
                        if (!(flowVersion.length > 0)) return [3 /*break*/, 5];
                        trigger = typeof flowVersion[0].trigger === 'string' ? JSON.parse(flowVersion[0].trigger) : flowVersion[0].trigger;
                        updated = traverseAndUpdateSubFlow(downgradeVersionOfTablesStep, trigger);
                        if (!updated) return [3 /*break*/, 5];
                        return [4 /*yield*/, queryRunner.connection.getRepository('flow_version').update(flowVersion[0].id, { trigger: updated })];
                    case 4:
                        _a.sent();
                        _a.label = 5;
                    case 5:
                        updatedFlows++;
                        if (updatedFlows % 100 === 0) {
                            log.info('ChangeExternalIdsForTables1747346473001 down: ' +
                                updatedFlows +
                                ' flows updated');
                        }
                        _a.label = 6;
                    case 6:
                        _i++;
                        return [3 /*break*/, 2];
                    case 7:
                        log.info('ChangeExternalIdsForTables1747346473001: down');
                        return [2 /*return*/];
                }
            });
        });
    };
    return ChangeExternalIdsForTables1747346473001;
}());
exports.ChangeExternalIdsForTables1747346473001 = ChangeExternalIdsForTables1747346473001;
var traverseAndUpdateSubFlow = function (updater, root) {
    if (!root) {
        return undefined;
    }
    var clonedRoot = updater(root);
    switch (clonedRoot.type) {
        case 'ROUTER': {
            var updatedChildren = [];
            for (var _i = 0, _a = clonedRoot.children; _i < _a.length; _i++) {
                var branch = _a[_i];
                if (branch) {
                    var branchUpdated = traverseAndUpdateSubFlow(updater, branch);
                    updatedChildren.push(branchUpdated !== null && branchUpdated !== void 0 ? branchUpdated : null);
                }
                else {
                    updatedChildren.push(null);
                }
            }
            clonedRoot.children = updatedChildren;
            break;
        }
        case 'LOOP_ON_ITEMS':
            clonedRoot.firstLoopAction = clonedRoot.firstLoopAction ?
                traverseAndUpdateSubFlow(updater, clonedRoot.firstLoopAction) : undefined;
            break;
        case 'PIECE':
        case 'PIECE_TRIGGER':
            break;
        default:
            break;
    }
    clonedRoot.nextAction = clonedRoot.nextAction ?
        traverseAndUpdateSubFlow(updater, clonedRoot.nextAction) : undefined;
    return clonedRoot;
};
var updateVersionOfTablesStep = function (step) {
    if ((step.type === 'PIECE' || step.type === 'PIECE_TRIGGER') && step.settings.pieceName === '@neotrix/piece-tables') {
        step.settings.pieceVersion = '0.1.0';
    }
    return step;
};
var downgradeVersionOfTablesStep = function (step) {
    if ((step.type === 'PIECE' || step.type === 'PIECE_TRIGGER') && step.settings.pieceName === '@neotrix/piece-tables') {
        step.settings.pieceVersion = '0.0.6';
    }
    return step;
};
