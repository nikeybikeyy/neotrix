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
exports.ChangeMcpPieceForeignKey1746543346220 = void 0;
var ChangeMcpPieceForeignKey1746543346220 = /** @class */ (function () {
    function ChangeMcpPieceForeignKey1746543346220() {
        this.name = 'ChangeMcpPieceForeignKey1746543346220';
    }
    ChangeMcpPieceForeignKey1746543346220.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"mcp_piece_unique_piece_per_mcp\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"mcp_piece_connection_id\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"mcp_piece_mcp_id\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_mcp_piece\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"pieceName\" varchar NOT NULL,\n                \"mcpId\" varchar(21) NOT NULL,\n                \"connectionId\" varchar(21),\n                \"status\" varchar NOT NULL DEFAULT ('ENABLED'),\n                CONSTRAINT \"uq_mcp_piece_connection_id\" UNIQUE (\"connectionId\")\n            )\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_mcp_piece\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"pieceName\",\n                    \"mcpId\",\n                    \"connectionId\",\n                    \"status\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"pieceName\",\n                \"mcpId\",\n                \"connectionId\",\n                \"status\"\n            FROM \"mcp_piece\"\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"mcp_piece\"\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_mcp_piece\"\n                RENAME TO \"mcp_piece\"\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"mcp_piece_unique_piece_per_mcp\" ON \"mcp_piece\" (\"mcpId\", \"pieceName\")\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"mcp_piece_connection_id\" ON \"mcp_piece\" (\"connectionId\")\n        ")];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"mcp_piece_mcp_id\" ON \"mcp_piece\" (\"mcpId\")\n        ")];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"mcp_piece_unique_piece_per_mcp\"\n        ")];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"mcp_piece_connection_id\"\n        ")];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"mcp_piece_mcp_id\"\n        ")];
                    case 13:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_flow_project_id\"\n        ")];
                    case 14:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_flow_folder_id\"\n        ")];
                    case 15:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_flow\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"projectId\" varchar(21) NOT NULL,\n                \"folderId\" varchar(21),\n                \"status\" varchar CHECK(\"status\" IN ('ENABLED', 'DISABLED')) NOT NULL DEFAULT ('DISABLED'),\n                \"schedule\" text,\n                \"publishedVersionId\" varchar(21),\n                \"externalId\" varchar,\n                \"metadata\" text,\n                CONSTRAINT \"UQ_15375936ad7b8c5dc3f50783a22\" UNIQUE (\"publishedVersionId\"),\n                CONSTRAINT \"fk_flow_published_version\" FOREIGN KEY (\"publishedVersionId\") REFERENCES \"flow_version\" (\"id\") ON DELETE RESTRICT ON UPDATE NO ACTION,\n                CONSTRAINT \"fk_flow_folder_id\" FOREIGN KEY (\"folderId\") REFERENCES \"folder\" (\"id\") ON DELETE\n                SET NULL ON UPDATE NO ACTION,\n                    CONSTRAINT \"fk_flow_project_id\" FOREIGN KEY (\"projectId\") REFERENCES \"project\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 16:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_flow\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"projectId\",\n                    \"folderId\",\n                    \"status\",\n                    \"schedule\",\n                    \"publishedVersionId\",\n                    \"externalId\",\n                    \"metadata\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"projectId\",\n                \"folderId\",\n                \"status\",\n                \"schedule\",\n                \"publishedVersionId\",\n                \"externalId\",\n                \"metadata\"\n            FROM \"flow\"\n        ")];
                    case 17:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"flow\"\n        ")];
                    case 18:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_flow\"\n                RENAME TO \"flow\"\n        ")];
                    case 19:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_flow_project_id\" ON \"flow\" (\"projectId\")\n        ")];
                    case 20:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_flow_folder_id\" ON \"flow\" (\"folderId\")\n        ")];
                    case 21:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_table_project_id_name\"\n        ")];
                    case 22:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_table\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"name\" varchar NOT NULL,\n                \"projectId\" varchar(21) NOT NULL,\n                \"externalId\" varchar,\n                CONSTRAINT \"fk_table_project_id\" FOREIGN KEY (\"projectId\") REFERENCES \"project\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 23:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_table\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"name\",\n                    \"projectId\",\n                    \"externalId\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"name\",\n                \"projectId\",\n                \"externalId\"\n            FROM \"table\"\n        ")];
                    case 24:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"table\"\n        ")];
                    case 25:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_table\"\n                RENAME TO \"table\"\n        ")];
                    case 26:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_table_project_id_name\" ON \"table\" (\"projectId\", \"name\")\n        ")];
                    case 27:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_field_project_id_table_id_name\"\n        ")];
                    case 28:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_field\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"name\" varchar NOT NULL,\n                \"type\" varchar CHECK(\n                    \"type\" IN ('TEXT', 'NUMBER', 'DATE', 'STATIC_DROPDOWN')\n                ) NOT NULL,\n                \"tableId\" varchar(21) NOT NULL,\n                \"projectId\" varchar(21) NOT NULL,\n                \"data\" text,\n                \"externalId\" varchar,\n                CONSTRAINT \"fk_field_table_id\" FOREIGN KEY (\"tableId\") REFERENCES \"table\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                CONSTRAINT \"fk_field_project_id\" FOREIGN KEY (\"projectId\") REFERENCES \"project\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 29:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_field\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"name\",\n                    \"type\",\n                    \"tableId\",\n                    \"projectId\",\n                    \"data\",\n                    \"externalId\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"name\",\n                \"type\",\n                \"tableId\",\n                \"projectId\",\n                \"data\",\n                \"externalId\"\n            FROM \"field\"\n        ")];
                    case 30:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"field\"\n        ")];
                    case 31:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_field\"\n                RENAME TO \"field\"\n        ")];
                    case 32:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_field_project_id_table_id_name\" ON \"field\" (\"projectId\", \"tableId\", \"name\")\n        ")];
                    case 33:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_flow_project_id\"\n        ")];
                    case 34:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_flow_folder_id\"\n        ")];
                    case 35:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_flow\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"projectId\" varchar(21) NOT NULL,\n                \"folderId\" varchar(21),\n                \"status\" varchar CHECK(\"status\" IN ('ENABLED', 'DISABLED')) NOT NULL DEFAULT ('DISABLED'),\n                \"schedule\" text,\n                \"publishedVersionId\" varchar(21),\n                \"externalId\" varchar NOT NULL,\n                \"metadata\" text,\n                CONSTRAINT \"UQ_15375936ad7b8c5dc3f50783a22\" UNIQUE (\"publishedVersionId\"),\n                CONSTRAINT \"fk_flow_published_version\" FOREIGN KEY (\"publishedVersionId\") REFERENCES \"flow_version\" (\"id\") ON DELETE RESTRICT ON UPDATE NO ACTION,\n                CONSTRAINT \"fk_flow_folder_id\" FOREIGN KEY (\"folderId\") REFERENCES \"folder\" (\"id\") ON DELETE\n                SET NULL ON UPDATE NO ACTION,\n                    CONSTRAINT \"fk_flow_project_id\" FOREIGN KEY (\"projectId\") REFERENCES \"project\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 36:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_flow\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"projectId\",\n                    \"folderId\",\n                    \"status\",\n                    \"schedule\",\n                    \"publishedVersionId\",\n                    \"externalId\",\n                    \"metadata\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"projectId\",\n                \"folderId\",\n                \"status\",\n                \"schedule\",\n                \"publishedVersionId\",\n                \"externalId\",\n                \"metadata\"\n            FROM \"flow\"\n        ")];
                    case 37:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"flow\"\n        ")];
                    case 38:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_flow\"\n                RENAME TO \"flow\"\n        ")];
                    case 39:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_flow_project_id\" ON \"flow\" (\"projectId\")\n        ")];
                    case 40:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_flow_folder_id\" ON \"flow\" (\"folderId\")\n        ")];
                    case 41:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_table_project_id_name\"\n        ")];
                    case 42:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_table\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"name\" varchar NOT NULL,\n                \"projectId\" varchar(21) NOT NULL,\n                \"externalId\" varchar NOT NULL,\n                CONSTRAINT \"fk_table_project_id\" FOREIGN KEY (\"projectId\") REFERENCES \"project\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 43:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_table\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"name\",\n                    \"projectId\",\n                    \"externalId\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"name\",\n                \"projectId\",\n                \"externalId\"\n            FROM \"table\"\n        ")];
                    case 44:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"table\"\n        ")];
                    case 45:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_table\"\n                RENAME TO \"table\"\n        ")];
                    case 46:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_table_project_id_name\" ON \"table\" (\"projectId\", \"name\")\n        ")];
                    case 47:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_field_project_id_table_id_name\"\n        ")];
                    case 48:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_field\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"name\" varchar NOT NULL,\n                \"type\" varchar CHECK(\n                    \"type\" IN ('TEXT', 'NUMBER', 'DATE', 'STATIC_DROPDOWN')\n                ) NOT NULL,\n                \"tableId\" varchar(21) NOT NULL,\n                \"projectId\" varchar(21) NOT NULL,\n                \"data\" text,\n                \"externalId\" varchar NOT NULL,\n                CONSTRAINT \"fk_field_table_id\" FOREIGN KEY (\"tableId\") REFERENCES \"table\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                CONSTRAINT \"fk_field_project_id\" FOREIGN KEY (\"projectId\") REFERENCES \"project\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 49:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_field\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"name\",\n                    \"type\",\n                    \"tableId\",\n                    \"projectId\",\n                    \"data\",\n                    \"externalId\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"name\",\n                \"type\",\n                \"tableId\",\n                \"projectId\",\n                \"data\",\n                \"externalId\"\n            FROM \"field\"\n        ")];
                    case 50:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"field\"\n        ")];
                    case 51:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_field\"\n                RENAME TO \"field\"\n        ")];
                    case 52:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_field_project_id_table_id_name\" ON \"field\" (\"projectId\", \"tableId\", \"name\")\n        ")];
                    case 53:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_mcp_piece_mcp_id\" ON \"mcp_piece\" (\"mcpId\")\n        ")];
                    case 54:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_mcp_piece_connection_id\" ON \"mcp_piece\" (\"connectionId\")\n        ")];
                    case 55:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_mcp_piece_mcp_id_piece_name\" ON \"mcp_piece\" (\"mcpId\", \"pieceName\")\n        ")];
                    case 56:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_mcp_piece_mcp_id\"\n        ")];
                    case 57:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_mcp_piece_connection_id\"\n        ")];
                    case 58:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_mcp_piece_mcp_id_piece_name\"\n        ")];
                    case 59:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_mcp_piece\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"pieceName\" varchar NOT NULL,\n                \"mcpId\" varchar(21) NOT NULL,\n                \"connectionId\" varchar(21),\n                \"status\" varchar NOT NULL DEFAULT ('ENABLED'),\n                CONSTRAINT \"uq_mcp_piece_connection_id\" UNIQUE (\"connectionId\"),\n                CONSTRAINT \"fk_mcp_piece_connection_id\" FOREIGN KEY (\"connectionId\") REFERENCES \"app_connection\" (\"id\") ON DELETE\n                SET NULL ON UPDATE NO ACTION\n            )\n        ")];
                    case 60:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_mcp_piece\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"pieceName\",\n                    \"mcpId\",\n                    \"connectionId\",\n                    \"status\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"pieceName\",\n                \"mcpId\",\n                \"connectionId\",\n                \"status\"\n            FROM \"mcp_piece\"\n        ")];
                    case 61:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"mcp_piece\"\n        ")];
                    case 62:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_mcp_piece\"\n                RENAME TO \"mcp_piece\"\n        ")];
                    case 63:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_mcp_piece_mcp_id\" ON \"mcp_piece\" (\"mcpId\")\n        ")];
                    case 64:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_mcp_piece_connection_id\" ON \"mcp_piece\" (\"connectionId\")\n        ")];
                    case 65:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_mcp_piece_mcp_id_piece_name\" ON \"mcp_piece\" (\"mcpId\", \"pieceName\")\n        ")];
                    case 66:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    ChangeMcpPieceForeignKey1746543346220.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_mcp_piece_mcp_id_piece_name\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_mcp_piece_connection_id\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_mcp_piece_mcp_id\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"mcp_piece\"\n                RENAME TO \"temporary_mcp_piece\"\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"mcp_piece\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"pieceName\" varchar NOT NULL,\n                \"mcpId\" varchar(21) NOT NULL,\n                \"connectionId\" varchar(21),\n                \"status\" varchar NOT NULL DEFAULT ('ENABLED'),\n                CONSTRAINT \"uq_mcp_piece_connection_id\" UNIQUE (\"connectionId\")\n            )\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"mcp_piece\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"pieceName\",\n                    \"mcpId\",\n                    \"connectionId\",\n                    \"status\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"pieceName\",\n                \"mcpId\",\n                \"connectionId\",\n                \"status\"\n            FROM \"temporary_mcp_piece\"\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_mcp_piece\"\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_mcp_piece_mcp_id_piece_name\" ON \"mcp_piece\" (\"mcpId\", \"pieceName\")\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_mcp_piece_connection_id\" ON \"mcp_piece\" (\"connectionId\")\n        ")];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_mcp_piece_mcp_id\" ON \"mcp_piece\" (\"mcpId\")\n        ")];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_mcp_piece_mcp_id_piece_name\"\n        ")];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_mcp_piece_connection_id\"\n        ")];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_mcp_piece_mcp_id\"\n        ")];
                    case 13:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_field_project_id_table_id_name\"\n        ")];
                    case 14:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"field\"\n                RENAME TO \"temporary_field\"\n        ")];
                    case 15:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"field\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"name\" varchar NOT NULL,\n                \"type\" varchar CHECK(\n                    \"type\" IN ('TEXT', 'NUMBER', 'DATE', 'STATIC_DROPDOWN')\n                ) NOT NULL,\n                \"tableId\" varchar(21) NOT NULL,\n                \"projectId\" varchar(21) NOT NULL,\n                \"data\" text,\n                \"externalId\" varchar,\n                CONSTRAINT \"fk_field_table_id\" FOREIGN KEY (\"tableId\") REFERENCES \"table\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                CONSTRAINT \"fk_field_project_id\" FOREIGN KEY (\"projectId\") REFERENCES \"project\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 16:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"field\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"name\",\n                    \"type\",\n                    \"tableId\",\n                    \"projectId\",\n                    \"data\",\n                    \"externalId\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"name\",\n                \"type\",\n                \"tableId\",\n                \"projectId\",\n                \"data\",\n                \"externalId\"\n            FROM \"temporary_field\"\n        ")];
                    case 17:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_field\"\n        ")];
                    case 18:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_field_project_id_table_id_name\" ON \"field\" (\"projectId\", \"tableId\", \"name\")\n        ")];
                    case 19:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_table_project_id_name\"\n        ")];
                    case 20:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"table\"\n                RENAME TO \"temporary_table\"\n        ")];
                    case 21:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"table\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"name\" varchar NOT NULL,\n                \"projectId\" varchar(21) NOT NULL,\n                \"externalId\" varchar,\n                CONSTRAINT \"fk_table_project_id\" FOREIGN KEY (\"projectId\") REFERENCES \"project\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 22:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"table\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"name\",\n                    \"projectId\",\n                    \"externalId\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"name\",\n                \"projectId\",\n                \"externalId\"\n            FROM \"temporary_table\"\n        ")];
                    case 23:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_table\"\n        ")];
                    case 24:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_table_project_id_name\" ON \"table\" (\"projectId\", \"name\")\n        ")];
                    case 25:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_flow_folder_id\"\n        ")];
                    case 26:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_flow_project_id\"\n        ")];
                    case 27:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"flow\"\n                RENAME TO \"temporary_flow\"\n        ")];
                    case 28:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"flow\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"projectId\" varchar(21) NOT NULL,\n                \"folderId\" varchar(21),\n                \"status\" varchar CHECK(\"status\" IN ('ENABLED', 'DISABLED')) NOT NULL DEFAULT ('DISABLED'),\n                \"schedule\" text,\n                \"publishedVersionId\" varchar(21),\n                \"externalId\" varchar,\n                \"metadata\" text,\n                CONSTRAINT \"UQ_15375936ad7b8c5dc3f50783a22\" UNIQUE (\"publishedVersionId\"),\n                CONSTRAINT \"fk_flow_published_version\" FOREIGN KEY (\"publishedVersionId\") REFERENCES \"flow_version\" (\"id\") ON DELETE RESTRICT ON UPDATE NO ACTION,\n                CONSTRAINT \"fk_flow_folder_id\" FOREIGN KEY (\"folderId\") REFERENCES \"folder\" (\"id\") ON DELETE\n                SET NULL ON UPDATE NO ACTION,\n                    CONSTRAINT \"fk_flow_project_id\" FOREIGN KEY (\"projectId\") REFERENCES \"project\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 29:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"flow\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"projectId\",\n                    \"folderId\",\n                    \"status\",\n                    \"schedule\",\n                    \"publishedVersionId\",\n                    \"externalId\",\n                    \"metadata\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"projectId\",\n                \"folderId\",\n                \"status\",\n                \"schedule\",\n                \"publishedVersionId\",\n                \"externalId\",\n                \"metadata\"\n            FROM \"temporary_flow\"\n        ")];
                    case 30:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_flow\"\n        ")];
                    case 31:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_flow_folder_id\" ON \"flow\" (\"folderId\")\n        ")];
                    case 32:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_flow_project_id\" ON \"flow\" (\"projectId\")\n        ")];
                    case 33:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_field_project_id_table_id_name\"\n        ")];
                    case 34:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"field\"\n                RENAME TO \"temporary_field\"\n        ")];
                    case 35:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"field\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"name\" varchar NOT NULL,\n                \"type\" varchar CHECK(\n                    \"type\" IN ('TEXT', 'NUMBER', 'DATE', 'STATIC_DROPDOWN')\n                ) NOT NULL,\n                \"tableId\" varchar(21) NOT NULL,\n                \"projectId\" varchar(21) NOT NULL,\n                \"data\" text,\n                \"externalId\" varchar,\n                CONSTRAINT \"fk_field_table_id\" FOREIGN KEY (\"tableId\") REFERENCES \"table\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                CONSTRAINT \"fk_field_project_id\" FOREIGN KEY (\"projectId\") REFERENCES \"project\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 36:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"field\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"name\",\n                    \"type\",\n                    \"tableId\",\n                    \"projectId\",\n                    \"data\",\n                    \"externalId\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"name\",\n                \"type\",\n                \"tableId\",\n                \"projectId\",\n                \"data\",\n                \"externalId\"\n            FROM \"temporary_field\"\n        ")];
                    case 37:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_field\"\n        ")];
                    case 38:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_field_project_id_table_id_name\" ON \"field\" (\"projectId\", \"tableId\", \"name\")\n        ")];
                    case 39:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_table_project_id_name\"\n        ")];
                    case 40:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"table\"\n                RENAME TO \"temporary_table\"\n        ")];
                    case 41:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"table\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"name\" varchar NOT NULL,\n                \"projectId\" varchar(21) NOT NULL,\n                \"externalId\" varchar,\n                CONSTRAINT \"fk_table_project_id\" FOREIGN KEY (\"projectId\") REFERENCES \"project\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 42:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"table\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"name\",\n                    \"projectId\",\n                    \"externalId\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"name\",\n                \"projectId\",\n                \"externalId\"\n            FROM \"temporary_table\"\n        ")];
                    case 43:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_table\"\n        ")];
                    case 44:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_table_project_id_name\" ON \"table\" (\"projectId\", \"name\")\n        ")];
                    case 45:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_flow_folder_id\"\n        ")];
                    case 46:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_flow_project_id\"\n        ")];
                    case 47:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"flow\"\n                RENAME TO \"temporary_flow\"\n        ")];
                    case 48:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"flow\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"projectId\" varchar(21) NOT NULL,\n                \"folderId\" varchar(21),\n                \"status\" varchar CHECK(\"status\" IN ('ENABLED', 'DISABLED')) NOT NULL DEFAULT ('DISABLED'),\n                \"schedule\" text,\n                \"publishedVersionId\" varchar(21),\n                \"externalId\" varchar,\n                \"metadata\" text,\n                CONSTRAINT \"UQ_15375936ad7b8c5dc3f50783a22\" UNIQUE (\"publishedVersionId\"),\n                CONSTRAINT \"fk_flow_published_version\" FOREIGN KEY (\"publishedVersionId\") REFERENCES \"flow_version\" (\"id\") ON DELETE RESTRICT ON UPDATE NO ACTION,\n                CONSTRAINT \"fk_flow_folder_id\" FOREIGN KEY (\"folderId\") REFERENCES \"folder\" (\"id\") ON DELETE\n                SET NULL ON UPDATE NO ACTION,\n                    CONSTRAINT \"fk_flow_project_id\" FOREIGN KEY (\"projectId\") REFERENCES \"project\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 49:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"flow\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"projectId\",\n                    \"folderId\",\n                    \"status\",\n                    \"schedule\",\n                    \"publishedVersionId\",\n                    \"externalId\",\n                    \"metadata\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"projectId\",\n                \"folderId\",\n                \"status\",\n                \"schedule\",\n                \"publishedVersionId\",\n                \"externalId\",\n                \"metadata\"\n            FROM \"temporary_flow\"\n        ")];
                    case 50:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_flow\"\n        ")];
                    case 51:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_flow_folder_id\" ON \"flow\" (\"folderId\")\n        ")];
                    case 52:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_flow_project_id\" ON \"flow\" (\"projectId\")\n        ")];
                    case 53:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"mcp_piece_mcp_id\" ON \"mcp_piece\" (\"mcpId\")\n        ")];
                    case 54:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"mcp_piece_connection_id\" ON \"mcp_piece\" (\"connectionId\")\n        ")];
                    case 55:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"mcp_piece_unique_piece_per_mcp\" ON \"mcp_piece\" (\"mcpId\", \"pieceName\")\n        ")];
                    case 56:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"mcp_piece_mcp_id\"\n        ")];
                    case 57:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"mcp_piece_connection_id\"\n        ")];
                    case 58:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"mcp_piece_unique_piece_per_mcp\"\n        ")];
                    case 59:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"mcp_piece\"\n                RENAME TO \"temporary_mcp_piece\"\n        ")];
                    case 60:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"mcp_piece\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"pieceName\" varchar NOT NULL,\n                \"mcpId\" varchar(21) NOT NULL,\n                \"connectionId\" varchar(21),\n                \"status\" varchar NOT NULL DEFAULT ('ENABLED'),\n                CONSTRAINT \"uq_mcp_piece_connection_id\" UNIQUE (\"connectionId\"),\n                CONSTRAINT \"FK_db16ef3f2b25f33f07aa23fe832\" FOREIGN KEY (\"connectionId\") REFERENCES \"app_connection\" (\"id\") ON DELETE\n                SET NULL ON UPDATE NO ACTION\n            )\n        ")];
                    case 61:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"mcp_piece\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"pieceName\",\n                    \"mcpId\",\n                    \"connectionId\",\n                    \"status\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"pieceName\",\n                \"mcpId\",\n                \"connectionId\",\n                \"status\"\n            FROM \"temporary_mcp_piece\"\n        ")];
                    case 62:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_mcp_piece\"\n        ")];
                    case 63:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"mcp_piece_mcp_id\" ON \"mcp_piece\" (\"mcpId\")\n        ")];
                    case 64:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"mcp_piece_connection_id\" ON \"mcp_piece\" (\"connectionId\")\n        ")];
                    case 65:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"mcp_piece_unique_piece_per_mcp\" ON \"mcp_piece\" (\"mcpId\", \"pieceName\")\n        ")];
                    case 66:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return ChangeMcpPieceForeignKey1746543346220;
}());
exports.ChangeMcpPieceForeignKey1746543346220 = ChangeMcpPieceForeignKey1746543346220;
