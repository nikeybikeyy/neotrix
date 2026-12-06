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
exports.AddIndexOnTriggerRun1757557714045 = void 0;
var server_shared_1 = require("@neotrix/server-shared");
var system_1 = require("../../../helper/system/system");
var databaseType = system_1.system.get(server_shared_1.AppSystemProp.DB_TYPE);
var isPGlite = databaseType === server_shared_1.DatabaseType.PGLITE;
var AddIndexOnTriggerRun1757557714045 = /** @class */ (function () {
    function AddIndexOnTriggerRun1757557714045() {
        this.name = 'AddIndexOnTriggerRun1757557714045';
        this.transaction = false;
    }
    AddIndexOnTriggerRun1757557714045.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var concurrent;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        system_1.system.globalLogger().info({
                            name: 'AddIndexOnTriggerRun1757557714045',
                            message: 'up',
                        });
                        concurrent = !isPGlite;
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"trigger_run\" DROP CONSTRAINT IF EXISTS \"fk_trigger_run_flow_id\";\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"trigger_run\" DROP CONSTRAINT IF EXISTS \"fk_trigger_run_payload_file_id\";\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"trigger_run\" DROP COLUMN IF EXISTS \"flowId\";\n        ")];
                    case 3:
                        _a.sent();
                        if (!concurrent) return [3 /*break*/, 5];
                        return [4 /*yield*/, queryRunner.query("\n                ALTER TABLE \"trigger_run\"\n                ADD CONSTRAINT \"fk_trigger_run_payload_file_id\" FOREIGN KEY (\"payloadFileId\") REFERENCES \"file\"(\"id\") ON DELETE CASCADE ON UPDATE NO ACTION NOT VALID;\n            ")];
                    case 4:
                        _a.sent();
                        return [3 /*break*/, 7];
                    case 5: return [4 /*yield*/, queryRunner.query("\n                ALTER TABLE \"trigger_run\"\n                ADD CONSTRAINT \"fk_trigger_run_payload_file_id\" FOREIGN KEY (\"payloadFileId\") REFERENCES \"file\"(\"id\") ON DELETE CASCADE ON UPDATE NO ACTION;\n            ")];
                    case 6:
                        _a.sent();
                        _a.label = 7;
                    case 7:
                        if (!concurrent) return [3 /*break*/, 9];
                        return [4 /*yield*/, queryRunner.query("\n                CREATE INDEX CONCURRENTLY IF NOT EXISTS \"idx_trigger_run_trigger_source_id\" \n                ON \"trigger_run\" (\"triggerSourceId\");\n            ")];
                    case 8:
                        _a.sent();
                        return [3 /*break*/, 11];
                    case 9: return [4 /*yield*/, queryRunner.query("\n                CREATE INDEX IF NOT EXISTS \"idx_trigger_run_trigger_source_id\" \n                ON \"trigger_run\" (\"triggerSourceId\");\n            ")];
                    case 10:
                        _a.sent();
                        _a.label = 11;
                    case 11:
                        if (!concurrent) return [3 /*break*/, 13];
                        return [4 /*yield*/, queryRunner.query("\n                CREATE INDEX CONCURRENTLY IF NOT EXISTS \"idx_trigger_run_payload_file_id\" \n                ON \"trigger_run\" (\"payloadFileId\");\n            ")];
                    case 12:
                        _a.sent();
                        return [3 /*break*/, 15];
                    case 13: return [4 /*yield*/, queryRunner.query("\n                CREATE INDEX IF NOT EXISTS \"idx_trigger_run_payload_file_id\" \n                ON \"trigger_run\" (\"payloadFileId\");\n            ")];
                    case 14:
                        _a.sent();
                        _a.label = 15;
                    case 15:
                        system_1.system.globalLogger().info({
                            name: 'AddIndexOnTriggerRun1757557714045',
                            message: 'completed',
                        });
                        return [2 /*return*/];
                }
            });
        });
    };
    AddIndexOnTriggerRun1757557714045.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"trigger_run\" DROP CONSTRAINT \"fk_trigger_run_payload_file_id\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_trigger_run_trigger_source_id\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"trigger_run\"\n            ADD \"flowId\" character varying(21)\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"trigger_run\"\n            ADD CONSTRAINT \"fk_trigger_run_payload_file_id\" FOREIGN KEY (\"payloadFileId\") REFERENCES \"file\"(\"id\") ON DELETE\n            SET NULL ON UPDATE NO ACTION\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"trigger_run\"\n            ADD CONSTRAINT \"fk_trigger_run_flow_id\" FOREIGN KEY (\"flowId\") REFERENCES \"flow\"(\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_trigger_run_payload_file_id\"\n        ")];
                    case 6:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return AddIndexOnTriggerRun1757557714045;
}());
exports.AddIndexOnTriggerRun1757557714045 = AddIndexOnTriggerRun1757557714045;
