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
exports.ChangeTeamsToPersonalInCommunity1765709274266 = void 0;
var shared_1 = require("@neotrix/shared");
var database_common_1 = require("../../database-common");
var ChangeTeamsToPersonalInCommunity1765709274266 = /** @class */ (function () {
    function ChangeTeamsToPersonalInCommunity1765709274266() {
        this.name = 'ChangeTeamsToPersonalInCommunity1765709274266';
    }
    ChangeTeamsToPersonalInCommunity1765709274266.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var oldestProjectRows, oldestIds;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if ((0, database_common_1.isNotOneOfTheseEditions)([shared_1.NtEdition.COMMUNITY])) {
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, queryRunner.query("\n            UPDATE \"project\"\n            SET \"type\" = 'PERSONAL'\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            SELECT p.id\n            FROM \"project\" p\n            INNER JOIN (\n                SELECT \"ownerId\", MIN(\"created\") AS min_created\n                FROM \"project\"\n                GROUP BY \"ownerId\"\n            ) oldest\n            ON p.\"ownerId\" = oldest.\"ownerId\" AND p.\"created\" = oldest.min_created\n        ")];
                    case 2:
                        oldestProjectRows = _a.sent();
                        oldestIds = oldestProjectRows.map(function (row) { return row.id; });
                        if (!(oldestIds.length > 0)) return [3 /*break*/, 4];
                        return [4 /*yield*/, queryRunner.query("DELETE FROM \"project\" WHERE id NOT IN (".concat(oldestIds.map(function (_, i) { return "$".concat(i + 1); }).join(','), ")"), oldestIds)];
                    case 3:
                        _a.sent();
                        _a.label = 4;
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    ChangeTeamsToPersonalInCommunity1765709274266.prototype.down = function (_queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/];
            });
        });
    };
    return ChangeTeamsToPersonalInCommunity1765709274266;
}());
exports.ChangeTeamsToPersonalInCommunity1765709274266 = ChangeTeamsToPersonalInCommunity1765709274266;
