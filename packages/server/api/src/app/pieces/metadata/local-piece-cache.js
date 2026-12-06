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
exports.localPieceCache = exports.REDIS_REFRESH_LOCAL_PIECES_CHANNEL = void 0;
var server_shared_1 = require("@neotrix/server-shared");
var shared_1 = require("@neotrix/shared");
var dayjs_1 = __importDefault(require("dayjs"));
var node_cron_1 = __importDefault(require("node-cron"));
var semver_1 = __importDefault(require("semver"));
var repo_factory_1 = require("../../core/db/repo-factory");
var pubsub_1 = require("../../helper/pubsub");
var system_1 = require("../../helper/system/system");
var piece_metadata_entity_1 = require("./piece-metadata-entity");
var cache = null;
var initializationPromise = null;
var repo = (0, repo_factory_1.repoFactory)(piece_metadata_entity_1.PieceMetadataEntity);
var environment = system_1.system.get(server_shared_1.AppSystemProp.ENVIRONMENT);
exports.REDIS_REFRESH_LOCAL_PIECES_CHANNEL = 'refresh-local-pieces-cache';
var localPieceCache = function (log) { return ({
    setup: function () {
        return __awaiter(this, void 0, void 0, function () {
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (initializationPromise) {
                            return [2 /*return*/, initializationPromise];
                        }
                        initializationPromise = (function () { return __awaiter(_this, void 0, void 0, function () {
                            var e_1;
                            return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0:
                                        _a.trys.push([0, 2, , 3]);
                                        return [4 /*yield*/, updateCache(log)];
                                    case 1:
                                        _a.sent();
                                        log.info('[localPieceCache] Cache initialized successfully');
                                        return [3 /*break*/, 3];
                                    case 2:
                                        e_1 = _a.sent();
                                        log.error(e_1, '[localPieceCache] Failed to initialize cache');
                                        return [3 /*break*/, 3];
                                    case 3: return [2 /*return*/];
                                }
                            });
                        }); })();
                        node_cron_1.default.schedule('*/15 * * * *', function () {
                            log.info('[localPieceCache] Refreshing pieces cache via cron job');
                            (0, server_shared_1.rejectedPromiseHandler)(updateCache(log), log);
                        });
                        return [4 /*yield*/, pubsub_1.pubsub.subscribe(exports.REDIS_REFRESH_LOCAL_PIECES_CHANNEL, function () {
                                log.info('[localPieceCache] Refreshing pieces cache via pubsub');
                                (0, server_shared_1.rejectedPromiseHandler)(updateCache(log), log);
                            })];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    },
    refresh: function () {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, updateCache(log)];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    },
    getSortedbyNameAscThenVersionDesc: function () {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, error;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (!(environment === shared_1.NtEnvironment.TESTING)) return [3 /*break*/, 2];
                        return [4 /*yield*/, fetchPieces()];
                    case 1:
                        _a = _b.sent(), data = _a.data, error = _a.error;
                        if (error) {
                            throw error;
                        }
                        return [2 /*return*/, data];
                    case 2:
                        if (!(0, shared_1.isNil)(cache)) return [3 /*break*/, 5];
                        if (!initializationPromise) return [3 /*break*/, 4];
                        log.warn('[localPieceCache] Waiting for cache initialization...');
                        return [4 /*yield*/, initializationPromise];
                    case 3:
                        _b.sent();
                        _b.label = 4;
                    case 4:
                        if ((0, shared_1.isNil)(cache)) {
                            throw new Error('The cache is not yet initialized after waiting.');
                        }
                        _b.label = 5;
                    case 5: return [2 /*return*/, cache];
                }
            });
        });
    },
}); };
exports.localPieceCache = localPieceCache;
function updateCache(log) {
    return __awaiter(this, void 0, void 0, function () {
        var piecesResult;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, fetchPieces()];
                case 1:
                    piecesResult = _a.sent();
                    if (piecesResult.error) {
                        log.error({ error: piecesResult.error }, '[localPieceCache] Error fetching local pieces');
                        throw piecesResult.error;
                    }
                    cache = piecesResult.data;
                    return [2 /*return*/];
            }
        });
    });
}
function fetchPieces() {
    return __awaiter(this, void 0, void 0, function () {
        var _this = this;
        return __generator(this, function (_a) {
            return [2 /*return*/, server_shared_1.memoryLock.runExclusive({
                    key: 'fetch-pieces',
                    fn: function () { return __awaiter(_this, void 0, void 0, function () {
                        var newestState, newestInCache, needUpdate;
                        var _this = this;
                        return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0: return [4 /*yield*/, repo()
                                        .createQueryBuilder()
                                        .select('MAX(updated)', 'recentUpdate')
                                        .addSelect('count(*)', 'count')
                                        .getRawOne()];
                                case 1:
                                    newestState = _a.sent();
                                    if (!(0, shared_1.isNil)(newestState) && cache !== null) {
                                        newestInCache = cache.reduce(function (acc, piece) {
                                            return Math.max((0, dayjs_1.default)(piece.updated).unix(), acc);
                                        }, 0);
                                        needUpdate = (0, dayjs_1.default)(newestState.recentUpdate).unix() !== newestInCache || Number(newestState.count) !== cache.length;
                                        if (!needUpdate) {
                                            return [2 /*return*/, { data: cache, error: null }];
                                        }
                                    }
                                    return [2 /*return*/, (0, shared_1.tryCatch)(function () { return __awaiter(_this, void 0, void 0, function () {
                                            var piecesFromDatabase;
                                            return __generator(this, function (_a) {
                                                switch (_a.label) {
                                                    case 0: return [4 /*yield*/, repo().find()];
                                                    case 1:
                                                        piecesFromDatabase = _a.sent();
                                                        return [2 /*return*/, piecesFromDatabase.sort(function (a, b) {
                                                                if (a.name !== b.name) {
                                                                    return a.name.localeCompare(b.name);
                                                                }
                                                                var aValid = semver_1.default.valid(a.version);
                                                                var bValid = semver_1.default.valid(b.version);
                                                                if (!aValid && !bValid) {
                                                                    return b.version.localeCompare(a.version);
                                                                }
                                                                if (!aValid) {
                                                                    return 1;
                                                                }
                                                                if (!bValid) {
                                                                    return -1;
                                                                }
                                                                return semver_1.default.rcompare(a.version, b.version);
                                                            })];
                                                }
                                            });
                                        }); })];
                            }
                        });
                    }); },
                })];
        });
    });
}
