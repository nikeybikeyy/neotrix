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
exports.AddTriggerSource1754478770608 = void 0;
var system_1 = require("../../../helper/system/system");
var _1754477404726_AddTriggerSqlite_1 = require("../sqlite/1754477404726-AddTriggerSqlite");
var AddTriggerSource1754478770608 = /** @class */ (function () {
    function AddTriggerSource1754478770608() {
        this.name = 'AddTriggerSource1754478770608';
    }
    AddTriggerSource1754478770608.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"trigger_source\" (\n                \"id\" character varying(21) NOT NULL,\n                \"created\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"updated\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"deleted\" TIMESTAMP WITH TIME ZONE,\n                \"flowId\" character varying NOT NULL,\n                \"flowVersionId\" character varying NOT NULL,\n                \"handshakeConfiguration\" jsonb,\n                \"projectId\" character varying NOT NULL,\n                \"type\" character varying NOT NULL,\n                \"schedule\" jsonb,\n                \"pieceName\" character varying NOT NULL,\n                \"pieceVersion\" character varying NOT NULL,\n                \"simulate\" boolean NOT NULL,\n                CONSTRAINT \"PK_aaccba5b6e8aa2f14f108504508\" PRIMARY KEY (\"id\")\n            )\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_trigger_project_id_flow_id_simulate\" ON \"trigger_source\" (\"projectId\", \"flowId\", \"simulate\")\n            WHERE deleted IS NULL\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE UNIQUE INDEX \"idx_trigger_flow_id_simulate\" ON \"trigger_source\" (\"flowId\", \"simulate\")\n            WHERE deleted IS NULL\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, (0, _1754477404726_AddTriggerSqlite_1.insertScheduleFromFlowsMigration)(queryRunner, system_1.system.globalLogger())];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"trigger_run\" (\n                \"id\" character varying(21) NOT NULL,\n                \"created\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"updated\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"payloadFileId\" character varying,\n                \"pieceName\" character varying NOT NULL,\n                \"pieceVersion\" character varying NOT NULL,\n                \"error\" character varying,\n                \"status\" character varying NOT NULL,\n                \"triggerSourceId\" character varying(21) NOT NULL,\n                \"projectId\" character varying(21) NOT NULL,\n                \"platformId\" character varying(21) NOT NULL,\n                \"flowId\" character varying(21),\n                CONSTRAINT \"REL_b76b435f583d4e68c892a7fafa\" UNIQUE (\"payloadFileId\"),\n                CONSTRAINT \"PK_851d8c64cc2afc9b528c4473213\" PRIMARY KEY (\"id\")\n            )\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_trigger_run_project_id_trigger_source_id_status\" ON \"trigger_run\" (\"projectId\", \"triggerSourceId\")\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_created_piece_name_platform_id\" ON \"trigger_run\" (\"created\", \"platformId\", \"pieceName\")\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"flow\" DROP COLUMN \"schedule\"\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"flow\" DROP COLUMN \"handshakeConfiguration\"\n        ")];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"trigger_source\"\n            ADD CONSTRAINT \"FK_3d3024c914f2fbf4f9e25029816\" FOREIGN KEY (\"flowId\") REFERENCES \"flow\"(\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n        ")];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"trigger_source\"\n            ADD CONSTRAINT \"FK_5f28d74a4fdaf3fc91e6a0e7450\" FOREIGN KEY (\"projectId\") REFERENCES \"project\"(\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n        ")];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"trigger_run\"\n            ADD CONSTRAINT \"fk_trigger_run_trigger_source_id\" FOREIGN KEY (\"triggerSourceId\") REFERENCES \"trigger_source\"(\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n        ")];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"trigger_run\"\n            ADD CONSTRAINT \"fk_trigger_run_platform_id\" FOREIGN KEY (\"platformId\") REFERENCES \"platform\"(\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n        ")];
                    case 13:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"trigger_run\"\n            ADD CONSTRAINT \"fk_trigger_run_payload_file_id\" FOREIGN KEY (\"payloadFileId\") REFERENCES \"file\"(\"id\") ON DELETE\n            SET NULL ON UPDATE NO ACTION\n        ")];
                    case 14:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"trigger_run\"\n            ADD CONSTRAINT \"fk_trigger_run_project_id\" FOREIGN KEY (\"projectId\") REFERENCES \"project\"(\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n        ")];
                    case 15:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"trigger_run\"\n            ADD CONSTRAINT \"fk_trigger_run_flow_id\" FOREIGN KEY (\"flowId\") REFERENCES \"flow\"(\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n        ")];
                    case 16:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    AddTriggerSource1754478770608.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"trigger_run\" DROP CONSTRAINT \"fk_trigger_run_flow_id\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"trigger_run\" DROP CONSTRAINT \"fk_trigger_run_project_id\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"trigger_run\" DROP CONSTRAINT \"fk_trigger_run_payload_file_id\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"trigger_run\" DROP CONSTRAINT \"fk_trigger_run_platform_id\"\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"trigger_run\" DROP CONSTRAINT \"fk_trigger_run_trigger_source_id\"\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"trigger_source\" DROP CONSTRAINT \"FK_5f28d74a4fdaf3fc91e6a0e7450\"\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"trigger_source\" DROP CONSTRAINT \"FK_3d3024c914f2fbf4f9e25029816\"\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"flow\"\n            ADD \"handshakeConfiguration\" jsonb\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"flow\"\n            ADD \"schedule\" jsonb\n        ")];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_created_piece_name_platform_id\"\n        ")];
                    case 10:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_trigger_run_project_id_trigger_source_id_status\"\n        ")];
                    case 11:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"trigger_run\"\n        ")];
                    case 12:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_trigger_flow_id_simulate\"\n        ")];
                    case 13:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"idx_trigger_project_id_flow_id_simulate\"\n        ")];
                    case 14:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"trigger_source\"\n        ")];
                    case 15:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return AddTriggerSource1754478770608;
}());
exports.AddTriggerSource1754478770608 = AddTriggerSource1754478770608;
