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
exports.AddUserEmailToReferral1709500213947 = void 0;
var shared_1 = require("@neotrix/shared");
var system_1 = require("../../../helper/system/system");
var database_common_1 = require("../../database-common");
var log = system_1.system.globalLogger();
var AddUserEmailToReferral1709500213947 = /** @class */ (function () {
    function AddUserEmailToReferral1709500213947() {
        this.name = 'AddUserEmailToReferral1709500213947';
    }
    AddUserEmailToReferral1709500213947.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if ((0, database_common_1.isNotOneOfTheseEditions)([shared_1.NtEdition.CLOUD, shared_1.NtEdition.ENTERPRISE])) {
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"referal\"\n            ADD \"referredUserEmail\" character varying(500)\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"referal\"\n            ADD \"referringUserEmail\" character varying(500)\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            UPDATE \"referal\"\n            SET \"referredUserEmail\" = \"user\".\"email\"\n            FROM \"user\"\n            WHERE \"referal\".\"referredUserId\" = \"user\".\"id\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            UPDATE \"referal\"\n            SET \"referringUserEmail\" = \"user\".\"email\"\n            FROM \"user\"\n            WHERE \"referal\".\"referringUserId\" = \"user\".\"id\"\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"referal\"\n            ALTER COLUMN \"referredUserEmail\" SET NOT NULL\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"referal\"\n            ALTER COLUMN \"referringUserEmail\" SET NOT NULL\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"referal\" DROP CONSTRAINT \"fk_referral_referred_user_id\"\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"referal\" DROP CONSTRAINT \"fk_referral_referring_user_id\"\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_referral_referring_user_id\"\n        ")];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"referal\"\n            ALTER COLUMN \"referredUserId\" DROP NOT NULL\n        ")];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"referal\"\n            ALTER COLUMN \"referringUserId\" DROP NOT NULL\n        ")];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_referral_referring_user_id\" ON \"referal\" (\"referredUserId\", \"referringUserId\")\n        ")];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"referal\"\n            ADD CONSTRAINT \"fk_referral_referred_user_id\" FOREIGN KEY (\"referredUserId\") REFERENCES \"user\"(\"id\")\n            ON DELETE SET NULL ON UPDATE NO ACTION\n        ")];
                    case 13:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"referal\"\n            ADD CONSTRAINT \"fk_referral_referring_user_id\" FOREIGN KEY (\"referringUserId\") REFERENCES \"user\"(\"id\")\n            ON DELETE SET NULL ON UPDATE NO ACTION\n        ")];
                    case 14:
                        _a.sent();
                        log.info({ name: this.name }, 'up');
                        return [2 /*return*/];
                }
            });
        });
    };
    AddUserEmailToReferral1709500213947.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if ((0, database_common_1.isNotOneOfTheseEditions)([shared_1.NtEdition.CLOUD, shared_1.NtEdition.ENTERPRISE])) {
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"referal\" DROP CONSTRAINT \"fk_referral_referring_user_id\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"referal\" DROP CONSTRAINT \"fk_referral_referred_user_id\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_referral_referring_user_id\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"referal\"\n            ALTER COLUMN \"referringUserId\"\n            SET NOT NULL\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"referal\"\n            ALTER COLUMN \"referredUserId\"\n            SET NOT NULL\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_referral_referring_user_id\" ON \"referal\" (\"referredUserId\", \"referringUserId\")\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"referal\" DROP COLUMN \"referringUserEmail\"\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"referal\" DROP COLUMN \"referredUserEmail\"\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"referal\"\n            ADD CONSTRAINT \"fk_referral_referring_user_id\" FOREIGN KEY (\"referringUserId\") REFERENCES \"user\"(\"id\")\n            ON DELETE CASCADE ON UPDATE NO ACTION\n        ")];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"referal\"\n            ADD CONSTRAINT \"fk_referral_referred_user_id\" FOREIGN KEY (\"referredUserId\") REFERENCES \"user\"(\"id\")\n            ON DELETE CASCADE ON UPDATE NO ACTION\n        ")];
                    case 10:
                        _a.sent();
                        log.info({ name: this.name }, 'down');
                        return [2 /*return*/];
                }
            });
        });
    };
    return AddUserEmailToReferral1709500213947;
}());
exports.AddUserEmailToReferral1709500213947 = AddUserEmailToReferral1709500213947;
