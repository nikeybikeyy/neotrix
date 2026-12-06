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
exports.AddPieceVersionToAppConnection1764856239445 = void 0;
var AddPieceVersionToAppConnection1764856239445 = /** @class */ (function () {
    function AddPieceVersionToAppConnection1764856239445() {
        this.name = 'AddPieceVersionToAppConnection1764856239445';
    }
    AddPieceVersionToAppConnection1764856239445.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_app_connection\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"pieceName\" varchar NOT NULL,\n                \"value\" text NOT NULL,\n                \"type\" varchar NOT NULL,\n                \"status\" varchar NOT NULL DEFAULT ('ACTIVE'),\n                \"ownerId\" varchar,\n                \"displayName\" varchar NOT NULL,\n                \"externalId\" varchar NOT NULL,\n                \"platformId\" varchar NOT NULL,\n                \"projectIds\" text NOT NULL,\n                \"scope\" varchar NOT NULL,\n                \"metadata\" text,\n                \"pieceVersion\" varchar NOT NULL,\n                CONSTRAINT \"fk_app_connection_owner_id\" FOREIGN KEY (\"ownerId\") REFERENCES \"user\" (\"id\") ON DELETE\n                SET NULL ON UPDATE NO ACTION\n            )\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_app_connection\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"pieceName\",\n                    \"value\",\n                    \"type\",\n                    \"status\",\n                    \"ownerId\",\n                    \"displayName\",\n                    \"externalId\",\n                    \"platformId\",\n                    \"projectIds\",\n                    \"scope\",\n                    \"metadata\",\n                    \"pieceVersion\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"pieceName\",\n                \"value\",\n                \"type\",\n                \"status\",\n                \"ownerId\",\n                \"displayName\",\n                \"externalId\",\n                \"platformId\",\n                \"projectIds\",\n                \"scope\",\n                \"metadata\",\n                COALESCE(\n                    (SELECT \"version\"\n                     FROM \"piece_metadata\" pm\n                     WHERE pm.\"name\" = \"app_connection\".\"pieceName\"\n                       AND pm.\"version\" GLOB '[0-9]*.[0-9]*.[0-9]*'\n                       AND length(pm.\"version\") - length(replace(pm.\"version\", '.', '')) = 2\n                     ORDER BY \n                       CAST(substr(pm.\"version\", 1, instr(pm.\"version\" || '.', '.') - 1) AS INTEGER) DESC,\n                       CAST(substr(substr(pm.\"version\", instr(pm.\"version\", '.') + 1), 1, instr(substr(pm.\"version\", instr(pm.\"version\", '.') + 1) || '.', '.') - 1) AS INTEGER) DESC,\n                       CAST(substr(pm.\"version\", instr(substr(pm.\"version\", instr(pm.\"version\", '.') + 1), '.') + instr(pm.\"version\", '.') + 1) AS INTEGER) DESC\n                     LIMIT 1),\n                    '0.0.0'\n                ) as \"pieceVersion\"\n            FROM \"app_connection\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"app_connection\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_app_connection\"\n                RENAME TO \"app_connection\"\n        ")];
                    case 4:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    AddPieceVersionToAppConnection1764856239445.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"app_connection\"\n                RENAME TO \"temporary_app_connection\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"app_connection\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"pieceName\" varchar NOT NULL,\n                \"value\" text NOT NULL,\n                \"type\" varchar NOT NULL,\n                \"status\" varchar NOT NULL DEFAULT ('ACTIVE'),\n                \"ownerId\" varchar,\n                \"displayName\" varchar NOT NULL,\n                \"externalId\" varchar NOT NULL,\n                \"platformId\" varchar NOT NULL,\n                \"projectIds\" text NOT NULL,\n                \"scope\" varchar NOT NULL,\n                \"metadata\" text,\n                CONSTRAINT \"fk_app_connection_owner_id\" FOREIGN KEY (\"ownerId\") REFERENCES \"user\" (\"id\") ON DELETE\n                SET NULL ON UPDATE NO ACTION\n            )\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"app_connection\"(\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"pieceName\",\n                    \"value\",\n                    \"type\",\n                    \"status\",\n                    \"ownerId\",\n                    \"displayName\",\n                    \"externalId\",\n                    \"platformId\",\n                    \"projectIds\",\n                    \"scope\",\n                    \"metadata\"\n                )\n            SELECT \"id\",\n                \"created\",\n                \"updated\",\n                \"pieceName\",\n                \"value\",\n                \"type\",\n                \"status\",\n                \"ownerId\",\n                \"displayName\",\n                \"externalId\",\n                \"platformId\",\n                \"projectIds\",\n                \"scope\",\n                \"metadata\"\n            FROM \"temporary_app_connection\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"temporary_app_connection\"\n        ")];
                    case 4:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return AddPieceVersionToAppConnection1764856239445;
}());
exports.AddPieceVersionToAppConnection1764856239445 = AddPieceVersionToAppConnection1764856239445;
