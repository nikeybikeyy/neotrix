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
exports.AddMcpPieceSqlite1744822233873 = void 0;
var shared_1 = require("@neotrix/shared");
var AddMcpPieceSqlite1744822233873 = /** @class */ (function () {
    function AddMcpPieceSqlite1744822233873() {
        this.name = 'AddMcpPieceSqlite1744822233873';
    }
    AddMcpPieceSqlite1744822233873.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var connections, _i, connections_1, connection, pieceId;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: 
                    // Drop the old index
                    return [4 /*yield*/, queryRunner.query("\n            DROP INDEX IF EXISTS \"idx_app_connection_mcp_id\"\n        ")
                        // Create the new mcp_piece table with foreign key constraints directly
                    ];
                    case 1:
                        // Drop the old index
                        _a.sent();
                        // Create the new mcp_piece table with foreign key constraints directly
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"mcp_piece\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"pieceName\" varchar NOT NULL,\n                \"mcpId\" varchar(21) NOT NULL,\n                \"connectionId\" varchar(21),\n                \"status\" varchar DEFAULT 'ENABLED' NOT NULL,\n                CONSTRAINT \"uq_mcp_piece_connection_id\" UNIQUE (\"connectionId\"),\n                CONSTRAINT \"fk_mcp_piece_mcp_id\" FOREIGN KEY (\"mcpId\") REFERENCES \"mcp\" (\"id\") ON DELETE CASCADE ON UPDATE NO ACTION,\n                CONSTRAINT \"fk_mcp_piece_connection_id\" FOREIGN KEY (\"connectionId\") REFERENCES \"app_connection\" (\"id\") ON DELETE SET NULL ON UPDATE NO ACTION\n            )\n        ")
                            // Create indices for mcp_piece
                        ];
                    case 2:
                        // Create the new mcp_piece table with foreign key constraints directly
                        _a.sent();
                        // Create indices for mcp_piece
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_mcp_piece_mcp_id\" ON \"mcp_piece\" (\"mcpId\")\n        ")];
                    case 3:
                        // Create indices for mcp_piece
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_mcp_piece_connection_id\" ON \"mcp_piece\" (\"connectionId\")\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_mcp_piece_mcp_id_piece_name\" ON \"mcp_piece\" (\"mcpId\", \"pieceName\")\n        ")
                            // Get all app connections with mcpId
                        ];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n              WITH RankedConnections AS (\n                SELECT \n                    id,\n                    \"mcpId\",\n                    \"pieceName\",\n                    ROW_NUMBER() OVER (PARTITION BY \"mcpId\", \"pieceName\" ORDER BY created DESC) as rn\n                FROM \"app_connection\"\n                WHERE \"mcpId\" IS NOT NULL\n            )\n            SELECT id, created, updated, pieceName, mcpId\n            FROM \"app_connection\"\n            WHERE \"mcpId\" IS NOT NULL AND id IN (\n                SELECT id \n                FROM RankedConnections \n                WHERE rn = 1\n            )\n        ")
                            // Insert mcp_piece entries for each connection
                        ];
                    case 6:
                        connections = _a.sent();
                        _i = 0, connections_1 = connections;
                        _a.label = 7;
                    case 7:
                        if (!(_i < connections_1.length)) return [3 /*break*/, 10];
                        connection = connections_1[_i];
                        pieceId = (0, shared_1.ntId)();
                        return [4 /*yield*/, queryRunner.query("\n                INSERT INTO \"mcp_piece\" (\n                    \"id\",\n                    \"created\",\n                    \"updated\",\n                    \"pieceName\",\n                    \"mcpId\",\n                    \"connectionId\",\n                    \"status\"\n                ) VALUES (?, ?, ?, ?, ?, ?, ?)\n            ", [pieceId, connection.created, connection.updated, connection.pieceName, connection.mcpId, connection.id, 'ENABLED'])];
                    case 8:
                        _a.sent();
                        _a.label = 9;
                    case 9:
                        _i++;
                        return [3 /*break*/, 7];
                    case 10: 
                    // Drop mcpId column from app_connection by recreating the table without it
                    // Get existing fields and constraints info (simplified approach)
                    return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"temporary_app_connection\" (\n                \"id\" varchar(21) PRIMARY KEY NOT NULL,\n                \"created\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"updated\" datetime NOT NULL DEFAULT (datetime('now')),\n                \"pieceName\" varchar NOT NULL,\n                \"value\" text NOT NULL,\n                \"type\" varchar NOT NULL,\n                \"status\" varchar NOT NULL DEFAULT ('ACTIVE'),\n                \"ownerId\" varchar,\n                \"displayName\" varchar NOT NULL,\n                \"externalId\" varchar NOT NULL,\n                \"platformId\" varchar NOT NULL,\n                \"projectIds\" text NOT NULL,\n                \"scope\" varchar NOT NULL,\n                \"metadata\" text,\n                CONSTRAINT \"fk_app_connection_owner_id\" FOREIGN KEY (\"ownerId\") REFERENCES \"user\" (\"id\") ON DELETE SET NULL ON UPDATE NO ACTION\n            )\n        ")
                        // Copy data from the original table to the temporary table, excluding mcpId
                    ];
                    case 11:
                        // Drop mcpId column from app_connection by recreating the table without it
                        // Get existing fields and constraints info (simplified approach)
                        _a.sent();
                        // Copy data from the original table to the temporary table, excluding mcpId
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"temporary_app_connection\" (\n                \"id\",\n                \"created\",\n                \"updated\",\n                \"pieceName\",\n                \"value\",\n                \"type\",\n                \"status\",\n                \"ownerId\",\n                \"displayName\",\n                \"externalId\",\n                \"platformId\",\n                \"projectIds\",\n                \"scope\",\n                \"metadata\"\n            )\n            SELECT \n                \"id\",\n                \"created\",\n                \"updated\",\n                \"pieceName\",\n                \"value\",\n                \"type\",\n                \"status\",\n                \"ownerId\",\n                \"displayName\",\n                \"externalId\",\n                \"platformId\",\n                \"projectIds\",\n                \"scope\",\n                \"metadata\"\n            FROM \"app_connection\"\n        ")
                            // Drop the original table
                        ];
                    case 12:
                        // Copy data from the original table to the temporary table, excluding mcpId
                        _a.sent();
                        // Drop the original table
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"app_connection\"\n        ")
                            // Rename the temporary table to the original name
                        ];
                    case 13:
                        // Drop the original table
                        _a.sent();
                        // Rename the temporary table to the original name
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"temporary_app_connection\" RENAME TO \"app_connection\"\n        ")
                            // Recreate the indexes
                        ];
                    case 14:
                        // Rename the temporary table to the original name
                        _a.sent();
                        // Recreate the indexes
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_app_connection_platform_id\" ON \"app_connection\" (\"platformId\")\n        ")];
                    case 15:
                        // Recreate the indexes
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_app_connection_owner_id\" ON \"app_connection\" (\"ownerId\")\n        ")];
                    case 16:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_app_connection_project_ids_and_external_id\" ON \"app_connection\" (\"projectIds\", \"externalId\")\n        ")];
                    case 17:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    AddMcpPieceSqlite1744822233873.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: 
                    // Add back the old mcpId column
                    return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"app_connection\"\n            ADD COLUMN \"mcpId\" varchar(21)\n        ")
                        // Copy data back from mcp_piece to app_connection
                    ];
                    case 1:
                        // Add back the old mcpId column
                        _a.sent();
                        // Copy data back from mcp_piece to app_connection
                        return [4 /*yield*/, queryRunner.query("\n            UPDATE \"app_connection\" \n            SET \"mcpId\" = (\n                SELECT \"mcpId\" \n                FROM \"mcp_piece\" \n                WHERE \"app_connection\".\"id\" = \"mcp_piece\".\"connectionId\"\n            )\n            WHERE EXISTS (\n                SELECT 1 \n                FROM \"mcp_piece\" \n                WHERE \"app_connection\".\"id\" = \"mcp_piece\".\"connectionId\"\n            )\n        ")
                            // Create index for mcpId
                        ];
                    case 2:
                        // Copy data back from mcp_piece to app_connection
                        _a.sent();
                        // Create index for mcpId
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_app_connection_mcp_id\" ON \"app_connection\" (\"mcpId\")\n        ")
                            // Drop the mcp_piece table with all its constraints and indices
                        ];
                    case 3:
                        // Create index for mcpId
                        _a.sent();
                        // Drop the mcp_piece table with all its constraints and indices
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE IF EXISTS \"mcp_piece\"\n        ")];
                    case 4:
                        // Drop the mcp_piece table with all its constraints and indices
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return AddMcpPieceSqlite1744822233873;
}());
exports.AddMcpPieceSqlite1744822233873 = AddMcpPieceSqlite1744822233873;
