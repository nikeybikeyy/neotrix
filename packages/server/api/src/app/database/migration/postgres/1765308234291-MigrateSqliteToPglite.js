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
exports.MigrateSqliteToPglite1765308234291 = void 0;
var server_shared_1 = require("@neotrix/server-shared");
var shared_1 = require("@neotrix/shared");
var system_1 = require("../../../helper/system/system");
var sqlite_connection_1 = require("../../sqlite-connection");
var log = system_1.system.globalLogger();
var MigrateSqliteToPglite1765308234291 = /** @class */ (function () {
    function MigrateSqliteToPglite1765308234291() {
        this.name = 'MigrateSqliteToPglite1765308234291';
    }
    MigrateSqliteToPglite1765308234291.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var databaseType, environment, hasData, sqliteDataSource, sqliteHasData, entities, sortedEntities, _i, sortedEntities_1, entity, error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        databaseType = system_1.system.get(server_shared_1.AppSystemProp.DB_TYPE);
                        environment = system_1.system.get(server_shared_1.AppSystemProp.ENVIRONMENT);
                        if (databaseType !== server_shared_1.DatabaseType.PGLITE || environment === shared_1.NtEnvironment.TESTING) {
                            log.info('[MigrateSqliteToPglite] Skipping - not PGLite or in testing mode');
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, this.hasExistingData(queryRunner)];
                    case 1:
                        hasData = _a.sent();
                        if (hasData) {
                            log.info('[MigrateSqliteToPglite] Skipping - PGLite already has data');
                            return [2 /*return*/];
                        }
                        log.info('[MigrateSqliteToPglite] Starting SQLite to PGLite data migration...');
                        _a.label = 2;
                    case 2:
                        _a.trys.push([2, 13, , 14]);
                        sqliteDataSource = (0, sqlite_connection_1.createSqlLiteDataSourceForMigrations)();
                        return [4 /*yield*/, sqliteDataSource.initialize()];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, sqliteDataSource.runMigrations()];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, this.sqliteHasData(sqliteDataSource)];
                    case 5:
                        sqliteHasData = _a.sent();
                        if (!!sqliteHasData) return [3 /*break*/, 7];
                        log.info('[MigrateSqliteToPglite] SQLite database is empty, nothing to migrate');
                        return [4 /*yield*/, sqliteDataSource.destroy()];
                    case 6:
                        _a.sent();
                        return [2 /*return*/];
                    case 7:
                        entities = queryRunner.connection.entityMetadatas;
                        sortedEntities = this.sortEntitiesByDependencies(entities);
                        _i = 0, sortedEntities_1 = sortedEntities;
                        _a.label = 8;
                    case 8:
                        if (!(_i < sortedEntities_1.length)) return [3 /*break*/, 11];
                        entity = sortedEntities_1[_i];
                        return [4 /*yield*/, this.copyTableData(sqliteDataSource, queryRunner, entity)];
                    case 9:
                        _a.sent();
                        _a.label = 10;
                    case 10:
                        _i++;
                        return [3 /*break*/, 8];
                    case 11: return [4 /*yield*/, sqliteDataSource.destroy()];
                    case 12:
                        _a.sent();
                        log.info('[MigrateSqliteToPglite] SQLite to PGLite migration completed successfully');
                        return [3 /*break*/, 14];
                    case 13:
                        error_1 = _a.sent();
                        log.error({ error: error_1 }, '[MigrateSqliteToPglite] Failed to migrate data from SQLite');
                        throw error_1;
                    case 14: return [2 /*return*/];
                }
            });
        });
    };
    MigrateSqliteToPglite1765308234291.prototype.down = function (_queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                log.info('[MigrateSqliteToPglite] Down migration - no action (data migration is one-way)');
                return [2 /*return*/];
            });
        });
    };
    MigrateSqliteToPglite1765308234291.prototype.hasExistingData = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query('SELECT 1 FROM project LIMIT 1')];
                    case 1:
                        result = _a.sent();
                        return [2 /*return*/, result.length > 0];
                }
            });
        });
    };
    MigrateSqliteToPglite1765308234291.prototype.sqliteHasData = function (sqliteDataSource) {
        return __awaiter(this, void 0, void 0, function () {
            var result, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, sqliteDataSource.query('SELECT 1 FROM project LIMIT 1')];
                    case 1:
                        result = _b.sent();
                        return [2 /*return*/, result.length > 0];
                    case 2:
                        _a = _b.sent();
                        return [2 /*return*/, false];
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    MigrateSqliteToPglite1765308234291.prototype.sortEntitiesByDependencies = function (entities) {
        var sorted = [];
        var visited = new Set();
        var visiting = new Set();
        var entityMap = new Map();
        for (var _i = 0, entities_1 = entities; _i < entities_1.length; _i++) {
            var entity = entities_1[_i];
            entityMap.set(entity.tableName, entity);
        }
        var visit = function (entity) {
            if (visited.has(entity.tableName)) {
                return;
            }
            if (visiting.has(entity.tableName)) {
                return; // Circular dependency, skip
            }
            visiting.add(entity.tableName);
            for (var _i = 0, _a = entity.foreignKeys; _i < _a.length; _i++) {
                var foreignKey = _a[_i];
                var referencedTable = foreignKey.referencedTablePath;
                var referencedEntity = entityMap.get(referencedTable);
                if (referencedEntity && referencedEntity.tableName !== entity.tableName) {
                    visit(referencedEntity);
                }
            }
            visiting.delete(entity.tableName);
            visited.add(entity.tableName);
            sorted.push(entity);
        };
        for (var _a = 0, entities_2 = entities; _a < entities_2.length; _a++) {
            var entity = entities_2[_a];
            visit(entity);
        }
        return sorted;
    };
    MigrateSqliteToPglite1765308234291.prototype.copyTableData = function (sqliteDataSource, queryRunner, entity) {
        return __awaiter(this, void 0, void 0, function () {
            var tableName, rows, error_2, transformedRows, BATCH_SIZE, repository, i, batch;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        tableName = entity.tableName;
                        log.info("[MigrateSqliteToPglite] Migrating table: ".concat(tableName));
                        rows = [];
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, sqliteDataSource.query("SELECT * FROM \"".concat(tableName, "\""))];
                    case 2:
                        rows = _a.sent();
                        return [3 /*break*/, 4];
                    case 3:
                        error_2 = _a.sent();
                        if (error_2 instanceof Error && error_2.message.includes('no such table')) {
                            log.info("[MigrateSqliteToPglite] Table ".concat(tableName, " does not exist in SQLite, skipping"));
                            return [2 /*return*/];
                        }
                        throw error_2;
                    case 4:
                        if (rows.length === 0) {
                            log.info("[MigrateSqliteToPglite] Table ".concat(tableName, " is empty, skipping"));
                            return [2 /*return*/];
                        }
                        log.info("[MigrateSqliteToPglite] Copying ".concat(rows.length, " rows from ").concat(tableName));
                        transformedRows = rows.map(function (row) { return _this.transformRowForPostgres(row, entity); });
                        // Disable foreign key checks for the migration
                        return [4 /*yield*/, queryRunner.query('SET LOCAL session_replication_role = replica')];
                    case 5:
                        // Disable foreign key checks for the migration
                        _a.sent();
                        BATCH_SIZE = 100;
                        repository = queryRunner.connection.getRepository(entity.target);
                        i = 0;
                        _a.label = 6;
                    case 6:
                        if (!(i < transformedRows.length)) return [3 /*break*/, 9];
                        batch = transformedRows.slice(i, i + BATCH_SIZE);
                        return [4 /*yield*/, repository.upsert(batch, { conflictPaths: ['id'] })];
                    case 7:
                        _a.sent();
                        _a.label = 8;
                    case 8:
                        i += BATCH_SIZE;
                        return [3 /*break*/, 6];
                    case 9:
                        log.info("[MigrateSqliteToPglite] Successfully migrated ".concat(rows.length, " rows to ").concat(tableName));
                        return [2 /*return*/];
                }
            });
        });
    };
    MigrateSqliteToPglite1765308234291.prototype.transformRowForPostgres = function (row, entity) {
        var transformed = {};
        for (var _i = 0, _a = entity.columns; _i < _a.length; _i++) {
            var column = _a[_i];
            var columnName = column.databaseName;
            var propertyName = column.propertyName;
            var value = row[columnName];
            if (value === undefined) {
                continue;
            }
            if ((column.type === 'json' || column.type === 'jsonb') && typeof value === 'string') {
                try {
                    value = JSON.parse(value);
                }
                catch (_b) {
                    // Keep original value if parsing fails
                }
            }
            if (column.isArray && typeof value === 'string') {
                value = value === '' ? [] : value.split(',');
            }
            if (column.type === Boolean || column.type === 'boolean') {
                value = value === 1 || value === '1' || value === true;
            }
            transformed[propertyName] = value;
        }
        return transformed;
    };
    return MigrateSqliteToPglite1765308234291;
}());
exports.MigrateSqliteToPglite1765308234291 = MigrateSqliteToPglite1765308234291;
