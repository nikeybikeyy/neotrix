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
exports.CreateDefaultPlaformSqlite1709051625110 = void 0;
var shared_1 = require("@neotrix/shared");
var system_1 = require("../../../helper/system/system");
var log = system_1.system.globalLogger();
var CreateDefaultPlaformSqlite1709051625110 = /** @class */ (function () {
    function CreateDefaultPlaformSqlite1709051625110() {
        this.name = 'CreateDefaultPlaformSqlite1709051625110';
    }
    CreateDefaultPlaformSqlite1709051625110.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        log.info({
                            name: this.name,
                        }, 'up');
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_user_platform_id_email\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_user_partial_unique_email_platform_id_is_null\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_user_platform_id_external_id\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_user\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"email\" varchar NOT NULL,\n                \"firstName\" varchar NOT NULL,\n                \"lastName\" varchar NOT NULL,\n                \"password\" varchar NOT NULL,\n                \"status\" varchar NOT NULL,\n                \"trackEvents\" boolean,\n                \"newsLetter\" boolean,\n                \"imageUrl\" varchar,\n                \"title\" varchar,\n                \"externalId\" varchar,\n                \"platformId\" varchar,\n                \"verified\" boolean NOT NULL,\n                CONSTRAINT \"UQ_e12875dfb3b1d92d7d7c5377e22\" UNIQUE (\"email\")\n            )\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_user\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"email\",\n                    \"firstName\",\n                    \"lastName\",\n                    \"password\",\n                    \"status\",\n                    \"trackEvents\",\n                    \"newsLetter\",\n                    \"imageUrl\",\n                    \"title\",\n                    \"externalId\",\n                    \"platformId\",\n                    \"verified\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"email\",\n                \"firstName\",\n                \"lastName\",\n                \"password\",\n                \"status\",\n                \"trackEvents\",\n                \"newsLetter\",\n                \"imageUrl\",\n                \"title\",\n                \"externalId\",\n                \"platformId\",\n                \"verified\"\n            FROM \"user\"\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"user\"\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_user\"\n                RENAME TO \"user\"\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_user_platform_id_email\" ON \"user\" (\"platformId\", \"email\")\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_user_partial_unique_email_platform_id_is_null\" ON \"user\" (\"email\")\n            WHERE \"platformId\" IS NULL\n        ")];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_user_platform_id_external_id\" ON \"user\" (\"platformId\", \"externalId\")\n        ")];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"platform\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"ownerId\" varchar(21) NOT NULL,\n                \"name\" varchar NOT NULL,\n                \"primaryColor\" varchar NOT NULL,\n                \"logoIconUrl\" varchar NOT NULL,\n                \"fullLogoUrl\" varchar NOT NULL,\n                \"favIconUrl\" varchar NOT NULL,\n                \"smtpHost\" varchar,\n                \"smtpPort\" integer,\n                \"smtpUser\" varchar,\n                \"smtpPassword\" varchar,\n                \"smtpSenderEmail\" varchar,\n                \"smtpUseSSL\" boolean,\n                \"privacyPolicyUrl\" varchar,\n                \"termsOfServiceUrl\" varchar,\n                \"showPoweredBy\" boolean NOT NULL,\n                \"cloudAuthEnabled\" boolean NOT NULL DEFAULT (1),\n                \"embeddingEnabled\" boolean NOT NULL DEFAULT (1),\n                \"filteredPieceNames\" text NOT NULL,\n                \"filteredPieceBehavior\" varchar CHECK(\n                    \"filteredPieceBehavior\" IN ('ALLOWED', 'BLOCKED')\n                ) NOT NULL,\n                \"gitSyncEnabled\" boolean NOT NULL,\n                \"defaultLocale\" varchar CHECK(\n                    \"defaultLocale\" IN (\n                        'nl',\n                        'en',\n                        'de',\n                        'it',\n                        'fr',\n                        'bg',\n                        'uk',\n                        'hu',\n                        'es',\n                        'ja',\n                        'id',\n                        'vi',\n                        'zh',\n                        'pt'\n                    )\n                ),\n                \"allowedAuthDomains\" text NOT NULL,\n                \"enforceAllowedAuthDomains\" boolean NOT NULL,\n                \"ssoEnabled\" boolean NOT NULL,\n                \"emailAuthEnabled\" boolean NOT NULL,\n                \"federatedAuthProviders\" text NOT NULL,\n                \"auditLogEnabled\" boolean NOT NULL,\n                \"showActivityLog\" boolean NOT NULL,\n                CONSTRAINT \"REL_94d6fd6494f0322c6f0e099141\" UNIQUE (\"ownerId\")\n            )\n        ")];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_project_platform_id_external_id\"\n        ")];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_project_owner_id\"\n        ")];
                    case 13:
                        _a.sent();
                        return [4 /*yield*/, migrateProjects(queryRunner)];
                    case 14:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_project\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"ownerId\" varchar(21) NOT NULL,\n                \"displayName\" varchar NOT NULL,\n                \"notifyStatus\" varchar NOT NULL,\n                \"platformId\" varchar(21),\n                \"externalId\" varchar,\n                CONSTRAINT \"fk_project_owner_id\" FOREIGN KEY (\"ownerId\") REFERENCES \"user\" (\"id\") ON DELETE NO ACTION ON UPDATE NO ACTION\n            )\n        ")];
                    case 15:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_project\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"ownerId\",\n                    \"displayName\",\n                    \"notifyStatus\",\n                    \"platformId\",\n                    \"externalId\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"ownerId\",\n                \"displayName\",\n                \"notifyStatus\",\n                \"platformId\",\n                \"externalId\"\n            FROM \"project\"\n        ")];
                    case 16:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"project\"\n        ")];
                    case 17:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_project\"\n                RENAME TO \"project\"\n        ")];
                    case 18:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_project_platform_id_external_id\" ON \"project\" (\"platformId\", \"externalId\")\n        ")];
                    case 19:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_project_owner_id\" ON \"project\" (\"ownerId\")\n        ")];
                    case 20:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_user_platform_id_email\"\n        ")];
                    case 21:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_user_partial_unique_email_platform_id_is_null\"\n        ")];
                    case 22:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_user_platform_id_external_id\"\n        ")];
                    case 23:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_user\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"email\" varchar NOT NULL,\n                \"firstName\" varchar NOT NULL,\n                \"lastName\" varchar NOT NULL,\n                \"password\" varchar NOT NULL,\n                \"status\" varchar NOT NULL,\n                \"trackEvents\" boolean,\n                \"newsLetter\" boolean,\n                \"imageUrl\" varchar,\n                \"title\" varchar,\n                \"externalId\" varchar,\n                \"platformId\" varchar,\n                \"verified\" boolean NOT NULL,\n                CONSTRAINT \"UQ_e12875dfb3b1d92d7d7c5377e22\" UNIQUE (\"email\")\n            )\n        ")];
                    case 24:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_user\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"email\",\n                    \"firstName\",\n                    \"lastName\",\n                    \"password\",\n                    \"status\",\n                    \"trackEvents\",\n                    \"newsLetter\",\n                    \"imageUrl\",\n                    \"title\",\n                    \"externalId\",\n                    \"platformId\",\n                    \"verified\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"email\",\n                \"firstName\",\n                \"lastName\",\n                \"password\",\n                \"status\",\n                \"trackEvents\",\n                \"newsLetter\",\n                \"imageUrl\",\n                \"title\",\n                \"externalId\",\n                \"platformId\",\n                \"verified\"\n            FROM \"user\"\n        ")];
                    case 25:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"user\"\n        ")];
                    case 26:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_user\"\n                RENAME TO \"user\"\n        ")];
                    case 27:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_user_partial_unique_email_platform_id_is_null\" ON \"user\" (\"email\")\n            WHERE \"platformId\" IS NULL\n        ")];
                    case 28:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_user_platform_id_external_id\" ON \"user\" (\"platformId\", \"externalId\")\n        ")];
                    case 29:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_user_platform_id_email\" ON \"user\" (\"platformId\", \"email\")\n        ")];
                    case 30:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_platform\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"ownerId\" varchar(21) NOT NULL,\n                \"name\" varchar NOT NULL,\n                \"primaryColor\" varchar NOT NULL,\n                \"logoIconUrl\" varchar NOT NULL,\n                \"fullLogoUrl\" varchar NOT NULL,\n                \"favIconUrl\" varchar NOT NULL,\n                \"smtpHost\" varchar,\n                \"smtpPort\" integer,\n                \"smtpUser\" varchar,\n                \"smtpPassword\" varchar,\n                \"smtpSenderEmail\" varchar,\n                \"smtpUseSSL\" boolean,\n                \"privacyPolicyUrl\" varchar,\n                \"termsOfServiceUrl\" varchar,\n                \"showPoweredBy\" boolean NOT NULL,\n                \"cloudAuthEnabled\" boolean NOT NULL DEFAULT (1),\n                \"embeddingEnabled\" boolean NOT NULL DEFAULT (1),\n                \"filteredPieceNames\" text NOT NULL,\n                \"filteredPieceBehavior\" varchar CHECK(\n                    \"filteredPieceBehavior\" IN ('ALLOWED', 'BLOCKED')\n                ) NOT NULL,\n                \"gitSyncEnabled\" boolean NOT NULL,\n                \"defaultLocale\" varchar CHECK(\n                    \"defaultLocale\" IN (\n                        'nl',\n                        'en',\n                        'de',\n                        'it',\n                        'fr',\n                        'bg',\n                        'uk',\n                        'hu',\n                        'es',\n                        'ja',\n                        'id',\n                        'vi',\n                        'zh',\n                        'pt'\n                    )\n                ),\n                \"allowedAuthDomains\" text NOT NULL,\n                \"enforceAllowedAuthDomains\" boolean NOT NULL,\n                \"ssoEnabled\" boolean NOT NULL,\n                \"emailAuthEnabled\" boolean NOT NULL,\n                \"federatedAuthProviders\" text NOT NULL,\n                \"auditLogEnabled\" boolean NOT NULL,\n                \"showActivityLog\" boolean NOT NULL,\n                CONSTRAINT \"REL_94d6fd6494f0322c6f0e099141\" UNIQUE (\"ownerId\"),\n                CONSTRAINT \"fk_platform_user\" FOREIGN KEY (\"ownerId\") REFERENCES \"user\" (\"id\") ON DELETE RESTRICT ON UPDATE RESTRICT\n            )\n        ")];
                    case 31:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_platform\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"ownerId\",\n                    \"name\",\n                    \"primaryColor\",\n                    \"logoIconUrl\",\n                    \"fullLogoUrl\",\n                    \"favIconUrl\",\n                    \"smtpHost\",\n                    \"smtpPort\",\n                    \"smtpUser\",\n                    \"smtpPassword\",\n                    \"smtpSenderEmail\",\n                    \"smtpUseSSL\",\n                    \"privacyPolicyUrl\",\n                    \"termsOfServiceUrl\",\n                    \"showPoweredBy\",\n                    \"cloudAuthEnabled\",\n                    \"embeddingEnabled\",\n                    \"filteredPieceNames\",\n                    \"filteredPieceBehavior\",\n                    \"gitSyncEnabled\",\n                    \"defaultLocale\",\n                    \"allowedAuthDomains\",\n                    \"enforceAllowedAuthDomains\",\n                    \"ssoEnabled\",\n                    \"emailAuthEnabled\",\n                    \"federatedAuthProviders\",\n                    \"auditLogEnabled\",\n                    \"showActivityLog\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"ownerId\",\n                \"name\",\n                \"primaryColor\",\n                \"logoIconUrl\",\n                \"fullLogoUrl\",\n                \"favIconUrl\",\n                \"smtpHost\",\n                \"smtpPort\",\n                \"smtpUser\",\n                \"smtpPassword\",\n                \"smtpSenderEmail\",\n                \"smtpUseSSL\",\n                \"privacyPolicyUrl\",\n                \"termsOfServiceUrl\",\n                \"showPoweredBy\",\n                \"cloudAuthEnabled\",\n                \"embeddingEnabled\",\n                \"filteredPieceNames\",\n                \"filteredPieceBehavior\",\n                \"gitSyncEnabled\",\n                \"defaultLocale\",\n                \"allowedAuthDomains\",\n                \"enforceAllowedAuthDomains\",\n                \"ssoEnabled\",\n                \"emailAuthEnabled\",\n                \"federatedAuthProviders\",\n                \"auditLogEnabled\",\n                \"showActivityLog\"\n            FROM \"platform\"\n        ")];
                    case 32:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"platform\"\n        ")];
                    case 33:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_platform\"\n                RENAME TO \"platform\"\n        ")];
                    case 34:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    CreateDefaultPlaformSqlite1709051625110.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform\"\n                RENAME TO \"temporary_platform\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"platform\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"ownerId\" varchar(21) NOT NULL,\n                \"name\" varchar NOT NULL,\n                \"primaryColor\" varchar NOT NULL,\n                \"logoIconUrl\" varchar NOT NULL,\n                \"fullLogoUrl\" varchar NOT NULL,\n                \"favIconUrl\" varchar NOT NULL,\n                \"smtpHost\" varchar,\n                \"smtpPort\" integer,\n                \"smtpUser\" varchar,\n                \"smtpPassword\" varchar,\n                \"smtpSenderEmail\" varchar,\n                \"smtpUseSSL\" boolean,\n                \"privacyPolicyUrl\" varchar,\n                \"termsOfServiceUrl\" varchar,\n                \"showPoweredBy\" boolean NOT NULL,\n                \"cloudAuthEnabled\" boolean NOT NULL DEFAULT (1),\n                \"embeddingEnabled\" boolean NOT NULL DEFAULT (1),\n                \"filteredPieceNames\" text NOT NULL,\n                \"filteredPieceBehavior\" varchar CHECK(\n                    \"filteredPieceBehavior\" IN ('ALLOWED', 'BLOCKED')\n                ) NOT NULL,\n                \"gitSyncEnabled\" boolean NOT NULL,\n                \"defaultLocale\" varchar CHECK(\n                    \"defaultLocale\" IN (\n                        'nl',\n                        'en',\n                        'de',\n                        'it',\n                        'fr',\n                        'bg',\n                        'uk',\n                        'hu',\n                        'es',\n                        'ja',\n                        'id',\n                        'vi',\n                        'zh',\n                        'pt'\n                    )\n                ),\n                \"allowedAuthDomains\" text NOT NULL,\n                \"enforceAllowedAuthDomains\" boolean NOT NULL,\n                \"ssoEnabled\" boolean NOT NULL,\n                \"emailAuthEnabled\" boolean NOT NULL,\n                \"federatedAuthProviders\" text NOT NULL,\n                \"auditLogEnabled\" boolean NOT NULL,\n                \"showActivityLog\" boolean NOT NULL,\n                CONSTRAINT \"REL_94d6fd6494f0322c6f0e099141\" UNIQUE (\"ownerId\")\n            )\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"platform\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"ownerId\",\n                    \"name\",\n                    \"primaryColor\",\n                    \"logoIconUrl\",\n                    \"fullLogoUrl\",\n                    \"favIconUrl\",\n                    \"smtpHost\",\n                    \"smtpPort\",\n                    \"smtpUser\",\n                    \"smtpPassword\",\n                    \"smtpSenderEmail\",\n                    \"smtpUseSSL\",\n                    \"privacyPolicyUrl\",\n                    \"termsOfServiceUrl\",\n                    \"showPoweredBy\",\n                    \"cloudAuthEnabled\",\n                    \"embeddingEnabled\",\n                    \"filteredPieceNames\",\n                    \"filteredPieceBehavior\",\n                    \"gitSyncEnabled\",\n                    \"defaultLocale\",\n                    \"allowedAuthDomains\",\n                    \"enforceAllowedAuthDomains\",\n                    \"ssoEnabled\",\n                    \"emailAuthEnabled\",\n                    \"federatedAuthProviders\",\n                    \"auditLogEnabled\",\n                    \"showActivityLog\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"ownerId\",\n                \"name\",\n                \"primaryColor\",\n                \"logoIconUrl\",\n                \"fullLogoUrl\",\n                \"favIconUrl\",\n                \"smtpHost\",\n                \"smtpPort\",\n                \"smtpUser\",\n                \"smtpPassword\",\n                \"smtpSenderEmail\",\n                \"smtpUseSSL\",\n                \"privacyPolicyUrl\",\n                \"termsOfServiceUrl\",\n                \"showPoweredBy\",\n                \"cloudAuthEnabled\",\n                \"embeddingEnabled\",\n                \"filteredPieceNames\",\n                \"filteredPieceBehavior\",\n                \"gitSyncEnabled\",\n                \"defaultLocale\",\n                \"allowedAuthDomains\",\n                \"enforceAllowedAuthDomains\",\n                \"ssoEnabled\",\n                \"emailAuthEnabled\",\n                \"federatedAuthProviders\",\n                \"auditLogEnabled\",\n                \"showActivityLog\"\n            FROM \"temporary_platform\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_platform\"\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_user_platform_id_email\"\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_user_platform_id_external_id\"\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_user_partial_unique_email_platform_id_is_null\"\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"user\"\n                RENAME TO \"temporary_user\"\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"user\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"email\" varchar NOT NULL,\n                \"firstName\" varchar NOT NULL,\n                \"lastName\" varchar NOT NULL,\n                \"password\" varchar NOT NULL,\n                \"status\" varchar NOT NULL,\n                \"trackEvents\" boolean,\n                \"newsLetter\" boolean,\n                \"imageUrl\" varchar,\n                \"title\" varchar,\n                \"externalId\" varchar,\n                \"platformId\" varchar,\n                \"verified\" boolean NOT NULL,\n                CONSTRAINT \"UQ_e12875dfb3b1d92d7d7c5377e22\" UNIQUE (\"email\")\n            )\n        ")];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"user\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"email\",\n                    \"firstName\",\n                    \"lastName\",\n                    \"password\",\n                    \"status\",\n                    \"trackEvents\",\n                    \"newsLetter\",\n                    \"imageUrl\",\n                    \"title\",\n                    \"externalId\",\n                    \"platformId\",\n                    \"verified\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"email\",\n                \"firstName\",\n                \"lastName\",\n                \"password\",\n                \"status\",\n                \"trackEvents\",\n                \"newsLetter\",\n                \"imageUrl\",\n                \"title\",\n                \"externalId\",\n                \"platformId\",\n                \"verified\"\n            FROM \"temporary_user\"\n        ")];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_user\"\n        ")];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_user_platform_id_external_id\" ON \"user\" (\"platformId\", \"externalId\")\n        ")];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_user_partial_unique_email_platform_id_is_null\" ON \"user\" (\"email\")\n            WHERE \"platformId\" IS NULL\n        ")];
                    case 13:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_user_platform_id_email\" ON \"user\" (\"platformId\", \"email\")\n        ")];
                    case 14:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_project_owner_id\"\n        ")];
                    case 15:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_project_platform_id_external_id\"\n        ")];
                    case 16:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project\"\n                RENAME TO \"temporary_project\"\n        ")];
                    case 17:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"project\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"ownerId\" varchar(21) NOT NULL,\n                \"displayName\" varchar NOT NULL,\n                \"notifyStatus\" varchar NOT NULL,\n                \"type\" varchar NOT NULL DEFAULT ('STANDALONE'),\n                \"platformId\" varchar(21),\n                \"externalId\" varchar,\n                CONSTRAINT \"fk_project_owner_id\" FOREIGN KEY (\"ownerId\") REFERENCES \"user\" (\"id\") ON DELETE NO ACTION ON UPDATE NO ACTION\n            )\n        ")];
                    case 18:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"project\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"ownerId\",\n                    \"displayName\",\n                    \"notifyStatus\",\n                    \"platformId\",\n                    \"externalId\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"ownerId\",\n                \"displayName\",\n                \"notifyStatus\",\n                \"platformId\",\n                \"externalId\"\n            FROM \"temporary_project\"\n        ")];
                    case 19:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_project\"\n        ")];
                    case 20:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_project_owner_id\" ON \"project\" (\"ownerId\")\n        ")];
                    case 21:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_project_platform_id_external_id\" ON \"project\" (\"platformId\", \"externalId\")\n        ")];
                    case 22:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"platform\"\n        ")];
                    case 23:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_user_platform_id_external_id\"\n        ")];
                    case 24:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_user_partial_unique_email_platform_id_is_null\"\n        ")];
                    case 25:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_user_platform_id_email\"\n        ")];
                    case 26:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"user\"\n                RENAME TO \"temporary_user\"\n        ")];
                    case 27:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"user\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"email\" varchar NOT NULL,\n                \"firstName\" varchar NOT NULL,\n                \"lastName\" varchar NOT NULL,\n                \"password\" varchar NOT NULL,\n                \"status\" varchar NOT NULL,\n                \"trackEvents\" boolean,\n                \"newsLetter\" boolean,\n                \"imageUrl\" varchar,\n                \"title\" varchar,\n                \"externalId\" varchar,\n                \"platformId\" varchar,\n                \"verified\" boolean NOT NULL,\n                CONSTRAINT \"UQ_e12875dfb3b1d92d7d7c5377e22\" UNIQUE (\"email\")\n            )\n        ")];
                    case 28:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"user\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"email\",\n                    \"firstName\",\n                    \"lastName\",\n                    \"password\",\n                    \"status\",\n                    \"trackEvents\",\n                    \"newsLetter\",\n                    \"imageUrl\",\n                    \"title\",\n                    \"externalId\",\n                    \"platformId\",\n                    \"verified\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"email\",\n                \"firstName\",\n                \"lastName\",\n                \"password\",\n                \"status\",\n                \"trackEvents\",\n                \"newsLetter\",\n                \"imageUrl\",\n                \"title\",\n                \"externalId\",\n                \"platformId\",\n                \"verified\"\n            FROM \"temporary_user\"\n        ")];
                    case 29:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_user\"\n        ")];
                    case 30:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_user_platform_id_external_id\" ON \"user\" (\"platformId\", \"externalId\")\n        ")];
                    case 31:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_user_partial_unique_email_platform_id_is_null\" ON \"user\" (\"email\")\n            WHERE \"platformId\" IS NULL\n        ")];
                    case 32:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_user_platform_id_email\" ON \"user\" (\"platformId\", \"email\")\n        ")];
                    case 33:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return CreateDefaultPlaformSqlite1709051625110;
}());
exports.CreateDefaultPlaformSqlite1709051625110 = CreateDefaultPlaformSqlite1709051625110;
function migrateProjects(queryRunner) {
    return __awaiter(this, void 0, void 0, function () {
        var standaloneProjects, _i, standaloneProjects_1, project, ownerId, platformId;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    log.info('CreateDefaultPlatform1705967115116 up');
                    return [4 /*yield*/, queryRunner.query('select * from project where "platformId" is null;')];
                case 1:
                    standaloneProjects = _a.sent();
                    log.info("Found ".concat(standaloneProjects.length, " standalone projects"));
                    _i = 0, standaloneProjects_1 = standaloneProjects;
                    _a.label = 2;
                case 2:
                    if (!(_i < standaloneProjects_1.length)) return [3 /*break*/, 7];
                    project = standaloneProjects_1[_i];
                    ownerId = project.ownerId;
                    platformId = (0, shared_1.ntId)();
                    return [4 /*yield*/, queryRunner.query("\n        INSERT INTO \"platform\" (\n            \"id\",\n            \"created\",\n            \"updated\",\n            \"ownerId\",\n            \"name\",\n            \"primaryColor\",\n            \"logoIconUrl\",\n            \"fullLogoUrl\",\n            \"favIconUrl\",\n            \"filteredPieceNames\",\n            \"filteredPieceBehavior\",\n            \"smtpHost\",\n            \"smtpPort\",\n            \"smtpUser\",\n            \"smtpPassword\",\n            \"smtpSenderEmail\",\n            \"smtpUseSSL\",\n            \"privacyPolicyUrl\",\n            \"termsOfServiceUrl\",\n            \"showPoweredBy\",\n            \"cloudAuthEnabled\",\n            \"defaultLocale\",\n            \"embeddingEnabled\",\n            \"gitSyncEnabled\",\n            \"allowedAuthDomains\",\n            \"enforceAllowedAuthDomains\",\n            \"ssoEnabled\",\n            \"federatedAuthProviders\",\n            \"emailAuthEnabled\",\n            \"auditLogEnabled\",\n            \"showActivityLog\"\n        )\n        VALUES (\n            '".concat(platformId, "',\n            current_timestamp,\n            current_timestamp,\n            '").concat(ownerId, "',\n            'NeoTrix',\n            '#6e41e2',\n            'https://cdn.NeoTrix.com/brand/logo.svg',\n            'https://cdn.NeoTrix.com/brand/full-logo.png',\n            'https://cdn.NeoTrix.com/brand/favicon.ico',\n            '',\n            'BLOCKED',\n            NULL,\n            NULL,\n            NULL,\n            NULL,\n            NULL,\n            NULL,\n            NULL,\n            NULL,\n            0,\n            1,\n            'en',\n            0,\n            0,\n            '',\n            0,\n            0,\n            '{}',\n            1,\n            0,\n            0\n        );\n    "))];
                case 3:
                    _a.sent();
                    return [4 /*yield*/, queryRunner.query("update \"project\" set \"platformId\" = '".concat(platformId, "' where \"id\" = '").concat(project.id, "'"))];
                case 4:
                    _a.sent();
                    return [4 /*yield*/, queryRunner.query("update \"user\" set \"platformId\" = '".concat(platformId, "' where \"id\" = '").concat(ownerId, "'"))];
                case 5:
                    _a.sent();
                    _a.label = 6;
                case 6:
                    _i++;
                    return [3 /*break*/, 2];
                case 7:
                    log.info('CreateDefaultPlatform1705967115116 up done');
                    return [2 /*return*/];
            }
        });
    });
}
