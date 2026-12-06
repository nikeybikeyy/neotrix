"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createPGliteDataSource = void 0;
var node_fs_1 = require("node:fs");
var node_path_1 = __importDefault(require("node:path"));
var server_shared_1 = require("@neotrix/server-shared");
var shared_1 = require("@neotrix/shared");
var pglite_1 = require("@electric-sql/pglite");
var typeorm_1 = require("typeorm");
var typeorm_pglite_1 = require("typeorm-pglite");
var system_1 = require("../helper/system/system");
var database_connection_1 = require("./database-connection");
var postgres_connection_1 = require("./postgres-connection");
var getPGliteDataPathFromDisk = function () {
    var apConfigDirectoryPath = system_1.system.getOrThrow(server_shared_1.AppSystemProp.CONFIG_PATH);
    var pgliteDataPath = node_path_1.default.resolve(node_path_1.default.join(apConfigDirectoryPath, 'pglite'));
    (0, node_fs_1.mkdirSync)(pgliteDataPath, { recursive: true });
    return pgliteDataPath;
};
var getPGliteDataPath = function () {
    var env = system_1.system.getOrThrow(server_shared_1.AppSystemProp.ENVIRONMENT);
    if (env === shared_1.NtEnvironment.TESTING) {
        return undefined; // In-memory mode
    }
    return getPGliteDataPathFromDisk();
};
var createPGliteDataSource = function () {
    var _a, _b;
    var edition = system_1.system.getEdition();
    var env = system_1.system.getOrThrow(server_shared_1.AppSystemProp.ENVIRONMENT);
    if (edition !== shared_1.NtEdition.COMMUNITY && env !== shared_1.NtEnvironment.TESTING) {
        throw new Error("Edition ".concat(edition, " not supported in pglite mode in ").concat(env, " environment"));
    }
    var dataPath = getPGliteDataPath();
    return new typeorm_1.DataSource(__assign({ type: 'postgres', driver: new typeorm_pglite_1.PGliteDriver(__assign(__assign({}, (0, shared_1.spreadIfDefined)('dataDir', dataPath)), { serializers: (_a = {},
                _a[pglite_1.types.BOOL] = function (val) {
                    if (val === true || val === 'true' || val === 1)
                        return 'TRUE';
                    if (val === false || val === 'false' || val === 0)
                        return 'FALSE';
                    return String(val);
                },
                _a), parsers: (_b = {},
                _b[pglite_1.types.BYTEA] = function (val) {
                    if (val instanceof Buffer) {
                        return val;
                    }
                    if (typeof val === 'string') {
                        if (val.startsWith('\\x')) {
                            return Buffer.from(val.slice(2), 'hex');
                        }
                        return Buffer.from(val);
                    }
                    if (val && typeof val === 'object' && 'length' in val) {
                        return Buffer.from(val);
                    }
                    throw new Error("Unexpected bytea value type: ".concat(typeof val));
                },
                _b) })).driver, migrationsRun: true, migrationsTransactionMode: 'each', migrations: (0, postgres_connection_1.getMigrations)(), synchronize: false }, database_connection_1.commonProperties));
};
exports.createPGliteDataSource = createPGliteDataSource;
