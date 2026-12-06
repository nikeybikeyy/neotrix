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
exports.removeCollectionVersion1678492809093 = void 0;
var system_1 = require("../../../helper/system/system");
var log = system_1.system.globalLogger();
var removeCollectionVersion1678492809093 = /** @class */ (function () {
    function removeCollectionVersion1678492809093() {
        this.name = 'removeCollectionVersion1678492809093';
    }
    removeCollectionVersion1678492809093.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var collections, i, currentCollection, latestCollectionVersionQuery, latestCollectionVersion, displayName, updateCollectionQuery;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        log.info('Running migration removeCollectionVersion1678492809093');
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "instance" DROP CONSTRAINT "fk_instance_collection_version"')];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow_run" DROP CONSTRAINT "fk_flow_run_collection_version_id"')];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "instance" DROP CONSTRAINT "REL_183c020130aa172f58c6a0c647"')];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "instance" DROP COLUMN "collectionVersionId"')];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow_run" DROP COLUMN "collectionVersionId"')];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "collection" ADD "displayName" character varying')];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('SELECT * FROM collection')];
                    case 7:
                        collections = _a.sent();
                        i = 0;
                        _a.label = 8;
                    case 8:
                        if (!(i < collections.length)) return [3 /*break*/, 12];
                        currentCollection = collections[i];
                        latestCollectionVersionQuery = "\n                SELECT * FROM collection_version\n                WHERE \"collectionId\" = '".concat(currentCollection.id, "'\n                ORDER BY created DESC\n                LIMIT 1\n            ");
                        return [4 /*yield*/, queryRunner.query(latestCollectionVersionQuery)];
                    case 9:
                        latestCollectionVersion = (_a.sent())[0];
                        displayName = 'Untitled';
                        if (latestCollectionVersion) {
                            displayName = latestCollectionVersion.displayName;
                        }
                        currentCollection = __assign(__assign({}, currentCollection), { displayName: displayName });
                        updateCollectionQuery = "\n                UPDATE collection\n                SET displayName = '".concat(displayName, "'\n                WHERE id = '").concat(currentCollection.id, "'\n            ");
                        return [4 /*yield*/, queryRunner.query(updateCollectionQuery)];
                    case 10:
                        _a.sent();
                        _a.label = 11;
                    case 11:
                        ++i;
                        return [3 /*break*/, 8];
                    case 12:
                        log.info('Finished migration removeCollectionVersion1678492809093');
                        return [2 /*return*/];
                }
            });
        });
    };
    removeCollectionVersion1678492809093.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query('ALTER TABLE "collection" DROP COLUMN "displayName"')];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow_run" ADD "collectionVersionId" character varying(21) NOT NULL')];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "instance" ADD "collectionVersionId" character varying(21) NOT NULL')];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "instance" ADD CONSTRAINT "REL_183c020130aa172f58c6a0c647" UNIQUE ("collectionVersionId")')];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow_run" ADD CONSTRAINT "fk_flow_run_collection_version_id" FOREIGN KEY ("collectionVersionId") REFERENCES "collection_version"("id") ON DELETE CASCADE ON UPDATE NO ACTION')];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "instance" ADD CONSTRAINT "fk_instance_collection_version" FOREIGN KEY ("collectionVersionId") REFERENCES "collection_version"("id") ON DELETE CASCADE ON UPDATE NO ACTION')];
                    case 6:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return removeCollectionVersion1678492809093;
}());
exports.removeCollectionVersion1678492809093 = removeCollectionVersion1678492809093;
