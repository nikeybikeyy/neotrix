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
exports.RenameProjectBillingToPlatformPLan1747819919988 = void 0;
var shared_1 = require("@neotrix/shared");
var system_1 = require("../../../helper/system/system");
var RenameProjectBillingToPlatformPLan1747819919988 = /** @class */ (function () {
    function RenameProjectBillingToPlatformPLan1747819919988() {
        this.name = 'RenameProjectBillingToPlatformPLan1747819919988';
    }
    RenameProjectBillingToPlatformPLan1747819919988.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var tableExists, edition, platforms, _i, platforms_1, platform;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.hasTable('platform_billing')];
                    case 1:
                        tableExists = _a.sent();
                        if (!tableExists) return [3 /*break*/, 14];
                        // Rename platform_billing to platform_plan
                        return [4 /*yield*/, queryRunner.query("\n                ALTER TABLE \"platform_billing\" RENAME TO \"platform_plan\"\n            ")
                            // Add missing columns to platform_plan
                        ];
                    case 2:
                        // Rename platform_billing to platform_plan
                        _a.sent();
                        // Add missing columns to platform_plan
                        return [4 /*yield*/, queryRunner.query("\n                ALTER TABLE \"platform_plan\" \n                ADD COLUMN IF NOT EXISTS \"environmentsEnabled\" boolean,\n                ADD COLUMN IF NOT EXISTS \"analyticsEnabled\" boolean,\n                ADD COLUMN IF NOT EXISTS \"showPoweredBy\" boolean,\n                ADD COLUMN IF NOT EXISTS \"auditLogEnabled\" boolean,\n                ADD COLUMN IF NOT EXISTS \"embeddingEnabled\" boolean,\n                ADD COLUMN IF NOT EXISTS \"managePiecesEnabled\" boolean,\n                ADD COLUMN IF NOT EXISTS \"manageTemplatesEnabled\" boolean,\n                ADD COLUMN IF NOT EXISTS \"customAppearanceEnabled\" boolean,\n                ADD COLUMN IF NOT EXISTS \"manageProjectsEnabled\" boolean,\n                ADD COLUMN IF NOT EXISTS \"projectRolesEnabled\" boolean,\n                ADD COLUMN IF NOT EXISTS \"customDomainsEnabled\" boolean,\n                ADD COLUMN IF NOT EXISTS \"globalConnectionsEnabled\" boolean,\n                ADD COLUMN IF NOT EXISTS \"customRolesEnabled\" boolean,\n                ADD COLUMN IF NOT EXISTS \"apiKeysEnabled\" boolean,\n                ADD COLUMN IF NOT EXISTS \"alertsEnabled\" boolean,\n                ADD COLUMN IF NOT EXISTS \"ssoEnabled\" boolean,\n                ADD COLUMN IF NOT EXISTS \"licenseKey\" character varying,\n                ADD COLUMN IF NOT EXISTS \"tablesEnabled\" boolean,\n                ADD COLUMN IF NOT EXISTS \"todosEnabled\" boolean\n            ")
                            // Rename the index
                        ];
                    case 3:
                        // Add missing columns to platform_plan
                        _a.sent();
                        // Rename the index
                        return [4 /*yield*/, queryRunner.query("\n                ALTER INDEX IF EXISTS \"idx_platform_billing_platform_id\" RENAME TO \"idx_platform_plan_platform_id\"\n            ")
                            // Rename the foreign key constraint if it exists
                        ];
                    case 4:
                        // Rename the index
                        _a.sent();
                        // Rename the foreign key constraint if it exists
                        return [4 /*yield*/, queryRunner.query("\n                ALTER TABLE \"platform_plan\" \n                RENAME CONSTRAINT \"fk_platform_billing_platform_id\" TO \"fk_platform_plan_platform_id\"\n            ")];
                    case 5:
                        // Rename the foreign key constraint if it exists
                        _a.sent();
                        edition = system_1.system.getEdition();
                        if (!(edition === shared_1.NtEdition.ENTERPRISE)) return [3 /*break*/, 10];
                        return [4 /*yield*/, queryRunner.query("\n                SELECT p.\"id\"\n                FROM \"platform\" p\n                LEFT JOIN \"platform_plan\" pp ON p.\"id\" = pp.\"platformId\"\n                WHERE pp.\"platformId\" IS NULL\n            ")];
                    case 6:
                        platforms = _a.sent();
                        system_1.system.globalLogger().info({
                            count: platforms.length,
                        }, 'Creating platform_plan entries for platforms that don\'t have one');
                        _i = 0, platforms_1 = platforms;
                        _a.label = 7;
                    case 7:
                        if (!(_i < platforms_1.length)) return [3 /*break*/, 10];
                        platform = platforms_1[_i];
                        return [4 /*yield*/, queryRunner.query("\n                    INSERT INTO \"platform_plan\" (\n                        \"id\",\n                        \"platformId\",\n                        \"includedTasks\",\n                        \"tasksLimit\",\n                        \"includedAiCredits\",\n                        \"aiCreditsLimit\",\n                        \"environmentsEnabled\",\n                        \"analyticsEnabled\",\n                        \"showPoweredBy\",\n                        \"auditLogEnabled\",\n                        \"embeddingEnabled\",\n                        \"managePiecesEnabled\",\n                        \"manageTemplatesEnabled\",\n                        \"customAppearanceEnabled\",\n                        \"manageProjectsEnabled\",\n                        \"projectRolesEnabled\",\n                        \"customDomainsEnabled\",\n                        \"globalConnectionsEnabled\",\n                        \"customRolesEnabled\",\n                        \"apiKeysEnabled\",\n                        \"alertsEnabled\",\n                        \"ssoEnabled\",\n                        \"tablesEnabled\",\n                        \"todosEnabled\"\n                    ) VALUES (\n                        $1,\n                        $2,\n                        0,\n                        null,\n                        0,\n                        null,\n                        false,\n                        false,\n                        false,\n                        false,\n                        false,\n                        false,\n                        false,\n                        false,\n                        false,\n                        false,\n                        false,\n                        false,\n                        false,\n                        false,\n                        false,\n                        false,\n                        true,\n                        true\n                    )\n                ", [(0, shared_1.ntId)(), platform.id])];
                    case 8:
                        _a.sent();
                        _a.label = 9;
                    case 9:
                        _i++;
                        return [3 /*break*/, 7];
                    case 10: 
                    // Copy values from platform table to platform_plan
                    return [4 /*yield*/, queryRunner.query("\n                UPDATE \"platform_plan\" pp\n                SET \"environmentsEnabled\" = p.\"environmentsEnabled\",\n                    \"analyticsEnabled\" = p.\"analyticsEnabled\",\n                    \"showPoweredBy\" = p.\"showPoweredBy\",\n                    \"auditLogEnabled\" = p.\"auditLogEnabled\",\n                    \"embeddingEnabled\" = p.\"embeddingEnabled\",\n                    \"managePiecesEnabled\" = p.\"managePiecesEnabled\",\n                    \"manageTemplatesEnabled\" = p.\"manageTemplatesEnabled\",\n                    \"customAppearanceEnabled\" = p.\"customAppearanceEnabled\",\n                    \"manageProjectsEnabled\" = p.\"manageProjectsEnabled\",\n                    \"projectRolesEnabled\" = p.\"projectRolesEnabled\",\n                    \"customDomainsEnabled\" = p.\"customDomainsEnabled\",\n                    \"apiKeysEnabled\" = p.\"apiKeysEnabled\",\n                    \"alertsEnabled\" = p.\"alertsEnabled\",\n                    \"ssoEnabled\" = p.\"ssoEnabled\",\n                    \"licenseKey\" = p.\"licenseKey\",\n                    \"globalConnectionsEnabled\" = p.\"globalConnectionsEnabled\",\n                    \"customRolesEnabled\" = p.\"customRolesEnabled\"\n                FROM \"platform\" p\n                WHERE pp.\"platformId\" = p.\"id\"\n            ")
                        // Update tablesEnabled and todosEnabled to true
                    ];
                    case 11:
                        // Copy values from platform table to platform_plan
                        _a.sent();
                        // Update tablesEnabled and todosEnabled to true
                        return [4 /*yield*/, queryRunner.query("\n                UPDATE \"platform_plan\" \n                SET \"tablesEnabled\" = true,\n                    \"todosEnabled\" = true\n            ")
                            // Set NOT NULL constraint after copying data
                        ];
                    case 12:
                        // Update tablesEnabled and todosEnabled to true
                        _a.sent();
                        // Set NOT NULL constraint after copying data
                        return [4 /*yield*/, queryRunner.query("\n                ALTER TABLE \"platform_plan\" \n                ALTER COLUMN \"environmentsEnabled\" SET NOT NULL,\n                ALTER COLUMN \"analyticsEnabled\" SET NOT NULL,\n                ALTER COLUMN \"showPoweredBy\" SET NOT NULL,\n                ALTER COLUMN \"auditLogEnabled\" SET NOT NULL,\n                ALTER COLUMN \"embeddingEnabled\" SET NOT NULL,\n                ALTER COLUMN \"managePiecesEnabled\" SET NOT NULL,\n                ALTER COLUMN \"manageTemplatesEnabled\" SET NOT NULL,\n                ALTER COLUMN \"customAppearanceEnabled\" SET NOT NULL,\n                ALTER COLUMN \"manageProjectsEnabled\" SET NOT NULL,\n                ALTER COLUMN \"projectRolesEnabled\" SET NOT NULL,\n                ALTER COLUMN \"customDomainsEnabled\" SET NOT NULL,\n                ALTER COLUMN \"globalConnectionsEnabled\" SET NOT NULL,\n                ALTER COLUMN \"customRolesEnabled\" SET NOT NULL,\n                ALTER COLUMN \"apiKeysEnabled\" SET NOT NULL,\n                ALTER COLUMN \"alertsEnabled\" SET NOT NULL,\n                ALTER COLUMN \"ssoEnabled\" SET NOT NULL,\n                ALTER COLUMN \"tablesEnabled\" SET NOT NULL,\n                ALTER COLUMN \"todosEnabled\" SET NOT NULL\n            ")];
                    case 13:
                        // Set NOT NULL constraint after copying data
                        _a.sent();
                        _a.label = 14;
                    case 14: return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform\" \n            DROP COLUMN \"showPoweredBy\",\n            DROP COLUMN \"embeddingEnabled\",\n            DROP COLUMN \"environmentsEnabled\",\n            DROP COLUMN \"ssoEnabled\",\n            DROP COLUMN \"auditLogEnabled\",\n            DROP COLUMN \"customDomainsEnabled\",\n            DROP COLUMN \"customAppearanceEnabled\",\n            DROP COLUMN \"manageProjectsEnabled\",\n            DROP COLUMN \"managePiecesEnabled\",\n            DROP COLUMN \"manageTemplatesEnabled\",\n            DROP COLUMN \"apiKeysEnabled\",\n            DROP COLUMN \"projectRolesEnabled\",\n            DROP COLUMN \"flowIssuesEnabled\",\n            DROP COLUMN \"alertsEnabled\",\n            DROP COLUMN \"analyticsEnabled\",\n            DROP COLUMN \"licenseKey\",\n            DROP COLUMN \"globalConnectionsEnabled\",\n            DROP COLUMN \"customRolesEnabled\"\n        ")];
                    case 15:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    RenameProjectBillingToPlatformPLan1747819919988.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var platformPlanExists;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: 
                    // Add columns back to platform table
                    return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform\" \n            ADD COLUMN IF NOT EXISTS \"showPoweredBy\" boolean,\n            ADD COLUMN IF NOT EXISTS \"embeddingEnabled\" boolean,\n            ADD COLUMN IF NOT EXISTS \"environmentsEnabled\" boolean,\n            ADD COLUMN IF NOT EXISTS \"ssoEnabled\" boolean,\n            ADD COLUMN IF NOT EXISTS \"auditLogEnabled\" boolean,\n            ADD COLUMN IF NOT EXISTS \"customDomainsEnabled\" boolean,\n            ADD COLUMN IF NOT EXISTS \"customAppearanceEnabled\" boolean,\n            ADD COLUMN IF NOT EXISTS \"manageProjectsEnabled\" boolean,\n            ADD COLUMN IF NOT EXISTS \"managePiecesEnabled\" boolean,\n            ADD COLUMN IF NOT EXISTS \"manageTemplatesEnabled\" boolean,\n            ADD COLUMN IF NOT EXISTS \"apiKeysEnabled\" boolean,\n            ADD COLUMN IF NOT EXISTS \"projectRolesEnabled\" boolean,\n            ADD COLUMN IF NOT EXISTS \"flowIssuesEnabled\" boolean,\n            ADD COLUMN IF NOT EXISTS \"alertsEnabled\" boolean,\n            ADD COLUMN IF NOT EXISTS \"analyticsEnabled\" boolean,\n            ADD COLUMN IF NOT EXISTS \"licenseKey\" character varying,\n            ADD COLUMN IF NOT EXISTS \"globalConnectionsEnabled\" boolean,\n            ADD COLUMN IF NOT EXISTS \"customRolesEnabled\" boolean\n        ")
                        // Copy data back from platform_plan to platform
                    ];
                    case 1:
                        // Add columns back to platform table
                        _a.sent();
                        // Copy data back from platform_plan to platform
                        return [4 /*yield*/, queryRunner.query("\n            UPDATE \"platform\" p\n            SET \"environmentsEnabled\" = pp.\"environmentsEnabled\",\n                \"analyticsEnabled\" = pp.\"analyticsEnabled\",\n                \"showPoweredBy\" = pp.\"showPoweredBy\",\n                \"auditLogEnabled\" = pp.\"auditLogEnabled\",\n                \"embeddingEnabled\" = pp.\"embeddingEnabled\",\n                \"managePiecesEnabled\" = pp.\"managePiecesEnabled\",\n                \"manageTemplatesEnabled\" = pp.\"manageTemplatesEnabled\",\n                \"customAppearanceEnabled\" = pp.\"customAppearanceEnabled\",\n                \"manageProjectsEnabled\" = pp.\"manageProjectsEnabled\",\n                \"projectRolesEnabled\" = pp.\"projectRolesEnabled\",\n                \"customDomainsEnabled\" = pp.\"customDomainsEnabled\",\n                \"apiKeysEnabled\" = pp.\"apiKeysEnabled\",\n                \"alertsEnabled\" = pp.\"alertsEnabled\",\n                \"ssoEnabled\" = pp.\"ssoEnabled\",\n                \"licenseKey\" = pp.\"licenseKey\",\n                \"globalConnectionsEnabled\" = pp.\"globalConnectionsEnabled\",\n                \"customRolesEnabled\" = pp.\"customRolesEnabled\",\n                \"flowIssuesEnabled\" = true\n            FROM \"platform_plan\" pp\n            WHERE p.\"id\" = pp.\"platformId\"\n        ")];
                    case 2:
                        // Copy data back from platform_plan to platform
                        _a.sent();
                        return [4 /*yield*/, queryRunner.hasTable('platform_plan')];
                    case 3:
                        platformPlanExists = _a.sent();
                        if (!platformPlanExists) return [3 /*break*/, 8];
                        // Drop newly added columns before renaming the table back
                        return [4 /*yield*/, queryRunner.query("\n                ALTER TABLE \"platform_plan\" \n                DROP COLUMN IF EXISTS \"environmentsEnabled\",\n                DROP COLUMN IF EXISTS \"analyticsEnabled\",\n                DROP COLUMN IF EXISTS \"showPoweredBy\",\n                DROP COLUMN IF EXISTS \"auditLogEnabled\",\n                DROP COLUMN IF EXISTS \"embeddingEnabled\",\n                DROP COLUMN IF EXISTS \"managePiecesEnabled\",\n                DROP COLUMN IF EXISTS \"manageTemplatesEnabled\",\n                DROP COLUMN IF EXISTS \"customAppearanceEnabled\",\n                DROP COLUMN IF EXISTS \"manageProjectsEnabled\",\n                DROP COLUMN IF EXISTS \"projectRolesEnabled\",\n                DROP COLUMN IF EXISTS \"customDomainsEnabled\",\n                DROP COLUMN IF EXISTS \"globalConnectionsEnabled\",\n                DROP COLUMN IF EXISTS \"customRolesEnabled\",\n                DROP COLUMN IF EXISTS \"apiKeysEnabled\",\n                DROP COLUMN IF EXISTS \"alertsEnabled\",\n                DROP COLUMN IF EXISTS \"ssoEnabled\",\n                DROP COLUMN IF EXISTS \"licenseKey\",\n                DROP COLUMN IF EXISTS \"tablesEnabled\",\n                DROP COLUMN IF EXISTS \"todosEnabled\"\n            ")
                            // Rename foreign key constraint back
                        ];
                    case 4:
                        // Drop newly added columns before renaming the table back
                        _a.sent();
                        // Rename foreign key constraint back
                        return [4 /*yield*/, queryRunner.query("\n                ALTER TABLE \"platform_plan\" \n                RENAME CONSTRAINT \"fk_platform_plan_platform_id\" TO \"fk_platform_billing_platform_id\"\n            ")
                            // Rename index back
                        ];
                    case 5:
                        // Rename foreign key constraint back
                        _a.sent();
                        // Rename index back
                        return [4 /*yield*/, queryRunner.query("\n                ALTER INDEX IF EXISTS \"idx_platform_plan_platform_id\" RENAME TO \"idx_platform_billing_platform_id\"\n            ")
                            // Rename table back to platform_billing
                        ];
                    case 6:
                        // Rename index back
                        _a.sent();
                        // Rename table back to platform_billing
                        return [4 /*yield*/, queryRunner.query("\n                ALTER TABLE \"platform_plan\" RENAME TO \"platform_billing\"\n            ")];
                    case 7:
                        // Rename table back to platform_billing
                        _a.sent();
                        _a.label = 8;
                    case 8: return [2 /*return*/];
                }
            });
        });
    };
    return RenameProjectBillingToPlatformPLan1747819919988;
}());
exports.RenameProjectBillingToPlatformPLan1747819919988 = RenameProjectBillingToPlatformPLan1747819919988;
