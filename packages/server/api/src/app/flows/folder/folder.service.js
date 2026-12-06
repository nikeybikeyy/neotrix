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
Object.defineProperty(exports, "__esModule", { value: true });
exports.flowFolderService = exports.folderRepo = void 0;
var shared_1 = require("@neotrix/shared");
var repo_factory_1 = require("../../core/db/repo-factory");
var build_paginator_1 = require("../../helper/pagination/build-paginator");
var pagination_utils_1 = require("../../helper/pagination/pagination-utils");
var flow_service_1 = require("../flow/flow.service");
var folder_entity_1 = require("./folder.entity");
exports.folderRepo = (0, repo_factory_1.repoFactory)(folder_entity_1.FolderEntity);
var flowFolderService = function (log) { return ({
    delete: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var projectId, folderId, folder;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        projectId = params.projectId, folderId = params.folderId;
                        return [4 /*yield*/, this.getOneOrThrow({ projectId: projectId, folderId: folderId })];
                    case 1:
                        folder = _a.sent();
                        return [4 /*yield*/, (0, exports.folderRepo)().delete({
                                id: folder.id,
                                projectId: projectId,
                            })];
                    case 2:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    },
    update: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var projectId, folderId, request, folder, folderWithDisplayName;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        projectId = params.projectId, folderId = params.folderId, request = params.request;
                        return [4 /*yield*/, this.getOneOrThrow({ projectId: projectId, folderId: folderId })];
                    case 1:
                        folder = _a.sent();
                        return [4 /*yield*/, this.getOneByDisplayNameCaseInsensitive({
                                projectId: projectId,
                                displayName: request.displayName,
                            })];
                    case 2:
                        folderWithDisplayName = _a.sent();
                        if (folderWithDisplayName && folderWithDisplayName.id !== folderId) {
                            throw new shared_1.NeoTrixError({
                                code: shared_1.ErrorCode.VALIDATION,
                                params: { message: 'Folder displayName is used' },
                            });
                        }
                        return [4 /*yield*/, (0, exports.folderRepo)().update(folder.id, {
                                displayName: request.displayName,
                            })];
                    case 3:
                        _a.sent();
                        return [2 /*return*/, this.getOneOrThrow({ projectId: projectId, folderId: folderId })];
                }
            });
        });
    },
    upsert: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var projectId, request, folderWithDisplayName, folderId, folder;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        projectId = params.projectId, request = params.request;
                        return [4 /*yield*/, this.getOneByDisplayNameCaseInsensitive({
                                projectId: projectId,
                                displayName: request.displayName,
                            })];
                    case 1:
                        folderWithDisplayName = _a.sent();
                        if (!(0, shared_1.isNil)(folderWithDisplayName)) {
                            return [2 /*return*/, this.update({
                                    projectId: projectId,
                                    folderId: folderWithDisplayName.id,
                                    request: request,
                                })];
                        }
                        folderId = (0, shared_1.ntId)();
                        return [4 /*yield*/, (0, exports.folderRepo)().upsert({
                                id: folderId,
                                projectId: projectId,
                                displayName: request.displayName,
                            }, ['projectId', 'displayName'])];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, (0, exports.folderRepo)().findOneByOrFail({ projectId: projectId, id: folderId })];
                    case 3:
                        folder = _a.sent();
                        return [2 /*return*/, __assign(__assign({}, folder), { numberOfFlows: 0 })];
                }
            });
        });
    },
    list: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var projectId, cursorRequest, limit, decodedCursor, paginator, queryBuilder, paginationResponse;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        projectId = params.projectId, cursorRequest = params.cursorRequest, limit = params.limit;
                        decodedCursor = pagination_utils_1.paginationHelper.decodeCursor(cursorRequest);
                        paginator = (0, build_paginator_1.buildPaginator)({
                            entity: folder_entity_1.FolderEntity,
                            query: {
                                limit: limit,
                                order: 'ASC',
                                afterCursor: decodedCursor.nextCursor,
                                beforeCursor: decodedCursor.previousCursor,
                            },
                        });
                        queryBuilder = (0, exports.folderRepo)()
                            .createQueryBuilder('folder')
                            .leftJoin('flow', 'flow', 'flow.folderId = folder.id')
                            .addSelect('COUNT(flow.id)::int', 'numberOfFlows')
                            .where('folder.projectId = :projectId', { projectId: projectId })
                            .groupBy('folder.id');
                        return [4 /*yield*/, paginator.paginate(queryBuilder)];
                    case 1:
                        paginationResponse = _a.sent();
                        return [2 /*return*/, pagination_utils_1.paginationHelper.createPage(paginationResponse.data, paginationResponse.cursor)];
                }
            });
        });
    },
    getOneByDisplayNameCaseInsensitive: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var projectId, displayName;
            return __generator(this, function (_a) {
                projectId = params.projectId, displayName = params.displayName;
                return [2 /*return*/, (0, exports.folderRepo)().createQueryBuilder('folder')
                        .where('folder.projectId = :projectId', { projectId: projectId })
                        .andWhere('LOWER(folder.displayName) = LOWER(:displayName)', { displayName: displayName })
                        .getOne()];
            });
        });
    },
    getOneOrThrow: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var projectId, folderId, folder, numberOfFlows;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        projectId = params.projectId, folderId = params.folderId;
                        return [4 /*yield*/, (0, exports.folderRepo)().findOneBy({ projectId: projectId, id: folderId })];
                    case 1:
                        folder = _a.sent();
                        if (!folder) {
                            throw new shared_1.NeoTrixError({
                                code: shared_1.ErrorCode.ENTITY_NOT_FOUND,
                                params: {
                                    message: "Folder ".concat(folderId, " is not found"),
                                },
                            });
                        }
                        return [4 /*yield*/, (0, flow_service_1.flowService)(log).count({ projectId: projectId, folderId: folderId })];
                    case 2:
                        numberOfFlows = _a.sent();
                        return [2 /*return*/, __assign(__assign({}, folder), { numberOfFlows: numberOfFlows })];
                }
            });
        });
    },
}); };
exports.flowFolderService = flowFolderService;
