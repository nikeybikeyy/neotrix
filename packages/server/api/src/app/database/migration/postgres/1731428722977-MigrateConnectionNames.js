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
exports.MigrateConnectionNames1731428722977 = void 0;
var system_1 = require("../../../helper/system/system");
var log = system_1.system.globalLogger();
var MigrateConnectionNames1731428722977 = /** @class */ (function () {
    function MigrateConnectionNames1731428722977() {
        this.name = 'MigrateConnectionNames1731428722977';
    }
    MigrateConnectionNames1731428722977.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        log.info({
                            name: this.name,
                        }, 'up');
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"app_connection\" DROP CONSTRAINT \"fk_app_connection_app_project_id\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_app_connection_project_id_and_name\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"app_connection\"\n            RENAME COLUMN \"name\" TO \"externalId\"\n        ")
                            // Add projectIds and populate it with projectId as the first element
                        ];
                    case 3:
                        _a.sent();
                        // Add projectIds and populate it with projectId as the first element
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"app_connection\"\n            ADD \"projectIds\" character varying array\n        ")];
                    case 4:
                        // Add projectIds and populate it with projectId as the first element
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            UPDATE \"app_connection\"\n            SET \"projectIds\" = ARRAY[\"projectId\"]\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"app_connection\"\n            ALTER COLUMN \"projectIds\" SET NOT NULL\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"app_connection\" DROP COLUMN \"projectId\"\n        ")
                            // Add display name
                        ];
                    case 7:
                        _a.sent();
                        // Add display name
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"app_connection\"\n            ADD \"displayName\" character varying\n        ")];
                    case 8:
                        // Add display name
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            UPDATE \"app_connection\"\n            SET \"displayName\" = \"externalId\"\n        ")];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"app_connection\"\n            ALTER COLUMN \"displayName\" SET NOT NULL\n        ")
                            // Add platform id
                        ];
                    case 10:
                        _a.sent();
                        // Add platform id
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"app_connection\"\n            ADD \"platformId\" character varying\n        ")];
                    case 11:
                        // Add platform id
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            UPDATE \"app_connection\" ac\n            SET \"platformId\" = p.\"platformId\"\n            FROM \"project\" p\n            WHERE ac.\"projectIds\" && ARRAY[p.\"id\"]\n        ")];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"app_connection\"\n            ALTER COLUMN \"platformId\" SET NOT NULL\n        ")
                            // Add Not Null Scope
                        ];
                    case 13:
                        _a.sent();
                        // Add Not Null Scope
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"app_connection\"\n            ADD \"scope\" character varying\n        ")];
                    case 14:
                        // Add Not Null Scope
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            UPDATE \"app_connection\"\n            SET \"scope\" = 'PROJECT'\n        ")];
                    case 15:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"app_connection\"\n            ALTER COLUMN \"scope\" SET NOT NULL\n        ")];
                    case 16:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_app_connection_project_ids_and_external_id\" ON \"app_connection\" (\"projectIds\", \"externalId\")\n        ")];
                    case 17:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_app_connection_platform_id\" ON \"app_connection\" (\"platformId\")\n        ")];
                    case 18:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    MigrateConnectionNames1731428722977.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        log.info({
                            name: this.name,
                        }, 'down');
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_app_connection_platform_id\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_app_connection_project_ids_and_external_id\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"app_connection\" DROP COLUMN \"scope\"\n        ")
                            // Add projectId column
                        ];
                    case 3:
                        _a.sent();
                        // Add projectId column
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"app_connection\"\n            ADD COLUMN \"projectId\" character varying(21)\n        ")];
                    case 4:
                        // Add projectId column
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            UPDATE \"app_connection\"\n            SET \"projectId\" = \"projectIds\"[1]\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"app_connection\"\n            ALTER COLUMN \"projectId\" SET NOT NULL\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"app_connection\" DROP COLUMN \"projectIds\"\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"app_connection\" DROP COLUMN \"platformId\"\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"app_connection\" DROP COLUMN \"displayName\"\n        ")];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"app_connection\"\n            RENAME COLUMN \"externalId\" TO \"name\"\n        ")];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_app_connection_project_id_and_name\" ON \"app_connection\" (\"name\", \"projectId\")\n        ")];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"app_connection\"\n            ADD CONSTRAINT \"fk_app_connection_app_project_id\" FOREIGN KEY (\"projectId\") REFERENCES \"project\"(\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n        ")];
                    case 12:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return MigrateConnectionNames1731428722977;
}());
exports.MigrateConnectionNames1731428722977 = MigrateConnectionNames1731428722977;
