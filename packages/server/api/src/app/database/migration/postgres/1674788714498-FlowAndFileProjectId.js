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
exports.FlowAndFileProjectId1674788714498 = void 0;
var system_1 = require("../../../helper/system/system");
var log = system_1.system.globalLogger();
var FlowAndFileProjectId1674788714498 = /** @class */ (function () {
    function FlowAndFileProjectId1674788714498() {
    }
    FlowAndFileProjectId1674788714498.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var flowTableExistsQueryResponse, flowTableNotExist, flows, i, currentFlow, collection, flowVersions, i, currentFlowVersion, currentFlow, action, packagedFileId, packagedFileToUpdate, sourceFileId, sourceFileToUpdate, flowRuns, i, currentFlowRun, logFlowRunFile;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        log.info('FlowAndFileProjectId1674788714498: started');
                        return [4 /*yield*/, queryRunner.query("SELECT exists (\n            SELECT FROM information_schema.tables\n              WHERE  table_schema = 'public'\n              AND    table_name   = 'flow'\n          )")];
                    case 1:
                        flowTableExistsQueryResponse = _b.sent();
                        flowTableNotExist = flowTableExistsQueryResponse &&
                            flowTableExistsQueryResponse.length > 0 &&
                            !flowTableExistsQueryResponse[0].exists;
                        if (flowTableNotExist) {
                            log.info('FlowAndFileProjectId1674788714498: skipped');
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, queryRunner.query('SELECT * FROM flow')];
                    case 2:
                        flows = _b.sent();
                        i = 0;
                        _b.label = 3;
                    case 3:
                        if (!(i < flows.length)) return [3 /*break*/, 7];
                        currentFlow = flows[i];
                        return [4 /*yield*/, queryRunner.query('SELECT * FROM collection WHERE id = $1', [currentFlow.collectionId])];
                    case 4:
                        collection = _b.sent();
                        currentFlow.projectId = collection[0].projectId;
                        return [4 /*yield*/, queryRunner.query('UPDATE flow SET "projectId" = $1 WHERE id = $2', [currentFlow.projectId, currentFlow.id])];
                    case 5:
                        _b.sent();
                        _b.label = 6;
                    case 6:
                        ++i;
                        return [3 /*break*/, 3];
                    case 7: return [4 /*yield*/, queryRunner.query('SELECT * FROM flow_version')];
                    case 8:
                        flowVersions = _b.sent();
                        i = 0;
                        _b.label = 9;
                    case 9:
                        if (!(i < flowVersions.length)) return [3 /*break*/, 21];
                        currentFlowVersion = flowVersions[i];
                        return [4 /*yield*/, queryRunner.query('SELECT * FROM flow WHERE id = $1', [currentFlowVersion.flowId])];
                    case 10:
                        currentFlow = _b.sent();
                        action = (_a = currentFlowVersion.trigger) === null || _a === void 0 ? void 0 : _a.nextAction;
                        _b.label = 11;
                    case 11:
                        if (!(action !== undefined && action !== null)) return [3 /*break*/, 20];
                        if (!(action.type === 'CODE')) return [3 /*break*/, 19];
                        packagedFileId = action.settings.artifactPackagedId;
                        if (!(packagedFileId !== undefined && packagedFileId !== null)) return [3 /*break*/, 15];
                        return [4 /*yield*/, queryRunner.query('SELECT * FROM file WHERE id = $1', [packagedFileId])];
                    case 12:
                        packagedFileToUpdate = _b.sent();
                        if (!(packagedFileToUpdate.length === 0)) return [3 /*break*/, 13];
                        log.error('Found an old packaged artifact file id without file ' +
                            packagedFileId +
                            ' and for flow ' +
                            currentFlow[0].id);
                        return [3 /*break*/, 15];
                    case 13:
                        packagedFileToUpdate[0].projectId = currentFlow[0].projectId;
                        return [4 /*yield*/, queryRunner.query('UPDATE file SET "projectId" = $1 WHERE id = $2', [packagedFileToUpdate[0].projectId, packagedFileId])];
                    case 14:
                        _b.sent();
                        _b.label = 15;
                    case 15:
                        sourceFileId = action.settings.artifactSourceId;
                        if (!(sourceFileId !== undefined && sourceFileId !== null)) return [3 /*break*/, 19];
                        return [4 /*yield*/, queryRunner.query('SELECT * FROM file WHERE id = $1', [sourceFileId])];
                    case 16:
                        sourceFileToUpdate = _b.sent();
                        if (!(sourceFileToUpdate.length === 0)) return [3 /*break*/, 17];
                        log.error('Found an old source artifact file id without file ' +
                            sourceFileId +
                            ' and for flow ' +
                            currentFlow[0].id);
                        return [3 /*break*/, 19];
                    case 17:
                        sourceFileToUpdate[0].projectId = currentFlow[0].projectId;
                        return [4 /*yield*/, queryRunner.query('UPDATE file SET "projectId" = $1 WHERE id = $2', [sourceFileToUpdate[0].projectId, sourceFileId])];
                    case 18:
                        _b.sent();
                        _b.label = 19;
                    case 19:
                        action = action.nextAction;
                        return [3 /*break*/, 11];
                    case 20:
                        ++i;
                        return [3 /*break*/, 9];
                    case 21: return [4 /*yield*/, queryRunner.query('SELECT * FROM flow_run')];
                    case 22:
                        flowRuns = _b.sent();
                        i = 0;
                        _b.label = 23;
                    case 23:
                        if (!(i < flowRuns.length)) return [3 /*break*/, 27];
                        currentFlowRun = flowRuns[i];
                        if (!(currentFlowRun.logsFileId !== undefined &&
                            currentFlowRun.logsFileId !== null)) return [3 /*break*/, 26];
                        return [4 /*yield*/, queryRunner.query('SELECT * FROM file WHERE id = $1', [currentFlowRun.logsFileId])];
                    case 24:
                        logFlowRunFile = _b.sent();
                        logFlowRunFile[0].projectId = currentFlowRun.projectId;
                        return [4 /*yield*/, queryRunner.query('UPDATE file SET "projectId" = $1 WHERE id = $2', [logFlowRunFile[0].projectId, logFlowRunFile[0].id])];
                    case 25:
                        _b.sent();
                        _b.label = 26;
                    case 26:
                        ++i;
                        return [3 /*break*/, 23];
                    case 27: return [2 /*return*/];
                }
            });
        });
    };
    // eslint-disable-next-line @typescript-eslint/no-empty-function
    FlowAndFileProjectId1674788714498.prototype.down = function () {
        return __awaiter(this, void 0, void 0, function () { return __generator(this, function (_a) {
            return [2 /*return*/];
        }); });
    };
    return FlowAndFileProjectId1674788714498;
}());
exports.FlowAndFileProjectId1674788714498 = FlowAndFileProjectId1674788714498;
