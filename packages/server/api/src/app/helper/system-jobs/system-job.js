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
exports.systemJobsSchedule = exports.systemJobsQueue = void 0;
var server_shared_1 = require("@neotrix/server-shared");
var shared_1 = require("@neotrix/shared");
var bullmq_1 = require("bullmq");
var redis_connections_1 = require("../../database/redis-connections");
var job_handlers_1 = require("./job-handlers");
var FIFTEEN_MINUTES = (0, server_shared_1.apDayjsDuration)(15, 'minute').asMilliseconds();
var ONE_MONTH = (0, server_shared_1.apDayjsDuration)(1, 'month').asSeconds();
var SYSTEM_JOB_QUEUE = 'system-job-queue';
var systemJobWorker;
var systemJobsSchedule = function (log) { return ({
    init: function () {
        return __awaiter(this, void 0, void 0, function () {
            var queueConfig, _a, _b, error;
            var _c, _d;
            var _this = this;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        _c = {};
                        return [4 /*yield*/, redis_connections_1.redisConnections.create()];
                    case 1:
                        queueConfig = (_c.connection = _e.sent(),
                            _c.defaultJobOptions = {
                                attempts: 2,
                                backoff: {
                                    type: 'exponential',
                                    delay: FIFTEEN_MINUTES,
                                },
                                removeOnComplete: true,
                                removeOnFail: {
                                    age: ONE_MONTH,
                                },
                            },
                            _c);
                        exports.systemJobsQueue = new bullmq_1.Queue(SYSTEM_JOB_QUEUE, queueConfig);
                        _a = bullmq_1.Worker.bind;
                        _b = [void 0, SYSTEM_JOB_QUEUE,
                            function (job) { return __awaiter(_this, void 0, void 0, function () {
                                var jobHandler;
                                return __generator(this, function (_a) {
                                    switch (_a.label) {
                                        case 0:
                                            log.debug({ name: 'SystemJob#systemJobWorker' }, "Executing job (".concat(job.name, ")"));
                                            jobHandler = job_handlers_1.systemJobHandlers.getJobHandler(job.name);
                                            return [4 /*yield*/, jobHandler(job.data)];
                                        case 1:
                                            _a.sent();
                                            return [2 /*return*/];
                                    }
                                });
                            }); }];
                        _d = {};
                        return [4 /*yield*/, redis_connections_1.redisConnections.create()];
                    case 2:
                        systemJobWorker = new (_a.apply(bullmq_1.Worker, _b.concat([(_d.connection = _e.sent(),
                                _d.concurrency = 1,
                                _d)])))();
                        return [4 /*yield*/, Promise.all([
                                exports.systemJobsQueue.waitUntilReady(),
                                systemJobWorker.waitUntilReady(),
                            ])];
                    case 3:
                        _e.sent();
                        return [4 /*yield*/, (0, shared_1.tryCatch)(function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
                                return [2 /*return*/, removeDeprecatedJobs()];
                            }); }); })];
                    case 4:
                        error = (_e.sent()).error;
                        if (!(0, shared_1.isNil)(error)) {
                            log.error({ error: error }, 'Error removing deprecated jobs');
                        }
                        return [2 /*return*/];
                }
            });
        });
    },
    upsertJob: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var existingJob, patternChanged, _c, jobOptions;
            var _d;
            var job = _b.job, schedule = _b.schedule, customConfig = _b.customConfig;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        log.info({ name: 'SystemJob#upsertJob', jobName: job.name }, 'Upserting job');
                        return [4 /*yield*/, getJobByNameAndJobId(job.name, job.jobId)];
                    case 1:
                        existingJob = _e.sent();
                        patternChanged = !(0, shared_1.isNil)(existingJob) && schedule.type === 'repeated' ? schedule.cron !== ((_d = existingJob.opts.repeat) === null || _d === void 0 ? void 0 : _d.pattern) : false;
                        if (!(patternChanged && !(0, shared_1.isNil)(existingJob) && !(0, shared_1.isNil)(existingJob.opts.repeat) && !(0, shared_1.isNil)(existingJob.name))) return [3 /*break*/, 3];
                        log.info({ name: 'SystemJob#upsertJob', jobName: job.name }, 'Pattern changed, removing job from queue');
                        return [4 /*yield*/, exports.systemJobsQueue.removeRepeatable(existingJob.name, existingJob.opts.repeat)];
                    case 2:
                        _e.sent();
                        _e.label = 3;
                    case 3:
                        _c = !(0, shared_1.isNil)(existingJob);
                        if (!_c) return [3 /*break*/, 5];
                        return [4 /*yield*/, existingJob.isFailed()];
                    case 4:
                        _c = (_e.sent());
                        _e.label = 5;
                    case 5:
                        if (!_c) return [3 /*break*/, 7];
                        log.info({ name: 'SystemJob#upsertJob', jobName: job.name }, 'Retrying failed job');
                        return [4 /*yield*/, existingJob.retry()];
                    case 6:
                        _e.sent();
                        _e.label = 7;
                    case 7:
                        if (!((0, shared_1.isNil)(existingJob) || patternChanged)) return [3 /*break*/, 9];
                        log.info({ name: 'SystemJob#upsertJob', jobName: job.name }, 'Adding job to queue');
                        jobOptions = configureJobOptions({ schedule: schedule, jobId: job.jobId, customConfig: customConfig });
                        return [4 /*yield*/, exports.systemJobsQueue.add(job.name, job.data, jobOptions)];
                    case 8:
                        _e.sent();
                        return [2 /*return*/];
                    case 9: return [2 /*return*/];
                }
            });
        });
    },
    getJob: function (jobId) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, exports.systemJobsQueue.getJob(jobId)];
                    case 1: return [2 /*return*/, _a.sent()];
                }
            });
        });
    },
    close: function () {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if ((0, shared_1.isNil)(exports.systemJobsQueue)) {
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, Promise.all([
                                systemJobWorker.close(),
                                exports.systemJobsQueue.close(),
                            ])];
                    case 1:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    },
}); };
exports.systemJobsSchedule = systemJobsSchedule;
function removeDeprecatedJobs() {
    return __awaiter(this, void 0, void 0, function () {
        var deprecatedJobs, allSystemJobs, deprecatedJobsFromQueue, _i, deprecatedJobsFromQueue_1, job, oneTimeJobs, oneTimeJobsFromQueue, _a, oneTimeJobsFromQueue_1, job;
        var _b;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0:
                    deprecatedJobs = [
                        'trigger-data-cleaner',
                        'logs-cleanup-trigger',
                        'usage-report',
                        'archive-old-issues',
                        'platform-usage-report',
                        'hard-delete-project',
                        'seven-days-in-trial',
                        'issue-reminder',
                    ];
                    return [4 /*yield*/, exports.systemJobsQueue.getJobSchedulers()];
                case 1:
                    allSystemJobs = _c.sent();
                    deprecatedJobsFromQueue = allSystemJobs.filter(function (f) { return !(0, shared_1.isNil)(f) && !(0, shared_1.isNil)(f.id) && !(0, shared_1.isNil)(f.name) && (deprecatedJobs.includes(f.name) || deprecatedJobs.some(function (d) { return f.name.startsWith(d); })); });
                    _i = 0, deprecatedJobsFromQueue_1 = deprecatedJobsFromQueue;
                    _c.label = 2;
                case 2:
                    if (!(_i < deprecatedJobsFromQueue_1.length)) return [3 /*break*/, 5];
                    job = deprecatedJobsFromQueue_1[_i];
                    return [4 /*yield*/, exports.systemJobsQueue.removeJobScheduler((_b = job.id) !== null && _b !== void 0 ? _b : job.key)];
                case 3:
                    _c.sent();
                    _c.label = 4;
                case 4:
                    _i++;
                    return [3 /*break*/, 2];
                case 5: return [4 /*yield*/, exports.systemJobsQueue.getJobs()];
                case 6:
                    oneTimeJobs = _c.sent();
                    oneTimeJobsFromQueue = oneTimeJobs.filter(function (f) { return !(0, shared_1.isNil)(f) && !(0, shared_1.isNil)(f.id) && !(0, shared_1.isNil)(f.name) && (deprecatedJobs.includes(f.name) || deprecatedJobs.some(function (d) { return f.name.startsWith(d); })); });
                    _a = 0, oneTimeJobsFromQueue_1 = oneTimeJobsFromQueue;
                    _c.label = 7;
                case 7:
                    if (!(_a < oneTimeJobsFromQueue_1.length)) return [3 /*break*/, 10];
                    job = oneTimeJobsFromQueue_1[_a];
                    (0, shared_1.assertNotNullOrUndefined)(job.id, 'Job id is required');
                    return [4 /*yield*/, job.remove()];
                case 8:
                    _c.sent();
                    _c.label = 9;
                case 9:
                    _a++;
                    return [3 /*break*/, 7];
                case 10: return [2 /*return*/];
            }
        });
    });
}
var configureJobOptions = function (_a) {
    var schedule = _a.schedule, jobId = _a.jobId, customConfig = _a.customConfig;
    var config = customConfig !== null && customConfig !== void 0 ? customConfig : {};
    switch (schedule.type) {
        case 'one-time': {
            var now = (0, server_shared_1.apDayjs)();
            config.delay = schedule.date.diff(now, 'milliseconds');
            break;
        }
        case 'repeated': {
            config.repeat = {
                pattern: schedule.cron,
                tz: 'UTC',
            };
            break;
        }
    }
    return __assign(__assign({}, config), (0, shared_1.spreadIfDefined)('jobId', jobId));
};
var getJobByNameAndJobId = function (name, jobId) { return __awaiter(void 0, void 0, void 0, function () {
    var allSystemJobs;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, exports.systemJobsQueue.getJobs()];
            case 1:
                allSystemJobs = _a.sent();
                return [2 /*return*/, allSystemJobs.find(function (job) {
                        if ((0, shared_1.isNil)(job)) {
                            return false;
                        }
                        if (!(0, shared_1.isNil)(jobId)) {
                            return job.name === name && job.id === jobId;
                        }
                        return job.name === name;
                    })];
        }
    });
}); };
