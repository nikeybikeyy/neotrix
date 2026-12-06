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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddRunUsageForPlatformAnalyticsReport1761668284685 = exports.RunEnvironment = void 0;
var shared_1 = require("@neotrix/shared");
var typebox_1 = require("@sinclair/typebox");
var dayjs_1 = __importDefault(require("dayjs"));
var system_1 = require("../../../helper/system/system");
var database_common_1 = require("../../database-common");
var log = system_1.system.globalLogger();
var AnalyticsPieceReportItem = typebox_1.Type.Object({
    name: typebox_1.Type.String(),
    displayName: typebox_1.Type.String(),
    logoUrl: typebox_1.Type.String(),
    usageCount: typebox_1.Type.Number(),
});
var AnalyticsPieceReport = typebox_1.Type.Array(AnalyticsPieceReportItem);
var AnalyticsProjectReportItem = typebox_1.Type.Object({
    id: typebox_1.Type.String(),
    displayName: typebox_1.Type.String(),
    activeFlows: typebox_1.Type.Number(),
    totalFlows: typebox_1.Type.Number(),
});
var AnalyticsProjectReport = typebox_1.Type.Array(AnalyticsProjectReportItem);
var AnalyticsRunsUsageItem = typebox_1.Type.Object({
    day: typebox_1.Type.String(),
    totalRuns: typebox_1.Type.Number(),
});
var AnalyticsRunsUsage = typebox_1.Type.Array(AnalyticsRunsUsageItem);
var PlatformAnalyticsReport = typebox_1.Type.Object({
    id: typebox_1.Type.String(),
    created: typebox_1.Type.String(),
    updated: typebox_1.Type.String(),
    totalFlows: typebox_1.Type.Number(),
    activeFlows: typebox_1.Type.Number(),
    totalUsers: typebox_1.Type.Number(),
    activeUsers: typebox_1.Type.Number(),
    totalProjects: typebox_1.Type.Number(),
    activeProjects: typebox_1.Type.Number(),
    uniquePiecesUsed: typebox_1.Type.Number(),
    activeFlowsWithAI: typebox_1.Type.Number(),
    topPieces: AnalyticsPieceReport,
    topProjects: AnalyticsProjectReport,
    runsUsage: AnalyticsRunsUsage,
    platformId: typebox_1.Type.String(),
});
var RunEnvironment;
(function (RunEnvironment) {
    RunEnvironment["PRODUCTION"] = "PRODUCTION";
    RunEnvironment["TESTING"] = "TESTING";
})(RunEnvironment || (exports.RunEnvironment = RunEnvironment = {}));
function analyzeRuns(queryRunner, platformId) {
    return __awaiter(this, void 0, void 0, function () {
        var threeMonthsAgo, runsData;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    threeMonthsAgo = (0, dayjs_1.default)().subtract(3, 'months').toDate();
                    return [4 /*yield*/, queryRunner.query("\n        SELECT \n            DATE(flow_run.created) as day,\n            COUNT(*)::int as \"totalRuns\"\n        FROM flow_run\n        INNER JOIN project ON flow_run.\"projectId\" = project.id\n        WHERE project.\"platformId\" = $1\n        AND flow_run.created >= $2\n        AND flow_run.environment = $3\n        GROUP BY DATE(flow_run.created)\n        ORDER BY DATE(flow_run.created) ASC\n    ", [platformId, threeMonthsAgo, RunEnvironment.PRODUCTION])];
                case 1:
                    runsData = _a.sent();
                    return [2 /*return*/, runsData.map(function (row) { return ({
                            day: row.day,
                            totalRuns: row.totalRuns,
                        }); })];
            }
        });
    });
}
var AddRunUsageForPlatformAnalyticsReport1761668284685 = /** @class */ (function () {
    function AddRunUsageForPlatformAnalyticsReport1761668284685() {
        this.name = 'AddRunUsageForPlatformAnalyticsReport1761668284685';
    }
    AddRunUsageForPlatformAnalyticsReport1761668284685.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var allPlatformAnalyticsReports, totalMigrated;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if ((0, database_common_1.isNotOneOfTheseEditions)([shared_1.NtEdition.CLOUD, shared_1.NtEdition.ENTERPRISE])) {
                            return [2 /*return*/];
                        }
                        log.info('Starting migration: adding runsUsage column to platform analytics reports.');
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform_analytics_report\"\n            ADD \"runsUsage\" jsonb\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            SELECT * FROM \"platform_analytics_report\"\n        ")];
                    case 2:
                        allPlatformAnalyticsReports = _a.sent();
                        log.info({ count: allPlatformAnalyticsReports.length }, 'Migrating runs usage data for platform analytics reports.');
                        totalMigrated = 0;
                        return [4 /*yield*/, Promise.all(allPlatformAnalyticsReports.map(function (platformAnalyticsReport) { return __awaiter(_this, void 0, void 0, function () {
                                var platformId, runsUsage;
                                return __generator(this, function (_a) {
                                    switch (_a.label) {
                                        case 0:
                                            platformId = platformAnalyticsReport.platformId;
                                            return [4 /*yield*/, analyzeRuns(queryRunner, platformId)];
                                        case 1:
                                            runsUsage = _a.sent();
                                            return [4 /*yield*/, queryRunner.query("\n                UPDATE \"platform_analytics_report\"\n                SET \"runsUsage\" = $1\n                WHERE \"platformId\" = $2\n            ", [JSON.stringify(runsUsage), platformId])];
                                        case 2:
                                            _a.sent();
                                            totalMigrated++;
                                            return [2 /*return*/];
                                    }
                                });
                            }); }))];
                    case 3:
                        _a.sent();
                        log.info({ totalMigrated: totalMigrated }, 'Successfully migrated runs usage data for all reports.');
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform_analytics_report\"\n            ALTER COLUMN \"runsUsage\" SET NOT NULL\n        ")];
                    case 4:
                        _a.sent();
                        log.info('Migration completed: runsUsage column set to NOT NULL.');
                        return [2 /*return*/];
                }
            });
        });
    };
    AddRunUsageForPlatformAnalyticsReport1761668284685.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if ((0, database_common_1.isNotOneOfTheseEditions)([shared_1.NtEdition.CLOUD, shared_1.NtEdition.ENTERPRISE])) {
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform_analytics_report\" DROP COLUMN \"runsUsage\"\n        ")];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return AddRunUsageForPlatformAnalyticsReport1761668284685;
}());
exports.AddRunUsageForPlatformAnalyticsReport1761668284685 = AddRunUsageForPlatformAnalyticsReport1761668284685;
