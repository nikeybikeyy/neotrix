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
exports.AddProjectTypeSqlite1763896147042 = void 0;
var shared_1 = require("@neotrix/shared");
var ProjectType;
(function (ProjectType) {
    ProjectType["TEAM"] = "TEAM";
    ProjectType["PERSONAL"] = "PERSONAL";
})(ProjectType || (ProjectType = {}));
var ColorName;
(function (ColorName) {
    ColorName["RED"] = "RED";
    ColorName["BLUE"] = "BLUE";
    ColorName["YELLOW"] = "YELLOW";
    ColorName["PURPLE"] = "PURPLE";
    ColorName["GREEN"] = "GREEN";
    ColorName["PINK"] = "PINK";
    ColorName["VIOLET"] = "VIOLET";
    ColorName["ORANGE"] = "ORANGE";
    ColorName["DARK_GREEN"] = "DARK_GREEN";
    ColorName["CYAN"] = "CYAN";
    ColorName["LAVENDER"] = "LAVENDER";
    ColorName["DEEP_ORANGE"] = "DEEP_ORANGE";
})(ColorName || (ColorName = {}));
var COLORS = Object.values(ColorName);
var AddProjectTypeSqlite1763896147042 = /** @class */ (function () {
    function AddProjectTypeSqlite1763896147042() {
        this.name = 'AddProjectTypeSqlite1763896147042';
    }
    AddProjectTypeSqlite1763896147042.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var users, excludedUsers, rows, values, params, paramIndex, _i, users_1, user, randomColor, id, created, updated, ownerId, displayName, type, platformId, icon, releasesEnabled;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_project_owner_id\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_project_platform_id_external_id\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_project\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"ownerId\" varchar(21) NOT NULL,\n                \"displayName\" varchar NOT NULL,\n                \"platformId\" varchar(21) NOT NULL,\n                \"externalId\" varchar,\n                \"deleted\" datetime,\n                \"releasesEnabled\" boolean NOT NULL DEFAULT (0),\n                \"metadata\" text,\n                \"maxConcurrentJobs\" integer,\n                \"icon\" text NOT NULL,\n                \"type\" varchar NOT NULL,\n                CONSTRAINT \"fk_project_platform_id\" FOREIGN KEY (\"platformId\") REFERENCES \"platform\" (\"id\") ON DELETE RESTRICT ON UPDATE RESTRICT,\n                CONSTRAINT \"fk_project_owner_id\" FOREIGN KEY (\"ownerId\") REFERENCES \"user\" (\"id\") ON DELETE NO ACTION ON UPDATE NO ACTION\n            )\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_project\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"ownerId\",\n                    \"displayName\",\n                    \"platformId\",\n                    \"externalId\",\n                    \"deleted\",\n                    \"releasesEnabled\",\n                    \"metadata\",\n                    \"maxConcurrentJobs\",\n                    \"icon\",\n                    \"type\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"ownerId\",\n                \"displayName\",\n                \"platformId\",\n                \"externalId\",\n                \"deleted\",\n                \"releasesEnabled\",\n                \"metadata\",\n                \"maxConcurrentJobs\",\n                \"icon\",\n                '".concat(ProjectType.TEAM, "'\n            FROM \"project\"\n        "))];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"project\"\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_project\"\n                RENAME TO \"project\"\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_project_owner_id\" ON \"project\" (\"ownerId\")\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_project_platform_id_external_id\" ON \"project\" (\"platformId\", \"externalId\")\n            WHERE \"deleted\" IS NULL\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            SELECT u.\"id\", u.\"platformId\", ui.\"firstName\" \n            FROM \"user\" u\n            INNER JOIN \"user_identity\" ui ON u.\"identityId\" = ui.\"id\"\n        ")];
                    case 9:
                        users = _a.sent();
                        excludedUsers = [];
                        return [4 /*yield*/, queryRunner.query('SELECT "ownerId" FROM "project"')];
                    case 10:
                        rows = _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n                UPDATE \"project\"\n                SET \"type\" = '".concat(ProjectType.PERSONAL, "'\n            "))];
                    case 11:
                        _a.sent();
                        excludedUsers = rows.map(function (row) { return row.ownerId; });
                        if (!(users.length > 0)) return [3 /*break*/, 13];
                        values = [];
                        params = [];
                        paramIndex = 1;
                        for (_i = 0, users_1 = users; _i < users_1.length; _i++) {
                            user = users_1[_i];
                            if (excludedUsers.includes(user.id)) {
                                continue;
                            }
                            randomColor = COLORS[Math.floor(Math.random() * COLORS.length)];
                            id = (0, shared_1.ntId)();
                            created = new Date().toISOString();
                            updated = new Date().toISOString();
                            ownerId = user.id;
                            displayName = user.firstName + '\'s Project';
                            type = ProjectType.PERSONAL;
                            platformId = user.platformId;
                            icon = JSON.stringify({ color: randomColor });
                            releasesEnabled = false;
                            values.push("($".concat(paramIndex, ", $").concat(paramIndex + 1, ", $").concat(paramIndex + 2, ", $").concat(paramIndex + 3, ", $").concat(paramIndex + 4, ", $").concat(paramIndex + 5, ", $").concat(paramIndex + 6, ", $").concat(paramIndex + 7, ", $").concat(paramIndex + 8, ")"));
                            params.push(id, created, updated, ownerId, displayName, type, platformId, icon, releasesEnabled);
                            paramIndex += 9;
                        }
                        if (!(values.length > 0)) return [3 /*break*/, 13];
                        return [4 /*yield*/, queryRunner.query("INSERT INTO \"project\" (\"id\", \"created\", \"updated\", \"ownerId\", \"displayName\", \"type\", \"platformId\", \"icon\", \"releasesEnabled\") \n                    VALUES ".concat(values.join(', ')), params)];
                    case 12:
                        _a.sent();
                        _a.label = 13;
                    case 13: return [2 /*return*/];
                }
            });
        });
    };
    AddProjectTypeSqlite1763896147042.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            DELETE FROM \"project\" WHERE \"type\" = '".concat(ProjectType.PERSONAL, "'\n        "))];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_project_platform_id_external_id\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_project_owner_id\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"project\"\n                RENAME TO \"temporary_project\"\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"project\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"ownerId\" varchar(21) NOT NULL,\n                \"displayName\" varchar NOT NULL,\n                \"platformId\" varchar(21) NOT NULL,\n                \"externalId\" varchar,\n                \"deleted\" datetime,\n                \"releasesEnabled\" boolean NOT NULL DEFAULT (0),\n                \"metadata\" text,\n                \"maxConcurrentJobs\" integer,\n                \"icon\" text NOT NULL,\n                CONSTRAINT \"fk_project_platform_id\" FOREIGN KEY (\"platformId\") REFERENCES \"platform\" (\"id\") ON DELETE RESTRICT ON UPDATE RESTRICT,\n                CONSTRAINT \"fk_project_owner_id\" FOREIGN KEY (\"ownerId\") REFERENCES \"user\" (\"id\") ON DELETE NO ACTION ON UPDATE NO ACTION\n            )\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"project\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"ownerId\",\n                    \"displayName\",\n                    \"platformId\",\n                    \"externalId\",\n                    \"deleted\",\n                    \"releasesEnabled\",\n                    \"metadata\",\n                    \"maxConcurrentJobs\",\n                    \"icon\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"ownerId\",\n                \"displayName\",\n                \"platformId\",\n                \"externalId\",\n                \"deleted\",\n                \"releasesEnabled\",\n                \"metadata\",\n                \"maxConcurrentJobs\",\n                \"icon\"\n            FROM \"temporary_project\"\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_project\"\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_project_platform_id_external_id\" ON \"project\" (\"platformId\", \"externalId\")\n            WHERE \"deleted\" IS NULL\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_project_owner_id\" ON \"project\" (\"ownerId\")\n        ")];
                    case 9:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return AddProjectTypeSqlite1763896147042;
}());
exports.AddProjectTypeSqlite1763896147042 = AddProjectTypeSqlite1763896147042;
