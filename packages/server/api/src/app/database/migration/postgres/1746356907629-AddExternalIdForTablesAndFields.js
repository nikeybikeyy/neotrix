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
exports.AddExternalIdForTablesAndFields1746356907629 = void 0;
var shared_1 = require("@neotrix/shared");
var AddExternalIdForTablesAndFields1746356907629 = /** @class */ (function () {
    function AddExternalIdForTablesAndFields1746356907629() {
        this.name = 'AddExternalIdForTablesAndFields1746356907629';
    }
    AddExternalIdForTablesAndFields1746356907629.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var tables, _i, tables_1, table, externalId, fields, _a, fields_1, field, externalId;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"table\"\n            ADD \"externalId\" character varying\n        ")];
                    case 1:
                        _b.sent();
                        return [4 /*yield*/, queryRunner.query("\n            SELECT * FROM \"table\"\n        ")];
                    case 2:
                        tables = _b.sent();
                        _i = 0, tables_1 = tables;
                        _b.label = 3;
                    case 3:
                        if (!(_i < tables_1.length)) return [3 /*break*/, 6];
                        table = tables_1[_i];
                        externalId = (0, shared_1.ntId)();
                        return [4 /*yield*/, queryRunner.query("\n                UPDATE \"table\"\n                SET \"externalId\" = '".concat(externalId, "'\n                WHERE id = '").concat(table.id, "'\n            "))];
                    case 4:
                        _b.sent();
                        _b.label = 5;
                    case 5:
                        _i++;
                        return [3 /*break*/, 3];
                    case 6: return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"table\"\n            ALTER COLUMN \"externalId\" SET NOT NULL\n        ")];
                    case 7:
                        _b.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"field\"\n            ADD \"externalId\" character varying\n        ")];
                    case 8:
                        _b.sent();
                        return [4 /*yield*/, queryRunner.query("\n            SELECT * FROM \"field\"\n        ")];
                    case 9:
                        fields = _b.sent();
                        _a = 0, fields_1 = fields;
                        _b.label = 10;
                    case 10:
                        if (!(_a < fields_1.length)) return [3 /*break*/, 13];
                        field = fields_1[_a];
                        externalId = (0, shared_1.ntId)();
                        return [4 /*yield*/, queryRunner.query("\n                UPDATE \"field\"\n                SET \"externalId\" = '".concat(externalId, "'\n                WHERE id = '").concat(field.id, "'\n            "))];
                    case 11:
                        _b.sent();
                        _b.label = 12;
                    case 12:
                        _a++;
                        return [3 /*break*/, 10];
                    case 13: return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"field\"\n            ALTER COLUMN \"externalId\" SET NOT NULL\n        ")];
                    case 14:
                        _b.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    AddExternalIdForTablesAndFields1746356907629.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"field\" DROP COLUMN \"externalId\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"table\" DROP COLUMN \"externalId\"\n        ")];
                    case 2:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return AddExternalIdForTablesAndFields1746356907629;
}());
exports.AddExternalIdForTablesAndFields1746356907629 = AddExternalIdForTablesAndFields1746356907629;
