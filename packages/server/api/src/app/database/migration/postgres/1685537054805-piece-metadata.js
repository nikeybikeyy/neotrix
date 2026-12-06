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
exports.PieceMetadata1685537054805 = void 0;
var server_shared_1 = require("@neotrix/server-shared");
var system_1 = require("../../../helper/system/system");
var log = system_1.system.globalLogger();
var databaseType = system_1.system.get(server_shared_1.AppSystemProp.DB_TYPE);
var tableWithCollation = "\nCREATE TABLE \"piece_metadata\" (\n    \"id\" character varying(21) NOT NULL,\n    \"created\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n    \"updated\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n    \"name\" character varying NOT NULL,\n    \"displayName\" character varying NOT NULL,\n    \"logoUrl\" character varying NOT NULL,\n    \"description\" character varying,\n    \"version\" character varying COLLATE \"en_natural\" NOT NULL,\n    \"minimumSupportedRelease\" character varying COLLATE \"en_natural\" NOT NULL,\n    \"maximumSupportedRelease\" character varying COLLATE \"en_natural\" NOT NULL,\n    \"actions\" jsonb NOT NULL,\n    \"triggers\" jsonb NOT NULL,\n    CONSTRAINT \"PK_b045821e9caf2be9aba520d96da\" PRIMARY KEY (\"id\")\n)";
var tableWithoutCollation = "\nCREATE TABLE \"piece_metadata\" (\n    \"id\" character varying(21) NOT NULL,\n    \"created\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n    \"updated\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n    \"name\" character varying NOT NULL,\n    \"displayName\" character varying NOT NULL,\n    \"logoUrl\" character varying NOT NULL,\n    \"description\" character varying,\n    \"version\" character varying NOT NULL,\n    \"minimumSupportedRelease\" character varying NOT NULL,\n    \"maximumSupportedRelease\" character varying NOT NULL,\n    \"actions\" jsonb NOT NULL,\n    \"triggers\" jsonb NOT NULL,\n    CONSTRAINT \"PK_b045821e9caf2be9aba520d96da\" PRIMARY KEY (\"id\")\n)";
var PieceMetadata1685537054805 = /** @class */ (function () {
    function PieceMetadata1685537054805() {
        this.name = 'PieceMetadata1685537054805';
    }
    PieceMetadata1685537054805.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!(databaseType !== server_shared_1.DatabaseType.PGLITE)) return [3 /*break*/, 3];
                        return [4 /*yield*/, queryRunner.query('CREATE COLLATION en_natural (LOCALE = \'en-US-u-kn-true\', PROVIDER = \'icu\')')];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query(tableWithCollation)];
                    case 2:
                        _a.sent();
                        return [3 /*break*/, 5];
                    case 3: return [4 /*yield*/, queryRunner.query(tableWithoutCollation)];
                    case 4:
                        _a.sent();
                        _a.label = 5;
                    case 5: return [4 /*yield*/, queryRunner.query('CREATE UNIQUE INDEX "idx_piece_metadata_name_version" ON "piece_metadata" ("name", "version")')];
                    case 6:
                        _a.sent();
                        log.info('[PieceMetadata1685537054805] up');
                        return [2 /*return*/];
                }
            });
        });
    };
    PieceMetadata1685537054805.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!(databaseType !== server_shared_1.DatabaseType.PGLITE)) return [3 /*break*/, 2];
                        return [4 /*yield*/, queryRunner.query('DROP COLLATION en_natural')];
                    case 1:
                        _a.sent();
                        _a.label = 2;
                    case 2: return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_piece_metadata_name_version"')];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "piece_metadata"')];
                    case 4:
                        _a.sent();
                        log.info('[PieceMetadata1685537054805] down');
                        return [2 /*return*/];
                }
            });
        });
    };
    return PieceMetadata1685537054805;
}());
exports.PieceMetadata1685537054805 = PieceMetadata1685537054805;
