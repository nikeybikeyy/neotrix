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
exports.AddTriggerTestStrategy1707087022764 = void 0;
var system_1 = require("../../../helper/system/system");
var log = system_1.system.globalLogger();
var AddTriggerTestStrategy1707087022764 = /** @class */ (function () {
    function AddTriggerTestStrategy1707087022764() {
        this.name = 'AddTriggerTestStrategy1707087022764';
    }
    AddTriggerTestStrategy1707087022764.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var ids, _i, ids_1, id, pieceMetadata;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, getAllPieceMetadataIds(queryRunner)];
                    case 1:
                        ids = _a.sent();
                        _i = 0, ids_1 = ids;
                        _a.label = 2;
                    case 2:
                        if (!(_i < ids_1.length)) return [3 /*break*/, 6];
                        id = ids_1[_i];
                        return [4 /*yield*/, getPieceMetadataById(queryRunner, id)];
                    case 3:
                        pieceMetadata = _a.sent();
                        addTestStrategyToTriggers(pieceMetadata);
                        return [4 /*yield*/, updatePieceMetadata(queryRunner, pieceMetadata)];
                    case 4:
                        _a.sent();
                        _a.label = 5;
                    case 5:
                        _i++;
                        return [3 /*break*/, 2];
                    case 6:
                        log.info({ name: 'AddTriggerTestStrategy1707087022764' }, 'up');
                        return [2 /*return*/];
                }
            });
        });
    };
    AddTriggerTestStrategy1707087022764.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var ids, _i, ids_2, id, pieceMetadata;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, getAllPieceMetadataIds(queryRunner)];
                    case 1:
                        ids = _a.sent();
                        _i = 0, ids_2 = ids;
                        _a.label = 2;
                    case 2:
                        if (!(_i < ids_2.length)) return [3 /*break*/, 6];
                        id = ids_2[_i];
                        return [4 /*yield*/, getPieceMetadataById(queryRunner, id)];
                    case 3:
                        pieceMetadata = _a.sent();
                        removeTestStrategyFromTriggers(pieceMetadata);
                        return [4 /*yield*/, updatePieceMetadata(queryRunner, pieceMetadata)];
                    case 4:
                        _a.sent();
                        _a.label = 5;
                    case 5:
                        _i++;
                        return [3 /*break*/, 2];
                    case 6:
                        log.info({ name: 'AddTriggerTestStrategy1707087022764' }, 'down');
                        return [2 /*return*/];
                }
            });
        });
    };
    return AddTriggerTestStrategy1707087022764;
}());
exports.AddTriggerTestStrategy1707087022764 = AddTriggerTestStrategy1707087022764;
var getAllPieceMetadataIds = function (queryRunner) { return __awaiter(void 0, void 0, void 0, function () {
    var queryResult;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, queryRunner.query('SELECT id FROM piece_metadata')];
            case 1:
                queryResult = _a.sent();
                return [2 /*return*/, queryResult.map(function (_a) {
                        var id = _a.id;
                        return id;
                    })];
        }
    });
}); };
var getPieceMetadataById = function (queryRunner, id) { return __awaiter(void 0, void 0, void 0, function () {
    var queryResult;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, queryRunner.query('SELECT id, triggers FROM piece_metadata WHERE id = $1', [id])];
            case 1:
                queryResult = _a.sent();
                return [2 /*return*/, queryResult[0]];
        }
    });
}); };
var addTestStrategyToTriggers = function (pieceMetadata) {
    var testStrategyMap = {
        POLLING: 'TEST_FUNCTION',
        WEBHOOK: 'SIMULATION',
        APP_WEBHOOK: 'TEST_FUNCTION',
    };
    pieceMetadata.triggers = parseTriggers(pieceMetadata.triggers);
    for (var _i = 0, _a = Object.values(pieceMetadata.triggers); _i < _a.length; _i++) {
        var trigger = _a[_i];
        trigger.testStrategy = testStrategyMap[trigger.type];
    }
};
var removeTestStrategyFromTriggers = function (pieceMetadata) {
    pieceMetadata.triggers = parseTriggers(pieceMetadata.triggers);
    for (var _i = 0, _a = Object.values(pieceMetadata.triggers); _i < _a.length; _i++) {
        var trigger = _a[_i];
        delete trigger.testStrategy;
    }
};
var updatePieceMetadata = function (queryRunner, pieceMetadata) { return __awaiter(void 0, void 0, void 0, function () {
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, queryRunner.query('UPDATE piece_metadata SET triggers = $1 WHERE id = $2', [JSON.stringify(pieceMetadata.triggers), pieceMetadata.id])];
            case 1:
                _a.sent();
                return [2 /*return*/];
        }
    });
}); };
var parseTriggers = function (triggers) {
    if (typeof triggers === 'string') {
        return JSON.parse(triggers);
    }
    return triggers;
};
