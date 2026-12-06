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
exports.RemoveProjectIdFromPieceMetadata1762358403172 = void 0;
var RemoveProjectIdFromPieceMetadata1762358403172 = /** @class */ (function () {
    function RemoveProjectIdFromPieceMetadata1762358403172() {
        this.name = 'RemoveProjectIdFromPieceMetadata1762358403172';
    }
    RemoveProjectIdFromPieceMetadata1762358403172.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_piece_metadata_name_project_id_version\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"piece_metadata\" DROP CONSTRAINT \"fk_piece_metadata_project_id\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            UPDATE \"piece_metadata\" pm\n            SET \"platformId\" = p.\"platformId\"\n            FROM \"project\" p\n            WHERE pm.\"projectId\" IS NOT NULL AND pm.\"projectId\" = p.\"id\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"piece_metadata\" DROP COLUMN \"projectId\"\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"piece_metadata\"\n            ADD \"projectId\" character varying(21)\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DELETE FROM \"piece_metadata\" pm1\n            USING \"piece_metadata\" pm2\n            WHERE\n                pm1.ctid < pm2.ctid\n                AND pm1.\"name\" = pm2.\"name\"\n                AND pm1.\"version\" = pm2.\"version\"\n                AND pm1.\"platformId\" = pm2.\"platformId\"\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_piece_metadata_name_platform_id_version\" ON \"piece_metadata\" (\"name\", \"version\", \"platformId\")\n        ")];
                    case 7:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    RemoveProjectIdFromPieceMetadata1762358403172.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_piece_metadata_name_platform_id_version\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"piece_metadata\" DROP COLUMN \"projectId\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"piece_metadata\"\n            ADD \"projectId\" character varying\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"piece_metadata\"\n            ADD CONSTRAINT \"fk_piece_metadata_project_id\" FOREIGN KEY (\"projectId\") REFERENCES \"project\"(\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_piece_metadata_name_project_id_version\" ON \"piece_metadata\" (\"name\", \"version\", \"projectId\")\n        ")];
                    case 5:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return RemoveProjectIdFromPieceMetadata1762358403172;
}());
exports.RemoveProjectIdFromPieceMetadata1762358403172 = RemoveProjectIdFromPieceMetadata1762358403172;
