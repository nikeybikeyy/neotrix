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
exports.AddLogsFileIdIndex1725699690971 = void 0;
var server_shared_1 = require("@neotrix/server-shared");
var system_1 = require("../../../helper/system/system");
var log = system_1.system.globalLogger();
var databaseType = system_1.system.get(server_shared_1.AppSystemProp.DB_TYPE);
var isPGlite = databaseType === server_shared_1.DatabaseType.PGLITE;
var AddLogsFileIdIndex1725699690971 = /** @class */ (function () {
    function AddLogsFileIdIndex1725699690971() {
        this.name = 'AddLogsFileIdIndex1725699690971';
        this.transaction = false;
    }
    AddLogsFileIdIndex1725699690971.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var concurrent;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        concurrent = !isPGlite;
                        if (!concurrent) return [3 /*break*/, 2];
                        // Create indexes concurrently does not run in a transaction (Postgres only)
                        return [4 /*yield*/, queryRunner.query("\n                CREATE INDEX CONCURRENTLY \"idx_file_project_id\" ON \"file\" (\"projectId\")\n            ")];
                    case 1:
                        // Create indexes concurrently does not run in a transaction (Postgres only)
                        _a.sent();
                        return [3 /*break*/, 4];
                    case 2: return [4 /*yield*/, queryRunner.query("\n                CREATE INDEX \"idx_file_project_id\" ON \"file\" (\"projectId\")\n            ")];
                    case 3:
                        _a.sent();
                        _a.label = 4;
                    case 4:
                        log.info({ name: this.name }, 'idx_file_project_id is up');
                        if (!concurrent) return [3 /*break*/, 6];
                        return [4 /*yield*/, queryRunner.query("\n                CREATE INDEX CONCURRENTLY \"idx_file_type_created_desc\" ON \"file\" (\"type\", \"created\")\n            ")];
                    case 5:
                        _a.sent();
                        return [3 /*break*/, 8];
                    case 6: return [4 /*yield*/, queryRunner.query("\n                CREATE INDEX \"idx_file_type_created_desc\" ON \"file\" (\"type\", \"created\")\n            ")];
                    case 7:
                        _a.sent();
                        _a.label = 8;
                    case 8:
                        log.info({ name: this.name }, 'idx_file_type_created_desc is up');
                        if (!concurrent) return [3 /*break*/, 10];
                        return [4 /*yield*/, queryRunner.query("\n                CREATE INDEX CONCURRENTLY \"idx_run_logs_file_id\" ON \"flow_run\" (\"logsFileId\")\n            ")];
                    case 9:
                        _a.sent();
                        return [3 /*break*/, 12];
                    case 10: return [4 /*yield*/, queryRunner.query("\n                CREATE INDEX \"idx_run_logs_file_id\" ON \"flow_run\" (\"logsFileId\")\n            ")];
                    case 11:
                        _a.sent();
                        _a.label = 12;
                    case 12:
                        log.info({ name: this.name }, 'idx_run_logs_file_id is up');
                        return [2 /*return*/];
                }
            });
        });
    };
    AddLogsFileIdIndex1725699690971.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var concurrent;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        concurrent = !isPGlite;
                        if (!concurrent) return [3 /*break*/, 4];
                        return [4 /*yield*/, queryRunner.query("\n                DROP INDEX CONCURRENTLY \"idx_run_logs_file_id\"\n            ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n                DROP INDEX CONCURRENTLY \"idx_file_type_created_desc\"\n            ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n                DROP INDEX CONCURRENTLY \"idx_file_project_id\"\n            ")];
                    case 3:
                        _a.sent();
                        return [3 /*break*/, 8];
                    case 4: return [4 /*yield*/, queryRunner.query("\n                DROP INDEX \"idx_run_logs_file_id\"\n            ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n                DROP INDEX \"idx_file_type_created_desc\"\n            ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n                DROP INDEX \"idx_file_project_id\"\n            ")];
                    case 7:
                        _a.sent();
                        _a.label = 8;
                    case 8:
                        log.info({
                            name: this.name,
                        }, 'is down');
                        return [2 /*return*/];
                }
            });
        });
    };
    return AddLogsFileIdIndex1725699690971;
}());
exports.AddLogsFileIdIndex1725699690971 = AddLogsFileIdIndex1725699690971;
