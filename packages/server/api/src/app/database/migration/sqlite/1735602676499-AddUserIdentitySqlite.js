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
exports.AddUserIdentitySqlite1735602676499 = void 0;
var shared_1 = require("@neotrix/shared");
var system_1 = require("../../../helper/system/system");
var AddUserIdentitySqlite1735602676499 = /** @class */ (function () {
    function AddUserIdentitySqlite1735602676499() {
        this.name = 'AddUserIdentitySqlite1735602676499';
    }
    AddUserIdentitySqlite1735602676499.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var log, duplicateEmails, users, _i, users_1, user, identityId;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        log = system_1.system.globalLogger();
                        log.info({
                            name: this.name,
                        }, 'Starting migration');
                        return [4 /*yield*/, queryRunner.query("\n            SELECT email, COUNT(*) as count\n            FROM \"user\"\n            GROUP BY email \n            HAVING COUNT(*) > 1\n        ")];
                    case 1:
                        duplicateEmails = _a.sent();
                        if (duplicateEmails.length > 0) {
                            throw new Error('Migration failed: Duplicate emails found in user table. Please resolve duplicate emails before running migration.');
                        }
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_user_platform_id_email\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"user_identity\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"email\" varchar NOT NULL,\n                \"password\" varchar NOT NULL,\n                \"trackEvents\" boolean,\n                \"newsLetter\" boolean,\n                \"verified\" boolean NOT NULL DEFAULT (0),\n                \"firstName\" varchar NOT NULL,\n                \"lastName\" varchar NOT NULL,\n                \"tokenVersion\" varchar,\n                \"provider\" varchar NOT NULL,\n                CONSTRAINT \"UQ_7ad44f9fcbfc95e0a8436bbb029\" UNIQUE (\"email\")\n            )\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_user_identity_email\" ON \"user_identity\" (\"email\")\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_user_platform_id_external_id\"\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_user\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"status\" varchar NOT NULL,\n                \"externalId\" varchar,\n                \"platformId\" varchar,\n                \"platformRole\" varchar NOT NULL,\n                \"identityId\" varchar NOT NULL,\n                CONSTRAINT \"FK_dea97e26c765a4cdb575957a146\" FOREIGN KEY (\"identityId\") REFERENCES \"user_identity\" (\"id\") ON DELETE NO ACTION ON UPDATE NO ACTION\n            )\n        ")
                            // Get all existing users
                        ];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            SELECT * FROM \"user\"\n        ")
                            // Insert each user with a new ID and update the reference
                        ];
                    case 7:
                        users = _a.sent();
                        _i = 0, users_1 = users;
                        _a.label = 8;
                    case 8:
                        if (!(_i < users_1.length)) return [3 /*break*/, 12];
                        user = users_1[_i];
                        identityId = (0, shared_1.ntId)();
                        // Insert into user_identity
                        return [4 /*yield*/, queryRunner.query("\n                INSERT INTO \"user_identity\" (\n                    \"id\", \"email\", \"password\", \"trackEvents\", \"newsLetter\", \n                    \"verified\", \"firstName\", \"lastName\", \"tokenVersion\", \"provider\"\n                )\n                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)\n            ", [
                                identityId, user.email, user.password, user.trackEvents, user.newsLetter,
                                user.verified, user.firstName, user.lastName, user.tokenVersion, 'EMAIL',
                            ])
                            // Insert into temporary_user with identityId
                        ];
                    case 9:
                        // Insert into user_identity
                        _a.sent();
                        // Insert into temporary_user with identityId
                        return [4 /*yield*/, queryRunner.query("\n                INSERT INTO \"temporary_user\" (\n                    \"id\", \"created\", \"updated\", \"status\", \"externalId\", \n                    \"platformId\", \"platformRole\", \"identityId\"\n                )\n                VALUES (?, ?, ?, ?, ?, ?, ?, ?)\n            ", [
                                user.id, user.created, user.updated, user.status, user.externalId,
                                user.platformId, user.platformRole, identityId,
                            ])];
                    case 10:
                        // Insert into temporary_user with identityId
                        _a.sent();
                        _a.label = 11;
                    case 11:
                        _i++;
                        return [3 /*break*/, 8];
                    case 12: return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"user\"\n        ")];
                    case 13:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_user\"\n                RENAME TO \"user\"\n        ")];
                    case 14:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_user_platform_id_external_id\" ON \"user\" (\"platformId\", \"externalId\")\n        ")];
                    case 15:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_user_platform_id_email\" ON \"user\" (\"platformId\", \"identityId\")\n        ")];
                    case 16:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    AddUserIdentitySqlite1735602676499.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_user_platform_id_email\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_user_platform_id_external_id\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"user\"\n                RENAME TO \"temporary_user\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"user\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"email\" varchar NOT NULL,\n                \"firstName\" varchar NOT NULL,\n                \"lastName\" varchar NOT NULL,\n                \"password\" varchar NOT NULL,\n                \"status\" varchar NOT NULL,\n                \"trackEvents\" boolean,\n                \"newsLetter\" boolean,\n                \"externalId\" varchar,\n                \"platformId\" varchar,\n                \"verified\" boolean NOT NULL,\n                \"platformRole\" varchar NOT NULL,\n                \"tokenVersion\" varchar\n            )\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"user\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"status\",\n                    \"externalId\",\n                    \"platformId\",\n                    \"platformRole\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"status\",\n                \"externalId\",\n                \"platformId\",\n                \"platformRole\"\n            FROM \"temporary_user\"\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_user\"\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_user_platform_id_external_id\" ON \"user\" (\"platformId\", \"externalId\")\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_user_identity_email\"\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"user_identity\"\n        ")];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_user_platform_id_email\" ON \"user\" (\"platformId\", \"email\")\n        ")];
                    case 10:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return AddUserIdentitySqlite1735602676499;
}());
exports.AddUserIdentitySqlite1735602676499 = AddUserIdentitySqlite1735602676499;
