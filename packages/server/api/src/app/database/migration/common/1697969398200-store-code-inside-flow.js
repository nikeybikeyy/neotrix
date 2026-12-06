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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StoreCodeInsideFlow1697969398200 = void 0;
var shared_1 = require("@neotrix/shared");
var decompress_1 = __importDefault(require("decompress"));
var system_1 = require("../../../helper/system/system");
var log = system_1.system.globalLogger();
var StoreCodeInsideFlow1697969398200 = /** @class */ (function () {
    function StoreCodeInsideFlow1697969398200() {
    }
    StoreCodeInsideFlow1697969398200.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.processFlowVersions(queryRunner, flattenCodeStep)];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, this.processFlowTemplates(queryRunner, flattenCodeStep)];
                    case 2:
                        _a.sent();
                        log.info('StoreCodeInsideFlow1697969398200: up finished');
                        return [2 /*return*/];
                }
            });
        });
    };
    StoreCodeInsideFlow1697969398200.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.processFlowVersions(queryRunner, removeNewCodeField)];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, this.processFlowTemplates(queryRunner, removeNewCodeField)];
                    case 2:
                        _a.sent();
                        log.info('StoreCodeInsideFlow1697969398200: down finished');
                        return [2 /*return*/];
                }
            });
        });
    };
    StoreCodeInsideFlow1697969398200.prototype.processFlowVersions = function (queryRunner, stepFunction) {
        return __awaiter(this, void 0, void 0, function () {
            var flowVersionIds, _i, flowVersionIds_1, id, flowVersion, updated;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query('SELECT id FROM flow_version')];
                    case 1:
                        flowVersionIds = _a.sent();
                        _i = 0, flowVersionIds_1 = flowVersionIds;
                        _a.label = 2;
                    case 2:
                        if (!(_i < flowVersionIds_1.length)) return [3 /*break*/, 7];
                        id = flowVersionIds_1[_i].id;
                        return [4 /*yield*/, this.findFlowVersionById(queryRunner, id)];
                    case 3:
                        flowVersion = _a.sent();
                        if (!flowVersion) return [3 /*break*/, 6];
                        return [4 /*yield*/, traverseAndUpdateSubFlow(stepFunction, flowVersion.trigger, queryRunner, flowVersion.flowId, flowVersion.id)];
                    case 4:
                        updated = _a.sent();
                        if (!updated) return [3 /*break*/, 6];
                        return [4 /*yield*/, this.updateFlowVersion(queryRunner, flowVersion.id, flowVersion)];
                    case 5:
                        _a.sent();
                        _a.label = 6;
                    case 6:
                        _i++;
                        return [3 /*break*/, 2];
                    case 7: return [2 /*return*/];
                }
            });
        });
    };
    StoreCodeInsideFlow1697969398200.prototype.processFlowTemplates = function (queryRunner, stepFunction) {
        return __awaiter(this, void 0, void 0, function () {
            var doesTableExist, templates, _i, templates_1, template, updated;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.hasTable('flow_template')];
                    case 1:
                        doesTableExist = _a.sent();
                        if (!doesTableExist) return [3 /*break*/, 7];
                        log.info('StoreCodeInsideFlow1697969398200: flow template table exists');
                        return [4 /*yield*/, queryRunner.query('SELECT * FROM flow_template')];
                    case 2:
                        templates = _a.sent();
                        _i = 0, templates_1 = templates;
                        _a.label = 3;
                    case 3:
                        if (!(_i < templates_1.length)) return [3 /*break*/, 7];
                        template = templates_1[_i];
                        return [4 /*yield*/, traverseAndUpdateSubFlow(stepFunction, template.template.trigger, queryRunner, template.projectId, template.id)];
                    case 4:
                        updated = _a.sent();
                        if (!updated) return [3 /*break*/, 6];
                        return [4 /*yield*/, queryRunner.query('UPDATE flow_template SET template = $1 WHERE id = $2', [template.template, template.id])];
                    case 5:
                        _a.sent();
                        _a.label = 6;
                    case 6:
                        _i++;
                        return [3 /*break*/, 3];
                    case 7: return [2 /*return*/];
                }
            });
        });
    };
    StoreCodeInsideFlow1697969398200.prototype.findFlowVersionById = function (queryRunner, id) {
        return __awaiter(this, void 0, void 0, function () {
            var flowVersion;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query('SELECT * FROM flow_version WHERE id = $1', [id])];
                    case 1:
                        flowVersion = _a.sent();
                        return [2 /*return*/, flowVersion[0]];
                }
            });
        });
    };
    StoreCodeInsideFlow1697969398200.prototype.updateFlowVersion = function (queryRunner, id, flowVersion) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query('UPDATE flow_version SET "flowId" = $1, trigger = $2 WHERE id = $3', [flowVersion.flowId, flowVersion.trigger, id])];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return StoreCodeInsideFlow1697969398200;
}());
exports.StoreCodeInsideFlow1697969398200 = StoreCodeInsideFlow1697969398200;
var traverseAndUpdateSubFlow = function (updater, root, queryRunner, flowId, flowVersionId) { return __awaiter(void 0, void 0, void 0, function () {
    var updated, _a;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                if (!root) {
                    return [2 /*return*/, false];
                }
                updated = false;
                _a = root.type;
                switch (_a) {
                    case 'BRANCH': return [3 /*break*/, 1];
                    case 'LOOP_ON_ITEMS': return [3 /*break*/, 4];
                    case 'CODE': return [3 /*break*/, 6];
                }
                return [3 /*break*/, 8];
            case 1: return [4 /*yield*/, traverseAndUpdateSubFlow(updater, root.onSuccessAction, queryRunner, flowId, flowVersionId)];
            case 2:
                updated =
                    (_b.sent()) || updated;
                return [4 /*yield*/, traverseAndUpdateSubFlow(updater, root.onFailureAction, queryRunner, flowId, flowVersionId)];
            case 3:
                updated =
                    (_b.sent()) || updated;
                return [3 /*break*/, 9];
            case 4: return [4 /*yield*/, traverseAndUpdateSubFlow(updater, root.firstLoopAction, queryRunner, flowId, flowVersionId)];
            case 5:
                updated =
                    (_b.sent()) || updated;
                return [3 /*break*/, 9];
            case 6: return [4 /*yield*/, updater(root, queryRunner, flowId, flowVersionId)];
            case 7:
                _b.sent();
                updated = true;
                return [3 /*break*/, 9];
            case 8: return [3 /*break*/, 9];
            case 9: return [4 /*yield*/, traverseAndUpdateSubFlow(updater, root.nextAction, queryRunner, flowId, flowVersionId)];
            case 10:
                updated =
                    (_b.sent()) || updated;
                return [2 /*return*/, updated];
        }
    });
}); };
var flattenCodeStep = function (codeStep, queryRunner, flowVersionId, flowId) { return __awaiter(void 0, void 0, void 0, function () {
    var sourceCodeId, sourceCode, file, buffer, code, packageJson;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                sourceCodeId = codeStep.settings.artifactSourceId;
                sourceCode = codeStep.settings.sourceCode;
                if (!(!(0, shared_1.isNil)(sourceCodeId) && (0, shared_1.isNil)(sourceCode))) return [3 /*break*/, 3];
                return [4 /*yield*/, queryRunner.query('SELECT * FROM file WHERE id = $1', [
                        sourceCodeId,
                    ])];
            case 1:
                file = (_a.sent())[0];
                if ((0, shared_1.isNil)(file)) {
                    log.warn("StoreCodeInsideFlow1697969398100: file not found for file id ".concat(sourceCodeId, " in flow ").concat(flowId, " of flow version ").concat(flowVersionId));
                    return [2 /*return*/];
                }
                return [4 /*yield*/, (0, decompress_1.default)(file.data)];
            case 2:
                buffer = _a.sent();
                code = buffer.find(function (f) {
                    return f.path.includes('index.ts') || f.path.includes('index.js');
                });
                packageJson = buffer.find(function (f) {
                    return f.path.includes('package.json');
                });
                if ((0, shared_1.isNil)(code) || (0, shared_1.isNil)(packageJson)) {
                    log.warn("StoreCodeInsideFlow1697969398100: code or package.json not found for file ".concat(file.id, " in flow ").concat(flowId, " of flow version ").concat(flowVersionId));
                    return [2 /*return*/];
                }
                codeStep.settings.sourceCode = {
                    code: code.data.toString('utf-8'),
                    packageJson: packageJson.data.toString('utf-8'),
                };
                _a.label = 3;
            case 3: return [2 /*return*/];
        }
    });
}); };
var removeNewCodeField = function (codeStep, _queryRunner) { return __awaiter(void 0, void 0, void 0, function () {
    return __generator(this, function (_a) {
        delete codeStep.settings.sourceCode;
        return [2 /*return*/];
    });
}); };
