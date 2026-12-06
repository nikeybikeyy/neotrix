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
exports.AddAlertsEntityPostgres1716989780835 = void 0;
var shared_1 = require("@neotrix/shared");
var system_1 = require("../../../helper/system/system");
var log = system_1.system.globalLogger();
var AddAlertsEntityPostgres1716989780835 = /** @class */ (function () {
    function AddAlertsEntityPostgres1716989780835() {
        this.name = 'AddAlertsEntityPostgres1716989780835';
    }
    AddAlertsEntityPostgres1716989780835.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var projects, countAlerts;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"alert\" (\n                \"id\" character varying(21) NOT NULL,\n                \"created\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"updated\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"projectId\" character varying(21) NOT NULL,\n                \"channel\" character varying NOT NULL,\n                \"receiver\" character varying NOT NULL,\n                PRIMARY KEY (\"id\")\n            )\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform\"\n            ADD \"alertsEnabled\" boolean\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            UPDATE \"platform\"\n            SET \"alertsEnabled\" = false\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform\"\n            ALTER COLUMN \"alertsEnabled\" SET NOT NULL\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            SELECT p.\"id\" AS \"projectId\", u.\"email\" AS \"receiver\"\n            FROM \"project\" p\n            INNER JOIN \"user\" u ON u.\"id\" = p.\"ownerId\"\n        ")];
                    case 5:
                        projects = _a.sent();
                        return [4 /*yield*/, insertAlertsInBatches(projects, queryRunner)];
                    case 6:
                        countAlerts = _a.sent();
                        log.info("CreateAlerts1716989780835 Migrated ".concat(countAlerts, " alerts"));
                        return [2 /*return*/];
                }
            });
        });
    };
    AddAlertsEntityPostgres1716989780835.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform\" DROP COLUMN \"flowIssuesEnabled\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"alert\"\n        ")];
                    case 2:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return AddAlertsEntityPostgres1716989780835;
}());
exports.AddAlertsEntityPostgres1716989780835 = AddAlertsEntityPostgres1716989780835;
function insertAlertsInBatches(projects_1, queryRunner_1) {
    return __awaiter(this, arguments, void 0, function (projects, queryRunner, batchSize) {
        var totalInserted, i, batch, result;
        if (batchSize === void 0) { batchSize = 500; }
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    if (projects.length === 0)
                        return [2 /*return*/, 0];
                    totalInserted = 0;
                    i = 0;
                    _a.label = 1;
                case 1:
                    if (!(i < projects.length)) return [3 /*break*/, 4];
                    batch = projects.slice(i, i + batchSize);
                    return [4 /*yield*/, insertBatch(batch, queryRunner)];
                case 2:
                    result = _a.sent();
                    totalInserted += result;
                    _a.label = 3;
                case 3:
                    i += batchSize;
                    return [3 /*break*/, 1];
                case 4: return [2 /*return*/, totalInserted];
            }
        });
    });
}
function insertBatch(batch, queryRunner) {
    return __awaiter(this, void 0, void 0, function () {
        var query, values, placeholders, _i, batch_1, project, alertId;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    query = 'INSERT INTO "alert" ("id", "created", "updated", "projectId", "channel", "receiver") VALUES ';
                    values = [];
                    placeholders = [];
                    for (_i = 0, batch_1 = batch; _i < batch_1.length; _i++) {
                        project = batch_1[_i];
                        alertId = (0, shared_1.ntId)();
                        placeholders.push("($".concat(values.length + 1, ", NOW(), NOW(), $").concat(values.length + 2, ", 'EMAIL', $").concat(values.length + 3, ")"));
                        values.push(alertId, project.projectId, project.receiver);
                    }
                    query += placeholders.join(', ');
                    return [4 /*yield*/, queryRunner.query(query, values)];
                case 1:
                    _a.sent();
                    return [2 /*return*/, batch.length];
            }
        });
    });
}
