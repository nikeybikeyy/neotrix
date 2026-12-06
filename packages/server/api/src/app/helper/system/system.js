"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.system = void 0;
var os_1 = __importDefault(require("os"));
var path_1 = __importDefault(require("path"));
var server_shared_1 = require("@neotrix/server-shared");
var shared_1 = require("@neotrix/shared");
var systemPropDefaultValues = (_a = {},
    _a[server_shared_1.AppSystemProp.API_RATE_LIMIT_AUTHN_ENABLED] = 'true',
    _a[server_shared_1.AppSystemProp.API_RATE_LIMIT_AUTHN_MAX] = '50',
    _a[server_shared_1.AppSystemProp.API_RATE_LIMIT_AUTHN_WINDOW] = '1 minute',
    _a[server_shared_1.AppSystemProp.PM2_ENABLED] = 'false',
    _a[server_shared_1.AppSystemProp.CLIENT_REAL_IP_HEADER] = 'x-real-ip',
    _a[server_shared_1.AppSystemProp.CLOUD_AUTH_ENABLED] = 'true',
    _a[server_shared_1.AppSystemProp.CONFIG_PATH] = path_1.default.join(os_1.default.homedir(), '.neotrix'),
    _a[server_shared_1.AppSystemProp.DB_TYPE] = server_shared_1.DatabaseType.POSTGRES,
    _a[server_shared_1.AppSystemProp.EDITION] = shared_1.NtEdition.COMMUNITY,
    _a[server_shared_1.AppSystemProp.APP_WEBHOOK_SECRETS] = '{}',
    _a[server_shared_1.WorkerSystemProp.CONTAINER_TYPE] = server_shared_1.ContainerType.WORKER_AND_APP,
    _a[server_shared_1.AppSystemProp.EXECUTION_DATA_RETENTION_DAYS] = '30',
    _a[server_shared_1.AppSystemProp.PAUSED_FLOW_TIMEOUT_DAYS] = '30',
    _a[server_shared_1.AppSystemProp.PIECES_SYNC_MODE] = shared_1.PieceSyncMode.OFFICIAL_AUTO,
    _a[server_shared_1.AppSystemProp.ENVIRONMENT] = 'prod',
    _a[server_shared_1.AppSystemProp.EXECUTION_MODE] = shared_1.ExecutionMode.UNSANDBOXED,
    _a[server_shared_1.WorkerSystemProp.WORKER_CONCURRENCY] = '5',
    _a[server_shared_1.AppSystemProp.WEBHOOK_TIMEOUT_SECONDS] = '30',
    _a[server_shared_1.AppSystemProp.LOAD_TRANSLATIONS_FOR_DEV_PIECES] = 'false',
    _a[server_shared_1.AppSystemProp.LOG_LEVEL] = 'info',
    _a[server_shared_1.AppSystemProp.LOG_PRETTY] = 'false',
    _a[server_shared_1.AppSystemProp.S3_USE_SIGNED_URLS] = 'false',
    _a[server_shared_1.AppSystemProp.MAX_FILE_SIZE_MB] = '4',
    _a[server_shared_1.AppSystemProp.FILE_STORAGE_LOCATION] = shared_1.FileLocation.DB,
    _a[server_shared_1.AppSystemProp.SANDBOX_MEMORY_LIMIT] = '1048576',
    _a[server_shared_1.AppSystemProp.FLOW_TIMEOUT_SECONDS] = '600',
    _a[server_shared_1.AppSystemProp.TRIGGER_TIMEOUT_SECONDS] = '60',
    _a[server_shared_1.AppSystemProp.RUNS_METADATA_UPDATE_CONCURRENCY] = '10',
    _a[server_shared_1.AppSystemProp.TRIGGER_HOOKS_TIMEOUT_SECONDS] = '180',
    _a[server_shared_1.AppSystemProp.REDIS_FAILED_JOB_RETENTION_DAYS] = '30',
    _a[server_shared_1.AppSystemProp.REDIS_FAILED_JOB_RETENTION_MAX_COUNT] = '100000',
    _a[server_shared_1.AppSystemProp.TELEMETRY_ENABLED] = 'true',
    _a[server_shared_1.AppSystemProp.REDIS_TYPE] = server_shared_1.RedisType.STANDALONE,
    _a[server_shared_1.AppSystemProp.TEMPLATES_SOURCE_URL] = 'https://cloud.neotrix.ai/api/v1/templates',
    _a[server_shared_1.AppSystemProp.TRIGGER_DEFAULT_POLL_INTERVAL] = '5',
    _a[server_shared_1.AppSystemProp.MAX_CONCURRENT_JOBS_PER_PROJECT] = '100',
    _a[server_shared_1.AppSystemProp.PROJECT_RATE_LIMITER_ENABLED] = 'false',
    _a[server_shared_1.AppSystemProp.MAX_RECORDS_PER_TABLE] = '1500',
    _a[server_shared_1.AppSystemProp.MAX_FIELDS_PER_TABLE] = '15',
    _a[server_shared_1.AppSystemProp.ENABLE_FLOW_ON_PUBLISH] = 'true',
    _a[server_shared_1.AppSystemProp.ISSUE_ARCHIVE_DAYS] = '7',
    _a[server_shared_1.AppSystemProp.POSTGRES_IDLE_TIMEOUT_MS] = '300000',
    _a);
var globalLogger;
exports.system = {
    globalLogger: function () {
        var _a, _b;
        if ((0, shared_1.isNil)(globalLogger)) {
            var logLevel = (_a = this.get(server_shared_1.AppSystemProp.LOG_LEVEL)) !== null && _a !== void 0 ? _a : 'info';
            var logPretty = (_b = this.getBoolean(server_shared_1.AppSystemProp.LOG_PRETTY)) !== null && _b !== void 0 ? _b : false;
            var lokiUrl = this.get(server_shared_1.AppSystemProp.LOKI_URL);
            var lokiPassword = this.get(server_shared_1.AppSystemProp.LOKI_PASSWORD);
            var lokiUsername = this.get(server_shared_1.AppSystemProp.LOKI_USERNAME);
            var hyperdxToken = this.get(server_shared_1.AppSystemProp.HYPERDX_TOKEN);
            globalLogger = server_shared_1.pinoLogging.initLogger(logLevel, logPretty, {
                url: lokiUrl,
                password: lokiPassword,
                username: lokiUsername,
            }, {
                token: hyperdxToken,
            });
        }
        return globalLogger;
    },
    get: function (prop) {
        return getEnvVarOrReturnDefaultValue(prop);
    },
    getNumberOrThrow: function (prop) {
        var value = exports.system.getNumber(prop);
        if ((0, shared_1.isNil)(value)) {
            throw new shared_1.NeoTrixError({
                code: shared_1.ErrorCode.SYSTEM_PROP_NOT_DEFINED,
                params: {
                    prop: prop,
                },
            }, "System property NT_".concat(prop, " is not defined, please check the documentation"));
        }
        return value;
    },
    getNumber: function (prop) {
        var stringNumber = getEnvVarOrReturnDefaultValue(prop);
        if (!stringNumber) {
            return null;
        }
        var parsedNumber = Number.parseInt(stringNumber, 10);
        if (Number.isNaN(parsedNumber)) {
            return null;
        }
        return parsedNumber;
    },
    getBoolean: function (prop) {
        var value = getEnvVarOrReturnDefaultValue(prop);
        if ((0, shared_1.isNil)(value)) {
            return undefined;
        }
        return value === 'true';
    },
    getBooleanOrThrow: function (prop) {
        var value = this.getBoolean(prop);
        if ((0, shared_1.isNil)(value)) {
            throw new shared_1.NeoTrixError({
                code: shared_1.ErrorCode.SYSTEM_PROP_NOT_DEFINED,
                params: {
                    prop: prop,
                },
            }, "System property NT_".concat(prop, " is not defined, please check the documentation"));
        }
        return value;
    },
    getList: function (prop) {
        var values = getEnvVarOrReturnDefaultValue(prop);
        if ((0, shared_1.isNil)(values)) {
            return [];
        }
        return values.split(',').map(function (value) { return value.trim(); });
    },
    getOrThrow: function (prop) {
        var value = getEnvVarOrReturnDefaultValue(prop);
        if (value === undefined) {
            throw new shared_1.NeoTrixError({
                code: shared_1.ErrorCode.SYSTEM_PROP_NOT_DEFINED,
                params: {
                    prop: prop,
                },
            }, "System property NT_".concat(prop, " is not defined, please check the documentation"));
        }
        return value;
    },
    getEdition: function () {
        return this.getOrThrow(server_shared_1.AppSystemProp.EDITION);
    },
    isWorker: function () {
        return [server_shared_1.ContainerType.WORKER, server_shared_1.ContainerType.WORKER_AND_APP].includes(this.getOrThrow(server_shared_1.WorkerSystemProp.CONTAINER_TYPE));
    },
    isApp: function () {
        return [server_shared_1.ContainerType.APP, server_shared_1.ContainerType.WORKER_AND_APP].includes(this.getOrThrow(server_shared_1.WorkerSystemProp.CONTAINER_TYPE));
    },
};
var getEnvVarOrReturnDefaultValue = function (prop) {
    var _a;
    return (_a = server_shared_1.environmentVariables.getEnvironment(prop)) !== null && _a !== void 0 ? _a : systemPropDefaultValues[prop];
};
