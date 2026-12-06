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
exports.AddStepFileSqlite1692958076906 = void 0;
var AddStepFileSqlite1692958076906 = /** @class */ (function () {
    function AddStepFileSqlite1692958076906() {
        this.name = 'AddStepFileSqlite1692958076906';
    }
    AddStepFileSqlite1692958076906.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, migrationRan('AddStepFileSqlite31692958076906', queryRunner)];
                    case 1:
                        if (_a.sent()) {
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "step_file" ("id" varchar(21) PRIMARY KEY NOT NULL, "created" datetime NOT NULL DEFAULT (datetime(\'now\')), "updated" datetime NOT NULL DEFAULT (datetime(\'now\')), "flowId" varchar(21) NOT NULL, "projectId" varchar(21) NOT NULL, "name" varchar NOT NULL, "size" integer NOT NULL, "stepName" varchar NOT NULL, "data" blob NOT NULL)')];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE UNIQUE INDEX "step_file_project_id_flow_id_step_name_name" ON "step_file" ("projectId", "flowId", "stepName", "name") ')];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "step_file_project_id_flow_id_step_name_name"')];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "temporary_step_file" ("id" varchar(21) PRIMARY KEY NOT NULL, "created" datetime NOT NULL DEFAULT (datetime(\'now\')), "updated" datetime NOT NULL DEFAULT (datetime(\'now\')), "flowId" varchar(21) NOT NULL, "projectId" varchar(21) NOT NULL, "name" varchar NOT NULL, "size" integer NOT NULL, "stepName" varchar NOT NULL, "data" blob NOT NULL, CONSTRAINT "fk_step_file_project_id" FOREIGN KEY ("projectId") REFERENCES "project" ("id") ON DELETE CASCADE ON UPDATE NO ACTION, CONSTRAINT "fk_step_file_flow_id" FOREIGN KEY ("flowId") REFERENCES "flow" ("id") ON DELETE CASCADE ON UPDATE NO ACTION)')];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('INSERT INTO "temporary_step_file"("id", "created", "updated", "flowId", "projectId", "name", "size", "stepName", "data") SELECT "id", "created", "updated", "flowId", "projectId", "name", "size", "stepName", "data" FROM "step_file"')];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "step_file"')];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "temporary_step_file" RENAME TO "step_file"')];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE UNIQUE INDEX "step_file_project_id_flow_id_step_name_name" ON "step_file" ("projectId", "flowId", "stepName", "name") ')];
                    case 9:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    AddStepFileSqlite1692958076906.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query('DROP INDEX "step_file_project_id_flow_id_step_name_name"')];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "step_file" RENAME TO "temporary_step_file"')];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE TABLE "step_file" ("id" varchar(21) PRIMARY KEY NOT NULL, "created" datetime NOT NULL DEFAULT (datetime(\'now\')), "updated" datetime NOT NULL DEFAULT (datetime(\'now\')), "flowId" varchar(21) NOT NULL, "projectId" varchar(21) NOT NULL, "name" varchar NOT NULL, "size" integer NOT NULL, "stepName" varchar NOT NULL, "data" blob NOT NULL)')];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('INSERT INTO "step_file"("id", "created", "updated", "flowId", "projectId", "name", "size", "stepName", "data") SELECT "id", "created", "updated", "flowId", "projectId", "name", "size", "stepName", "data" FROM "temporary_step_file"')];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "temporary_step_file"')];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('CREATE UNIQUE INDEX "step_file_project_id_flow_id_step_name_name" ON "step_file" ("projectId", "flowId", "stepName", "name") ')];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP INDEX "step_file_project_id_flow_id_step_name_name"')];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('DROP TABLE "step_file"')];
                    case 8:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return AddStepFileSqlite1692958076906;
}());
exports.AddStepFileSqlite1692958076906 = AddStepFileSqlite1692958076906;
function migrationRan(migration, queryRunner) {
    return __awaiter(this, void 0, void 0, function () {
        var result;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, queryRunner.query('SELECT * from migrations where name = ?', [migration])];
                case 1:
                    result = _a.sent();
                    return [2 /*return*/, result.length > 0];
            }
        });
    });
}
