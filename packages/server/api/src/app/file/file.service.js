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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.fileService = exports.fileRepo = void 0;
var server_shared_1 = require("@neotrix/server-shared");
var shared_1 = require("@neotrix/shared");
var dayjs_1 = __importDefault(require("dayjs"));
var typeorm_1 = require("typeorm");
var repo_factory_1 = require("../core/db/repo-factory");
var system_1 = require("../helper/system/system");
var file_entity_1 = require("./file.entity");
var s3_helper_1 = require("./s3-helper");
exports.fileRepo = (0, repo_factory_1.repoFactory)(file_entity_1.FileEntity);
var EXECUTION_DATA_RETENTION_DAYS = system_1.system.getNumberOrThrow(server_shared_1.AppSystemProp.EXECUTION_DATA_RETENTION_DAYS);
var saveFileToDb = function (baseFile, data) { return __awaiter(void 0, void 0, void 0, function () {
    return __generator(this, function (_a) {
        (0, shared_1.assertNotNullOrUndefined)(data, 'data is required');
        return [2 /*return*/, (0, exports.fileRepo)().save(__assign(__assign({}, baseFile), { location: shared_1.FileLocation.DB, data: data }))];
    });
}); };
var fileService = function (log) { return ({
    save: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var baseFile, location, _a, s3Key, savedFile, error_1;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        baseFile = {
                            id: (_b = params.fileId) !== null && _b !== void 0 ? _b : (0, shared_1.ntId)(),
                            projectId: params.projectId,
                            platformId: params.platformId,
                            type: params.type,
                            fileName: params.fileName,
                            compression: params.compression,
                            size: params.size,
                            metadata: params.metadata,
                            created: (0, dayjs_1.default)().toISOString(),
                            updated: (0, dayjs_1.default)().toISOString(),
                        };
                        location = getLocationForFile(params.type);
                        _a = location;
                        switch (_a) {
                            case shared_1.FileLocation.DB: return [3 /*break*/, 1];
                            case shared_1.FileLocation.S3: return [3 /*break*/, 2];
                        }
                        return [3 /*break*/, 8];
                    case 1:
                        {
                            return [2 /*return*/, saveFileToDb(baseFile, params.data)];
                        }
                        _c.label = 2;
                    case 2:
                        _c.trys.push([2, 7, , 8]);
                        return [4 /*yield*/, (0, s3_helper_1.s3Helper)(log).constructS3Key(params.platformId, params.projectId, params.type, baseFile.id)];
                    case 3:
                        s3Key = _c.sent();
                        if (!!(0, shared_1.isNil)(params.data)) return [3 /*break*/, 5];
                        return [4 /*yield*/, (0, s3_helper_1.s3Helper)(log).uploadFile(s3Key, params.data)];
                    case 4:
                        _c.sent();
                        _c.label = 5;
                    case 5: return [4 /*yield*/, (0, exports.fileRepo)().save(__assign(__assign({}, baseFile), { location: shared_1.FileLocation.S3, s3Key: s3Key }))];
                    case 6:
                        savedFile = _c.sent();
                        return [2 /*return*/, savedFile];
                    case 7:
                        error_1 = _c.sent();
                        server_shared_1.exceptionHandler.handle(error_1, log);
                        return [2 /*return*/, saveFileToDb(baseFile, params.data)];
                    case 8: return [2 /*return*/];
                }
            });
        });
    },
    exists: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var file;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, exports.fileRepo)().findOneBy({
                            projectId: params.projectId,
                            id: params.fileId,
                            type: params.type,
                        })];
                    case 1:
                        file = _a.sent();
                        return [2 /*return*/, !(0, shared_1.isNil)(file)];
                }
            });
        });
    },
    getFile: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var file;
            var projectId = _b.projectId, fileId = _b.fileId, type = _b.type;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, (0, exports.fileRepo)().findOneBy({
                            projectId: projectId,
                            id: fileId,
                            type: type,
                        })];
                    case 1:
                        file = _c.sent();
                        return [2 /*return*/, file];
                }
            });
        });
    },
    getFileOrThrow: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var file;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.getFile(params)];
                    case 1:
                        file = _a.sent();
                        if ((0, shared_1.isNil)(file)) {
                            throw new shared_1.NeoTrixError({
                                code: shared_1.ErrorCode.FILE_NOT_FOUND,
                                params: {
                                    id: params.fileId,
                                },
                            });
                        }
                        return [2 /*return*/, file];
                }
            });
        });
    },
    getDataOrUndefined: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var error_2;
            var projectId = _b.projectId, fileId = _b.fileId, type = _b.type;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        _c.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, this.getDataOrThrow({ projectId: projectId, fileId: fileId, type: type })];
                    case 1: return [2 /*return*/, _c.sent()];
                    case 2:
                        error_2 = _c.sent();
                        log.error({
                            error: error_2,
                        }, '[FileService#getData] error');
                        return [2 /*return*/, undefined];
                    case 3: return [2 /*return*/];
                }
            });
        });
    },
    getDataOrThrow: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var file, data, _c, _d, _e;
            var _f;
            var projectId = _b.projectId, fileId = _b.fileId, type = _b.type;
            return __generator(this, function (_g) {
                switch (_g.label) {
                    case 0: return [4 /*yield*/, (0, exports.fileRepo)().findOneBy({
                            projectId: projectId,
                            id: fileId,
                            type: type,
                        })];
                    case 1:
                        file = _g.sent();
                        if ((0, shared_1.isNil)(file)) {
                            throw new shared_1.NeoTrixError({
                                code: shared_1.ErrorCode.FILE_NOT_FOUND,
                                params: {
                                    id: fileId,
                                },
                            });
                        }
                        _d = (_c = server_shared_1.fileCompressor).decompress;
                        _f = {};
                        if (!(file.location === shared_1.FileLocation.DB)) return [3 /*break*/, 2];
                        _e = file.data;
                        return [3 /*break*/, 4];
                    case 2: return [4 /*yield*/, (0, s3_helper_1.s3Helper)(log).getFile(file.s3Key)];
                    case 3:
                        _e = _g.sent();
                        _g.label = 4;
                    case 4: return [4 /*yield*/, _d.apply(_c, [(_f.data = _e,
                                _f.compression = file.compression,
                                _f)])];
                    case 5:
                        data = _g.sent();
                        return [2 /*return*/, {
                                metadata: file.metadata,
                                data: data,
                                fileName: file.fileName,
                            }];
                }
            });
        });
    },
    deleteStaleBulk: function (types) {
        return __awaiter(this, void 0, void 0, function () {
            var retentionDateBoundary, maximumFilesToDeletePerIteration, affected, totalAffected, staleFiles, s3Keys, result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        retentionDateBoundary = (0, dayjs_1.default)().subtract(EXECUTION_DATA_RETENTION_DAYS, 'days').toISOString();
                        maximumFilesToDeletePerIteration = 4000;
                        affected = undefined;
                        totalAffected = 0;
                        _a.label = 1;
                    case 1:
                        if (!((0, shared_1.isNil)(affected) || affected === maximumFilesToDeletePerIteration)) return [3 /*break*/, 5];
                        return [4 /*yield*/, (0, exports.fileRepo)().find({
                                select: ['id', 'created', 's3Key'],
                                where: {
                                    type: (0, typeorm_1.In)(types),
                                    created: (0, typeorm_1.LessThanOrEqual)(retentionDateBoundary),
                                },
                                take: maximumFilesToDeletePerIteration,
                            })];
                    case 2:
                        staleFiles = _a.sent();
                        s3Keys = staleFiles.filter(function (f) { return !(0, shared_1.isNil)(f.s3Key); }).map(function (f) { return f.s3Key; });
                        return [4 /*yield*/, (0, s3_helper_1.s3Helper)(log).deleteFiles(s3Keys)];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, (0, exports.fileRepo)().delete({
                                type: (0, typeorm_1.In)(types),
                                created: (0, typeorm_1.LessThanOrEqual)(retentionDateBoundary),
                                id: (0, typeorm_1.In)(staleFiles.map(function (file) { return file.id; })),
                            })];
                    case 4:
                        result = _a.sent();
                        affected = result.affected || 0;
                        totalAffected += affected;
                        log.info({
                            counts: affected,
                            types: types,
                        }, '[FileService#deleteStaleBulk] iteration completed');
                        return [3 /*break*/, 1];
                    case 5:
                        log.info({
                            totalAffected: totalAffected,
                            types: types,
                        }, '[FileService#deleteStaleBulk] completed');
                        return [2 /*return*/];
                }
            });
        });
    },
}); };
exports.fileService = fileService;
function getLocationForFile(type) {
    var FILE_LOCATION = system_1.system.getOrThrow(server_shared_1.AppSystemProp.FILE_STORAGE_LOCATION);
    if (isExecutionDataFileThatExpires(type)) {
        return FILE_LOCATION;
    }
    return shared_1.FileLocation.DB;
}
function isExecutionDataFileThatExpires(type) {
    switch (type) {
        case shared_1.FileType.FLOW_RUN_LOG:
        case shared_1.FileType.FLOW_STEP_FILE:
        case shared_1.FileType.TRIGGER_PAYLOAD:
        case shared_1.FileType.TRIGGER_EVENT_FILE:
        case shared_1.FileType.PLATFORM_ASSET:
            return true;
        case shared_1.FileType.SAMPLE_DATA:
        case shared_1.FileType.SAMPLE_DATA_INPUT:
        case shared_1.FileType.PACKAGE_ARCHIVE:
        case shared_1.FileType.PROJECT_RELEASE:
        case shared_1.FileType.FLOW_VERSION_BACKUP:
            return false;
        default:
            throw new Error("File type ".concat(type, " is not supported"));
    }
}
