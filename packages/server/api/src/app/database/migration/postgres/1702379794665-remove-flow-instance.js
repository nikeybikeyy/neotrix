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
exports.RemoveFlowInstance1702379794665 = void 0;
var system_1 = require("../../../helper/system/system");
var log = system_1.system.globalLogger();
var RemoveFlowInstance1702379794665 = /** @class */ (function () {
    function RemoveFlowInstance1702379794665() {
        this.name = 'RemoveFlowInstance1702379794665';
    }
    RemoveFlowInstance1702379794665.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"flow\"\n            ADD \"status\" character varying NOT NULL DEFAULT 'DISABLED'\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"flow\"\n            ADD \"schedule\" jsonb\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"flow\"\n            ADD \"publishedVersionId\" character varying(21)\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"flow\"\n            ADD CONSTRAINT \"UQ_f6608fe13b916017a8202f993cb\" UNIQUE (\"publishedVersionId\")\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"flow\"\n            ADD CONSTRAINT \"fk_flow_published_version\" FOREIGN KEY (\"publishedVersionId\") REFERENCES \"flow_version\"(\"id\") ON DELETE RESTRICT ON UPDATE NO ACTION\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            UPDATE \"flow\"\n            SET \"status\" = \"flow_instance\".\"status\",\n                \"schedule\" = \"flow_instance\".\"schedule\",\n                \"publishedVersionId\" = \"flow_instance\".\"flowVersionId\"\n            FROM \"flow_instance\"\n            WHERE \"flow\".\"id\" = \"flow_instance\".\"flowId\"\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"flow_instance\"\n            RENAME TO \"DELETED_flow_instance\"\n        ")];
                    case 7:
                        _a.sent();
                        log.info('RemoveFlowInstance1702379794665 up');
                        return [2 /*return*/];
                }
            });
        });
    };
    RemoveFlowInstance1702379794665.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"DELETED_flow_instance\"\n            RENAME TO \"flow_instance\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            UPDATE \"flow_instance\"\n            SET \"status\" = \"flow\".\"status\",\n                \"schedule\" = \"flow\".\"schedule\",\n                \"flowVersionId\" = \"flow\".\"publishedVersionId\"\n            FROM \"flow\"\n            WHERE \"flow_instance\".\"flowId\" = \"flow\".\"id\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"flow\" DROP CONSTRAINT \"fk_flow_published_version\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"flow\" DROP CONSTRAINT \"UQ_f6608fe13b916017a8202f993cb\"\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"flow\" DROP COLUMN \"publishedVersionId\"\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"flow\" DROP COLUMN \"schedule\"\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"flow\" DROP COLUMN \"status\"\n        ")];
                    case 7:
                        _a.sent();
                        log.info('RemoveFlowInstance1702379794665 down');
                        return [2 /*return*/];
                }
            });
        });
    };
    return RemoveFlowInstance1702379794665;
}());
exports.RemoveFlowInstance1702379794665 = RemoveFlowInstance1702379794665;
