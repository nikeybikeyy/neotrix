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
exports.pieceTagService = void 0;
var shared_1 = require("@neotrix/shared");
var typeorm_1 = require("typeorm");
var repo_factory_1 = require("../../../core/db/repo-factory");
var tag_service_1 = require("../tag-service");
var piece_tag_entity_1 = require("./piece-tag.entity");
var pieceTagsRepo = (0, repo_factory_1.repoFactory)(piece_tag_entity_1.PieceTagEntity);
exports.pieceTagService = {
    set: function (platformId, pieceName, tags) {
        return __awaiter(this, void 0, void 0, function () {
            var tagIds;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, Promise.all(tags.map(function (tag) { return tag_service_1.tagService.upsert(platformId, tag).then(function (tag) { return tag.id; }); }))];
                    case 1:
                        tagIds = _a.sent();
                        return [4 /*yield*/, pieceTagsRepo().delete({ pieceName: pieceName, platformId: platformId })];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, pieceTagsRepo().upsert(tagIds.map(function (tagId) { return ({ id: (0, shared_1.ntId)(), tagId: tagId, pieceName: pieceName, platformId: platformId }); }), ['tagId', 'pieceName'])];
                    case 3:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    },
    findByPlatform: function (platformId) {
        return __awaiter(this, void 0, void 0, function () {
            var pieceTags, tagIds, tags;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, pieceTagsRepo().findBy({ platformId: platformId })];
                    case 1:
                        pieceTags = _a.sent();
                        tagIds = Array.from(new Set(pieceTags.map(function (pieceTag) { return pieceTag.tagId; })));
                        return [4 /*yield*/, tag_service_1.tagService.findNamesByIds(tagIds)];
                    case 2:
                        tags = _a.sent();
                        return [2 /*return*/, pieceTags.reduce(function (acc, pieceTag) {
                                acc[pieceTag.pieceName] = acc[pieceTag.pieceName] || [];
                                acc[pieceTag.pieceName].push(tags[pieceTag.tagId]);
                                return acc;
                            }, {})];
                }
            });
        });
    },
    findByPlatformAndTags: function (platformId, pieceTags) {
        return __awaiter(this, void 0, void 0, function () {
            var tagIds, pieceTagEntities;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, tag_service_1.tagService.convertIdsToNames(platformId, pieceTags)];
                    case 1:
                        tagIds = _a.sent();
                        return [4 /*yield*/, pieceTagsRepo().findBy({
                                platformId: platformId,
                                tagId: (0, typeorm_1.In)(tagIds),
                            })];
                    case 2:
                        pieceTagEntities = _a.sent();
                        return [2 /*return*/, pieceTagEntities.map(function (pieceTag) { return pieceTag.pieceName; })];
                }
            });
        });
    },
};
