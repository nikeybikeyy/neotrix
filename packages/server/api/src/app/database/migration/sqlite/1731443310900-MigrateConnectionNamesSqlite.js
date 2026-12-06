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
exports.MigrateConnectionNamesSqlite1731443310900 = void 0;
var system_1 = require("../../../helper/system/system");
var MigrateConnectionNamesSqlite1731443310900 = /** @class */ (function () {
    function MigrateConnectionNamesSqlite1731443310900() {
        this.name = 'MigrateConnectionNamesSqlite1731443310900';
    }
    MigrateConnectionNamesSqlite1731443310900.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var log;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        log = system_1.system.globalLogger();
                        log.info({
                            name: this.name,
                        }, 'up');
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_app_connection_project_id_and_name\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_app_connection_owner_id\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_app_connection\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"pieceName\" varchar NOT NULL,\n                \"value\" text NOT NULL,\n                \"type\" varchar NOT NULL,\n                \"status\" varchar NOT NULL DEFAULT ('ACTIVE'),\n                \"ownerId\" varchar,\n                \"displayName\" varchar NOT NULL,\n                \"externalId\" varchar NOT NULL,\n                \"platformId\" varchar NOT NULL,\n                \"projectIds\" text NOT NULL,\n                \"scope\" varchar NOT NULL,\n                CONSTRAINT \"fk_app_connection_owner_id\" FOREIGN KEY (\"ownerId\") REFERENCES \"user\" (\"id\") ON DELETE\n                SET NULL ON UPDATE NO ACTION\n            )\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_app_connection\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"pieceName\",\n                    \"value\",\n                    \"type\",\n                    \"status\",\n                    \"ownerId\",\n                    \"displayName\",\n                    \"externalId\",\n                    \"platformId\",\n                    \"projectIds\",\n                    \"scope\"\n                )\n            SELECT \n                ac.\"id\",\n                ac.\"created\",\n                ac.\"updated\",\n                ac.\"pieceName\",\n                ac.\"value\",\n                ac.\"type\",\n                ac.\"status\",\n                ac.\"ownerId\",\n                ac.\"name\" as \"displayName\",\n                ac.\"name\" as \"externalId\",\n                p.\"platformId\",\n                ac.\"projectId\" as \"projectIds\",\n                'PROJECT' as \"scope\"\n            FROM \"app_connection\" ac\n            LEFT JOIN \"project\" p ON ac.\"projectId\" = p.\"id\"\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"app_connection\"\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_app_connection\"\n                RENAME TO \"app_connection\"\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_app_connection_owner_id\" ON \"app_connection\" (\"ownerId\")\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_app_connection_project_ids_and_external_id\" ON \"app_connection\" (\"projectIds\", \"externalId\")\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_app_connection_platform_id\" ON \"app_connection\" (\"platformId\")\n        ")];
                    case 9:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    MigrateConnectionNamesSqlite1731443310900.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var log;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        log = system_1.system.globalLogger();
                        log.info({
                            name: this.name,
                        }, 'down');
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_app_connection_platform_id\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_app_connection_project_ids_and_external_id\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_app_connection_owner_id\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"app_connection\"\n                RENAME TO \"temporary_app_connection\"\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"app_connection\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"name\" varchar NOT NULL,\n                \"pieceName\" varchar NOT NULL,\n                \"projectId\" varchar(21) NOT NULL,\n                \"value\" text NOT NULL,\n                \"type\" varchar NOT NULL,\n                \"status\" varchar NOT NULL DEFAULT ('ACTIVE'),\n                \"ownerId\" varchar,\n                CONSTRAINT \"fk_app_connection_owner_id\" FOREIGN KEY (\"ownerId\") REFERENCES \"user\" (\"id\") ON DELETE\n                SET NULL ON UPDATE NO ACTION,\n                    CONSTRAINT \"fk_app_connection_app_project_id\" FOREIGN KEY (\"projectId\") REFERENCES \"project\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"app_connection\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"name\",\n                    \"pieceName\",\n                    \"projectId\",\n                    \"value\",\n                    \"type\",\n                    \"status\",\n                    \"ownerId\"\n                )\n            SELECT \n                \"id\",\n                \"created\",\n                \"updated\",\n                \"externalId\" as \"name\",\n                \"pieceName\",\n                SUBSTR(\"projectIds\", 3, LENGTH(\"projectIds\") - 4) as \"projectId\",\n                \"value\",\n                \"type\",\n                \"status\",\n                \"ownerId\"\n            FROM \"temporary_app_connection\"\n            WHERE \"scope\" = 'PROJECT'\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_app_connection\"\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_app_connection_owner_id\" ON \"app_connection\" (\"ownerId\")\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_app_connection_project_id_and_name\" ON \"app_connection\" (\"projectId\", \"name\")\n        ")];
                    case 9:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return MigrateConnectionNamesSqlite1731443310900;
}());
exports.MigrateConnectionNamesSqlite1731443310900 = MigrateConnectionNamesSqlite1731443310900;
