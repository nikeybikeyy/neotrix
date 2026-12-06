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
exports.RemoveCollections1680986182074 = void 0;
var shared_1 = require("@neotrix/shared");
var system_1 = require("../../../helper/system/system");
var log = system_1.system.globalLogger();
var RemoveCollections1680986182074 = /** @class */ (function () {
    function RemoveCollections1680986182074() {
        this.name = 'RemoveCollections1680986182074';
    }
    RemoveCollections1680986182074.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var countFolders, collections, _i, collections_1, collection, randomId, instances, count, failed, _a, instances_1, instance, flowIdToVersionId, _b, _c, flowId, flowVersionId, randomId, flowExists, flowVersionExists;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        log.info('Running RemoveCollections1680986182074 migration');
                        // Data Queries
                        return [4 /*yield*/, queryRunner.query("\n        UPDATE \"store-entry\"\n        SET \"collectionId\" = \"collection\".\"projectId\"\n        FROM \"collection\"\n        WHERE \"store-entry\".\"collectionId\" = \"collection\".\"id\";\n        ")];
                    case 1:
                        // Data Queries
                        _d.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "folder" ("id" character varying(21) NOT NULL, "created" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "displayName" character varying NOT NULL, "projectId" character varying(21) NOT NULL, CONSTRAINT "PK_6278a41a706740c94c02e288df8" PRIMARY KEY ("id"))')];
                    case 2:
                        _d.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_folder_project_id" ON "folder" ("projectId") ')];
                    case 3:
                        _d.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow" ADD "folderId" character varying(21)')];
                    case 4:
                        _d.sent();
                        countFolders = 0;
                        return [4 /*yield*/, queryRunner.query('SELECT * FROM "collection"')];
                    case 5:
                        collections = _d.sent();
                        _i = 0, collections_1 = collections;
                        _d.label = 6;
                    case 6:
                        if (!(_i < collections_1.length)) return [3 /*break*/, 10];
                        collection = collections_1[_i];
                        randomId = (0, shared_1.ntId)();
                        return [4 /*yield*/, queryRunner.query('INSERT INTO "folder" ("id", "created", "updated", "displayName", "projectId") VALUES ($1, NOW(), NOW(), $2, $3)', [randomId, collection.displayName, collection.projectId])];
                    case 7:
                        _d.sent();
                        return [4 /*yield*/, queryRunner.query("UPDATE \"flow\" SET \"folderId\" = '".concat(randomId, "' WHERE \"collectionId\" = '").concat(collection.id, "'"))];
                    case 8:
                        _d.sent();
                        countFolders++;
                        _d.label = 9;
                    case 9:
                        _i++;
                        return [3 /*break*/, 6];
                    case 10:
                        log.info("RemoveCollections1680986182074 Migrated ".concat(countFolders, " folders"));
                        // Schema Queries
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow" DROP CONSTRAINT "fk_flow_collection_id"')];
                    case 11:
                        // Schema Queries
                        _d.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow_run" DROP CONSTRAINT "fk_flow_run_collection_id"')];
                    case 12:
                        _d.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_flow_collection_id"')];
                    case 13:
                        _d.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "store-entry" RENAME COLUMN "collectionId" TO "projectId"')];
                    case 14:
                        _d.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "flow_instance" ("id" character varying(21) NOT NULL, "created" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "projectId" character varying(21) NOT NULL, "flowId" character varying(21) NOT NULL, "flowVersionId" character varying(21) NOT NULL, "status" character varying NOT NULL, CONSTRAINT "REL_cb897f5e48cc3cba1418966326" UNIQUE ("flowId"), CONSTRAINT "REL_ec72f514c21734fb7a08797d75" UNIQUE ("flowVersionId"), CONSTRAINT "PK_5b0308060b7de5abec61ac5d2db" PRIMARY KEY ("id"))')];
                    case 15:
                        _d.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE UNIQUE INDEX "idx_flow_instance_project_id_flow_id" ON "flow_instance" ("projectId", "flowId") ')];
                    case 16:
                        _d.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow" DROP COLUMN "collectionId"')];
                    case 17:
                        _d.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow_run" DROP COLUMN "collectionId"')];
                    case 18:
                        _d.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow_run" DROP COLUMN "collectionDisplayName"')];
                    case 19:
                        _d.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow" DROP CONSTRAINT "fk_flow_project_id"')];
                    case 20:
                        _d.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow" ALTER COLUMN "projectId" SET NOT NULL')];
                    case 21:
                        _d.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_flow_project_id" ON "flow" ("projectId") ')];
                    case 22:
                        _d.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_flow_folder_id" ON "flow" ("folderId") ')];
                    case 23:
                        _d.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow_instance" ADD CONSTRAINT "fk_flow_instance_flow" FOREIGN KEY ("flowId") REFERENCES "flow"("id") ON DELETE CASCADE ON UPDATE NO ACTION')];
                    case 24:
                        _d.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow_instance" ADD CONSTRAINT "fk_flow_instance_flow_version" FOREIGN KEY ("flowVersionId") REFERENCES "flow_version"("id") ON DELETE CASCADE ON UPDATE NO ACTION')];
                    case 25:
                        _d.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow" ADD CONSTRAINT "fk_flow_folder_id" FOREIGN KEY ("folderId") REFERENCES "folder"("id") ON DELETE SET NULL ON UPDATE NO ACTION')];
                    case 26:
                        _d.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow" ADD CONSTRAINT "fk_flow_project_id" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE NO ACTION')];
                    case 27:
                        _d.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "folder" ADD CONSTRAINT "fk_folder_project" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE NO ACTION')
                            // Migrate Flow Instances
                        ];
                    case 28:
                        _d.sent();
                        return [4 /*yield*/, queryRunner.query('SELECT * FROM "instance"')];
                    case 29:
                        instances = _d.sent();
                        count = 0;
                        failed = 0;
                        _a = 0, instances_1 = instances;
                        _d.label = 30;
                    case 30:
                        if (!(_a < instances_1.length)) return [3 /*break*/, 38];
                        instance = instances_1[_a];
                        flowIdToVersionId = instance.flowIdToVersionId;
                        _b = 0, _c = Object.keys(flowIdToVersionId);
                        _d.label = 31;
                    case 31:
                        if (!(_b < _c.length)) return [3 /*break*/, 37];
                        flowId = _c[_b];
                        flowVersionId = flowIdToVersionId[flowId];
                        randomId = (0, shared_1.ntId)();
                        return [4 /*yield*/, queryRunner.query("SELECT EXISTS(SELECT 1 FROM \"flow\" WHERE \"id\" = '".concat(flowId, "')"))];
                    case 32:
                        flowExists = _d.sent();
                        return [4 /*yield*/, queryRunner.query("SELECT EXISTS(SELECT 1 FROM \"flow_version\" WHERE \"id\" = '".concat(flowVersionId, "')"))];
                    case 33:
                        flowVersionExists = _d.sent();
                        if (!(!flowExists[0].exists || !flowVersionExists[0].exists)) return [3 /*break*/, 34];
                        failed++;
                        log.info("Skipping flow instance ".concat(instance.id, " because flow ").concat(flowId, " or flow version ").concat(flowVersionId, " does not exist"));
                        return [3 /*break*/, 36];
                    case 34: return [4 /*yield*/, queryRunner.query("INSERT INTO \"flow_instance\" (\"id\", \"created\", \"updated\", \"projectId\", \"flowId\", \"flowVersionId\", \"status\") VALUES ('".concat(randomId, "', 'NOW()', 'NOW()', '").concat(instance.projectId, "', '").concat(flowId, "', '").concat(flowVersionId, "', '").concat(instance.status, "')"))];
                    case 35:
                        _d.sent();
                        count++;
                        _d.label = 36;
                    case 36:
                        _b++;
                        return [3 /*break*/, 31];
                    case 37:
                        _a++;
                        return [3 /*break*/, 30];
                    case 38:
                        log.info("Finished Running RemoveCollections1680986182074 migration with ".concat(count, " flow instances migrated and ").concat(failed, " failed"));
                        return [2 /*return*/];
                }
            });
        });
    };
    RemoveCollections1680986182074.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: 
                    // Schema Queries
                    return [4 /*yield*/, queryRunner.query('ALTER TABLE "folder" DROP CONSTRAINT "fk_folder_project"')];
                    case 1:
                        // Schema Queries
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow" DROP CONSTRAINT "fk_flow_project_id"')];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow" DROP CONSTRAINT "fk_flow_folder_id"')];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow_instance" DROP CONSTRAINT "fk_flow_instance_flow_version"')];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow_instance" DROP CONSTRAINT "fk_flow_instance_flow"')];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_flow_folder_id"')];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_flow_project_id"')];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow" ALTER COLUMN "projectId" DROP NOT NULL')];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow" ADD CONSTRAINT "fk_flow_project_id" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE NO ACTION')];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow" DROP COLUMN "folderId"')];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow_run" ADD "collectionDisplayName" character varying NOT NULL')];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow_run" ADD "collectionId" character varying(21) NOT NULL')];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow" ADD "collectionId" character varying(21) NOT NULL')];
                    case 13:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_folder_project_id"')];
                    case 14:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "folder"')];
                    case 15:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "idx_flow_instance_project_id_flow_id"')];
                    case 16:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "flow_instance"')];
                    case 17:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "store-entry" RENAME COLUMN "projectId" TO "collectionId"')];
                    case 18:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE INDEX "idx_flow_collection_id" ON "flow" ("collectionId") ')];
                    case 19:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow_run" ADD CONSTRAINT "fk_flow_run_collection_id" FOREIGN KEY ("collectionId") REFERENCES "collection"("id") ON DELETE CASCADE ON UPDATE NO ACTION')];
                    case 20:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "flow" ADD CONSTRAINT "fk_flow_collection_id" FOREIGN KEY ("collectionId") REFERENCES "collection"("id") ON DELETE CASCADE ON UPDATE NO ACTION')
                            // Data queries
                        ];
                    case 21:
                        _a.sent();
                        // Data queries
                        return [4 /*yield*/, queryRunner.query("\n        UPDATE \"store-entry\"\n        SET \"collectionId\" = \"collection\".\"id\"\n        FROM \"collection\"\n        WHERE \"store-entry\".\"collectionId\" = \"collection\".\"projectId\";")];
                    case 22:
                        // Data queries
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return RemoveCollections1680986182074;
}());
exports.RemoveCollections1680986182074 = RemoveCollections1680986182074;
