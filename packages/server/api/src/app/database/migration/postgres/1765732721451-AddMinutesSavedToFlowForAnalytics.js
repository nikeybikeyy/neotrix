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
exports.AddMinutesSavedToFlowForAnalytics1765732721451 = void 0;
var AddMinutesSavedToFlowForAnalytics1765732721451 = /** @class */ (function () {
    function AddMinutesSavedToFlowForAnalytics1765732721451() {
        this.name = 'AddMinutesSavedToFlowForAnalytics1765732721451';
    }
    AddMinutesSavedToFlowForAnalytics1765732721451.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform_analytics_report\" DROP COLUMN \"activeProjects\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform_analytics_report\" DROP COLUMN \"uniquePiecesUsed\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform_analytics_report\" ADD COLUMN \"estimatedTimeSavedPerStep\" integer\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform_analytics_report\" ADD COLUMN \"outdated\" boolean\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            UPDATE \"platform_analytics_report\" SET \"outdated\" = false WHERE \"outdated\" IS NULL\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform_analytics_report\" ALTER COLUMN \"outdated\" SET NOT NULL\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            UPDATE platform_plan SET \"analyticsEnabled\" = true\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"flow\"\n            ADD \"timeSavedPerRun\" integer\n        ")
                            // Add "totalFlowRuns" as nullable, set default, then make not null
                        ];
                    case 8:
                        _a.sent();
                        // Add "totalFlowRuns" as nullable, set default, then make not null
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform_analytics_report\"\n            ADD \"totalFlowRuns\" integer\n        ")];
                    case 9:
                        // Add "totalFlowRuns" as nullable, set default, then make not null
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            UPDATE \"platform_analytics_report\"\n            SET \"totalFlowRuns\" = 0\n            WHERE \"totalFlowRuns\" IS NULL\n        ")];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform_analytics_report\"\n            ALTER COLUMN \"totalFlowRuns\" SET NOT NULL\n        ")
                            // Add "flowsDetails" as nullable, set default, then make not null
                        ];
                    case 11:
                        _a.sent();
                        // Add "flowsDetails" as nullable, set default, then make not null
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform_analytics_report\"\n            ADD \"flowsDetails\" jsonb\n        ")];
                    case 12:
                        // Add "flowsDetails" as nullable, set default, then make not null
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            UPDATE \"platform_analytics_report\"\n            SET \"flowsDetails\" = '[]'\n            WHERE \"flowsDetails\" IS NULL\n        ")];
                    case 13:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform_analytics_report\"\n            ALTER COLUMN \"flowsDetails\" SET NOT NULL\n        ")];
                    case 14:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    AddMinutesSavedToFlowForAnalytics1765732721451.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform_analytics_report\" DROP COLUMN \"outdated\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform_analytics_report\" DROP COLUMN \"flowsDetails\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform_analytics_report\" DROP COLUMN \"estimatedTimeSavedPerStep\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform_analytics_report\" DROP COLUMN \"totalFlowRuns\"\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"flow\" DROP COLUMN \"timeSavedPerRun\"\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform_analytics_report\"\n            ADD \"uniquePiecesUsed\" integer NOT NULL\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform_analytics_report\"\n            ADD \"activeProjects\" integer NOT NULL\n        ")];
                    case 7:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return AddMinutesSavedToFlowForAnalytics1765732721451;
}());
exports.AddMinutesSavedToFlowForAnalytics1765732721451 = AddMinutesSavedToFlowForAnalytics1765732721451;
