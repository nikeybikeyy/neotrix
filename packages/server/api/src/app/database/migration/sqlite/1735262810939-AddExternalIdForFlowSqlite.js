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
exports.AddExternalIdForFlowSqlite1735262810939 = void 0;
var AddExternalIdForFlowSqlite1735262810939 = /** @class */ (function () {
    function AddExternalIdForFlowSqlite1735262810939() {
        this.name = 'AddExternalIdForFlowSqlite1735262810939';
    }
    AddExternalIdForFlowSqlite1735262810939.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_platform\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"ownerId\" varchar(21) NOT NULL,\n                \"name\" varchar NOT NULL,\n                \"primaryColor\" varchar NOT NULL,\n                \"logoIconUrl\" varchar NOT NULL,\n                \"fullLogoUrl\" varchar NOT NULL,\n                \"favIconUrl\" varchar NOT NULL,\n                \"showPoweredBy\" boolean NOT NULL,\n                \"cloudAuthEnabled\" boolean NOT NULL DEFAULT (1),\n                \"embeddingEnabled\" boolean NOT NULL DEFAULT (1),\n                \"filteredPieceNames\" text NOT NULL,\n                \"filteredPieceBehavior\" varchar CHECK(\n                    \"filteredPieceBehavior\" IN ('ALLOWED', 'BLOCKED')\n                ) NOT NULL,\n                \"environmentsEnabled\" boolean NOT NULL,\n                \"defaultLocale\" varchar CHECK(\n                    \"defaultLocale\" IN (\n                        'nl',\n                        'en',\n                        'de',\n                        'it',\n                        'fr',\n                        'bg',\n                        'uk',\n                        'hu',\n                        'es',\n                        'ja',\n                        'id',\n                        'vi',\n                        'zh',\n                        'pt'\n                    )\n                ),\n                \"allowedAuthDomains\" text NOT NULL,\n                \"enforceAllowedAuthDomains\" boolean NOT NULL,\n                \"ssoEnabled\" boolean NOT NULL,\n                \"emailAuthEnabled\" boolean NOT NULL,\n                \"federatedAuthProviders\" text NOT NULL,\n                \"auditLogEnabled\" boolean NOT NULL,\n                \"customAppearanceEnabled\" boolean NOT NULL,\n                \"manageProjectsEnabled\" boolean NOT NULL,\n                \"managePiecesEnabled\" boolean NOT NULL,\n                \"manageTemplatesEnabled\" boolean NOT NULL,\n                \"apiKeysEnabled\" boolean NOT NULL,\n                \"projectRolesEnabled\" boolean NOT NULL,\n                \"customDomainsEnabled\" boolean NOT NULL,\n                \"flowIssuesEnabled\" boolean NOT NULL,\n                \"alertsEnabled\" boolean NOT NULL,\n                \"analyticsEnabled\" boolean NOT NULL,\n                \"licenseKey\" varchar,\n                \"smtp\" text,\n                \"pinnedPieces\" text NOT NULL,\n                \"globalConnectionsEnabled\" boolean NOT NULL,\n                \"customRolesEnabled\" boolean NOT NULL,\n                \"copilotSettings\" text,\n                CONSTRAINT \"REL_94d6fd6494f0322c6f0e099141\" UNIQUE (\"ownerId\"),\n                CONSTRAINT \"fk_platform_user\" FOREIGN KEY (\"ownerId\") REFERENCES \"user\" (\"id\") ON DELETE RESTRICT ON UPDATE RESTRICT\n            )\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_platform\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"ownerId\",\n                    \"name\",\n                    \"primaryColor\",\n                    \"logoIconUrl\",\n                    \"fullLogoUrl\",\n                    \"favIconUrl\",\n                    \"showPoweredBy\",\n                    \"cloudAuthEnabled\",\n                    \"embeddingEnabled\",\n                    \"filteredPieceNames\",\n                    \"filteredPieceBehavior\",\n                    \"environmentsEnabled\",\n                    \"defaultLocale\",\n                    \"allowedAuthDomains\",\n                    \"enforceAllowedAuthDomains\",\n                    \"ssoEnabled\",\n                    \"emailAuthEnabled\",\n                    \"federatedAuthProviders\",\n                    \"auditLogEnabled\",\n                    \"customAppearanceEnabled\",\n                    \"manageProjectsEnabled\",\n                    \"managePiecesEnabled\",\n                    \"manageTemplatesEnabled\",\n                    \"apiKeysEnabled\",\n                    \"projectRolesEnabled\",\n                    \"customDomainsEnabled\",\n                    \"flowIssuesEnabled\",\n                    \"alertsEnabled\",\n                    \"analyticsEnabled\",\n                    \"licenseKey\",\n                    \"smtp\",\n                    \"pinnedPieces\",\n                    \"globalConnectionsEnabled\",\n                    \"customRolesEnabled\",\n                    \"copilotSettings\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"ownerId\",\n                \"name\",\n                \"primaryColor\",\n                \"logoIconUrl\",\n                \"fullLogoUrl\",\n                \"favIconUrl\",\n                \"showPoweredBy\",\n                \"cloudAuthEnabled\",\n                \"embeddingEnabled\",\n                \"filteredPieceNames\",\n                \"filteredPieceBehavior\",\n                \"gitSyncEnabled\",\n                \"defaultLocale\",\n                \"allowedAuthDomains\",\n                \"enforceAllowedAuthDomains\",\n                \"ssoEnabled\",\n                \"emailAuthEnabled\",\n                \"federatedAuthProviders\",\n                \"auditLogEnabled\",\n                \"customAppearanceEnabled\",\n                \"manageProjectsEnabled\",\n                \"managePiecesEnabled\",\n                \"manageTemplatesEnabled\",\n                \"apiKeysEnabled\",\n                \"projectRolesEnabled\",\n                \"customDomainsEnabled\",\n                \"flowIssuesEnabled\",\n                \"alertsEnabled\",\n                \"analyticsEnabled\",\n                \"licenseKey\",\n                \"smtp\",\n                \"pinnedPieces\",\n                \"globalConnectionsEnabled\",\n                \"customRolesEnabled\",\n                \"copilotSettings\"\n            FROM \"platform\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"platform\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_platform\"\n                RENAME TO \"platform\"\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_flow_folder_id\"\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_flow_project_id\"\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_flow\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"projectId\" varchar(21) NOT NULL,\n                \"folderId\" varchar(21),\n                \"status\" varchar CHECK(\"status\" IN ('ENABLED', 'DISABLED')) NOT NULL DEFAULT ('DISABLED'),\n                \"schedule\" text,\n                \"publishedVersionId\" varchar(21),\n                \"externalId\" varchar,\n                CONSTRAINT \"UQ_15375936ad7b8c5dc3f50783a22\" UNIQUE (\"publishedVersionId\"),\n                CONSTRAINT \"fk_flow_project_id\" FOREIGN KEY (\"projectId\") REFERENCES \"project\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                CONSTRAINT \"fk_flow_folder_id\" FOREIGN KEY (\"folderId\") REFERENCES \"folder\" (\"id\") ON DELETE\n                SET NULL ON UPDATE NO ACTION,\n                    CONSTRAINT \"fk_flow_published_version\" FOREIGN KEY (\"publishedVersionId\") REFERENCES \"flow_version\" (\"id\") ON DELETE RESTRICT ON UPDATE NO ACTION\n            )\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_flow\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"projectId\",\n                    \"folderId\",\n                    \"status\",\n                    \"schedule\",\n                    \"publishedVersionId\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"projectId\",\n                \"folderId\",\n                \"status\",\n                \"schedule\",\n                \"publishedVersionId\"\n            FROM \"flow\"\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"flow\"\n        ")];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_flow\"\n                RENAME TO \"flow\"\n        ")];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_flow_folder_id\" ON \"flow\" (\"folderId\")\n        ")];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_flow_project_id\" ON \"flow\" (\"projectId\")\n        ")];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_project_platform_id_external_id\"\n        ")];
                    case 13:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_project_owner_id\"\n        ")];
                    case 14:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_project\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"ownerId\" varchar(21) NOT NULL,\n                \"displayName\" varchar NOT NULL,\n                \"notifyStatus\" varchar NOT NULL,\n                \"platformId\" varchar(21) NOT NULL,\n                \"externalId\" varchar,\n                \"deleted\" datetime,\n                \"releasesEnabled\" boolean NOT NULL DEFAULT (0),\n                CONSTRAINT \"fk_project_owner_id\" FOREIGN KEY (\"ownerId\") REFERENCES \"user\" (\"id\") ON DELETE NO ACTION ON UPDATE NO ACTION,\n                CONSTRAINT \"fk_project_platform_id\" FOREIGN KEY (\"platformId\") REFERENCES \"platform\" (\"id\") ON DELETE RESTRICT ON UPDATE RESTRICT\n            )\n        ")];
                    case 15:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_project\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"ownerId\",\n                    \"displayName\",\n                    \"notifyStatus\",\n                    \"platformId\",\n                    \"externalId\",\n                    \"deleted\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"ownerId\",\n                \"displayName\",\n                \"notifyStatus\",\n                \"platformId\",\n                \"externalId\",\n                \"deleted\"\n            FROM \"project\"\n        ")];
                    case 16:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"project\"\n        ")];
                    case 17:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_project\"\n                RENAME TO \"project\"\n        ")];
                    case 18:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_project_platform_id_external_id\" ON \"project\" (\"platformId\", \"externalId\")\n            WHERE \"deleted\" IS NULL\n        ")];
                    case 19:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_project_owner_id\" ON \"project\" (\"ownerId\")\n        ")];
                    case 20:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    AddExternalIdForFlowSqlite1735262810939.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_project_owner_id\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_project_platform_id_external_id\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project\"\n                RENAME TO \"temporary_project\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"project\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"ownerId\" varchar(21) NOT NULL,\n                \"displayName\" varchar NOT NULL,\n                \"notifyStatus\" varchar NOT NULL,\n                \"platformId\" varchar(21) NOT NULL,\n                \"externalId\" varchar,\n                \"deleted\" datetime,\n                CONSTRAINT \"fk_project_owner_id\" FOREIGN KEY (\"ownerId\") REFERENCES \"user\" (\"id\") ON DELETE NO ACTION ON UPDATE NO ACTION,\n                CONSTRAINT \"fk_project_platform_id\" FOREIGN KEY (\"platformId\") REFERENCES \"platform\" (\"id\") ON DELETE RESTRICT ON UPDATE RESTRICT\n            )\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"project\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"ownerId\",\n                    \"displayName\",\n                    \"notifyStatus\",\n                    \"platformId\",\n                    \"externalId\",\n                    \"deleted\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"ownerId\",\n                \"displayName\",\n                \"notifyStatus\",\n                \"platformId\",\n                \"externalId\",\n                \"deleted\"\n            FROM \"temporary_project\"\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_project\"\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_project_owner_id\" ON \"project\" (\"ownerId\")\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_project_platform_id_external_id\" ON \"project\" (\"platformId\", \"externalId\")\n            WHERE \"deleted\" IS NULL\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_flow_project_id\"\n        ")];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_flow_folder_id\"\n        ")];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"flow\"\n                RENAME TO \"temporary_flow\"\n        ")];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"flow\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"projectId\" varchar(21) NOT NULL,\n                \"folderId\" varchar(21),\n                \"status\" varchar CHECK(\"status\" IN ('ENABLED', 'DISABLED')) NOT NULL DEFAULT ('DISABLED'),\n                \"schedule\" text,\n                \"publishedVersionId\" varchar(21),\n                CONSTRAINT \"UQ_15375936ad7b8c5dc3f50783a22\" UNIQUE (\"publishedVersionId\"),\n                CONSTRAINT \"fk_flow_project_id\" FOREIGN KEY (\"projectId\") REFERENCES \"project\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                CONSTRAINT \"fk_flow_folder_id\" FOREIGN KEY (\"folderId\") REFERENCES \"folder\" (\"id\") ON DELETE\n                SET NULL ON UPDATE NO ACTION,\n                    CONSTRAINT \"fk_flow_published_version\" FOREIGN KEY (\"publishedVersionId\") REFERENCES \"flow_version\" (\"id\") ON DELETE RESTRICT ON UPDATE NO ACTION\n            )\n        ")];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"flow\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"projectId\",\n                    \"folderId\",\n                    \"status\",\n                    \"schedule\",\n                    \"publishedVersionId\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"projectId\",\n                \"folderId\",\n                \"status\",\n                \"schedule\",\n                \"publishedVersionId\"\n            FROM \"temporary_flow\"\n        ")];
                    case 13:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_flow\"\n        ")];
                    case 14:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_flow_project_id\" ON \"flow\" (\"projectId\")\n        ")];
                    case 15:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_flow_folder_id\" ON \"flow\" (\"folderId\")\n        ")];
                    case 16:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform\"\n                RENAME TO \"temporary_platform\"\n        ")];
                    case 17:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"platform\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"ownerId\" varchar(21) NOT NULL,\n                \"name\" varchar NOT NULL,\n                \"primaryColor\" varchar NOT NULL,\n                \"logoIconUrl\" varchar NOT NULL,\n                \"fullLogoUrl\" varchar NOT NULL,\n                \"favIconUrl\" varchar NOT NULL,\n                \"showPoweredBy\" boolean NOT NULL,\n                \"cloudAuthEnabled\" boolean NOT NULL DEFAULT (1),\n                \"embeddingEnabled\" boolean NOT NULL DEFAULT (1),\n                \"filteredPieceNames\" text NOT NULL,\n                \"filteredPieceBehavior\" varchar CHECK(\n                    \"filteredPieceBehavior\" IN ('ALLOWED', 'BLOCKED')\n                ) NOT NULL,\n                \"gitSyncEnabled\" boolean NOT NULL,\n                \"defaultLocale\" varchar CHECK(\n                    \"defaultLocale\" IN (\n                        'nl',\n                        'en',\n                        'de',\n                        'it',\n                        'fr',\n                        'bg',\n                        'uk',\n                        'hu',\n                        'es',\n                        'ja',\n                        'id',\n                        'vi',\n                        'zh',\n                        'pt'\n                    )\n                ),\n                \"allowedAuthDomains\" text NOT NULL,\n                \"enforceAllowedAuthDomains\" boolean NOT NULL,\n                \"ssoEnabled\" boolean NOT NULL,\n                \"emailAuthEnabled\" boolean NOT NULL,\n                \"federatedAuthProviders\" text NOT NULL,\n                \"auditLogEnabled\" boolean NOT NULL,\n                \"customAppearanceEnabled\" boolean NOT NULL,\n                \"manageProjectsEnabled\" boolean NOT NULL,\n                \"managePiecesEnabled\" boolean NOT NULL,\n                \"manageTemplatesEnabled\" boolean NOT NULL,\n                \"apiKeysEnabled\" boolean NOT NULL,\n                \"projectRolesEnabled\" boolean NOT NULL,\n                \"customDomainsEnabled\" boolean NOT NULL,\n                \"flowIssuesEnabled\" boolean NOT NULL,\n                \"alertsEnabled\" boolean NOT NULL,\n                \"analyticsEnabled\" boolean NOT NULL,\n                \"licenseKey\" varchar,\n                \"smtp\" text,\n                \"pinnedPieces\" text NOT NULL,\n                \"globalConnectionsEnabled\" boolean NOT NULL,\n                \"customRolesEnabled\" boolean NOT NULL,\n                \"copilotSettings\" text,\n                CONSTRAINT \"REL_94d6fd6494f0322c6f0e099141\" UNIQUE (\"ownerId\"),\n                CONSTRAINT \"fk_platform_user\" FOREIGN KEY (\"ownerId\") REFERENCES \"user\" (\"id\") ON DELETE RESTRICT ON UPDATE RESTRICT\n            )\n        ")];
                    case 18:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"platform\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"ownerId\",\n                    \"name\",\n                    \"primaryColor\",\n                    \"logoIconUrl\",\n                    \"fullLogoUrl\",\n                    \"favIconUrl\",\n                    \"showPoweredBy\",\n                    \"cloudAuthEnabled\",\n                    \"embeddingEnabled\",\n                    \"filteredPieceNames\",\n                    \"filteredPieceBehavior\",\n                    \"gitSyncEnabled\",\n                    \"defaultLocale\",\n                    \"allowedAuthDomains\",\n                    \"enforceAllowedAuthDomains\",\n                    \"ssoEnabled\",\n                    \"emailAuthEnabled\",\n                    \"federatedAuthProviders\",\n                    \"auditLogEnabled\",\n                    \"customAppearanceEnabled\",\n                    \"manageProjectsEnabled\",\n                    \"managePiecesEnabled\",\n                    \"manageTemplatesEnabled\",\n                    \"apiKeysEnabled\",\n                    \"projectRolesEnabled\",\n                    \"customDomainsEnabled\",\n                    \"flowIssuesEnabled\",\n                    \"alertsEnabled\",\n                    \"analyticsEnabled\",\n                    \"licenseKey\",\n                    \"smtp\",\n                    \"pinnedPieces\",\n                    \"globalConnectionsEnabled\",\n                    \"customRolesEnabled\",\n                    \"copilotSettings\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"ownerId\",\n                \"name\",\n                \"primaryColor\",\n                \"logoIconUrl\",\n                \"fullLogoUrl\",\n                \"favIconUrl\",\n                \"showPoweredBy\",\n                \"cloudAuthEnabled\",\n                \"embeddingEnabled\",\n                \"filteredPieceNames\",\n                \"filteredPieceBehavior\",\n                \"environmentsEnabled\",\n                \"defaultLocale\",\n                \"allowedAuthDomains\",\n                \"enforceAllowedAuthDomains\",\n                \"ssoEnabled\",\n                \"emailAuthEnabled\",\n                \"federatedAuthProviders\",\n                \"auditLogEnabled\",\n                \"customAppearanceEnabled\",\n                \"manageProjectsEnabled\",\n                \"managePiecesEnabled\",\n                \"manageTemplatesEnabled\",\n                \"apiKeysEnabled\",\n                \"projectRolesEnabled\",\n                \"customDomainsEnabled\",\n                \"flowIssuesEnabled\",\n                \"alertsEnabled\",\n                \"analyticsEnabled\",\n                \"licenseKey\",\n                \"smtp\",\n                \"pinnedPieces\",\n                \"globalConnectionsEnabled\",\n                \"customRolesEnabled\",\n                \"copilotSettings\"\n            FROM \"temporary_platform\"\n        ")];
                    case 19:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_platform\"\n        ")];
                    case 20:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return AddExternalIdForFlowSqlite1735262810939;
}());
exports.AddExternalIdForFlowSqlite1735262810939 = AddExternalIdForFlowSqlite1735262810939;
