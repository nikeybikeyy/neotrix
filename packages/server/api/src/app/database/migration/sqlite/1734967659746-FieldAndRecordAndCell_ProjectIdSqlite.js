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
exports.FieldAndRecordAndCellProjectId1734967659746 = void 0;
var FieldAndRecordAndCellProjectId1734967659746 = /** @class */ (function () {
    function FieldAndRecordAndCellProjectId1734967659746() {
        this.name = 'FieldAndRecordAndCellProjectId1734967659746';
    }
    FieldAndRecordAndCellProjectId1734967659746.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_field_table_id_name\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_field\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"name\" varchar NOT NULL,\n                \"type\" varchar CHECK(\"type\" IN ('NUMBER', 'TEXT', 'DATE', 'JSON')) NOT NULL,\n                \"tableId\" varchar(21) NOT NULL,\n                \"projectId\" varchar(21) NOT NULL,\n                CONSTRAINT \"fk_field_table_id\" FOREIGN KEY (\"tableId\") REFERENCES \"table\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_field\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"name\",\n                    \"type\",\n                    \"tableId\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"name\",\n                \"type\",\n                \"tableId\"\n            FROM \"field\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"field\"\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_field\"\n                RENAME TO \"field\"\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_record\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"tableId\" varchar(21) NOT NULL,\n                \"projectId\" varchar(21) NOT NULL,\n                CONSTRAINT \"fk_record_table_id\" FOREIGN KEY (\"tableId\") REFERENCES \"table\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_record\"(\"id\", \"created\", \"updated\", \"tableId\")\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"tableId\"\n            FROM \"record\"\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"record\"\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_record\"\n                RENAME TO \"record\"\n        ")];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_cell\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"recordId\" varchar(21) NOT NULL,\n                \"fieldId\" varchar(21) NOT NULL,\n                \"value\" varchar NOT NULL,\n                \"projectId\" varchar(21) NOT NULL,\n                CONSTRAINT \"fk_cell_field_id\" FOREIGN KEY (\"fieldId\") REFERENCES \"field\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                CONSTRAINT \"fk_cell_record_id\" FOREIGN KEY (\"recordId\") REFERENCES \"record\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_cell\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"recordId\",\n                    \"fieldId\",\n                    \"value\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"recordId\",\n                \"fieldId\",\n                \"value\"\n            FROM \"cell\"\n        ")];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"cell\"\n        ")];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_cell\"\n                RENAME TO \"cell\"\n        ")];
                    case 13:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_field_project_id_table_id_name\" ON \"field\" (\"projectId\", \"tableId\", \"name\")\n        ")];
                    case 14:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_field_project_id_table_id_name\"\n        ")];
                    case 15:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_field\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"name\" varchar NOT NULL,\n                \"type\" varchar CHECK(\"type\" IN ('NUMBER', 'TEXT', 'DATE', 'JSON')) NOT NULL,\n                \"tableId\" varchar(21) NOT NULL,\n                \"projectId\" varchar(21) NOT NULL,\n                CONSTRAINT \"fk_field_table_id\" FOREIGN KEY (\"tableId\") REFERENCES \"table\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                CONSTRAINT \"fk_field_project_id\" FOREIGN KEY (\"projectId\") REFERENCES \"project\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 16:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_field\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"name\",\n                    \"type\",\n                    \"tableId\",\n                    \"projectId\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"name\",\n                \"type\",\n                \"tableId\",\n                \"projectId\"\n            FROM \"field\"\n        ")];
                    case 17:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"field\"\n        ")];
                    case 18:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_field\"\n                RENAME TO \"field\"\n        ")];
                    case 19:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE  INDEX \"idx_field_project_id_table_id_name\" ON \"field\" (\"projectId\", \"tableId\", \"name\")\n        ")];
                    case 20:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_record\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"tableId\" varchar(21) NOT NULL,\n                \"projectId\" varchar(21) NOT NULL,\n                CONSTRAINT \"fk_record_table_id\" FOREIGN KEY (\"tableId\") REFERENCES \"table\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                CONSTRAINT \"fk_record_project_id\" FOREIGN KEY (\"projectId\") REFERENCES \"project\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 21:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_record\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"tableId\",\n                    \"projectId\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"tableId\",\n                \"projectId\"\n            FROM \"record\"\n        ")];
                    case 22:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"record\"\n        ")];
                    case 23:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_record\"\n                RENAME TO \"record\"\n        ")];
                    case 24:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_cell\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"recordId\" varchar(21) NOT NULL,\n                \"fieldId\" varchar(21) NOT NULL,\n                \"value\" varchar NOT NULL,\n                \"projectId\" varchar(21) NOT NULL,\n                CONSTRAINT \"fk_cell_field_id\" FOREIGN KEY (\"fieldId\") REFERENCES \"field\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                CONSTRAINT \"fk_cell_record_id\" FOREIGN KEY (\"recordId\") REFERENCES \"record\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                CONSTRAINT \"fk_cell_project_id\" FOREIGN KEY (\"projectId\") REFERENCES \"project\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 25:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_cell\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"recordId\",\n                    \"fieldId\",\n                    \"value\",\n                    \"projectId\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"recordId\",\n                \"fieldId\",\n                \"value\",\n                \"projectId\"\n            FROM \"cell\"\n        ")];
                    case 26:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"cell\"\n        ")];
                    case 27:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_cell\"\n                RENAME TO \"cell\"\n        ")];
                    case 28:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    FieldAndRecordAndCellProjectId1734967659746.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"cell\"\n                RENAME TO \"temporary_cell\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"cell\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"recordId\" varchar(21) NOT NULL,\n                \"fieldId\" varchar(21) NOT NULL,\n                \"value\" varchar NOT NULL,\n                \"projectId\" varchar(21) NOT NULL,\n                CONSTRAINT \"fk_cell_field_id\" FOREIGN KEY (\"fieldId\") REFERENCES \"field\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                CONSTRAINT \"fk_cell_record_id\" FOREIGN KEY (\"recordId\") REFERENCES \"record\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"cell\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"recordId\",\n                    \"fieldId\",\n                    \"value\",\n                    \"projectId\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"recordId\",\n                \"fieldId\",\n                \"value\",\n                \"projectId\"\n            FROM \"temporary_cell\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_cell\"\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"record\"\n                RENAME TO \"temporary_record\"\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"record\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"tableId\" varchar(21) NOT NULL,\n                \"projectId\" varchar(21) NOT NULL,\n                CONSTRAINT \"fk_record_table_id\" FOREIGN KEY (\"tableId\") REFERENCES \"table\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"record\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"tableId\",\n                    \"projectId\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"tableId\",\n                \"projectId\"\n            FROM \"temporary_record\"\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_record\"\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_field_project_id_table_id_name\"\n        ")];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"field\"\n                RENAME TO \"temporary_field\"\n        ")];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"field\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"name\" varchar NOT NULL,\n                \"type\" varchar CHECK(\"type\" IN ('NUMBER', 'TEXT', 'DATE', 'JSON')) NOT NULL,\n                \"tableId\" varchar(21) NOT NULL,\n                \"projectId\" varchar(21) NOT NULL,\n                CONSTRAINT \"fk_field_table_id\" FOREIGN KEY (\"tableId\") REFERENCES \"table\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"field\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"name\",\n                    \"type\",\n                    \"tableId\",\n                    \"projectId\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"name\",\n                \"type\",\n                \"tableId\",\n                \"projectId\"\n            FROM \"temporary_field\"\n        ")];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_field\"\n        ")];
                    case 13:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_field_project_id_table_id_name\" ON \"field\" (\"projectId\", \"tableId\", \"name\")\n        ")];
                    case 14:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_field_project_id_table_id_name\"\n        ")];
                    case 15:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"cell\"\n                RENAME TO \"temporary_cell\"\n        ")];
                    case 16:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"cell\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"recordId\" varchar(21) NOT NULL,\n                \"fieldId\" varchar(21) NOT NULL,\n                \"value\" varchar NOT NULL,\n                CONSTRAINT \"fk_cell_field_id\" FOREIGN KEY (\"fieldId\") REFERENCES \"field\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                CONSTRAINT \"fk_cell_record_id\" FOREIGN KEY (\"recordId\") REFERENCES \"record\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 17:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"cell\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"recordId\",\n                    \"fieldId\",\n                    \"value\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"recordId\",\n                \"fieldId\",\n                \"value\"\n            FROM \"temporary_cell\"\n        ")];
                    case 18:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_cell\"\n        ")];
                    case 19:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"record\"\n                RENAME TO \"temporary_record\"\n        ")];
                    case 20:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"record\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"tableId\" varchar(21) NOT NULL,\n                CONSTRAINT \"fk_record_table_id\" FOREIGN KEY (\"tableId\") REFERENCES \"table\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 21:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"record\"(\"id\", \"created\", \"updated\", \"tableId\")\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"tableId\"\n            FROM \"temporary_record\"\n        ")];
                    case 22:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_record\"\n        ")];
                    case 23:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"field\"\n                RENAME TO \"temporary_field\"\n        ")];
                    case 24:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"field\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"name\" varchar NOT NULL,\n                \"type\" varchar CHECK(\"type\" IN ('NUMBER', 'TEXT', 'DATE', 'JSON')) NOT NULL,\n                \"tableId\" varchar(21) NOT NULL,\n                CONSTRAINT \"fk_field_table_id\" FOREIGN KEY (\"tableId\") REFERENCES \"table\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n            )\n        ")];
                    case 25:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"field\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"name\",\n                    \"type\",\n                    \"tableId\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"name\",\n                \"type\",\n                \"tableId\"\n            FROM \"temporary_field\"\n        ")];
                    case 26:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_field\"\n        ")];
                    case 27:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_field_table_id_name\" ON \"field\" (\"tableId\", \"name\")\n        ")];
                    case 28:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return FieldAndRecordAndCellProjectId1734967659746;
}());
exports.FieldAndRecordAndCellProjectId1734967659746 = FieldAndRecordAndCellProjectId1734967659746;
