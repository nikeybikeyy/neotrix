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
exports.tagService = void 0;
var shared_1 = require("@neotrix/shared");
var typeorm_1 = require("typeorm");
var repo_factory_1 = require("../../core/db/repo-factory");
var build_paginator_1 = require("../../helper/pagination/build-paginator");
var pagination_utils_1 = require("../../helper/pagination/pagination-utils");
var tag_entity_1 = require("./tag-entity");
var repo = (0, repo_factory_1.repoFactory)(tag_entity_1.TagEntity);
exports.tagService = {
    convertIdsToNames: function (platformId, names) {
        return __awaiter(this, void 0, void 0, function () {
            var tagEntities;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, repo().findBy({
                            platformId: platformId,
                            name: (0, typeorm_1.In)(names),
                        })];
                    case 1:
                        tagEntities = _a.sent();
                        return [2 /*return*/, tagEntities.map(function (tag) { return tag.id; })];
                }
            });
        });
    },
    findNamesByIds: function (tagIds) {
        return __awaiter(this, void 0, void 0, function () {
            var tagEntities;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, repo().findBy({
                            id: (0, typeorm_1.In)(tagIds),
                        })];
                    case 1:
                        tagEntities = _a.sent();
                        return [2 /*return*/, tagEntities.reduce(function (acc, tag) {
                                acc[tag.id] = tag.name;
                                return acc;
                            }, {})];
                }
            });
        });
    },
    upsert: function (platformId, name) {
        return __awaiter(this, void 0, void 0, function () {
            var clonedName, existingTag;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        clonedName = name.trim().toLocaleLowerCase();
                        return [4 /*yield*/, repo().findOneBy({ name: clonedName, platformId: platformId })];
                    case 1:
                        existingTag = _a.sent();
                        if (existingTag) {
                            return [2 /*return*/, existingTag];
                        }
                        return [4 /*yield*/, repo().upsert({ id: (0, shared_1.ntId)(), name: clonedName, platformId: platformId }, ['name', 'platformId'])];
                    case 2:
                        _a.sent();
                        return [2 /*return*/, repo().findOneByOrFail({ name: clonedName, platformId: platformId })];
                }
            });
        });
    },
    list: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var decodedCursor, paginator, _c, data, cursor;
            var _d, _e;
            var platformId = _b.platformId, request = _b.request;
            return __generator(this, function (_f) {
                switch (_f.label) {
                    case 0:
                        decodedCursor = pagination_utils_1.paginationHelper.decodeCursor((_d = request.cursor) !== null && _d !== void 0 ? _d : null);
                        paginator = (0, build_paginator_1.buildPaginator)({
                            entity: tag_entity_1.TagEntity,
                            query: {
                                limit: (_e = request.limit) !== null && _e !== void 0 ? _e : 10,
                                order: 'ASC',
                                afterCursor: decodedCursor.nextCursor,
                                beforeCursor: decodedCursor.previousCursor,
                            },
                        });
                        return [4 /*yield*/, paginator.paginate(repo().createQueryBuilder().where({ platformId: platformId }))];
                    case 1:
                        _c = _f.sent(), data = _c.data, cursor = _c.cursor;
                        return [2 /*return*/, pagination_utils_1.paginationHelper.createPage(data, cursor)];
                }
            });
        });
    },
};
