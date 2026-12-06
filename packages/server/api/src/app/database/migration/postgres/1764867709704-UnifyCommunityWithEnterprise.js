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
exports.UnifyCommunityWithEnterprise1764867709704 = void 0;
var shared_1 = require("@neotrix/shared");
var database_common_1 = require("../../database-common");
var UnifyCommunityWithEnterprise1764867709704 = /** @class */ (function () {
    function UnifyCommunityWithEnterprise1764867709704() {
        this.name = 'UnifyCommunityWithEnterprise1764867709704';
    }
    UnifyCommunityWithEnterprise1764867709704.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if ((0, database_common_1.isNotOneOfTheseEditions)([shared_1.NtEdition.COMMUNITY])) {
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"connection_key\" DROP CONSTRAINT \"FK_03177dc6779e6e147866d43c050\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"app_credential\" DROP CONSTRAINT \"FK_d82bfb4c7432a69dc2419083a0e\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_plan_stripe_customer_id\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_app_credentials_projectId_appName\"\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"project_member\" (\n                \"id\" character varying(21) NOT NULL,\n                \"created\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"updated\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"projectId\" character varying(21) NOT NULL,\n                \"platformId\" character varying(21) NOT NULL,\n                \"userId\" character varying(21) NOT NULL,\n                \"projectRoleId\" character varying(21) NOT NULL,\n                CONSTRAINT \"PK_64dba8e9dcf96ce383cfd19d6fb\" PRIMARY KEY (\"id\")\n            )\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_project_member_project_id_user_id_platform_id\" ON \"project_member\" (\"projectId\", \"userId\", \"platformId\")\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"custom_domain\" (\n                \"id\" character varying(21) NOT NULL,\n                \"created\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"updated\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"domain\" character varying NOT NULL,\n                \"platformId\" character varying(21) NOT NULL,\n                \"status\" character varying NOT NULL,\n                CONSTRAINT \"PK_76b2cc5a1514eeffc66184c922a\" PRIMARY KEY (\"id\")\n            )\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"custom_domain_domain_unique\" ON \"custom_domain\" (\"domain\")\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"signing_key\" (\n                \"id\" character varying(21) NOT NULL,\n                \"created\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"updated\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"displayName\" character varying NOT NULL,\n                \"platformId\" character varying(21) NOT NULL,\n                \"publicKey\" character varying NOT NULL,\n                \"algorithm\" character varying NOT NULL,\n                CONSTRAINT \"PK_5cc161da020c79bb3ac9953edae\" PRIMARY KEY (\"id\")\n            )\n        ")];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"oauth_app\" (\n                \"id\" character varying(21) NOT NULL,\n                \"created\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"updated\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"pieceName\" character varying NOT NULL,\n                \"platformId\" character varying(21) NOT NULL,\n                \"clientId\" character varying NOT NULL,\n                \"clientSecret\" jsonb NOT NULL,\n                CONSTRAINT \"PK_3256b97c0a3ee2d67240805dca4\" PRIMARY KEY (\"id\")\n            )\n        ")];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_oauth_app_platformId_pieceName\" ON \"oauth_app\" (\"platformId\", \"pieceName\")\n        ")];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"otp\" (\n                \"id\" character varying(21) NOT NULL,\n                \"created\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"updated\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"type\" character varying NOT NULL,\n                \"identityId\" character varying(21) NOT NULL,\n                \"value\" character varying NOT NULL,\n                \"state\" character varying NOT NULL,\n                CONSTRAINT \"PK_32556d9d7b22031d7d0e1fd6723\" PRIMARY KEY (\"id\")\n            )\n        ")];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_otp_identity_id_type\" ON \"otp\" (\"identityId\", \"type\")\n        ")];
                    case 13:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"api_key\" (\n                \"id\" character varying(21) NOT NULL,\n                \"created\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"updated\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"displayName\" character varying NOT NULL,\n                \"platformId\" character varying(21) NOT NULL,\n                \"hashedValue\" character varying NOT NULL,\n                \"truncatedValue\" character varying NOT NULL,\n                \"lastUsedAt\" character varying,\n                CONSTRAINT \"PK_b1bd840641b8acbaad89c3d8d11\" PRIMARY KEY (\"id\")\n            )\n        ")];
                    case 14:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"flow_template\" (\n                \"id\" character varying(21) NOT NULL,\n                \"created\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"updated\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"name\" character varying NOT NULL,\n                \"description\" character varying NOT NULL,\n                \"type\" character varying NOT NULL,\n                \"platformId\" character varying NOT NULL,\n                \"projectId\" character varying,\n                \"template\" jsonb NOT NULL,\n                \"tags\" character varying array NOT NULL,\n                \"pieces\" character varying array NOT NULL,\n                \"blogUrl\" character varying,\n                \"metadata\" jsonb,\n                CONSTRAINT \"PK_fcacbf8776a0a3337eb8eca7478\" PRIMARY KEY (\"id\")\n            )\n        ")];
                    case 15:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_flow_template_tags\" ON \"flow_template\" (\"tags\")\n        ")];
                    case 16:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_flow_template_pieces\" ON \"flow_template\" (\"pieces\")\n        ")];
                    case 17:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"git_repo\" (\n                \"id\" character varying(21) NOT NULL,\n                \"created\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"updated\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"projectId\" character varying(21) NOT NULL,\n                \"remoteUrl\" character varying NOT NULL,\n                \"branch\" character varying NOT NULL,\n                \"branchType\" character varying NOT NULL DEFAULT 'DEVELOPMENT',\n                \"sshPrivateKey\" character varying,\n                \"slug\" character varying NOT NULL,\n                CONSTRAINT \"REL_5b59d96420074128fc1d269b9c\" UNIQUE (\"projectId\"),\n                CONSTRAINT \"PK_de881ac6eac39e4d9ba7c5ed3e6\" PRIMARY KEY (\"id\")\n            )\n        ")];
                    case 18:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_git_repo_project_id\" ON \"git_repo\" (\"projectId\")\n        ")];
                    case 19:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"audit_event\" (\n                \"id\" character varying(21) NOT NULL,\n                \"created\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"updated\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"platformId\" character varying NOT NULL,\n                \"projectId\" character varying,\n                \"action\" character varying NOT NULL,\n                \"userEmail\" character varying,\n                \"projectDisplayName\" character varying,\n                \"data\" jsonb NOT NULL,\n                \"ip\" character varying,\n                \"userId\" character varying,\n                CONSTRAINT \"PK_481efbe8b0a403efe3f47a6528f\" PRIMARY KEY (\"id\")\n            )\n        ")];
                    case 20:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"audit_event_platform_id_project_id_user_id_action_idx\" ON \"audit_event\" (\"platformId\", \"projectId\", \"userId\", \"action\")\n        ")];
                    case 21:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"audit_event_platform_id_user_id_action_idx\" ON \"audit_event\" (\"platformId\", \"userId\", \"action\")\n        ")];
                    case 22:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"audit_event_platform_id_action_idx\" ON \"audit_event\" (\"platformId\", \"action\")\n        ")];
                    case 23:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"project_release\" (\n                \"id\" character varying(21) NOT NULL,\n                \"created\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"updated\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"projectId\" character varying NOT NULL,\n                \"name\" character varying NOT NULL,\n                \"description\" character varying,\n                \"importedBy\" character varying(21),\n                \"fileId\" character varying NOT NULL,\n                \"type\" character varying NOT NULL,\n                CONSTRAINT \"PK_11aa4566a8a7a623e5c3f9809fe\" PRIMARY KEY (\"id\")\n            )\n        ")];
                    case 24:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_project_release_project_id\" ON \"project_release\" (\"projectId\")\n        ")];
                    case 25:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"platform_analytics_report\" (\n                \"id\" character varying(21) NOT NULL,\n                \"created\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"updated\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"platformId\" character varying NOT NULL,\n                \"totalFlows\" integer NOT NULL,\n                \"activeFlows\" integer NOT NULL,\n                \"totalUsers\" integer NOT NULL,\n                \"activeUsers\" integer NOT NULL,\n                \"totalProjects\" integer NOT NULL,\n                \"activeProjects\" integer NOT NULL,\n                \"uniquePiecesUsed\" integer NOT NULL,\n                \"activeFlowsWithAI\" integer NOT NULL,\n                \"topPieces\" jsonb NOT NULL,\n                \"topProjects\" jsonb NOT NULL,\n                \"runsUsage\" jsonb NOT NULL,\n                CONSTRAINT \"REL_d2a0169d4bc6ede39dc05c9ca0\" UNIQUE (\"platformId\"),\n                CONSTRAINT \"PK_8b060dc8b2e5d9d91162ce2cc11\" PRIMARY KEY (\"id\")\n            )\n        ")];
                    case 26:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"appsumo\" (\n                \"uuid\" character varying NOT NULL,\n                \"plan_id\" character varying NOT NULL,\n                \"activation_email\" character varying NOT NULL,\n                CONSTRAINT \"PK_3589df5be2973351814f727ae86\" PRIMARY KEY (\"uuid\")\n            )\n        ")];
                    case 27:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"platform_plan\" (\n                \"id\" character varying(21) NOT NULL,\n                \"created\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"updated\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"platformId\" character varying(21) NOT NULL,\n                \"plan\" character varying,\n                \"includedAiCredits\" integer NOT NULL,\n                \"aiCreditsOverageLimit\" integer,\n                \"aiCreditsOverageState\" character varying,\n                \"stripeSubscriptionStartDate\" integer,\n                \"stripeSubscriptionEndDate\" integer,\n                \"stripeSubscriptionCancelDate\" integer,\n                \"environmentsEnabled\" boolean NOT NULL,\n                \"analyticsEnabled\" boolean NOT NULL,\n                \"showPoweredBy\" boolean NOT NULL,\n                \"auditLogEnabled\" boolean NOT NULL,\n                \"embeddingEnabled\" boolean NOT NULL,\n                \"managePiecesEnabled\" boolean NOT NULL,\n                \"manageTemplatesEnabled\" boolean NOT NULL,\n                \"customAppearanceEnabled\" boolean NOT NULL,\n                \"teamProjectsLimit\" character varying NOT NULL,\n                \"projectRolesEnabled\" boolean NOT NULL,\n                \"customDomainsEnabled\" boolean NOT NULL,\n                \"globalConnectionsEnabled\" boolean NOT NULL,\n                \"customRolesEnabled\" boolean NOT NULL,\n                \"apiKeysEnabled\" boolean NOT NULL,\n                \"ssoEnabled\" boolean NOT NULL,\n                \"licenseKey\" character varying,\n                \"stripeCustomerId\" character varying,\n                \"stripeSubscriptionId\" character varying,\n                \"stripeSubscriptionStatus\" character varying,\n                \"tablesEnabled\" boolean NOT NULL,\n                \"todosEnabled\" boolean NOT NULL,\n                \"projectsLimit\" integer,\n                \"agentsEnabled\" boolean NOT NULL,\n                \"activeFlowsLimit\" integer,\n                \"mcpsEnabled\" boolean NOT NULL,\n                \"dedicatedWorkers\" jsonb,\n                CONSTRAINT \"PK_d08fdd63b2b6e31d68b0134977f\" PRIMARY KEY (\"id\")\n            )\n        ")];
                    case 28:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_platform_plan_platform_id\" ON \"platform_plan\" (\"platformId\")\n        ")];
                    case 29:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_plan\" DROP COLUMN \"stripeCustomerId\"\n        ")];
                    case 30:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_plan\" DROP COLUMN \"stripeSubscriptionId\"\n        ")];
                    case 31:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_plan\" DROP COLUMN \"subscriptionStartDatetime\"\n        ")];
                    case 32:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_plan\"\n            ADD \"pieces\" character varying array NOT NULL\n        ")];
                    case 33:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_plan\"\n            ADD \"locked\" boolean NOT NULL DEFAULT false\n        ")];
                    case 34:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_plan\"\n            ADD \"piecesFilterType\" character varying NOT NULL\n        ")];
                    case 35:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_plan\"\n            ADD \"aiCredits\" integer\n        ")];
                    case 36:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project\"\n            ADD CONSTRAINT \"fk_project_platform_id\" FOREIGN KEY (\"platformId\") REFERENCES \"platform\"(\"id\") ON DELETE RESTRICT ON UPDATE RESTRICT\n        ")];
                    case 37:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_member\"\n            ADD CONSTRAINT \"fk_project_member_project_id\" FOREIGN KEY (\"projectId\") REFERENCES \"project\"(\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n        ")];
                    case 38:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_member\"\n            ADD CONSTRAINT \"fk_project_member_user_id\" FOREIGN KEY (\"userId\") REFERENCES \"user\"(\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n        ")];
                    case 39:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_member\"\n            ADD CONSTRAINT \"fk_project_member_project_role_id\" FOREIGN KEY (\"projectRoleId\") REFERENCES \"project_role\"(\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n        ")];
                    case 40:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"custom_domain\"\n            ADD CONSTRAINT \"fk_custom_domain_platform_id\" FOREIGN KEY (\"platformId\") REFERENCES \"platform\"(\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n        ")];
                    case 41:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"signing_key\"\n            ADD CONSTRAINT \"fk_signing_key_platform_id\" FOREIGN KEY (\"platformId\") REFERENCES \"platform\"(\"id\") ON DELETE RESTRICT ON UPDATE RESTRICT\n        ")];
                    case 42:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"oauth_app\"\n            ADD CONSTRAINT \"fk_oauth_app_platform_id\" FOREIGN KEY (\"platformId\") REFERENCES \"platform\"(\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n        ")];
                    case 43:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"otp\"\n            ADD CONSTRAINT \"fk_otp_identity_id\" FOREIGN KEY (\"identityId\") REFERENCES \"user_identity\"(\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n        ")];
                    case 44:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"api_key\"\n            ADD CONSTRAINT \"fk_api_key_platform_id\" FOREIGN KEY (\"platformId\") REFERENCES \"platform\"(\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n        ")];
                    case 45:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"flow_template\"\n            ADD CONSTRAINT \"fk_flow_template_project_id\" FOREIGN KEY (\"projectId\") REFERENCES \"project\"(\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n        ")];
                    case 46:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"flow_template\"\n            ADD CONSTRAINT \"fk_flow_template_platform_id\" FOREIGN KEY (\"platformId\") REFERENCES \"platform\"(\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n        ")];
                    case 47:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"git_repo\"\n            ADD CONSTRAINT \"fk_git_repo_project_id\" FOREIGN KEY (\"projectId\") REFERENCES \"project\"(\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n        ")];
                    case 48:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"audit_event\"\n            ADD CONSTRAINT \"FK_8188cdbf5c16c58d431efddd451\" FOREIGN KEY (\"platformId\") REFERENCES \"platform\"(\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n        ")];
                    case 49:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_release\"\n            ADD CONSTRAINT \"fk_project_release_project_id\" FOREIGN KEY (\"projectId\") REFERENCES \"project\"(\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n        ")];
                    case 50:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_release\"\n            ADD CONSTRAINT \"fk_project_release_imported_by\" FOREIGN KEY (\"importedBy\") REFERENCES \"user\"(\"id\") ON DELETE\n            SET NULL ON UPDATE NO ACTION\n        ")];
                    case 51:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_release\"\n            ADD CONSTRAINT \"fk_project_release_file_id\" FOREIGN KEY (\"fileId\") REFERENCES \"file\"(\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n        ")];
                    case 52:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform_analytics_report\"\n            ADD CONSTRAINT \"fk_platform_analytics_report_platform_id\" FOREIGN KEY (\"platformId\") REFERENCES \"platform\"(\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n        ")];
                    case 53:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"connection_key\"\n            ADD CONSTRAINT \"FK_03177dc6779e6e147866d43c050\" FOREIGN KEY (\"projectId\") REFERENCES \"project\"(\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n        ")];
                    case 54:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"app_credential\"\n            ADD CONSTRAINT \"FK_d82bfb4c7432a69dc2419083a0e\" FOREIGN KEY (\"projectId\") REFERENCES \"project\"(\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n        ")];
                    case 55:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform_plan\"\n            ADD CONSTRAINT \"fk_platform_plan_platform_id\" FOREIGN KEY (\"platformId\") REFERENCES \"platform\"(\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n        ")];
                    case 56:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    UnifyCommunityWithEnterprise1764867709704.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if ((0, database_common_1.isNotOneOfTheseEditions)([shared_1.NtEdition.COMMUNITY])) {
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform_plan\" DROP CONSTRAINT \"fk_platform_plan_platform_id\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"app_credential\" DROP CONSTRAINT \"FK_d82bfb4c7432a69dc2419083a0e\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"connection_key\" DROP CONSTRAINT \"FK_03177dc6779e6e147866d43c050\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform_analytics_report\" DROP CONSTRAINT \"fk_platform_analytics_report_platform_id\"\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_release\" DROP CONSTRAINT \"fk_project_release_file_id\"\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_release\" DROP CONSTRAINT \"fk_project_release_imported_by\"\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_release\" DROP CONSTRAINT \"fk_project_release_project_id\"\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"audit_event\" DROP CONSTRAINT \"FK_8188cdbf5c16c58d431efddd451\"\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"git_repo\" DROP CONSTRAINT \"fk_git_repo_project_id\"\n        ")];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"flow_template\" DROP CONSTRAINT \"fk_flow_template_platform_id\"\n        ")];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"flow_template\" DROP CONSTRAINT \"fk_flow_template_project_id\"\n        ")];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"api_key\" DROP CONSTRAINT \"fk_api_key_platform_id\"\n        ")];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"otp\" DROP CONSTRAINT \"fk_otp_identity_id\"\n        ")];
                    case 13:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"oauth_app\" DROP CONSTRAINT \"fk_oauth_app_platform_id\"\n        ")];
                    case 14:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"signing_key\" DROP CONSTRAINT \"fk_signing_key_platform_id\"\n        ")];
                    case 15:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"custom_domain\" DROP CONSTRAINT \"fk_custom_domain_platform_id\"\n        ")];
                    case 16:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_member\" DROP CONSTRAINT \"fk_project_member_project_role_id\"\n        ")];
                    case 17:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_member\" DROP CONSTRAINT \"fk_project_member_user_id\"\n        ")];
                    case 18:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_member\" DROP CONSTRAINT \"fk_project_member_project_id\"\n        ")];
                    case 19:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project\" DROP CONSTRAINT \"fk_project_platform_id\"\n        ")];
                    case 20:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_plan\" DROP COLUMN \"aiCredits\"\n        ")];
                    case 21:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_plan\" DROP COLUMN \"piecesFilterType\"\n        ")];
                    case 22:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_plan\" DROP COLUMN \"locked\"\n        ")];
                    case 23:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_plan\" DROP COLUMN \"pieces\"\n        ")];
                    case 24:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_plan\"\n            ADD \"subscriptionStartDatetime\" TIMESTAMP WITH TIME ZONE NOT NULL\n        ")];
                    case 25:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_plan\"\n            ADD \"stripeSubscriptionId\" character varying NOT NULL\n        ")];
                    case 26:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_plan\"\n            ADD \"stripeCustomerId\" character varying NOT NULL\n        ")];
                    case 27:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_platform_plan_platform_id\"\n        ")];
                    case 28:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"platform_plan\"\n        ")];
                    case 29:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"appsumo\"\n        ")];
                    case 30:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"platform_analytics_report\"\n        ")];
                    case 31:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_project_release_project_id\"\n        ")];
                    case 32:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"project_release\"\n        ")];
                    case 33:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"audit_event_platform_id_action_idx\"\n        ")];
                    case 34:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"audit_event_platform_id_user_id_action_idx\"\n        ")];
                    case 35:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"audit_event_platform_id_project_id_user_id_action_idx\"\n        ")];
                    case 36:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"audit_event\"\n        ")];
                    case 37:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_git_repo_project_id\"\n        ")];
                    case 38:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"git_repo\"\n        ")];
                    case 39:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_flow_template_pieces\"\n        ")];
                    case 40:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_flow_template_tags\"\n        ")];
                    case 41:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"flow_template\"\n        ")];
                    case 42:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"api_key\"\n        ")];
                    case 43:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_otp_identity_id_type\"\n        ")];
                    case 44:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"otp\"\n        ")];
                    case 45:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_oauth_app_platformId_pieceName\"\n        ")];
                    case 46:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"oauth_app\"\n        ")];
                    case 47:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"signing_key\"\n        ")];
                    case 48:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"custom_domain_domain_unique\"\n        ")];
                    case 49:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"custom_domain\"\n        ")];
                    case 50:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_project_member_project_id_user_id_platform_id\"\n        ")];
                    case 51:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"project_member\"\n        ")];
                    case 52:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_app_credentials_projectId_appName\" ON \"app_credential\" (\"appName\", \"projectId\")\n        ")];
                    case 53:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_plan_stripe_customer_id\" ON \"project_plan\" (\"stripeCustomerId\")\n        ")];
                    case 54:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"app_credential\"\n            ADD CONSTRAINT \"FK_d82bfb4c7432a69dc2419083a0e\" FOREIGN KEY (\"projectId\") REFERENCES \"project\"(\"id\") ON DELETE NO ACTION ON UPDATE NO ACTION\n        ")];
                    case 55:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"connection_key\"\n            ADD CONSTRAINT \"FK_03177dc6779e6e147866d43c050\" FOREIGN KEY (\"projectId\") REFERENCES \"project\"(\"id\") ON DELETE NO ACTION ON UPDATE NO ACTION\n        ")];
                    case 56:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return UnifyCommunityWithEnterprise1764867709704;
}());
exports.UnifyCommunityWithEnterprise1764867709704 = UnifyCommunityWithEnterprise1764867709704;
