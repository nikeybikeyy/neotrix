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
exports.initializeSchema1676238396411 = void 0;
var system_1 = require("../../../helper/system/system");
var log = system_1.system.globalLogger();
var initializeSchema1676238396411 = /** @class */ (function () {
    function initializeSchema1676238396411() {
        this.name = 'initializeSchema1676238396411';
    }
    initializeSchema1676238396411.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var userTableExistsQueryResponse, userTableExists;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        log.info('initializeSchema1676238396411: started');
                        return [4 /*yield*/, queryRunner.query("SELECT exists (\n            SELECT FROM information_schema.tables\n              WHERE  table_schema = 'public'\n              AND    table_name   = 'user'\n          )")];
                    case 1:
                        userTableExistsQueryResponse = _a.sent();
                        userTableExists = userTableExistsQueryResponse &&
                            userTableExistsQueryResponse.length > 0 &&
                            userTableExistsQueryResponse[0].exists;
                        if (userTableExists) {
                            log.info('initializeSchema1676238396411: skipped');
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "collection" ("id" character varying(21) NOT NULL, "created" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "projectId" character varying(21) NOT NULL, CONSTRAINT "PK_ad3f485bbc99d875491f44d7c85" PRIMARY KEY ("id"))')];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_collection_project_id" ON "collection" ("projectId") ')];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "collection_version" ("id" character varying(21) NOT NULL, "created" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "displayName" character varying NOT NULL, "collectionId" character varying(21) NOT NULL, "configs" jsonb NOT NULL, "state" character varying NOT NULL, CONSTRAINT "PK_76c769e96c091b478e3c338a0ac" PRIMARY KEY ("id"))')];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_collection_version_collection_id" ON "collection_version" ("collectionId") ')];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "file" ("id" character varying(21) NOT NULL, "created" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "projectId" character varying(21), "data" bytea NOT NULL, CONSTRAINT "PK_36b46d232307066b3a2c9ea3a1d" PRIMARY KEY ("id"))')];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "flag" ("id" character varying(21) NOT NULL, "created" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "value" jsonb NOT NULL, CONSTRAINT "PK_17b74257294fdfd221178a132d4" PRIMARY KEY ("id"))')];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "flow" ("id" character varying(21) NOT NULL, "created" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "projectId" character varying(21), "collectionId" character varying(21) NOT NULL, CONSTRAINT "PK_6c2ad4a3e86394cd9bb7a80a228" PRIMARY KEY ("id"))')];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_flow_collection_id" ON "flow" ("collectionId") ')];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "flow_version" ("id" character varying(21) NOT NULL, "created" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "flowId" character varying(21) NOT NULL, "displayName" character varying NOT NULL, "trigger" jsonb, "valid" boolean NOT NULL, "state" character varying NOT NULL, CONSTRAINT "PK_2f20a52dcddf98d3fafe621a9f5" PRIMARY KEY ("id"))')];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_flow_version_flow_id" ON "flow_version" ("flowId") ')];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "instance" ("id" character varying(21) NOT NULL, "created" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "projectId" character varying(21) NOT NULL, "collectionId" character varying(21) NOT NULL, "collectionVersionId" character varying(21) NOT NULL, "flowIdToVersionId" jsonb NOT NULL, "status" character varying NOT NULL, CONSTRAINT "REL_183c020130aa172f58c6a0c647" UNIQUE ("collectionVersionId"), CONSTRAINT "REL_6b75536fbdf7d8dc967fc350ff" UNIQUE ("collectionId"), CONSTRAINT "PK_eaf60e4a0c399c9935413e06474" PRIMARY KEY ("id"))')];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_instance_project_id" ON "instance" ("projectId") ')];
                    case 13:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE UNIQUE INDEX "idx_instance_collection_id" ON "instance" ("collectionId") ')];
                    case 14:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "flow_run" ("id" character varying(21) NOT NULL, "created" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "projectId" character varying(21) NOT NULL, "flowId" character varying(21) NOT NULL, "collectionId" character varying(21) NOT NULL, "flowVersionId" character varying(21) NOT NULL, "collectionVersionId" character varying(21) NOT NULL, "environment" character varying, "flowDisplayName" character varying NOT NULL, "collectionDisplayName" character varying NOT NULL, "logsFileId" character varying(21), "status" character varying NOT NULL, "startTime" TIMESTAMP WITH TIME ZONE NOT NULL, "finishTime" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_858b1dd0d1055c44261ae00d45b" PRIMARY KEY ("id"))')];
                    case 15:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_run_project_id" ON "flow_run" ("projectId") ')];
                    case 16:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "project" ("id" character varying(21) NOT NULL, "created" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "ownerId" character varying(21) NOT NULL, "displayName" character varying NOT NULL, CONSTRAINT "PK_4d68b1358bb5b766d3e78f32f57" PRIMARY KEY ("id"))')];
                    case 17:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_project_owner_id" ON "project" ("ownerId") ')];
                    case 18:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "store-entry" ("id" character varying(21) NOT NULL, "created" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "key" character varying NOT NULL, "collectionId" character varying(21) NOT NULL, "value" jsonb NOT NULL, CONSTRAINT "PK_afb44ca7c0b4606b19deb1680d6" PRIMARY KEY ("id"))')];
                    case 19:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "user" ("id" character varying(21) NOT NULL, "created" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "email" character varying NOT NULL, "firstName" character varying NOT NULL, "lastName" character varying NOT NULL, "password" character varying NOT NULL, "status" character varying NOT NULL, "trackEvents" boolean, "newsLetter" boolean, CONSTRAINT "UQ_e12875dfb3b1d92d7d7c5377e22" UNIQUE ("email"), CONSTRAINT "PK_cace4a159ff9f2512dd42373760" PRIMARY KEY ("id"))')];
                    case 20:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "app_connection" ("id" character varying(21) NOT NULL, "created" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "name" character varying NOT NULL, "appName" character varying NOT NULL, "projectId" character varying(21) NOT NULL, "value" jsonb NOT NULL, CONSTRAINT "PK_9efa2d6633ecc57cc5adeafa039" PRIMARY KEY ("id"))')];
                    case 21:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE UNIQUE INDEX "idx_app_connection_project_id_and_app_name_and_name" ON "app_connection" ("projectId", "appName", "name") ')];
                    case 22:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE UNIQUE INDEX "idx_app_connection_project_id_and_name" ON "app_connection" ("projectId", "name") ')];
                    case 23:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "collection" ADD CONSTRAINT "fk_collection_project_id" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE NO ACTION')];
                    case 24:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "collection_version" ADD CONSTRAINT "fk_collection_version_collection_id" FOREIGN KEY ("collectionId") REFERENCES "collection"("id") ON DELETE CASCADE ON UPDATE NO ACTION')];
                    case 25:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "file" ADD CONSTRAINT "fk_file_project_id" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE NO ACTION')];
                    case 26:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow" ADD CONSTRAINT "fk_flow_project_id" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE NO ACTION')];
                    case 27:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow" ADD CONSTRAINT "fk_flow_collection_id" FOREIGN KEY ("collectionId") REFERENCES "collection"("id") ON DELETE CASCADE ON UPDATE NO ACTION')];
                    case 28:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow_version" ADD CONSTRAINT "fk_flow_version_flow" FOREIGN KEY ("flowId") REFERENCES "flow"("id") ON DELETE CASCADE ON UPDATE NO ACTION')];
                    case 29:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "instance" ADD CONSTRAINT "fk_instance_collection_version" FOREIGN KEY ("collectionVersionId") REFERENCES "collection_version"("id") ON DELETE CASCADE ON UPDATE NO ACTION')];
                    case 30:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "instance" ADD CONSTRAINT "fk_instance_collection" FOREIGN KEY ("collectionId") REFERENCES "collection"("id") ON DELETE CASCADE ON UPDATE NO ACTION')];
                    case 31:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow_run" ADD CONSTRAINT "fk_flow_run_project_id" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE NO ACTION')];
                    case 32:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow_run" ADD CONSTRAINT "fk_flow_run_flow_id" FOREIGN KEY ("flowId") REFERENCES "flow"("id") ON DELETE CASCADE ON UPDATE NO ACTION')];
                    case 33:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow_run" ADD CONSTRAINT "fk_flow_run_collection_id" FOREIGN KEY ("collectionId") REFERENCES "collection"("id") ON DELETE CASCADE ON UPDATE NO ACTION')];
                    case 34:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow_run" ADD CONSTRAINT "fk_flow_run_collection_version_id" FOREIGN KEY ("collectionVersionId") REFERENCES "collection_version"("id") ON DELETE CASCADE ON UPDATE NO ACTION')];
                    case 35:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "project" ADD CONSTRAINT "fk_project_owner_id" FOREIGN KEY ("ownerId") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION')];
                    case 36:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "app_connection" ADD CONSTRAINT "fk_app_connection_app_project_id" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE NO ACTION')];
                    case 37:
                        _a.sent();
                        log.info('initializeSchema1676238396411: completed');
                        return [2 /*return*/];
                }
            });
        });
    };
    initializeSchema1676238396411.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query('ALTER TABLE "app_connection" DROP CONSTRAINT "fk_app_connection_app_project_id"')];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "project" DROP CONSTRAINT "fk_project_owner_id"')];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow_run" DROP CONSTRAINT "fk_flow_run_collection_version_id"')];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow_run" DROP CONSTRAINT "fk_flow_run_collection_id"')];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow_run" DROP CONSTRAINT "fk_flow_run_flow_id"')];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow_run" DROP CONSTRAINT "fk_flow_run_project_id"')];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "instance" DROP CONSTRAINT "fk_instance_collection"')];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "instance" DROP CONSTRAINT "fk_instance_collection_version"')];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow_version" DROP CONSTRAINT "fk_flow_version_flow"')];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow" DROP CONSTRAINT "fk_flow_collection_id"')];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow" DROP CONSTRAINT "fk_flow_project_id"')];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "file" DROP CONSTRAINT "fk_file_project_id"')];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "collection_version" DROP CONSTRAINT "fk_collection_version_collection_id"')];
                    case 13:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "collection" DROP CONSTRAINT "fk_collection_project_id"')];
                    case 14:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_app_connection_project_id_and_name"')];
                    case 15:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_app_connection_project_id_and_app_name_and_name"')];
                    case 16:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "app_connection"')];
                    case 17:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "user"')];
                    case 18:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "store-entry"')];
                    case 19:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_project_owner_id"')];
                    case 20:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "project"')];
                    case 21:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_run_project_id"')];
                    case 22:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "flow_run"')];
                    case 23:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_instance_collection_id"')];
                    case 24:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_instance_project_id"')];
                    case 25:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "instance"')];
                    case 26:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_flow_version_flow_id"')];
                    case 27:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "flow_version"')];
                    case 28:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_flow_collection_id"')];
                    case 29:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "flow"')];
                    case 30:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "flag"')];
                    case 31:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "file"')];
                    case 32:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_collection_version_collection_id"')];
                    case 33:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "collection_version"')];
                    case 34:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_collection_project_id"')];
                    case 35:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "collection"')];
                    case 36:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return initializeSchema1676238396411;
}());
exports.initializeSchema1676238396411 = initializeSchema1676238396411;
