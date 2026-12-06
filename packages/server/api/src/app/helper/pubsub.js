"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.pubsub = void 0;
var server_shared_1 = require("@neotrix/server-shared");
var redis_connections_1 = require("../database/redis-connections");
exports.pubsub = (0, server_shared_1.pubsubFactory)(redis_connections_1.redisConnections.create);
