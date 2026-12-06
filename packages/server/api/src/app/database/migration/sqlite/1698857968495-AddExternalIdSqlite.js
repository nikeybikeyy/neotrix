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
exports.AddExternalIdSqlite1698857968495 = void 0;
var system_1 = require("../../../helper/system/system");
var AddExternalIdSqlite1698857968495 = /** @class */ (function () {
    function AddExternalIdSqlite1698857968495() {
        this.name = 'AddExternalIdSqlite1698857968495';
    }
    AddExternalIdSqlite1698857968495.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var log;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        log = system_1.system.globalLogger();
                        log.info({
                            name: this.name,
                        }, 'up');
                        return [4 /*yield*/, migrationRan('AddExternalIdSqlite31698857968495', queryRunner)];
                    case 1:
                        if (_a.sent()) {
                            log.info({
                                name: this.name,
                            }, 'already ran');
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_project_owner_id\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_project\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"ownerId\" varchar(21) NOT NULL,\n                \"displayName\" varchar NOT NULL,\n                \"notifyStatus\" varchar NOT NULL,\n                \"type\" varchar NOT NULL DEFAULT ('STANDALONE'),\n                \"platformId\" varchar(21),\n                \"externalId\" varchar,\n                CONSTRAINT \"fk_project_owner_id\" FOREIGN KEY (\"ownerId\") REFERENCES \"user\" (\"id\") ON DELETE NO ACTION ON UPDATE NO ACTION\n            )\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_project\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"ownerId\",\n                    \"displayName\",\n                    \"notifyStatus\",\n                    \"type\",\n                    \"platformId\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"ownerId\",\n                \"displayName\",\n                \"notifyStatus\",\n                \"type\",\n                \"platformId\"\n            FROM \"project\"\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"project\"\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_project\"\n                RENAME TO \"project\"\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_project_owner_id\" ON \"project\" (\"ownerId\")\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_user\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"email\" varchar NOT NULL,\n                \"firstName\" varchar NOT NULL,\n                \"lastName\" varchar NOT NULL,\n                \"password\" varchar NOT NULL,\n                \"status\" varchar NOT NULL,\n                \"trackEvents\" boolean,\n                \"newsLetter\" boolean,\n                \"imageUrl\" varchar,\n                \"title\" varchar,\n                \"externalId\" varchar,\n                CONSTRAINT \"UQ_e12875dfb3b1d92d7d7c5377e22\" UNIQUE (\"email\")\n            )\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_user\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"email\",\n                    \"firstName\",\n                    \"lastName\",\n                    \"password\",\n                    \"status\",\n                    \"trackEvents\",\n                    \"newsLetter\",\n                    \"imageUrl\",\n                    \"title\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"email\",\n                \"firstName\",\n                \"lastName\",\n                \"password\",\n                \"status\",\n                \"trackEvents\",\n                \"newsLetter\",\n                \"imageUrl\",\n                \"title\"\n            FROM \"user\"\n        ")];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"user\"\n        ")];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_user\"\n                RENAME TO \"user\"\n        ")];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_project_platform_id_external_id\" ON \"project\" (\"platformId\", \"externalId\")\n        ")];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_user_external_id\" ON \"user\" (\"externalId\")\n        ")];
                    case 13:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    AddExternalIdSqlite1698857968495.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_user_external_id\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_project_platform_id_external_id\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"user\"\n                RENAME TO \"temporary_user\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"user\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"email\" varchar NOT NULL,\n                \"firstName\" varchar NOT NULL,\n                \"lastName\" varchar NOT NULL,\n                \"password\" varchar NOT NULL,\n                \"status\" varchar NOT NULL,\n                \"trackEvents\" boolean,\n                \"newsLetter\" boolean,\n                \"imageUrl\" varchar,\n                \"title\" varchar,\n                CONSTRAINT \"UQ_e12875dfb3b1d92d7d7c5377e22\" UNIQUE (\"email\")\n            )\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"user\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"email\",\n                    \"firstName\",\n                    \"lastName\",\n                    \"password\",\n                    \"status\",\n                    \"trackEvents\",\n                    \"newsLetter\",\n                    \"imageUrl\",\n                    \"title\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"email\",\n                \"firstName\",\n                \"lastName\",\n                \"password\",\n                \"status\",\n                \"trackEvents\",\n                \"newsLetter\",\n                \"imageUrl\",\n                \"title\"\n            FROM \"temporary_user\"\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_user\"\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_project_owner_id\"\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project\"\n                RENAME TO \"temporary_project\"\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"project\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"ownerId\" varchar(21) NOT NULL,\n                \"displayName\" varchar NOT NULL,\n                \"notifyStatus\" varchar NOT NULL,\n                \"type\" varchar NOT NULL DEFAULT ('STANDALONE'),\n                \"platformId\" varchar(21),\n                CONSTRAINT \"fk_project_owner_id\" FOREIGN KEY (\"ownerId\") REFERENCES \"user\" (\"id\") ON DELETE NO ACTION ON UPDATE NO ACTION\n            )\n        ")];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"project\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"ownerId\",\n                    \"displayName\",\n                    \"notifyStatus\",\n                    \"type\",\n                    \"platformId\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"ownerId\",\n                \"displayName\",\n                \"notifyStatus\",\n                \"type\",\n                \"platformId\"\n            FROM \"temporary_project\"\n        ")];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_project\"\n        ")];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_project_owner_id\" ON \"project\" (\"ownerId\")\n        ")];
                    case 12:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return AddExternalIdSqlite1698857968495;
}());
exports.AddExternalIdSqlite1698857968495 = AddExternalIdSqlite1698857968495;
function migrationRan(migration, queryRunner) {
    return __awaiter(this, void 0, void 0, function () {
        var result;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, queryRunner.query('SELECT * from migrations where name = ?', [migration])];
                case 1:
                    result = _a.sent();
                    return [2 /*return*/, result.length > 0];
            }
        });
    });
}
