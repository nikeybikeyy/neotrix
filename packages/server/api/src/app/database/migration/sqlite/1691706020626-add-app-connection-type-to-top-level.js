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
exports.AddAppConnectionTypeToTopLevel1691706020626 = void 0;
var encryption_1 = require("../../../helper/encryption");
var system_1 = require("../../../helper/system/system");
var log = system_1.system.globalLogger();
var AddAppConnectionTypeToTopLevel1691706020626 = /** @class */ (function () {
    function AddAppConnectionTypeToTopLevel1691706020626() {
        this.name = 'AddAppConnectionTypeToTopLevel1691706020626';
    }
    AddAppConnectionTypeToTopLevel1691706020626.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var connections, _i, connections_1, currentConnection, connectionValue, e_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        log.info('AddAppConnectionTypeToTopLevel1691706020626 up');
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_app_connection_project_id_and_name"')];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "temporary_app_connection" ("id" varchar(21) PRIMARY KEY NOT NULL, "created" datetime NOT NULL DEFAULT (datetime(\'now\')), "updated" datetime NOT NULL DEFAULT (datetime(\'now\')), "name" varchar NOT NULL, "appName" varchar NOT NULL, "projectId" varchar(21) NOT NULL, "value" text NOT NULL, "type" varchar, CONSTRAINT "fk_app_connection_app_project_id" FOREIGN KEY ("projectId") REFERENCES "project" ("id") ON DELETE CASCADE ON UPDATE NO ACTION)')];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('INSERT INTO "temporary_app_connection"("id", "created", "updated", "name", "appName", "projectId", "value") SELECT "id", "created", "updated", "name", "appName", "projectId", "value" FROM "app_connection"')];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "app_connection"')];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "temporary_app_connection" RENAME TO "app_connection"')];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('SELECT * FROM app_connection')];
                    case 6:
                        connections = _a.sent();
                        _i = 0, connections_1 = connections;
                        _a.label = 7;
                    case 7:
                        if (!(_i < connections_1.length)) return [3 /*break*/, 13];
                        currentConnection = connections_1[_i];
                        _a.label = 8;
                    case 8:
                        _a.trys.push([8, 11, , 12]);
                        return [4 /*yield*/, encryption_1.encryptUtils.decryptObject(JSON.parse(currentConnection.value))];
                    case 9:
                        connectionValue = _a.sent();
                        return [4 /*yield*/, queryRunner.query("UPDATE \"app_connection\" SET \"type\" = '".concat(connectionValue.type, "' WHERE id = '").concat(currentConnection.id, "'"))];
                    case 10:
                        _a.sent();
                        return [3 /*break*/, 12];
                    case 11:
                        e_1 = _a.sent();
                        log.error(e_1);
                        return [3 /*break*/, 12];
                    case 12:
                        _i++;
                        return [3 /*break*/, 7];
                    case 13: return [4 /*yield*/, queryRunner.query('CREATE TABLE "temporary_app_connection" ("id" varchar(21) PRIMARY KEY NOT NULL, "created" datetime NOT NULL DEFAULT (datetime(\'now\')), "updated" datetime NOT NULL DEFAULT (datetime(\'now\')), "name" varchar NOT NULL, "appName" varchar NOT NULL, "projectId" varchar(21) NOT NULL, "value" text NOT NULL, "type" varchar NOT NULL, CONSTRAINT "fk_app_connection_app_project_id" FOREIGN KEY ("projectId") REFERENCES "project" ("id") ON DELETE CASCADE ON UPDATE NO ACTION)')];
                    case 14:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('INSERT INTO "temporary_app_connection"("id", "created", "updated", "name", "appName", "projectId", "value", "type") SELECT "id", "created", "updated", "name", "appName", "projectId", "value", "type" FROM "app_connection"')];
                    case 15:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "app_connection"')];
                    case 16:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "temporary_app_connection" RENAME TO "app_connection"')];
                    case 17:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE UNIQUE INDEX "idx_app_connection_project_id_and_name" ON "app_connection" ("projectId", "name") ')];
                    case 18:
                        _a.sent();
                        log.info('AddAppConnectionTypeToTopLevel1691706020626 finished');
                        return [2 /*return*/];
                }
            });
        });
    };
    AddAppConnectionTypeToTopLevel1691706020626.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        log.info('AddAppConnectionTypeToTopLevel1691706020626 down');
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_app_connection_project_id_and_name"')];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "app_connection" RENAME TO "temporary_app_connection"')];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "app_connection" ("id" varchar(21) PRIMARY KEY NOT NULL, "created" datetime NOT NULL DEFAULT (datetime(\'now\')), "updated" datetime NOT NULL DEFAULT (datetime(\'now\')), "name" varchar NOT NULL, "appName" varchar NOT NULL, "projectId" varchar(21) NOT NULL, "value" text NOT NULL, CONSTRAINT "fk_app_connection_app_project_id" FOREIGN KEY ("projectId") REFERENCES "project" ("id") ON DELETE CASCADE ON UPDATE NO ACTION)')];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('INSERT INTO "app_connection"("id", "created", "updated", "name", "appName", "projectId", "value") SELECT "id", "created", "updated", "name", "appName", "projectId", "value" FROM "temporary_app_connection"')];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "temporary_app_connection"')];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE UNIQUE INDEX "idx_app_connection_project_id_and_name" ON "app_connection" ("projectId", "name") ')];
                    case 6:
                        _a.sent();
                        log.info('AddAppConnectionTypeToTopLevel1691706020626 finished');
                        return [2 /*return*/];
                }
            });
        });
    };
    return AddAppConnectionTypeToTopLevel1691706020626;
}());
exports.AddAppConnectionTypeToTopLevel1691706020626 = AddAppConnectionTypeToTopLevel1691706020626;
