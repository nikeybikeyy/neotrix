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
exports.DeleteHandshakeFromTriggerSourceSqlite1758108281602 = void 0;
var DeleteHandshakeFromTriggerSourceSqlite1758108281602 = /** @class */ (function () {
    function DeleteHandshakeFromTriggerSourceSqlite1758108281602() {
        this.name = 'DeleteHandshakeFromTriggerSourceSqlite1758108281602';
    }
    DeleteHandshakeFromTriggerSourceSqlite1758108281602.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_trigger_project_id\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_trigger_flow_id\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_trigger_project_id_flow_id_simulate\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_trigger_flow_id_simulate\"\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_trigger_source\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"deleted\" datetime,\n                \"flowId\" varchar NOT NULL,\n                \"flowVersionId\" varchar NOT NULL,\n                \"projectId\" varchar NOT NULL,\n                \"type\" varchar NOT NULL,\n                \"schedule\" text,\n                \"pieceName\" varchar NOT NULL,\n                \"pieceVersion\" varchar NOT NULL,\n                \"simulate\" boolean NOT NULL,\n                \"triggerName\" varchar NOT NULL,\n                CONSTRAINT \"FK_3d3024c914f2fbf4f9e25029816\" FOREIGN KEY (\"flowId\") REFERENCES \"flow\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                CONSTRAINT \"FK_5f28d74a4fdaf3fc91e6a0e7450\" FOREIGN KEY (\"projectId\") REFERENCES \"project\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_trigger_source\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"deleted\",\n                    \"flowId\",\n                    \"flowVersionId\",\n                    \"projectId\",\n                    \"type\",\n                    \"schedule\",\n                    \"pieceName\",\n                    \"pieceVersion\",\n                    \"simulate\",\n                    \"triggerName\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"deleted\",\n                \"flowId\",\n                \"flowVersionId\",\n                \"projectId\",\n                \"type\",\n                \"schedule\",\n                \"pieceName\",\n                \"pieceVersion\",\n                \"simulate\",\n                \"triggerName\"\n            FROM \"trigger_source\"\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"trigger_source\"\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_trigger_source\"\n                RENAME TO \"trigger_source\"\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_trigger_project_id\" ON \"trigger_source\" (\"projectId\")\n        ")];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_trigger_flow_id\" ON \"trigger_source\" (\"flowId\")\n        ")];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_trigger_project_id_flow_id_simulate\" ON \"trigger_source\" (\"projectId\", \"flowId\", \"simulate\")\n            WHERE deleted IS NULL\n        ")];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_trigger_flow_id_simulate\" ON \"trigger_source\" (\"flowId\", \"simulate\")\n            WHERE deleted IS NULL\n        ")];
                    case 12:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    DeleteHandshakeFromTriggerSourceSqlite1758108281602.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_trigger_flow_id_simulate\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_trigger_project_id_flow_id_simulate\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_trigger_flow_id\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_trigger_project_id\"\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"trigger_source\"\n                RENAME TO \"temporary_trigger_source\"\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"trigger_source\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"deleted\" datetime,\n                \"flowId\" varchar NOT NULL,\n                \"flowVersionId\" varchar NOT NULL,\n                \"handshakeConfiguration\" text,\n                \"projectId\" varchar NOT NULL,\n                \"type\" varchar NOT NULL,\n                \"schedule\" text,\n                \"pieceName\" varchar NOT NULL,\n                \"pieceVersion\" varchar NOT NULL,\n                \"simulate\" boolean NOT NULL,\n                \"triggerName\" varchar NOT NULL,\n                CONSTRAINT \"FK_3d3024c914f2fbf4f9e25029816\" FOREIGN KEY (\"flowId\") REFERENCES \"flow\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                CONSTRAINT \"FK_5f28d74a4fdaf3fc91e6a0e7450\" FOREIGN KEY (\"projectId\") REFERENCES \"project\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"trigger_source\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"deleted\",\n                    \"flowId\",\n                    \"flowVersionId\",\n                    \"projectId\",\n                    \"type\",\n                    \"schedule\",\n                    \"pieceName\",\n                    \"pieceVersion\",\n                    \"simulate\",\n                    \"triggerName\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"deleted\",\n                \"flowId\",\n                \"flowVersionId\",\n                \"projectId\",\n                \"type\",\n                \"schedule\",\n                \"pieceName\",\n                \"pieceVersion\",\n                \"simulate\",\n                \"triggerName\"\n            FROM \"temporary_trigger_source\"\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_trigger_source\"\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_trigger_flow_id_simulate\" ON \"trigger_source\" (\"flowId\", \"simulate\")\n            WHERE deleted IS NULL\n        ")];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_trigger_project_id_flow_id_simulate\" ON \"trigger_source\" (\"projectId\", \"flowId\", \"simulate\")\n            WHERE deleted IS NULL\n        ")];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_trigger_flow_id\" ON \"trigger_source\" (\"flowId\")\n        ")];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_trigger_project_id\" ON \"trigger_source\" (\"projectId\")\n        ")];
                    case 12:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return DeleteHandshakeFromTriggerSourceSqlite1758108281602;
}());
exports.DeleteHandshakeFromTriggerSourceSqlite1758108281602 = DeleteHandshakeFromTriggerSourceSqlite1758108281602;
