"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.distributedStore = exports.distributedLock = exports.redisConnections = void 0;
var server_shared_1 = require("@neotrix/server-shared");
var system_1 = require("../helper/system/system");
exports.redisConnections = (0, server_shared_1.redisConnectionFactory)(function () {
    var _a;
    return {
        REDIS_TYPE: system_1.system.get(server_shared_1.AppSystemProp.REDIS_TYPE) || server_shared_1.RedisType.STANDALONE,
        REDIS_SSL_CA_FILE: system_1.system.get(server_shared_1.AppSystemProp.REDIS_SSL_CA_FILE),
        REDIS_DB: (_a = system_1.system.getNumber(server_shared_1.AppSystemProp.REDIS_DB)) !== null && _a !== void 0 ? _a : undefined,
        REDIS_HOST: system_1.system.get(server_shared_1.AppSystemProp.REDIS_HOST),
        REDIS_PASSWORD: system_1.system.get(server_shared_1.AppSystemProp.REDIS_PASSWORD),
        REDIS_PORT: system_1.system.get(server_shared_1.AppSystemProp.REDIS_PORT),
        REDIS_URL: system_1.system.get(server_shared_1.AppSystemProp.REDIS_URL),
        REDIS_USER: system_1.system.get(server_shared_1.AppSystemProp.REDIS_USER),
        REDIS_USE_SSL: system_1.system.get(server_shared_1.AppSystemProp.REDIS_USE_SSL) === 'true',
        REDIS_SENTINEL_ROLE: system_1.system.get(server_shared_1.AppSystemProp.REDIS_SENTINEL_ROLE),
        REDIS_SENTINEL_HOSTS: system_1.system.get(server_shared_1.AppSystemProp.REDIS_SENTINEL_HOSTS),
        REDIS_SENTINEL_NAME: system_1.system.get(server_shared_1.AppSystemProp.REDIS_SENTINEL_NAME),
    };
});
exports.distributedLock = (0, server_shared_1.distributedLockFactory)(exports.redisConnections.create);
exports.distributedStore = (0, server_shared_1.distributedStoreFactory)(exports.redisConnections.useExisting);
