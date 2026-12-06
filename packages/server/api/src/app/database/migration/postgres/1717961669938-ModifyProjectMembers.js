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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ModifyProjectMembers1717961669938 = void 0;
var shared_1 = require("@neotrix/shared");
var dayjs_1 = __importDefault(require("dayjs"));
var database_common_1 = require("../../database-common");
var ModifyProjectMembers1717961669938 = /** @class */ (function () {
    function ModifyProjectMembers1717961669938() {
        this.name = 'ModifyProjectMembers1717961669938';
    }
    ModifyProjectMembers1717961669938.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var projectMembers, _i, projectMembers_1, projectMember, user;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if ((0, database_common_1.isNotOneOfTheseEditions)([shared_1.NtEdition.CLOUD, shared_1.NtEdition.ENTERPRISE])) {
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, queryRunner.query('SELECT * FROM project_member WHERE status = \'ACTIVE\'')];
                    case 1:
                        projectMembers = _a.sent();
                        return [4 /*yield*/, queryRunner.query('TRUNCATE TABLE project_member CASCADE')];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_project_member_project_id_email_platform_id\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_member\" DROP COLUMN \"status\"\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_member\" DROP COLUMN \"email\"\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_member\"\n            ADD \"userId\" character varying(21) NOT NULL\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_member\" DROP COLUMN \"platformId\"\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_member\"\n            ADD \"platformId\" character varying(21) NOT NULL\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_project_member_project_id_user_id_platform_id\" ON \"project_member\" (\"projectId\", \"userId\", \"platformId\")\n        ")];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_member\"\n            ADD CONSTRAINT \"fk_project_member_user_id\" FOREIGN KEY (\"userId\") REFERENCES \"user\"(\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n        ")];
                    case 10:
                        _a.sent();
                        _i = 0, projectMembers_1 = projectMembers;
                        _a.label = 11;
                    case 11:
                        if (!(_i < projectMembers_1.length)) return [3 /*break*/, 15];
                        projectMember = projectMembers_1[_i];
                        if (projectMember.role === 'EXTERNAL_CUSTOMER') {
                            projectMember.role = 'OPERATOR';
                        }
                        return [4 /*yield*/, queryRunner.query("SELECT * FROM \"user\" WHERE email = '".concat(projectMember.email, "' AND \"platformId\" = '").concat(projectMember.platformId, "'"))];
                    case 12:
                        user = _a.sent();
                        if (user.length === 0) {
                            // Skip if user not found
                            return [3 /*break*/, 14];
                        }
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"project_member\" (\"id\", \"created\", \"updated\", \"projectId\", \"platformId\", \"userId\", \"role\")\n            VALUES ('".concat(projectMember.id, "','").concat((0, dayjs_1.default)(projectMember.created).toISOString(), "', '").concat((0, dayjs_1.default)(projectMember.updated).toISOString(), "', '").concat(projectMember.projectId, "', '").concat(projectMember.platformId, "', '").concat(user[0].id, "', '").concat(projectMember.role, "')\n        "))];
                    case 13:
                        _a.sent();
                        _a.label = 14;
                    case 14:
                        _i++;
                        return [3 /*break*/, 11];
                    case 15: return [2 /*return*/];
                }
            });
        });
    };
    ModifyProjectMembers1717961669938.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var projectMembers, _i, projectMembers_2, projectMember, user;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if ((0, database_common_1.isNotOneOfTheseEditions)([shared_1.NtEdition.CLOUD, shared_1.NtEdition.ENTERPRISE])) {
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, queryRunner.query('SELECT * FROM project_member')];
                    case 1:
                        projectMembers = _a.sent();
                        return [4 /*yield*/, queryRunner.query('TRUNCATE TABLE project_member CASCADE')];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_member\" DROP CONSTRAINT \"fk_project_member_user_id\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_project_member_project_id_user_id_platform_id\"\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_member\" DROP COLUMN \"platformId\"\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_member\"\n            ADD \"platformId\" character varying\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_member\" DROP COLUMN \"userId\"\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_member\"\n            ADD \"email\" character varying NOT NULL\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_member\"\n            ADD \"status\" character varying NOT NULL\n        ")];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_project_member_project_id_email_platform_id\" ON \"project_member\" (\"projectId\", \"email\", \"platformId\")\n        ")];
                    case 10:
                        _a.sent();
                        _i = 0, projectMembers_2 = projectMembers;
                        _a.label = 11;
                    case 11:
                        if (!(_i < projectMembers_2.length)) return [3 /*break*/, 15];
                        projectMember = projectMembers_2[_i];
                        return [4 /*yield*/, queryRunner.query("SELECT * FROM \"user\" WHERE id = '".concat(projectMember.userId, "'"))];
                    case 12:
                        user = _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"project_member\" (\"id\", \"created\", \"updated\", \"projectId\", \"platformId\", \"email\", \"status\", \"role\")\n            VALUES ('".concat(projectMember.id, "','").concat((0, dayjs_1.default)(projectMember.created).toISOString(), "', '").concat((0, dayjs_1.default)(projectMember.updated).toISOString(), "', '").concat(projectMember.projectId, "', '").concat(projectMember.platformId, "', '").concat(user.email, "', '").concat(projectMember.status, "', '").concat(projectMember.role, "')\n        "))];
                    case 13:
                        _a.sent();
                        _a.label = 14;
                    case 14:
                        _i++;
                        return [3 /*break*/, 11];
                    case 15: return [2 /*return*/];
                }
            });
        });
    };
    return ModifyProjectMembers1717961669938;
}());
exports.ModifyProjectMembers1717961669938 = ModifyProjectMembers1717961669938;
