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
exports.AddUserIdentity1735590074879 = void 0;
var shared_1 = require("@neotrix/shared");
var system_1 = require("../../../helper/system/system");
var log = system_1.system.globalLogger();
var AddUserIdentity1735590074879 = /** @class */ (function () {
    function AddUserIdentity1735590074879() {
        this.name = 'AddUserIdentity1735590074879';
    }
    AddUserIdentity1735590074879.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var otpTableExists, users, batchSize, userBatches, i, total, batchIndex, batchOfUsers, values, insertQuery, flattenedValues;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        log.info({
                            name: this.name,
                            message: 'Starting migration',
                        });
                        return [4 /*yield*/, queryRunner.hasTable('otp')];
                    case 1:
                        otpTableExists = _a.sent();
                        if (!otpTableExists) return [3 /*break*/, 6];
                        // Drop existing constraints and indexes
                        return [4 /*yield*/, queryRunner.query("\n                ALTER TABLE \"otp\" DROP CONSTRAINT \"fk_otp_user_id\"\n            ")];
                    case 2:
                        // Drop existing constraints and indexes
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n                DROP INDEX \"idx_otp_user_id_type\"\n            ")
                            // Clean and modify OTP table
                        ];
                    case 3:
                        _a.sent();
                        // Clean and modify OTP table
                        return [4 /*yield*/, queryRunner.query("\n                DELETE FROM \"otp\"\n            ")];
                    case 4:
                        // Clean and modify OTP table
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n                ALTER TABLE \"otp\"\n                    RENAME COLUMN \"userId\" TO \"identityId\"\n            ")];
                    case 5:
                        _a.sent();
                        _a.label = 6;
                    case 6: 
                    // Drop existing constraints and indexes
                    return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_user_platform_id_email\"\n        ")
                        // Create user_identity table
                    ];
                    case 7:
                        // Drop existing constraints and indexes
                        _a.sent();
                        // Create user_identity table
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"user_identity\" (\n                \"id\" character varying(21) NOT NULL,\n                \"created\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"updated\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"email\" character varying NOT NULL,\n                \"password\" character varying NOT NULL,\n                \"trackEvents\" boolean,\n                \"newsLetter\" boolean,\n                \"verified\" boolean NOT NULL DEFAULT false,\n                \"firstName\" character varying NOT NULL,\n                \"lastName\" character varying NOT NULL,\n                \"tokenVersion\" character varying,\n                \"provider\" character varying NOT NULL,\n                CONSTRAINT \"UQ_7ad44f9fcbfc95e0a8436bbb029\" UNIQUE (\"email\"),\n                CONSTRAINT \"PK_87b5856b206b5b77e6e2fa29508\" PRIMARY KEY (\"id\")\n            )\n        ")];
                    case 8:
                        // Create user_identity table
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_user_identity_email\" ON \"user_identity\" (\"email\")\n        ")
                            // Migrate user data to user_identity
                            // Get all users, ensuring only one row per email
                        ];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            SELECT DISTINCT ON (LOWER(TRIM(\"email\"))) \"id\", \"email\", \"password\", \"trackEvents\", \"newsLetter\", \"verified\", \"firstName\", \"lastName\", \"tokenVersion\", \"created\"\n            FROM \"user\"\n            ORDER BY LOWER(TRIM(\"email\")), \"id\"\n        ")];
                    case 10:
                        users = _a.sent();
                        batchSize = 1000;
                        userBatches = [];
                        for (i = 0; i < users.length; i += batchSize) {
                            userBatches.push(users.slice(i, i + batchSize));
                        }
                        log.info({
                            message: "Found ".concat(userBatches.length, " batches of users"),
                        });
                        total = 0;
                        batchIndex = 0;
                        _a.label = 11;
                    case 11:
                        if (!(batchIndex < userBatches.length)) return [3 /*break*/, 14];
                        batchOfUsers = userBatches[batchIndex];
                        values = batchOfUsers.map(function (user) { return [
                            (0, shared_1.ntId)(), user.email.trim().toLowerCase(), user.password, user.trackEvents, user.newsLetter,
                            user.verified, user.firstName, user.lastName, user.tokenVersion, 'EMAIL', user.created,
                        ]; });
                        insertQuery = "\n                INSERT INTO \"user_identity\" (\n                    \"id\", \"email\", \"password\", \"trackEvents\", \"newsLetter\", \n                    \"verified\", \"firstName\", \"lastName\", \"tokenVersion\", \"provider\", \"created\"\n                ) VALUES \n                ".concat(values.map(function (_, index) { return "($".concat(index * 11 + 1, ", $").concat(index * 11 + 2, ", $").concat(index * 11 + 3, ", $").concat(index * 11 + 4, ", $").concat(index * 11 + 5, ", $").concat(index * 11 + 6, ", $").concat(index * 11 + 7, ", $").concat(index * 11 + 8, ", $").concat(index * 11 + 9, ", $").concat(index * 11 + 10, ", $").concat(index * 11 + 11, ")"); }).join(', '), "\n            ");
                        flattenedValues = values.flat();
                        // Execute the batch insert
                        return [4 /*yield*/, queryRunner.query(insertQuery, flattenedValues)];
                    case 12:
                        // Execute the batch insert
                        _a.sent();
                        total += batchOfUsers.length;
                        log.info({
                            name: this.name,
                            message: "Processed ".concat(total, " users"),
                        });
                        _a.label = 13;
                    case 13:
                        batchIndex++;
                        return [3 /*break*/, 11];
                    case 14: return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"user\"\n            ADD \"identityId\" character varying\n        ")
                        // Update identityId in user table based on matching email addresses
                    ];
                    case 15:
                        _a.sent();
                        // Update identityId in user table based on matching email addresses
                        return [4 /*yield*/, queryRunner.query("\n            UPDATE \"user\" AS u\n            SET \"identityId\" = ui.id\n            FROM \"user_identity\" AS ui\n            WHERE LOWER(TRIM(u.email)) = LOWER(TRIM(ui.email))\n        ")
                            // Make identityId not null after linking
                        ];
                    case 16:
                        // Update identityId in user table based on matching email addresses
                        _a.sent();
                        // Make identityId not null after linking
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"user\"\n            ALTER COLUMN \"identityId\" SET NOT NULL\n        ")
                            // Drop columns from user table
                        ];
                    case 17:
                        // Make identityId not null after linking
                        _a.sent();
                        // Drop columns from user table
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"user\" DROP COLUMN \"email\"\n        ")];
                    case 18:
                        // Drop columns from user table
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"user\" DROP COLUMN \"firstName\"\n        ")];
                    case 19:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"user\" DROP COLUMN \"lastName\"\n        ")];
                    case 20:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"user\" DROP COLUMN \"password\"\n        ")];
                    case 21:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"user\" DROP COLUMN \"trackEvents\"\n        ")];
                    case 22:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"user\" DROP COLUMN \"newsLetter\"\n        ")];
                    case 23:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"user\" DROP COLUMN \"verified\"\n        ")];
                    case 24:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"user\" DROP COLUMN \"tokenVersion\"\n        ")
                            // Create new indexes
                        ];
                    case 25:
                        _a.sent();
                        // Create new indexes
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_user_platform_id_email\" ON \"user\" (\"platformId\", \"identityId\")\n        ")];
                    case 26:
                        // Create new indexes
                        _a.sent();
                        if (!otpTableExists) return [3 /*break*/, 28];
                        return [4 /*yield*/, queryRunner.query("\n                CREATE UNIQUE INDEX \"idx_otp_identity_id_type\" ON \"otp\" (\"identityId\", \"type\")\n            ")];
                    case 27:
                        _a.sent();
                        _a.label = 28;
                    case 28: 
                    // Add foreign key constraints
                    return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"user\"\n            ADD CONSTRAINT \"FK_dea97e26c765a4cdb575957a146\" FOREIGN KEY (\"identityId\") REFERENCES \"user_identity\"(\"id\") ON DELETE NO ACTION ON UPDATE NO ACTION\n        ")];
                    case 29:
                        // Add foreign key constraints
                        _a.sent();
                        if (!otpTableExists) return [3 /*break*/, 31];
                        return [4 /*yield*/, queryRunner.query("\n                ALTER TABLE \"otp\"\n                ADD CONSTRAINT \"fk_otp_identity_id\" FOREIGN KEY (\"identityId\") REFERENCES \"user_identity\"(\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            ")];
                    case 30:
                        _a.sent();
                        _a.label = 31;
                    case 31: return [2 /*return*/];
                }
            });
        });
    };
    AddUserIdentity1735590074879.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var otpTableExists;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        log.info({
                            name: this.name,
                            message: 'Starting down migration',
                        });
                        return [4 /*yield*/, queryRunner.hasTable('otp')];
                    case 1:
                        otpTableExists = _a.sent();
                        if (!otpTableExists) return [3 /*break*/, 3];
                        // Drop foreign key constraints
                        return [4 /*yield*/, queryRunner.query("\n                ALTER TABLE \"otp\" DROP CONSTRAINT \"fk_otp_identity_id\"\n            ")];
                    case 2:
                        // Drop foreign key constraints
                        _a.sent();
                        _a.label = 3;
                    case 3: return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"user\" DROP CONSTRAINT \"FK_dea97e26c765a4cdb575957a146\"\n        ")
                        // Drop indexes
                    ];
                    case 4:
                        _a.sent();
                        if (!otpTableExists) return [3 /*break*/, 6];
                        return [4 /*yield*/, queryRunner.query("\n                DROP INDEX \"idx_otp_identity_id_type\"\n            ")];
                    case 5:
                        _a.sent();
                        _a.label = 6;
                    case 6: return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_user_platform_id_email\"\n        ")
                        // Remove identity reference from user table
                    ];
                    case 7:
                        _a.sent();
                        // Remove identity reference from user table
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"user\" DROP COLUMN \"identityId\"\n        ")
                            // Restore user table columns
                        ];
                    case 8:
                        // Remove identity reference from user table
                        _a.sent();
                        // Restore user table columns
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"user\"\n            ADD \"tokenVersion\" character varying\n        ")];
                    case 9:
                        // Restore user table columns
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"user\"\n            ADD \"verified\" boolean NOT NULL\n        ")];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"user\"\n            ADD \"newsLetter\" boolean\n        ")];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"user\"\n            ADD \"trackEvents\" boolean\n        ")];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"user\"\n            ADD \"password\" character varying NOT NULL\n        ")];
                    case 13:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"user\"\n            ADD \"lastName\" character varying NOT NULL\n        ")];
                    case 14:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"user\"\n            ADD \"firstName\" character varying NOT NULL\n        ")];
                    case 15:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"user\"\n            ADD \"email\" character varying NOT NULL\n        ")
                            // Clean up user_identity table
                        ];
                    case 16:
                        _a.sent();
                        // Clean up user_identity table
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_user_identity_email\"\n        ")];
                    case 17:
                        // Clean up user_identity table
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"user_identity\"\n        ")
                            // Restore OTP table
                        ];
                    case 18:
                        _a.sent();
                        if (!otpTableExists) return [3 /*break*/, 22];
                        return [4 /*yield*/, queryRunner.query("\n                ALTER TABLE \"otp\"\n                    RENAME COLUMN \"identityId\" TO \"userId\"\n            ")];
                    case 19:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n                CREATE UNIQUE INDEX \"idx_otp_user_id_type\" ON \"otp\" (\"type\", \"userId\")\n            ")];
                    case 20:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n                ALTER TABLE \"otp\"\n                ADD CONSTRAINT \"fk_otp_user_id\" FOREIGN KEY (\"userId\") REFERENCES \"user\"(\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            ")];
                    case 21:
                        _a.sent();
                        _a.label = 22;
                    case 22: return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_user_platform_id_email\" ON \"user\" (\"email\", \"platformId\")\n        ")];
                    case 23:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return AddUserIdentity1735590074879;
}());
exports.AddUserIdentity1735590074879 = AddUserIdentity1735590074879;
