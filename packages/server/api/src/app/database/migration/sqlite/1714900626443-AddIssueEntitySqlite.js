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
exports.AddIssueEntitySqlite1714900626443 = void 0;
var AddIssueEntitySqlite1714900626443 = /** @class */ (function () {
    function AddIssueEntitySqlite1714900626443() {
        this.name = 'AddIssueEntitySqlite1714900626443';
    }
    AddIssueEntitySqlite1714900626443.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"issue\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"projectId\" varchar(21) NOT NULL,\n                \"flowId\" varchar(21) NOT NULL,\n                \"status\" varchar CHECK(\"status\" IN ('ONGOING', 'RESOLEVED')) NOT NULL,\n                \"count\" integer NOT NULL,\n                \"lastOccurrence\" datetime NOT NULL,\n                CONSTRAINT \"REL_6c7309a7ac3112d264f5d7b49f\" UNIQUE (\"flowId\")\n            )\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_issue_flow_id\" ON \"issue\" (\"flowId\")\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_issue_project_id_flow_id\" ON \"issue\" (\"projectId\", \"flowId\")\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_platform\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"ownerId\" varchar(21) NOT NULL,\n                \"name\" varchar NOT NULL,\n                \"primaryColor\" varchar NOT NULL,\n                \"logoIconUrl\" varchar NOT NULL,\n                \"fullLogoUrl\" varchar NOT NULL,\n                \"favIconUrl\" varchar NOT NULL,\n                \"smtpHost\" varchar,\n                \"smtpPort\" integer,\n                \"smtpUser\" varchar,\n                \"smtpPassword\" varchar,\n                \"smtpSenderEmail\" varchar,\n                \"smtpUseSSL\" boolean,\n                \"privacyPolicyUrl\" varchar,\n                \"termsOfServiceUrl\" varchar,\n                \"showPoweredBy\" boolean NOT NULL,\n                \"cloudAuthEnabled\" boolean NOT NULL DEFAULT (1),\n                \"embeddingEnabled\" boolean NOT NULL DEFAULT (1),\n                \"filteredPieceNames\" text NOT NULL,\n                \"filteredPieceBehavior\" varchar CHECK(\n                    \"filteredPieceBehavior\" IN ('ALLOWED', 'BLOCKED')\n                ) NOT NULL,\n                \"gitSyncEnabled\" boolean NOT NULL,\n                \"defaultLocale\" varchar CHECK(\n                    \"defaultLocale\" IN (\n                        'nl',\n                        'en',\n                        'de',\n                        'it',\n                        'fr',\n                        'bg',\n                        'uk',\n                        'hu',\n                        'es',\n                        'ja',\n                        'id',\n                        'vi',\n                        'zh',\n                        'pt'\n                    )\n                ),\n                \"allowedAuthDomains\" text NOT NULL,\n                \"enforceAllowedAuthDomains\" boolean NOT NULL,\n                \"ssoEnabled\" boolean NOT NULL,\n                \"emailAuthEnabled\" boolean NOT NULL,\n                \"federatedAuthProviders\" text NOT NULL,\n                \"auditLogEnabled\" boolean NOT NULL,\n                \"showActivityLog\" boolean NOT NULL,\n                \"customAppearanceEnabled\" boolean NOT NULL,\n                \"manageProjectsEnabled\" boolean NOT NULL,\n                \"managePiecesEnabled\" boolean NOT NULL,\n                \"manageTemplatesEnabled\" boolean NOT NULL,\n                \"apiKeysEnabled\" boolean NOT NULL,\n                \"projectRolesEnabled\" boolean NOT NULL,\n                \"customDomainsEnabled\" boolean NOT NULL,\n                \"flowIssuesEnabled\" boolean NOT NULL,\n                CONSTRAINT \"REL_94d6fd6494f0322c6f0e099141\" UNIQUE (\"ownerId\"),\n                CONSTRAINT \"fk_platform_user\" FOREIGN KEY (\"ownerId\") REFERENCES \"user\" (\"id\") ON DELETE RESTRICT ON UPDATE RESTRICT\n            )\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_platform\"(\n                \"id\",\n                \"created\",\n                \"updated\",\n                \"ownerId\",\n                \"name\",\n                \"primaryColor\",\n                \"logoIconUrl\",\n                \"fullLogoUrl\",\n                \"favIconUrl\",\n                \"smtpHost\",\n                \"smtpPort\",\n                \"smtpUser\",\n                \"smtpPassword\",\n                \"smtpSenderEmail\",\n                \"smtpUseSSL\",\n                \"privacyPolicyUrl\",\n                \"termsOfServiceUrl\",\n                \"showPoweredBy\",\n                \"cloudAuthEnabled\",\n                \"embeddingEnabled\",\n                \"filteredPieceNames\",\n                \"filteredPieceBehavior\",\n                \"gitSyncEnabled\",\n                \"defaultLocale\",\n                \"allowedAuthDomains\",\n                \"enforceAllowedAuthDomains\",\n                \"ssoEnabled\",\n                \"emailAuthEnabled\",\n                \"federatedAuthProviders\",\n                \"auditLogEnabled\",\n                \"showActivityLog\",\n                \"customAppearanceEnabled\",\n                \"manageProjectsEnabled\",\n                \"managePiecesEnabled\",\n                \"manageTemplatesEnabled\",\n                \"apiKeysEnabled\",\n                \"projectRolesEnabled\",\n                \"customDomainsEnabled\",\n                \"flowIssuesEnabled\"\n            )\n            SELECT \"id\",\n            \"created\",\n            \"updated\",\n            \"ownerId\",\n            \"name\",\n            \"primaryColor\",\n            \"logoIconUrl\",\n            \"fullLogoUrl\",\n            \"favIconUrl\",\n            \"smtpHost\",\n            \"smtpPort\",\n            \"smtpUser\",\n            \"smtpPassword\",\n            \"smtpSenderEmail\",\n            \"smtpUseSSL\",\n            \"privacyPolicyUrl\",\n            \"termsOfServiceUrl\",\n            \"showPoweredBy\",\n            \"cloudAuthEnabled\",\n            \"embeddingEnabled\",\n            \"filteredPieceNames\",\n            \"filteredPieceBehavior\",\n            \"gitSyncEnabled\",\n            \"defaultLocale\",\n            \"allowedAuthDomains\",\n            \"enforceAllowedAuthDomains\",\n            \"ssoEnabled\",\n            \"emailAuthEnabled\",\n            \"federatedAuthProviders\",\n            \"auditLogEnabled\",\n            \"showActivityLog\",\n            \"customAppearanceEnabled\",\n            \"manageProjectsEnabled\",\n            \"managePiecesEnabled\",\n            \"manageTemplatesEnabled\",\n            \"apiKeysEnabled\",\n            \"projectRolesEnabled\",\n            \"customDomainsEnabled\",\n            false\n            FROM \"platform\"\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"platform\"\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_platform\"\n                RENAME TO \"platform\"\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_issue_flow_id\"\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_issue_project_id_flow_id\"\n        ")];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_issue\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"projectId\" varchar(21) NOT NULL,\n                \"flowId\" varchar(21) NOT NULL,\n                \"status\" varchar CHECK(\"status\" IN ('ONGOING', 'RESOLEVED')) NOT NULL,\n                \"count\" integer NOT NULL,\n                \"lastOccurrence\" datetime NOT NULL,\n                CONSTRAINT \"REL_6c7309a7ac3112d264f5d7b49f\" UNIQUE (\"flowId\"),\n                CONSTRAINT \"fk_issue_flow_id\" FOREIGN KEY (\"flowId\") REFERENCES \"flow\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                CONSTRAINT \"fk_issue_project_id\" FOREIGN KEY (\"projectId\") REFERENCES \"project\" (\"id\") ON DELETE CASCADE ON UPDATE RESTRICT\n            )\n        ")];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_issue\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"projectId\",\n                    \"flowId\",\n                    \"status\",\n                    \"count\",\n                    \"lastOccurrence\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"projectId\",\n                \"flowId\",\n                \"status\",\n                \"count\",\n                \"lastOccurrence\"\n            FROM \"issue\"\n        ")];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"issue\"\n        ")];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_issue\"\n                RENAME TO \"issue\"\n        ")];
                    case 13:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_issue_flow_id\" ON \"issue\" (\"flowId\")\n        ")];
                    case 14:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_issue_project_id_flow_id\" ON \"issue\" (\"projectId\", \"flowId\")\n        ")];
                    case 15:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    AddIssueEntitySqlite1714900626443.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_issue_project_id_flow_id\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_issue_flow_id\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"issue\"\n                RENAME TO \"temporary_issue\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"issue\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"projectId\" varchar(21) NOT NULL,\n                \"flowId\" varchar(21) NOT NULL,\n                \"status\" varchar CHECK(\"status\" IN ('ONGOING', 'RESOLEVED')) NOT NULL,\n                \"count\" integer NOT NULL,\n                \"lastOccurrence\" datetime NOT NULL,\n                CONSTRAINT \"REL_6c7309a7ac3112d264f5d7b49f\" UNIQUE (\"flowId\")\n            )\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"issue\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"projectId\",\n                    \"flowId\",\n                    \"status\",\n                    \"count\",\n                    \"lastOccurrence\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"projectId\",\n                \"flowId\",\n                \"status\",\n                \"count\",\n                \"lastOccurrence\"\n            FROM \"temporary_issue\"\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_issue\"\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_issue_project_id_flow_id\" ON \"issue\" (\"projectId\", \"flowId\")\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_issue_flow_id\" ON \"issue\" (\"flowId\")\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform\"\n                RENAME TO \"temporary_platform\"\n        ")];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"platform\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"ownerId\" varchar(21) NOT NULL,\n                \"name\" varchar NOT NULL,\n                \"primaryColor\" varchar NOT NULL,\n                \"logoIconUrl\" varchar NOT NULL,\n                \"fullLogoUrl\" varchar NOT NULL,\n                \"favIconUrl\" varchar NOT NULL,\n                \"smtpHost\" varchar,\n                \"smtpPort\" integer,\n                \"smtpUser\" varchar,\n                \"smtpPassword\" varchar,\n                \"smtpSenderEmail\" varchar,\n                \"smtpUseSSL\" boolean,\n                \"privacyPolicyUrl\" varchar,\n                \"termsOfServiceUrl\" varchar,\n                \"showPoweredBy\" boolean NOT NULL,\n                \"cloudAuthEnabled\" boolean NOT NULL DEFAULT (1),\n                \"embeddingEnabled\" boolean NOT NULL DEFAULT (1),\n                \"filteredPieceNames\" text NOT NULL,\n                \"filteredPieceBehavior\" varchar CHECK(\n                    \"filteredPieceBehavior\" IN ('ALLOWED', 'BLOCKED')\n                ) NOT NULL,\n                \"gitSyncEnabled\" boolean NOT NULL,\n                \"defaultLocale\" varchar CHECK(\n                    \"defaultLocale\" IN (\n                        'nl',\n                        'en',\n                        'de',\n                        'it',\n                        'fr',\n                        'bg',\n                        'uk',\n                        'hu',\n                        'es',\n                        'ja',\n                        'id',\n                        'vi',\n                        'zh',\n                        'pt'\n                    )\n                ),\n                \"allowedAuthDomains\" text NOT NULL,\n                \"enforceAllowedAuthDomains\" boolean NOT NULL,\n                \"ssoEnabled\" boolean NOT NULL,\n                \"emailAuthEnabled\" boolean NOT NULL,\n                \"federatedAuthProviders\" text NOT NULL,\n                \"auditLogEnabled\" boolean NOT NULL,\n                \"showActivityLog\" boolean NOT NULL,\n                \"customAppearanceEnabled\" boolean NOT NULL,\n                \"manageProjectsEnabled\" boolean NOT NULL,\n                \"managePiecesEnabled\" boolean NOT NULL,\n                \"manageTemplatesEnabled\" boolean NOT NULL,\n                \"apiKeysEnabled\" boolean NOT NULL,\n                \"projectRolesEnabled\" boolean NOT NULL,\n                \"customDomainsEnabled\" boolean NOT NULL,\n                CONSTRAINT \"REL_94d6fd6494f0322c6f0e099141\" UNIQUE (\"ownerId\"),\n                CONSTRAINT \"fk_platform_user\" FOREIGN KEY (\"ownerId\") REFERENCES \"user\" (\"id\") ON DELETE RESTRICT ON UPDATE RESTRICT\n            )\n        ")];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"platform\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"ownerId\",\n                    \"name\",\n                    \"primaryColor\",\n                    \"logoIconUrl\",\n                    \"fullLogoUrl\",\n                    \"favIconUrl\",\n                    \"smtpHost\",\n                    \"smtpPort\",\n                    \"smtpUser\",\n                    \"smtpPassword\",\n                    \"smtpSenderEmail\",\n                    \"smtpUseSSL\",\n                    \"privacyPolicyUrl\",\n                    \"termsOfServiceUrl\",\n                    \"showPoweredBy\",\n                    \"cloudAuthEnabled\",\n                    \"embeddingEnabled\",\n                    \"filteredPieceNames\",\n                    \"filteredPieceBehavior\",\n                    \"gitSyncEnabled\",\n                    \"defaultLocale\",\n                    \"allowedAuthDomains\",\n                    \"enforceAllowedAuthDomains\",\n                    \"ssoEnabled\",\n                    \"emailAuthEnabled\",\n                    \"federatedAuthProviders\",\n                    \"auditLogEnabled\",\n                    \"showActivityLog\",\n                    \"customAppearanceEnabled\",\n                    \"manageProjectsEnabled\",\n                    \"managePiecesEnabled\",\n                    \"manageTemplatesEnabled\",\n                    \"apiKeysEnabled\",\n                    \"projectRolesEnabled\",\n                    \"customDomainsEnabled\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"ownerId\",\n                \"name\",\n                \"primaryColor\",\n                \"logoIconUrl\",\n                \"fullLogoUrl\",\n                \"favIconUrl\",\n                \"smtpHost\",\n                \"smtpPort\",\n                \"smtpUser\",\n                \"smtpPassword\",\n                \"smtpSenderEmail\",\n                \"smtpUseSSL\",\n                \"privacyPolicyUrl\",\n                \"termsOfServiceUrl\",\n                \"showPoweredBy\",\n                \"cloudAuthEnabled\",\n                \"embeddingEnabled\",\n                \"filteredPieceNames\",\n                \"filteredPieceBehavior\",\n                \"gitSyncEnabled\",\n                \"defaultLocale\",\n                \"allowedAuthDomains\",\n                \"enforceAllowedAuthDomains\",\n                \"ssoEnabled\",\n                \"emailAuthEnabled\",\n                \"federatedAuthProviders\",\n                \"auditLogEnabled\",\n                \"showActivityLog\",\n                \"customAppearanceEnabled\",\n                \"manageProjectsEnabled\",\n                \"managePiecesEnabled\",\n                \"manageTemplatesEnabled\",\n                \"apiKeysEnabled\",\n                \"projectRolesEnabled\",\n                \"customDomainsEnabled\"\n            FROM \"temporary_platform\"\n        ")];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_platform\"\n        ")];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_issue_project_id_flow_id\"\n        ")];
                    case 13:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_issue_flow_id\"\n        ")];
                    case 14:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"issue\"\n        ")];
                    case 15:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return AddIssueEntitySqlite1714900626443;
}());
exports.AddIssueEntitySqlite1714900626443 = AddIssueEntitySqlite1714900626443;
