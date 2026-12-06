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
exports.RemoveUnusedFieldsinBilling1700132368636 = void 0;
var shared_1 = require("@neotrix/shared");
var database_common_1 = require("../../database-common");
var RemoveUnusedFieldsinBilling1700132368636 = /** @class */ (function () {
    function RemoveUnusedFieldsinBilling1700132368636() {
        this.name = 'RemoveUnusedFieldsinBilling1700132368636';
    }
    RemoveUnusedFieldsinBilling1700132368636.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if ((0, database_common_1.isNotOneOfTheseEditions)([shared_1.NtEdition.CLOUD, shared_1.NtEdition.ENTERPRISE])) {
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_plan\" DROP COLUMN \"activeFlows\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_plan\" DROP COLUMN \"botPlanName\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_plan\" DROP COLUMN \"bots\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_plan\" DROP COLUMN \"datasourcesSize\"\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_plan\" DROP COLUMN \"datasources\"\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"chatbot\"\n            ALTER COLUMN \"visibilityStatus\" DROP DEFAULT\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"chatbot\"\n            ALTER COLUMN \"visibilityStatus\" DROP DEFAULT\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n        ALTER TABLE \"project_usage\" DROP COLUMN \"datasourcesSize\"\n    ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n        ALTER TABLE \"project_usage\" DROP COLUMN \"bots\"\n    ")];
                    case 9:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    RemoveUnusedFieldsinBilling1700132368636.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if ((0, database_common_1.isNotOneOfTheseEditions)([shared_1.NtEdition.CLOUD, shared_1.NtEdition.ENTERPRISE])) {
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, queryRunner.query("\n        ALTER TABLE \"project_usage\"\n        ADD \"bots\" integer NOT NULL DEFAULT '0'\n    ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n        ALTER TABLE \"project_usage\"\n        ADD \"datasourcesSize\" integer NOT NULL DEFAULT '0'\n    ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"chatbot\"\n            ALTER COLUMN \"visibilityStatus\"\n            SET DEFAULT 'PRIVATE'\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"chatbot\"\n            ALTER COLUMN \"visibilityStatus\"\n            SET DEFAULT 'PRIVATE'\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_plan\"\n            ADD \"datasources\" integer NOT NULL DEFAULT '1'\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_plan\"\n            ADD \"datasourcesSize\" integer NOT NULL DEFAULT '10485760'\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_plan\"\n            ADD \"bots\" integer NOT NULL DEFAULT '1'\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_plan\"\n            ADD \"botPlanName\" character varying NOT NULL DEFAULT 'free'\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_plan\"\n            ADD \"activeFlows\" integer NOT NULL\n        ")];
                    case 9:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return RemoveUnusedFieldsinBilling1700132368636;
}());
exports.RemoveUnusedFieldsinBilling1700132368636 = RemoveUnusedFieldsinBilling1700132368636;
