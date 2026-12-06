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
exports.AddPieceTypeAndPackageTypeToFlowTemplate1696245170062 = void 0;
var shared_1 = require("@neotrix/shared");
var system_1 = require("../../../helper/system/system");
var database_common_1 = require("../../database-common");
var log = system_1.system.globalLogger();
var AddPieceTypeAndPackageTypeToFlowTemplate1696245170062 = /** @class */ (function () {
    function AddPieceTypeAndPackageTypeToFlowTemplate1696245170062() {
    }
    AddPieceTypeAndPackageTypeToFlowTemplate1696245170062.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var connection, templates, _i, templates_1, template, updated;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if ((0, database_common_1.isNotOneOfTheseEditions)([shared_1.NtEdition.CLOUD])) {
                            return [2 /*return*/];
                        }
                        connection = queryRunner.connection;
                        return [4 /*yield*/, connection.query('SELECT * FROM flow_template')];
                    case 1:
                        templates = _a.sent();
                        _i = 0, templates_1 = templates;
                        _a.label = 2;
                    case 2:
                        if (!(_i < templates_1.length)) return [3 /*break*/, 5];
                        template = templates_1[_i];
                        updated = traverseAndUpdateSubFlow(addPackageTypeAndPieceTypeToPieceStepSettings, template.template.trigger);
                        if (!updated) return [3 /*break*/, 4];
                        return [4 /*yield*/, connection.query('UPDATE flow_template SET template = $1 WHERE id = $2', [template.template, template.id])];
                    case 3:
                        _a.sent();
                        _a.label = 4;
                    case 4:
                        _i++;
                        return [3 /*break*/, 2];
                    case 5:
                        log.info('AddPieceTypeAndPackageTypeToFlowTemplate1696245170062: up');
                        return [2 /*return*/];
                }
            });
        });
    };
    AddPieceTypeAndPackageTypeToFlowTemplate1696245170062.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var connection, templates, _i, templates_2, template, updated;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if ((0, database_common_1.isNotOneOfTheseEditions)([shared_1.NtEdition.CLOUD])) {
                            return [2 /*return*/];
                        }
                        connection = queryRunner.connection;
                        return [4 /*yield*/, connection.query('SELECT * FROM flow_template')];
                    case 1:
                        templates = _a.sent();
                        _i = 0, templates_2 = templates;
                        _a.label = 2;
                    case 2:
                        if (!(_i < templates_2.length)) return [3 /*break*/, 5];
                        template = templates_2[_i];
                        updated = traverseAndUpdateSubFlow(removePackageTypeAndPieceTypeFromPieceStepSettings, template.template.trigger);
                        if (!updated) return [3 /*break*/, 4];
                        return [4 /*yield*/, connection.query('UPDATE flow_template SET template = $1 WHERE id = $2', [template.template, template.id])];
                    case 3:
                        _a.sent();
                        _a.label = 4;
                    case 4:
                        _i++;
                        return [3 /*break*/, 2];
                    case 5:
                        log.info('AddPieceTypeAndPackageTypeToFlowTemplate1696245170062: down');
                        return [2 /*return*/];
                }
            });
        });
    };
    return AddPieceTypeAndPackageTypeToFlowTemplate1696245170062;
}());
exports.AddPieceTypeAndPackageTypeToFlowTemplate1696245170062 = AddPieceTypeAndPackageTypeToFlowTemplate1696245170062;
var traverseAndUpdateSubFlow = function (updater, root) {
    if (!root) {
        return false;
    }
    var updated = false;
    switch (root.type) {
        case 'BRANCH':
            updated =
                traverseAndUpdateSubFlow(updater, root.onSuccessAction) || updated;
            updated =
                traverseAndUpdateSubFlow(updater, root.onFailureAction) || updated;
            break;
        case 'LOOP_ON_ITEMS':
            updated =
                traverseAndUpdateSubFlow(updater, root.firstLoopAction) || updated;
            break;
        case 'PIECE':
        case 'PIECE_TRIGGER':
            updater(root);
            updated = true;
            break;
        default:
            break;
    }
    updated = traverseAndUpdateSubFlow(updater, root.nextAction) || updated;
    return updated;
};
var addPackageTypeAndPieceTypeToPieceStepSettings = function (pieceStep) {
    pieceStep.settings.packageType = 'REGISTRY';
    pieceStep.settings.pieceType = 'OFFICIAL';
};
var removePackageTypeAndPieceTypeFromPieceStepSettings = function (pieceStep) {
    delete pieceStep.settings.packageType;
    delete pieceStep.settings.pieceType;
};
