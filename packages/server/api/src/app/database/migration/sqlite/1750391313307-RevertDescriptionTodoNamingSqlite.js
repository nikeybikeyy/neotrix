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
exports.RevertDescriptionTodoNamingSqlite1750391313307 = void 0;
var RevertDescriptionTodoNamingSqlite1750391313307 = /** @class */ (function () {
    function RevertDescriptionTodoNamingSqlite1750391313307() {
        this.name = 'RevertDescriptionTodoNamingSqlite1750391313307';
    }
    RevertDescriptionTodoNamingSqlite1750391313307.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_todo_project_id\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_todo_flow_id\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_todo_platform_id\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_todo_agent_id\"\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_todo\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"title\" varchar NOT NULL,\n                \"description\" varchar,\n                \"status\" text NOT NULL,\n                \"statusOptions\" text NOT NULL,\n                \"assigneeId\" varchar(21),\n                \"platformId\" varchar(21) NOT NULL,\n                \"projectId\" varchar(21) NOT NULL,\n                \"flowId\" varchar(21),\n                \"runId\" varchar(21),\n                \"resolveUrl\" varchar,\n                \"environment\" varchar NOT NULL,\n                \"agentId\" varchar(21),\n                \"createdByUserId\" varchar(21),\n                \"locked\" boolean NOT NULL DEFAULT (0),\n                CONSTRAINT \"fk_todo_platform_id\" FOREIGN KEY (\"platformId\") REFERENCES \"platform\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                CONSTRAINT \"FK_c79681af2867d6f762d94b885a9\" FOREIGN KEY (\"createdByUserId\") REFERENCES \"user\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                CONSTRAINT \"FK_e536f48cd7c23bce4e3958de2d6\" FOREIGN KEY (\"agentId\") REFERENCES \"agent\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                CONSTRAINT \"fk_todo_project_id\" FOREIGN KEY (\"projectId\") REFERENCES \"project\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                CONSTRAINT \"fk_todo_flow_id\" FOREIGN KEY (\"flowId\") REFERENCES \"flow\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                CONSTRAINT \"fk_todo_run_id\" FOREIGN KEY (\"runId\") REFERENCES \"flow_run\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                CONSTRAINT \"fk_todo_assignee_id\" FOREIGN KEY (\"assigneeId\") REFERENCES \"user\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_todo\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"title\",\n                    \"description\",\n                    \"status\",\n                    \"statusOptions\",\n                    \"assigneeId\",\n                    \"platformId\",\n                    \"projectId\",\n                    \"flowId\",\n                    \"runId\",\n                    \"resolveUrl\",\n                    \"environment\",\n                    \"agentId\",\n                    \"createdByUserId\",\n                    \"locked\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"title\",\n                \"content\",\n                \"status\",\n                \"statusOptions\",\n                \"assigneeId\",\n                \"platformId\",\n                \"projectId\",\n                \"flowId\",\n                \"runId\",\n                \"resolveUrl\",\n                \"environment\",\n                \"agentId\",\n                \"createdByUserId\",\n                \"locked\"\n            FROM \"todo\"\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"todo\"\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_todo\"\n                RENAME TO \"todo\"\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_todo_project_id\" ON \"todo\" (\"projectId\")\n        ")];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_todo_flow_id\" ON \"todo\" (\"flowId\")\n        ")];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_todo_platform_id\" ON \"todo\" (\"platformId\")\n        ")];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_todo_agent_id\" ON \"todo\" (\"agentId\")\n        ")];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE IF EXISTS \"issue\"\n        ")];
                    case 13:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    RevertDescriptionTodoNamingSqlite1750391313307.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_todo_agent_id\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_todo_platform_id\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_todo_flow_id\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_todo_project_id\"\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"todo\"\n                RENAME TO \"temporary_todo\"\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"todo\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"title\" varchar NOT NULL,\n                \"content\" varchar,\n                \"status\" text NOT NULL,\n                \"statusOptions\" text NOT NULL,\n                \"assigneeId\" varchar(21),\n                \"platformId\" varchar(21) NOT NULL,\n                \"projectId\" varchar(21) NOT NULL,\n                \"flowId\" varchar(21),\n                \"runId\" varchar(21),\n                \"resolveUrl\" varchar,\n                \"environment\" varchar NOT NULL,\n                \"agentId\" varchar(21),\n                \"createdByUserId\" varchar(21),\n                \"locked\" boolean NOT NULL DEFAULT (0),\n                CONSTRAINT \"fk_todo_platform_id\" FOREIGN KEY (\"platformId\") REFERENCES \"platform\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                CONSTRAINT \"FK_c79681af2867d6f762d94b885a9\" FOREIGN KEY (\"createdByUserId\") REFERENCES \"user\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                CONSTRAINT \"FK_e536f48cd7c23bce4e3958de2d6\" FOREIGN KEY (\"agentId\") REFERENCES \"agent\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                CONSTRAINT \"fk_todo_project_id\" FOREIGN KEY (\"projectId\") REFERENCES \"project\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                CONSTRAINT \"fk_todo_flow_id\" FOREIGN KEY (\"flowId\") REFERENCES \"flow\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                CONSTRAINT \"fk_todo_run_id\" FOREIGN KEY (\"runId\") REFERENCES \"flow_run\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                CONSTRAINT \"fk_todo_assignee_id\" FOREIGN KEY (\"assigneeId\") REFERENCES \"user\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"todo\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"title\",\n                    \"content\",\n                    \"status\",\n                    \"statusOptions\",\n                    \"assigneeId\",\n                    \"platformId\",\n                    \"projectId\",\n                    \"flowId\",\n                    \"runId\",\n                    \"resolveUrl\",\n                    \"environment\",\n                    \"agentId\",\n                    \"createdByUserId\",\n                    \"locked\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"title\",\n                \"description\",\n                \"status\",\n                \"statusOptions\",\n                \"assigneeId\",\n                \"platformId\",\n                \"projectId\",\n                \"flowId\",\n                \"runId\",\n                \"resolveUrl\",\n                \"environment\",\n                \"agentId\",\n                \"createdByUserId\",\n                \"locked\"\n            FROM \"temporary_todo\"\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_todo\"\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_todo_agent_id\" ON \"todo\" (\"agentId\")\n        ")];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_todo_platform_id\" ON \"todo\" (\"platformId\")\n        ")];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_todo_flow_id\" ON \"todo\" (\"flowId\")\n        ")];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_todo_project_id\" ON \"todo\" (\"projectId\")\n        ")];
                    case 12:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return RevertDescriptionTodoNamingSqlite1750391313307;
}());
exports.RevertDescriptionTodoNamingSqlite1750391313307 = RevertDescriptionTodoNamingSqlite1750391313307;
