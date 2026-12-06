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
exports.productEmbed1677894800372 = void 0;
var system_1 = require("../../../helper/system/system");
var productEmbed1677894800372 = /** @class */ (function () {
    function productEmbed1677894800372() {
        this.name = 'productEmbed1677894800372';
    }
    productEmbed1677894800372.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var log, appCredentialExistsQuery, appCredentialExists;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        log = system_1.system.globalLogger();
                        return [4 /*yield*/, queryRunner.query("SELECT exists (\n            SELECT FROM information_schema.tables\n              WHERE  table_schema = 'public'\n              AND    table_name   = 'app_credential'\n          )")];
                    case 1:
                        appCredentialExistsQuery = _a.sent();
                        appCredentialExists = appCredentialExistsQuery &&
                            appCredentialExistsQuery.length > 0 &&
                            appCredentialExistsQuery[0].exists;
                        if (appCredentialExists) {
                            log.info('initializeSchema1676238396411: skipped');
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "app_credential" ("id" character varying(21) NOT NULL, "created" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "appName" character varying NOT NULL, "projectId" character varying(21) NOT NULL, "settings" jsonb NOT NULL, CONSTRAINT "PK_62eb102bb75a05d2951796a3b46" PRIMARY KEY ("id"))')];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE UNIQUE INDEX "idx_app_credentials_projectId_appName" ON "app_credential" ("appName", "projectId") ')];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "connection_key" ("id" character varying(21) NOT NULL, "created" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "projectId" character varying(21) NOT NULL, "settings" jsonb NOT NULL, CONSTRAINT "PK_4dcf1d9ae4ba5eb261a6c775ad2" PRIMARY KEY ("id"))')];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_connection_key_project_id" ON "connection_key" ("projectId") ')];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "app_credential" ADD CONSTRAINT "FK_d82bfb4c7432a69dc2419083a0e" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE NO ACTION ON UPDATE NO ACTION')];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "connection_key" ADD CONSTRAINT "FK_03177dc6779e6e147866d43c050" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE NO ACTION ON UPDATE NO ACTION')];
                    case 7:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    productEmbed1677894800372.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_connection_key_project_id"')];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "connection_key"')];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_app_credentials_projectId_appName"')];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "app_credential"')];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "connection_key" DROP CONSTRAINT "FK_03177dc6779e6e147866d43c050"')];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "app_credential" DROP CONSTRAINT "FK_d82bfb4c7432a69dc2419083a0e"')];
                    case 6:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return productEmbed1677894800372;
}());
exports.productEmbed1677894800372 = productEmbed1677894800372;
