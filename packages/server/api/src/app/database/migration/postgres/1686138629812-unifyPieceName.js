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
exports.UnifyPieceName1686138629812 = void 0;
var system_1 = require("../../../helper/system/system");
var FLOW_VERSION_TABLE = 'flow_version';
var APP_CONNECTION_TABLE = 'app_connection';
var APP_EVENT_ROUTING_TABLE = 'app_event_routing';
var TRIGGER_EVENT = 'trigger_event';
var PIECE_TYPE = 'PIECE';
var PIECE_TRIGGER_TYPE = 'PIECE_TRIGGER';
var log = system_1.system.globalLogger();
var UnifyPieceName1686138629812 = /** @class */ (function () {
    function UnifyPieceName1686138629812() {
        this.name = 'UnifyPieceName1686138629812';
    }
    UnifyPieceName1686138629812.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var count, connectionCount, appEventsRoutCount, pieceMetadataCount, triggerEventCount;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        log.info('UnifyPieceName1686138629812, started');
                        return [4 /*yield*/, updateFlowVersions(queryRunner, false)];
                    case 1:
                        count = _a.sent();
                        return [4 /*yield*/, updateAppConnections(queryRunner, false)];
                    case 2:
                        connectionCount = _a.sent();
                        return [4 /*yield*/, updateAppEventRoutes(queryRunner, false)];
                    case 3:
                        appEventsRoutCount = _a.sent();
                        return [4 /*yield*/, updatePieceMetadata(queryRunner, false)];
                    case 4:
                        pieceMetadataCount = _a.sent();
                        return [4 /*yield*/, updateTriggerEvent(queryRunner, false)];
                    case 5:
                        triggerEventCount = _a.sent();
                        log.info('UnifyPieceName1686138629812, finished renaming ' +
                            count +
                            ' flows and connections count ' +
                            connectionCount +
                            ' appEventsRoutCount ' +
                            appEventsRoutCount +
                            ' pieceMetadataCount ' +
                            pieceMetadataCount +
                            ' triggerEventCount ' +
                            triggerEventCount);
                        return [2 /*return*/];
                }
            });
        });
    };
    UnifyPieceName1686138629812.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var count, connectionCount, appEventsRoutCount, pieceMetadataCount, triggerEventCount;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        log.info('UnifyPieceName1686138629812, reverting');
                        return [4 /*yield*/, updateFlowVersions(queryRunner, true)];
                    case 1:
                        count = _a.sent();
                        return [4 /*yield*/, updateAppConnections(queryRunner, true)];
                    case 2:
                        connectionCount = _a.sent();
                        return [4 /*yield*/, updateAppEventRoutes(queryRunner, true)];
                    case 3:
                        appEventsRoutCount = _a.sent();
                        return [4 /*yield*/, updatePieceMetadata(queryRunner, true)];
                    case 4:
                        pieceMetadataCount = _a.sent();
                        return [4 /*yield*/, updateTriggerEvent(queryRunner, true)];
                    case 5:
                        triggerEventCount = _a.sent();
                        log.info('UnifyPieceName1686138629812, finished reverting renaming ' +
                            count +
                            ' flows and connections count ' +
                            connectionCount +
                            ' appEventsRoutCount ' +
                            appEventsRoutCount +
                            ' pieceMetadataCount ' +
                            pieceMetadataCount +
                            ' triggerEventCount ' +
                            triggerEventCount);
                        return [2 /*return*/];
                }
            });
        });
    };
    return UnifyPieceName1686138629812;
}());
exports.UnifyPieceName1686138629812 = UnifyPieceName1686138629812;
function updateFlowVersions(queryRunner, revert) {
    return __awaiter(this, void 0, void 0, function () {
        var flowVersions, count, _i, flowVersions_1, flowVersion, step, update;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, queryRunner.query('SELECT * FROM flow_version')];
                case 1:
                    flowVersions = _a.sent();
                    count = 0;
                    _i = 0, flowVersions_1 = flowVersions;
                    _a.label = 2;
                case 2:
                    if (!(_i < flowVersions_1.length)) return [3 /*break*/, 5];
                    flowVersion = flowVersions_1[_i];
                    step = flowVersion.trigger;
                    update = updateStep(step, revert);
                    if (!update) return [3 /*break*/, 4];
                    count++;
                    return [4 /*yield*/, queryRunner.query("UPDATE ".concat(FLOW_VERSION_TABLE, " SET trigger = $1 WHERE id = $2"), [flowVersion.trigger, flowVersion.id])];
                case 3:
                    _a.sent();
                    _a.label = 4;
                case 4:
                    _i++;
                    return [3 /*break*/, 2];
                case 5: return [2 /*return*/, count];
            }
        });
    });
}
function updateTriggerEvent(queryRunner, revert) {
    return __awaiter(this, void 0, void 0, function () {
        var triggerEvents, count, _i, triggerEvents_1, triggerEvent;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, queryRunner.query("SELECT * FROM ".concat(TRIGGER_EVENT))];
                case 1:
                    triggerEvents = _a.sent();
                    count = 0;
                    _i = 0, triggerEvents_1 = triggerEvents;
                    _a.label = 2;
                case 2:
                    if (!(_i < triggerEvents_1.length)) return [3 /*break*/, 5];
                    triggerEvent = triggerEvents_1[_i];
                    if (!triggerEvent.source) return [3 /*break*/, 4];
                    if (revert) {
                        triggerEvent.source = "@neotrix/piece-".concat(triggerEvent.source);
                    }
                    else {
                        triggerEvent.source = triggerEvent.source.replace('@neotrix/piece-', '');
                    }
                    count++;
                    return [4 /*yield*/, queryRunner.query("UPDATE ".concat(TRIGGER_EVENT, " SET source = $1 WHERE id = $2"), [triggerEvent.source, triggerEvent.id])];
                case 3:
                    _a.sent();
                    _a.label = 4;
                case 4:
                    _i++;
                    return [3 /*break*/, 2];
                case 5: return [2 /*return*/, count];
            }
        });
    });
}
function updateAppConnections(queryRunner, revert) {
    return __awaiter(this, void 0, void 0, function () {
        var appConnections, count, _i, appConnections_1, appConnection;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, queryRunner.query("SELECT * FROM ".concat(APP_CONNECTION_TABLE))];
                case 1:
                    appConnections = _a.sent();
                    count = 0;
                    _i = 0, appConnections_1 = appConnections;
                    _a.label = 2;
                case 2:
                    if (!(_i < appConnections_1.length)) return [3 /*break*/, 5];
                    appConnection = appConnections_1[_i];
                    appConnection.appName = getPackageNameForPiece(appConnection.appName, revert);
                    count++;
                    return [4 /*yield*/, queryRunner.query("UPDATE ".concat(APP_CONNECTION_TABLE, " SET \"appName\" = $1 WHERE id = $2"), [appConnection.appName, appConnection.id])];
                case 3:
                    _a.sent();
                    _a.label = 4;
                case 4:
                    _i++;
                    return [3 /*break*/, 2];
                case 5: return [2 /*return*/, count];
            }
        });
    });
}
function updateAppEventRoutes(queryRunner, revert) {
    return __awaiter(this, void 0, void 0, function () {
        var appEventsRoutes, count, _i, appEventsRoutes_1, appEventsRoute;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, queryRunner.query("SELECT * FROM ".concat(APP_EVENT_ROUTING_TABLE))];
                case 1:
                    appEventsRoutes = _a.sent();
                    count = 0;
                    _i = 0, appEventsRoutes_1 = appEventsRoutes;
                    _a.label = 2;
                case 2:
                    if (!(_i < appEventsRoutes_1.length)) return [3 /*break*/, 5];
                    appEventsRoute = appEventsRoutes_1[_i];
                    appEventsRoute.appName = getPackageNameForPiece(appEventsRoute.appName, revert);
                    count++;
                    return [4 /*yield*/, queryRunner.query("UPDATE ".concat(APP_EVENT_ROUTING_TABLE, " SET \"appName\" = $1 WHERE id = $2"), [appEventsRoute.appName, appEventsRoute.id])];
                case 3:
                    _a.sent();
                    _a.label = 4;
                case 4:
                    _i++;
                    return [3 /*break*/, 2];
                case 5: return [2 /*return*/, count];
            }
        });
    });
}
function updatePieceMetadata(queryRunner, revert) {
    return __awaiter(this, void 0, void 0, function () {
        var pieceMetadatas, count, _i, pieceMetadatas_1, pieceMetadata, updatedName, updateQuery;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, queryRunner.query('SELECT * FROM piece_metadata;')];
                case 1:
                    pieceMetadatas = _a.sent();
                    count = 0;
                    _i = 0, pieceMetadatas_1 = pieceMetadatas;
                    _a.label = 2;
                case 2:
                    if (!(_i < pieceMetadatas_1.length)) return [3 /*break*/, 5];
                    pieceMetadata = pieceMetadatas_1[_i];
                    updatedName = getPackageNameForPiece(pieceMetadata.name, revert);
                    updateQuery = 'UPDATE piece_metadata SET name = $1 WHERE id = $2;';
                    return [4 /*yield*/, queryRunner.query(updateQuery, [updatedName, pieceMetadata.id])];
                case 3:
                    _a.sent();
                    count++;
                    _a.label = 4;
                case 4:
                    _i++;
                    return [3 /*break*/, 2];
                case 5: return [2 /*return*/, count];
            }
        });
    });
}
function updateStep(step, revert) {
    var update = false;
    while (step) {
        if (step.type === PIECE_TYPE || step.type === PIECE_TRIGGER_TYPE) {
            step.settings.pieceName = getPackageNameForPiece(step.settings.pieceName, revert);
            update = true;
        }
        if (step.firstLoopAction) {
            var result = updateStep(step.firstLoopAction, revert);
            update = update || result;
        }
        if (step.onSuccessAction) {
            var result = updateStep(step.onSuccessAction, revert);
            update = update || result;
        }
        if (step.onFailureAction) {
            var result = updateStep(step.onFailureAction, revert);
            update = update || result;
        }
        step = step.nextAction;
    }
    return update;
}
var getPackageNameForPiece = function (pieceName, revert) {
    if (!pieceName) {
        return pieceName;
    }
    if (revert) {
        return pieceName.replace('@neotrix/piece-', '');
    }
    return "@neotrix/piece-".concat(pieceName);
};
