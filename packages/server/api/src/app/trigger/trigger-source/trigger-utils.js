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
exports.triggerUtils = void 0;
var shared_1 = require("@neotrix/shared");
var piece_metadata_service_1 = require("../../pieces/metadata/piece-metadata-service");
var project_service_1 = require("../../project/project-service");
var triggerUtils = function (log) { return ({
    getPieceTriggerOrThrow: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var pieceTrigger;
            var flowVersion = _b.flowVersion, projectId = _b.projectId;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, this.getPieceTrigger({
                            flowVersion: flowVersion,
                            projectId: projectId,
                        })];
                    case 1:
                        pieceTrigger = _c.sent();
                        if ((0, shared_1.isNil)(pieceTrigger)) {
                            throw new shared_1.NeoTrixError({
                                code: shared_1.ErrorCode.PIECE_TRIGGER_NOT_FOUND,
                                params: {
                                    pieceName: flowVersion.trigger.settings.pieceName,
                                    pieceVersion: flowVersion.trigger.settings.pieceVersion,
                                    triggerName: flowVersion.trigger.settings.triggerName,
                                },
                            });
                        }
                        return [2 /*return*/, pieceTrigger];
                }
            });
        });
    },
    getPieceTrigger: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var _c, pieceName, pieceVersion, triggerName;
            var flowVersion = _b.flowVersion, projectId = _b.projectId;
            return __generator(this, function (_d) {
                if (flowVersion.trigger.type !== shared_1.FlowTriggerType.PIECE) {
                    return [2 /*return*/, null];
                }
                _c = flowVersion.trigger.settings, pieceName = _c.pieceName, pieceVersion = _c.pieceVersion, triggerName = _c.triggerName;
                if ((0, shared_1.isNil)(triggerName)) {
                    return [2 /*return*/, null];
                }
                return [2 /*return*/, this.getPieceTriggerByName({
                        pieceName: pieceName,
                        pieceVersion: pieceVersion,
                        triggerName: triggerName,
                        projectId: projectId,
                    })];
            });
        });
    },
    getPieceTriggerByName: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var platformId, piece, pieceTrigger;
            var pieceName = _b.pieceName, pieceVersion = _b.pieceVersion, triggerName = _b.triggerName, projectId = _b.projectId;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, project_service_1.projectService.getPlatformId(projectId)];
                    case 1:
                        platformId = _c.sent();
                        return [4 /*yield*/, (0, piece_metadata_service_1.pieceMetadataService)(log).get({
                                platformId: platformId,
                                name: pieceName,
                                version: pieceVersion,
                            })];
                    case 2:
                        piece = _c.sent();
                        if ((0, shared_1.isNil)(piece) || (0, shared_1.isNil)(triggerName)) {
                            return [2 /*return*/, null];
                        }
                        pieceTrigger = piece.triggers[triggerName];
                        return [2 /*return*/, pieceTrigger];
                }
            });
        });
    },
}); };
exports.triggerUtils = triggerUtils;
