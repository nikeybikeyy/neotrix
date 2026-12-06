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
exports.AddPlatformToPostgres1709052740378 = void 0;
var shared_1 = require("@neotrix/shared");
var system_1 = require("../../../helper/system/system");
var database_common_1 = require("../../database-common");
var AddPlatformToPostgres1709052740378 = /** @class */ (function () {
    function AddPlatformToPostgres1709052740378() {
        this.name = 'AddPlatformToPostgres1709052740378';
    }
    AddPlatformToPostgres1709052740378.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if ((0, database_common_1.isNotOneOfTheseEditions)([shared_1.NtEdition.COMMUNITY])) {
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"platform\" (\n                \"id\" character varying(21) NOT NULL,\n                \"created\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"updated\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"ownerId\" character varying(21) NOT NULL,\n                \"name\" character varying NOT NULL,\n                \"primaryColor\" character varying NOT NULL,\n                \"logoIconUrl\" character varying NOT NULL,\n                \"fullLogoUrl\" character varying NOT NULL,\n                \"favIconUrl\" character varying NOT NULL,\n                \"smtpHost\" character varying,\n                \"smtpPort\" integer,\n                \"smtpUser\" character varying,\n                \"smtpPassword\" character varying,\n                \"smtpSenderEmail\" character varying,\n                \"smtpUseSSL\" boolean,\n                \"privacyPolicyUrl\" character varying,\n                \"termsOfServiceUrl\" character varying,\n                \"showPoweredBy\" boolean NOT NULL,\n                \"cloudAuthEnabled\" boolean NOT NULL DEFAULT true,\n                \"embeddingEnabled\" boolean NOT NULL DEFAULT true,\n                \"filteredPieceNames\" character varying array NOT NULL,\n                \"filteredPieceBehavior\" character varying NOT NULL,\n                \"gitSyncEnabled\" boolean NOT NULL,\n                \"defaultLocale\" character varying,\n                \"allowedAuthDomains\" character varying array NOT NULL,\n                \"enforceAllowedAuthDomains\" boolean NOT NULL,\n                \"ssoEnabled\" boolean NOT NULL,\n                \"emailAuthEnabled\" boolean NOT NULL,\n                \"federatedAuthProviders\" jsonb NOT NULL,\n                \"auditLogEnabled\" boolean NOT NULL,\n                \"showActivityLog\" boolean NOT NULL,\n                CONSTRAINT \"REL_94d6fd6494f0322c6f0e099141\" UNIQUE (\"ownerId\"),\n                CONSTRAINT \"PK_c33d6abeebd214bd2850bfd6b8e\" PRIMARY KEY (\"id\")\n            )\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, migrateProjects(queryRunner)];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project\" DROP COLUMN \"type\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform\"\n            ADD CONSTRAINT \"fk_platform_user\" FOREIGN KEY (\"ownerId\") REFERENCES \"user\"(\"id\") ON DELETE RESTRICT ON UPDATE RESTRICT\n        ")];
                    case 4:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    AddPlatformToPostgres1709052740378.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if ((0, database_common_1.isNotOneOfTheseEditions)([shared_1.NtEdition.COMMUNITY])) {
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform\" DROP CONSTRAINT \"fk_platform_user\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project\"\n            ADD \"type\" character varying NOT NULL DEFAULT 'STANDALONE'\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"platform\"\n        ")];
                    case 3:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return AddPlatformToPostgres1709052740378;
}());
exports.AddPlatformToPostgres1709052740378 = AddPlatformToPostgres1709052740378;
function migrateProjects(queryRunner) {
    return __awaiter(this, void 0, void 0, function () {
        var log, standaloneProjects, _i, standaloneProjects_1, project, ownerId, platformId;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    log = system_1.system.globalLogger();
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
                    return [4 /*yield*/, queryRunner.query("INSERT INTO \"platform\"\n            (\"id\", \"created\", \"updated\", \"ownerId\", \"name\", \"primaryColor\",\n            \"logoIconUrl\", \"fullLogoUrl\", \"favIconUrl\", \"filteredPieceNames\",\n            \"filteredPieceBehavior\", \"smtpHost\", \"smtpPort\", \"smtpUser\",\n            \"smtpPassword\", \"smtpSenderEmail\", \"smtpUseSSL\", \"privacyPolicyUrl\",\n            \"termsOfServiceUrl\", \"showPoweredBy\", \"cloudAuthEnabled\",\n            \"defaultLocale\", \"embeddingEnabled\", \"gitSyncEnabled\",\n            \"allowedAuthDomains\", \"enforceAllowedAuthDomains\", \"ssoEnabled\",\n            \"federatedAuthProviders\", \"emailAuthEnabled\", \"auditLogEnabled\",\n            \"showActivityLog\")\n            VALUES\n            ($1, current_timestamp, current_timestamp, $2, 'NeoTrix',\n            '#6e41e2', 'https://cdn.NeoTrix.com/brand/logo.svg',\n            'https://cdn.NeoTrix.com/brand/full-logo.png',\n            'https://cdn.NeoTrix.com/brand/favicon.ico', '{}',\n            'BLOCKED', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL,\n            'f', 't', 'en', 'f', 'f', '{}', 'f', 'f', '{}', 'f', 'f', 'f');", [platformId, ownerId])];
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
