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
exports.MoveGeneratedByFromSigningKeyToAuditEventPostgres1709669091258 = void 0;
var shared_1 = require("@neotrix/shared");
var system_1 = require("../../../helper/system/system");
var database_common_1 = require("../../database-common");
var log = system_1.system.globalLogger();
var MoveGeneratedByFromSigningKeyToAuditEventPostgres1709669091258 = /** @class */ (function () {
    function MoveGeneratedByFromSigningKeyToAuditEventPostgres1709669091258() {
        this.name = 'MoveGeneratedByFromSigningKeyToAuditEventPostgres1709669091258';
    }
    MoveGeneratedByFromSigningKeyToAuditEventPostgres1709669091258.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var ids, _i, ids_1, id, signingKey;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if ((0, database_common_1.isNotOneOfTheseEditions)([shared_1.NtEdition.CLOUD, shared_1.NtEdition.ENTERPRISE])) {
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, getAllSigningKeyIds(queryRunner)];
                    case 1:
                        ids = _a.sent();
                        _i = 0, ids_1 = ids;
                        _a.label = 2;
                    case 2:
                        if (!(_i < ids_1.length)) return [3 /*break*/, 6];
                        id = ids_1[_i];
                        return [4 /*yield*/, getSigningKeyById(id, queryRunner)];
                    case 3:
                        signingKey = _a.sent();
                        return [4 /*yield*/, generateAuditEventForSigningKey(signingKey, queryRunner)];
                    case 4:
                        _a.sent();
                        _a.label = 5;
                    case 5:
                        _i++;
                        return [3 /*break*/, 2];
                    case 6: return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"signing_key\" DROP CONSTRAINT \"fk_signing_key_generated_by\"\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"signing_key\" DROP COLUMN \"generatedBy\"\n        ")];
                    case 8:
                        _a.sent();
                        log.info({ name: this.name }, 'up');
                        return [2 /*return*/];
                }
            });
        });
    };
    MoveGeneratedByFromSigningKeyToAuditEventPostgres1709669091258.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var ids, _i, ids_2, id, auditEvent;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if ((0, database_common_1.isNotOneOfTheseEditions)([shared_1.NtEdition.CLOUD, shared_1.NtEdition.ENTERPRISE])) {
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"signing_key\"\n            ADD \"generatedBy\" character varying(21)\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, getAllCreatedSigningKeyAuditEventIds(queryRunner)];
                    case 2:
                        ids = _a.sent();
                        _i = 0, ids_2 = ids;
                        _a.label = 3;
                    case 3:
                        if (!(_i < ids_2.length)) return [3 /*break*/, 7];
                        id = ids_2[_i];
                        return [4 /*yield*/, getCreatedSigningKeyAuditEventById(id, queryRunner)];
                    case 4:
                        auditEvent = _a.sent();
                        return [4 /*yield*/, populateSigningKeyGeneratedBy(auditEvent, queryRunner)];
                    case 5:
                        _a.sent();
                        _a.label = 6;
                    case 6:
                        _i++;
                        return [3 /*break*/, 3];
                    case 7: return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"signing_key\"\n            ALTER COLUMN \"generatedBy\" SET NOT NULL\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"signing_key\"\n            ADD CONSTRAINT \"fk_signing_key_generated_by\" FOREIGN KEY (\"generatedBy\") REFERENCES \"user\"(\"id\")\n            ON DELETE RESTRICT ON UPDATE RESTRICT\n        ")];
                    case 9:
                        _a.sent();
                        log.info({ name: this.name }, 'down');
                        return [2 /*return*/];
                }
            });
        });
    };
    return MoveGeneratedByFromSigningKeyToAuditEventPostgres1709669091258;
}());
exports.MoveGeneratedByFromSigningKeyToAuditEventPostgres1709669091258 = MoveGeneratedByFromSigningKeyToAuditEventPostgres1709669091258;
var getAllSigningKeyIds = function (queryRunner) { return __awaiter(void 0, void 0, void 0, function () {
    var queryResult;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, queryRunner.query('SELECT id FROM "signing_key"')];
            case 1:
                queryResult = _a.sent();
                return [2 /*return*/, queryResult.map(function (_a) {
                        var id = _a.id;
                        return id;
                    })];
        }
    });
}); };
var getSigningKeyById = function (id, queryRunner) { return __awaiter(void 0, void 0, void 0, function () {
    var queryResult;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, queryRunner.query('SELECT "id", "created", "generatedBy", "platformId", "displayName" FROM "signing_key" WHERE "id" = $1', [id])];
            case 1:
                queryResult = _a.sent();
                return [2 /*return*/, queryResult[0]];
        }
    });
}); };
var generateAuditEventForSigningKey = function (signingKey, queryRunner) { return __awaiter(void 0, void 0, void 0, function () {
    var userEmail;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, getUserEmail(signingKey.generatedBy, queryRunner)];
            case 1:
                userEmail = _a.sent();
                return [4 /*yield*/, queryRunner.query("INSERT INTO \"audit_event\"\n            (\n                \"id\",\n                \"created\",\n                \"updated\",\n                \"platformId\",\n                \"action\",\n                \"userId\",\n                \"userEmail\",\n                \"data\"\n            )\n            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)", [
                        (0, shared_1.ntId)(),
                        signingKey.created,
                        signingKey.created,
                        signingKey.platformId,
                        'CREATED_SIGNING_KEY',
                        signingKey.generatedBy,
                        userEmail,
                        JSON.stringify({ signingKeyId: signingKey.id, signingKeyName: signingKey.displayName }),
                    ])];
            case 2:
                _a.sent();
                return [2 /*return*/];
        }
    });
}); };
var getUserEmail = function (userId, queryRunner) { return __awaiter(void 0, void 0, void 0, function () {
    var queryResult;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, queryRunner.query('SELECT "email" FROM "user" WHERE "id" = $1', [userId])];
            case 1:
                queryResult = _a.sent();
                return [2 /*return*/, queryResult[0].email];
        }
    });
}); };
var getAllCreatedSigningKeyAuditEventIds = function (queryRunner) { return __awaiter(void 0, void 0, void 0, function () {
    var queryResult;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, queryRunner.query('SELECT "id" FROM "audit_event" where "action" = $1', ['CREATED_SIGNING_KEY'])];
            case 1:
                queryResult = _a.sent();
                return [2 /*return*/, queryResult.map(function (_a) {
                        var id = _a.id;
                        return id;
                    })];
        }
    });
}); };
var getCreatedSigningKeyAuditEventById = function (id, queryRunner) { return __awaiter(void 0, void 0, void 0, function () {
    var queryResult;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, queryRunner.query('SELECT "userId", "data" FROM "audit_event" WHERE "id" = $1', [id])];
            case 1:
                queryResult = _a.sent();
                return [2 /*return*/, queryResult[0]];
        }
    });
}); };
var populateSigningKeyGeneratedBy = function (auditEvent, queryRunner) { return __awaiter(void 0, void 0, void 0, function () {
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, queryRunner.query('UPDATE "signing_key" SET "generatedBy" = $1 WHERE "id" = $2', [auditEvent.userId, auditEvent.data.signingKeyId])];
            case 1:
                _a.sent();
                return [2 /*return*/];
        }
    });
}); };
