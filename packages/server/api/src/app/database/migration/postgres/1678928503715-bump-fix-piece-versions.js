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
exports.bumpFixPieceVersions1678928503715 = void 0;
var system_1 = require("../../../helper/system/system");
var log = system_1.system.globalLogger();
var FLOW_VERSION_TABLE = 'flow_version';
var APP_CONNECTION_TABLE = 'app_connection';
var PIECE_TYPE = 'PIECE';
var PIECE_TRIGGER_TYPE = 'PIECE_TRIGGER';
var BRANCH_TYPE = 'BRANCH';
var bumpFixPieceVersions1678928503715 = /** @class */ (function () {
    function bumpFixPieceVersions1678928503715() {
    }
    bumpFixPieceVersions1678928503715.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var count, flowVersions, _i, flowVersions_1, flowVersion, step, update, connectionCount, appConnections, _a, appConnections_1, appConnection, update;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        log.info('bumpFixPieceVersions1678928503715, started');
                        count = 0;
                        return [4 /*yield*/, queryRunner.query('SELECT * FROM flow_version')];
                    case 1:
                        flowVersions = _b.sent();
                        _i = 0, flowVersions_1 = flowVersions;
                        _b.label = 2;
                    case 2:
                        if (!(_i < flowVersions_1.length)) return [3 /*break*/, 5];
                        flowVersion = flowVersions_1[_i];
                        step = flowVersion.trigger;
                        update = updateStep(step);
                        if (!update) return [3 /*break*/, 4];
                        count++;
                        return [4 /*yield*/, queryRunner.query("UPDATE ".concat(FLOW_VERSION_TABLE, " SET \"trigger\" = $1 WHERE id = $2"), [flowVersion.trigger, flowVersion.id])];
                    case 3:
                        _b.sent();
                        _b.label = 4;
                    case 4:
                        _i++;
                        return [3 /*break*/, 2];
                    case 5:
                        connectionCount = 0;
                        return [4 /*yield*/, queryRunner.query("SELECT * FROM ".concat(APP_CONNECTION_TABLE))];
                    case 6:
                        appConnections = _b.sent();
                        _a = 0, appConnections_1 = appConnections;
                        _b.label = 7;
                    case 7:
                        if (!(_a < appConnections_1.length)) return [3 /*break*/, 10];
                        appConnection = appConnections_1[_a];
                        update = false;
                        if (appConnection.appName === 'google_sheets') {
                            appConnection.appName = 'google-sheets';
                            update = true;
                        }
                        if (appConnection.appName === 'google_calendar') {
                            appConnection.appName = 'google-calendar';
                            update = true;
                        }
                        if (appConnection.appName === 'google_contacts') {
                            appConnection.appName = 'google-contacts';
                            update = true;
                        }
                        if (appConnection.appName === 'google_drive') {
                            appConnection.appName = 'google-drive';
                            update = true;
                        }
                        if (appConnection.appName === 'google_tasks') {
                            appConnection.appName = 'google-tasks';
                            update = true;
                        }
                        if (appConnection.appName === 'cal.com') {
                            appConnection.appName = 'cal-com';
                            update = true;
                        }
                        if (appConnection.appName === 'storage') {
                            appConnection.appName = 'store';
                            update = true;
                        }
                        if (appConnection.appName === 'telegram_bot') {
                            appConnection.appName = 'telegram-bot';
                            update = true;
                        }
                        if (!update) return [3 /*break*/, 9];
                        connectionCount++;
                        return [4 /*yield*/, queryRunner.query("UPDATE ".concat(APP_CONNECTION_TABLE, " SET \"appName\" = $1 WHERE id = $2"), [appConnection.appName, appConnection.id])];
                    case 8:
                        _b.sent();
                        _b.label = 9;
                    case 9:
                        _a++;
                        return [3 /*break*/, 7];
                    case 10:
                        log.info('bumpFixPieceVersions1678928503715, finished bumping ' +
                            count +
                            ' flows ' +
                            ' and connections count ' +
                            connectionCount);
                        return [2 /*return*/];
                }
            });
        });
    };
    bumpFixPieceVersions1678928503715.prototype.down = function () {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/];
            });
        });
    };
    return bumpFixPieceVersions1678928503715;
}());
exports.bumpFixPieceVersions1678928503715 = bumpFixPieceVersions1678928503715;
function updateStep(step) {
    var update = false;
    while (step) {
        if (step.type === PIECE_TYPE || step.type === PIECE_TRIGGER_TYPE) {
            if (step.settings.pieceName === 'google_sheets') {
                step.settings.pieceName = 'google-sheets';
            }
            if (step.settings.pieceName === 'google_calendar') {
                step.settings.pieceName = 'google-calendar';
            }
            if (step.settings.pieceName === 'google_contacts') {
                step.settings.pieceName = 'google-contacts';
            }
            if (step.settings.pieceName === 'google_drive') {
                step.settings.pieceName = 'google-drive';
            }
            if (step.settings.pieceName === 'google_tasks') {
                step.settings.pieceName = 'google-tasks';
            }
            if (step.settings.pieceName === 'cal.com') {
                step.settings.pieceName = 'cal-com';
            }
            if (step.settings.pieceName === 'storage') {
                step.settings.pieceName = 'store';
            }
            if (step.settings.pieceName === 'telegram_bot') {
                step.settings.pieceName = 'telegram-bot';
            }
            if (step.settings.pieceName === 'youtube') {
                // Youtube latest version is 0.1.4
                step.settings.pieceVersion = '0.1.4';
            }
            else {
                step.settings.pieceVersion = '0.1.3';
            }
            update = true;
        }
        if (step.type === BRANCH_TYPE) {
            if (step.onSuccessAction) {
                update = update || updateStep(step.onSuccessAction);
            }
            if (step.onFailureAction) {
                update = update || updateStep(step.onFailureAction);
            }
        }
        step = step.nextAction;
    }
    return update;
}
