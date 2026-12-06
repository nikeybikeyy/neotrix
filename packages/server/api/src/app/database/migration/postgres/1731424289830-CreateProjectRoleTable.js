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
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateProjectRoleTable1731424289830 = void 0;
var shared_1 = require("@neotrix/shared");
var system_1 = require("../../../helper/system/system");
var ProjectMemberRole;
(function (ProjectMemberRole) {
    ProjectMemberRole["ADMIN"] = "ADMIN";
    ProjectMemberRole["EDITOR"] = "EDITOR";
    ProjectMemberRole["OPERATOR"] = "OPERATOR";
    ProjectMemberRole["VIEWER"] = "VIEWER";
})(ProjectMemberRole || (ProjectMemberRole = {}));
var Permission;
(function (Permission) {
    Permission["READ_APP_CONNECTION"] = "READ_APP_CONNECTION";
    Permission["WRITE_APP_CONNECTION"] = "WRITE_APP_CONNECTION";
    Permission["READ_FLOW"] = "READ_FLOW";
    Permission["WRITE_FLOW"] = "WRITE_FLOW";
    Permission["UPDATE_FLOW_STATUS"] = "UPDATE_FLOW_STATUS";
    Permission["WRITE_INVITATION"] = "WRITE_INVITATION";
    Permission["READ_INVITATION"] = "READ_INVITATION";
    Permission["READ_PROJECT_MEMBER"] = "READ_PROJECT_MEMBER";
    Permission["WRITE_PROJECT_MEMBER"] = "WRITE_PROJECT_MEMBER";
    Permission["WRITE_GIT_REPO"] = "WRITE_GIT_REPO";
    Permission["READ_GIT_REPO"] = "READ_GIT_REPO";
    Permission["READ_RUN"] = "READ_RUN";
    Permission["WRITE_RUN"] = "WRITE_RUN";
    Permission["READ_ISSUES"] = "READ_ISSUES";
    Permission["WRITE_ISSUES"] = "WRITE_ISSUES";
    Permission["READ_FOLDER"] = "READ_FOLDER";
    Permission["WRITE_FOLDER"] = "WRITE_FOLDER";
    Permission["WRITE_ALERT"] = "WRITE_ALERT";
    Permission["READ_ALERT"] = "READ_ALERT";
    Permission["WRITE_PROJECT"] = "WRITE_PROJECT";
})(Permission || (Permission = {}));
var rolePermissions = (_a = {},
    _a[ProjectMemberRole.ADMIN] = [
        Permission.READ_APP_CONNECTION,
        Permission.WRITE_APP_CONNECTION,
        Permission.READ_FLOW,
        Permission.WRITE_FLOW,
        Permission.UPDATE_FLOW_STATUS,
        Permission.READ_PROJECT_MEMBER,
        Permission.WRITE_PROJECT_MEMBER,
        Permission.WRITE_INVITATION,
        Permission.READ_INVITATION,
        Permission.WRITE_GIT_REPO,
        Permission.READ_GIT_REPO,
        Permission.READ_RUN,
        Permission.WRITE_RUN,
        Permission.READ_ISSUES,
        Permission.WRITE_ISSUES,
        Permission.WRITE_ALERT,
        Permission.READ_ALERT,
        Permission.WRITE_PROJECT,
    ],
    _a[ProjectMemberRole.EDITOR] = [
        Permission.READ_APP_CONNECTION,
        Permission.WRITE_APP_CONNECTION,
        Permission.READ_FLOW,
        Permission.WRITE_FLOW,
        Permission.UPDATE_FLOW_STATUS,
        Permission.READ_PROJECT_MEMBER,
        Permission.READ_INVITATION,
        Permission.WRITE_GIT_REPO,
        Permission.READ_GIT_REPO,
        Permission.READ_RUN,
        Permission.WRITE_RUN,
        Permission.READ_ISSUES,
        Permission.WRITE_ISSUES,
    ],
    _a[ProjectMemberRole.OPERATOR] = [
        Permission.READ_APP_CONNECTION,
        Permission.WRITE_APP_CONNECTION,
        Permission.READ_FLOW,
        Permission.UPDATE_FLOW_STATUS,
        Permission.READ_PROJECT_MEMBER,
        Permission.READ_INVITATION,
        Permission.READ_GIT_REPO,
        Permission.READ_RUN,
        Permission.WRITE_RUN,
        Permission.READ_ISSUES,
    ],
    _a[ProjectMemberRole.VIEWER] = [
        Permission.READ_APP_CONNECTION,
        Permission.READ_FLOW,
        Permission.READ_PROJECT_MEMBER,
        Permission.READ_INVITATION,
        Permission.READ_ISSUES,
    ],
    _a);
var log = system_1.system.globalLogger();
var CreateProjectRoleTable1731424289830 = /** @class */ (function () {
    function CreateProjectRoleTable1731424289830() {
        this.name = 'CreateProjectRoleTable1731424289830';
    }
    CreateProjectRoleTable1731424289830.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var projectMemberExists, projectMembers, _i, projectMembers_1, projectMember, projectRoleIdResult, projectRoleId, userInvitations, _a, userInvitations_1, userInvitation, projectRoleIdResult, projectRoleId;
            var _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        log.info({
                            name: this.name,
                        }, 'Creating project role table');
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"project_role\" (\n                \"id\" character varying(21) NOT NULL,\n                \"created\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"updated\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"name\" character varying NOT NULL,\n                \"permissions\" character varying array NOT NULL,\n                \"platformId\" character varying,\n                \"type\" character varying NOT NULL,\n                CONSTRAINT \"PK_3c677495ab48997b2dc02048289\" PRIMARY KEY (\"id\")\n            )\n        ")];
                    case 1:
                        _d.sent();
                        return [4 /*yield*/, queryRunner.query('INSERT INTO "project_role" ("id", "name", "permissions", "platformId", "type") VALUES ($1, $2, $3, $4, $5)', ['aJVBSSJ3YqZ7r1laFjM0a', ProjectMemberRole.VIEWER, rolePermissions[ProjectMemberRole.VIEWER], null, shared_1.RoleType.DEFAULT])];
                    case 2:
                        _d.sent();
                        return [4 /*yield*/, queryRunner.query('INSERT INTO "project_role" ("id", "name", "permissions", "platformId", "type") VALUES ($1, $2, $3, $4, $5)', ['sjWe85TwaFYxyhn2AgOha', ProjectMemberRole.EDITOR, rolePermissions[ProjectMemberRole.EDITOR], null, shared_1.RoleType.DEFAULT])];
                    case 3:
                        _d.sent();
                        return [4 /*yield*/, queryRunner.query('INSERT INTO "project_role" ("id", "name", "permissions", "platformId", "type") VALUES ($1, $2, $3, $4, $5)', ['461ueYHzMykyk5dIL8HzQ', ProjectMemberRole.ADMIN, rolePermissions[ProjectMemberRole.ADMIN], null, shared_1.RoleType.DEFAULT])];
                    case 4:
                        _d.sent();
                        return [4 /*yield*/, queryRunner.query('INSERT INTO "project_role" ("id", "name", "permissions", "platformId", "type") VALUES ($1, $2, $3, $4, $5)', ['3Wl9IAw5aM0HLafHgMYkb', ProjectMemberRole.OPERATOR, rolePermissions[ProjectMemberRole.OPERATOR], null, shared_1.RoleType.DEFAULT])];
                    case 5:
                        _d.sent();
                        return [4 /*yield*/, queryRunner.hasTable('project_member')];
                    case 6:
                        projectMemberExists = _d.sent();
                        if (!projectMemberExists) return [3 /*break*/, 17];
                        return [4 /*yield*/, queryRunner.query("\n                ALTER TABLE \"project_member\" ADD COLUMN \"projectRoleId\" character varying\n        ")];
                    case 7:
                        _d.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_member\" \n            ADD CONSTRAINT \"fk_project_member_project_role_id\" \n            FOREIGN KEY (\"projectRoleId\") REFERENCES \"project_role\"(\"id\") ON DELETE CASCADE\n        ")];
                    case 8:
                        _d.sent();
                        return [4 /*yield*/, queryRunner.query("\n            SELECT id, role FROM project_member\n        ")];
                    case 9:
                        projectMembers = _d.sent();
                        _i = 0, projectMembers_1 = projectMembers;
                        _d.label = 10;
                    case 10:
                        if (!(_i < projectMembers_1.length)) return [3 /*break*/, 14];
                        projectMember = projectMembers_1[_i];
                        return [4 /*yield*/, queryRunner.query('SELECT id FROM project_role WHERE name = $1', [projectMember.role])];
                    case 11:
                        projectRoleIdResult = _d.sent();
                        projectRoleId = (_b = projectRoleIdResult[0]) === null || _b === void 0 ? void 0 : _b.id;
                        return [4 /*yield*/, queryRunner.query('UPDATE "project_member" SET "projectRoleId" = $1 WHERE id = $2', [projectRoleId, projectMember.id])];
                    case 12:
                        _d.sent();
                        _d.label = 13;
                    case 13:
                        _i++;
                        return [3 /*break*/, 10];
                    case 14: return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_member\" DROP COLUMN \"role\"\n        ")];
                    case 15:
                        _d.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_member\" ALTER COLUMN \"projectRoleId\" SET NOT NULL\n        ")];
                    case 16:
                        _d.sent();
                        _d.label = 17;
                    case 17: return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"user_invitation\" ADD COLUMN \"projectRoleId\" character varying\n        ")];
                    case 18:
                        _d.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"user_invitation\" \n            ADD CONSTRAINT \"fk_user_invitation_project_role_id\" \n            FOREIGN KEY (\"projectRoleId\") REFERENCES \"project_role\"(\"id\") ON DELETE CASCADE\n        ")];
                    case 19:
                        _d.sent();
                        return [4 /*yield*/, queryRunner.query("\n            SELECT id, \"projectRole\" FROM user_invitation where \"projectRole\" is not null\n        ")];
                    case 20:
                        userInvitations = _d.sent();
                        _a = 0, userInvitations_1 = userInvitations;
                        _d.label = 21;
                    case 21:
                        if (!(_a < userInvitations_1.length)) return [3 /*break*/, 25];
                        userInvitation = userInvitations_1[_a];
                        return [4 /*yield*/, queryRunner.query('SELECT id FROM project_role WHERE name = $1', [userInvitation.projectRole])];
                    case 22:
                        projectRoleIdResult = _d.sent();
                        projectRoleId = (_c = projectRoleIdResult[0]) === null || _c === void 0 ? void 0 : _c.id;
                        return [4 /*yield*/, queryRunner.query('UPDATE "user_invitation" SET "projectRoleId" = $1 WHERE id = $2', [projectRoleId, userInvitation.id])];
                    case 23:
                        _d.sent();
                        _d.label = 24;
                    case 24:
                        _a++;
                        return [3 /*break*/, 21];
                    case 25: return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"user_invitation\" DROP COLUMN \"projectRole\"\n        ")];
                    case 26:
                        _d.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    CreateProjectRoleTable1731424289830.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var userInvitations, _i, userInvitations_2, userInvitation, projectRoleNameResult, projectRoleName, projectMemberExists, projectMembers, _a, projectMembers_2, projectMember, projectRoleNameResult, projectRoleName;
            var _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        log.info({
                            name: this.name,
                        }, 'down');
                        // Re-add the "projectRole" column to "user_invitation"
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"user_invitation\" ADD COLUMN \"projectRole\" character varying\n        ")
                            // Restore "projectRole" values from "projectRoleId"
                        ];
                    case 1:
                        // Re-add the "projectRole" column to "user_invitation"
                        _d.sent();
                        return [4 /*yield*/, queryRunner.query("\n            SELECT id, \"projectRoleId\" FROM user_invitation\n        ")];
                    case 2:
                        userInvitations = _d.sent();
                        _i = 0, userInvitations_2 = userInvitations;
                        _d.label = 3;
                    case 3:
                        if (!(_i < userInvitations_2.length)) return [3 /*break*/, 7];
                        userInvitation = userInvitations_2[_i];
                        return [4 /*yield*/, queryRunner.query('SELECT name FROM project_role WHERE id = $1', [userInvitation.projectRoleId])];
                    case 4:
                        projectRoleNameResult = _d.sent();
                        projectRoleName = (_b = projectRoleNameResult[0]) === null || _b === void 0 ? void 0 : _b.name;
                        return [4 /*yield*/, queryRunner.query('UPDATE "user_invitation" SET "projectRole" = $1 WHERE id = $2', [projectRoleName, userInvitation.id])];
                    case 5:
                        _d.sent();
                        _d.label = 6;
                    case 6:
                        _i++;
                        return [3 /*break*/, 3];
                    case 7: 
                    // Drop the foreign key and column "projectRoleId" from "user_invitation"
                    return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"user_invitation\" DROP CONSTRAINT \"fk_user_invitation_project_role_id\"\n        ")];
                    case 8:
                        // Drop the foreign key and column "projectRoleId" from "user_invitation"
                        _d.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"user_invitation\" DROP COLUMN \"projectRoleId\"\n        ")];
                    case 9:
                        _d.sent();
                        return [4 /*yield*/, queryRunner.hasTable('project_member')];
                    case 10:
                        projectMemberExists = _d.sent();
                        if (!projectMemberExists) return [3 /*break*/, 20];
                        // Re-add the "role" column to "project_member"
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_member\" ADD COLUMN \"role\" character varying\n        ")
                            // Restore "role" values from "projectRoleId"
                        ];
                    case 11:
                        // Re-add the "role" column to "project_member"
                        _d.sent();
                        return [4 /*yield*/, queryRunner.query("\n            SELECT id, \"projectRoleId\" FROM project_member\n        ")];
                    case 12:
                        projectMembers = _d.sent();
                        _a = 0, projectMembers_2 = projectMembers;
                        _d.label = 13;
                    case 13:
                        if (!(_a < projectMembers_2.length)) return [3 /*break*/, 17];
                        projectMember = projectMembers_2[_a];
                        return [4 /*yield*/, queryRunner.query('SELECT name FROM project_role WHERE id = $1', [projectMember.projectRoleId])];
                    case 14:
                        projectRoleNameResult = _d.sent();
                        projectRoleName = (_c = projectRoleNameResult[0]) === null || _c === void 0 ? void 0 : _c.name;
                        return [4 /*yield*/, queryRunner.query('UPDATE "project_member" SET "role" = $1 WHERE id = $2', [projectRoleName, projectMember.id])];
                    case 15:
                        _d.sent();
                        _d.label = 16;
                    case 16:
                        _a++;
                        return [3 /*break*/, 13];
                    case 17: 
                    // Drop the foreign key and column "projectRoleId" from "project_member"
                    return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_member\" DROP CONSTRAINT \"fk_project_member_project_role_id\"\n        ")];
                    case 18:
                        // Drop the foreign key and column "projectRoleId" from "project_member"
                        _d.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project_member\" DROP COLUMN \"projectRoleId\"\n        ")];
                    case 19:
                        _d.sent();
                        _d.label = 20;
                    case 20: 
                    // Drop the "project_role" table
                    return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"project_role\"\n        ")];
                    case 21:
                        // Drop the "project_role" table
                        _d.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return CreateProjectRoleTable1731424289830;
}());
exports.CreateProjectRoleTable1731424289830 = CreateProjectRoleTable1731424289830;
