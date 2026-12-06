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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.s3Helper = void 0;
var stream_1 = require("stream");
var server_shared_1 = require("@neotrix/server-shared");
var shared_1 = require("@neotrix/shared");
var client_s3_1 = require("@aws-sdk/client-s3");
var s3_request_presigner_1 = require("@aws-sdk/s3-request-presigner");
var content_disposition_1 = __importDefault(require("content-disposition"));
var dayjs_1 = __importDefault(require("dayjs"));
var system_1 = require("../helper/system/system");
var file_service_1 = require("./file.service");
var s3Helper = function (log) { return ({
    constructS3Key: function (platformId, projectId, type, fileId) {
        return __awaiter(this, void 0, void 0, function () {
            var existingFile;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, file_service_1.fileRepo)().findOneBy({ id: fileId })];
                    case 1:
                        existingFile = _a.sent();
                        if (!(0, shared_1.isNil)(existingFile === null || existingFile === void 0 ? void 0 : existingFile.s3Key)) {
                            return [2 /*return*/, existingFile.s3Key];
                        }
                        if (!(0, shared_1.isNil)(platformId)) {
                            return [2 /*return*/, "platform/".concat(platformId, "/").concat(type, "/").concat(fileId)];
                        }
                        else if (!(0, shared_1.isNil)(projectId)) {
                            return [2 /*return*/, "project/".concat(projectId, "/").concat(type, "/").concat(fileId)];
                        }
                        else {
                            throw new Error('Either platformId or projectId must be provided');
                        }
                        return [2 /*return*/];
                }
            });
        });
    },
    uploadFile: function (s3Key, data) {
        return __awaiter(this, void 0, void 0, function () {
            var error_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        log.info({
                            s3Key: s3Key,
                        }, 'uploading file to s3');
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, getS3Client().putObject({
                                Bucket: getS3BucketName(),
                                Key: s3Key,
                                Body: stream_1.Readable.from(data),
                                ContentLength: data.length,
                            })];
                    case 2:
                        _a.sent();
                        log.info({
                            s3Key: s3Key,
                        }, 'file uploaded to s3');
                        return [3 /*break*/, 4];
                    case 3:
                        error_1 = _a.sent();
                        log.error({
                            s3Key: s3Key,
                            error: error_1,
                        }, 'failed to upload file to s3');
                        server_shared_1.exceptionHandler.handle(error_1, log);
                        throw error_1;
                    case 4: return [2 /*return*/, s3Key];
                }
            });
        });
    },
    getFile: function (s3Key) {
        return __awaiter(this, void 0, void 0, function () {
            var response, _a, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, getS3Client().getObject({
                            Bucket: getS3BucketName(),
                            Key: s3Key,
                        })];
                    case 1:
                        response = _c.sent();
                        _b = (_a = Buffer).from;
                        return [4 /*yield*/, response.Body.transformToByteArray()];
                    case 2: return [2 /*return*/, _b.apply(_a, [_c.sent()])];
                }
            });
        });
    },
    getS3SignedUrl: function (s3Key, fileName) {
        return __awaiter(this, void 0, void 0, function () {
            var client, disposition, command;
            return __generator(this, function (_a) {
                client = getS3Client();
                disposition = (0, content_disposition_1.default)(fileName, { type: 'attachment' });
                command = new client_s3_1.GetObjectCommand({
                    Bucket: getS3BucketName(),
                    Key: s3Key,
                    ResponseContentDisposition: disposition,
                });
                return [2 /*return*/, (0, s3_request_presigner_1.getSignedUrl)(client, command, {
                        expiresIn: dayjs_1.default.duration(7, 'days').asSeconds(),
                    })];
            });
        });
    },
    putS3SignedUrl: function (s3Key, contentLength) {
        return __awaiter(this, void 0, void 0, function () {
            var client, command;
            return __generator(this, function (_a) {
                client = getS3Client();
                command = new client_s3_1.PutObjectCommand({
                    Bucket: getS3BucketName(),
                    Key: s3Key,
                    ContentLength: contentLength,
                });
                return [2 /*return*/, (0, s3_request_presigner_1.getSignedUrl)(client, command, {
                        expiresIn: dayjs_1.default.duration(7, 'days').asSeconds(),
                    })];
            });
        });
    },
    deleteFiles: function (s3Keys) {
        return __awaiter(this, void 0, void 0, function () {
            var MAX_KEYS_PER_REQUEST, chunks, _i, chunks_1, chunk, deleteObjects, error_2;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (s3Keys.length === 0) {
                            return [2 /*return*/];
                        }
                        MAX_KEYS_PER_REQUEST = 100;
                        chunks = chunkArray(s3Keys, MAX_KEYS_PER_REQUEST);
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 6, , 7]);
                        _i = 0, chunks_1 = chunks;
                        _a.label = 2;
                    case 2:
                        if (!(_i < chunks_1.length)) return [3 /*break*/, 5];
                        chunk = chunks_1[_i];
                        deleteObjects = chunk.map(function (Key) { return ({ Key: Key }); });
                        return [4 /*yield*/, getS3Client().send(new client_s3_1.DeleteObjectsCommand({
                                Bucket: getS3BucketName(),
                                Delete: {
                                    Objects: deleteObjects,
                                    Quiet: true,
                                },
                            }))];
                    case 3:
                        _a.sent();
                        log.info({ count: chunk.length }, 'files deleted from s3');
                        _a.label = 4;
                    case 4:
                        _i++;
                        return [3 /*break*/, 2];
                    case 5: return [3 /*break*/, 7];
                    case 6:
                        error_2 = _a.sent();
                        log.error({ error: error_2, count: s3Keys.length }, 'failed to delete files from s3');
                        server_shared_1.exceptionHandler.handle(error_2, log);
                        throw error_2;
                    case 7: return [2 /*return*/];
                }
            });
        });
    },
    validateS3Configuration: function () {
        return __awaiter(this, void 0, void 0, function () {
            var client, bucketName, testKey;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        client = getS3Client();
                        bucketName = getS3BucketName();
                        testKey = "NeoTrix-".concat((0, shared_1.ntId)(), "-validation-test-key");
                        return [4 /*yield*/, client.putObject({
                                Bucket: bucketName,
                                Key: testKey,
                                Body: 'NeoTrix-test',
                            })];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, client.headObject({
                                Bucket: bucketName,
                                Key: testKey,
                            })];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, client.deleteObject({
                                Bucket: bucketName,
                                Key: testKey,
                            })];
                    case 3:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    },
}); };
exports.s3Helper = s3Helper;
var chunkArray = function (array, chunkSize) { return Array.from({ length: Math.ceil(array.length / chunkSize) }, function (_, i) { return array.slice(i * chunkSize, (i + 1) * chunkSize); }); };
var getS3Client = function () {
    var useIRSA = system_1.system.getBoolean(server_shared_1.AppSystemProp.S3_USE_IRSA);
    var region = system_1.system.get(server_shared_1.AppSystemProp.S3_REGION);
    var endpoint = system_1.system.get(server_shared_1.AppSystemProp.S3_ENDPOINT);
    var options = {
        region: region,
        forcePathStyle: endpoint ? true : undefined,
        endpoint: endpoint,
    };
    if (!useIRSA) {
        var accessKeyId = system_1.system.getOrThrow(server_shared_1.AppSystemProp.S3_ACCESS_KEY_ID);
        var secretAccessKey = system_1.system.getOrThrow(server_shared_1.AppSystemProp.S3_SECRET_ACCESS_KEY);
        options.credentials = {
            accessKeyId: accessKeyId,
            secretAccessKey: secretAccessKey,
        };
    }
    return new client_s3_1.S3(options);
};
var getS3BucketName = function () {
    return system_1.system.getOrThrow(server_shared_1.AppSystemProp.S3_BUCKET);
};
