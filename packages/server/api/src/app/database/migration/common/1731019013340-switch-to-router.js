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
exports.SwitchToRouter1731019013340 = void 0;
var system_1 = require("../../../helper/system/system");
var log = system_1.system.globalLogger();
var SwitchToRouter1731019013340 = /** @class */ (function () {
    function SwitchToRouter1731019013340() {
    }
    SwitchToRouter1731019013340.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var flowVersionIds, updatedFlows, _i, flowVersionIds_1, id, flowVersion, trigger, originalStepCount, updatedTrigger, updatedStepCount;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query('SELECT id FROM flow_version WHERE "schemaVersion" IS NULL')];
                    case 1:
                        flowVersionIds = _a.sent();
                        log.info('SwitchToRouter1731019013340: found ' +
                            flowVersionIds.length +
                            ' versions');
                        updatedFlows = 0;
                        _i = 0, flowVersionIds_1 = flowVersionIds;
                        _a.label = 2;
                    case 2:
                        if (!(_i < flowVersionIds_1.length)) return [3 /*break*/, 6];
                        id = flowVersionIds_1[_i].id;
                        return [4 /*yield*/, queryRunner.query('SELECT * FROM flow_version WHERE id = $1', [id])];
                    case 3:
                        flowVersion = _a.sent();
                        if (!(flowVersion.length > 0)) return [3 /*break*/, 5];
                        trigger = typeof flowVersion[0].trigger === 'string' ? JSON.parse(flowVersion[0].trigger) : flowVersion[0].trigger;
                        originalStepCount = countSteps(trigger);
                        updatedTrigger = traverseAndUpdateSubFlow(convertBranchToRouter, JSON.parse(JSON.stringify(trigger)));
                        updatedStepCount = countSteps(updatedTrigger);
                        if (originalStepCount !== updatedStepCount) {
                            throw new Error("Step count mismatch for flow ".concat(id, ": original=").concat(originalStepCount, ", updated=").concat(updatedStepCount));
                        }
                        if (hasBranchType(updatedTrigger)) {
                            throw new Error("Flow ".concat(id, " still contains BRANCH type after migration"));
                        }
                        return [4 /*yield*/, queryRunner.query('UPDATE flow_version SET trigger = $1, "schemaVersion" = $2 WHERE id = $3', [JSON.stringify(updatedTrigger), '1', flowVersion[0].id])];
                    case 4:
                        _a.sent();
                        updatedFlows++;
                        _a.label = 5;
                    case 5:
                        _i++;
                        return [3 /*break*/, 2];
                    case 6:
                        log.info({
                            name: 'SwitchToRouter1731019013340: up',
                            updatedFlows: updatedFlows,
                        });
                        return [2 /*return*/];
                }
            });
        });
    };
    SwitchToRouter1731019013340.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                throw new Error('SwitchToRouter1731019013340: down - no rollback supported');
            });
        });
    };
    return SwitchToRouter1731019013340;
}());
exports.SwitchToRouter1731019013340 = SwitchToRouter1731019013340;
var countSteps = function (step) {
    if (!step)
        return 0;
    var count = 1;
    switch (step.type) {
        case 'ROUTER':
            count += step.children.reduce(function (acc, child) { return acc + countSteps(child); }, 0);
            break;
        case 'BRANCH':
            count += countSteps(step.onSuccessAction) + countSteps(step.onFailureAction);
            break;
        case 'LOOP_ON_ITEMS':
            count += countSteps(step.firstLoopAction);
            break;
        default:
            break;
    }
    count += countSteps(step.nextAction);
    return count;
};
var hasBranchType = function (step) {
    if (!step)
        return false;
    if (step.type === 'BRANCH')
        return true;
    var hasBranch = false;
    switch (step.type) {
        case 'ROUTER':
            hasBranch = step.children.some(function (child) { return hasBranchType(child); });
            break;
        case 'LOOP_ON_ITEMS':
            hasBranch = hasBranchType(step.firstLoopAction);
            break;
        default:
            break;
    }
    if (hasBranchType(step.nextAction)) {
        return true;
    }
    return hasBranch;
};
var traverseAndUpdateSubFlow = function (updater, root) {
    if (!root) {
        return undefined;
    }
    var clonedRoot = JSON.parse(JSON.stringify(root));
    switch (clonedRoot.type) {
        case 'ROUTER':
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
        case 'BRANCH':
            clonedRoot.onSuccessAction = clonedRoot.onSuccessAction ?
                traverseAndUpdateSubFlow(updater, clonedRoot.onSuccessAction) : undefined;
            clonedRoot.onFailureAction = clonedRoot.onFailureAction ?
                traverseAndUpdateSubFlow(updater, clonedRoot.onFailureAction) : undefined;
            updater(clonedRoot);
            break;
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
var convertBranchToRouter = function (step) {
    if (step.type === 'BRANCH') {
        step.type = 'ROUTER';
        step.settings = {
            branches: [
                {
                    conditions: step.settings.conditions,
                    branchType: 'CONDITION',
                    branchName: 'On Success',
                },
                {
                    branchType: 'FALLBACK',
                    branchName: 'Otherwise',
                },
            ],
            executionType: 'EXECUTE_FIRST_MATCH',
            inputUiInfo: {
                sampleDataFileId: undefined,
                sampleDataInputFileId: undefined,
                lastTestDate: undefined,
                customizedInputs: undefined,
                currentSelectedData: undefined,
            },
        };
        step.children = [step.onSuccessAction, step.onFailureAction];
        step.onSuccessAction = undefined;
        step.onFailureAction = undefined;
    }
};
