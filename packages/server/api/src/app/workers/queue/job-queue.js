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
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.jobQueue = void 0;
var server_shared_1 = require("@neotrix/server-shared");
var shared_1 = require("@neotrix/shared");
var bullmq_1 = require("bullmq");
var bullmq_otel_1 = require("bullmq-otel");
var redis_connections_1 = require("../../database/redis-connections");
var platform_dedicated_workers_1 = require("../../ee/platform/platform-plan/platform-dedicated-workers");
var system_1 = require("../../helper/system/system");
var queue_manager_1 = require("./queue-manager");
var EIGHT_MINUTES_IN_MILLISECONDS = (0, server_shared_1.apDayjsDuration)(8, 'minute').asMilliseconds();
var REDIS_FAILED_JOB_RETENTION_DAYS = (0, server_shared_1.apDayjsDuration)(system_1.system.getNumberOrThrow(server_shared_1.AppSystemProp.REDIS_FAILED_JOB_RETENTION_DAYS), 'day').asSeconds();
var REDIS_FAILED_JOB_RETRY_COUNT = system_1.system.getNumberOrThrow(server_shared_1.AppSystemProp.REDIS_FAILED_JOB_RETENTION_MAX_COUNT);
var CHILD_RUNS_KEY = function (parentRunId) { return "child_runs:".concat(parentRunId); };
var dedicatedWorkersQueues = new Map();
var jobQueue = function (log) { return ({
    init: function () {
        return __awaiter(this, void 0, void 0, function () {
            var platformIdsWithDedicatedWorkers;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, platform_dedicated_workers_1.dedicatedWorkers)(log).getPlatformIds()];
                    case 1:
                        platformIdsWithDedicatedWorkers = _a.sent();
                        return [4 /*yield*/, Promise.all(__spreadArray(__spreadArray([], platformIdsWithDedicatedWorkers.map(function (platformId) { return __awaiter(_this, void 0, void 0, function () {
                                var queueName, queue;
                                return __generator(this, function (_a) {
                                    switch (_a.label) {
                                        case 0: return [4 /*yield*/, getQueueName(platformId, log)];
                                        case 1:
                                            queueName = _a.sent();
                                            return [4 /*yield*/, ensureQueueExists({ log: log, queueName: queueName })];
                                        case 2:
                                            queue = _a.sent();
                                            dedicatedWorkersQueues.set(queueName, queue);
                                            return [2 /*return*/];
                                    }
                                });
                            }); }), true), [
                                ensureQueueExists({ log: log, queueName: server_shared_1.QueueName.WORKER_JOBS }),
                            ], false))];
                    case 2:
                        _a.sent();
                        log.info('[jobQueue#init] Dynamic queue system initialized');
                        return [2 /*return*/];
                }
            });
        });
    },
    promoteChildRuns: function (jobId) {
        return __awaiter(this, void 0, void 0, function () {
            var redisConnection, childRunData, _i, childRunData_1, _a, jobId_1, platformId, queueName, queue, job;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, redis_connections_1.redisConnections.useExisting()];
                    case 1:
                        redisConnection = _b.sent();
                        return [4 /*yield*/, redisConnection.smembers(CHILD_RUNS_KEY(jobId))];
                    case 2:
                        childRunData = (_b.sent()).map(function (childRunData) { return JSON.parse(childRunData); });
                        log.info({
                            jobId: jobId,
                            childRunData: childRunData,
                        }, '[jobQueue#promoteChildRuns] Promoting child runs');
                        _i = 0, childRunData_1 = childRunData;
                        _b.label = 3;
                    case 3:
                        if (!(_i < childRunData_1.length)) return [3 /*break*/, 9];
                        _a = childRunData_1[_i], jobId_1 = _a.jobId, platformId = _a.platformId;
                        return [4 /*yield*/, getQueueName(platformId, log)];
                    case 4:
                        queueName = _b.sent();
                        return [4 /*yield*/, ensureQueueExists({ log: log, queueName: queueName })];
                    case 5:
                        queue = _b.sent();
                        return [4 /*yield*/, queue.getJob(jobId_1)];
                    case 6:
                        job = _b.sent();
                        if (!!(0, shared_1.isNil)(job)) return [3 /*break*/, 8];
                        return [4 /*yield*/, job.promote()];
                    case 7:
                        _b.sent();
                        _b.label = 8;
                    case 8:
                        _i++;
                        return [3 /*break*/, 3];
                    case 9: return [4 /*yield*/, redisConnection.del(CHILD_RUNS_KEY(jobId))];
                    case 10:
                        _b.sent();
                        return [2 /*return*/];
                }
            });
        });
    },
    add: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var type, data, platformId, queueName, queue, _a, dependOnJobId, redisConnection, childRunData;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        type = params.type, data = params.data;
                        platformId = data.platformId;
                        return [4 /*yield*/, getQueueName(platformId, log)];
                    case 1:
                        queueName = _b.sent();
                        return [4 /*yield*/, ensureQueueExists({ log: log, queueName: queueName })];
                    case 2:
                        queue = _b.sent();
                        _a = type;
                        switch (_a) {
                            case queue_manager_1.JobType.REPEATING: return [3 /*break*/, 3];
                            case queue_manager_1.JobType.ONE_TIME: return [3 /*break*/, 5];
                        }
                        return [3 /*break*/, 10];
                    case 3: return [4 /*yield*/, queue.upsertJobScheduler(data.flowVersionId, {
                            pattern: params.scheduleOptions.cronExpression,
                            tz: params.scheduleOptions.timezone,
                        }, {
                            name: data.flowVersionId,
                            data: data,
                            opts: {
                                priority: shared_1.JOB_PRIORITY[(0, shared_1.getDefaultJobPriority)(data)],
                            },
                        })];
                    case 4:
                        _b.sent();
                        return [3 /*break*/, 10];
                    case 5:
                        dependOnJobId = params.dependOnJobId;
                        if (!!(0, shared_1.isNil)(dependOnJobId)) return [3 /*break*/, 8];
                        return [4 /*yield*/, redis_connections_1.redisConnections.useExisting()];
                    case 6:
                        redisConnection = _b.sent();
                        childRunData = {
                            jobId: params.id,
                            platformId: platformId,
                        };
                        return [4 /*yield*/, redisConnection.sadd(CHILD_RUNS_KEY(dependOnJobId), JSON.stringify(childRunData))];
                    case 7:
                        _b.sent();
                        _b.label = 8;
                    case 8: return [4 /*yield*/, queue.add(params.id, data, {
                            priority: shared_1.JOB_PRIORITY[(0, shared_1.getDefaultJobPriority)(data)],
                            delay: !(0, shared_1.isNil)(dependOnJobId) ? (0, server_shared_1.apDayjsDuration)(1, 'year').asMilliseconds() : params.delay,
                            jobId: params.id,
                        })];
                    case 9:
                        _b.sent();
                        return [3 /*break*/, 10];
                    case 10: return [2 /*return*/];
                }
            });
        });
    },
    removeRepeatingJob: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var allQueues;
            var flowVersionId = _b.flowVersionId;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        allQueues = __spreadArray([], dedicatedWorkersQueues.values(), true).filter(function (queue) { return !(0, shared_1.isNil)(queue); });
                        return [4 /*yield*/, Promise.allSettled(allQueues.map(function (queue) { return queue.removeJobScheduler(flowVersionId); }))];
                    case 1:
                        _c.sent();
                        log.info({
                            flowVersionId: flowVersionId,
                        }, '[jobQueue#removeRepeatingJob] removed jobs from all queues');
                        return [2 /*return*/];
                }
            });
        });
    },
    removeOneTimeJob: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var queueName, queue, job;
            var jobId = _b.jobId, platformId = _b.platformId;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, getQueueName(platformId, log)];
                    case 1:
                        queueName = _c.sent();
                        return [4 /*yield*/, ensureQueueExists({ log: log, queueName: queueName })];
                    case 2:
                        queue = _c.sent();
                        return [4 /*yield*/, queue.getJob(jobId)];
                    case 3:
                        job = _c.sent();
                        if (!!(0, shared_1.isNil)(job)) return [3 /*break*/, 5];
                        return [4 /*yield*/, job.remove()];
                    case 4:
                        _c.sent();
                        log.info({
                            jobId: jobId,
                            queueName: queueName,
                        }, '[jobQueue#removeOneTimeJob] removed job from queue');
                        return [2 /*return*/];
                    case 5:
                        log.info({
                            jobId: jobId,
                            queueName: queueName,
                        }, '[jobQueue#removeOneTimeJob] job not found in queue');
                        return [2 /*return*/];
                }
            });
        });
    },
    getAllQueues: function () {
        var queues = __spreadArray([], dedicatedWorkersQueues.values(), true).filter(function (queue) { return !(0, shared_1.isNil)(queue); });
        return queues;
    },
    getSharedQueue: function () {
        var queue = dedicatedWorkersQueues.get(server_shared_1.QueueName.WORKER_JOBS);
        if ((0, shared_1.isNil)(queue)) {
            throw Error('Shared queue not initialized');
        }
        return queue;
    },
    close: function () {
        return __awaiter(this, void 0, void 0, function () {
            var allQueues;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        log.info('[jobQueue#close] Closing job queue');
                        allQueues = __spreadArray([], dedicatedWorkersQueues.values(), true).filter(function (queue) { return !(0, shared_1.isNil)(queue); });
                        return [4 /*yield*/, Promise.allSettled(allQueues.map(function (queue) { return queue.close(); }))];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    },
}); };
exports.jobQueue = jobQueue;
function ensureQueueExists(_a) {
    return __awaiter(this, arguments, void 0, function (_b) {
        var existingQueue;
        var _this = this;
        var log = _b.log, queueName = _b.queueName;
        return __generator(this, function (_c) {
            existingQueue = dedicatedWorkersQueues.get(queueName);
            if (!(0, shared_1.isNil)(existingQueue)) {
                return [2 /*return*/, existingQueue];
            }
            return [2 /*return*/, server_shared_1.memoryLock.runExclusive({
                    key: "ensure_queue_exists_".concat(queueName),
                    fn: function () { return __awaiter(_this, void 0, void 0, function () {
                        var existingQueue, isOtpEnabled, queue, _a, _b;
                        var _c;
                        return __generator(this, function (_d) {
                            switch (_d.label) {
                                case 0:
                                    existingQueue = dedicatedWorkersQueues.get(queueName);
                                    if (!(0, shared_1.isNil)(existingQueue)) {
                                        return [2 /*return*/, existingQueue];
                                    }
                                    isOtpEnabled = system_1.system.getBoolean(server_shared_1.AppSystemProp.OTEL_ENABLED);
                                    _a = bullmq_1.Queue.bind;
                                    _b = [void 0, queueName];
                                    _c = {
                                        telemetry: isOtpEnabled ? new bullmq_otel_1.BullMQOtel(queueName) : undefined
                                    };
                                    return [4 /*yield*/, redis_connections_1.redisConnections.create()];
                                case 1:
                                    queue = new (_a.apply(bullmq_1.Queue, _b.concat([(_c.connection = _d.sent(),
                                            _c.defaultJobOptions = {
                                                attempts: 5,
                                                backoff: {
                                                    type: 'exponential',
                                                    delay: EIGHT_MINUTES_IN_MILLISECONDS,
                                                },
                                                removeOnComplete: true,
                                                removeOnFail: {
                                                    age: REDIS_FAILED_JOB_RETENTION_DAYS,
                                                    count: REDIS_FAILED_JOB_RETRY_COUNT,
                                                },
                                            },
                                            _c)])))();
                                    return [4 /*yield*/, queue.removeGlobalConcurrency()];
                                case 2:
                                    _d.sent();
                                    return [4 /*yield*/, queue.waitUntilReady()];
                                case 3:
                                    _d.sent();
                                    dedicatedWorkersQueues.set(queueName, queue);
                                    log.info({
                                        queueName: queueName,
                                    }, '[jobQueue#ensureQueueExists] Queue created');
                                    return [2 /*return*/, queue];
                            }
                        });
                    }); },
                })];
        });
    });
}
function getQueueName(platformId, log) {
    return __awaiter(this, void 0, void 0, function () {
        var isDedicatedWorkersEnabled;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    if (!platformId) {
                        return [2 /*return*/, server_shared_1.QueueName.WORKER_JOBS];
                    }
                    return [4 /*yield*/, (0, platform_dedicated_workers_1.dedicatedWorkers)(log).isEnabledForPlatform(platformId)];
                case 1:
                    isDedicatedWorkersEnabled = _a.sent();
                    return [2 /*return*/, isDedicatedWorkersEnabled ? (0, server_shared_1.getPlatformQueueName)(platformId) : server_shared_1.QueueName.WORKER_JOBS];
            }
        });
    });
}
