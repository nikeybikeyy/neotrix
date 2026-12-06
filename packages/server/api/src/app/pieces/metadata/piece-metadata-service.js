"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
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
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPiecePackageWithoutArchive = exports.pieceMetadataService = exports.pieceRepos = void 0;
exports.toPieceMetadataModelSummary = toPieceMetadataModelSummary;
var pieces_framework_1 = require("@neotrix/pieces-framework");
var server_shared_1 = require("@neotrix/server-shared");
var shared_1 = require("@neotrix/shared");
var dayjs_1 = __importDefault(require("dayjs"));
var semver_1 = __importDefault(require("semver"));
var typeorm_1 = require("typeorm");
var repo_factory_1 = require("../../core/db/repo-factory");
var piece_filtering_utils_1 = require("../../ee/pieces/filters/piece-filtering-utils");
var system_1 = require("../../helper/system/system");
var piece_tag_service_1 = require("../tags/pieces/piece-tag.service");
var local_piece_cache_1 = require("./local-piece-cache");
var piece_metadata_entity_1 = require("./piece-metadata-entity");
var utils_1 = require("./utils");
exports.pieceRepos = (0, repo_factory_1.repoFactory)(piece_metadata_entity_1.PieceMetadataEntity);
var devPiecesCache = null;
// In-memory TTL cache for piece list queries (60s TTL)
var PIECE_LIST_CACHE_TTL_MS = 60000;
var pieceListCache = new Map();
var pieceMetadataService = function (log) {
    return {
        setup: function () {
            return __awaiter(this, void 0, void 0, function () {
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, (0, local_piece_cache_1.localPieceCache)(log).setup()];
                        case 1:
                            _a.sent();
                            log.info('[pieceMetadataService] Preloading dev pieces in the background (this may take a moment for 550+ integrations)...');
                            // Don't await this so the server can start immediately
                            loadDevPiecesIfEnabled(log)
                                .then(function () { return log.info('[pieceMetadataService] Dev pieces preloaded successfully'); })
                                .catch(function (e) { return log.error(e, '[pieceMetadataService] Failed to preload dev pieces'); });
                            return [2 /*return*/];
                    }
                });
            });
        },
        list: function (params) {
            return __awaiter(this, void 0, void 0, function () {
                var cacheKey, cached, originalPieces, uniquePieces, latestVersionOfEachPiece, piecesWithTags, translatedPieces, filteredPieces, result;
                var _a, _b;
                return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0:
                            cacheKey = "".concat((_a = params.platformId) !== null && _a !== void 0 ? _a : 'none', "_").concat(params.edition, "_").concat((_b = params.locale) !== null && _b !== void 0 ? _b : 'en');
                            cached = pieceListCache.get(cacheKey);
                            if (cached && cached.expiresAt > Date.now()) {
                                return [2 /*return*/, cached.data];
                            }
                            return [4 /*yield*/, findAllPiecesVersionsSortedByNameAscVersionDesc(__assign(__assign({}, params), { log: log }))];
                        case 1:
                            originalPieces = _c.sent();
                            uniquePieces = new Set(originalPieces.map(function (piece) { return piece.name; }));
                            latestVersionOfEachPiece = Array.from(uniquePieces).map(function (name) {
                                var result = originalPieces.find(function (piece) { return piece.name === name; });
                                var usageCount = originalPieces.filter(function (piece) { return piece.name === name; }).reduce(function (acc, piece) {
                                    return acc + piece.projectUsage;
                                }, 0);
                                (0, shared_1.assertNotNullOrUndefined)(result, 'piece_metadata_not_found');
                                return __assign(__assign({}, result), { projectUsage: usageCount });
                            });
                            return [4 /*yield*/, enrichTags(params.platformId, latestVersionOfEachPiece, params.includeTags)];
                        case 2:
                            piecesWithTags = _c.sent();
                            translatedPieces = piecesWithTags.map(function (piece) { return pieces_framework_1.pieceTranslation.translatePiece(piece, params.locale); });
                            return [4 /*yield*/, utils_1.pieceListUtils.filterPieces(__assign(__assign({}, params), { pieces: translatedPieces, suggestionType: params.suggestionType }))];
                        case 3:
                            filteredPieces = _c.sent();
                            result = toPieceMetadataModelSummary(filteredPieces, piecesWithTags, params.suggestionType);
                            // Store in cache
                            pieceListCache.set(cacheKey, { data: result, expiresAt: Date.now() + PIECE_LIST_CACHE_TTL_MS });
                            return [2 /*return*/, result];
                    }
                });
            });
        },
        registry: function (params) {
            return __awaiter(this, void 0, void 0, function () {
                var allPieces;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, findAllPiecesVersionsSortedByNameAscVersionDesc({
                                release: params.release,
                                platformId: params.platformId,
                                log: log,
                            })];
                        case 1:
                            allPieces = _a.sent();
                            return [2 /*return*/, allPieces.map(function (piece) {
                                    return {
                                        name: piece.name,
                                        version: piece.version,
                                    };
                                })];
                    }
                });
            });
        },
        get: function (_a) {
            return __awaiter(this, arguments, void 0, function (_b) {
                var versionToSearch, originalPieces, piece, isFiltered, _c;
                var projectId = _b.projectId, platformId = _b.platformId, version = _b.version, name = _b.name;
                return __generator(this, function (_d) {
                    switch (_d.label) {
                        case 0:
                            versionToSearch = findNextExcludedVersion(version);
                            return [4 /*yield*/, findAllPiecesVersionsSortedByNameAscVersionDesc({
                                    platformId: platformId,
                                    release: undefined,
                                    log: log,
                                })];
                        case 1:
                            originalPieces = _d.sent();
                            piece = originalPieces.find(function (piece) {
                                var strictlyLessThan = ((0, shared_1.isNil)(versionToSearch) || (semver_1.default.compare(piece.version, versionToSearch.nextExcludedVersion) < 0
                                    && semver_1.default.compare(piece.version, versionToSearch.baseVersion) >= 0));
                                return piece.name === name && strictlyLessThan;
                            });
                            _c = !(0, shared_1.isNil)(piece);
                            if (!_c) return [3 /*break*/, 3];
                            return [4 /*yield*/, piece_filtering_utils_1.enterpriseFilteringUtils.isFiltered({
                                    piece: piece,
                                    projectId: projectId,
                                    platformId: platformId,
                                })];
                        case 2:
                            _c = (_d.sent());
                            _d.label = 3;
                        case 3:
                            isFiltered = _c;
                            if (isFiltered) {
                                return [2 /*return*/, undefined];
                            }
                            return [2 /*return*/, piece];
                    }
                });
            });
        },
        getAllUnfiltered: function (platformId) {
            return __awaiter(this, void 0, void 0, function () {
                var allPieces, pieceMap, _i, allPieces_1, piece;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, findAllPiecesVersionsSortedByNameAscVersionDesc({
                                platformId: platformId,
                                release: undefined,
                                log: log,
                            })];
                        case 1:
                            allPieces = _a.sent();
                            pieceMap = new Map();
                            for (_i = 0, allPieces_1 = allPieces; _i < allPieces_1.length; _i++) {
                                piece = allPieces_1[_i];
                                if (!pieceMap.has(piece.name)) {
                                    pieceMap.set(piece.name, piece);
                                }
                            }
                            return [2 /*return*/, pieceMap];
                    }
                });
            });
        },
        getOrThrow: function (_a) {
            return __awaiter(this, arguments, void 0, function (_b) {
                var piece;
                var version = _b.version, name = _b.name, platformId = _b.platformId, locale = _b.locale;
                return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0: return [4 /*yield*/, this.get({ version: version, name: name, platformId: platformId })];
                        case 1:
                            piece = _c.sent();
                            if ((0, shared_1.isNil)(piece)) {
                                throw new shared_1.NeoTrixError({
                                    code: shared_1.ErrorCode.ENTITY_NOT_FOUND,
                                    params: {
                                        message: "piece_metadata_not_found pieceName=".concat(name),
                                    },
                                });
                            }
                            return [2 /*return*/, pieces_framework_1.pieceTranslation.translatePiece(piece, locale)];
                    }
                });
            });
        },
        getVersions: function (_a) {
            return __awaiter(this, arguments, void 0, function (_b) {
                var pieces;
                var name = _b.name, release = _b.release, platformId = _b.platformId;
                return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0: return [4 /*yield*/, findAllPiecesVersionsSortedByNameAscVersionDesc({
                                platformId: platformId,
                                release: release,
                                log: log,
                            })];
                        case 1:
                            pieces = _c.sent();
                            return [2 /*return*/, pieces.filter(function (p) { return p.name === name; }).reverse()
                                    .reduce(function (record, pieceMetadata) {
                                    record[pieceMetadata.version] = {};
                                    return record;
                                }, {})];
                    }
                });
            });
        },
        updateUsage: function (_a) {
            return __awaiter(this, arguments, void 0, function (_b) {
                var existingMetadata;
                var id = _b.id, usage = _b.usage;
                return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0: return [4 /*yield*/, (0, exports.pieceRepos)().findOneByOrFail({
                                id: id,
                            })];
                        case 1:
                            existingMetadata = _c.sent();
                            return [4 /*yield*/, (0, exports.pieceRepos)().update(id, {
                                    projectUsage: usage,
                                    updated: existingMetadata.updated,
                                    created: existingMetadata.created,
                                })];
                        case 2:
                            _c.sent();
                            return [2 /*return*/];
                    }
                });
            });
        },
        resolveExactVersion: function (_a) {
            return __awaiter(this, arguments, void 0, function (_b) {
                var isExactVersion, pieceMetadata;
                var name = _b.name, version = _b.version, platformId = _b.platformId;
                return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0:
                            isExactVersion = shared_1.EXACT_VERSION_REGEX.test(version);
                            if (isExactVersion) {
                                return [2 /*return*/, version];
                            }
                            return [4 /*yield*/, this.getOrThrow({
                                    name: name,
                                    version: version,
                                    platformId: platformId,
                                })];
                        case 1:
                            pieceMetadata = _c.sent();
                            return [2 /*return*/, pieceMetadata.version];
                    }
                });
            });
        },
        create: function (_a) {
            return __awaiter(this, arguments, void 0, function (_b) {
                var existingMetadata, createdDate;
                var pieceMetadata = _b.pieceMetadata, platformId = _b.platformId, packageType = _b.packageType, pieceType = _b.pieceType, archiveId = _b.archiveId;
                return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0: return [4 /*yield*/, (0, exports.pieceRepos)().findOneBy({
                                name: pieceMetadata.name,
                                version: pieceMetadata.version,
                                platformId: platformId !== null && platformId !== void 0 ? platformId : (0, typeorm_1.IsNull)(),
                            })];
                        case 1:
                            existingMetadata = _c.sent();
                            if (!(0, shared_1.isNil)(existingMetadata)) {
                                throw new shared_1.NeoTrixError({
                                    code: shared_1.ErrorCode.VALIDATION,
                                    params: {
                                        message: "piece_metadata_already_exists name=".concat(pieceMetadata.name, " version=").concat(pieceMetadata.version),
                                    },
                                });
                            }
                            return [4 /*yield*/, findOldestCreatedDate({
                                    name: pieceMetadata.name,
                                    platformId: platformId,
                                })];
                        case 2:
                            createdDate = _c.sent();
                            return [2 /*return*/, (0, exports.pieceRepos)().save(__assign({ id: (0, shared_1.ntId)(), packageType: packageType, pieceType: pieceType, archiveId: archiveId, platformId: platformId, created: createdDate }, pieceMetadata))];
                    }
                });
            });
        },
        bulkDelete: function (pieces) {
            return __awaiter(this, void 0, void 0, function () {
                var _this = this;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4 /*yield*/, Promise.all(pieces.map(function (piece) { return __awaiter(_this, void 0, void 0, function () {
                                return __generator(this, function (_a) {
                                    switch (_a.label) {
                                        case 0: return [4 /*yield*/, (0, exports.pieceRepos)().delete({
                                                name: piece.name,
                                                version: piece.version,
                                            })];
                                        case 1:
                                            _a.sent();
                                            return [2 /*return*/];
                                    }
                                });
                            }); }))];
                        case 1:
                            _a.sent();
                            return [2 /*return*/];
                    }
                });
            });
        },
    };
};
exports.pieceMetadataService = pieceMetadataService;
var getPiecePackageWithoutArchive = function (log, platformId, pkg) { return __awaiter(void 0, void 0, void 0, function () {
    var pieceMetadata, piecePlatformId;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, (0, exports.pieceMetadataService)(log).getOrThrow({
                    name: pkg.pieceName,
                    version: pkg.pieceVersion,
                    platformId: platformId,
                })];
            case 1:
                pieceMetadata = _a.sent();
                switch (pieceMetadata.packageType) {
                    case shared_1.PackageType.ARCHIVE:
                        (0, shared_1.assertNotNullOrUndefined)(pieceMetadata.platformId, 'platformId is required');
                        return [2 /*return*/, {
                                pieceName: pieceMetadata.name,
                                pieceVersion: pieceMetadata.version,
                                pieceType: pieceMetadata.pieceType,
                                packageType: pieceMetadata.packageType,
                                archiveId: pieceMetadata.archiveId,
                                platformId: pieceMetadata.platformId,
                            }];
                    case shared_1.PackageType.REGISTRY: {
                        piecePlatformId = pieceMetadata.platformId;
                        if (pieceMetadata.pieceType === shared_1.PieceType.CUSTOM) {
                            (0, shared_1.assertNotNullOrUndefined)(piecePlatformId, 'platformId is required');
                            return [2 /*return*/, {
                                    pieceName: pieceMetadata.name,
                                    pieceVersion: pieceMetadata.version,
                                    packageType: pieceMetadata.packageType,
                                    pieceType: pieceMetadata.pieceType,
                                    platformId: piecePlatformId,
                                }];
                        }
                        return [2 /*return*/, {
                                pieceName: pieceMetadata.name,
                                pieceVersion: pieceMetadata.version,
                                packageType: pieceMetadata.packageType,
                                pieceType: pieceMetadata.pieceType,
                            }];
                    }
                }
                return [2 /*return*/];
        }
    });
}); };
exports.getPiecePackageWithoutArchive = getPiecePackageWithoutArchive;
function toPieceMetadataModelSummary(pieceMetadataEntityList, originalMetadataList, suggestionType) {
    return pieceMetadataEntityList.map(function (pieceMetadataEntity) {
        var originalMetadata = originalMetadataList.find(function (p) { return p.name === pieceMetadataEntity.name; });
        (0, shared_1.assertNotNullOrUndefined)(originalMetadata, "Original metadata not found for ".concat(pieceMetadataEntity.name));
        return __assign(__assign({}, pieceMetadataEntity), { actions: Object.keys(originalMetadata.actions).length, triggers: Object.keys(originalMetadata.triggers).length, suggestedActions: suggestionType === shared_1.SuggestionType.ACTION || suggestionType === shared_1.SuggestionType.ACTION_AND_TRIGGER ?
                Object.values(pieceMetadataEntity.actions) : undefined, suggestedTriggers: suggestionType === shared_1.SuggestionType.TRIGGER || suggestionType === shared_1.SuggestionType.ACTION_AND_TRIGGER ?
                Object.values(pieceMetadataEntity.triggers) : undefined });
    });
}
var isLoadingDevPieces = false;
var loadDevPiecesIfEnabled = function (log) { return __awaiter(void 0, void 0, void 0, function () {
    var devPiecesConfig;
    return __generator(this, function (_a) {
        if (devPiecesCache !== null) {
            return [2 /*return*/, devPiecesCache];
        }
        if (isLoadingDevPieces) {
            return [2 /*return*/, devPiecesCache !== null && devPiecesCache !== void 0 ? devPiecesCache : []];
        }
        devPiecesConfig = system_1.system.get(server_shared_1.AppSystemProp.DEV_PIECES);
        log.info({ devPiecesConfig: devPiecesConfig }, 'Loading dev pieces config');
        if ((0, shared_1.isNil)(devPiecesConfig) || (0, shared_1.isEmpty)(devPiecesConfig)) {
            log.warn('Dev pieces config is empty or nil');
            return [2 /*return*/, []];
        }
        isLoadingDevPieces = true;
        setTimeout(function () { return __awaiter(void 0, void 0, void 0, function () {
            var pieces, _a, error_1;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 5, 6, 7]);
                        if (!(devPiecesConfig === 'ALL')) return [3 /*break*/, 2];
                        return [4 /*yield*/, (0, server_shared_1.filePiecesUtils)(log).loadAllDistPiecesMetadata()];
                    case 1:
                        _a = _b.sent();
                        return [3 /*break*/, 4];
                    case 2: return [4 /*yield*/, (0, server_shared_1.filePiecesUtils)(log).loadDistPiecesMetadata(devPiecesConfig.split(','))];
                    case 3:
                        _a = _b.sent();
                        _b.label = 4;
                    case 4:
                        pieces = _a;
                        devPiecesCache = pieces.map(function (p) { return (__assign(__assign({ id: (0, shared_1.ntId)() }, p), { projectUsage: 0, pieceType: shared_1.PieceType.OFFICIAL, packageType: shared_1.PackageType.REGISTRY, created: new Date().toISOString(), updated: new Date().toISOString() })); });
                        log.info("[loadDevPiecesIfEnabled] Successfully loaded ".concat(devPiecesCache.length, " dev pieces into memory"));
                        return [3 /*break*/, 7];
                    case 5:
                        error_1 = _b.sent();
                        log.error({ error: error_1 }, '[loadDevPiecesIfEnabled] Background dev pieces loading failed');
                        return [3 /*break*/, 7];
                    case 6:
                        isLoadingDevPieces = false;
                        return [7 /*endfinally*/];
                    case 7: return [2 /*return*/];
                }
            });
        }); }, 0);
        return [2 /*return*/, devPiecesCache !== null && devPiecesCache !== void 0 ? devPiecesCache : []];
    });
}); };
var findOldestCreatedDate = function (_a) { return __awaiter(void 0, [_a], void 0, function (_b) {
    var piece;
    var _c;
    var name = _b.name, platformId = _b.platformId;
    return __generator(this, function (_d) {
        switch (_d.label) {
            case 0: return [4 /*yield*/, (0, exports.pieceRepos)().findOne({
                    where: {
                        name: name,
                        platformId: platformId !== null && platformId !== void 0 ? platformId : (0, typeorm_1.IsNull)(),
                    },
                    order: {
                        created: 'ASC',
                    },
                })];
            case 1:
                piece = _d.sent();
                return [2 /*return*/, (_c = piece === null || piece === void 0 ? void 0 : piece.created) !== null && _c !== void 0 ? _c : (0, dayjs_1.default)().toISOString()];
        }
    });
}); };
var enrichTags = function (platformId, pieces, includeTags) { return __awaiter(void 0, void 0, void 0, function () {
    var tags;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                if (!includeTags || (0, shared_1.isNil)(platformId)) {
                    return [2 /*return*/, pieces];
                }
                return [4 /*yield*/, piece_tag_service_1.pieceTagService.findByPlatform(platformId)];
            case 1:
                tags = _a.sent();
                return [2 /*return*/, pieces.map(function (piece) {
                        var _a;
                        return __assign(__assign({}, piece), { tags: (_a = tags[piece.name]) !== null && _a !== void 0 ? _a : [] });
                    })];
        }
    });
}); };
var findNextExcludedVersion = function (version) {
    if (version === null || version === void 0 ? void 0 : version.startsWith('^')) {
        var baseVersion = version.substring(1);
        return {
            baseVersion: baseVersion,
            nextExcludedVersion: increaseMajorVersion(baseVersion),
        };
    }
    if (version === null || version === void 0 ? void 0 : version.startsWith('~')) {
        var baseVersion = version.substring(1);
        return {
            baseVersion: baseVersion,
            nextExcludedVersion: increaseMinorVersion(baseVersion),
        };
    }
    if ((0, shared_1.isNil)(version)) {
        return undefined;
    }
    return {
        baseVersion: version,
        nextExcludedVersion: increasePatchVersion(version),
    };
};
var increasePatchVersion = function (version) {
    var incrementedVersion = semver_1.default.inc(version, 'patch');
    if ((0, shared_1.isNil)(incrementedVersion)) {
        throw new Error("Failed to increase patch version ".concat(version));
    }
    return incrementedVersion;
};
var increaseMinorVersion = function (version) {
    var incrementedVersion = semver_1.default.inc(version, 'minor');
    if ((0, shared_1.isNil)(incrementedVersion)) {
        throw new Error("Failed to increase minor version ".concat(version));
    }
    return incrementedVersion;
};
var increaseMajorVersion = function (version) {
    var incrementedVersion = semver_1.default.inc(version, 'major');
    if ((0, shared_1.isNil)(incrementedVersion)) {
        throw new Error("Failed to increase major version ".concat(version));
    }
    return incrementedVersion;
};
function findAllPiecesVersionsSortedByNameAscVersionDesc(_a) {
    return __awaiter(this, arguments, void 0, function (_b) {
        var piecesFromDatabase, piecesFromDatabaseFiltered, piecesFromDevelopment;
        var platformId = _b.platformId, release = _b.release, log = _b.log;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0: return [4 /*yield*/, (0, local_piece_cache_1.localPieceCache)(log).getSortedbyNameAscThenVersionDesc()];
                case 1:
                    piecesFromDatabase = _c.sent();
                    piecesFromDatabaseFiltered = piecesFromDatabase.filter(function (piece) { return (isOfficialPiece(piece) || isCustomPiece(platformId, piece)) && isSupportedRelease(release, piece); });
                    return [4 /*yield*/, loadDevPiecesIfEnabled(log)
                        // Dev pieces come FIRST so they take priority during deduplication.
                        // Dev pieces have full auth objects (with validate/options functions),
                        // while DB pieces from cloud sync have auth: null (JSON strips functions).
                    ];
                case 2:
                    piecesFromDevelopment = _c.sent();
                    // Dev pieces come FIRST so they take priority during deduplication.
                    // Dev pieces have full auth objects (with validate/options functions),
                    // while DB pieces from cloud sync have auth: null (JSON strips functions).
                    return [2 /*return*/, __spreadArray(__spreadArray([], piecesFromDevelopment, true), piecesFromDatabaseFiltered, true)];
            }
        });
    });
}
function isSupportedRelease(release, piece) {
    if ((0, shared_1.isNil)(release)) {
        return true;
    }
    if (!(0, shared_1.isNil)(piece.maximumSupportedRelease) && semver_1.default.compare(release, piece.maximumSupportedRelease) == 1) {
        return false;
    }
    if (!(0, shared_1.isNil)(piece.minimumSupportedRelease) && semver_1.default.compare(release, piece.minimumSupportedRelease) == -1) {
        return false;
    }
    return true;
}
function isOfficialPiece(piece) {
    return piece.pieceType === shared_1.PieceType.OFFICIAL && (0, shared_1.isNil)(piece.projectId) && (0, shared_1.isNil)(piece.platformId);
}
function isCustomPiece(platformId, piece) {
    if ((0, shared_1.isNil)(platformId)) {
        return false;
    }
    return piece.platformId === platformId && (0, shared_1.isNil)(piece.projectId) && piece.pieceType === shared_1.PieceType.CUSTOM;
}
